"""Tests for nested repo discovery and 7-rule Policy-as-Code fleet scanner."""

import subprocess
import tempfile
import unittest
from pathlib import Path

from mothowl.policy import scan_fleet_policies
from mothowl.repos import discover_git_repos


def _init_git_repo(path: Path, remote: str = "") -> None:
    path.mkdir(parents=True, exist_ok=True)
    subprocess.run(["git", "init", "-b", "main", str(path)], check=True, capture_output=True)
    subprocess.run(["git", "-C", str(path), "config", "user.email", "test@example.com"], check=True)
    subprocess.run(["git", "-C", str(path), "config", "user.name", "Test"], check=True)
    if remote:
        subprocess.run(["git", "-C", str(path), "remote", "add", "origin", remote], check=True)


def _commit_all(path: Path, msg: str) -> None:
    subprocess.run(["git", "-C", str(path), "add", "-A"], check=True)
    subprocess.run(["git", "-C", str(path), "commit", "-m", msg], check=True, capture_output=True)


class PolicyScannerTests(unittest.TestCase):
    def test_nested_discovery_and_all_rules_bundle_per_repo(self) -> None:
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            root = Path(tmp)

            # Repo 1: nested under group/, GitHub remote missing CI, bad Dockerfile, FastAPI create_all, i18n CJK, dirty file
            r1 = root / "group" / "service-a"
            _init_git_repo(r1, "https://github.com/acme/service-a.git")
            (r1 / "Dockerfile").write_text("FROM python:latest\n", encoding="utf-8")
            (r1 / "app.py").write_text(
                "from fastapi import FastAPI\napp = FastAPI()\nBase.metadata.create_all(bind=engine)\n",
                encoding="utf-8",
            )
            # Shared helper library importing fastapi without an app instance must be exempt.
            r_lib = root / "tenant-lib"
            _init_git_repo(r_lib, "https://github.com/acme/tenant-lib.git")
            (r_lib / ".github" / "workflows").mkdir(parents=True)
            (r_lib / ".github" / "workflows" / "ci.yml").write_text("name: ci\n", encoding="utf-8")
            (r_lib / "helpers.py").write_text(
                "from fastapi import APIRouter\nBase.metadata.create_all(bind=engine)\n",
                encoding="utf-8",
            )
            _commit_all(r_lib, "init tenant-lib")
            (r1 / "messages").mkdir()
            (r1 / "src").mkdir()
            (r1 / "src" / "App.tsx").write_text("export const A = () => <div>测试中文文案</div>;\n", encoding="utf-8")
            (r1 / "pyproject.toml").write_text('[project]\nname="a"\ndependencies=["rungent==0.5.0"]\n', encoding="utf-8")
            _commit_all(r1, "init service-a")
            (r1 / "dirty.txt").write_text("untracked", encoding="utf-8")

            # Repo 2: clean repo with newer rungent and GitHub Actions
            r2 = root / "service-b"
            _init_git_repo(r2, "https://github.com/acme/service-b.git")
            (r2 / ".github" / "workflows").mkdir(parents=True)
            (r2 / ".github" / "workflows" / "ci.yml").write_text("name: ci\n", encoding="utf-8")
            (r2 / "Dockerfile").write_text("FROM harbor.internal/base/python:3.12\n", encoding="utf-8")
            (r2 / "pyproject.toml").write_text('[project]\nname="b"\ndependencies=["rungent==0.9.0"]\n', encoding="utf-8")
            _commit_all(r2, "init service-b")

            discovered = discover_git_repos(root, max_depth=2)
            self.assertEqual(len(discovered), 3)

            rep = scan_fleet_policies(root, {"policy": {"allowed_base_registries": ["harbor."]}})
            self.assertEqual(rep["repo_count"], 3)
            by_name = {r["repo"]: r for r in rep["repos"]}

            ra = by_name["service-a"]
            self.assertEqual(ra["rules"]["ci"], "fail")
            self.assertEqual(ra["rules"]["docker"], "warn")
            self.assertEqual(ra["rules"]["alembic"], "fail")
            self.assertEqual(ra["rules"]["i18n"], "warn")
            self.assertEqual(ra["rules"]["skew"], "warn")
            self.assertEqual(ra["rules"]["branch"], "warn")
            self.assertLess(ra["health_score"], 60)

            rb = by_name["service-b"]
            self.assertEqual(rb["health_score"], 100)
            self.assertEqual(rb["findings"], [])

            rlib = by_name["tenant-lib"]
            self.assertEqual(rlib["rules"]["alembic"], "na")
            self.assertEqual(rlib["health_score"], 100)

            # Exactly 1 aggregated optimization bundle for service-a.
            self.assertEqual(len(rep["bundles"]), 1)
            self.assertEqual(rep["bundles"][0]["target"], "service-a")
            self.assertEqual(rep["bundles"][0]["category"], "policy-bundle")
