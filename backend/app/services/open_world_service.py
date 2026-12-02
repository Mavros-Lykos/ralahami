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

