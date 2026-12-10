"""Civic transparency flags & live .gov.lk portal health router."""

from fastapi import APIRouter, HTTPException

from app.schemas.civic import CitizenFlagCreate
from app.services.link_prober import health_snapshot_is_stale, run_gov_health_probe
from app.services.session_store import store

router = APIRouter(prefix="/api/transparency", tags=["transparency"])


@router.get("/flags")
async def get_flags(
    service_id: str | None = None,
    q: str | None = None,
    issue_type: str | None = None,
) -> list[dict]:
    return [
        f.model_dump()
        for f in store.list_flags(
            service_id=service_id,
            query=q,
            issue_type=issue_type,
        )
    ]


@router.post("/flags")
async def create_flag(payload: CitizenFlagCreate) -> dict:
    record = store.add_flag(payload)
    return record.model_dump()


@router.post("/flags/{flag_id}/upvote")
async def upvote_flag(flag_id: str) -> dict:
    updated = store.upvote_flag(flag_id)
    if not updated:
        raise HTTPException(status_code=404, detail="Flag not found")
    return updated.model_dump()


@router.get("/health")
async def get_link_health(refresh: bool = False) -> list[dict]:
    snapshot = store.load_health_snapshot()
    if refresh or health_snapshot_is_stale(snapshot):
        try:
            return await run_gov_health_probe()
        except Exception:
            return snapshot
    return snapshot

