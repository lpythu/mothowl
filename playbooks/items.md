# Acahti Track item playbook

## Scope

`item` lane dispatches: assigned Acahti work items (`I-N`) for implementation, review, or pragmatic closure.

## Orchestrator role

Act as the **orchestrator** for this item:

1. Plan and decompose the work.
2. Adaptively delegate implementation and verification sub-tasks to other signed-in agents/models/sub-sessions (`sessions_start`, **delegate-agents** skill) when that speeds delivery.
3. Review diffs and land the final result yourself.

## Pragmatic evaluate → act

| Assessment | Action |
|------------|--------|
| Reasonable and actionable | Implement in a worktree, open PR, reference `I-N` on the item |
| Unreasonable, obsolete, or no code needed | Reply on the Acahti item with clear rationale; do not block the backlog |
| Ambiguous or L3 | `ask_person`, then proceed |

## Item rules

- Work on **only** the assigned `I-N` item. Never create a duplicate item.
- Reference the item id in the PR title or description.
- Update item status and verification notes on Acahti when done.
- Patrol and playbook outcomes stay in their dispatch sessions—not mixed into unrelated items.

## Verify

- Acceptance criteria from the item description.
- CI on the PR branch.
- Close the loop on the item with links to PR and proof of verification.