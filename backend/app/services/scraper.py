"""Government .gov.lk page scraper + Gemini structured extractor for drift detection."""

import httpx
from bs4 import BeautifulSoup

from app.services.model_orchestrator import ModelTier, model_orchestrator


async def fetch_gov_page_text(url: str) -> dict:
    """Fetch and clean readable text from an official .gov.lk webpage."""
    async with httpx.AsyncClient(timeout=10.0, verify=False, follow_redirects=True) as client:
        resp = await client.get(url)
        resp.raise_for_status()
        soup = BeautifulSoup(resp.text, "html.parser")
        for tag in soup(["script", "style", "noscript"]):
            tag.decompose()
        text = " ".join(soup.get_text(separator=" ").split())
        return {
            "url": url,
            "status_code": resp.status_code,
            "title": soup.title.string.strip() if soup.title and soup.title.string else url,
            "text_excerpt": text[:6000],
        }


async def extract_process_changes_with_gemini(url: str, page_text: str, current_summary: str) -> dict:
    """Use PRO tier (with automatic fallback) to detect .gov.lk policy drift vs citizen ground truth."""
    if not model_orchestrator.is_configured():
        return {
            "url": url,
            "inconsistency_detected": False,
            "summary": "Live Gemini drift audit skipped (API key not configured). Static verified rules active.",
        }

    prompt = (
        f"Official URL: {url}\n"
        f"Known Citizen Ground Truth: {current_summary}\n\n"
        f"Scraped Page Text:\n{page_text}\n\n"
        "Compare the scraped official page against the known ground truth. "
        "Identify any missing appointment requirements, unclear fees, broken guidance, or contradictions in 3 bullet points."
    )
    resp, model_used = await model_orchestrator.generate_with_fallback(
        tier=ModelTier.PRO,
        contents=prompt,
    )
    return {
        "url": url,
        "inconsistency_detected": True,
        "model_used": model_used,
        "audit_notes": resp.text,
    }

