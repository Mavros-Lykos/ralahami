#!/usr/bin/env python3
"""Run the citizen question battery and print a pass/fail report."""

import subprocess
import sys


def main() -> int:
    cmd = [
        sys.executable,
        "-m",
        "pytest",
        "tests/test_citizen_question_battery.py::test_citizen_question_battery_report",
        "-s",
        "--tb=no",
        "-q",
    ]
    return subprocess.call(cmd)


if __name__ == "__main__":
    raise SystemExit(main())