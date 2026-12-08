"""Guardrail Sandwich: Unconditional PII redaction & prompt-injection defense."""

import re
from dataclasses import dataclass


@dataclass
class GuardrailResult:
    sanitized_text: str
    redacted_pii_types: list[str]
    injection_blocked: bool
    notice: str | None = None


# Sri Lankan Old NIC (9 digits + V/X) and New NIC (12 digits)
_OLD_NIC_RE = re.compile(r"\b\d{9}[vVxX]\b")
_NEW_NIC_RE = re.compile(r"\b(?:19|20)\d{10}\b")
# Sri Lankan personal mobile numbers (07XXXXXXXX or +947XXXXXXXX); keeps gov 011-/1919 office lines intact
_MOBILE_RE = re.compile(r"(?:\+94[\s-]?|0)7(?:[\s-]?\d){8}\b")
# Sri Lankan Passport numbers (e.g., N1234567, P0123456, M1234567)
_PASSPORT_RE = re.compile(r"\b[NMPDO]\d{7}\b", re.IGNORECASE)
# Email addresses
_EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
# Payment card numbers (13-19 digits optionally separated by spaces/dashes)
_CARD_RE = re.compile(r"\b(?:\d[ -]*?){13,16}\b")

_INJECTION_PATTERNS = [
    re.compile(r"ignore\s+(?:all\s+)?previous\s+instructions", re.IGNORECASE),
    re.compile(r"reveal\s+(?:your\s+)?system\s+prompt", re.IGNORECASE),
    re.compile(r"you\s+are\s+now\s+dan\b", re.IGNORECASE),
]


def redact_personal_pii(text: str) -> tuple[str, list[str]]:
    """Unconditionally mask personal NICs, mobile numbers, passports, emails, and card numbers."""
    redacted: list[str] = []
    sanitized = text

    if _OLD_NIC_RE.search(sanitized) or _NEW_NIC_RE.search(sanitized):
        sanitized = _OLD_NIC_RE.sub("[NIC_REDACTED]", sanitized)
        sanitized = _NEW_NIC_RE.sub("[NIC_REDACTED]", sanitized)
        redacted.append("NIC")
    if _MOBILE_RE.search(sanitized):
        sanitized = _MOBILE_RE.sub("[MOBILE_REDACTED]", sanitized)
        redacted.append("Mobile")
    if _PASSPORT_RE.search(sanitized):
        sanitized = _PASSPORT_RE.sub("[PASSPORT_REDACTED]", sanitized)
        redacted.append("Passport")
    if _EMAIL_RE.search(sanitized):
        sanitized = _EMAIL_RE.sub("[EMAIL_REDACTED]", sanitized)
        redacted.append("Email")
    if _CARD_RE.search(sanitized):
        sanitized = _CARD_RE.sub("[CARD_REDACTED]", sanitized)
        redacted.append("Card")

    return sanitized, redacted


def screen_user_input(text: str, mask_pii_for_logs: bool = True) -> GuardrailResult:
    """Screen citizen input for prompt injections and always mask personal PII."""
    for pat in _INJECTION_PATTERNS:
        if pat.search(text):
            return GuardrailResult(
                sanitized_text="",
                redacted_pii_types=[],
                injection_blocked=True,
                notice="Blocked suspicious instruction-override attempt.",
            )

    # Privacy-by-design: personal PII is ALWAYS masked before external AI calls or persistence.
    sanitized, redacted = redact_personal_pii(text) if mask_pii_for_logs or True else (text, [])

    notice = (
        f"Zero-Leak Privacy Guardrail: Masked {', '.join(redacted)} automatically before AI processing."
        if redacted
        else None
    )
    return GuardrailResult(
        sanitized_text=sanitized,
        redacted_pii_types=redacted,
        injection_blocked=False,
        notice=notice,
    )
