"""Repository factory selecting Firestore or Local JSON cleanly via config."""

import os

from app.config import settings
from app.repositories.base import TransparencyRepository
from app.repositories.firestore_repo import FirestoreTransparencyRepository
from app.repositories.json_repo import LocalJsonTransparencyRepository


def create_transparency_repository() -> TransparencyRepository:
    if settings.firebase_credentials_path and os.path.exists(settings.firebase_credentials_path):
        try:
            return FirestoreTransparencyRepository(
                credentials_path=settings.firebase_credentials_path,
                data_dir=settings.data_dir,
            )
        except Exception:
            pass
    return LocalJsonTransparencyRepository(data_dir=settings.data_dir)

