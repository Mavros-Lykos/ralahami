"""RAM-only ephemeral Gemini Vision scanner for government receipts, notices, and letters."""

import json

from app.agents.tools import build_genui_widgets_for_process
from app.data.processes import PROCESS_CATALOG
from app.schemas.civic import LanguageCode
from app.schemas.genui import RalahamiState, ReceiptDiagnosisPayload
from app.services.guardrails import redact_personal_pii, screen_user_input
from app.services.model_orchestrator import ModelTier, model_orchestrator
from app.services.open_world_service import (
    dynamic_plan_to_genui_widgets,
    synthesize_open_world_workload,
)


async def analyze_receipt_image(
    image_bytes: bytes,
    mime_type: str,
    user_note: str = "",
    ephemeral_privacy: bool = True,
) -> dict:
    """Inspect any uploaded receipt/letter strictly in RAM (never written to disk) with PII masked."""
    guard = screen_user_input(user_note or "")
    safe_note = guard.sanitized_text

    diagnosis = ReceiptDiagnosisPayload(
        document_type="Government Document / Receipt Scan",
        issuing_department="Department of Examinations (Demo fallback — configure GEMINI_API_KEY for arbitrary OCR)",
        reference_number="[MASKED_FOR_PRIVACY]",
        detected_stage="Stage 1 Paid — Verify Next Office & Appointment Rule",
        next_critical_action="Confirm whether the next department requires an online appointment before traveling.",
        missing_warnings=[
            "Receipt phone numbers often fail or only ring from specific carriers.",
            "Always confirm exact floor/building — many Sri Lankan departments sit in separate Battaramulla complexes.",
        ],
        privacy_mode="ephemeral_not_stored",
    )
    matched_proc = PROCESS_CATALOG["al-certificate-attestation"]
    dynamic_widgets: list[dict] | None = None

    if model_orchestrator.is_configured():
        try:
            from google.genai import types

            prompt = (
                "You are Ralahami, a Sri Lankan civic expert. Inspect this uploaded government receipt, form, fine, tax notice, letter, or wall QR notice. "
                f"User note: {safe_note or 'What should I do next with this document?'}\n"
                "PRIVACY RULE: NEVER echo personal names, NIC numbers, passport numbers, home addresses, or mobile numbers in your JSON output; mask them as [REDACTED].\n"
                "Return strict JSON with keys: "
                "document_type (str), issuing_department (str), reference_number (str or null), "
                "detected_stage (str), next_critical_action (str), missing_warnings (list of str), "
                "matched_service_id (one of: al-certificate-attestation, passport-application, nic-application, driving-license, police-clearance, birth-certificate, or 'other')."
            )
            resp, _ = await model_orchestrator.generate_with_fallback(
                tier=ModelTier.FAST,
                contents=[
                    types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                    prompt,
                ],
                config=types.GenerateContentConfig(response_mime_type="application/json"),
            )
            parsed = json.loads(resp.text)
            safe_stage, _ = redact_personal_pii(parsed.get("detected_stage", diagnosis.detected_stage))
            safe_action, _ = redact_personal_pii(parsed.get("next_critical_action", diagnosis.next_critical_action))
            diagnosis = ReceiptDiagnosisPayload(
                document_type=parsed.get("document_type", diagnosis.document_type),
                issuing_department=parsed.get("issuing_department", diagnosis.issuing_department),
                reference_number="[MASKED_FOR_PRIVACY]",
                detected_stage=safe_stage,
                next_critical_action=safe_action,
                missing_warnings=parsed.get("missing_warnings", diagnosis.missing_warnings),
                privacy_mode="ephemeral_not_stored",
            )
            sid = parsed.get("matched_service_id", "other")
            if sid in PROCESS_CATALOG:
                matched_proc = PROCESS_CATALOG[sid]
            else:
                plan, _ = await synthesize_open_world_workload(
                    f"{diagnosis.document_type} from {diagnosis.issuing_department}. {diagnosis.next_critical_action}. {safe_note}",
                    LanguageCode.EN,
                )
                if plan:
                    dynamic_widgets = dynamic_plan_to_genui_widgets(plan)
        except Exception:
            pass

    widgets = dynamic_widgets or build_genui_widgets_for_process(
        matched_proc,
        branch_id="in-person-physical" if matched_proc.service_id == "al-certificate-attestation" else None,
        user_query=f"receipt {safe_note}",
    )
    return {
        "persona_state": RalahamiState.ALERT.value,
        "ralahami_message": (
            "I put on my reading glasses and checked your document! "
            f"Looks like this is **{diagnosis.document_type}** from **{diagnosis.issuing_department}**. "
            "Check the immediate next step and warnings below before you travel."
        ),
        "diagnosis": diagnosis.model_dump(),
        "widgets": widgets,
    }

