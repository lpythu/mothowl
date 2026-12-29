# Log fingerprint playbook

## Scope

Unexpected SLS log fingerprints (`log-fingerprint` category), fatal/error spikes, and noise baseline violations surfaced by inspect.

## Triage

1. Read fingerprint, app, level, count, and redacted signature from the dispatch evidence.
2. Decide: **real defect** (fix code) vs **known noise** (suppress with ticket + expiry per noise baseline rules).

## Drill-down

- Use **±2 minute** stacktrace context around the sample timestamp (`mothowl logs --drilldown-app … --around-ts …`).
- Redact secrets; never paste tokens or credentials into PRs or items.

## Fix paths

| Situation | Action |
|-----------|--------|
| Application bug | Root-cause in repo, worktree PR, reduce log level only after fixing underlying error |
| Log verbosity | Lower level or guard expensive logs; PR with proof of volume drop |
| Benign noise | Suppression entry in noise baseline with `ticket` and `expires`; do not silence without expiry |

## Verify

- Confirm fingerprint absent in a follow-up inspect window or auto-resolve window.
- If fingerprint persists after fix, continue iteration—do not mark verified prematurely.