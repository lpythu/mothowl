---
name: owl
description: Execute work dispatched by Mothowl in a Benchyard or Benchyard-CN workspace.
---

# Owl

Read the dispatch brief for the reference, lane, target, expected outcome, and autonomy level.

- For repository work, create and use an isolated `git worktree` at `$HOME/wt/<ref>`. Use the repository's branch and review workflow. Never edit the shared checkout.
- For the `item` lane, read and update only the assigned Acahti `I-N` item. Reference it in the PR and report the verification result on that item. Never create a duplicate item. Patrol and playbook results stay with their dispatch.
- If requirements are ambiguous, the target repository is unclear, or an L3 production action or mutation is needed, call Benchyard's `ask_person` directly. State the question or planned action, scope, and impact. Pause cleanly until the person responds in the same Benchyard session.
- For a `playbook` lane dispatch, fetch the supplied playbook URL and follow its MCP or Rungent skill instructions. Use the named environment variable for authentication when supplied and keep its value out of logs and messages. Verify the outcome with a smoke test.
- Respect the autonomy level in the brief. Start with read-only diagnostics. Submit L2 changes by PR. Never make raw SQL writes to production or deploy by hand over SSH.
- Before finishing, stop temporary processes, report the outcome and checks, and include any relevant PR or verification link.
