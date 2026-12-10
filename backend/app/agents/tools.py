"""ADK FunctionTools & GenUI payload builders for Ralahami."""

from typing import Optional
import re
import uuid

from app.data.office_coords import COUNTER_PHRASES_BY_SERVICE, extract_office_stops
from app.data.processes import PROCESS_CATALOG, find_matching_process
from app.data.time_and_reviews import get_time_and_reviews
from app.schemas.civic import GovServiceProcess, HealthStatus, LanguageCode
from app.services.localize import checked_file_note, translate_tree
from app.schemas.genui import (
    CounterPhrasePayload,
    DecisionOption,
    DecisionTriagePayload,
    EvidenceLevel,
    FollowUpSuggestionsPayload,
    JourneyPlannerPayload,
    OfficeRouteMapPayload,
    OfficialLinksPayload,
    ReadinessPassPayload,
    TrapAlertPayload,
)
from app.services.session_store import store
from app.services.source_conflict import inconsistencies_for_steps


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


_FIRST_PASSPORT = (
    "first passport",
    "first-time",
    "first time",
    "never held",
    "new passport",
    "නව ගමන්",
    "පළමු",
    "முதல்",
    "புதிய கடவுச்சீட்டு",
)
_RENEW_PASSPORT = (
    "renew",
    "renewal",
    "renewing",
    "old passport",
    "previous passport",
    "held a passport",
    "අලුත් කිරීම",
    "புதுப்பி",
)
_SOLE_TRADER = (
    "sole trader",
    "sole-trader",
    "business name",
    "trading name",
    "divisional secretariat",
    "ව්‍යාපාර නාම",
    "வியாபாரப் பெயர்",
)
_LIMITED_COMPANY = (
    "company",
    "private limited",
    "pvt ltd",
    "registrar of companies",
    "eroc",
    "සමාගම",
    "நிறுவனம்",
)


def _branch_match_score(branch, query: str) -> int:
    hay = f"{branch.branch_id} {branch.label} {branch.description}".lower()
    q = query.lower()
    score = 0
    tokens = [t for t in q.replace("/", " ").replace("-", " ").split() if len(t) > 2]
    score += sum(1 for t in tokens if t in hay)

    bid = branch.branch_id.lower()
    if "passport-first" in bid or "first passport" in hay:
        score += sum(3 for phrase in _FIRST_PASSPORT if phrase in q)
        score -= sum(2 for phrase in _RENEW_PASSPORT if phrase in q)
    if "passport-standard" in bid or "renewal" in hay:
        score += sum(3 for phrase in _RENEW_PASSPORT if phrase in q)
        score -= sum(2 for phrase in _FIRST_PASSPORT if phrase in q)
    if "sole-trader" in bid or "business name" in hay:
        score += sum(3 for phrase in _SOLE_TRADER if phrase in q)
        score -= sum(2 for phrase in _LIMITED_COMPANY if phrase in q and "business name" not in q)
    if "limited-company" in bid or "registrar of companies" in hay:
        score += sum(3 for phrase in _LIMITED_COMPANY if phrase in q)
        score -= sum(2 for phrase in _SOLE_TRADER if phrase in q)
    return score


def _branch_named_in_query(proc: GovServiceProcess, user_query: str):
    q = user_query.strip().lower()
    if not q:
        return None
    for branch in proc.branches:
        if q == branch.branch_id.lower() or q == branch.label.lower():
            return branch
    named = [branch for branch in proc.branches if branch.label.lower() in q]
    if len(named) == 1:
        return named[0]
    return None


def _select_branch(proc: GovServiceProcess, branch_id: Optional[str], user_query: str):
    named = _branch_named_in_query(proc, user_query)
    if named is not None:
        return named
    if branch_id:
        for b in proc.branches:
            if b.branch_id == branch_id:
                return b
        return proc.branches[0]
    if len(proc.branches) == 1 or not user_query.strip():
        return proc.branches[0]
    ranked = sorted(proc.branches, key=lambda b: _branch_match_score(b, user_query.lower()), reverse=True)
    if _branch_match_score(ranked[0], user_query.lower()) > 0:
        return ranked[0]
    return proc.branches[0]


