"""Repository interfaces for swappable persistence backends (JSON / Firestore / SQL)."""

from typing import Any, Protocol

from app.schemas.civic import (
    ChangeReportCreate,
    ChangeReportRecord,
    CitizenFlagCreate,
    CitizenFlagRecord,
    ValidatedResponseCreate,
    ValidatedResponseRecord,
)


class TransparencyRepository(Protocol):
    """Contract for storing public, PII-scrubbed citizen flags, validated guides, and health snapshots."""

    def list_flags(
        self,
        service_id: str | None = None,
        query: str | None = None,
        issue_type: str | None = None,
    ) -> list[CitizenFlagRecord]: ...

    def add_flag(self, payload: CitizenFlagCreate) -> CitizenFlagRecord: ...

    def upvote_flag(self, flag_id: str) -> CitizenFlagRecord | None: ...

    def update_flag_status(self, flag_id: str, status: str) -> CitizenFlagRecord | None: ...

    def delete_flag(self, flag_id: str) -> bool: ...

    def list_validated_responses(
        self, service_id: str | None = None, query: str | None = None
    ) -> list[ValidatedResponseRecord]: ...

    def record_validated_response(
        self, payload: ValidatedResponseCreate
    ) -> ValidatedResponseRecord: ...

    def confirm_validated_response(self, guidance_id: str) -> ValidatedResponseRecord | None: ...

    def list_change_reports(
        self,
        service_id: str | None = None,
        query: str | None = None,
        report_type: str | None = None,
    ) -> list[ChangeReportRecord]: ...

    def add_change_report(self, payload: ChangeReportCreate) -> ChangeReportRecord: ...

    def upvote_change_report(self, report_id: str) -> ChangeReportRecord | None: ...

    def update_change_report_status(
        self, report_id: str, status: str
    ) -> ChangeReportRecord | None: ...

    def close_reports_for_service(
        self, service_id: str, note: str
    ) -> int: ...

    def save_health_snapshot(self, snapshot: list[dict[str, Any]]) -> None: ...

    def load_health_snapshot(self) -> list[dict[str, Any]]: ...

