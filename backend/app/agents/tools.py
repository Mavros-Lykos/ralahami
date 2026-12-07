"""ADK FunctionTools & GenUI payload builders for Ralahami."""

from typing import Optional
import uuid

from app.data.office_coords import COUNTER_PHRASES_BY_SERVICE, extract_office_stops
from app.data.processes import PROCESS_CATALOG, find_matching_process
from app.data.time_and_reviews import get_time_and_reviews
from app.schemas.civic import GovServiceProcess
from app.schemas.genui import (
    CarrierGatePayload,
    CarrierLine,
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


_CARRIER_WORDS = ("mobitel", "dialog", "hutch", "airtel")


def _carrier_line(label: str, detail: str, phone: Optional[str] = None) -> Optional[CarrierLine]:
    low = detail.lower()
    if not any(word in low for word in _CARRIER_WORDS):
        return None
    fails = [name for name in ("Dialog", "Hutch", "Airtel") if name.lower() in low]
    rings_on = "Mobitel" if "mobitel" in low else "Not stated"
    fails_on = ", ".join(fails) if fails else "Other networks, or it never rings"
    return CarrierLine(label=label, phone=phone, rings_on=rings_on, fails_on=fails_on, detail=detail)


def build_carrier_gate(proc: GovServiceProcess, branch) -> Optional[dict]:
    """A stay-home card when a published number only rings on one Sri Lankan SIM."""
    lines: list[CarrierLine] = []
    seen: set[str] = set()
    for trap in branch.traps:
        line = _carrier_line(trap.title, f"{trap.description} {trap.workaround}")
        if line and line.label not in seen:
            seen.add(line.label)
            lines.append(line)
    for contact in branch.contacts:
        if not contact.carrier_note:
            continue
        line = _carrier_line(contact.label, contact.carrier_note, contact.phone)
        if line and line.label not in seen:
            seen.add(line.label)
            lines.append(line)
    if not lines:
        return None

    if proc.service_id == "al-certificate-attestation":
        stay = (
            "If your SIM is Dialog, Hutch, or Airtel, the number on the Exam Department receipt may never ring. "
            "Do not get on the bus until the Foreign Ministry appointment exists. The QR for that appointment is on the office wall, not on the receipt."
        )
    else:
        stay = (
            "If the only phone number you have fails on your SIM, stay home. "
            "A dead number is not a reason to spend the bus fare."
        )
    note = f"Hand-audited file. Last checked {proc.last_verified}."
    return CarrierGatePayload(
        service_id=proc.service_id,
        headline="Will this number ring on your SIM?",
        stay_home_rule=stay,
        lines=lines,
        evidence=EvidenceLevel.AUDITED,
        evidence_note=note,
    ).model_dump()


def build_genui_widgets_for_process(
    proc: GovServiceProcess,
    branch_id: Optional[str] = None,
    user_query: str = "",
) -> list[dict]:
    """Build strict schema-validated GenUI widget payloads for a government process."""
    widgets: list[dict] = []
    q_lower = user_query.lower()

    # Check if we need a branching decision triage card first (e.g. A/L Certificate 2001+ vs Physical)
    if (
        proc.service_id == "al-certificate-attestation"
        and not branch_id
        and not any(k in q_lower for k in ["2001", "before 2001", "pre-2001", "receipt", "physical", "online", "digital", "direct"])
    ):
        triage = DecisionTriagePayload(
            service_id=proc.service_id,
            question="Before you leave home — which situation fits your A/L or O/L certificate?",
            context_note=(
                "Huge shortcut: Exams from 2001 onwards can often be attested 100% online without "
                "visiting Battaramulla. Pick one below so I build your exact route:"
            ),
            options=[
                DecisionOption(
                    id="online-2001-plus",
                    label="Exam in 2001 or later (Digital / Direct-to-MFA)",
                    sublabel="Skip Battaramulla queues if your university accepts digital attestation",
                    prompt_reply="My exam was in 2001 or later and I want the online Direct-to-MFA process.",
                    badge="Fastest Route",
                ),
                DecisionOption(
                    id="in-person-physical",
                    label="Need physical stamp / Pre-2001 / Already have Exam receipt",
                    sublabel="Step-by-step route for Pelawatta + Suhurupaya MFA appointment",
                    prompt_reply="I need physical attestation in person (or I already have an Exam Dept receipt).",
                    badge="In-Person + Trap Alerts",
                ),
            ],
        )
        widgets.append(triage.model_dump())

    # Pick the best matching branch
    selected_branch = proc.branches[0]
    if branch_id:
        for b in proc.branches:
            if b.branch_id == branch_id:
                selected_branch = b
                break
    elif proc.service_id == "al-certificate-attestation":
        if any(k in q_lower for k in ["receipt", "battaramulla", "suhurupaya", "physical", "before 2001", "pre-2001", "1919", "mobitel", "appointment"]):
            selected_branch = proc.branches[1]
        elif any(k in q_lower for k in ["2001", "online", "digital", "direct"]):
            selected_branch = proc.branches[0]

    audit_note = (
        f"Hand-audited file. Last checked {proc.last_verified}. "
        "A model is not allowed to replace these steps."
    )

    carrier_gate = build_carrier_gate(proc, selected_branch)
    if carrier_gate:
        widgets.append(carrier_gate)

    # Always surface Traps FIRST (stress-relief & anti-wasted-trip protection)
    if selected_branch.traps:
        widgets.append(
            TrapAlertPayload(
                service_id=proc.service_id,
                traps=selected_branch.traps,
                evidence=EvidenceLevel.AUDITED,
                evidence_note=audit_note,
            ).model_dump()
        )

    # Journey Planner Card with interactive bag-packing checklist
    total_cost = " ~LKR 1,500 – 3,000" if proc.service_id == "al-certificate-attestation" else "See step fees below"
    total_time = "2–5 working days (Online)" if selected_branch.branch_id == "online-2001-plus" else "Plan 1–2 visits (book appointment first!)"
    widgets.append(
        JourneyPlannerPayload(
            service_id=proc.service_id,
            service_title=proc.title,
            branch_label=selected_branch.label,
            total_estimated_time=total_time,
            estimated_cost=total_cost,
            steps=selected_branch.steps,
            last_verified=proc.last_verified,
            evidence=EvidenceLevel.AUDITED,
            evidence_note=audit_note,
        ).model_dump()
    )

    # Official Contacts & Links Verifier Card (with live health snapshot merged)
    health_map = {item["url"]: item for item in store.load_health_snapshot()}
    enriched_contacts = []
    for c in selected_branch.contacts:
        c_copy = c.model_copy()
        if c_copy.url and c_copy.url in health_map:
            h = health_map[c_copy.url]
            c_copy.status = h["status"]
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
            service_title=proc.title,
            office_destination=last_step.location,
            appointment_needed=any(s.appointment_required for s in selected_branch.steps),
            appointment_portal=next((s.appointment_url for s in selected_branch.steps if s.appointment_required and s.appointment_url), None),
            checklist_items=all_docs,
            emergency_fallback="If a receipt phone number fails, do NOT travel unbooked — check eChannelling or Ralahami's Transparency Board first.",
            evidence=EvidenceLevel.AUDITED,
            evidence_note=audit_note,
        ).model_dump()
    )

    # Follow-up chips
    widgets.append(
        FollowUpSuggestionsPayload(
            suggestions=[
                "Check if I can do this 100% online",
                "Show me how to book the eChannelling MFA slot",
                "Report a broken number or wrong 1919 advice",
                "Translate this checklist to Sinhala / Tamil",
            ]
        ).model_dump()
    )

    return widgets

