"""Health check router."""

from fastapi import APIRouter

from app.config import settings
from app.data.processes import PROCESS_CATALOG

router = APIRouter(tags=["health"])


@router.get("/health")
async def health_check() -> dict:
    return {
        "status": "ok",
        "service": settings.app_name,
        "gemini_configured": bool(
            settings.gemini_api_key and settings.gemini_api_key != "your_gemini_api_key_here"
        ),
        "process_count": len(PROCESS_CATALOG),
    }

