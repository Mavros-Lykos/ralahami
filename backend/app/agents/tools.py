"""ADK FunctionTools & GenUI payload builders for Ralahami."""

from typing import Optional
import uuid

from app.data.office_coords import COUNTER_PHRASES_BY_SERVICE, extract_office_stops
from app.data.processes import PROCESS_CATALOG, find_matching_process
from app.data.time_and_reviews import get_time_and_reviews
from app.schemas.civic import GovServiceProcess
from app.schemas.genui import (
    CounterPhrasePayload,
    DecisionOption,
    DecisionTriagePayload,
    FollowUpSuggestionsPayload,
    JourneyPlannerPayload,
    OfficeRouteMapPayload,
    OfficialLinksPayload,
    ReadinessPassPayload,
    TrapAlertPayload,
)
from app.services.session_store import store


def lookup_gov_service(query: str) -> dict:
    """Look up a verified Sri Lankan government service workflow from the knowledge base."""
    proc = find_matching_process(query)
    if not proc:
        return {
            "found": False,
            "available_services": [
                {"service_id": p.service_id, "title": p.title} for p in PROCESS_CATALOG.values()
            ],
        }
    return {
        "found": True,
        "service_id": proc.service_id,
        "title": proc.title,
        "category": proc.category,
        "summary": proc.summary,
        "triage_question": proc.triage_question,
        "branches": [
            {
                "branch_id": b.branch_id,
                "label": b.label,
                "description": b.description,
                "step_count": len(b.steps),
                "trap_count": len(b.traps),
            }
            for b in proc.branches
        ],
        "source_urls": proc.source_urls,
        "last_verified": proc.last_verified,
    }


def get_citizen_flags_for_service(service_id: str) -> list[dict]:
    """Fetch live citizen-reported broken links, dead numbers, and traps for a government service."""
    flags = store.list_flags(service_id=service_id)
    return [f.model_dump() for f in flags]

