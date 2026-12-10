"""Community Feedback, Validated Guidance & Suspicious/Needs-Change Reporting router."""

from fastapi import APIRouter, HTTPException

from app.schemas.civic import ChangeReportCreate, ValidatedResponseCreate
from app.services.session_store import store

router = APIRouter(prefix="/api/feedback", tags=["feedback"])


@router.get("/validated")
async def list_validated_guides(
    service_id: str | None = None,
    q: str | None = None,
) -> list[dict]:
    """Return community-validated working Ralahami responses sorted by last validation date."""
    return [
        r.model_dump()
        for r in store.list_validated_responses(service_id=service_id, query=q)
    ]


@router.post("/validated")
async def save_validated_guide(payload: ValidatedResponseCreate) -> dict:
    """Record or reinforce a helpful Ralahami response so other citizens can reuse it."""
    record = store.record_validated_response(payload)
    return record.model_dump()


@router.post("/validated/{guidance_id}/confirm")
async def confirm_validated_guide(guidance_id: str) -> dict:
    """Confirm an existing validated response is still working today (+1 helpful & fresh timestamp)."""
    updated = store.confirm_validated_response(guidance_id)
    if not updated:
        raise HTTPException(status_code=404, detail="Validated response not found")
    return updated.model_dump()


@router.get("/reports")
async def list_change_reports(
    service_id: str | None = None,
    q: str | None = None,
    report_type: str | None = None,
) -> list[dict]:
    """List citizen reports flagging suspicious/inconsistent info or requesting process updates."""
    return [
        r.model_dump()
        for r in store.list_change_reports(
            service_id=service_id,
            query=q,
            report_type=report_type,
        )
    ]


@router.post("/reports")
async def submit_change_report(payload: ChangeReportCreate) -> dict:
    """Submit a PII-scrubbed report when info looks suspicious, inconsistent, or needs changing."""
    record = store.add_change_report(payload)
    return record.model_dump()


@router.post("/reports/{report_id}/upvote")
async def upvote_change_report(report_id: str) -> dict:
    updated = store.upvote_change_report(report_id)
    if not updated:
        raise HTTPException(status_code=404, detail="Report not found")
    return updated.model_dump()
