"""Civic moderator / admin router (zero user PII, zero chat logs — manages public flags & workflows)."""

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field

from app.config import settings
from app.data.processes import PROCESS_CATALOG, save_process_workflow
from app.schemas.civic import GovServiceProcess
from app.services.model_orchestrator import model_orchestrator
from app.services.scraper import extract_process_changes_with_gemini, fetch_gov_page_text
from app.services.session_store import store


def verify_admin_token(x_admin_token: str = Header(default="")) -> None:
    if not x_admin_token or x_admin_token != settings.admin_token:
        raise HTTPException(status_code=401, detail="Invalid or missing X-Admin-Token")


router = APIRouter(
    prefix="/api/admin",
    tags=["admin"],
    dependencies=[Depends(verify_admin_token)],
)


class FlagStatusUpdate(BaseModel):
    status: str = Field(
        pattern="^(flagged_for_review|verified_by_citizens|promoted_trap|resolved_fixed)$"
    )


class ReportStatusUpdate(BaseModel):
    status: str = Field(pattern="^(open|under_review|updated|dismissed)$")


@router.patch("/reports/{report_id}")
async def update_report_status(report_id: str, payload: ReportStatusUpdate) -> dict:
    updated = store.update_change_report_status(report_id, payload.status)
    if not updated:
        raise HTTPException(status_code=404, detail="Report not found")
    return updated.model_dump()


@router.patch("/flags/{flag_id}")
async def update_flag_status(flag_id: str, payload: FlagStatusUpdate) -> dict:
    updated = store.update_flag_status(flag_id, payload.status)
    if not updated:
        raise HTTPException(status_code=404, detail="Flag not found")
    return updated.model_dump()


@router.delete("/flags/{flag_id}")
async def delete_flag(flag_id: str) -> dict:
    if not store.delete_flag(flag_id):
        raise HTTPException(status_code=404, detail="Flag not found")
    return {"deleted": True, "flag_id": flag_id}


@router.get("/models/status")
async def get_model_orchestrator_status() -> dict:
    """Inspect active model tiers, rate-limit cooldowns, cache hits, and zero-cost skips."""
    return model_orchestrator.get_status_snapshot()


@router.get("/workflows")
async def get_all_workflows() -> list[dict]:
    return [p.model_dump(mode="json") for p in PROCESS_CATALOG.values()]


@router.put("/workflows/{service_id}")
async def update_workflow(service_id: str, payload: GovServiceProcess) -> dict:
    if payload.service_id != service_id:
        raise HTTPException(status_code=400, detail="service_id mismatch")
    saved = save_process_workflow(payload)
    return saved.model_dump(mode="json")


@router.post("/workflows/{service_id}/audit")
async def run_workflow_drift_audit(service_id: str) -> dict:
    proc = PROCESS_CATALOG.get(service_id)
    if not proc:
        raise HTTPException(status_code=404, detail="Workflow not found")

    results = []
    for url in proc.source_urls[:2]:
        try:
            scraped = await fetch_gov_page_text(url)
            diff = await extract_process_changes_with_gemini(
                url=url,
                page_text=scraped["text_excerpt"],
                current_summary=proc.summary,
            )
            results.append({"url": url, "status": "checked", **diff})
        except Exception as exc:
            results.append({"url": url, "status": "fetch_error", "error": type(exc).__name__})
    return {"service_id": service_id, "audits": results}

