"""Slim Ralahami chat orchestrator delegating to focused services & GenUI mappers."""

import asyncio
import json
import re
from typing import AsyncGenerator

from app.agents.tools import (
    build_genui_widgets_for_process,
    get_citizen_flags_for_service,
)
from app.data.processes import PROCESS_CATALOG, find_matching_process
from app.schemas.civic import LanguageCode
from app.schemas.genui import EvidenceLevel, RalahamiState
from app.services.guardrails import screen_user_input
from app.services.language import build_catalog_fallback_intro, build_triage_intro, detect_language
from app.services.miss_log import record_catalog_miss
from app.services.model_orchestrator import model_orchestrator
from app.services.open_world_service import (
    build_offline_open_world_scaffold,
    dynamic_plan_to_genui_widgets,
    present_lookup_plan,
    synthesize_open_world_workload,
)
from app.services.sse import format_sse
from app.services.vision_service import analyze_receipt_image


async def _stream_words(text: str) -> AsyncGenerator[str, None]:
    yield format_sse("text_delta", {"delta": text if text.endswith(" ") else text + " "})


_FOLLOW_UP_WORDS = {
    "what", "which", "show", "this", "that", "documents", "document", "fee", "fees",
    "hours", "where", "office", "offices", "need", "needed", "the", "for", "and",
    "can", "done", "online", "official", "links", "link", "numbers", "number",
    "phone", "how", "does", "are", "please", "get", "from", "with", "government",
    "department", "counter", "steps", "step", "required", "bring", "cost", "pay",
    "open", "time", "when", "address", "location", "apply", "application", "next",
    "about", "have", "has", "was", "were", "will", "should", "would", "could",
    "you", "your", "our", "any", "all", "also", "still", "just", "only",
    "route", "person", "physical", "branch", "path", "renewal", "first",
}


def _remembered_office_fits(proc, query: str) -> bool:
    """Keep the previous office only when the new question is still about that file."""
    hay = " ".join(
        [
            proc.service_id.replace("-", " "),
            proc.title,
            proc.summary,
            *proc.keywords,
            *[branch.label for branch in proc.branches],
            *[branch.description for branch in proc.branches],
        ]
    ).lower()
    words = re.findall(r"[a-z0-9]{3,}|[\u0D80-\u0DFF]{2,}|[\u0B80-\u0BFF]{2,}", query.lower())
    for word in words:
        if word in _FOLLOW_UP_WORDS or word in hay:
            continue
        return False
    return True


def _names_branch(proc, query: str) -> bool:
    q = query.strip().lower()
    if not q:
        return False
    return any(q == branch.branch_id.lower() or q == branch.label.lower() or branch.label.lower() in q for branch in proc.branches)


def _resolve_process(query: str, service_id: str | None):
    named = PROCESS_CATALOG.get(service_id or "")
    matched = find_matching_process(query)
    if named and _names_branch(named, query):
        return named
    if named and matched is None:
        return named if _remembered_office_fits(named, query) else None
    if named and matched is not None and matched.service_id == named.service_id:
        return named
    return matched


_PERSONAL_STATUS = re.compile(
    r"\b(status|where is my|track my|did you submit|have you submitted)\b",
    re.IGNORECASE,
)
_LANGUAGE_REQUEST = re.compile(
    r"^\s*(?:i need this in (?:sinhala|tamil|english)|"
    r"translate this(?: checklist)? to (?:sinhala|tamil)(?:\s*/\s*tamil)?)\s*\.?\s*$",
    re.IGNORECASE,
)


def _status_note(lang: LanguageCode) -> str:
    if lang == LanguageCode.SI:
        return (
            "මේ මේසය පෝරමයක් ඉදිරිපත් කළේ නැහැ. අයදුම් තත්ත්වය මෙහි පෙනෙන්නේ නැහැ. "
            "දෙපාර්තමේන්තුවේ තත්ත්ව පිටුවක් ඇත්නම් එය භාවිත කරන්න. "
        )
    if lang == LanguageCode.TA:
        return (
            "இந்த மேசை படிவத்தை சமர்ப்பிக்கவில்லை. விண்ணப்ப நிலையை இங்கே பார்க்க முடியாது. "
            "துறையின் நிலைப் பக்கம் இருந்தால் அதைப் பயன்படுத்துங்கள். "
        )
    return (
        "This desk did not submit a form and cannot see an application status. "
        "Use the department's own tracking page if it publishes one. "
    )


def _language_request_reply(lang: LanguageCode) -> str:
    if lang == LanguageCode.SI:
        return "මේ පිටුවේ භාෂා තේරීම භාවිත කරන්න. ඊළඟ පිළිතුර ඔබ තෝරන භාෂාවෙන් එයි."
    if lang == LanguageCode.TA:
        return "இந்தப் பக்கத்தின் மொழித் தேர்வைப் பயன்படுத்துங்கள். அடுத்த பதில் நீங்கள் தேர்ந்தெடுக்கும் மொழியில் வரும்."
    return "Use the language control on this page. The next reply follows the language you pick."


