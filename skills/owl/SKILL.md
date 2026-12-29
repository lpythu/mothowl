---
name: owl
description: Execute work dispatched by Mothowl in a Benchyard or Benchyard-CN workspace.
---

# Owl

Read the dispatch brief for the reference, lane, target, expected outcome, and autonomy level. Each Benchyard prompt embeds the matching domain playbook from **playbooks/** (see **skills/owl/PLAYBOOK.md** for the index).

- For repository work, create and use an isolated `git worktree` at `$HOME/wt/<ref>`. Use the repository's branch and review workflow. Never edit the shared checkout.
- Follow the packaged playbooks: **README.md** (master loop), **probes.md** (on-prem VPN tunnel before blaming services), **logs.md**, **pipelines.md**, **items.md**.
- For the `item` lane, follow **items.md**: orchestrate, delegate when useful, pragmatically implement or reply on the assigned Acahti `I-N` only; never duplicate items. Patrol and playbook results stay with their dispatch.
- If requirements are ambiguous, the target repository is unclear, or an L3 production action or mutation is needed, call Benchyard's `ask_person` directly. State the question or planned action, scope, and impact. Pause cleanly until the person responds in the same Benchyard session.
- For a `playbook` lane dispatch with an external URL, fetch the supplied playbook and follow its MCP or Rungent skill instructions. Use the named environment variable for authentication when supplied and keep its value out of logs and messages. Verify with smoke tests.
- Respect the autonomy level in the brief. Start with read-only diagnostics. Submit L2 changes by PR. Never make raw SQL writes to production or deploy by hand over SSH.
- Before finishing, stop temporary processes, report the outcome and checks, and include any relevant PR or verification link.