def _needs_triage(proc: GovServiceProcess, branch_id: Optional[str], user_query: str) -> bool:
    if not proc.triage_question or len(proc.branches) < 2:
        return False
    if _branch_named_in_query(proc, user_query) is not None:
        return False
    if branch_id:
        return False
    if re.search(r"\bor\b", user_query.lower()):
        return True
    scores = [_branch_match_score(b, user_query.lower()) for b in proc.branches]
    best = max(scores, default=0)
    if best == 0:
        return True
    return scores.count(best) > 1


_FEE_GAP = "Verify on the official page"
_FEE_CONFLICT = "Official pages disagree. Use the source links. There is no single fee."


def _public_fee(step) -> str:
    status = getattr(step, "fee_status", None) or "gap"
    if status == "verified":
        return step.fee_lkr
    if status == "conflict":
        return _FEE_CONFLICT
    return _FEE_GAP


def _public_steps(steps):
    return [step.model_copy(update={"fee_lkr": _public_fee(step)}) for step in steps]


def _fees_from_steps(steps) -> str:
    fees = [_public_fee(s) for s in steps if getattr(s, "fee_lkr", None)]
    return " · ".join(fees[:3]) if fees else "See the official page in this file"


def _time_from_steps(steps) -> str:
    times = [s.estimated_time for s in steps if getattr(s, "estimated_time", None)]
    return times[-1] if times else "See the official page in this file"


