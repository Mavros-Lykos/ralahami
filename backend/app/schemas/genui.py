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


class TrapAlertPayload(BaseModel):
    widget_type: Literal["trap_alert"] = "trap_alert"
    service_id: str
    traps: list[TrapWarning]


class OfficialLinksPayload(BaseModel):
    widget_type: Literal["official_links"] = "official_links"
    service_id: str
    department: str
    contacts: list[OfficialContact]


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


class FollowUpSuggestionsPayload(BaseModel):
    widget_type: Literal["follow_up_suggestions"] = "follow_up_suggestions"
    suggestions: list[str]


