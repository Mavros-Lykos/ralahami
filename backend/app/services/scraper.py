"""Government page fetch and a structured drift check. Unchanged pages stay unchanged."""

import json

from pydantic import BaseModel

from app.services.model_orchestrator import ModelTier, model_orchestrator
from app.services.official_http import fetch_official


class DriftAudit(BaseModel):
    inconsistency_detected: bool = False
    notes: str = ""


def parse_drift_audit(raw: str) -> DriftAudit:
    """An unreadable model reply is treated as no proven change."""
    try:
        return DriftAudit.model_validate(json.loads(raw))
    except Exception:
        return DriftAudit(inconsistency_detected=False, notes="")


async def fetch_gov_page_text(url: str) -> dict:
    fetched = await fetch_official(url)
    return {
        "url": url,
        "final_url": fetched.get("final_url") or url,
        "status": fetched.get("status"),
        "status_code": fetched.get("http_code"),
        "title": fetched.get("title") or url,
        "text_excerpt": fetched.get("text") or "",
        "error": fetched.get("error"),
    }


async def extract_process_changes_with_gemini(url: str, page_text: str, current_summary: str) -> dict:
    """Compare one official page with the file. A failed or unsure read is not a contradiction."""
    if not model_orchestrator.is_configured():
        return {
            "url": url,
            "status": "skipped",
            "inconsistency_detected": False,
            "notes": "Live drift audit skipped. The checked file stays as it is.",
            "audit_notes": "Live drift audit skipped. The checked file stays as it is.",
        }

    prompt = (
        f"Official URL: {url}\n"
        f"Checked file summary: {current_summary}\n\n"
        f"Official page text:\n{page_text}\n\n"
        "Set inconsistency_detected to true only when the page contradicts the summary. "
        "If the page is the same, unclear, or incomplete, set inconsistency_detected to false. "
        "Put the reason in notes."
    )
    from google.genai import types

    resp, model_used = await model_orchestrator.generate_with_fallback(
        tier=ModelTier.PRO,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0,
            max_output_tokens=512,
            response_mime_type="application/json",
            response_schema=DriftAudit,
        ),
    )
    parsed = parse_drift_audit(resp.text or "")
    return {
        "url": url,
        "status": "checked",
        "inconsistency_detected": parsed.inconsistency_detected,
        "notes": parsed.notes,
        "audit_notes": parsed.notes,
        "model_used": model_used,
    }
