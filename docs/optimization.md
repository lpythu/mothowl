---
title: Optimization
description: Turning operational telemetry into ranked TLS, log-volume, dependency-skew, and upstream-drift actions.
---

# Optimization

Monitoring tells you when something broke. `mothowl optimize` turns telemetry and repository metadata into ranked improvements before incidents happen.

## Signal categories

- **Availability (P1)**: Failing HTTP/JSON assertions or broken endpoints.
- **TLS renewal horizon (P2)**: Certificates expiring sooner than `tls_warn_days` (default 30 days).
- **Log volume storms (P2)**: Services exceeding `optimize_volume_threshold` lines per 15-minute window, flagging runaway verbosity and unnecessary cloud log cost.
- **Upstream drift (P2)**: Forked repositories falling behind `upstream/main`.
- **Dependency skew (P3)**: Multiple framework or protocol versions scattered across repositories.
- **Policy-as-Code bundle (P2/P3)**: Deterministic CI coverage, Dockerfile base-registry pinning, FastAPI Alembic migration hygiene, frontend i18n hardcoded text checks, and dirty/merged branch cleanup — aggregated into at most 1 PR bundle per repository.

## Running weekly reviews

Schedule `mothowl optimize --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace` once per week in an isolated workspace session to generate prioritized `L2_GITOPS_PR` proposals.
