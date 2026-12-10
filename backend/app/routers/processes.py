"""Civic process catalog router."""

from fastapi import APIRouter, HTTPException, Query

from app.agents.tools import build_genui_widgets_for_process
from app.data.processes import PROCESS_CATALOG
from app.schemas.civic import LanguageCode
from app.services.language import build_catalog_fallback_intro, build_triage_intro

router = APIRouter(prefix="/api/processes", tags=["processes"])


@router.get("")
async def list_processes() -> list[dict]:
    return [
        {
            "service_id": p.service_id,
            "title": p.title,
            "title_si": p.title_si,
            "title_ta": p.title_ta,
            "category": p.category,
            "summary": p.summary,
            "last_verified": p.last_verified,
            "source_urls": p.source_urls,
            "trap_count": sum(len(b.traps) for b in p.branches),
        }
        for p in PROCESS_CATALOG.values()
    ]


@router.get("/{service_id}/cards")
async def process_cards(
    service_id: str,
    language: LanguageCode = Query(default=LanguageCode.EN),
    branch_id: str | None = Query(default=None),
    q: str = Query(default=""),
) -> dict:
    """Rebuild checked-file cards in the requested language so a mid-thread switch can relocalize."""
    proc = PROCESS_CATALOG.get(service_id)
    if proc is None:
        raise HTTPException(status_code=404, detail="No checked file for that service.")
    widgets = build_genui_widgets_for_process(
        proc, branch_id=branch_id, user_query=q, lang=language
    )
    shown_title = proc.title
    if language == LanguageCode.SI and proc.title_si:
        shown_title = proc.title_si
    elif language == LanguageCode.TA and proc.title_ta:
        shown_title = proc.title_ta
    has_traps = any(w.get("widget_type") == "trap_alert" for w in widgets)
    if any(w.get("widget_type") == "decision_triage" for w in widgets):
        intro = build_triage_intro(language, shown_title)
    else:
        intro = build_catalog_fallback_intro(q, language, proc_title=shown_title, has_traps=has_traps)
    return {
        "service_id": proc.service_id,
        "intro": intro,
        "widgets": widgets,
        "citations": [{"title": src, "url": src} for src in proc.source_urls],
    }
