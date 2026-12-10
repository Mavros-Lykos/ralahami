"""Open-world Sri Lankan .gov.lk grounding & dynamic GenUI synthesis for arbitrary workloads."""

import json
import re
import uuid
from typing import Optional
from urllib.parse import urlparse
from pydantic import BaseModel, Field

from app.agents.prompts import RALAHAMI_BASE_PROMPT, get_language_instruction
from app.schemas.civic import (
    HealthStatus,
    LanguageCode,
    OfficialContact,
    ProcessStep,
    TrapWarning,
)
from app.schemas.genui import (
    EvidenceLevel,
    FollowUpSuggestionsPayload,
    GoogleReviewInsight,
    JourneyPlannerPayload,
    OfficialLinksPayload,
    ReadinessPassPayload,
    TimeAndReviewsPayload,
    TimeBlockItem,
    TrapAlertPayload,
)
from app.services.model_orchestrator import ModelTier, model_orchestrator
from app.services.source_conflict import detect_search_fee_inconsistency

_VERIFY = "Verify on the official page"
_FEE_CONFLICT_MSG = "Official pages disagree. Use the source links. There is no single fee."
_PHONE_RE = re.compile(r"(?:\+94[\s-]?)?(?:0\d{2}[\s-]?\d{3}[\s-]?\d{4}|0\d{9}|1\d{3})\b")

_EVIDENCE_NOTES = {
    EvidenceLevel.SEARCH_GROUNDED: (
        "Search-grounded. Confirm the fee and the phone on the cited page before you travel."
    ),
    EvidenceLevel.UNKNOWN: (
        "Not an audited file. Do not travel on a guessed fee or phone number."
    ),
}


class DynamicStepSchema(BaseModel):
    step_number: int
    title: str
    department: str
    location: str
    maps_query: str
    estimated_time: str
    fee_lkr: str
    required_documents: list[str]
    instructions: str
    appointment_required: bool = False
    appointment_url: Optional[str] = None
    working_hours: str = "Mon–Fri, 8:30 AM – 4:15 PM (Public Holidays Closed)"


class DynamicTrapSchema(BaseModel):
    title: str
    severity: str = "medium"
    description: str
    workaround: str
    department: str


class DynamicContactSchema(BaseModel):
    label: str
    url: Optional[str] = None
    phone: Optional[str] = None
    carrier_note: Optional[str] = None


class DynamicTimeBlockSchema(BaseModel):
    phase: str
    duration: str
    percent: int = Field(default=25, ge=5, le=100)
    tip: str


class DynamicReviewInsightSchema(BaseModel):
    place_name: str
    typical_wait: str
    best_time_to_go: str
    review_takeaways: list[str]


class DynamicCivicPlan(BaseModel):
    """Structured GenUI synthesis schema for ANY Sri Lankan government workload."""

    service_slug: str = Field(description="Kebab-case slug, e.g. 'company-registration-roc' or 'epf-claim'")
    service_title: str
    ralahami_intro: str
    total_estimated_time: str
    estimated_cost: str
    recommended_arrival: str = "8:00 AM – 8:30 AM (check online portal first)"
    time_blocks: list[DynamicTimeBlockSchema] = Field(default_factory=list)
    google_reviews: list[DynamicReviewInsightSchema] = Field(default_factory=list)
    steps: list[DynamicStepSchema]
    traps: list[DynamicTrapSchema]
    contacts: list[DynamicContactSchema]
    follow_up_questions: list[str]


def normalize_intent(query: str) -> str:
    words = re.findall(r"[a-z0-9]{3,}", query.lower())
    return " ".join(sorted(set(words))) or query.strip().lower()


def is_gov_lk_url(url: str) -> bool:
    """Search citations must be Sri Lankan government hosts. Contact-list hosts are not enough."""
    host = (urlparse(url).hostname or "").lower()
    return host == "gov.lk" or host.endswith(".gov.lk")


def official_search_citations(citations: list[dict]) -> list[dict]:
    return [item for item in citations if is_gov_lk_url(item.get("url") or "")]


def citations_from_grounding(response: object) -> list[dict]:
    """Citations come from grounding metadata, never from URLs written in the prose."""
    found: list[dict] = []
    candidates = getattr(response, "candidates", None) or []
    if not candidates:
        return found
    meta = getattr(candidates[0], "grounding_metadata", None)
    for chunk in getattr(meta, "grounding_chunks", None) or []:
        web = getattr(chunk, "web", None)
        uri = getattr(web, "uri", None) if web else None
        if not uri:
            continue
        found.append({"title": getattr(web, "title", None) or uri, "url": uri})
    return found


