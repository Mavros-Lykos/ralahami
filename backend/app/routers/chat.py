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
    mime = file.content_type or "image/jpeg"
    if mime not in allowed_mimes:
        raise HTTPException(status_code=415, detail="Only JPEG, PNG, or WebP images are supported.")
    raw = await file.read()
    if len(raw) > 8 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image exceeds 8MB limit.")
    return await analyze_receipt_image(raw, mime, user_note=note, ephemeral_privacy=True)

