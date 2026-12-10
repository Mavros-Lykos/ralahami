"""Civic moderator desk — public flags, change reports, and checked files. No chat logs."""

from datetime import date

from fastapi import APIRouter, Depends, Header, HTTPException, Request
from pydantic import BaseModel, Field

from app.config import settings
from app.data.processes import (
    PROCESS_CATALOG,
    confirm_process_draft,
    load_process_draft,
    save_process_draft,
)
from app.schemas.civic import GovServiceProcess
from app.services.link_prober import run_gov_health_probe
from app.services.miss_log import summarize_catalog_misses
from app.services.model_orchestrator import model_orchestrator
from app.services.operators import (
    CreateOperatorBody,
    LoginBody,
    OperatorRecord,
    PasswordChangeBody,
    PatchOperatorBody,
    operators,
    public_operator,
)
from app.repositories import factory as repository_factory
from app.services.scraper import extract_process_changes_with_gemini, fetch_gov_page_text
from app.services.session_store import store

WRONG_LOGIN = "Username or password is wrong."


def get_current_operator(x_admin_token: str = Header(default="")) -> OperatorRecord:
    operator = operators.resolve(x_admin_token or "")
    if not operator:
        raise HTTPException(status_code=401, detail="Sign in to open the desk.")
    return operator


def require_owner(operator: OperatorRecord = Depends(get_current_operator)) -> OperatorRecord:
    if operator.role != "owner":
        raise HTTPException(status_code=403, detail="Only an owner can manage people.")
    return operator


public_router = APIRouter(prefix="/api/admin", tags=["admin"])
router = APIRouter(
    prefix="/api/admin",
    tags=["admin"],
    dependencies=[Depends(get_current_operator)],
)


@public_router.post("/login")
async def login(payload: LoginBody, request: Request) -> dict:
    ip = request.client.host if request.client else "local"
    if not operators.login_allowed(ip):
        raise HTTPException(status_code=429, detail="Too many sign-in attempts. Wait and try again.")
    operator = operators.authenticate(payload.username, payload.password)
    if not operator:
        operators.note_login_failure(ip)
        raise HTTPException(status_code=401, detail=WRONG_LOGIN)
    token = operators.issue_session(operator)
    return {"token": token, "operator": public_operator(operator)}


@router.post("/logout")
async def logout(x_admin_token: str = Header(default="")) -> dict:
    operators.revoke(x_admin_token or "")
    return {"ok": True}


class FlagStatusUpdate(BaseModel):
    status: str = Field(
        pattern="^(flagged_for_review|verified_by_citizens|promoted_trap|resolved_fixed)$"
    )


class ReportStatusUpdate(BaseModel):
    status: str = Field(pattern="^(open|under_review|updated|fixed|dismissed)$")


class WorkflowSummaryPatch(BaseModel):
    summary: str = Field(min_length=10, max_length=4000)


def _close_notes_for_file(service_id: str) -> int:
    return store.close_reports_for_service(
        service_id,
        "The checked office file was updated. This note was marked fixed.",
    )


def _workflow_card(proc: GovServiceProcess) -> dict:
    return {
        "service_id": proc.service_id,
        "title": proc.title,
        "category": proc.category,
        "summary": proc.summary,
        "last_verified": proc.last_verified,
        "source_urls": proc.source_urls,
        "branch_count": len(proc.branches),
        "step_count": sum(len(branch.steps) for branch in proc.branches),
    }


@router.get("/session")
async def get_session(operator: OperatorRecord = Depends(get_current_operator)) -> dict:
    return {
        "ok": True,
        "env": settings.app_env,
        "gemini_configured": model_orchestrator.is_configured(),
        "file_count": len(PROCESS_CATALOG),
        "store": repository_factory.repository_status,
        "operator": public_operator(operator),
    }


@router.get("/operators")
async def list_operators(owner: OperatorRecord = Depends(require_owner)) -> dict:
    del owner
    return {"items": [public_operator(item) for item in operators.list_operators()]}


