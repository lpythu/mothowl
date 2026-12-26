"""Tests for secret redaction, normalization, and error fingerprinting."""

import unittest

from mothowl.fingerprint import cluster_logs, fingerprint_id, normalize_log_line, redact_secrets


class FingerprintTests(unittest.TestCase):
    def test_redact_secrets_masks_tokens_passwords_and_url_auth(self) -> None:
        raw = (
            "GET https://alice:s3cr3tPass@example.com/api "
            "Authorization: Bearer abc.def.ghi token=tok_123456 password='my pwd'"
        )
        red = redact_secrets(raw)
        self.assertNotIn("s3cr3tPass", red)
        self.assertNotIn("abc.def.ghi", red)
        self.assertNotIn("tok_123456", red)
        self.assertNotIn("my pwd", red)
        self.assertIn("[redacted]", red)

    def test_normalize_collapses_volatile_tokens(self) -> None:
        a = "2026-12-26T03:00:01Z pod api-gw-7f9a8b12-xk2pq failed req 550e8400-e29b-41d4-a716-446655440000 from 10.20.30.40:8080 retry 3"
        b = "2026-12-26T03:01:09Z pod api-gw-1a2b3c4d-mn9qr failed req 123e4567-e89b-12d3-a456-426614174000 from 198.51.100.7:9000 retry 5"
        na = normalize_log_line(a)
        nb = normalize_log_line(b)
        self.assertEqual(na, nb)
        self.assertEqual(fingerprint_id("api", na), fingerprint_id("api", nb))

    def test_cluster_logs_deduplicates_and_sorts_by_severity(self) -> None:
        clusters = cluster_logs(
            [
                {"app": "web", "line": "WARN slow query 120ms", "timestamp": "2026-12-26T01:00:00Z"},
                {"app": "api", "line": "PANIC nil pointer at line 42", "timestamp": "2026-12-26T01:01:00Z"},
                {"app": "api", "line": "PANIC nil pointer at line 99", "timestamp": "2026-12-26T01:02:00Z"},
            ]
        )
        self.assertEqual(len(clusters), 2)
        self.assertEqual(clusters[0].app, "api")
        self.assertEqual(clusters[0].level, "panic")
        self.assertEqual(clusters[0].count, 2)
        self.assertEqual(clusters[0].first_seen, "2026-12-26T01:01:00Z")
        self.assertEqual(clusters[0].last_seen, "2026-12-26T01:02:00Z")
