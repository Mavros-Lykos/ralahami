"""Async .gov.lk link health prober for the Civic Transparency Engine."""

from datetime import datetime, timedelta, timezone
import asyncio

from app.data.processes import PROCESS_CATALOG
from app.services.official_http import fetch_official
from app.services.session_store import store

HEALTH_MAX_AGE = timedelta(hours=6)


def health_snapshot_is_stale(snapshot: list[dict]) -> bool:
    """A snapshot is stale when it is missing, undated, or older than six hours."""
    if not snapshot:
        return True
    newest: datetime | None = None
    for item in snapshot:
        raw = item.get("checked_at")
        if not raw:
            return True
        try:
            parsed = datetime.fromisoformat(str(raw).replace("Z", "+00:00"))
        except ValueError:
            return True
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)
        if newest is None or parsed > newest:
            newest = parsed
    if newest is None:
        return True
    return datetime.now(timezone.utc) - newest > HEALTH_MAX_AGE


async def probe_single_url(label: str, url: str, service_id: str) -> dict:
    """Measure reachability. A redirect off an official host is rejected and not treated as online."""
    started = datetime.now(timezone.utc)
    fetched = await fetch_official(url, timeout=8.0)
    latency_ms = int((datetime.now(timezone.utc) - started).total_seconds() * 1000)
    status = fetched.get("status") or "broken"
    if status == "ok":
        status = "online"
    elif status == "unreachable":
        status = "broken"
    note = f"HTTP {fetched.get('http_code')}" if fetched.get("http_code") else status
    if fetched.get("error"):
        note = f"{note} · {fetched['error']}"
    return {
        "service_id": service_id,
        "label": label,
        "url": url,
        "final_url": fetched.get("final_url"),
        "status": status,
        "http_code": fetched.get("http_code"),
        "latency_ms": latency_ms,
        "note": note,
        "checked_at": started.isoformat(),
    }


async def run_gov_health_probe() -> list[dict]:
    """Probe all official portals in PROCESS_CATALOG concurrently."""
    targets: list[tuple[str, str, str]] = []
    seen_urls: set[str] = set()
    for proc in PROCESS_CATALOG.values():
        for branch in proc.branches:
            for c in branch.contacts:
                if c.url and c.url not in seen_urls:
                    seen_urls.add(c.url)
                    targets.append((c.label, c.url, proc.service_id))

    results = await asyncio.gather(
        *[probe_single_url(label, url, sid) for label, url, sid in targets]
    )

    store.save_health_snapshot(results)
    return results