def _digits(value: str) -> str:
    return re.sub(r"\D", "", value or "")


def _number_is_supported(number: str, blob: str) -> bool:
    digits = _digits(number)
    return bool(digits) and digits in _digits(blob)


def _scrub_text(text: str, blob: str) -> str:
    def replace_phone(match: re.Match[str]) -> str:
        if _number_is_supported(match.group(0), blob):
            return match.group(0)
        return "the official page"

    return _PHONE_RE.sub(replace_phone, text)


def scrub_plan(plan: DynamicCivicPlan, grounded_text: str, citations: list[dict]) -> DynamicCivicPlan:
    """Drop a phone, fee, or URL that the tool result did not contain."""
    blob = " ".join([grounded_text, *[item.get("url", "") for item in citations]])
    allowed_urls = {item.get("url") for item in citations if item.get("url")}

    def keep_url(url: Optional[str]) -> Optional[str]:
        if not url:
            return None
        if url in allowed_urls or url in grounded_text:
            return url
        return None

    def keep_fee(fee: str) -> str:
        numbers = re.findall(r"\d[\d,]*", fee or "")
        if any(not _number_is_supported(number, blob) for number in numbers):
            return _VERIFY
        return fee or _VERIFY

    steps = []
    for step in plan.steps:
        steps.append(
            step.model_copy(
                update={
                    "fee_lkr": keep_fee(step.fee_lkr),
                    "instructions": _scrub_text(step.instructions, blob),
                    "appointment_url": keep_url(step.appointment_url),
                }
            )
        )
    contacts = []
    for contact in plan.contacts:
        phone = contact.phone if contact.phone and _number_is_supported(contact.phone, blob) else None
        contacts.append(contact.model_copy(update={"phone": phone, "url": keep_url(contact.url)}))
    return plan.model_copy(
        update={
            "estimated_cost": keep_fee(plan.estimated_cost),
            "steps": steps,
            "contacts": contacts,
            "ralahami_intro": _scrub_text(plan.ralahami_intro, blob),
        }
    )


async def synthesize_open_world_workload(
    query: str,
    lang: LanguageCode,
    adk_note: str | None = None,
) -> tuple[DynamicCivicPlan | None, list[dict], str]:
    """One official search, then one JSON structuring call. No second research pass."""

    def _unpack_cached(value):
        if value is None:
            return None
        if isinstance(value, tuple) and len(value) == 2:
            return value[0], value[1], ""
        return value

    del adk_note
    if not model_orchestrator.is_configured():
        return None, [], ""

    intent = f"{lang.value}:{normalize_intent(query)}"
    if "REDACTED" in query:
        cached = None
    else:
        cached = _unpack_cached(model_orchestrator.get_cached("open_world_intent", intent))
    if cached is not None:
        return cached

    from google.genai import types

    system_inst = (
        f"{RALAHAMI_BASE_PROMPT}\n{get_language_instruction(lang)}\n"
        "Use official Sri Lankan government pages only. "
        "A fee or a phone number may be stated only when that exact value is on the page."
    )
    research_prompt = (
        f"Official pages only for this Sri Lankan government task: {query}\n"
        "Search .gov.lk pages. Report the department, the steps, the documents, and the hours. "
        "Include a fee or a phone number only when the official page prints it. "
        "If the page does not print it, say it must be confirmed on the official page."
    )
    grounded_resp, _ = await model_orchestrator.generate_with_fallback(
        tier=ModelTier.FAST,
        contents=research_prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_inst,
            temperature=0,
            max_output_tokens=1024,
            tools=[types.Tool(google_search=types.GoogleSearch())],
        ),
    )
    grounded_text = (grounded_resp.text or "")[:8000]
    citations = official_search_citations(citations_from_grounding(grounded_resp))
    if not grounded_text or not citations:
        return None, citations, grounded_text

    researched = _unpack_cached(model_orchestrator.get_cached("open_world_research", grounded_text))
    if researched is not None:
        model_orchestrator.set_cached("open_world_intent", intent, researched)
        return researched

    struct_prompt = (
        f"Citizen query: {query}\n\n"
        f"Official research:\n{grounded_text}\n\n"
        f"Source URLs from the search tool:\n{json.dumps(citations, ensure_ascii=False)}\n\n"
        "Turn this into the journey JSON. "
        "If a fee or phone was not in the research, write 'Verify on the official page'. "
        "Do not add a URL that is not in the source list. "
        "ralahami_intro must sound like Ralahami the civic uncle — warm, short, protective — "
        "two or three sentences with documents, office, next step. "
        "No corporate cheer ('Certainly!', 'Great question!'). Prefer 'Sit.', 'Hold the bus.', 'Confirm on the official page.' "
        "Do not list conflicting fee amounts in ralahami_intro; disagreements go in the UI card only."
    )
    struct_resp, _ = await model_orchestrator.generate_with_fallback(
        tier=ModelTier.LITE,
        contents=struct_prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_inst,
            response_mime_type="application/json",
            response_schema=DynamicCivicPlan,
            temperature=0,
            max_output_tokens=2048,
        ),
    )
    plan = scrub_plan(DynamicCivicPlan.model_validate_json(struct_resp.text), grounded_text, citations)
    result = (plan, citations, grounded_text)
    if "REDACTED" not in query:
        model_orchestrator.set_cached("open_world_research", grounded_text, result)
        model_orchestrator.set_cached("open_world_intent", intent, result)
    return result


