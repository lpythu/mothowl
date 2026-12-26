"""Tests for multi-repository scanning and dependency/CI detection."""

import json
import subprocess
import tempfile
import unittest
from pathlib import Path

from mothowl.repos import scan_workspace_repos


class RepoScanTests(unittest.TestCase):
    def test_scan_detects_ci_dirty_and_versions(self) -> None:
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
            root = Path(tmp)
            repo = root / "sample-app"
            (repo / ".github" / "workflows").mkdir(parents=True)
            (repo / ".github" / "workflows" / "ci.yml").write_text("name: CI\n", encoding="utf-8")
            (repo / "package.json").write_text(
                json.dumps({"dependencies": {"@rungent/react": "^0.12.4"}}),
                encoding="utf-8",
            )
            subprocess.run(["git", "init", "-q", "-b", "main", str(repo)], check=True)
            subprocess.run(["git", "-C", str(repo), "config", "user.email", "t@example.com"], check=True)
            subprocess.run(["git", "-C", str(repo), "config", "user.name", "Test"], check=True)
            subprocess.run(["git", "-C", str(repo), "add", "."], check=True)
            subprocess.run(["git", "-C", str(repo), "commit", "-q", "-m", "init"], check=True)
            (repo / "scratch.txt").write_text("dirty\n", encoding="utf-8")

            report = scan_workspace_repos(root)
            self.assertEqual(report.repo_count, 1)
            self.assertEqual(report.repos_with_ci, 1)
            self.assertEqual(report.repos_dirty, 1)
            self.assertEqual(report.repos[0].rungent_version, "0.12.4")
