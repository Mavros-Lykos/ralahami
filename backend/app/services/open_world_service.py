"""Open-world Sri Lankan .gov.lk grounding & dynamic GenUI synthesis for arbitrary workloads."""

import json
import re
import uuid
from typing import Optional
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


async def synthesize_open_world_workload(
    query: str, lang: LanguageCode
) -> tuple[DynamicCivicPlan | None, list[dict]]:
    """Ground any Sri Lankan workload on .gov.lk via Google Search, using TTL cache + backup models."""
    if not model_orchestrator.is_configured():
        return None, []

    cache_key = f"{lang.value}:{query}"
    cached = model_orchestrator.get_cached("open_world", cache_key)
    if cached is not None:
        return cached

    try:
        from google.genai import types

        system_inst = f"{RALAHAMI_BASE_PROMPT}\n{get_language_instruction(lang)}"

        # Stage 1 (FAST tier): Google Search Grounding on .gov.lk & public reviews
        research_prompt = (
            f"A Sri Lankan citizen needs help with this government/civic workload: '{query}'.\n"
            "Search official Sri Lankan government portals (.gov.lk, gic.gov.lk, departmental portals) AND "
            "public Google Maps reviews / Reddit / Sri Lankan citizen experience posts to find:\n"
            "1. Exact department(s), ministry, or Divisional Secretariat / Grama Niladhari involved.\n"
            "2. Step-by-step workflow (online portal vs in-person visit), required documents, fees (or 'Verify at counter'), and hours.\n"
            "3. Realistic time allocation breakdown (queue time, counter time, processing days) & recommended arrival time.\n"
            "4. Google Reviews & visitor feedback: common queue bottlenecks, token cutoffs, or counter complaints.\n"
            "5. Official URLs and phone numbers ONLY if directly found in search results."
        )
        grounded_resp, _ = await model_orchestrator.generate_with_fallback(
            tier=ModelTier.FAST,
            contents=research_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_inst,
                temperature=0.2,
                tools=[types.Tool(google_search=types.GoogleSearch())],
            ),
        )

        citations: list[dict] = []
        if grounded_resp.candidates and grounded_resp.candidates[0].grounding_metadata:
            gm = grounded_resp.candidates[0].grounding_metadata
            for chunk in getattr(gm, "grounding_chunks", []) or []:
                web = getattr(chunk, "web", None)
                if web and getattr(web, "uri", None):
                    citations.append({"title": web.title or web.uri, "url": web.uri})

        # Stage 2 (LITE tier — ultra-cheap JSON structuring): convert grounded notes to DynamicCivicPlan
        struct_prompt = (
            f"Citizen query: {query}\n\n"
            f"Grounded Research Findings:\n{grounded_resp.text or ''}\n\n"
            f"Verified Source URLs:\n{json.dumps(citations, ensure_ascii=False)}\n\n"
            "Convert this into a structured, actionable Ralahami Journey Plan JSON. "
            "CRITICAL: Never invent phone numbers or URLs not present in the research findings."
        )
        struct_resp, _ = await model_orchestrator.generate_with_fallback(
            tier=ModelTier.LITE,
            contents=struct_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_inst,
                response_mime_type="application/json",
                response_schema=DynamicCivicPlan,
                temperature=0.2,
            ),
        )
        plan = DynamicCivicPlan.model_validate_json(struct_resp.text)
        result = (plan, citations)
        model_orchestrator.set_cached("open_world", cache_key, result)
        return result
    except Exception:
        return None, []


def dynamic_plan_to_genui_widgets(plan: DynamicCivicPlan) -> list[dict]:
    """Convert a DynamicCivicPlan into validated GenUI widget payloads."""
    widgets: list[dict] = []

    if plan.traps:
        traps = [
            TrapWarning(
                id=f"dyn-trap-{i}",
                severity=t.severity,
                title=t.title,
                description=t.description,
                workaround=t.workaround,
                verified_citizens=1,
                department=t.department,
            )
            for i, t in enumerate(plan.traps)
        ]
        widgets.append(TrapAlertPayload(service_id=plan.service_slug, traps=traps).model_dump())

    steps = [
        ProcessStep(
            step_number=s.step_number,
            title=s.title,
            department=s.department,
            location=s.location,
            maps_query=s.maps_query,
            estimated_time=s.estimated_time,
            fee_lkr=s.fee_lkr,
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
            last_verified="Live Grounded Today",
        ).model_dump()
    )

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
            label="Government Information Centre (GIC)",
            url="https://www.gic.gov.lk/",
            phone="1919",
            carrier_note="Always verify exact counter documents on the department portal before traveling.",
            status=HealthStatus.ONLINE,
        )
    ]

    widgets.append(
        OfficialLinksPayload(
            service_id=plan.service_slug,
            department=steps[-1].department if steps else plan.service_title,
            contacts=contacts,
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
        ).model_dump()
    )

    widgets.append(
        FollowUpSuggestionsPayload(
            suggestions=plan.follow_up_questions[:4]
            or [
