"""Redacted catalog-miss log. No images. No raw identity numbers."""

from __future__ import annotations

import json
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path

from app.services.guardrails import redact_personal_pii

_LOG = Path(__file__).resolve().parent.parent / "data" / "miss_log.jsonl"
_MAX_LINES_READ = 2000


def record_catalog_miss(redacted_query: str, reason: str = "catalog_miss") -> None:
    """Append one anonymized miss. Caps query length. Never stores photos."""
    text, _ = redact_personal_pii(redacted_query or "")
    text = text.strip()
    if not text:
        return
    clean_reason = (reason or "catalog_miss").strip()[:64] or "catalog_miss"
    _LOG.parent.mkdir(parents=True, exist_ok=True)
    line = {
        "at": datetime.now(timezone.utc).isoformat(),
        "query": text[:300],
        "reason": clean_reason,
    }
    with _LOG.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps(line, ensure_ascii=False) + "\n")


def _parse_at(value: object) -> datetime | None:
    if not value:
        return None
    try:
        parsed = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed


def list_catalog_misses(limit: int = 40, since_days: int | None = None) -> list[dict]:
    """Newest misses first. Used by the moderator overview to pick the next file to write."""
    if not _LOG.is_file():
        return []
    lines = _LOG.read_text(encoding="utf-8").splitlines()[-_MAX_LINES_READ:]
    cutoff = None
    if since_days is not None:
        cutoff = datetime.now(timezone.utc) - timedelta(days=max(1, since_days))
    rows: list[dict] = []
    for raw in reversed(lines):
        raw = raw.strip()
        if not raw:
            continue
        try:
            item = json.loads(raw)
        except json.JSONDecodeError:
            continue
        if not isinstance(item, dict) or not item.get("query"):
            continue
        if cutoff is not None:
            parsed = _parse_at(item.get("at"))
            if parsed is None or parsed < cutoff:
                continue
        rows.append(
            {
                "at": item.get("at"),
                "query": str(item.get("query"))[:300],
                "reason": str(item.get("reason") or "catalog_miss")[:64],
            }
        )
        if len(rows) >= limit:
            break
    return rows


def summarize_catalog_misses(limit: int = 15, since_days: int | None = None) -> dict:
    """Aggregate miss queries so owners see what citizens ask outside the catalog."""
    rows = list_catalog_misses(limit=2000 if since_days else 500, since_days=since_days)
    grouped: dict[str, dict] = {}
    reasons: Counter[str] = Counter()
    for row in rows:
        key = " ".join(str(row["query"]).lower().split())
        if not key:
            continue
        bucket = grouped.setdefault(
            key,
            {
                "query": str(row["query"]).strip(),
                "count": 0,
                "reasons": Counter(),
                "last_seen": row.get("at"),
            },
        )
        bucket["count"] += 1
        reason = str(row.get("reason") or "catalog_miss")
        bucket["reasons"][reason] += 1
        reasons[reason] += 1
        seen = str(row.get("at") or "")
        if seen and (not bucket["last_seen"] or seen > str(bucket["last_seen"])):
            bucket["last_seen"] = row.get("at")
    ranked = sorted(grouped.values(), key=lambda item: (-item["count"], item["query"].lower()))
    top = [
        {
            "query": item["query"],
            "count": item["count"],
            "last_seen": item["last_seen"],
            "reasons": dict(item["reasons"]),
        }
        for item in ranked[:limit]
    ]
    return {
        "total_logged": len(rows),
        "window_days": since_days,
        "by_reason": dict(reasons),
        "top_queries": top,
        "recent": rows[:limit],
    }