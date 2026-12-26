"""Tests for L0-L3 autonomy classification, HMAC webhooks, and deduplication."""

import tempfile
import unittest
from pathlib import Path

from mothowl.guard import (
    AutonomyLevel,
    TriggerDeduplicator,
    classify_action,
    sign_webhook_payload,
    verify_hmac_webhook,
)


class GuardTests(unittest.TestCase):
    def test_classify_levels(self) -> None:
        self.assertEqual(classify_action("read_logs").level, AutonomyLevel.L0_OBSERVE)
        self.assertEqual(classify_action("rerun_flaky_ci").level, AutonomyLevel.L1_SAFE_HEAL)
        self.assertEqual(classify_action("open_pr").level, AutonomyLevel.L2_GITOPS_PR)
        self.assertEqual(classify_action("prod_deploy").level, AutonomyLevel.L3_HUMAN_APPROVAL)
        self.assertEqual(classify_action("raw_sql_write").level, AutonomyLevel.BLOCKED)
        self.assertEqual(classify_action("something_unknown").level, AutonomyLevel.L3_HUMAN_APPROVAL)

    def test_webhook_hmac_verification(self) -> None:
        body = b'{"event":"alert","rule":"argos_failed"}'
        sig = sign_webhook_payload(body, "test-secret")
        self.assertTrue(verify_hmac_webhook(body, sig, "test-secret"))
        self.assertFalse(verify_hmac_webhook(body, sig, "wrong-secret"))
        self.assertFalse(verify_hmac_webhook(body, "sha256=bad", "test-secret"))

    def test_deduplicator_enforces_cooldown(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            dedup = TriggerDeduplicator(Path(tmp) / "state.json", cooldown_s=600)
            self.assertTrue(dedup.should_fire("api:500", now_ts=1000.0))
            self.assertFalse(dedup.should_fire("api:500", now_ts=1200.0))
            self.assertTrue(dedup.should_fire("api:500", now_ts=1601.0))
