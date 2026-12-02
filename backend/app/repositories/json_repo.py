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
        if not self._flags_file.exists():
            seed_data = self._read_json(self._seed_file, []) if self._seed_file.exists() else []
            self._write_json(self._flags_file, seed_data)
        if not self._validated_file.exists():
            val_seed = (
                self._read_json(self._validated_seed_file, [])
                if self._validated_seed_file.exists()
                else []
            )
            self._write_json(self._validated_file, val_seed)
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
        path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")

    def list_flags(self, service_id: str | None = None) -> list[CitizenFlagRecord]:
        raw = self._read_json(self._flags_file, [])
        records = [CitizenFlagRecord(**item) for item in raw]
        if service_id:
            records = [r for r in records if r.service_id == service_id]
        return sorted(records, key=lambda r: r.upvotes, reverse=True)

    def add_flag(self, payload: CitizenFlagCreate) -> CitizenFlagRecord:
        clean_target, _ = redact_personal_pii(payload.target_value)
        clean_desc, _ = redact_personal_pii(payload.description)
        clean_dept, _ = redact_personal_pii(payload.department)

        flags = self.list_flags()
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
        flags = self.list_flags()
        for f in flags:
            if f.flag_id == flag_id:
                f.upvotes += 1
                if f.upvotes >= 5:
                    f.status = "verified_by_citizens"
                self._write_json(self._flags_file, [item.model_dump() for item in flags])
                return f
        return None

    def update_flag_status(self, flag_id: str, status: str) -> CitizenFlagRecord | None:
        flags = self.list_flags()
        for f in flags:
            if f.flag_id == flag_id:
                f.status = status
                self._write_json(self._flags_file, [item.model_dump() for item in flags])
                return f
        return None

    def delete_flag(self, flag_id: str) -> bool:
        flags = self.list_flags()
        remaining = [f for f in flags if f.flag_id != flag_id]
        if len(remaining) == len(flags):
            return False
        self._write_json(self._flags_file, [item.model_dump() for item in remaining])
        return True

    def save_health_snapshot(self, snapshot: list[dict[str, Any]]) -> None:
        self._write_json(self._health_file, snapshot)

    def load_health_snapshot(self) -> list[dict[str, Any]]:
        return self._read_json(self._health_file, [])

