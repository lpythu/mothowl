---
title: Architecture
description: Dual-track 0-token sensing, Acahti ingest lifecycle, and Benchyard L0-L3 autonomous diagnosis and optimization.
---

# Architecture

Mothowl (pronounced `/motou/`, Chinese: **捕蛾枭**) pairs zero-token deterministic sensing with on-demand agent diagnosis.

## Three-layer loop

1. **Sense (0 tokens)**: Mothowl runs concurrent HTTP/TLS probes (Track A) alongside push-down SQL log aggregation and SHA-256 error fingerprinting (Track B).
2. **Record & triage**: Evidence bundles (`report.json`, `report.md`, `report.html`, `events.jsonl`, `fingerprints.json`) stream into Acahti's built-in Argos via `--dash`, where watched packs automatically open, reopen, and verify bug items.
3. **Act & optimize**: Coding agents awaken only on new fingerprints, threshold breaches, or scheduled reviews. Actions pass through strict L0–L3 autonomy gates before opening GitOps PRs or requesting mobile approval.

## Public and private boundaries

The `mothowl` engine and site stay completely tenant-free. Private fleet endpoints, logstore IDs, and ticketed noise baselines live outside the package in `~/.config/mothowl/fleet.yaml` and `~/.config/mothowl/known-log-noise.yaml`, referencing credentials exclusively by environment variable name.
