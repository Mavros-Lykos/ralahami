"""Cloud Firestore transparency repository (optional production backend)."""

from typing import Any

from app.repositories.json_repo import LocalJsonTransparencyRepository
from app.schemas.civic import (
    ChangeReportCreate,
    ChangeReportRecord,
    CitizenFlagCreate,
    CitizenFlagRecord,
    ValidatedResponseCreate,
    ValidatedResponseRecord,
)


class FirestoreTransparencyRepository(LocalJsonTransparencyRepository):
    """Mirrors PII-scrubbed public flags & health checks to Cloud Firestore when configured."""

    def __init__(self, credentials_path: str, data_dir: str) -> None:
        super().__init__(data_dir=data_dir)
        import firebase_admin
        from firebase_admin import credentials, firestore

        if not firebase_admin._apps:
            cred = credentials.Certificate(credentials_path)
            firebase_admin.initialize_app(cred)
        self._db = firestore.client()

    def add_flag(self, payload: CitizenFlagCreate) -> CitizenFlagRecord:
        record = super().add_flag(payload)
        self._db.collection("ralahami_citizen_flags").document(record.flag_id).set(record.model_dump())
        return record

    def upvote_flag(self, flag_id: str) -> CitizenFlagRecord | None:
        record = super().upvote_flag(flag_id)
        if record:
            self._db.collection("ralahami_citizen_flags").document(record.flag_id).set(record.model_dump())
        return record

    def update_flag_status(self, flag_id: str, status: str) -> CitizenFlagRecord | None:
        record = super().update_flag_status(flag_id, status)
        if record:
            self._db.collection("ralahami_citizen_flags").document(record.flag_id).set(record.model_dump())
        return record

    def delete_flag(self, flag_id: str) -> bool:
        deleted = super().delete_flag(flag_id)
        if deleted:
            self._db.collection("ralahami_citizen_flags").document(flag_id).delete()
        return deleted

    def save_health_snapshot(self, snapshot: list[dict[str, Any]]) -> None:
        super().save_health_snapshot(snapshot)
        self._db.collection("ralahami_meta").document("link_health").set({"items": snapshot})

    def record_validated_response(
        self, payload: ValidatedResponseCreate
    ) -> ValidatedResponseRecord:
        record = super().record_validated_response(payload)
        self._db.collection("ralahami_validated").document(record.guidance_id).set(record.model_dump())
        return record

    def confirm_validated_response(self, guidance_id: str) -> ValidatedResponseRecord | None:
        record = super().confirm_validated_response(guidance_id)
        if record:
            self._db.collection("ralahami_validated").document(record.guidance_id).set(record.model_dump())
        return record

    def add_change_report(self, payload: ChangeReportCreate) -> ChangeReportRecord:
        record = super().add_change_report(payload)
        self._db.collection("ralahami_change_reports").document(record.report_id).set(record.model_dump())
        return record

    def upvote_change_report(self, report_id: str) -> ChangeReportRecord | None:
        record = super().upvote_change_report(report_id)
        if record:
            self._db.collection("ralahami_change_reports").document(record.report_id).set(record.model_dump())
        return record

    def update_change_report_status(
        self, report_id: str, status: str
    ) -> ChangeReportRecord | None:
        record = super().update_change_report_status(report_id, status)
        if record:
            self._db.collection("ralahami_change_reports").document(record.report_id).set(record.model_dump())
        return record

