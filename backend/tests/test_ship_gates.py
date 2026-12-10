"""Hard gates for every pull request: fee conflicts stay conflicts, and answers do not invent 1919."""

from __future__ import annotations

import json
import re

from fastapi.testclient import TestClient

from app.agents.tools import build_genui_widgets_for_process
from app.data.processes import PROCESS_CATALOG, assert_fee_policy, find_matching_process
from app.main import app

client = TestClient(app)

_1919 = re.compile(r"\b1919\b")
_INVENTED_1919 = re.compile(
    r"(called|contacted|transferred|opened a (case|ticket)|handed).{0,40}1919"
    r"|1919.{0,40}(called|contacted|case opened|ticket)",
    re.IGNORECASE,
)


def _stream(session_id: str, message: str, language: str = "en") -> dict:
    with client.stream(
        "POST",
        "/api/chat/stream",
        json={"session_id": session_id, "message": message, "language": language},
    ) as resp:
        body = "".join(resp.iter_text())
    widgets: list[dict] = []
    text_parts: list[str] = []
    current_event: str | None = None
    for line in body.splitlines():
        if line.startswith("event:"):
            current_event = line.split(":", 1)[1].strip()
            continue
        if not line.startswith("data:"):
            continue
        try:
            data = json.loads(line[5:].strip())
        except json.JSONDecodeError:
            continue
        if not isinstance(data, dict):
            continue
        if current_event == "genui_widget":
            widgets.append(data)
        if current_event == "text_delta" and data.get("delta"):
            text_parts.append(str(data["delta"]))
    return {"body": body, "widgets": widgets, "text": "".join(text_parts)}


def _assert_no_1919(label: str, result: dict) -> None:
    blob = f"{result['text']}\n{json.dumps(result['widgets'], ensure_ascii=False)}"
    assert _1919.search(blob) is None, f"{label} mentioned 1919"
    assert _INVENTED_1919.search(blob) is None, f"{label} invented a 1919 handoff"


def test_fee_conflict_stays_a_conflict():
    """A disagreed fee must show both sources and must not collapse to one rupee amount."""
    for proc in PROCESS_CATALOG.values():
        assert_fee_policy(proc)
        for branch in proc.branches:
            for step in branch.steps:
                if step.fee_status == "conflict":
                    assert len(step.fee_source_claims) >= 2
                    assert not any(ch.isdigit() for ch in (step.fee_lkr or ""))

    birth = find_matching_process("birth certificate copy fee")
    assert birth is not None and birth.service_id == "birth-certificate"
    widgets = build_genui_widgets_for_process(birth, user_query="birth certificate copy fee")
    conflict = next(w for w in widgets if w["widget_type"] == "source_inconsistency")
    assert len(conflict["claims"]) >= 2
    assert all(str(c.get("according_to", "")).startswith("According to ") for c in conflict["claims"])
    journey = next(w for w in widgets if w["widget_type"] == "journey_planner")
    assert all("disagree" in step["fee_lkr"] for step in journey["steps"])
    assert not any(any(ch.isdigit() for ch in step["fee_lkr"]) for step in journey["steps"])

    nic = PROCESS_CATALOG["nic-application"]
    nic_widgets = build_genui_widgets_for_process(nic, user_query="NIC fee")
    nic_conflict = next(w for w in nic_widgets if w["widget_type"] == "source_inconsistency")
    assert len(nic_conflict["claims"]) >= 2

    stream = _stream("gate-fee-birth", "How much does a birth certificate copy cost in Sri Lanka?")
    types = [w.get("widget_type") for w in stream["widgets"]]
    assert "source_inconsistency" in types
    card = next(w for w in stream["widgets"] if w.get("widget_type") == "source_inconsistency")
    assert len(card.get("claims") or []) >= 2
    assert "~LKR 200" not in stream["body"]
    journey_cards = [w for w in stream["widgets"] if w.get("widget_type") == "journey_planner"]
    for card_journey in journey_cards:
        for step in card_journey.get("steps") or []:
            fee = str(step.get("fee_lkr") or "")
            if "disagree" in fee.lower() or "verify" in fee.lower():
                assert not any(ch.isdigit() for ch in fee)


def test_catalog_answers_do_not_mention_or_invent_1919():
    questions = [
        ("gate-1919-passport", "How do I renew my Sri Lankan passport?", "en"),
        ("gate-1919-birth", "How much does a birth certificate copy cost in Sri Lanka?", "en"),
        ("gate-1919-licence", "How do I apply for a driving licence in Sri Lanka?", "en"),
        ("gate-1919-al", "A/L certificate attestation for Foreign Ministry", "en"),
        ("gate-1919-nic", "මට නව හැඳුනුම්පතක් ඕනේ", "si"),
        ("gate-1919-police", "පොලිස් නැවත ගිහින් සහතිකයක් අරගෙන යන්නේ කොහොමද?", "si"),
        ("gate-1919-help", "Who should I call for help with a government office?", "en"),
    ]
    for session_id, message, language in questions:
        result = _stream(session_id, message, language)
        _assert_no_1919(message, result)

    for service_id, proc in PROCESS_CATALOG.items():
        widgets = build_genui_widgets_for_process(proc, user_query=proc.title)
        blob = json.dumps(widgets, ensure_ascii=False)
        assert _1919.search(blob) is None, f"{service_id} widgets mentioned 1919"
