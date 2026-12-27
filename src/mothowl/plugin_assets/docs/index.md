# Mothowl (`/motou/`) Plugin

Mothowl (Chinese: **捕蛾枭**) runs zero-token autonomous fleet inspection, white-box log intelligence, multi-repo drift audits, and fail-closed L0–L3 autonomy governance inside Acahti's shell (`/mothowl`).

## Separation from Acahti Work Items & Argos

- **Argos** runs deterministic end-to-end and soak test suites against live environments.
- **Automated item handling** runs planned Acahti work items (`I-N`) delegated to an agent account on `item/N` branches.
- **Mothowl** continuously patrols fleet health, log fingerprints, and repo drift **without creating or modifying Acahti Work Items (`I-N`)**. When action is needed, Mothowl spins up isolated Benchyard MCP agent sessions (`MO-N`) inside a dedicated workspace folder and shows what each agent is doing in real time.

## What is reused from Acahti

- **Identity & SSO**: Ed25519 request assertions (`Acahti-Plugin-Assertion`) issued by the Acahti gateway; zero separate login cookies.
- **Argos & Metrics**: Read-only links to Acahti's built-in Argos (`/argos`) and Metrics (`/metrics`).
- **Design system & shell**: Scoped Tailwind bundle reusing Acahti's sidebar, theme tokens, and i18n locale.
