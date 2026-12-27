# Operations

Mothowl keeps its zero-dependency Python 3.12+ sensing engine running in an isolated pod with dedicated credentials and optional private-network sidecars, preserving observer independence from the Acahti gateway.

- **Health**: `GET /health` and `GET /healthz` report readiness without authentication.
- **Release verification**: `GET /.well-known/acahti-plugin`, `GET /plugin/release/oci.json`, `GET /plugin/release/deployment.json`, `GET /assets/plugin.js`, and `GET /assets/plugin.css`.
- **Lifecycle**: Administrators can inspect `/lifecycle/status`, drain in-flight requests via `POST /lifecycle/drain`, and atomically promote a rolling release via `POST /lifecycle/resume`.
- **Direct Benchyard MCP**: Owl starts sessions, resumes existing item work, polls session summaries, and archives finished sessions. Calls go to `POST <benchyard_url>/api/mcp` with a write-only Bearer token stored in `MOTHOWL_RUNNER_TOKEN` or mode-0600 `runner.json`.
- **CLI break-glass**: Local and bearer-token (`MOTHOWL_AUTH_TOKEN`) access remains available on `/healthz`, `/openapi.json`, `/api/overview`, `/api/runner`, and `/api/omni/ingest-repos`.
- **Async patrols**: Manual `inspect/run`, `optimize/run`, and `omni/sync` return immediately and execute on background threads to stay well under gateway proxy timeouts.
