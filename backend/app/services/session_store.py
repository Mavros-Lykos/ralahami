"""Shared persistence store facade backed by the configured TransparencyRepository."""

from app.repositories import create_transparency_repository

store = create_transparency_repository()
