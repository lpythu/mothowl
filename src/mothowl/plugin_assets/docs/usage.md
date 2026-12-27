# Usage

Open **Mothowl** (`捕蛾枭`) from Acahti's header navigation:

1. **Overview**: Inspect live patrol heartbeat, active Benchyard agent strip, 4-valve PR quota governor usage, and open anomalies. Spin up an isolated agent (`MO-N`), jump to a running agent session, or apply 14-day cooldown mutes.
2. **Agents**: View every spun-up Benchyard agent session (`running` / `waiting` / `idle` / `stopped` / `archived`) with its active shell command, changed file count, and current activity line. Open the live inspector to tail running shells, read the sanitized conversation and token usage, preview unified file diffs, send steering messages or L3 confirmations, stop/interrupt, or archive. Operators can also spin up ad-hoc patrol agents.
3. **Log Intelligence**: Review 15-minute SQL log volumes and SHA-256 error fingerprints (unexpected, expired noise rule, suppressed). Expand any row for redacted `+-2m` log context and spin up an agent with that context.
4. **Probes & Argos**: Track HTTP/TCP/TLS/Prometheus probe results, latency budgets, and TLS certificate expiration horizons; spin up an agent on degraded probes or jump to Argos and Metrics.
5. **Repo Matrix**: Monitor repository CI/CD compliance, branch hygiene, upstream drift, and 5-minute post-release canaries; spin up an agent on drifted repos.
6. **Governance**: Configure the direct Benchyard MCP execution runner, trigger Benchyard patrol schedules on demand, test actions against the L0–L3 autonomy guard, and (for administrators) update 4-valve governor settings.