def dynamic_plan_to_genui_widgets(
    plan: DynamicCivicPlan,
    evidence: EvidenceLevel = EvidenceLevel.SEARCH_GROUNDED,
    grounded_text: str = "",
    citations: list[dict] | None = None,
) -> list[dict]:
    """Convert a DynamicCivicPlan into validated GenUI widget payloads."""
    widgets: list[dict] = []
    note = _EVIDENCE_NOTES.get(evidence, _EVIDENCE_NOTES[EvidenceLevel.SEARCH_GROUNDED])
    cit_list = citations or []

    search_conflict = detect_search_fee_inconsistency(
        plan.service_slug,
        plan.service_title,
        grounded_text,
        cit_list,
        evidence=evidence,
        evidence_note=note,
    )
    search_conflict_payload = None
    if search_conflict:
        plan = plan.model_copy(update={"estimated_cost": _FEE_CONFLICT_MSG})
        search_conflict_payload = search_conflict.model_dump()

    def _step_fee(fee: str) -> str:
        if search_conflict and re.search(r"\d", fee or ""):
            return _FEE_CONFLICT_MSG
        return fee

    steps = [
        ProcessStep(
            step_number=s.step_number,
            title=s.title,
            department=s.department,
            location=s.location,
            maps_query=s.maps_query,
            estimated_time=s.estimated_time,
            fee_lkr=_step_fee(s.fee_lkr),
            required_documents=s.required_documents,
            instructions=s.instructions,
            appointment_required=s.appointment_required,
            appointment_url=s.appointment_url,
            working_hours=s.working_hours,
        )
        for s in plan.steps
    ]

    widgets.append(
        JourneyPlannerPayload(
            service_id=plan.service_slug,
            service_title=plan.service_title,
            branch_label=f"Live Grounded Workflow · {plan.service_title}",
            total_estimated_time=plan.total_estimated_time,
            estimated_cost=plan.estimated_cost,
            steps=steps,
            last_verified="Live search today" if evidence == EvidenceLevel.SEARCH_GROUNDED else "Not audited",
            evidence=evidence,
            evidence_note=note,
        ).model_dump()
    )

    if search_conflict_payload:
        widgets.append(search_conflict_payload)

    if plan.time_blocks or plan.google_reviews:
        from urllib.parse import quote_plus

        widgets.append(
            TimeAndReviewsPayload(
                service_id=plan.service_slug,
                total_door_to_door=plan.total_estimated_time,
                recommended_arrival=plan.recommended_arrival,
                time_blocks=[
                    TimeBlockItem(
                        phase=tb.phase,
                        duration=tb.duration,
                        percent=tb.percent,
                        tip=tb.tip,
                    )
                    for tb in plan.time_blocks
                ]
                or [
                    TimeBlockItem(
                        phase="Prep & Online Portal Check",
                        duration="15 mins",
                        percent=30,
                        tip="Confirm online rules before traveling",
                    ),
                    TimeBlockItem(
                        phase="On-Site Queue & Counter Processing",
                        duration=plan.total_estimated_time,
                        percent=70,
                        tip=plan.recommended_arrival,
                    ),
                ],
                reviews=[
                    GoogleReviewInsight(
                        place_name=rev.place_name,
                        maps_reviews_url=f"https://www.google.com/maps/search/?api=1&query={quote_plus(rev.place_name + ' Sri Lanka')}",
                        typical_wait=rev.typical_wait,
                        best_time_to_go=rev.best_time_to_go,
                        review_takeaways=rev.review_takeaways,
                    )
                    for rev in plan.google_reviews
                ],
                evidence=evidence,
                evidence_note=note,
            ).model_dump()
        )

    contacts = [
        OfficialContact(
            label=c.label,
            url=c.url,
            phone=c.phone,
            carrier_note=c.carrier_note,
            status=HealthStatus.UNVERIFIED if c.phone else HealthStatus.ONLINE,
        )
        for c in plan.contacts
    ] or [
        OfficialContact(
            label="gov.lk",
            url="https://www.gov.lk/",
            carrier_note="Confirm counter documents on the department’s official page before traveling.",
            status=HealthStatus.ONLINE,
        )
    ]

    widgets.append(
        OfficialLinksPayload(
            service_id=plan.service_slug,
            department=steps[-1].department if steps else plan.service_title,
            contacts=contacts,
            evidence=evidence,
            evidence_note=note,
        ).model_dump()
    )

    all_docs: list[str] = []
    for s in steps:
        for d in s.required_documents:
            if d not in all_docs:
                all_docs.append(d)

    widgets.append(
        ReadinessPassPayload(
            pass_id=f"PASS-{uuid.uuid4().hex[:6].upper()}",
            service_title=plan.service_title,
            office_destination=steps[-1].location if steps else "Confirm office location on portal",
            appointment_needed=any(s.appointment_required for s in steps),
            appointment_portal=next((s.appointment_url for s in steps if s.appointment_required and s.appointment_url), None),
            checklist_items=all_docs or ["Original NIC + 2 photocopies", "Any relevant certificates/receipts"],
            emergency_fallback="If any link or phone fails, flag it on Ralahami's Radar and verify via gic.gov.lk.",
            evidence=evidence,
            evidence_note=note,
        ).model_dump()
    )

    widgets.append(
        FollowUpSuggestionsPayload(
            suggestions=plan.follow_up_questions[:4]
            or [
                "Can I do any part of this online?",
                "What documents do I need from my Grama Niladhari?",
                "Translate this checklist to Sinhala / Tamil",
            ]
        ).model_dump()
    )
    return widgets


