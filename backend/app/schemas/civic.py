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


class ProcessStep(BaseModel):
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
    triage_question: Optional[str] = None
    branches: list[DecisionBranch]
    last_verified: str
    source_urls: list[str]


