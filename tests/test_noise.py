"""Tests for known log noise baseline validation and expiry enforcement."""

import datetime
import unittest

from mothowl.config import parse_simple_yaml
from mothowl.fingerprint import LogCluster
from mothowl.noise import evaluate_clusters, parse_noise_rules


class NoiseTests(unittest.TestCase):
    def test_rule_requires_ticket_and_expires(self) -> None:
        with self.assertRaises(ValueError):
            parse_noise_rules({"entries": [{"app": "api", "pattern": "timeout", "expires": "2027-01-01"}]})
        with self.assertRaises(ValueError):
            parse_noise_rules({"entries": [{"app": "api", "pattern": "timeout", "ticket": "I-9"}]})

    def test_evaluate_classifies_suppressed_expired_and_unexpected(self) -> None:
        raw = parse_simple_yaml(
            """
entries:
  - app: api
    pattern: "upstream reset"
    ticket: I-10
    expires: "2026-12-31"
    max_count: 5
    reason: known retry
  - app: worker
    pattern: "old noise"
    ticket: I-11
    expires: "2026-01-01"
    max_count: 10
    reason: expired item
"""
        )
        rules = parse_noise_rules(raw)
        clusters = [
            LogCluster("aaa111222333", "api", "upstream reset by peer", 3, "error", "", "", "sample"),
            LogCluster("bbb111222333", "api", "upstream reset by peer", 9, "error", "", "", "sample"),
            LogCluster("ccc111222333", "worker", "old noise detected", 1, "warning", "", "", "sample"),
            LogCluster("ddd111222333", "db", "deadlock found", 1, "error", "", "", "sample"),
        ]
        ev = evaluate_clusters(clusters, rules, today=datetime.date(2026, 12, 26))
        self.assertEqual(len(ev.suppressed), 1)
        self.assertEqual(len(ev.expired), 1)
        self.assertEqual(len(ev.unexpected), 2)
