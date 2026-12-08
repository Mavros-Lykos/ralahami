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


def strip_camera_metadata(raw: bytes, mime: str) -> bytes:
    """Drop camera EXIF before a photo is sent. The picture itself is still required to read the paper."""
    if mime == "image/jpeg":
        return _strip_jpeg_exif(raw)
    if mime == "image/png":
        return _strip_png_text(raw)
    return raw


def _strip_jpeg_exif(data: bytes) -> bytes:
    if not data.startswith(b"\xff\xd8"):
        return data
    out = bytearray(data[:2])
    index = 2
    while index + 4 <= len(data):
        if data[index] != 0xFF:
            out.extend(data[index:])
            break
        marker = data[index + 1]
        if marker == 0xDA:
            out.extend(data[index:])
            break
        if marker == 0x01 or 0xD0 <= marker <= 0xD9:
            out.extend(data[index : index + 2])
            index += 2
            continue
        length = int.from_bytes(data[index + 2 : index + 4], "big")
        if length < 2 or index + 2 + length > len(data):
            out.extend(data[index:])
            break
        if marker != 0xE1:
            out.extend(data[index : index + 2 + length])
        index += 2 + length
    return bytes(out)


def _strip_png_text(data: bytes) -> bytes:
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        return data
    out = bytearray(data[:8])
    index = 8
    while index + 12 <= len(data):
        length = int.from_bytes(data[index : index + 4], "big")
        chunk_type = data[index + 4 : index + 8]
        end = index + 12 + length
        if end > len(data):
            out.extend(data[index:])
            break
        if chunk_type not in {b"eXIf", b"tEXt", b"zTXt", b"iTXt"}:
            out.extend(data[index:end])
        index = end
        if chunk_type == b"IEND":
            break
    return bytes(out)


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
        document_type="Government document",
        issuing_department="Unknown until the scan is read",
        reference_number="[MASKED_FOR_PRIVACY]",
        detected_stage="Unread — confirm the office on the paper",
        next_critical_action="Name the office on the paper, or wait for the scan. Do not travel on a guess.",
        missing_warnings=[
            "Confirm the next office on the official page before you travel.",
        ],
        privacy_mode="ephemeral_not_stored",
    )
    if not model_orchestrator.is_configured():
        return {
            "persona_state": RalahamiState.READY.value,
            "ralahami_message": "The photo is not stored. Lookup is off, so it was not sent to a model. Name the office on the paper.",
            "diagnosis": diagnosis.model_dump(),
            "widgets": [diagnosis.model_dump()],
            "image_sent_to_model": False,
        }

    matched_proc = None
    dynamic_widgets: list[dict] | None = None
    image_bytes = strip_camera_metadata(image_bytes, mime_type)

    try:
            from google.genai import types

            prompt = (
                "You are Ralahami, a Sri Lankan civic expert. Inspect this uploaded government receipt, form, fine, tax notice, or letter. "
                f"User note: {safe_note or 'What should I do next with this document?'}\n"
                "PRIVACY RULE: NEVER echo personal names, NIC numbers, passport numbers, home addresses, or mobile numbers in your JSON output; mask them as [REDACTED].\n"
                "Do not assume a mobile network, a wall QR, or a particular office trap. Match only what is on the paper.\n"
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

    if matched_proc is not None:
        widgets = build_genui_widgets_for_process(
            matched_proc,
            user_query=safe_note or diagnosis.document_type,
        )
    elif dynamic_widgets:
        widgets = dynamic_widgets
    else:
        widgets = [diagnosis.model_dump()]
    message, _ = redact_personal_pii(
        f"This looks like {diagnosis.document_type} from {diagnosis.issuing_department}. "
        "Camera details were removed. The picture was sent for this request and was not stored. "
        "Confirm the next office on the official page before you travel."
    )
    diagnosis_payload = diagnosis.model_dump()
    for key in ("document_type", "issuing_department", "detected_stage", "next_critical_action"):
        diagnosis_payload[key], _ = redact_personal_pii(str(diagnosis_payload.get(key) or ""))
    diagnosis_payload["missing_warnings"] = [
        redact_personal_pii(str(item))[0] for item in diagnosis_payload.get("missing_warnings") or []
    ]
    return {
        "persona_state": RalahamiState.READY.value,
        "ralahami_message": message,
        "diagnosis": diagnosis_payload,
        "widgets": widgets,
        "image_sent_to_model": True,
    }

