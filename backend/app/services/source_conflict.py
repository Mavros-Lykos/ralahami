"""Surface official disagreements instead of picking one fee or deadline."""

from __future__ import annotations

import re
from typing import Optional
from urllib.parse import urlparse

from app.schemas.civic import OfficialSourceClaim, ProcessStep
from app.schemas.genui import EvidenceLevel, SourceClaimLine, SourceInconsistencyPayload

_FEE_AMOUNT_RE = re.compile(r"(?:Rs\.?|LKR)\s*([\d][\d,]*)", re.IGNORECASE)
_SENTENCE_SPLIT = re.compile(r"(?<=[.!?])\s+")


def according_to(source_label: str, statement: str) -> str:
    text = statement.strip()
    if text.endswith("."):
        return f"According to {source_label}, {text}"
    return f"According to {source_label}, {text}."


def _claim_line(claim: OfficialSourceClaim) -> SourceClaimLine:
    return SourceClaimLine(
        source_label=claim.source_label,
        url=claim.url,
        statement=claim.statement,
        according_to=according_to(claim.source_label, claim.statement),
    )


def inconsistency_from_step(
    service_id: str,
    step: ProcessStep,
    *,
    evidence: EvidenceLevel = EvidenceLevel.AUDITED,
    evidence_note: str = "",
    suggestions: Optional[list[str]] = None,
) -> Optional[SourceInconsistencyPayload]:
    if (step.fee_status or "gap") != "conflict":
        return None
    claims = step.fee_source_claims or []
    if len(claims) < 2:
        return None
    topic = f"Fee at step {step.step_number}: {step.title}"
    default_suggestions = [
        "Open each linked official page and note what it says for your channel (online vs counter).",
        "Pay only after you receive an official receipt that matches the page you used.",
        "If counters still disagree, check the department’s official page for which office owns your division — do not travel on an assumed fee.",
    ]
    extra = [item for item in (step.fee_suggestions or []) if item.strip()]
    return SourceInconsistencyPayload(
        service_id=service_id,
        topic=topic,
        claims=[_claim_line(c) for c in claims],
        suggestions=suggestions or (extra + default_suggestions),
        evidence=evidence,
        evidence_note=evidence_note,
    )


def inconsistencies_for_steps(
    service_id: str,
    steps: list[ProcessStep],
    *,
    evidence: EvidenceLevel = EvidenceLevel.AUDITED,
    evidence_note: str = "",
) -> list[SourceInconsistencyPayload]:
    out: list[SourceInconsistencyPayload] = []
    for step in steps:
        payload = inconsistency_from_step(
            service_id,
            step,
            evidence=evidence,
            evidence_note=evidence_note,
        )
        if payload:
            out.append(payload)
    return out


def _label_for_url(url: str, fallback: str) -> str:
    host = (urlparse(url).hostname or "").lower()
    if not host:
        return fallback
    if host.startswith("www."):
        host = host[4:]
    return host


def detect_search_fee_inconsistency(
    service_id: str,
    topic: str,
    grounded_text: str,
    citations: list[dict],
    *,
    evidence: EvidenceLevel = EvidenceLevel.SEARCH_GROUNDED,
    evidence_note: str = "",
) -> Optional[SourceInconsistencyPayload]:
    """When search prose cites more than one rupee amount, show both — do not average."""
    if not grounded_text.strip():
        return None
    amounts: list[str] = []
    for match in _FEE_AMOUNT_RE.finditer(grounded_text):
        normalized = match.group(1).replace(",", "")
        if normalized not in amounts:
            amounts.append(normalized)
    if len(amounts) < 2:
        return None

    sentences = [s.strip() for s in _SENTENCE_SPLIT.split(grounded_text) if s.strip()]
    claim_lines: list[SourceClaimLine] = []
    citation_labels = [
        (item.get("title") or _label_for_url(item.get("url") or "", "Official page"), item.get("url"))
        for item in citations
        if item.get("url")
    ]

    for amount in amounts[:4]:
        sentence = next((s for s in sentences if amount in s.replace(",", "")), "")
        if not sentence:
            continue
        label = "Official search result"
        url: Optional[str] = None
        for cit_title, cit_url in citation_labels:
            host = (urlparse(cit_url or "").hostname or "").lower()
            if host and host in sentence.lower():
                label = cit_title
                url = cit_url
                break
        if url is None and citation_labels:
            idx = min(len(claim_lines), len(citation_labels) - 1)
            label, url = citation_labels[idx]
        statement = sentence if sentence else f"the page mentions Rs {amount}"
        claim_lines.append(
            SourceClaimLine(
                source_label=label,
                url=url,
                statement=statement,
                according_to=according_to(label, statement),
            )
        )

    if len(claim_lines) < 2:
        return None

    return SourceInconsistencyPayload(
        service_id=service_id,
        topic=topic,
        headline="Search found more than one official fee amount",
        claims=claim_lines,
        suggestions=[
            "Treat these as parallel readings, not a blended price.",
            "Confirm on the department page for your exact service channel before you pay.",
            "If only one amount appears at the counter, keep the receipt and the URL you used.",
        ],
        evidence=evidence,
        evidence_note=evidence_note,
    )