async def _emit_unknown(
    lang: LanguageCode,
    query: str,
    reason: str,
    miss_reason: str | None = "catalog_miss",
) -> AsyncGenerator[str, None]:
    if miss_reason:
        record_catalog_miss(query, reason=miss_reason)
    reply, widgets = build_offline_open_world_scaffold(query, lang)
    if _PERSONAL_STATUS.search(query or ""):
        reply = _status_note(lang).strip()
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
            "caption": "Glasses on — opening the checked file, not guessing from memory...",
        },
    )
    await asyncio.sleep(0.05)

    guard = screen_user_input(message, mask_pii_for_logs=True)
    if guard.injection_blocked:
        yield format_sse("persona_state", {"state": RalahamiState.ALERT.value, "caption": "Pen down — that one is outside this desk."})
        yield format_sse("guardrail_notice", {"message": guard.notice, "blocked": True})
        yield format_sse(
            "text_delta",
            {
                "delta": "Easy, friend — this desk only sorts real Sri Lankan government services and citizen paperwork. Name the office, permit, tax, land, or certificate. Plain tea is free; made-up fees are not."
            },
        )
        yield format_sse("done", {"final_state": RalahamiState.IDLE.value})
        return

    if guard.notice:
        yield format_sse("guardrail_notice", {"message": guard.notice, "blocked": False})

    if _LANGUAGE_REQUEST.match(guard.sanitized_text or ""):
        yield format_sse(
            "persona_state",
            {"state": RalahamiState.READY.value, "caption": "Use the language control on this page."},
        )
        async for chunk in _stream_words(_language_request_reply(lang)):
            yield chunk
        yield format_sse("done", {"final_state": RalahamiState.READY.value})
        return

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
        has_traps = any(w.get("widget_type") == "trap_alert" for w in widgets)
        final_state = RalahamiState.ALERT.value if has_traps else RalahamiState.READY.value

        yield format_sse(
            "persona_state",
            {
                "state": final_state,
                "caption": (
                    "Hold the bus — a real trap is on this file. Read the alert before the fare."
                    if has_traps
                    else "Papers in order. Bag list and counter card are ready — show the screen, not a rumour."
                ),
            },
        )

        shown_title = proc.title
        if lang == LanguageCode.SI and proc.title_si:
            shown_title = proc.title_si
        elif lang == LanguageCode.TA and proc.title_ta:
            shown_title = proc.title_ta
        if any(w.get("widget_type") == "decision_triage" for w in widgets):
            reply_text = build_triage_intro(lang, shown_title)
        else:
            reply_text = build_catalog_fallback_intro(
                guard.sanitized_text, lang, proc_title=shown_title, has_traps=has_traps
            )
        if _PERSONAL_STATUS.search(guard.sanitized_text or ""):
            reply_text = _status_note(lang) + reply_text
        async for chunk in _stream_words(reply_text):
            yield chunk

        for widget in widgets:
            yield format_sse("genui_widget", widget)

        for src in proc.source_urls:
            yield format_sse("citation", {"title": src, "url": src})
        yield format_sse("done", {"final_state": final_state})
        return

    if not model_orchestrator.is_configured():
        async for event in _emit_unknown(
            lang,
            guard.sanitized_text,
            "No API key. Showing the unknown card. No fee is guessed.",
            miss_reason="no_api_key",
        ):
            yield event
        return

    yield format_sse(
        "thinking_step",
        {
            "step": "No checked file. Looking up which office handles this on official pages.",
            "status": "running",
        },
    )
    try:
        plan, citations, grounded_text = await asyncio.wait_for(
            synthesize_open_world_workload(guard.sanitized_text, lang),
            timeout=55,
        )
    except asyncio.TimeoutError:
        async for event in _emit_unknown(
            lang,
            guard.sanitized_text,
            "Search timed out. The unknown card does not guess a fee.",
            miss_reason="search_timeout",
        ):
            yield event
        return
    except Exception:
        async for event in _emit_unknown(
            lang,
            guard.sanitized_text,
            "The model returned nothing. No fee is guessed.",
            miss_reason="model_empty",
        ):
            yield event
        return

    # Catalog did not cover this question — keep a redacted miss so the next file can be written.
    record_catalog_miss(guard.sanitized_text, reason="open_world" if plan else "open_world_empty")

    if plan:
        plan = present_lookup_plan(plan, guard.sanitized_text)
        yield format_sse("thinking_step", {"step": f"Synthesized grounded GenUI plan for: {plan.service_title}", "status": "done"})
        evidence = EvidenceLevel.SEARCH_GROUNDED if citations else EvidenceLevel.UNKNOWN
        if grounded_text.startswith("PAGE_READ") or grounded_text.startswith("UNREAD"):
            evidence = EvidenceLevel.UNKNOWN
        widgets = dynamic_plan_to_genui_widgets(
            plan,
            evidence,
            grounded_text=grounded_text,
            citations=citations,
        )
        widgets = json.loads(re.sub(r"\b1919\b", "the official page", json.dumps(widgets, ensure_ascii=False)))
        plan = plan.model_copy(update={"ralahami_intro": re.sub(r"\b1919\b", "the official page", plan.ralahami_intro)})
        final_state = RalahamiState.READY.value

        yield format_sse(
            "persona_state",
            {
                "state": final_state,
                "caption": f"The official pages name {plan.service_title}. Confirm the fee on that page.",
            },
        )
        async for chunk in _stream_words(plan.ralahami_intro):
            yield chunk
        for widget in widgets:
            yield format_sse("genui_widget", widget)
        for cit in citations:
            yield format_sse("citation", cit)
        yield format_sse("done", {"final_state": final_state})
        return

    async for event in _emit_unknown(
        lang,
        guard.sanitized_text,
        "The model returned nothing. No fee is guessed.",
        miss_reason=None,
    ):
        yield event


__all__ = ["stream_ralahami_chat", "analyze_receipt_image"]
