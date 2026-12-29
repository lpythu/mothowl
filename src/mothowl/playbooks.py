"""Load packaged Owl agent playbooks from mothowl/playbooks or repo playbooks/."""

from importlib import resources
from pathlib import Path
from typing import Any

_PKG_DIR = Path(__file__).resolve().parent
_REPO_PLAYBOOKS = _PKG_DIR.parent.parent / "playbooks"

_PLAYBOOK_CATALOG: tuple[tuple[str, str, str], ...] = (
    ("overview", "README.md", "Master operating design"),
    ("probes", "probes.md", "Probes & on-prem VPN"),
    ("logs", "logs.md", "Log fingerprints"),
    ("pipelines", "pipelines.md", "CI/CD pipelines"),
    ("items", "items.md", "Acahti Track items"),
)

_FALLBACK_PLAYBOOK = (
    "# Owl fallback playbook\n\n"
    "Triage the dispatch, find root cause, fix via isolated worktree PR when L2 applies, "
    "verify with smoke tests, and close without leaving the fleet idle while anomalies remain.\n"
)


def resolve_playbook_filename(task: dict[str, Any]) -> str:
    """Map a dispatch task to a domain playbook markdown file."""
    kind = str(task.get("source_kind") or "patrol")
    if kind == "item":
        return "items.md"
    if kind == "playbook":
        return "README.md"
    cat = str(task.get("category") or "").lower()
    if cat in ("log-fingerprint",) or "fingerprint" in cat:
        return "logs.md"
    if "pipeline" in cat:
        return "pipelines.md"
    if cat in ("probe", "argos-regression", "compute") or cat.startswith("probe") or "argos" in cat:
        return "probes.md"
    return "README.md"


def load_playbook_text(filename: str) -> str:
    """Read playbook markdown; empty string if the file is missing."""
    name = Path(filename).name
    if name != filename or ".." in filename:
        return ""
    candidates: list[Path] = [_PKG_DIR / "playbooks" / name, _REPO_PLAYBOOKS / name]
    try:
        traversable = resources.files("mothowl").joinpath("playbooks", name)
        candidates.insert(0, Path(str(traversable)))
    except (TypeError, ModuleNotFoundError, FileNotFoundError):
        pass
    for path in candidates:
        try:
            if path.is_file():
                return path.read_text(encoding="utf-8").strip()
        except OSError:
            continue
    return ""


def list_playbook_entries() -> list[dict[str, str]]:
    """Return all packaged playbooks for console and API consumers."""
    entries: list[dict[str, str]] = []
    for playbook_id, filename, title in _PLAYBOOK_CATALOG:
        entries.append(
            {
                "id": playbook_id,
                "title": title,
                "filename": filename,
                "content": load_playbook_text(filename),
            }
        )
    return entries


def playbooks_payload() -> dict[str, list[dict[str, str]]]:
    return {"playbooks": list_playbook_entries()}


def domain_playbook_for_task(task: dict[str, Any]) -> str:
    """Return domain playbook body with README fallback."""
    name = resolve_playbook_filename(task)
    text = load_playbook_text(name)
    if text:
        return text
    return load_playbook_text("README.md") or _FALLBACK_PLAYBOOK