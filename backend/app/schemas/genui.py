"""Strict schemas for Generative UI (GenUI) widgets and dual-channel SSE events."""

from enum import Enum
from typing import Any, Literal, Optional
from pydantic import BaseModel, Field

from .civic import HealthStatus, LanguageCode, OfficialContact, ProcessStep, TrapWarning


class RalahamiState(str, Enum):
    IDLE = "idle"
    LISTENING = "listening"
    THINKING = "thinking"
    READING_DOC = "reading_doc"
    ALERT = "alert"
    READY = "ready"


class EvidenceLevel(str, Enum):
    """How a card earned the right to sound sure."""

    AUDITED = "audited"
    SEARCH_GROUNDED = "search_grounded"
    CITIZEN_REPORTED = "citizen_reported"
    UNKNOWN = "unknown"


class DecisionOption(BaseModel):
    id: str
    label: str
    sublabel: Optional[str] = None
    prompt_reply: str = Field(description="Exact follow-up query sent when citizen taps this option")
    badge: Optional[str] = None


class DecisionTriagePayload(BaseModel):
    widget_type: Literal["decision_triage"] = "decision_triage"
    service_id: str
    question: str
    context_note: str
    options: list[DecisionOption]


class JourneyPlannerPayload(BaseModel):
    widget_type: Literal["journey_planner"] = "journey_planner"
    service_id: str
    service_title: str
    branch_label: str
    total_estimated_time: str
    estimated_cost: str
    steps: list[ProcessStep]
    last_verified: str
    branch_id: str = ""
    evidence: EvidenceLevel = EvidenceLevel.AUDITED
    evidence_note: str = ""


class TrapAlertPayload(BaseModel):
    widget_type: Literal["trap_alert"] = "trap_alert"
    service_id: str
    traps: list[TrapWarning]
    evidence: EvidenceLevel = EvidenceLevel.AUDITED
    evidence_note: str = ""


class SourceClaimLine(BaseModel):
    source_label: str
    url: Optional[str] = None
    statement: str
    according_to: str = Field(
        description="Citizen-facing line: According to [source], [statement]."
    )


class SourceInconsistencyPayload(BaseModel):
    widget_type: Literal["source_inconsistency"] = "source_inconsistency"
    service_id: str
    topic: str
    headline: str = "Official sources disagree on this point"
    claims: list[SourceClaimLine]
    suggestions: list[str]
    evidence: EvidenceLevel = EvidenceLevel.AUDITED
    evidence_note: str = ""


class OfficialLinksPayload(BaseModel):
    widget_type: Literal["official_links"] = "official_links"
    service_id: str
    department: str
    contacts: list[OfficialContact]
    evidence: EvidenceLevel = EvidenceLevel.AUDITED
    evidence_note: str = ""


class ReceiptDiagnosisPayload(BaseModel):
    widget_type: Literal["receipt_diagnosis"] = "receipt_diagnosis"
    document_type: str
    issuing_department: str
    reference_number: Optional[str] = None
    detected_stage: str
    next_critical_action: str
    missing_warnings: list[str]
    privacy_mode: Literal["ephemeral_not_stored", "session_only"] = "ephemeral_not_stored"


class ReadinessPassPayload(BaseModel):
    widget_type: Literal["readiness_pass"] = "readiness_pass"
    pass_id: str
    service_title: str
    office_destination: str
    appointment_needed: bool
    appointment_portal: Optional[str] = None
    checklist_items: list[str]
    emergency_fallback: str
    evidence: EvidenceLevel = EvidenceLevel.AUDITED
    evidence_note: str = ""


class CarrierLine(BaseModel):
    label: str
    phone: Optional[str] = None
    rings_on: str
    fails_on: str
    detail: str


class CarrierGatePayload(BaseModel):
    """Kept for older payloads. New replies do not emit this card."""

    widget_type: Literal["carrier_gate"] = "carrier_gate"
    service_id: str
    headline: str
    stay_home_rule: str
    lines: list[CarrierLine]
    evidence: EvidenceLevel = EvidenceLevel.AUDITED
    evidence_note: str = ""


class FollowUpSuggestionsPayload(BaseModel):
    widget_type: Literal["follow_up_suggestions"] = "follow_up_suggestions"
    suggestions: list[str]


class CounterPhraseItem(BaseModel):
    purpose: str
    english: str
    sinhala: str
    tamil: str


class CounterPhrasePayload(BaseModel):
    widget_type: Literal["counter_phrase"] = "counter_phrase"
    department: str
    context_note: str
    phrases: list[CounterPhraseItem]


class OfficeStopCoord(BaseModel):
    step_number: int
    name: str
    lat: float
    lng: float
    note: str


class OfficeRouteMapPayload(BaseModel):
    widget_type: Literal["office_route_map"] = "office_route_map"
    service_id: str
    route_warning: str
    stops: list[OfficeStopCoord]


class ValidatedGuidanceBannerPayload(BaseModel):
    widget_type: Literal["validated_banner"] = "validated_banner"
    guidance_id: str
    service_id: str
    topic_title: str
    response_summary: str
    helpful_count: int
    needs_update_count: int = 0
    last_validated_at: str
    citizen_tips: list[str] = Field(default_factory=list)


class TimeBlockItem(BaseModel):
    phase: str
    duration: str
    percent: int = Field(ge=5, le=100)
    tip: str


class GoogleReviewInsight(BaseModel):
    place_name: str
    maps_reviews_url: str
    typical_wait: str
    best_time_to_go: str
    review_takeaways: list[str]


class TimeAndReviewsPayload(BaseModel):
    widget_type: Literal["time_and_reviews"] = "time_and_reviews"
    service_id: str
    total_door_to_door: str
    recommended_arrival: str
    time_blocks: list[TimeBlockItem]
    reviews: list[GoogleReviewInsight]
    evidence: EvidenceLevel = EvidenceLevel.AUDITED
    evidence_note: str = ""


class ChatMessageRequest(BaseModel):
    session_id: str = "default-session"
    message: str = Field(min_length=1, max_length=3000)
    language: LanguageCode = LanguageCode.EN
    ephemeral_privacy: bool = True
    service_id: Optional[str] = None
    branch_id: Optional[str] = None


class StreamEvent(BaseModel):
    event: Literal[
        "persona_state",
        "thinking_step",
        "text_delta",
        "genui_widget",
        "citation",
        "guardrail_notice",
        "done",
        "error",
    ]
    data: dict[str, Any]

