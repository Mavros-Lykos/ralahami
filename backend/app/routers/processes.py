"""Civic process catalog router."""

from fastapi import APIRouter

from app.data.processes import PROCESS_CATALOG

router = APIRouter(prefix="/api/processes", tags=["processes"])


@router.get("")
async def list_processes() -> list[dict]:
    return [
        {
            "service_id": p.service_id,
            "title": p.title,
            "title_si": p.title_si,
            "title_ta": p.title_ta,
            "category": p.category,
            "summary": p.summary,
            "last_verified": p.last_verified,
            "source_urls": p.source_urls,
            "trap_count": sum(len(b.traps) for b in p.branches),
        }
        for p in PROCESS_CATALOG.values()
    ]

