"""Dynamic loader for externalized Sri Lankan .gov.lk workflow JSON definitions."""

import json
from pathlib import Path

from app.schemas.civic import GovServiceProcess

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
    workflows_dir.mkdir(parents=True, exist_ok=True)
    target = workflows_dir / f"{proc.service_id}.json"
    target.write_text(json.dumps(proc.model_dump(mode="json"), indent=2, ensure_ascii=False), encoding="utf-8")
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
