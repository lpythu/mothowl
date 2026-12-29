# Probe & Argos playbook

## Scope

HTTP/TLS edge probes, Argos pack regressions, synthetic availability checks, and related inspect-stage failures routed to Owl patrol dispatches.

## Triage

1. Confirm probe id, target host, status code or TLS horizon, and which fleet plane (`cloud`, `edge`, `on_prem`, etc.).
2. Distinguish transient blips (single failure) from sustained breach (hit count ≥ 2 for auto-dispatch).
3. Map the probe to the correct repository using the dispatch `resolved_repo` and manifest routing.

## On-prem VPN prerequisite (mandatory)

Probes tagged for the **on-prem intranet plane** in the fleet manifest (private RFC1918 targets, not reachable from the public internet) require an active **Mothowl VPN sidecar** tunnel:

- Production runs an EasyConnect VPN pod (e.g. `mothowl-*-vpn`) with SOCKS5 on the runner; load the matching **on-prem ops** skill for tunnel bring-up, `socat`, and SOCKS5 `127.0.0.1:10808` before SSH or curl to intranet hosts.

**If on-prem probes time out or connection refused:**

1. Check and restore the VPN tunnel first (VPN pod, EasyConnect session, SOCKS relay).
2. Only after VPN is healthy, diagnose target services, TLS, or application errors.

Do not open code PRs for “service down” when the tunnel is broken.

## Root cause & fix

- **TLS / cert horizon** — Track expiry, ACME, or ingress misconfiguration; fix via GitOps PR.
- **HTTP 5xx / timeout** — Check recent deploys, dependencies, and upstream probes; fix code or config via PR.
- **Argos regression** — Diff failing cases against baseline; fix product code or test drift; cite Argos run id in the PR.

## Verify

- Re-run the probe or Argos case locally or via `mothowl inspect` / Argos pack for the affected env.
- Confirm inspection clears the dedup key before closing the session.