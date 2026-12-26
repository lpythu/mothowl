# Mothowl (`/motou/`) Plugin

Mothowl (Chinese: **捕蛾枭**) runs zero-token autonomous fleet inspection, white-box log intelligence, multi-repo drift audits, and fail-closed L0–L3 autonomy governance inside Acahti's shell (`/mothowl`).

## What is reused from Acahti

- **Identity & SSO**: Ed25519 request assertions (`Acahti-Plugin-Assertion`) issued by the Acahti gateway; zero separate login cookies.
- **Work Items (`I-N`)**: Detected anomalies file directly as `ops` or `bug` items and open in Acahti's `?item=N` preview drawer.
- **Approvals (`/approvals`)**: `L3_HUMAN_APPROVAL` actions submit multi-round versioned approval requests (`POST /api/work/item-approvals`).
- **Benchyard Runner**: Remediation items delegate to the organization's configured Acahti Benchyard Runner under Mothowl's 4-valve PR quota governor.
- **Argos & Metrics**: Probe evidence streams into Acahti's built-in Argos (`/argos`).
