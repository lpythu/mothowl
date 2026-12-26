---
title: Architecture
description: Dual-track 0-token sensing, full-lifecycle Dashboard, direct benchyard-cn runner reuse, and Acahti Argos ingest.
---

# Architecture

Mothowl (pronounced `/motou/`, Chinese: **捕蛾枭**) pairs zero-token deterministic sensing with a full-lifecycle Web Console and direct `benchyard-cn` execution-plane reuse.

## Three-layer loop

1. **Sense (0 tokens)**: Mothowl runs concurrent HTTP/TLS probes (Track A) alongside push-down SQL log aggregation and SHA-256 error fingerprinting (Track B).
2. **Record & triage**: Evidence bundles (`report.json`, `report.md`, `report.html`, `events.jsonl`, `fingerprints.json`) stream into Acahti's built-in Argos via `--dash`, while the local SQLite lifecycle store (`~/.local/state/mothowl/state.db`) deduplicates anomalies into `MO-<id>` tasks.
3. **Act & optimize**: Tasks dispatch directly to `benchyard-cn` (`POST /api/mcp` `sessions_start`, `sessions_read`, `sessions_changes`, `sessions_message(steer=true)`, `sessions_archive`) or bridge through an Acahti instance's existing Benchyard Runner (`I-N` items). Actions pass through strict L0–L3 autonomy gates.

## Reusing benchyard-cn vs rungent

Mothowl reuses `benchyard-cn` as its persistent execution, scheduling, and remediation plane because real ops workflows require isolated Linux workspaces, `git worktree` PR loops, SSH/private-network reach, and mobile `ask_person` approvals. Product-side `rungent` MCP/CLI endpoints remain consumed inside dispatched sessions for read-only health and margin checks, while `mothowl dashboard` exposes `GET /openapi.json` without embedding a separate `rungent-server` sidecar. Mothowl Omni-Watch also subscribes to Acahti's native `GET /api/events` SSE feed (resuming with `Last-Event-ID`) and signed webhooks across 7 event domains (`code`, `pipeline`, `work`, `argos`, `approval_docs`, `metrics_cost`, `chat`), pairing 5-minute post-release canaries with a 4-valve PR quota governor (`<= 1` open PR per repo, daily dispatch cap, 14-day dismissal cooldown, and tiered Cursor free pool / Codex review routing).

## Public and private boundaries

The `mothowl` engine and site stay completely tenant-free. Private fleet endpoints, logstore IDs, `benchyard-cn` URLs, and ticketed noise baselines live outside the package in `~/.config/mothowl/fleet.yaml`, `~/.config/mothowl/runner.json` (mode `0600`), and `~/.config/mothowl/known-log-noise.yaml`, referencing credentials exclusively by environment variable name.
