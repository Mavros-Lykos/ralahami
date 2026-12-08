"""Chat SSE streaming & ephemeral receipt vision router."""

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import StreamingResponse

from app.agents.orchestrator import stream_ralahami_chat
from app.schemas.genui import ChatMessageRequest
from app.services.vision_service import analyze_receipt_image

router = APIRouter(prefix="/api", tags=["chat"])


@router.post("/chat/stream")
async def chat_stream(req: ChatMessageRequest) -> StreamingResponse:
    return StreamingResponse(
        stream_ralahami_chat(
            message=req.message,
            language=req.language,
            ephemeral_privacy=True,
            service_id=req.service_id,
            branch_id=req.branch_id,
        ),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@router.post("/scan-document")
async def scan_document(
    file: UploadFile = File(...),
    note: str = Form(""),
) -> dict:
    allowed_mimes = {"image/jpeg", "image/png", "image/webp"}
    mime = file.content_type or ""
    if mime not in allowed_mimes:
        raise HTTPException(status_code=415, detail="Only JPEG, PNG, or WebP images are supported.")
    raw = bytearray()
    while len(raw) <= 8 * 1024 * 1024:
        block = await file.read(256 * 1024)
        if not block:
            break
        raw.extend(block)
    if len(raw) > 8 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image must be a non-empty file under 8MB.")
    if not raw:
        raise HTTPException(status_code=413, detail="Image must be a non-empty file under 8MB.")
    payload = bytes(raw)
    if not _matches_image_signature(payload, mime):
        raise HTTPException(status_code=415, detail="The file contents do not match a JPEG, PNG, or WebP image.")
    safe_note = note.strip()[:500]
    return await analyze_receipt_image(payload, mime, user_note=safe_note, ephemeral_privacy=True)


def _matches_image_signature(raw: bytes, mime: str) -> bool:
    if mime == "image/jpeg":
        return raw.startswith(b"\xff\xd8\xff")
    if mime == "image/png":
        return raw.startswith(b"\x89PNG\r\n\x1a\n")
    if mime == "image/webp":
        return len(raw) >= 12 and raw[:4] == b"RIFF" and raw[8:12] == b"WEBP"
    return False

