"""Repository factory selecting Firestore or Local JSON cleanly via config."""

import logging
import os

from app.config import settings
from app.repositories.base import TransparencyRepository
from app.repositories.firestore_repo import FirestoreTransparencyRepository
from app.repositories.json_repo import LocalJsonTransparencyRepository

logger = logging.getLogger(__name__)
repository_status = "json"


def create_transparency_repository() -> TransparencyRepository:
    global repository_status
    path = settings.firebase_credentials_path
    if path and os.path.exists(path):
        try:
            repo = FirestoreTransparencyRepository(
                credentials_path=path,
                data_dir=settings.data_dir,
            )
            repository_status = "firestore"
            return repo
        except Exception as exc:
            logger.warning("Firestore did not start (%s). Using the JSON files.", type(exc).__name__)
            repository_status = "json-fallback"
            return LocalJsonTransparencyRepository(data_dir=settings.data_dir)
    repository_status = "json"
    return LocalJsonTransparencyRepository(data_dir=settings.data_dir)

