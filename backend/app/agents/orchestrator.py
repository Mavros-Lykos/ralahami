"""Slim Ralahami chat orchestrator delegating to focused services & GenUI mappers."""

import asyncio
import json
from typing import AsyncGenerator

from app.agents.adk_agents import research_open_world_with_adk
from app.agents.prompts import RALAHAMI_BASE_PROMPT, get_language_instruction
from app.agents.tools import (
    build_genui_widgets_for_process,
    get_citizen_flags_for_service,
    lookup_gov_service,
)
from app.data.processes import find_matching_process
from app.schemas.civic import LanguageCode
from app.schemas.genui import EvidenceLevel, RalahamiState, ValidatedGuidanceBannerPayload
from app.services.guardrails import screen_user_input
from app.services.language import build_catalog_fallback_intro, detect_language
from app.services.model_orchestrator import ModelTier, model_orchestrator
from app.services.open_world_service import (
    build_offline_open_world_scaffold,
    dynamic_plan_to_genui_widgets,
    synthesize_open_world_workload,
)
from app.services.session_store import store
from app.services.sse import format_sse
from app.services.vision_service import analyze_receipt_image


async def _generate_catalog_intro(query: str, lang: LanguageCode, context_json: str) -> str:
    if not model_orchestrator.is_configured():
        return ""
    # Cost Optimization: skip LLM entirely on simple pre-audited catalog requests ($0.00 cost)
    if model_orchestrator.should_skip_llm_for_catalog(query):
        return ""
    try:
        from google.genai import types

        system_inst = f"{RALAHAMI_BASE_PROMPT}\n{get_language_instruction(lang)}"
        prompt = (
            f"Citizen message: {query}\n\n"
            f"Verified Process Context:\n{context_json}\n\n"
            "Reply warmly in character as Ralahami in 2–4 concise, reassuring sentences introducing the interactive cards "
            "rendered below (do NOT repeat every step as a long essay since the interactive Journey Card displays all steps)."
        )
        resp, _ = await model_orchestrator.generate_with_fallback(
            tier=ModelTier.LITE,
            contents=prompt,
            config=types.GenerateContentConfig(system_instruction=system_inst, temperature=0.4),
        )
        return (resp.text or "").strip()
    except Exception:
        return ""


async def _stream_words(text: str) -> AsyncGenerator[str, None]:
    for word in text.split(" "):
        yield format_sse("text_delta", {"delta": word + " "})
        await asyncio.sleep(0.015)


