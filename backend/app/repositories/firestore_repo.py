"""Cloud Firestore transparency repository with safe startup hydration & graceful fallback."""

import logging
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

logger = logging.getLogger(__name__)


class FirestoreTransparencyRepository(LocalJsonTransparencyRepository):
    """Persists PII-scrubbed public flags, validated guides & link health to Cloud Firestore."""

    def __init__(
        self,
        data_dir: str,
        *,
        credentials_path: str | None = None,
        credentials_dict: dict[str, object] | None = None,
    ) -> None:
        if not credentials_path and not credentials_dict:
            raise ValueError("Provide credentials_path or credentials_dict for Firestore.")
        super().__init__(data_dir=data_dir)
        import firebase_admin
        from firebase_admin import credentials, firestore

        if not firebase_admin._apps:
            cred = credentials.Certificate(credentials_dict or credentials_path)
            firebase_admin.initialize_app(cred)
        self._db = firestore.client()

        # Verify Firestore API is enabled & reachable before accepting traffic
        self._db.collection("ralahami_meta").document("health_ping").get(timeout=4.0)
        self._sync_on_startup()

    def _sync_on_startup(self) -> None:
        """Pull existing Firestore records into local cache, or seed Firestore on first run."""
        flag_docs = [d.to_dict() for d in self._db.collection("ralahami_citizen_flags").stream()]
        if flag_docs:
            self._write_json(self._flags_file, flag_docs)
        else:
            for item in self.list_flags():
                self._safe_set("ralahami_citizen_flags", item.flag_id, item.model_dump())

        val_docs = [d.to_dict() for d in self._db.collection("ralahami_validated").stream()]
        if val_docs:
            self._write_json(self._validated_file, val_docs)
        else:
            for item in self.list_validated_responses():
                self._safe_set("ralahami_validated", item.guidance_id, item.model_dump())

        rep_docs = [d.to_dict() for d in self._db.collection("ralahami_change_reports").stream()]
        if rep_docs:
            self._write_json(self._reports_file, rep_docs)

        health_snap = self._db.collection("ralahami_meta").document("link_health").get()
        if health_snap.exists:
            data = health_snap.to_dict() or {}
            if "items" in data:
                self._write_json(self._health_file, data["items"])

    def _safe_set(self, collection: str, doc_id: str, payload: dict[str, Any]) -> None:
        try:
            self._db.collection(collection).document(doc_id).set(payload)
        except Exception as exc:
            logger.warning("Firestore write skipped (%s/%s): %s", collection, doc_id, exc)

    def add_flag(self, payload: CitizenFlagCreate) -> CitizenFlagRecord:
        record = super().add_flag(payload)
        self._safe_set("ralahami_citizen_flags", record.flag_id, record.model_dump())
        return record

    def upvote_flag(self, flag_id: str) -> CitizenFlagRecord | None:
        record = super().upvote_flag(flag_id)
        if record:
            self._safe_set("ralahami_citizen_flags", record.flag_id, record.model_dump())
        return record

    def update_flag_status(self, flag_id: str, status: str) -> CitizenFlagRecord | None:
        record = super().update_flag_status(flag_id, status)
        if record:
            self._safe_set("ralahami_citizen_flags", record.flag_id, record.model_dump())
        return record

    def delete_flag(self, flag_id: str) -> bool:
        deleted = super().delete_flag(flag_id)
        if deleted:
            try:
                self._db.collection("ralahami_citizen_flags").document(flag_id).delete()
            except Exception as exc:
                logger.warning("Firestore delete skipped (%s): %s", flag_id, exc)
        return deleted

    def save_health_snapshot(self, snapshot: list[dict[str, Any]]) -> None:
        super().save_health_snapshot(snapshot)
        self._safe_set("ralahami_meta", "link_health", {"items": snapshot})

    def record_validated_response(
        self, payload: ValidatedResponseCreate
    ) -> ValidatedResponseRecord:
        record = super().record_validated_response(payload)
        self._safe_set("ralahami_validated", record.guidance_id, record.model_dump())
        return record

    def confirm_validated_response(self, guidance_id: str) -> ValidatedResponseRecord | None:
        record = super().confirm_validated_response(guidance_id)
        if record:
            self._safe_set("ralahami_validated", record.guidance_id, record.model_dump())
        return record

    def add_change_report(self, payload: ChangeReportCreate) -> ChangeReportRecord:
        record = super().add_change_report(payload)
        self._safe_set("ralahami_change_reports", record.report_id, record.model_dump())
        return record

    def upvote_change_report(self, report_id: str) -> ChangeReportRecord | None:
        record = super().upvote_change_report(report_id)
        if record:
            self._safe_set("ralahami_change_reports", record.report_id, record.model_dump())
        return record

    def update_change_report_status(
        self, report_id: str, status: str
    ) -> ChangeReportRecord | None:
        record = super().update_change_report_status(report_id, status)
        if record:
            self._safe_set("ralahami_change_reports", record.report_id, record.model_dump())
        return record

    def close_reports_for_service(self, service_id: str, note: str) -> int:
        before = {item.report_id: item.status for item in self.list_change_reports()}
        closed = super().close_reports_for_service(service_id, note)
        if closed:
            for record in self.list_change_reports():
                if record.service_id == service_id and before.get(record.report_id) != record.status:
                    self._safe_set(
                        "ralahami_change_reports", record.report_id, record.model_dump()
                    )
        return closed
