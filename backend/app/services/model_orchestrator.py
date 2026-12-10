"""Cost-aware Gemini Model Orchestrator with tiered routing, 429/503 cooldowns, and TTL cache."""

import hashlib
from dataclasses import dataclass
from enum import Enum
from pathlib import Path
from typing import Any

from app.config import settings
from app.services.model_state import ModelState, default_state_path


class ModelTier(str, Enum):
    LITE = "lite"   # Ultra-cheap ($0.10/1M in): short intros, lightweight formatting
    FAST = "fast"   # Balanced: Google Search grounding, Vision receipt OCR, dynamic GenUI
    PRO = "pro"     # Deep reasoning: .gov.lk policy contradiction & drift audits


@dataclass
class OrchestratorStats:
    llm_calls_total: int = 0
    zero_cost_skips: int = 0
    cache_hits: int = 0
    fallback_switches: int = 0
    input_tokens: int = 0
    output_tokens: int = 0


class ModelOrchestrator:
    """
    Routes each AI task to the cheapest capable Gemini model, skips LLM calls when
    deterministic rules suffice, caches identical open-world lookups, and automatically
    fails over to backup models when rate-limited (429) or overloaded (503).
    """

    def __init__(self, state_path: Path | None = None) -> None:
        self.state = ModelState(state_path or default_state_path())
        self.stats = OrchestratorStats()

    def is_configured(self) -> bool:
        return bool(
            settings.gemini_api_key
            and settings.gemini_api_key != "your_gemini_api_key_here"
        )

    def get_candidate_chain(self, tier: ModelTier, search: bool = False) -> list[str]:
        """Return ordered model chain [primary, ...backups], moving cooled-down models to the end."""
        if tier == ModelTier.LITE:
            raw = [settings.gemini_lite_model, *settings.gemini_lite_backups.split(",")]
        elif tier == ModelTier.PRO:
            raw = [settings.gemini_pro_model, *settings.gemini_pro_backups.split(",")]
        else:
            raw = [settings.gemini_fast_model, *settings.gemini_fast_backups.split(",")]

        # Deduplicate preserving order
        ordered: list[str] = []
        for m in raw:
            clean = m.strip()
            if clean and clean not in ordered:
                ordered.append(clean)

        for fallback in ("gemini-3.5-flash-lite", "gemini-3.8-flash"):
            if fallback not in ordered:
                ordered.append(fallback)

        cooling = set(self.state.active_cooldowns())
        kept: list[str] = []
        for model_name in ordered:
            if model_name in cooling:
                continue
            if search and f"{model_name}#search" in cooling:
                continue
            kept.append(model_name)
        return kept

    def mark_rate_limited(self, model_name: str, search: bool = False) -> None:
        key = f"{model_name}#search" if search else model_name
        self.state.cool_model(key, settings.model_cooldown_seconds)
        self.stats.fallback_switches += 1
        self.state.add_counter("fallback_switches")

    def mark_unavailable(self, model_name: str) -> None:
        """A missing model stays out of the chain longer than a short rate-limit pause."""
        self.state.cool_model(model_name, 6 * 60 * 60)
        self.stats.fallback_switches += 1
        self.state.add_counter("fallback_switches")

    @staticmethod
    def _is_missing_model(exc: Exception) -> bool:
        msg = str(exc).upper()
        return "404" in msg or "NOT_FOUND" in msg or "NO LONGER AVAILABLE" in msg

    def should_skip_llm_for_catalog(self, query: str) -> bool:
        """
        Decide when NOT to invoke an LLM ($0.00 cost):
        Pre-audited catalog workflows with standard straightforward queries already have
        full localized intros and verified GenUI cards; only invoke LITE LLM for nuanced/long
        follow-up questions or Singlish/Tanglish explanations.
        """
        if not settings.skip_llm_for_catalog_defaults:
            return False
        words = query.strip().split()
        # Short single-intent queries or direct triage button clicks need 0 LLM tokens
        if len(words) <= 18 and query.count("?") <= 1:
            self.stats.zero_cost_skips += 1
            self.state.add_counter("zero_cost_skips")
            return True
        return False

    @staticmethod
    def _cache_key(namespace: str, text: str) -> str:
        digest = hashlib.sha256(f"{namespace}:{text.strip().lower()}".encode("utf-8")).hexdigest()
        return digest

    def get_cached(self, namespace: str, key_text: str) -> Any | None:
        value = self.state.get_cache(self._cache_key(namespace, key_text))
        if value is None:
            return None
        self.stats.cache_hits += 1
        self.state.add_counter("cache_hits")
        return value

    def set_cached(self, namespace: str, key_text: str, value: Any) -> None:
        self.state.set_cache(self._cache_key(namespace, key_text), value, settings.model_cache_ttl_seconds)

    def record_success(self, response: Any) -> None:
        self.stats.llm_calls_total += 1
        self.state.add_counter("llm_calls_total")
        meta = getattr(response, "usage_metadata", None)
        if meta is None and isinstance(response, dict):
            meta = response.get("usage_metadata")
        if meta is None:
            return
        if isinstance(meta, dict):
            prompt_tokens = int(meta.get("prompt_token_count") or 0)
            output_tokens = int(meta.get("candidates_token_count") or 0)
        else:
            prompt_tokens = int(getattr(meta, "prompt_token_count", 0) or 0)
            output_tokens = int(getattr(meta, "candidates_token_count", 0) or 0)
        self.stats.input_tokens += prompt_tokens
        self.stats.output_tokens += output_tokens
        if prompt_tokens:
            self.state.add_counter("input_tokens", prompt_tokens)
        if output_tokens:
            self.state.add_counter("output_tokens", output_tokens)

    @staticmethod
    def _is_retryable_error(exc: Exception) -> bool:
        msg = str(exc).upper()
        return any(
            code in msg
            for code in (
                "429",
                "RESOURCE_EXHAUSTED",
                "RATE_LIMIT",
                "503",
                "UNAVAILABLE",
                "500",
                "404",
                "NOT_FOUND",
                "DEPRECATED",
            )
        )

    async def generate_with_fallback(
        self,
        tier: ModelTier,
        contents: Any,
        config: Any = None,
        client_factory: Any = None,
    ) -> tuple[Any, str]:
        """
        Execute Gemini generate_content across the tier's backup chain.
        Returns (response, model_used).
        """
        if not self.is_configured():
            raise RuntimeError("GEMINI_API_KEY is not configured")

        from google import genai

        search = bool(getattr(config, "tools", None))
        candidates = self.get_candidate_chain(tier, search=search)
        if not candidates:
            raise RuntimeError("All models are cooling")
        last_exc: Exception | None = None

        async def _call_with_client(aclient: Any, model_name: str) -> Any:
            return await aclient.models.generate_content(
                model=model_name,
                contents=contents,
                config=config,
            )

        if client_factory is not None:
            for model_name in candidates:
                try:
                    resp = await client_factory(model_name, contents, config)
                    self.record_success(resp)
                    return resp, model_name
                except Exception as exc:
                    last_exc = exc
                    if self._is_missing_model(exc):
                        self.mark_unavailable(model_name)
                        continue
                    if self._is_retryable_error(exc):
                        self.mark_rate_limited(model_name, search=search)
                        continue
                    raise
        else:
            async with genai.Client(api_key=settings.gemini_api_key).aio as aclient:
                for model_name in candidates:
                    try:
                        resp = await _call_with_client(aclient, model_name)
                        self.record_success(resp)
                        return resp, model_name
                    except Exception as exc:
                        last_exc = exc
                        if self._is_missing_model(exc):
                            self.mark_unavailable(model_name)
                            continue
                        if self._is_retryable_error(exc):
                            self.mark_rate_limited(model_name, search=search)
                            continue
                        raise

        raise last_exc or RuntimeError("All backup models exhausted")

    def get_status_snapshot(self) -> dict[str, Any]:
        counters = self.state.counters()
        return {
            "gemini_configured": self.is_configured(),
            "skip_llm_for_catalog_defaults": settings.skip_llm_for_catalog_defaults,
            "tiers": {
                "lite": self.get_candidate_chain(ModelTier.LITE),
                "fast": self.get_candidate_chain(ModelTier.FAST),
                "pro": self.get_candidate_chain(ModelTier.PRO),
            },
            "active_cooldowns": self.state.active_cooldowns(),
            "cache_entries": self.state.cache_count(),
            "cache_scope": "shared",
            "stats": {
                "llm_calls_total": counters.get("llm_calls_total", 0),
                "zero_cost_skips": counters.get("zero_cost_skips", 0),
                "cache_hits": counters.get("cache_hits", 0),
                "fallback_switches": counters.get("fallback_switches", 0),
                "input_tokens": counters.get("input_tokens", 0),
                "output_tokens": counters.get("output_tokens", 0),
            },
        }


model_orchestrator = ModelOrchestrator()
