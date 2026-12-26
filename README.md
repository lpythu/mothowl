<p align="center">
  <img src="brand/mothowl-mark.svg" width="96" height="96" alt="Mothowl logo: geometric owl catching a golden moth" />
</p>

<h1 align="center">Mothowl <code>/motou/</code></h1>

<p align="center">
  <strong>Autonomous inspection, white-box log intelligence, L0–L3 ops guard, and fleet optimization.</strong><br/>
  Pronounced <strong><code>/motou/</code></strong> (Chinese: <strong>捕蛾枭</strong>). Website: <a href="https://mothowl.com">mothowl.com</a>
</p>

## Why Mothowl (`/motou/`)?

In 1947, the first recorded computer bug was literally a **moth** trapped inside a relay. An **owl** patrols silently through the dark using night vision (active probes) and acoustic hunting (white-box log fingerprinting), catching lurking moths before dawn breaks.

## Architecture

- **0-Token Dual-Track Sensing**:
  - **Track A (Active Probes)**: Concurrent HTTP status, latency budget, JSON/body assertions, and direct TLS certificate expiration checks.
  - **Track B (White-Box Log Intelligence)**: Push-down SQL aggregation (e.g. cloud logstores) with secret redaction, volatile-token normalization, SHA-256 error fingerprinting, and ticket-locked `known-log-noise.yaml` expiry enforcement.
- **L0–L3 Autonomy Guard**:
  - `L0_OBSERVE`: Unattended read-only diagnostics and ±2min stacktrace drill-down.
  - `L1_SAFE_HEAL`: Idempotent allowlisted recovery with post-action notification.
  - `L2_GITOPS_PR`: Worktree-isolated PRs for dependency drift, upstream sync, and bug fixes.
  - `L3_HUMAN_APPROVAL`: Explicit human approval cards for production mutations; raw SQL writes and manual SSH deploys are hard-`BLOCKED`.
- **Argos, Acahti & Benchyard-CN Integration**: Emits Argos evidence bundles (`--dash`), ships a full-lifecycle Web Console (`mothowl dashboard` + `/openapi.json`), and reuses `benchyard-cn` `/api/mcp` (`sessions_start`, `sessions_read`, `sessions_changes`, `sessions_message`, `sessions_archive`) or bridges via Acahti's Benchyard item runner.
- **Zero Runtime Dependencies**: Pure Python 3.12+ standard library.

## Quick Start

```bash
uv tool install git+https://github.com/lpythu/mothowl.git
mothowl --version
mothowl inspect --manifest ~/.config/mothowl/fleet.yaml --dash
mothowl repos --root ~/workspace --json
mothowl optimize --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace
mothowl dashboard --manifest ~/.config/mothowl/fleet.yaml --root ~/workspace --port 7420 --sync-on-start
mothowl guard --action prod_deploy
```

## Documentation

- Product Home: https://mothowl.com/
- Documentation (EN): https://mothowl.com/docs/
- 文档（中文）: https://mothowl.com/zh/docs/
- Agent Skill: https://mothowl.com/skill.md

## License

Apache-2.0
