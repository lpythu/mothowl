# Permissions

Mothowl requests only `identity.read`.

- Every request from Acahti carries a short-lived (15s), single-use (`jti`), request-bound (`method`, `uri`, `body_sha256`) Ed25519 assertion.
- Browser cookies and personal access tokens are never forwarded to the Mothowl service.
- Mothowl never creates, modifies, delegates, or closes Acahti Work Items (`I-N`).
- Administrators can call the item dispatch operation.
- Any signed-in member with access to the plugin can inspect fleet health, read dispatch and attention summaries, read log fingerprints, drill down redacted logs, and classify actions with the autonomy guard.
- Organization administrators (`actor.admin`) are required to update the Benchyard MCP runner config, test connectivity, trigger schedules, launch on-demand patrols, update Omni-Watch governor settings, or call `/lifecycle/drain` and `/lifecycle/resume`.
