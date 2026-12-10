"""Local JSON persistence implementation for zero-setup development & offline evaluation."""

import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from app.schemas.civic import (
    ChangeReportCreate,
    ChangeReportRecord,
    CitizenFlagCreate,
    CitizenFlagRecord,
    ValidatedResponseCreate,
    ValidatedResponseRecord,
)
from app.services.guardrails import redact_personal_pii

_DATA_PATH = Path(__file__).resolve().parent.parent / "data"
_DEFAULT_SEED_FILE = _DATA_PATH / "seed_flags.json"
_DEFAULT_VALIDATED_SEED_FILE = _DATA_PATH / "seed_validated_responses.json"
_SEED_FLAG_IDS = {
    "flag-al-mobitel-01",
    "flag-mfa-qr-02",
    "flag-1919-hotline-03",
    "flag-mfa-port90-04",
}
_SEED_GUIDE_IDS = {
    "val-al-attestation-01",
    "val-driving-ntmi-02",
}


def _is_seed_flag(flag_id: str) -> bool:
    return flag_id in _SEED_FLAG_IDS or flag_id.startswith("flag-seed")


class LocalJsonTransparencyRepository:
    """File-backed TransparencyRepository storing only anonymized public flags, validated guides & portal health."""

    def __init__(
        self,
        data_dir: str,
        seed_file: Path = _DEFAULT_SEED_FILE,
        validated_seed_file: Path = _DEFAULT_VALIDATED_SEED_FILE,
    ) -> None:
        self._data_dir = Path(data_dir)
        self._data_dir.mkdir(parents=True, exist_ok=True)
        self._flags_file = self._data_dir / "citizen_flags.json"
        self._validated_file = self._data_dir / "validated_responses.json"
        self._reports_file = self._data_dir / "change_reports.json"
        self._health_file = self._data_dir / "link_health.json"
        self._seed_file = seed_file
        self._validated_seed_file = validated_seed_file
        self._ensure_seeded()

    def _ensure_seeded(self) -> None:
        # New stores start empty. Demo seed rows look like citizen traffic and stay hidden if already present.
        if not self._flags_file.exists():
            self._write_json(self._flags_file, [])
        if not self._validated_file.exists():
            self._write_json(self._validated_file, [])
        if not self._reports_file.exists():
            self._write_json(self._reports_file, [])

    @staticmethod
    def _read_json(path: Path, default: Any) -> Any:
        if not path.exists():
            return default
        try:
            return json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            return default

    @staticmethod
    def _write_json(path: Path, payload: Any) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        temporary = path.with_suffix(path.suffix + ".tmp")
        temporary.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
        temporary.replace(path)

    def _all_flags(self) -> list[CitizenFlagRecord]:
        raw = self._read_json(self._flags_file, [])
        return [CitizenFlagRecord(**item) for item in raw]

    def _all_validated(self) -> list[ValidatedResponseRecord]:
        raw = self._read_json(self._validated_file, [])
        return [ValidatedResponseRecord(**item) for item in raw]

    def list_flags(
        self,
        service_id: str | None = None,
        query: str | None = None,
        issue_type: str | None = None,
    ) -> list[CitizenFlagRecord]:
        raw = self._read_json(self._flags_file, [])
        records = [CitizenFlagRecord(**item) for item in raw]
        if service_id:
            records = [r for r in records if r.service_id == service_id]
        if issue_type:
            records = [r for r in records if r.issue_type == issue_type]
        if query:
            q = query.lower().strip()
            records = [
                r
                for r in records
                if q in r.target_value.lower()
                or q in r.description.lower()
                or q in r.department.lower()
                or q in r.service_id.lower()
                or q in r.issue_type.replace("_", " ").lower()
            ]
        records = [r for r in records if not _is_seed_flag(r.flag_id)]
        return sorted(records, key=lambda r: r.upvotes, reverse=True)

    def add_flag(self, payload: CitizenFlagCreate) -> CitizenFlagRecord:
        clean_target, _ = redact_personal_pii(payload.target_value)
        clean_desc, _ = redact_personal_pii(payload.description)
        clean_dept, _ = redact_personal_pii(payload.department)

        flags = self._all_flags()
        for existing in flags:
            if (
                existing.service_id == payload.service_id
                and existing.target_value.lower() == clean_target.lower()
            ):
                existing.upvotes += 1
                self._write_json(self._flags_file, [f.model_dump() for f in flags])
                return existing

        clean_payload = payload.model_copy(
            update={
                "target_value": clean_target,
                "description": clean_desc,
                "department": clean_dept,
            }
        )
        record = CitizenFlagRecord(
            **clean_payload.model_dump(),
            flag_id=f"flag-{uuid.uuid4().hex[:8]}",
            created_at=datetime.now(timezone.utc).isoformat(),
            upvotes=1,
            status="flagged_for_review",
        )
        flags.insert(0, record)
        self._write_json(self._flags_file, [f.model_dump() for f in flags])
        return record

    def upvote_flag(self, flag_id: str) -> CitizenFlagRecord | None:
        flags = self._all_flags()
        for f in flags:
            if f.flag_id == flag_id:
                f.upvotes += 1
                if f.upvotes >= 5:
                    f.status = "verified_by_citizens"
                self._write_json(self._flags_file, [item.model_dump() for item in flags])
                return f
        return None

    def update_flag_status(self, flag_id: str, status: str) -> CitizenFlagRecord | None:
        flags = self._all_flags()
        for f in flags:
            if f.flag_id == flag_id:
                f.status = status
                self._write_json(self._flags_file, [item.model_dump() for item in flags])
                return f
        return None

    def delete_flag(self, flag_id: str) -> bool:
        flags = self._all_flags()
        remaining = [f for f in flags if f.flag_id != flag_id]
        if len(remaining) == len(flags):
            return False
        self._write_json(self._flags_file, [item.model_dump() for item in remaining])
        return True

    def save_health_snapshot(self, snapshot: list[dict[str, Any]]) -> None:
        self._write_json(self._health_file, snapshot)

    def load_health_snapshot(self) -> list[dict[str, Any]]:
        return self._read_json(self._health_file, [])

    # ---- Community-Validated Responses ("Last valid response from [date]") ----

    def list_validated_responses(
        self, service_id: str | None = None, query: str | None = None
    ) -> list[ValidatedResponseRecord]:
        raw = self._read_json(self._validated_file, [])
        records = [ValidatedResponseRecord(**item) for item in raw]
        if service_id:
            records = [r for r in records if r.service_id == service_id]
        if query:
            q = query.lower().strip()
            records = [
                r
                for r in records
                if q in r.topic_title.lower()
                or q in r.response_summary.lower()
                or q in r.service_id.lower()
            ]
        records = [r for r in records if r.guidance_id not in _SEED_GUIDE_IDS]
        return sorted(
            records,
            key=lambda r: (r.last_validated_at, r.helpful_count),
            reverse=True,
        )

    def record_validated_response(
        self, payload: ValidatedResponseCreate
    ) -> ValidatedResponseRecord:
        clean_title, _ = redact_personal_pii(payload.topic_title)
        clean_summary, _ = redact_personal_pii(payload.response_summary)
        clean_tip = redact_personal_pii(payload.citizen_tip)[0] if payload.citizen_tip else None
        now_iso = datetime.now(timezone.utc).isoformat()

        records = self._all_validated()
        for existing in records:
            if (
                existing.service_id == payload.service_id
                and existing.topic_title.lower() == clean_title.lower()
            ):
                existing.helpful_count += 1
                existing.last_validated_at = now_iso
                if clean_tip and clean_tip not in existing.citizen_tips:
                    existing.citizen_tips = [clean_tip, *existing.citizen_tips][:5]
                self._write_json(self._validated_file, [r.model_dump() for r in records])
                return existing

        new_rec = ValidatedResponseRecord(
            service_id=payload.service_id,
            topic_title=clean_title,
            response_summary=clean_summary,
            steps_preview=payload.steps_preview,
            source_urls=payload.source_urls,
            citizen_tip=clean_tip,
            guidance_id=f"val-{uuid.uuid4().hex[:8]}",
            helpful_count=1,
            needs_update_count=0,
            last_validated_at=now_iso,
            created_at=now_iso,
            citizen_tips=[clean_tip] if clean_tip else [],
        )
        records.insert(0, new_rec)
        self._write_json(self._validated_file, [r.model_dump() for r in records])
        return new_rec

    def confirm_validated_response(self, guidance_id: str) -> ValidatedResponseRecord | None:
        records = self._all_validated()
        now_iso = datetime.now(timezone.utc).isoformat()
        for r in records:
            if r.guidance_id == guidance_id:
                r.helpful_count += 1
                r.last_validated_at = now_iso
                self._write_json(self._validated_file, [item.model_dump() for item in records])
                return r
        return None

    # ---- Suspicious / Inconsistent / Needs-Change Feedback Reports ----

    def list_change_reports(
        self,
        service_id: str | None = None,
        query: str | None = None,
        report_type: str | None = None,
    ) -> list[ChangeReportRecord]:
        raw = self._read_json(self._reports_file, [])
        records = []
        for item in raw:
            if item.get("status") == "updated":
                item = {**item, "status": "fixed"}
            records.append(ChangeReportRecord(**item))
        if service_id:
            records = [r for r in records if r.service_id == service_id]
        if report_type:
            records = [r for r in records if r.report_type == report_type]
        if query:
            q = query.lower().strip()
            records = [
                r
                for r in records
                if q in r.topic_title.lower()
                or q in r.details.lower()
                or q in r.service_id.lower()
                or q in (r.suggested_change or "").lower()
                or q in r.report_type.replace("_", " ").lower()
            ]
        return sorted(records, key=lambda r: (r.upvotes, r.created_at), reverse=True)

    def add_change_report(self, payload: ChangeReportCreate) -> ChangeReportRecord:
        clean_title, _ = redact_personal_pii(payload.topic_title)
        clean_details, _ = redact_personal_pii(payload.details)
        clean_change = (
            redact_personal_pii(payload.suggested_change)[0]
            if payload.suggested_change
            else None
        )

        reports = self.list_change_reports()
        record = ChangeReportRecord(
            service_id=payload.service_id,
            topic_title=clean_title,
            report_type=payload.report_type,
            details=clean_details,
            suggested_change=clean_change,
            guidance_id=payload.guidance_id,
            reporter_language=payload.reporter_language,
            report_id=f"rep-{uuid.uuid4().hex[:8]}",
            upvotes=1,
            status="open",
            created_at=datetime.now(timezone.utc).isoformat(),
            status_updated_at=datetime.now(timezone.utc).isoformat(),
        )
        reports.insert(0, record)
        self._write_json(self._reports_file, [r.model_dump() for r in reports])

        # Also increment needs_update_count if linked to a validated guidance item
        if payload.guidance_id:
            validated = self.list_validated_responses()
            for v in validated:
                if v.guidance_id == payload.guidance_id:
                    v.needs_update_count += 1
                    self._write_json(self._validated_file, [item.model_dump() for item in validated])
                    break

        return record

    def upvote_change_report(self, report_id: str) -> ChangeReportRecord | None:
        reports = self.list_change_reports()
        for r in reports:
            if r.report_id == report_id:
                r.upvotes += 1
                self._write_json(self._reports_file, [item.model_dump() for item in reports])
                return r
        return None

    def update_change_report_status(
        self, report_id: str, status: str
    ) -> ChangeReportRecord | None:
        reports = self.list_change_reports()
        now_iso = datetime.now(timezone.utc).isoformat()
        normalized = "fixed" if status == "updated" else status
        for r in reports:
            if r.report_id == report_id:
                r.status = normalized
                r.status_updated_at = now_iso
                if normalized == "fixed" and not r.resolution_note:
                    r.resolution_note = "A moderator marked this note fixed."
                self._write_json(self._reports_file, [item.model_dump() for item in reports])
                return r
        return None

    def close_reports_for_service(self, service_id: str, note: str) -> int:
        """Close the citizen loop after a checked file for this service is updated."""
        reports = self.list_change_reports()
        now_iso = datetime.now(timezone.utc).isoformat()
        closed = 0
        for r in reports:
            if r.service_id != service_id:
                continue
            if r.status not in {"open", "under_review"}:
                continue
            r.status = "fixed"
            r.status_updated_at = now_iso
            r.resolution_note = note
            closed += 1
        if closed:
            self._write_json(self._reports_file, [item.model_dump() for item in reports])
        return closed

