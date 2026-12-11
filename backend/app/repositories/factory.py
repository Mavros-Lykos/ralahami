"""Repository factory selecting Firestore or Local JSON cleanly via config."""

import base64
import json
import logging
import os
from typing import Any

from app.config import settings
from app.repositories.base import TransparencyRepository
from app.repositories.firestore_repo import FirestoreTransparencyRepository
from app.repositories.json_repo import LocalJsonTransparencyRepository

logger = logging.getLogger(__name__)
repository_status = "json"


def parse_firebase_credentials_json(raw: str) -> dict[str, Any]:
    """Accept a service-account JSON string, or the same JSON as base64."""
    text = (raw or "").strip()
    if not text:
        raise ValueError("FIREBASE_CREDENTIALS_JSON is empty.")

    candidates = [text]
    if not text.startswith("{"):
        try:
            decoded = base64.b64decode(text, validate=True).decode("utf-8").strip()
            if decoded:
                candidates.insert(0, decoded)
        except Exception as exc:
            raise ValueError(
                "FIREBASE_CREDENTIALS_JSON must be the service-account JSON, "
                "or that JSON encoded as base64."
            ) from exc

    last_error: Exception | None = None
    for candidate in candidates:
        try:
            parsed = json.loads(candidate)
        except json.JSONDecodeError as exc:
            last_error = exc
            continue
        if not isinstance(parsed, dict):
            raise ValueError("FIREBASE_CREDENTIALS_JSON must decode to a JSON object.")
        if "type" not in parsed or "private_key" not in parsed:
            raise ValueError(
                "FIREBASE_CREDENTIALS_JSON must be a Firebase service-account object "
                "with type and private_key."
            )
        return parsed

    raise ValueError("FIREBASE_CREDENTIALS_JSON is not valid JSON.") from last_error


def _firestore_repo() -> FirestoreTransparencyRepository:
    raw_json = settings.firebase_credentials_json.strip()
    if raw_json:
        return FirestoreTransparencyRepository(
            data_dir=settings.data_dir,
            credentials_dict=parse_firebase_credentials_json(raw_json),
        )
    path = settings.firebase_credentials_path
    if path and os.path.exists(path):
        return FirestoreTransparencyRepository(data_dir=settings.data_dir, credentials_path=path)
    raise FileNotFoundError("Firebase credentials are not configured.")


def create_transparency_repository() -> TransparencyRepository:
    global repository_status
    has_json_env = bool(settings.firebase_credentials_json.strip())
    path = settings.firebase_credentials_path
    if has_json_env or (path and os.path.exists(path)):
        try:
            repo = _firestore_repo()
            repository_status = "firestore"
            return repo
        except Exception as exc:
            logger.warning(
                "Firestore did not start (%s: %s). Using the JSON files.",
                type(exc).__name__,
                exc,
            )
            repository_status = "json-fallback"
            return LocalJsonTransparencyRepository(data_dir=settings.data_dir)
    repository_status = "json"
    return LocalJsonTransparencyRepository(data_dir=settings.data_dir)

