# Install

Deploy Mothowl as an independent container serving HTTPS at its plugin origin (`ACAHTI_PLUGIN_ORIGIN`), configured with:

- `ACAHTI_PLUGIN_ORIGIN`: Public HTTPS origin for this Mothowl service (e.g. `https://mothowl.example.com`).
- `ACAHTI_PLUGIN_ISSUER`: Acahti host origin (e.g. `https://acahti.example.com`).
- `ACAHTI_PLUGIN_ISSUER_KEY`: Base64url-encoded 32-byte Ed25519 public key from the Acahti gateway.
- `ACAHTI_PLUGIN_VERSION`, `ACAHTI_PLUGIN_COMMIT`, `ACAHTI_PLUGIN_IMAGE`, `ACAHTI_PLUGIN_SOURCE`, `ACAHTI_PLUGIN_PUBLISHER`.
- `MOTHOWL_RUNNER_TOKEN` (optional env var, or saved write-only in **Governance**): Benchyard API token used to call `POST <benchyard_url>/api/mcp`.

Then admit the signed release on the Acahti host so `/mothowl` appears in the header with the owl icon (`"icon": "owl"`), and configure the target Benchyard instance, workspace (`ops-runner`), folder (`mothowl`), and `project_root` (`/workspace/project`) under **Governance**.

Install the [Owl skill](https://mothowl.com/skills/owl/SKILL.md) in the target workspace. Set `acahti.delegate_login` and the Acahti URL and token to poll assigned items. Add scheduled `playbooks` to the fleet manifest.
