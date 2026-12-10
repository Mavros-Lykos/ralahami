"""Core domain schemas for Sri Lankan government processes and transparency records."""

from enum import Enum
from typing import Optional
from pydantic import BaseModel, Field


class LanguageCode(str, Enum):
    EN = "en"
    SI = "si"
    TA = "ta"


class HealthStatus(str, Enum):
    ONLINE = "online"
    DEGRADED = "degraded"
    BROKEN = "broken"
    CARRIER_LOCKED = "carrier_locked"
    UNVERIFIED = "unverified"


class OfficialContact(BaseModel):
    label: str
    url: Optional[str] = None
    phone: Optional[str] = None
    carrier_note: Optional[str] = None
    status: HealthStatus = HealthStatus.ONLINE
    last_checked: Optional[str] = None
    citizen_reports_count: int = 0


class TrapWarning(BaseModel):
    id: str
    severity: str = Field(default="high", description="high | medium | info")
    title: str
    description: str
    workaround: str
    verified_citizens: int = 0
    department: str


class OfficialSourceClaim(BaseModel):
    """One official page's statement when another disagrees — never merged into a single fee."""

    source_label: str
    url: Optional[str] = None
    statement: str


class ProcessStep(BaseModel):
    step_number: int
    title: str
    department: str
    location: str
    maps_query: str
    estimated_time: str
    fee_lkr: str
    fee_status: str = Field(default="gap", pattern="^(verified|conflict|gap)$")
    fee_source_claims: list[OfficialSourceClaim] = Field(default_factory=list)
    fee_suggestions: list[str] = Field(default_factory=list)
    required_documents: list[str]
    instructions: str
    appointment_required: bool = False
    appointment_url: Optional[str] = None
    working_hours: str = "Mon–Fri, 8:30 AM – 4:15 PM (Public Holidays Closed)"
    trap_ids: list[str] = Field(default_factory=list)


class DecisionBranch(BaseModel):
    branch_id: str
    label: str
    description: str
    steps: list[ProcessStep]
    contacts: list[OfficialContact]
    traps: list[TrapWarning]


class GovServiceProcess(BaseModel):
    service_id: str
    title: str
    title_si: str
    title_ta: str
    category: str
    summary: str
    keywords: list[str]
    needs_any: list[str] = Field(
        default_factory=list,
        description="If set, the question must contain at least one of these phrases before this file can match.",
    )
    needs_also_any: list[str] = Field(
        default_factory=list,
        description="If set, the question must also contain at least one of these phrases before this file can match.",
    )
    not_this_if: list[str] = Field(
        default_factory=list,
        description="If the question contains one of these phrases, this file is the wrong office.",
    )
    triage_question: Optional[str] = None
    branches: list[DecisionBranch]
    last_verified: str
    source_urls: list[str]


class CitizenFlagCreate(BaseModel):
    service_id: str
    department: str
    issue_type: str = Field(
        description="dead_phone | broken_link | carrier_locked | wrong_hotline_info | hidden_qr | office_rule_mismatch"
    )
    target_value: str = Field(description="The phone number, URL, or rule that failed")
    description: str = Field(min_length=5, max_length=600)
    reporter_language: LanguageCode = LanguageCode.EN


class CitizenFlagRecord(CitizenFlagCreate):
    flag_id: str
    created_at: str
    upvotes: int = 1
    status: str = "flagged_for_review"


class ValidatedResponseCreate(BaseModel):
    service_id: str
    topic_title: str = Field(min_length=3, max_length=160)
    response_summary: str = Field(min_length=10, max_length=2500)
    steps_preview: list[str] = Field(default_factory=list)
    source_urls: list[str] = Field(default_factory=list)
    citizen_tip: Optional[str] = Field(default=None, max_length=400)


class ValidatedResponseRecord(ValidatedResponseCreate):
    guidance_id: str
    helpful_count: int = 1
    needs_update_count: int = 0
    last_validated_at: str
    created_at: str
    citizen_tips: list[str] = Field(default_factory=list)


class ChangeReportCreate(BaseModel):
    service_id: str = "general"
    topic_title: str = Field(min_length=3, max_length=160)
    report_type: str = Field(
        default="suspicious_info",
        description="suspicious_info | inconsistency | needs_change | outdated_rule",
    )
    details: str = Field(min_length=5, max_length=1000)
    suggested_change: Optional[str] = Field(default=None, max_length=800)
    guidance_id: Optional[str] = None
    reporter_language: LanguageCode = LanguageCode.EN


class ChangeReportRecord(ChangeReportCreate):
    report_id: str
    upvotes: int = 1
    status: str = "open"
    created_at: str
    status_updated_at: Optional[str] = None
    resolution_note: Optional[str] = None


