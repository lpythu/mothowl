# Owl playbooks

Owl’s working design lives in the **playbooks** shipped with Mothowl:

| Document | Purpose |
|----------|---------|
| [playbooks/README.md](../../playbooks/README.md) | Master operating design: triage → fix → verify → close, zero-stall, adaptive parallelism |
| [playbooks/probes.md](../../playbooks/probes.md) | HTTP/TLS/Argos probes (on-prem VPN prerequisite) |
| [playbooks/logs.md](../../playbooks/logs.md) | SLS log fingerprints and drill-down |
| [playbooks/pipelines.md](../../playbooks/pipelines.md) | CI/CD pipeline failures |
| [playbooks/items.md](../../playbooks/items.md) | Acahti Track item orchestrator lane |

At runtime, `build_task_prompt` embeds the matching domain playbook for each dispatch. Load this index when you need the full text without the brief context.

See also **skills/owl/SKILL.md** for workspace constraints (worktree, autonomy, `ask_person`).