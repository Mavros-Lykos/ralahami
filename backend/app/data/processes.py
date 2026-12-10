"""Dynamic loader for externalized Sri Lankan .gov.lk workflow JSON definitions.

Workflow JSON is the source of office facts. Product code must not special-case a carrier or a one-off field note.
"""

import json
import re
from pathlib import Path

from app.schemas.civic import GovServiceProcess

_SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
_MONEY_DIGIT = re.compile(r"\d")

_WORKFLOWS_DIR = Path(__file__).resolve().parent / "workflows"
_DRAFTS_DIRNAME = "drafts"


def assert_fee_policy(proc: GovServiceProcess) -> None:
    """A gap or a conflict must not display a single rupee amount."""
    for branch in proc.branches:
        for step in branch.steps:
            has_digit = bool(_MONEY_DIGIT.search(step.fee_lkr or ""))
            if step.fee_status == "verified":
                continue
            if has_digit:
                raise ValueError(
                    f"{proc.service_id} step {step.step_number} is {step.fee_status} and still contains a number"
                )
            if step.fee_status == "conflict" and len(step.fee_source_claims) < 2:
                raise ValueError(f"{proc.service_id} step {step.step_number} conflict needs two sources")


def load_process_catalog(workflows_dir: Path = _WORKFLOWS_DIR) -> dict[str, GovServiceProcess]:
    """Load all *.json civic process definitions from disk so new services require zero code edits."""
    catalog: dict[str, GovServiceProcess] = {}
    if not workflows_dir.exists():
        return catalog
    for file_path in sorted(workflows_dir.glob("*.json")):
        raw = json.loads(file_path.read_text(encoding="utf-8"))
        proc = GovServiceProcess.model_validate(raw)
        assert_fee_policy(proc)
        catalog[proc.service_id] = proc
    return catalog


PROCESS_CATALOG: dict[str, GovServiceProcess] = load_process_catalog()


def _write_process_file(proc: GovServiceProcess, directory: Path) -> None:
    if not _SLUG.fullmatch(proc.service_id):
        raise ValueError("service_id must be a kebab-case slug")
    assert_fee_policy(proc)
    root = directory.resolve()
    root.mkdir(parents=True, exist_ok=True)
    target = (root / f"{proc.service_id}.json").resolve()
    if target.parent != root:
        raise ValueError("refusing to write outside the workflow directory")
    payload = json.dumps(proc.model_dump(mode="json"), indent=2, ensure_ascii=False)
    temporary = target.with_suffix(".json.tmp")
    temporary.write_text(payload, encoding="utf-8")
    temporary.replace(target)


def save_process_workflow(proc: GovServiceProcess, workflows_dir: Path = _WORKFLOWS_DIR) -> GovServiceProcess:
    """Persist a confirmed workflow JSON file and refresh the in-memory catalog."""
    _write_process_file(proc, workflows_dir)
    if workflows_dir.resolve() == _WORKFLOWS_DIR.resolve():
        PROCESS_CATALOG[proc.service_id] = proc
    return proc


def save_process_draft(proc: GovServiceProcess, workflows_dir: Path = _WORKFLOWS_DIR) -> GovServiceProcess:
    """Store a moderator edit beside the live file. The catalog the citizen sees stays unchanged."""
    _write_process_file(proc, workflows_dir / _DRAFTS_DIRNAME)
    return proc


def load_process_draft(service_id: str, workflows_dir: Path = _WORKFLOWS_DIR) -> GovServiceProcess | None:
    path = workflows_dir / _DRAFTS_DIRNAME / f"{service_id}.json"
    if not path.is_file():
        return None
    proc = GovServiceProcess.model_validate(json.loads(path.read_text(encoding="utf-8")))
    assert_fee_policy(proc)
    return proc


def confirm_process_draft(service_id: str, workflows_dir: Path = _WORKFLOWS_DIR) -> GovServiceProcess:
    """An owner copies a draft into the live catalog."""
    draft = load_process_draft(service_id, workflows_dir)
    if draft is None:
        raise ValueError("No draft to confirm")
    if draft.service_id != service_id:
        raise ValueError("service_id mismatch")
    saved = save_process_workflow(draft, workflows_dir)
    draft_path = workflows_dir / _DRAFTS_DIRNAME / f"{service_id}.json"
    if draft_path.is_file():
        draft_path.unlink()
    return saved


def _phrase_in(phrase: str, query: str) -> bool:
    text = phrase.strip().lower()
    if not text:
        return False
    if " " in text or len(text) > 4:
        return text in query
    return re.search(rf"\b{re.escape(text)}\b", query) is not None


_JOINED = re.compile(r"\b(?:and|or)\b")

_NAMED_AS = {
    "passport-application": ("passport", "ගමන් බලපත්", "கடவுச்சீட்டு"),
    "nic-application": ("nic", "identity card", "හැඳුනුම්පත", "அடையாள அட்டை"),
    "driving-license": ("driving licence", "driving license", "රියදුරු", "சாரதி"),
    "revenue-licence": ("revenue licence", "revenue license", "vehicle licence", "vehicle license"),
    "police-clearance": ("police clearance", "police report"),
    "birth-certificate": ("birth certificate", "marriage certificate", "death certificate"),
    "al-certificate-attestation": ("a/l", "o/l", "attestation", "attested"),
    "epf-balance": ("epf", "provident fund"),
    "etf-balance": ("etf", "trust fund"),
    "business-name": ("business name", "sole trader", "trading name"),
    "company-registration": ("company", "private limited", "pvt ltd", "registrar of companies"),
    "start-a-business": ("start a business", "register a business", "register my business"),
}


def _named_services(query: str) -> set[str]:
    named: set[str] = set()
    for service_id, phrases in _NAMED_AS.items():
        if service_id not in PROCESS_CATALOG:
            continue
        if any(_phrase_in(phrase, query) for phrase in phrases):
            named.add(service_id)
    return named


def find_matching_process(query: str) -> GovServiceProcess | None:
    """Deterministic keyword match. A tie, or a phrase that names the other office, is a miss."""
    q = query.lower()
    if "police report" in q:
        return None
    if (
        ("gn certificate" in q or "grama niladhari certificate" in q or "grama niladhari letter" in q)
        and "nic" not in q
        and "identity card" not in q
    ):
        return None
    if _JOINED.search(q):
        named = _named_services(q)
        if named == {"business-name", "company-registration"} or named == {
            "business-name",
            "company-registration",
            "start-a-business",
        }:
            return PROCESS_CATALOG.get("start-a-business")
        if len(named) > 1:
            return None
    scored: list[tuple[int, GovServiceProcess]] = []
    for proc in PROCESS_CATALOG.values():
        if any(_phrase_in(phrase, q) for phrase in proc.not_this_if):
            continue
        if proc.needs_any and not any(_phrase_in(phrase, q) for phrase in proc.needs_any):
            continue
        if proc.needs_also_any and not any(_phrase_in(phrase, q) for phrase in proc.needs_also_any):
            continue
        score = sum(2 for kw in proc.keywords if _phrase_in(kw, q))
        if _phrase_in(proc.service_id.replace("-", " "), q):
            score += 5
        if score > 0:
            scored.append((score, proc))
    if not scored:
        return None
    if any(phrase in q for phrase in ("birth certificate", "marriage certificate", "death certificate")):
        birth = next((proc for _, proc in scored if proc.service_id == "birth-certificate"), None)
        if birth is not None:
            return birth
    best_score = max(score for score, _ in scored)
    winners = [proc for score, proc in scored if score == best_score]
    if len(winners) != 1:
        return None
    return winners[0]
