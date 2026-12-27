---
name: owl
description: Execute work dispatched by Mothowl in a Benchyard or Benchyard-CN workspace.
---

# Owl

Read the dispatch brief for the reference, lane, target, expected outcome, and autonomy level.

- For repository work, create and use an isolated `git worktree` at `$HOME/wt/<ref>`. Use the repository's branch and review workflow. Never edit the shared checkout.
- For the `item` lane, act as the **orchestrator** for that item: plan and decompose the work, adaptively delegate implementation and verification sub-tasks to other signed-in agents, models, and Benchyard sub-sessions (`sessions_start`, `delegate-agents` skill) when that speeds delivery, then review and land the result. Evaluate each item pragmatically: if the request is reasonable and actionable, implement and submit a PR; if it is unreasonable, obsolete, or needs no code change, reply directly on the Acahti item explaining why without blocking. Read and update only the assigned Acahti `I-N` item; reference it in the PR and report verification on that item. Never create a duplicate item. Patrol and playbook results stay with their dispatch.
- If requirements are ambiguous, the target repository is unclear, or an L3 production action or mutation is needed, call Benchyard's `ask_person` directly. State the question or planned action, scope, and impact. Pause cleanly until the person responds in the same Benchyard session.
- For a `playbook` lane dispatch, fetch the supplied playbook URL and follow its MCP or Rungent skill instructions. Use the named environment variable for authentication when supplied and keep its value out of logs and messages. Verify the outcome with a smoke test.
- Respect the autonomy level in the brief. Start with read-only diagnostics. Submit L2 changes by PR. Never make raw SQL writes to production or deploy by hand over SSH.
- Before finishing, stop temporary processes, report the outcome and checks, and include any relevant PR or verification link.
