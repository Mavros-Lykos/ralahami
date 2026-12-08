"""Per-IP write limits, plus a smaller cap and a concurrency cap for model routes."""

import time

from fastapi.responses import JSONResponse

_CHAT_PATHS = {"/api/chat/stream", "/api/scan-document"}


class RateLimitMiddleware:
    def __init__(
        self,
        app,
        limit: int = 120,
        window_seconds: int = 60,
        chat_limit: int = 20,
        chat_concurrency: int = 10,
    ) -> None:
        self.app = app
        self.limit = limit
        self.window_seconds = window_seconds
        self.chat_limit = chat_limit
        self.chat_concurrency = chat_concurrency
        self._hits: dict[str, list[float]] = {}
        self._chat_inflight = 0

    def try_begin_chat(self) -> bool:
        if self._chat_inflight >= self.chat_concurrency:
            return False
        self._chat_inflight += 1
        return True

    def end_chat(self) -> None:
        self._chat_inflight = max(0, self._chat_inflight - 1)

    def _allowed(self, ip: str, bucket: str, limit: int) -> bool:
        now = time.monotonic()
        key = f"{bucket}:{ip}"
        recent = [stamp for stamp in self._hits.get(key, []) if now - stamp < self.window_seconds]
        if len(recent) >= limit:
            self._hits[key] = recent
            return False
        recent.append(now)
        self._hits[key] = recent[-limit:]
        return True

    async def __call__(self, scope, receive, send) -> None:
        if scope["type"] != "http" or scope.get("method") not in {"POST", "PUT", "PATCH", "DELETE"}:
            await self.app(scope, receive, send)
            return
        path = scope.get("path", "")
        if not path.startswith("/api/"):
            await self.app(scope, receive, send)
            return

        client = scope.get("client")
        ip = client[0] if client else "local"
        if path in _CHAT_PATHS:
            if not self._allowed(ip, "chat", self.chat_limit) or not self.try_begin_chat():
                response = JSONResponse(
                    status_code=429,
                    content={"detail": "Too many desk requests. Wait a minute and try again."},
                )
                await response(scope, receive, send)
                return
            try:
                await self.app(scope, receive, send)
            finally:
                self.end_chat()
            return

        if not self._allowed(ip, "write", self.limit):
            response = JSONResponse(
                status_code=429,
                content={"detail": "Too many requests. Wait a minute and try again."},
            )
            await response(scope, receive, send)
            return
        await self.app(scope, receive, send)
