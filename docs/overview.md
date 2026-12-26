---
title: Documentation overview
description: Entry point to Mothowl (/motou/) architecture, log intelligence, L0-L3 autonomy guardrails, fleet optimization, and CLI reference.
---

# Mothowl Documentation

Mothowl (pronounced `/motou/`, Chinese: **捕蛾枭**) is a zero-dependency Python CLI for autonomous fleet inspection, white-box log intelligence, L0–L3 ops guardrails, and continuous optimization.

## Quick start

```bash
uv tool install git+https://github.com/lpythu/mothowl.git
mothowl --version
mothowl inspect --manifest ~/.config/mothowl/fleet.yaml --dash
mothowl repos --root ~/workspace --json
mothowl optimize --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace
```

## Dual-track sensing

1. **Track A (Active Probes)**: Concurrent HTTP status, latency budget, JSON/body assertions, and direct TLS expiration checks catch outages and expiring certificates before users report them.
2. **Track B (White-Box Log Intelligence)**: Push-down SQL aggregation redacts secrets, normalizes volatile fields into SHA-256 fingerprints, and enforces ticket-locked expiry on known noise baselines.
3. **Guarded Action (L0–L3)**: Deterministic sensing runs at zero LLM tokens. Coding agents awaken only on new fingerprints or threshold breaches, gated by `mothowl guard --action <action>`.

## Guide map

| Guide | Focus |
|---|---|
| [Architecture](/docs/architecture/) | Three-layer loop, Argos/Acahti `--dash` ingest, and public/private boundaries. |
| [Log intelligence](/docs/log-intelligence/) | Secret redaction, SHA-256 error fingerprinting, and ticket-locked noise expiry. |
| [Autonomy guard](/docs/autonomy/) | `L0_OBSERVE` through `L3_HUMAN_APPROVAL`, hard `BLOCKED` actions, and HMAC webhooks. |
| [Optimization](/docs/optimization/) | TLS horizon, log-storm cost cutting, upstream repo drift, and dependency skew. |
| [CLI & manifest](/docs/cli/) | Command flags, `fleet.yaml` manifest schema, and evidence bundle artifacts. |
| [Agent skill](/docs/skill/) | Installable [`/skill.md`](/skill.md) contract for coding agents operating a fleet. |
