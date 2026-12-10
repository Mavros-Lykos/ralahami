"""Moderator loop, Radar seed filtering, and weekly catalog misses."""

import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

from fastapi.testclient import TestClient

from app.main import app
from app.services.link_prober import health_snapshot_is_stale

client = TestClient(app)


def _admin_headers() -> dict:
    login = client.post(
        "/api/admin/login",
        json={"username": "desk", "password": "desk-local-only"},
    )
    assert login.status_code == 200, login.text
    return {"X-Admin-Token": login.json()["token"]}


def test_change_report_pipeline_and_file_update_closes_notes():
    created = client.post(
        "/api/feedback/reports",
        json={
            "service_id": "passport-application",
            "topic_title": "One-day passport fee note",
            "report_type": "outdated_rule",
            "details": "The counter quoted a fee that is not on the checked file.",
            "reporter_language": "en",
        },
    )
    assert created.status_code == 200
    report_id = created.json()["report_id"]
    assert created.json()["status"] == "open"

    headers = _admin_headers()
    reviewed = client.patch(
        f"/api/admin/reports/{report_id}",
        json={"status": "under_review"},
        headers=headers,
    )
    assert reviewed.status_code == 200
    assert reviewed.json()["status"] == "under_review"

    listed = client.get("/api/feedback/reports", params={"service_id": "passport-application"})
    assert listed.status_code == 200
    match = next(item for item in listed.json() if item["report_id"] == report_id)
    assert match["status"] == "under_review"

    current = client.get("/api/admin/workflows/passport-application", headers=headers)
    assert current.status_code == 200
    saved = client.patch(
        "/api/admin/workflows/passport-application",
        json={"summary": current.json()["summary"]},
        headers=headers,
    )
    assert saved.status_code == 200, saved.text
    assert saved.json()["closed_reports"] >= 1

    listed_after = client.get("/api/feedback/reports", params={"service_id": "passport-application"})
    closed = next(item for item in listed_after.json() if item["report_id"] == report_id)
    assert closed["status"] == "fixed"
    assert "updated" in (closed.get("resolution_note") or "").lower()

    draft = Path(__file__).resolve().parents[1] / "app" / "data" / "workflows" / "drafts" / "passport-application.json"
    if draft.exists():
        draft.unlink()


def test_public_radar_hides_seed_flags():
    flags = client.get("/api/transparency/flags")
    assert flags.status_code == 200
    ids = {item["flag_id"] for item in flags.json()}
    assert "flag-al-mobitel-01" not in ids
    assert "flag-mfa-qr-02" not in ids
    assert "flag-1919-hotline-03" not in ids
    assert "flag-mfa-port90-04" not in ids


def test_health_snapshot_freshness():
    assert health_snapshot_is_stale([]) is True
    fresh = [{"checked_at": datetime.now(timezone.utc).isoformat()}]
    assert health_snapshot_is_stale(fresh) is False
    old = [{"checked_at": (datetime.now(timezone.utc) - timedelta(hours=7)).isoformat()}]
    assert health_snapshot_is_stale(old) is True


def test_catalog_misses_this_week_excludes_older_rows(tmp_path, monkeypatch):
    from app.services import miss_log

    log = tmp_path / "miss_log.jsonl"
    now = datetime.now(timezone.utc)
    rows = [
        {"at": (now - timedelta(days=10)).isoformat(), "query": "old land registry question", "reason": "open_world"},
        {"at": now.isoformat(), "query": "how do I get a land registry extract", "reason": "open_world"},
        {"at": now.isoformat(), "query": "how do I get a land registry extract", "reason": "catalog_miss"},
        {"at": (now - timedelta(days=2)).isoformat(), "query": "aswesuma eligibility this year", "reason": "open_world_empty"},
    ]
    log.write_text("\n".join(json.dumps(row) for row in rows) + "\n", encoding="utf-8")
    monkeypatch.setattr(miss_log, "_LOG", log)
    summary = miss_log.summarize_catalog_misses(limit=10, since_days=7)
    queries = [item["query"] for item in summary["top_queries"]]
    assert "old land registry question" not in queries
    assert summary["top_queries"][0]["query"] == "how do I get a land registry extract"
    assert summary["top_queries"][0]["count"] == 2
    assert summary["total_logged"] == 3
    assert summary["window_days"] == 7


def test_admin_catalog_misses_requires_sign_in():
    locked = client.get("/api/admin/catalog-misses")
    assert locked.status_code == 401
    headers = _admin_headers()
    opened = client.get("/api/admin/catalog-misses?days=7", headers=headers)
    assert opened.status_code == 200
    body = opened.json()
    assert body["window_days"] == 7
    assert "top_queries" in body
