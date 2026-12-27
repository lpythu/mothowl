# Mothowl (`/motou/`) Plugin

Mothowl (Chinese: **捕蛾枭**) runs zero-token autonomous fleet inspection, white-box log intelligence, multi-repo drift audits, and fail-closed L0–L3 autonomy governance inside Acahti's shell (`/mothowl`).

## Autonomous dispatch

- **Acahti items** assigned to the configured Owl login enter the item lane. The assigned agent works on that existing item.
- **Patrols and playbooks** enter a separate ops lane. Patrol findings use `MO-N` references. Playbooks run on their configured intervals.
- **Benchyard** hosts the working sessions and asks the person for decisions. Fleet shows running dispatches and links directly to outstanding questions and approvals.
- **Argos** runs deterministic end-to-end and soak tests and receives Mothowl inspection evidence.

## What is reused from Acahti

- **Identity & SSO**: Ed25519 request assertions (`Acahti-Plugin-Assertion`) issued by the Acahti gateway; zero separate login cookies.
- **Argos & Metrics**: Read-only links to Acahti's built-in Argos (`/argos`) and Metrics (`/metrics`).
- **Design system & shell**: Scoped Tailwind bundle reusing Acahti's sidebar, theme tokens, and i18n locale.