@router.post("/operators")
async def create_operator(
    payload: CreateOperatorBody, owner: OperatorRecord = Depends(require_owner)
) -> dict:
    del owner
    try:
        created = operators.create(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return public_operator(created)


@router.patch("/operators/{operator_id}")
async def patch_operator(
    operator_id: str,
    payload: PatchOperatorBody,
    owner: OperatorRecord = Depends(require_owner),
) -> dict:
    del owner
    try:
        updated = operators.patch(operator_id, payload)
    except KeyError:
        raise HTTPException(status_code=404, detail="Person not found")
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    if payload.active is False or payload.password:
        operators.revoke_operator_sessions(operator_id)
    return public_operator(updated)


@router.post("/password")
async def change_own_password(
    payload: PasswordChangeBody,
    operator: OperatorRecord = Depends(get_current_operator),
) -> dict:
    try:
        operators.change_password(operator.operator_id, payload.current_password, payload.new_password)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    operators.revoke_operator_sessions(operator.operator_id)
    token = operators.issue_session(operator)
    return {"ok": True, "token": token}


@router.get("/overview")
async def get_overview() -> dict:
    flags = [f.model_dump() for f in store.list_flags()]
    reports = [r.model_dump() for r in store.list_change_reports()]
    open_flag_states = {"flagged_for_review", "verified_by_citizens", "promoted_trap"}
    open_report_states = {"open", "under_review"}
    return {
        "desk": {
            "env": settings.app_env,
            "gemini_configured": model_orchestrator.is_configured(),
        },
        "flags": {
            "total": len(flags),
            "open": sum(1 for item in flags if item.get("status") in open_flag_states),
            "items": flags,
        },
        "reports": {
            "total": len(reports),
            "open": sum(1 for item in reports if item.get("status") in open_report_states),
            "items": reports,
        },
        "files": {
            "total": len(PROCESS_CATALOG),
            "items": [_workflow_card(proc) for proc in PROCESS_CATALOG.values()],
        },
        "health": store.load_health_snapshot(),
        "models": model_orchestrator.get_status_snapshot(),
        "catalog_misses": summarize_catalog_misses(limit=8, since_days=7),
    }


@router.get("/catalog-misses")
async def get_catalog_misses(days: int = 7) -> dict:
    window = min(max(days, 1), 31)
    return summarize_catalog_misses(limit=25, since_days=window)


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
    return model_orchestrator.get_status_snapshot()


@router.post("/health/probe")
async def probe_official_sites() -> list[dict]:
    return await run_gov_health_probe()


@router.get("/workflows")
async def get_all_workflows() -> list[dict]:
    return [p.model_dump(mode="json") for p in PROCESS_CATALOG.values()]


@router.get("/workflows/{service_id}")
async def get_workflow(service_id: str) -> dict:
    proc = PROCESS_CATALOG.get(service_id)
    if not proc:
        raise HTTPException(status_code=404, detail="File not found")
    return proc.model_dump(mode="json")


@router.patch("/workflows/{service_id}")
async def patch_workflow_summary(service_id: str, payload: WorkflowSummaryPatch) -> dict:
    proc = PROCESS_CATALOG.get(service_id)
    if not proc:
        raise HTTPException(status_code=404, detail="File not found")
    updated = proc.model_copy(
        update={
            "summary": payload.summary.strip(),
            "last_verified": date.today().isoformat(),
        }
    )
    try:
        saved = save_process_draft(updated)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    closed = _close_notes_for_file(service_id)
    return {
        "status": "draft",
        "workflow": saved.model_dump(mode="json"),
        "closed_reports": closed,
    }


@router.put("/workflows/{service_id}")
async def update_workflow(service_id: str, payload: GovServiceProcess) -> dict:
    if payload.service_id != service_id:
        raise HTTPException(status_code=400, detail="service_id mismatch")
    try:
        saved = save_process_draft(payload)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    closed = _close_notes_for_file(service_id)
    return {
        "status": "draft",
        "workflow": saved.model_dump(mode="json"),
        "closed_reports": closed,
    }


@router.get("/workflows/{service_id}/draft")
async def get_workflow_draft(service_id: str) -> dict:
    draft = load_process_draft(service_id)
    if draft is None:
        raise HTTPException(status_code=404, detail="No draft")
    return {"status": "draft", "workflow": draft.model_dump(mode="json")}


@router.post("/workflows/{service_id}/confirm")
async def confirm_workflow(service_id: str, _: OperatorRecord = Depends(require_owner)) -> dict:
    try:
        saved = confirm_process_draft(service_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    closed = _close_notes_for_file(service_id)
    return {
        "status": "live",
        "workflow": saved.model_dump(mode="json"),
        "closed_reports": closed,
    }


@router.post("/workflows/{service_id}/audit")
async def run_workflow_drift_audit(service_id: str) -> dict:
    proc = PROCESS_CATALOG.get(service_id)
    if not proc:
        raise HTTPException(status_code=404, detail="File not found")

    results = []
    for url in proc.source_urls[:2]:
        try:
            scraped = await fetch_gov_page_text(url)
            if scraped.get("status") == "rejected":
                results.append(
                    {
                        "url": url,
                        "status": "rejected",
                        "final_url": scraped.get("final_url"),
                        "inconsistency_detected": False,
                        "notes": "Redirect left the official host. The page was not read.",
                        "audit_notes": "Redirect left the official host. The page was not read.",
                    }
                )
                continue
            diff = await extract_process_changes_with_gemini(
                url=scraped.get("final_url") or url,
                page_text=scraped["text_excerpt"],
                current_summary=proc.summary,
            )
            results.append({"url": url, "final_url": scraped.get("final_url"), **diff})
        except Exception as exc:
            results.append({"url": url, "status": "fetch_error", "error": type(exc).__name__})
    return {"service_id": service_id, "audits": results}