def build_offline_open_world_scaffold(query: str, lang: LanguageCode) -> tuple[str, list[dict]]:
    """Honest universal civic verification workflow when live Gemini Search is offline."""
    clean_q = query.strip()
    slug = re.sub(r"[^a-z0-9]+", "-", clean_q.lower()).strip("-")[:32] or "custom-gov-service"
    note = _EVIDENCE_NOTES[EvidenceLevel.UNKNOWN]

    widgets = [
        OfficialLinksPayload(
            service_id=slug,
            department="Sri Lanka e-Government Gateway",
            evidence=EvidenceLevel.UNKNOWN,
            evidence_note=_EVIDENCE_NOTES[EvidenceLevel.UNKNOWN],
            contacts=[
                OfficialContact(
                    label="gov.lk",
                    url="https://www.gov.lk/",
                    status=HealthStatus.ONLINE,
                ),
                OfficialContact(
                    label="gov.lk service directory",
                    url="https://www.gov.lk/view_department.php?deptview=1",
                    status=HealthStatus.ONLINE,
                ),
            ],
        ).model_dump(),
        FollowUpSuggestionsPayload(
            suggestions=[
                "Do I need a Grama Niladhari letter for this?",
                "Official pages disagree — what should I trust?",
                "Scan a photo of my form or letter instead",
            ]
        ).model_dump(),
    ]

    if lang == LanguageCode.SI:
        reply = (
            f"\"{clean_q}\" පරීක්ෂා කළ ගොනුවල නැහැ. ගාස්තුව නිල පිටුවෙන් බලන්න. "
            "මෙය ස්වාධීන සහකාරියක් — රජයේ සේවාවක් නොවේ."
        )
    elif lang == LanguageCode.TA:
        reply = (
            f"\"{clean_q}\" சரிபார்த்த கோப்புகளில் இல்லை. கட்டணத்தை அதிகாரப்பூர்வ பக்கத்தில் பாருங்கள். "
            "இது தனி துணை — அரசுச் சேவை அல்ல."
        )
    else:
        reply = (
            f"This office is not in the checked files. Confirm the fee on the official page. "
            f"Nothing below invents a number for \"{clean_q}\"."
        )
    return reply, widgets

