---
title: Log intelligence
description: Secret redaction, volatile-token normalization, SHA-256 fingerprinting, and expiring noise baselines.
---

# Log intelligence

Scanning millions of raw stdout lines with a language model wastes tokens, leaks sensitive fields, and buries real regressions. Mothowl pushes aggregation to the logstore and ships only compact redacted fingerprints.

## Fingerprinting pipeline

1. **Secret redaction**: Masks `Bearer` tokens, URL userinfo (`https://user:pass@`), and key-value fields containing `password`, `token`, `secret`, `api_key`, `access_key`, or `authorization`.
2. **Volatile normalization**: Replaces ISO/syslog timestamps, UUIDs, pod hash suffixes, IPv4/IPv6 addresses, hex digests, and plain integers with stable placeholders (`<ts>`, `<uuid>`, `<pod>`, `<ip>`, `<hex>`, `<num>`).
3. **Deterministic clustering**: Hashes `app|normalized` into a 12-hex-character fingerprint ID, tracking severity, count, first/last seen timestamps, and one redacted sample.

## Noise baseline with expiry locks

`known-log-noise.yaml` requires **both** a tracking `ticket` (e.g. `I-42`) and an `expires` date (`YYYY-MM-DD`) on every suppression rule. Expired suppressions fail loudly instead of silently hiding bugs forever.

## Targeted drill-down

When a fingerprint spikes or triggers an alert, `mothowl logs --drilldown-app <app> --around-ts <unix>` fetches only ±2 minutes of redacted context around the failure timestamp for root-cause inspection against source control.