async def stream_ralahami_chat(
    message: str,
    language: LanguageCode = LanguageCode.EN,
    ephemeral_privacy: bool = True,
) -> AsyncGenerator[str, None]:
    """Dual-channel SSE generator handling curated workflows AND arbitrary Sri Lankan workloads."""
    lang = detect_language(message, language)

    yield format_sse(
        "persona_state",
        {
            "state": RalahamiState.THINKING.value,
            "caption": "Ralahami is adjusting his glasses and checking the files...",
        },
    )
    await asyncio.sleep(0.05)

    guard = screen_user_input(message, mask_pii_for_logs=True)
    if guard.injection_blocked:
        yield format_sse("persona_state", {"state": RalahamiState.ALERT.value, "caption": "Hold on — unusual request blocked."})
        yield format_sse("guardrail_notice", {"message": guard.notice, "blocked": True})
        yield format_sse(
            "text_delta",
            {
                "delta": "Easy there, friend — I only help with real Sri Lankan government services and citizen paperwork. Tell me any office, permit, tax, land, or certificate workload you need sorted out."
            },
        )
        yield format_sse("done", {"final_state": RalahamiState.IDLE.value})
        return

    if guard.notice:
        yield format_sse("guardrail_notice", {"message": guard.notice, "blocked": False})

    # 1. Pre-audited process catalog lookup
    proc = find_matching_process(guard.sanitized_text)
    if proc:
        yield format_sse(
            "thinking_step",
            {
                "step": "ADK service_navigator matched an audited workflow. The model is not allowed to rewrite these steps.",
                "status": "done",
            },
        )
        flags = get_citizen_flags_for_service(proc.service_id)
        yield format_sse("thinking_step", {"step": f"Checked {len(flags)} live citizen transparency flags & link health", "status": "done"})

        widgets = build_genui_widgets_for_process(proc, user_query=guard.sanitized_text)
        validated_list = store.list_validated_responses(service_id=proc.service_id)
        if validated_list:
            top_val = validated_list[0]
            widgets.insert(
                0,
                ValidatedGuidanceBannerPayload(
                    guidance_id=top_val.guidance_id,
                    service_id=top_val.service_id,
                    topic_title=top_val.topic_title,
                    response_summary=top_val.response_summary,
                    helpful_count=top_val.helpful_count,
                    needs_update_count=top_val.needs_update_count,
                    last_validated_at=top_val.last_validated_at,
                    citizen_tips=top_val.citizen_tips,
                ).model_dump(),
            )
        has_traps = any(w.get("widget_type") == "trap_alert" for w in widgets)
        final_state = RalahamiState.ALERT.value if has_traps else RalahamiState.READY.value

        yield format_sse(
            "persona_state",
            {
                "state": final_state,
                "caption": (
                    "Hold on! I spotted a real-world trap on this process — read the alert card!"
                    if has_traps
                    else "All sorted! Your journey plan and checklist are ready."
                ),
            },
        )

        for widget in widgets:
            yield format_sse("genui_widget", widget)
            await asyncio.sleep(0.03)

        context_summary = json.dumps(lookup_gov_service(guard.sanitized_text), ensure_ascii=False)
        ai_text = await _generate_catalog_intro(guard.sanitized_text, lang, context_summary)
        reply_text = ai_text or build_catalog_fallback_intro(
            guard.sanitized_text, lang, proc_title=proc.title, has_traps=has_traps
        )
        async for chunk in _stream_words(reply_text):
            yield chunk

        for src in proc.source_urls:
            yield format_sse("citation", {"title": src, "url": src})
        yield format_sse("done", {"final_state": final_state})
        return

    # 2. Open-World Grounded Synthesis for ANY Sri Lankan workload
    yield format_sse(
        "thinking_step",
        {
            "step": "No audited file. ADK ralahami_coordinator is searching .gov.lk before any card is drawn.",
            "status": "running",
        },
    )
    adk_note = await research_open_world_with_adk(guard.sanitized_text)
    if adk_note:
        yield format_sse(
            "thinking_step",
            {"step": "ADK coordinator returned grounded notes. Cards will be stamped search-grounded.", "status": "done"},
        )
    else:
        yield format_sse(
            "thinking_step",
            {
                "step": "ADK coordinator stood down (no key or no notes). Falling back to search, then an honest unknown card.",
                "status": "done",
            },
        )
    # Surface any community-validated responses matching this open-world topic too
    open_validated = store.list_validated_responses(query=guard.sanitized_text)
    plan, citations = await synthesize_open_world_workload(
        guard.sanitized_text, lang, adk_note=adk_note
    )

    if plan:
        yield format_sse("thinking_step", {"step": f"Synthesized grounded GenUI plan for: {plan.service_title}", "status": "done"})
        evidence = EvidenceLevel.SEARCH_GROUNDED if citations or adk_note else EvidenceLevel.UNKNOWN
        widgets = dynamic_plan_to_genui_widgets(plan, evidence)
        if open_validated:
            top_val = open_validated[0]
            widgets.insert(
                0,
                ValidatedGuidanceBannerPayload(
                    guidance_id=top_val.guidance_id,
                    service_id=top_val.service_id,
                    topic_title=top_val.topic_title,
                    response_summary=top_val.response_summary,
                    helpful_count=top_val.helpful_count,
                    needs_update_count=top_val.needs_update_count,
                    last_validated_at=top_val.last_validated_at,
                    citizen_tips=top_val.citizen_tips,
                ).model_dump(),
            )
        final_state = RalahamiState.ALERT.value if plan.traps else RalahamiState.READY.value

        yield format_sse(
            "persona_state",
            {
                "state": final_state,
                "caption": f"Researched .gov.lk for {plan.service_title} — your interactive plan is ready!",
            },
        )
        for widget in widgets:
            yield format_sse("genui_widget", widget)
            await asyncio.sleep(0.03)
        async for chunk in _stream_words(plan.ralahami_intro):
            yield chunk
        for cit in citations:
            yield format_sse("citation", cit)
        yield format_sse("done", {"final_state": final_state})
        return

    # 3. Honest Offline Open-World Scaffold
    yield format_sse("thinking_step", {"step": "Built universal civic verification workflow (offline mode)", "status": "done"})
    reply_text, widgets = build_offline_open_world_scaffold(guard.sanitized_text, lang)

    yield format_sse(
        "persona_state",
        {
            "state": RalahamiState.READY.value,
            "caption": "Prepared your universal .gov.lk verification checklist — check the links below!",
        },
    )
    for widget in widgets:
        yield format_sse("genui_widget", widget)
        await asyncio.sleep(0.03)
    async for chunk in _stream_words(reply_text):
        yield chunk
    yield format_sse("done", {"final_state": RalahamiState.READY.value})


__all__ = ["stream_ralahami_chat", "analyze_receipt_image"]
