"""Public repository hygiene gate: forbid internal domains, IPs, or customer names."""

import re
import unittest
from pathlib import Path

_ROOT = Path(__file__).resolve().parent.parent
_SKIP_DIRS = {".git", ".venv", "node_modules", "dist", ".wrangler", "__pycache__", "out", ".pytest_cache"}
_FORBIDDEN = (
    re.compile(r"s-aidc\.com", re.IGNORECASE),
    re.compile(r"saidc\.cn", re.IGNORECASE),
    re.compile(r"k8s-log-cfad", re.IGNORECASE),
    re.compile(r"\b172\.16\.201\."),
    re.compile(r"\b192\.168\.26\."),
    re.compile(r"\b10\.10\.20\."),
    re.compile(r"\b100\.103\.74\."),
    re.compile(r"\b49\.232\.152\."),
    re.compile(r"jiutian", re.IGNORECASE),
    re.compile(r"egova", re.IGNORECASE),
    re.compile(r"tianlian", re.IGNORECASE),
    re.compile(r"xuntian", re.IGNORECASE),
)


class PublicHygieneTests(unittest.TestCase):
    def test_no_internal_identifiers_in_public_repo(self) -> None:
        this_file = Path(__file__).resolve()
        hits: list[str] = []
        for path in _ROOT.rglob("*"):
            if not path.is_file() or path.resolve() == this_file:
                continue
            if any(part in _SKIP_DIRS for part in path.parts):
                continue
            if path.suffix.lower() in {".woff2", ".png", ".jpg", ".ico", ".whl", ".gz"}:
                continue
            try:
                text = path.read_text(encoding="utf-8")
            except UnicodeDecodeError:
                continue
            for pat in _FORBIDDEN:
                if pat.search(text):
                    hits.append(f"{path.relative_to(_ROOT)}: matched {pat.pattern}")
        self.assertEqual(hits, [], f"Forbidden internal references found:\n" + "\n".join(hits))
