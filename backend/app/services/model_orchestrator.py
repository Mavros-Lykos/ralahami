"""Cost-aware Gemini Model Orchestrator with tiered routing, 429/503 cooldowns, and TTL cache."""

import hashlib
import time
from dataclasses import dataclass
from enum import Enum
from typing import Any

from app.config import settings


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


class ModelOrchestrator:
    """
    Routes each AI task to the cheapest capable Gemini model, skips LLM calls when
    deterministic rules suffice, caches identical open-world lookups, and automatically
    fails over to backup models when rate-limited (429) or overloaded (503).
    """

    def __init__(self) -> None:
        self._cooldowns: dict[str, float] = {}
        self._cache: dict[str, tuple[float, Any]] = {}
        self.stats = OrchestratorStats()

    def is_configured(self) -> bool:
        return bool(
            settings.gemini_api_key
            and settings.gemini_api_key != "your_gemini_api_key_here"
        )

    def get_candidate_chain(self, tier: ModelTier) -> list[str]:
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

        now = time.monotonic()
        active = [m for m in ordered if self._cooldowns.get(m, 0) <= now]
        cooling = [m for m in ordered if self._cooldowns.get(m, 0) > now]
        return active + cooling

    def mark_rate_limited(self, model_name: str) -> None:
        self._cooldowns[model_name] = time.monotonic() + settings.model_cooldown_seconds
        self.stats.fallback_switches += 1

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
            return True
        return False

    @staticmethod
    def _cache_key(namespace: str, text: str) -> str:
        digest = hashlib.sha256(f"{namespace}:{text.strip().lower()}".encode("utf-8")).hexdigest()
        return digest

    def get_cached(self, namespace: str, key_text: str) -> Any | None:
        key = self._cache_key(namespace, key_text)
        entry = self._cache.get(key)
        if not entry:
            return None
        expires_at, value = entry
        if time.monotonic() > expires_at:
            self._cache.pop(key, None)
            return None
        self.stats.cache_hits += 1
        return value

    def set_cached(self, namespace: str, key_text: str, value: Any) -> None:
        key = self._cache_key(namespace, key_text)
        self._cache[key] = (time.monotonic() + settings.model_cache_ttl_seconds, value)

