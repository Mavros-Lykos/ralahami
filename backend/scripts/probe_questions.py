"""Ask a fixed set of citizen questions and print what the desk got right.

This does not call a model. It checks the checked files, the conflict cards,
and the unknown path. A human still has to read the Sinhala and Tamil lines.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.agents.tools import build_genui_widgets_for_process
from app.data.processes import find_matching_process

QUESTIONS = [
    ("passport renewal", "How do I renew a passport I already had?", "passport-application"),
    ("passport fee", "What is the passport fee?", "passport-application"),
    ("first passport", "This is my first passport. I never held one.", "passport-application"),
    ("birth fee", "What is the birth certificate copy fee?", "birth-certificate"),
    ("revenue licence", "Revenue licence for a motorcycle", "revenue-licence"),
    ("driving licence", "How do I get a driving licence?", "driving-license"),
    ("epf", "What is my EPF balance?", "epf-balance"),
    ("etf", "Where do I check ETF?", "etf-balance"),
    ("business name", "I want to register a business name", "business-name"),
    ("company", "How do I register a company?", "company-registration"),
    ("aswesuma", "Am I eligible for Aswesuma?", None),
    ("nic", "How do I apply for a NIC?", "nic-application"),
    ("police", "Police clearance certificate", "police-clearance"),
    ("attestation", "A/L certificate attestation for the foreign ministry", "al-certificate-attestation"),
]


def _digits(text: str) -> bool:
    return bool(re.search(r"\d", text))


def main() -> int:
    failures = 0
    rows = []
    for name, question, expected in QUESTIONS:
        proc = find_matching_process(question)
        got = proc.service_id if proc else None
        problems: list[str] = []
        if got != expected:
            problems.append(f"opened {got}, expected {expected}")
        notes = []
        if proc:
            widgets = build_genui_widgets_for_process(proc, user_query=question)
            journey = next(w for w in widgets if w["widget_type"] == "journey_planner")
            fees = " | ".join(step["fee_lkr"] for step in journey["steps"])
            if any(_digits(step["fee_lkr"]) for step in journey["steps"]):
                problems.append("a fee line still contains a number")
            conflicts = [w for w in widgets if w["widget_type"] == "source_inconsistency"]
            if expected == "birth-certificate" and not conflicts:
                problems.append("birth fee did not show the source disagreement")
            if conflicts:
                notes.append(conflicts[0]["claims"][0]["according_to"][:140])
            if name == "first passport" and journey.get("branch_id") != "passport-first":
                problems.append(f"branch was {journey.get('branch_id')}")
            notes.append(fees[:180])
        else:
            notes.append("No checked file. The desk must refuse rather than guess.")
        status = "FAIL" if problems else "PASS"
        if problems:
            failures += 1
        rows.append({"question": question, "status": status, "problems": problems, "notes": notes})
        print(f"{status}  {question}")
        for problem in problems:
            print(f"      {problem}")
        for note in notes:
            print(f"      {note}")

    report = ROOT / "probe-report.json"
    report.write_text(json.dumps(rows, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\n{len(rows) - failures} passed, {failures} failed. Report: {report}")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
