"""Async .gov.lk link health prober for the Civic Transparency Engine."""

from datetime import datetime, timezone
import asyncio
import httpx

from app.data.processes import PROCESS_CATALOG
from app.services.session_store import store


async def probe_single_url(client: httpx.AsyncClient, label: str, url: str, service_id: str) -> dict:
    """Measure real HTTP reachability, TLS errors, and response latency of a .gov.lk portal."""
    started = datetime.now(timezone.utc)
    try:
        resp = await client.get(url, follow_redirects=True)
        latency_ms = int((datetime.now(timezone.utc) - started).total_seconds() * 1000)
        status = "online" if resp.status_code < 400 else "degraded"
        note = f"HTTP {resp.status_code}"
        if ":90" in url:
            status = "degraded"
            note += " · Non-standard port :90 (may fail on strict networks)"
        return {
            "service_id": service_id,
            "label": label,
            "url": url,
            "status": status,
            "http_code": resp.status_code,
            "latency_ms": latency_ms,
            "note": note,
            "checked_at": started.isoformat(),
        }
    except Exception as exc:
        latency_ms = int((datetime.now(timezone.utc) - started).total_seconds() * 1000)
        return {
            "service_id": service_id,
            "label": label,
            "url": url,
            "status": "broken",
            "http_code": None,
            "latency_ms": latency_ms,
            "note": f"Unreachable / TLS error: {type(exc).__name__}",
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

    async with httpx.AsyncClient(timeout=8.0, verify=False) as client:
        results = await asyncio.gather(
            *[probe_single_url(client, label, url, sid) for label, url, sid in targets]
        )

    store.save_health_snapshot(results)
    return results

