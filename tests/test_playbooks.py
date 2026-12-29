"""Tests for Owl playbook loading and prompt assembly."""

import json
import os
import tempfile
import threading
import unittest
import urllib.request
from pathlib import Path
from unittest import mock

from mothowl.benchyard import build_task_prompt
from mothowl.dashboard import DashboardApp, create_server
from mothowl.playbooks import domain_playbook_for_task, load_playbook_text, resolve_playbook_filename


class PlaybookLoaderTests(unittest.TestCase):
    def test_resolve_playbook_filenames(self) -> None:
        self.assertEqual(resolve_playbook_filename({"source_kind": "item"}), "items.md")
        self.assertEqual(resolve_playbook_filename({"category": "probe"}), "probes.md")
        self.assertEqual(resolve_playbook_filename({"category": "log-fingerprint"}), "logs.md")
        self.assertEqual(resolve_playbook_filename({"category": "pipeline-failure"}), "pipelines.md")

    def test_probe_playbook_includes_on_prem_vpn_rule(self) -> None:
        body = domain_playbook_for_task({"source_kind": "patrol", "category": "probe"})
        self.assertIn("VPN", body)
        self.assertIn("on-prem", body.lower())
        self.assertIn("SOCKS5", body)
        prompt = build_task_prompt(
            {
                "ref": "MO-9",
                "title": "On-prem probe",
                "target": "intranet-api",
                "source_kind": "patrol",
                "category": "probe",
                "autonomy_level": "L2_GITOPS_PR",
            }
        )
        self.assertIn("VPN tunnel", prompt)

    def test_log_pipeline_item_playbooks_load_in_prompt(self) -> None:
        cases = [
            ({"source_kind": "patrol", "category": "log-fingerprint"}, "log fingerprint", "±2 minute"),
            ({"source_kind": "patrol", "category": "pipeline-failure"}, "Pipeline failure", "pipeline_repo"),
            (
                {
                    "source_kind": "item",
                    "category": "feature",
                    "item_id": 42,
                    "acahti_url": "https://acahti.example.com",
                },
                "orchestrator",
                "I-N",
            ),
        ]
        for task_extra, title, needle in cases:
            task = {
                "ref": "MO-1",
                "title": title,
                "target": "billing",
                "autonomy_level": "L2_GITOPS_PR",
                **task_extra,
            }
            self.assertIn(needle, domain_playbook_for_task(task).lower() if needle != "I-N" else domain_playbook_for_task(task))
            prompt = build_task_prompt(task)
            self.assertIn("--- Domain playbook ---", prompt)
            self.assertIn(needle if needle != "I-N" else "duplicate item", prompt.lower())

    def test_missing_playbook_falls_back(self) -> None:
        self.assertEqual(load_playbook_text("nonexistent-playbook.md"), "")
        fallback = domain_playbook_for_task({"source_kind": "patrol", "category": "unknown-custom"})
        self.assertTrue(fallback.strip())


class PlaybooksApiTests(unittest.TestCase):
    def test_get_api_v1_playbooks_lists_all_including_probes_vpn(self) -> None:
        clean_env = {k: v for k, v in os.environ.items() if k not in ("ACAHTI_ROOT_URL", "ACAHTI_TOKEN")}
        with mock.patch.dict(os.environ, clean_env, clear=True), tempfile.TemporaryDirectory() as tmp:
            tdir = Path(tmp)
            manifest = tdir / "fleet.json"
            manifest.write_text(json.dumps({"env": "test", "probes": []}), encoding="utf-8")
            app = DashboardApp(
                manifest,
                state_db=tdir / "state.db",
                runner_config=tdir / "runner.json",
                out_dir=tdir / "out",
            )
            srv = create_server(app, host="127.0.0.1", port=0)
            port = srv.server_address[1]
            threading.Thread(target=srv.serve_forever, daemon=True).start()
            base = f"http://127.0.0.1:{port}"
            try:
                with urllib.request.urlopen(f"{base}/api/v1/playbooks") as r:
                    payload = json.loads(r.read().decode("utf-8"))
                self.assertEqual(r.status, 200)
                books = payload["playbooks"]
                self.assertEqual(len(books), 5)
                ids = {b["id"] for b in books}
                self.assertEqual(ids, {"overview", "probes", "logs", "pipelines", "items"})
                probes = next(b for b in books if b["id"] == "probes")
                self.assertEqual(probes["filename"], "probes.md")
                content_lower = probes["content"].lower()
                self.assertIn("vpn", content_lower)
                self.assertIn("on-prem", content_lower)
                self.assertIn("socks5", content_lower)
            finally:
                srv.shutdown()
                srv.server_close()
                app.store.close()