"""Shared test fixtures."""

import pytest

from app.services.rate_limit import RateLimitMiddleware


@pytest.fixture(autouse=True)
def disable_per_minute_chat_limits(monkeypatch):
    """Full suite streams many /api/chat requests; keep concurrency tests real."""
    monkeypatch.setattr(RateLimitMiddleware, "_allowed", lambda self, ip, bucket, limit: True)