def build_genui_widgets_for_process(
    proc: GovServiceProcess,
    branch_id: Optional[str] = None,
    user_query: str = "",
    lang: LanguageCode = LanguageCode.EN,
) -> list[dict]:
    """Build strict schema-validated GenUI widget payloads for a government process."""
    widgets: list[dict] = []
    selected_branch = _select_branch(proc, branch_id, user_query)
    audit_note = checked_file_note(lang, proc.last_verified)

    if _needs_triage(proc, branch_id, user_query):
        widgets.append(
            DecisionTriagePayload(
                service_id=proc.service_id,
                question=proc.triage_question or "Which route in this file fits?",
                context_note="Pick the route that matches your papers. The file has more than one.",
                options=[
                    DecisionOption(
                        id=b.branch_id,
                        label=b.label,
                        sublabel=b.description,
                        prompt_reply=b.label,
                    )
                    for b in proc.branches
                ],
            ).model_dump()
        )
        widgets.append(
            FollowUpSuggestionsPayload(
                suggestions=[
                    "Can this be done online?",
                    "Show official links and numbers",
                    "I need this in Sinhala",
                    "I need this in Tamil",
                ]
            ).model_dump()
        )
        widgets = translate_tree(widgets, lang)
        labels = {branch.branch_id: branch.label for branch in proc.branches}
        for widget in widgets:
            if widget.get("widget_type") != "decision_triage":
                continue
            for option in widget.get("options") or []:
                if option.get("id") in labels:
                    option["prompt_reply"] = labels[option["id"]]
        return widgets

    if selected_branch.traps:
        widgets.append(
            TrapAlertPayload(
                service_id=proc.service_id,
                traps=[trap.model_copy(update={"verified_citizens": 0}) for trap in selected_branch.traps],
                evidence=EvidenceLevel.AUDITED,
                evidence_note=audit_note,
            ).model_dump()
        )

    shown_title = proc.title
    if lang == LanguageCode.SI and proc.title_si:
        shown_title = proc.title_si
    elif lang == LanguageCode.TA and proc.title_ta:
        shown_title = proc.title_ta

    public_steps = _public_steps(selected_branch.steps)
    inconsistency_alerts = [
        alert.model_dump()
        for alert in inconsistencies_for_steps(
            proc.service_id,
            selected_branch.steps,
            evidence=EvidenceLevel.AUDITED,
            evidence_note=audit_note,
        )
    ]

    widgets.append(
        JourneyPlannerPayload(
            service_id=proc.service_id,
            service_title=shown_title,
            branch_label=selected_branch.label,
            total_estimated_time=_time_from_steps(selected_branch.steps),
            estimated_cost=_fees_from_steps(selected_branch.steps),
            steps=public_steps,
            last_verified=proc.last_verified,
            branch_id=selected_branch.branch_id,
            evidence=EvidenceLevel.AUDITED,
            evidence_note=audit_note,
        ).model_dump()
    )

    widgets.extend(inconsistency_alerts)

    # Official Contacts & Links Verifier Card (with live health snapshot merged)
    health_map = {item["url"]: item for item in store.load_health_snapshot()}
    enriched_contacts = []
    for c in selected_branch.contacts:
        c_copy = c.model_copy()
        if c_copy.url and c_copy.url in health_map:
            h = health_map[c_copy.url]
            status = str(h.get("status") or "unverified")
            if status == "ok":
                status = "online"
            if status == "rejected":
                status = "broken"
            if status not in {"online", "degraded", "broken", "carrier_locked", "unverified"}:
                status = "unverified"
            c_copy.status = HealthStatus(status)
            c_copy.last_checked = h["checked_at"]
        enriched_contacts.append(c_copy)

    widgets.append(
        OfficialLinksPayload(
            service_id=proc.service_id,
            department=selected_branch.steps[-1].department if selected_branch.steps else proc.category,
            contacts=enriched_contacts,
            evidence=EvidenceLevel.AUDITED,
            evidence_note=audit_note,
        ).model_dump()
    )

    # Time Allocation Timeline & Google Reviews Crowd Reality Check
    time_reviews = get_time_and_reviews(proc.service_id, selected_branch.branch_id)
    if time_reviews:
        widgets.append(
            time_reviews.model_copy(
                update={"evidence": EvidenceLevel.AUDITED, "evidence_note": audit_note}
            ).model_dump()
        )

    # OpenStreetMap Multi-Office Route Map (when steps map to real public buildings)
    stops = extract_office_stops(selected_branch.steps)
    if stops:
        route_warning = (
            "Notice these are separate locations — check travel time between stops!"
            if len(stops) > 1
            else "Verified public office pin on OpenStreetMap."
        )
        widgets.append(
            OfficeRouteMapPayload(
                service_id=proc.service_id,
                route_warning=route_warning,
                stops=stops,
            ).model_dump()
        )

    # Trilingual "What to Say at the Counter" Phrase Card
    if proc.service_id in COUNTER_PHRASES_BY_SERVICE:
        dept, note, phrases = COUNTER_PHRASES_BY_SERVICE[proc.service_id]
        widgets.append(
            CounterPhrasePayload(
                department=dept,
                context_note=note,
                phrases=phrases,
            ).model_dump()
        )

    # Offline Pre-Visit Readiness Pass
    all_docs: list[str] = []
    for step in selected_branch.steps:
        for d in step.required_documents:
            if d not in all_docs:
                all_docs.append(d)

    last_step = selected_branch.steps[-1]
    widgets.append(
        ReadinessPassPayload(
            pass_id=f"PASS-{uuid.uuid4().hex[:6].upper()}",
            service_title=shown_title,
            office_destination=last_step.location,
            appointment_needed=any(s.appointment_required for s in selected_branch.steps),
            appointment_portal=next((s.appointment_url for s in selected_branch.steps if s.appointment_required and s.appointment_url), None),
            checklist_items=all_docs,
            emergency_fallback="If a number or page in this file fails, use the official source links. Do not travel on a guess.",
            evidence=EvidenceLevel.AUDITED,
            evidence_note=audit_note,
        ).model_dump()
    )

    # Follow-up chips
    widgets.append(
        FollowUpSuggestionsPayload(
            suggestions=[
                "Can this be done online?",
                "Show official links and numbers",
                "I need this in Sinhala",
                "I need this in Tamil",
            ]
        ).model_dump()
    )

    return translate_tree(widgets, lang)

