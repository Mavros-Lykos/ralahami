"""Slim Ralahami chat orchestrator delegating to focused services & GenUI mappers."""

import asyncio
from typing import AsyncGenerator

from app.agents.tools import (
    build_genui_widgets_for_process,
    get_citizen_flags_for_service,
)
from app.data.processes import PROCESS_CATALOG, find_matching_process
from app.schemas.civic import LanguageCode
from app.schemas.genui import EvidenceLevel, RalahamiState, ValidatedGuidanceBannerPayload
from app.services.guardrails import screen_user_input
from app.services.language import build_catalog_fallback_intro, detect_language
from app.services.model_orchestrator import model_orchestrator
from app.services.open_world_service import (
    build_offline_open_world_scaffold,
    dynamic_plan_to_genui_widgets,
    synthesize_open_world_workload,
)
from app.services.session_store import store
from app.services.sse import format_sse
from app.services.vision_service import analyze_receipt_image


async def _stream_words(text: str) -> AsyncGenerator[str, None]:
    for word in text.split(" "):
        yield format_sse("text_delta", {"delta": word + " "})
        await asyncio.sleep(0.015)


def _resolve_process(query: str, service_id: str | None):
    named = PROCESS_CATALOG.get(service_id or "")
    matched = find_matching_process(query)
    if named and (matched is None or matched.service_id == named.service_id):
        return named
    return matched


async def _emit_unknown(lang: LanguageCode, query: str, reason: str) -> AsyncGenerator[str, None]:
    reply, widgets = build_offline_open_world_scaffold(query, lang)
    yield format_sse("thinking_step", {"step": reason, "status": "done"})
    yield format_sse(
        "persona_state",
        {"state": RalahamiState.ALERT.value, "caption": "Confirm the fee on the official page."},
    )
    async for chunk in _stream_words(reply):
        yield chunk
    for widget in widgets:
        yield format_sse("genui_widget", widget)
    yield format_sse("done", {"final_state": RalahamiState.ALERT.value})


async def stream_ralahami_chat(
    message: str,
    language: LanguageCode = LanguageCode.EN,
    ephemeral_privacy: bool = True,
    service_id: str | None = None,
    branch_id: str | None = None,
) -> AsyncGenerator[str, None]:
    """Dual-channel SSE generator. Checked files never call a model. Chat text is not stored."""
    del ephemeral_privacy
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
    proc = _resolve_process(guard.sanitized_text, service_id)
    if proc:
        yield format_sse(
            "thinking_step",
            {
                "step": "Checked file used. The model was not called.",
                "status": "done",
            },
        )
        flags = get_citizen_flags_for_service(proc.service_id)
        yield format_sse("thinking_step", {"step": f"Checked {len(flags)} live citizen transparency flags & link health", "status": "done"})

        widgets = build_genui_widgets_for_process(
            proc, branch_id=branch_id, user_query=guard.sanitized_text, lang=lang
        )
        validated_list = store.list_validated_responses(service_id=proc.service_id)
        if validated_list:
            top_val = validated_list[0]
            widgets.append(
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

        reply_text = build_catalog_fallback_intro(
            guard.sanitized_text, lang, proc_title=proc.title, has_traps=has_traps
        )
        async for chunk in _stream_words(reply_text):
            yield chunk

        for widget in widgets:
            yield format_sse("genui_widget", widget)
            await asyncio.sleep(0.03)

        for src in proc.source_urls:
            yield format_sse("citation", {"title": src, "url": src})
        yield format_sse("done", {"final_state": final_state})
        return

    if not model_orchestrator.is_configured():
        async for event in _emit_unknown(lang, guard.sanitized_text, "No API key. Showing the unknown card."):
            yield event
        return

    yield format_sse(
        "thinking_step",
        {"step": "No checked file. Searching official pages once.", "status": "running"},
    )
    try:
        plan, citations = await asyncio.wait_for(
            synthesize_open_world_workload(guard.sanitized_text, lang),
            timeout=25,
        )
    except asyncio.TimeoutError:
        async for event in _emit_unknown(lang, guard.sanitized_text, "Search timed out. The unknown card does not guess a fee."):
            yield event
        return
    except Exception:
        async for event in _emit_unknown(lang, guard.sanitized_text, "The model returned nothing."):
            yield event
        return

    open_validated = store.list_validated_responses(query=guard.sanitized_text)

    if plan:
        yield format_sse("thinking_step", {"step": f"Synthesized grounded GenUI plan for: {plan.service_title}", "status": "done"})
        evidence = EvidenceLevel.SEARCH_GROUNDED if citations else EvidenceLevel.UNKNOWN
        widgets = dynamic_plan_to_genui_widgets(plan, evidence)
        if open_validated:
            top_val = open_validated[0]
            widgets.append(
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
        async for chunk in _stream_words(plan.ralahami_intro):
            yield chunk
        for widget in widgets:
            yield format_sse("genui_widget", widget)
            await asyncio.sleep(0.03)
        for cit in citations:
            yield format_sse("citation", cit)
        yield format_sse("done", {"final_state": final_state})
        return

    async for event in _emit_unknown(lang, guard.sanitized_text, "The model returned nothing."):
        yield event


__all__ = ["stream_ralahami_chat", "analyze_receipt_image"]
