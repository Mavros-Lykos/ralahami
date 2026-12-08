"""Dynamic loader for externalized Sri Lankan .gov.lk workflow JSON definitions.

Workflow JSON is the source of office facts. Product code must not special-case a carrier or a one-off field note.
"""

import json
import re
from pathlib import Path

from app.schemas.civic import GovServiceProcess

_SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")

_WORKFLOWS_DIR = Path(__file__).resolve().parent / "workflows"


def load_process_catalog(workflows_dir: Path = _WORKFLOWS_DIR) -> dict[str, GovServiceProcess]:
    """Load all *.json civic process definitions from disk so new services require zero code edits."""
    catalog: dict[str, GovServiceProcess] = {}
    if not workflows_dir.exists():
        return catalog
    for file_path in sorted(workflows_dir.glob("*.json")):
        raw = json.loads(file_path.read_text(encoding="utf-8"))
        proc = GovServiceProcess.model_validate(raw)
        catalog[proc.service_id] = proc
    return catalog


PROCESS_CATALOG: dict[str, GovServiceProcess] = load_process_catalog()


def save_process_workflow(proc: GovServiceProcess, workflows_dir: Path = _WORKFLOWS_DIR) -> GovServiceProcess:
    """Persist an updated workflow JSON file and refresh the in-memory catalog."""
    if not _SLUG.fullmatch(proc.service_id):
        raise ValueError("service_id must be a kebab-case slug")
    root = workflows_dir.resolve()
    root.mkdir(parents=True, exist_ok=True)
    target = (root / f"{proc.service_id}.json").resolve()
    if target.parent != root:
        raise ValueError("refusing to write outside the workflow directory")
    payload = json.dumps(proc.model_dump(mode="json"), indent=2, ensure_ascii=False)
    temporary = target.with_suffix(".json.tmp")
    temporary.write_text(payload, encoding="utf-8")
    temporary.replace(target)
    PROCESS_CATALOG[proc.service_id] = proc
    return proc


def find_matching_process(query: str) -> GovServiceProcess | None:
    """Deterministic keyword + weighted score match against loaded civic workflows."""
    q = query.lower()
    best_proc: GovServiceProcess | None = None
    best_score = 0
    for proc in PROCESS_CATALOG.values():
        score = sum(2 if kw in q else 0 for kw in proc.keywords)
        if proc.service_id.replace("-", " ") in q:
            score += 5
        if score > best_score:
            best_score = score
            best_proc = proc
    return best_proc if best_score > 0 else None
