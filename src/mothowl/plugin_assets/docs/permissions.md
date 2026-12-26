# Permissions

Mothowl requests only `identity.read`.

- Every request from Acahti carries a short-lived (15s), single-use (`jti`), request-bound (`method`, `uri`, `body_sha256`) Ed25519 assertion.
- Browser cookies and personal access tokens are never forwarded to the Mothowl service.
- Any signed-in member with access to the plugin can inspect health, search anomalies, read log fingerprints, drill down redacted logs, and classify actions with the autonomy guard.
- Organization administrators (`actor.admin`) are required to trigger on-demand patrols, update Omni-Watch governor settings, or call `/lifecycle/drain` and `/lifecycle/resume`.
- Creating Acahti items (`POST /api/work/items`) and L3 approvals (`POST /api/work/item-approvals`) happens directly from the browser as the currently signed-in Acahti user.
