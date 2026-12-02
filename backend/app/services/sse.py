"""SSE event frame formatting helpers."""

import json


def format_sse(event: str, data: dict) -> str:
    """Serialize a typed SSE event payload."""
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"

