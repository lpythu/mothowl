"""Tests for Mothowl Acahti Contract v3 plugin surface, RFC 8032 Ed25519, and i18n parity."""

import base64
import hashlib
import json
import os
import secrets
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request
from pathlib import Path
from unittest import mock

from mothowl import __version__
from mothowl.acahti_plugin import (
    _ED_BASE,
    _ED_Q,
    ASSERTION_HEADER,
    AcahtiPluginSurface,
    ReleaseIdentity,
    _ed_point_mul,
    sha256_prefixed,
    verify_ed25519,
)
from mothowl.dashboard import DashboardApp, create_server

_REPO_ROOT = Path(__file__).resolve().parent.parent


def _ed_point_compress(point: tuple[int, int, int, int]) -> bytes:
    x, y, z, _ = point
    inv_z = pow(z, -1, 2**255 - 19)
    ax = (x * inv_z) % (2**255 - 19)
    ay = (y * inv_z) % (2**255 - 19)
    return (ay | ((ax & 1) << 255)).to_bytes(32, "little")


def _ed25519_keypair(seed: bytes) -> tuple[bytes, bytes]:
    digest = hashlib.sha512(seed).digest()
    a = bytearray(digest[:32])
    a[0] &= 248
    a[31] &= 127
    a[31] |= 64
    scalar = int.from_bytes(a, "little")
    pub = _ed_point_compress(_ed_point_mul(scalar, _ED_BASE))
    return pub, seed


def _ed25519_sign(seed: bytes, pub: bytes, msg: bytes) -> bytes:
    digest = hashlib.sha512(seed).digest()
    a_bytes = bytearray(digest[:32])
    a_bytes[0] &= 248
    a_bytes[31] &= 127
    a_bytes[31] |= 64
    a = int.from_bytes(a_bytes, "little")
    prefix = digest[32:]
    r = int.from_bytes(hashlib.sha512(prefix + msg).digest(), "little") % _ED_Q
    r_enc = _ed_point_compress(_ed_point_mul(r, _ED_BASE))
    k = int.from_bytes(hashlib.sha512(r_enc + pub + msg).digest(), "little") % _ED_Q
    s = (r + k * a) % _ED_Q
    return r_enc + s.to_bytes(32, "little")


def _b64u(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _sign_assertion(
    *,
    seed: bytes,
    pub: bytes,
    issuer: str,
    audience: str,
    method: str,
    uri: str,
    body: bytes = b"",
    admin: bool = True,
    login: str = "alice",
    jti: str | None = None,
    iat_offset: int = 0,
    extra_claim: dict[str, object] | None = None,
) -> str:
    now = int(time.time()) + iat_offset
    payload: dict[str, object] = {
        "version": 1,
        "iss": issuer,
        "aud": audience,
        "plugin": "mothowl",
        "jti": jti or secrets.token_hex(24),
        "iat": now,
        "exp": now + 15,
        "method": method,
        "uri": uri,
        "body_sha256": hashlib.sha256(body).hexdigest(),
        "actor": {
            "sub": f"user:{login}",
            "login": login,
            "name": login.title(),
            "org": "acme",
            "admin": admin,
            "teams": ["ops"],
            "scopes": ["identity.read"],
        },
    }
    if extra_claim:
        payload.update(extra_claim)
    raw = json.dumps(payload, separators=(",", ":")).encode("utf-8")
    sig = _ed25519_sign(seed, pub, raw)
    return f"{_b64u(raw)}.{_b64u(sig)}"


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class AcahtiPluginTests(unittest.TestCase):
    def test_rfc8032_ed25519_test_vectors(self) -> None:
        vectors = [
            (
                "9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60",
                "d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a",
                "",
                "e5564300c360ac729086e2cc806e828a84877f1eb8e5d974d873e06522490155"
                "5fb8821590a33bacc61e39701cf9b46bd25bf5f0595bbe24655141438e7a100b",
            ),
            (
                "4ccd089b28ff96da9db6c346ec114e0f5b8a319f35aba624da8cf6ed4fb8a6fb",
                "3d4017c3e843895a92b70aa74d1b7ebc9c982ccf2ec4968cc0cd55f12af4660c",
                "72",
                "92a009a9f0d4cab8720e820b5f642540a2b27b5416503f8fb3762223ebdb69da"
                "085ac1e43e15996e458f3613d0f11d8c387b2eaeb4302aeeb00d291612bb0c00",
            ),
            (
                "c5aa8df43f9f837bedb7442f31dcb7b166d38535076f094b85ce3a2e0b4458f7",
                "fc51cd8e6218a1a38da47ed00230f0580816ed13ba3303ac5deb911548908025",
                "af82",
                "6291d657deec24024827e69c3abe01a30ce548a284743a445e3680d7db5ac3ac"
                "18ff9b538d16f290ae67f760984dc6594a7c15e9716ed28dc027beceea1ec40a",
            ),
        ]
        for seed_hex, pub_hex, msg_hex, sig_hex in vectors:
            pub = bytes.fromhex(pub_hex)
            msg = bytes.fromhex(msg_hex)
            sig = bytes.fromhex(sig_hex)
            seed = bytes.fromhex(seed_hex)
            self.assertEqual(_ed25519_keypair(seed)[0], pub)
            self.assertTrue(verify_ed25519(pub, msg, sig))
            bad_sig = bytearray(sig)
            bad_sig[0] ^= 0x01
            self.assertFalse(verify_ed25519(pub, msg, bytes(bad_sig)))
            self.assertFalse(verify_ed25519(pub, msg + b"\x00", sig))
        # Non-canonical s >= q rejected.
        pub = bytes.fromhex(vectors[0][1])
        sig = bytes.fromhex(vectors[0][3])
        self.assertFalse(verify_ed25519(pub, b"", sig[:32] + _ED_Q.to_bytes(32, "little")))

    def test_plugin_manifest_sync_and_i18n_parity(self) -> None:
        root_manifest = (_REPO_ROOT / "plugin.json").read_text(encoding="utf-8")
        pkg_manifest = (_REPO_ROOT / "src" / "mothowl" / "plugin_assets" / "plugin.json").read_text(encoding="utf-8")
        self.assertEqual(root_manifest, pkg_manifest)
        parsed = json.loads(root_manifest)
        self.assertEqual(parsed["contract_version"], 3)
        self.assertEqual(parsed["navigation"][0]["icon"], "owl")
        self.assertEqual(parsed["navigation"][0]["group"], "engineering")
        self.assertEqual(__version__, "0.13.7")
        route_prefixes = {route["prefix"] for route in parsed["routes"]}
        self.assertIn("/api/plugins/mothowl/playbooks", route_prefixes)

        plugin_js = (_REPO_ROOT / "src" / "mothowl" / "plugin_assets" / "plugin.js").read_text(encoding="utf-8")
        for sdk in ("track.js", "items.js", "approvals.js", "events.js"):
            self.assertIn(f"/_plugin-sdk/{sdk}", plugin_js)
        self.assertNotIn("manifest_digest", parsed)
        self.assertNotIn("deployment_digest", parsed)

        from mothowl.dashboard import build_openapi_spec

        paths = build_openapi_spec()["paths"]
        public_routes = {route["prefix"] for route in parsed["routes"] if route["authentication"] == "principal"}
        surface = AcahtiPluginSurface(plugin_json_path=_REPO_ROOT / "plugin.json")
        for operation in parsed["operations"]:
            path, method = operation["path"], operation["method"]
            self.assertTrue(any(path == route or path.startswith(route + "/") for route in public_routes))
            self.assertTrue(surface.has_rpc_operation(operation["name"]))
            self.assertIn("post", paths[f"/api/plugins/mothowl/rpc/{operation['name']}"])
            self.assertIn("post", paths[f"/rpc/{operation['name']}"])
            if method == "GET":
                self.assertIn("get", paths[path])
        for path in ("/api/plugins/mothowl/attention", "/api/plugins/mothowl/items/runs"):
            self.assertIn(path, public_routes)

        en = json.loads((_REPO_ROOT / "web" / "src" / "i18n" / "en.json").read_text(encoding="utf-8"))
        zh = json.loads((_REPO_ROOT / "web" / "src" / "i18n" / "zh.json").read_text(encoding="utf-8"))
        self.assertEqual(set(en.keys()), set(zh.keys()))

    def test_contract_v3_http_lifecycle_auth_and_operations(self) -> None:
        pub, seed = _ed25519_keypair(bytes.fromhex("11" * 32))
        issuer = "https://acahti.example.com"
        origin = "https://mothowl.example.com"
        prev_rel = ReleaseIdentity(version="0.8.0", commit="a" * 40, image_digest="sha256:" + "0" * 64)

        clean_env = {
            k: v
            for k, v in os.environ.items()
            if k not in ("ACAHTI_ROOT_URL", "ACAHTI_TOKEN", "MOTHOWL_RUNNER_TOKEN")
        }
        with mock.patch.dict(os.environ, clean_env, clear=True), tempfile.TemporaryDirectory() as tmp:
            tdir = Path(tmp)
            manifest = tdir / "fleet.json"
            manifest.write_text(json.dumps({"env": "test", "probes": []}), encoding="utf-8")
            app = DashboardApp(
                manifest,
                state_db=tdir / "state.db",
                runner_config=tdir / "runner.json",
                out_dir=tdir / "out",
                require_auth=True,
                auth_token="break-glass-secret",
            )
            surface = AcahtiPluginSurface(
                store=app.store,
                origin=origin,
                issuer=issuer,
                issuer_key_b64url=_b64u(pub),
                version=__version__,
                commit="b" * 40,
                last_active_release=prev_rel,
            )
            app.plugin = surface
            app.store.upsert_governed_task(
                dedup_key="tls:edge.example.com",
                stage="optimize",
                category="tls",
                priority="P2",
                autonomy_level="L2_GITOPS_PR",
                target="edge.example.com",
                title="TLS cert expires in 14d",
                detail="Renew certificate before expiry",
            )
            srv = create_server(app, host="127.0.0.1", port=0)
            port = srv.server_address[1]
            threading.Thread(target=srv.serve_forever, daemon=True).start()
            base = f"http://127.0.0.1:{port}"
            opener = urllib.request.build_opener(_NoRedirect)
            try:
                # GET / redirects to <issuer>/mothowl.
                with self.assertRaises(urllib.error.HTTPError) as redir:
                    opener.open(f"{base}/")
                self.assertEqual(redir.exception.code, 302)
                self.assertEqual(redir.exception.headers["Location"], f"{issuer}/mothowl")

                # Descriptor & receipts match digests and contain no unknown keys.
                with urllib.request.urlopen(f"{base}/.well-known/acahti-plugin") as r:
                    desc = json.loads(r.read().decode("utf-8"))
                    self.assertEqual(r.headers["Acahti-Plugin-ID"], "mothowl")
                    self.assertEqual(r.headers["Acahti-Plugin-Version"], __version__)
                    self.assertEqual(desc["contract_version"], 3)
                    self.assertNotIn("manifest_digest", desc)
                    self.assertNotIn("deployment_digest", desc)
                with urllib.request.urlopen(f"{base}/plugin/release/oci.json") as r:
                    self.assertEqual(sha256_prefixed(r.read()), desc["image_digest"])
                with urllib.request.urlopen(f"{base}/plugin/release/deployment.json") as r:
                    self.assertEqual(r.status, 200)
                for asset in ("plugin.js", "plugin.css"):
                    with urllib.request.urlopen(f"{base}/assets/{asset}") as r:
                        self.assertEqual(sha256_prefixed(r.read()), desc["assets"][asset])
                        self.assertIn("immutable", r.headers["Cache-Control"])
                for doc_path in desc["documents"].values():
                    with urllib.request.urlopen(f"{base}{doc_path}") as r:
                        self.assertEqual(r.status, 200)
                        self.assertIn("text/markdown", r.headers["Content-Type"])

                # Live traffic stamps admitted release headers until /lifecycle/resume.
                uri_ov = "/api/plugins/mothowl/overview"
                tok = _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="GET", uri=uri_ov, jti="1" * 48)
                req = urllib.request.Request(f"{base}{uri_ov}", headers={ASSERTION_HEADER: tok})
                with urllib.request.urlopen(req) as r:
                    self.assertEqual(r.headers["Acahti-Plugin-Version"], "0.8.0")
                    ov = json.loads(r.read().decode("utf-8"))
                    self.assertEqual(len(ov["tasks"]), 1)

                # Replay jti rejected with 401.
                with self.assertRaises(urllib.error.HTTPError) as replay_err:
                    urllib.request.urlopen(urllib.request.Request(f"{base}{uri_ov}", headers={ASSERTION_HEADER: tok}))
                self.assertEqual(replay_err.exception.code, 401)

                # Expired, wrong method, wrong uri, unknown claim rejected with 401.
                for bad_tok in (
                    _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="GET", uri=uri_ov, iat_offset=-30),
                    _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="POST", uri=uri_ov),
                    _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="GET", uri="/api/plugins/mothowl/omni"),
                    _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="GET", uri=uri_ov, extra_claim={"evil": 1}),
                ):
                    with self.assertRaises(urllib.error.HTTPError) as bad_err:
                        urllib.request.urlopen(urllib.request.Request(f"{base}{uri_ov}", headers={ASSERTION_HEADER: bad_tok}))
                    self.assertEqual(bad_err.exception.code, 401)

                # Non-admin denied on lifecycle & inspect trigger.
                tok_mem = _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="POST", uri="/lifecycle/drain", admin=False)
                with self.assertRaises(urllib.error.HTTPError) as deny_err:
                    urllib.request.urlopen(urllib.request.Request(f"{base}/lifecycle/drain", method="POST", headers={ASSERTION_HEADER: tok_mem}))
                self.assertEqual(deny_err.exception.code, 403)

                # Admin drain -> 503 on live traffic, resume -> promotes release headers to current version.
                tok_drain = _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="POST", uri="/lifecycle/drain", admin=True)
                with urllib.request.urlopen(urllib.request.Request(f"{base}/lifecycle/drain", method="POST", headers={ASSERTION_HEADER: tok_drain})) as r:
                    self.assertTrue(json.loads(r.read().decode("utf-8"))["draining"])

                tok_while_drain = _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="GET", uri=uri_ov)
                with self.assertRaises(urllib.error.HTTPError) as drain_err:
                    urllib.request.urlopen(urllib.request.Request(f"{base}{uri_ov}", headers={ASSERTION_HEADER: tok_while_drain}))
                self.assertEqual(drain_err.exception.code, 503)

                tok_resume = _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="POST", uri="/lifecycle/resume", admin=True)
                with urllib.request.urlopen(urllib.request.Request(f"{base}/lifecycle/resume", method="POST", headers={ASSERTION_HEADER: tok_resume})) as r:
                    self.assertFalse(json.loads(r.read().decode("utf-8"))["draining"])

                tok_after = _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="GET", uri=uri_ov)
                with urllib.request.urlopen(urllib.request.Request(f"{base}{uri_ov}", headers={ASSERTION_HEADER: tok_after})) as r:
                    self.assertEqual(r.headers["Acahti-Plugin-Version"], __version__)
                self.assertTrue(app.store.get_meta("acahti_admitted_release"))

                # Search & RPC operations.
                search_uri = "/api/plugins/mothowl/search?q=tls&page_size=10"
                tok_s = _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="GET", uri=search_uri)
                with urllib.request.urlopen(urllib.request.Request(f"{base}{search_uri}", headers={ASSERTION_HEADER: tok_s})) as r:
                    sdata = json.loads(r.read().decode("utf-8"))
                    self.assertGreaterEqual(len(sdata["items"]), 1)

                guard_uri = "/api/plugins/mothowl/rpc/mothowl_guard_check"
                guard_body = json.dumps({"action": "raw_sql_write"}).encode("utf-8")
                tok_g = _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="POST", uri=guard_uri, body=guard_body)
                with urllib.request.urlopen(urllib.request.Request(f"{base}{guard_uri}", data=guard_body, method="POST", headers={ASSERTION_HEADER: tok_g, "Content-Type": "application/json"})) as r:
                    self.assertEqual(json.loads(r.read().decode("utf-8"))["level"], "BLOCKED")

                # Check new Contract v3 operations and routes exist in plugin.json.
                op_names = {op["name"] for op in desc["operations"]}
                self.assertIn("mothowl_agents_list", op_names)
                self.assertTrue({"mothowl_attention", "mothowl_item_runs", "mothowl_item_dispatch"} <= op_names)
                self.assertNotIn("mothowl_agent_spinup", op_names)
                route_prefixes = {rt["prefix"] for rt in desc["routes"]}
                self.assertIn("/api/plugins/mothowl/agents", route_prefixes)
                self.assertIn("/api/plugins/mothowl/runner", route_prefixes)
                self.assertIn("/api/plugins/mothowl/schedules", route_prefixes)

                # Runner GET/PUT/test endpoints (admin write, token write-only).
                runner_uri = "/api/plugins/mothowl/runner"
                tok_rg = _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="GET", uri=runner_uri)
                with urllib.request.urlopen(urllib.request.Request(f"{base}{runner_uri}", headers={ASSERTION_HEADER: tok_rg})) as r:
                    rdata = json.loads(r.read().decode("utf-8"))
                    self.assertEqual(rdata["active_backend"], "unconfigured")
                    self.assertFalse(rdata["has_token"])

                put_body = json.dumps({
                    "enabled": True,
                    "benchyard_url": "https://benchyard.example.com",
                    "workspace": "ops-runner",
                    "folder": "mothowl",
                    "project_root": "/workspace/project",
                    "max_concurrent": 4,
                    "token": "bya_secret_should_never_echo",
                }).encode("utf-8")
                tok_rp_mem = _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="PUT", uri=runner_uri, body=put_body, admin=False)
                with self.assertRaises(urllib.error.HTTPError) as mem_err:
                    urllib.request.urlopen(urllib.request.Request(f"{base}{runner_uri}", data=put_body, method="PUT", headers={ASSERTION_HEADER: tok_rp_mem, "Content-Type": "application/json"}))
                self.assertEqual(mem_err.exception.code, 403)

                tok_rp = _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="PUT", uri=runner_uri, body=put_body, admin=True)
                with urllib.request.urlopen(urllib.request.Request(f"{base}{runner_uri}", data=put_body, method="PUT", headers={ASSERTION_HEADER: tok_rp, "Content-Type": "application/json"})) as r:
                    raw_r = r.read().decode("utf-8")
                    self.assertNotIn("bya_secret_should_never_echo", raw_r)
                    saved = json.loads(raw_r)
                    self.assertTrue(saved["has_token"])
                    self.assertEqual(saved["workspace"], "ops-runner")
                    self.assertEqual(saved["active_backend"], "benchyard_mcp")

                class _FakeMCP:
                    def probe_capacity(self, workspace: str) -> dict:
                        return {"online": True, "signed_in": {"antigravity", "cursor"}, "preferred_agent": ""}

                    def start_session(self, *args, **kwargs):
                        return {"workspace_id": "ops-runner", "session_id": "s-101",
                                "session_url": "https://benchyard.example.com/w/ops-runner/s/s-101",
                                "agent": "codex", "model": ""}

                    def list_sessions(self, *args, **kwargs):
                        return {"s-101": {"state": "awaiting_approval", "waiting_kind": "question",
                                          "waiting_prompt": "Which repository?", "url": "/s/s-101"}}

                def plugin_call(uri, body=None, admin=False):
                    method = "POST" if body is not None else "GET"
                    token = _sign_assertion(
                        seed=seed, pub=pub, issuer=issuer, audience=origin, method=method,
                        uri=uri, body=body or b"", admin=admin,
                    )
                    return urllib.request.urlopen(urllib.request.Request(
                        f"{base}{uri}", data=body, method=method,
                        headers={ASSERTION_HEADER: token, "Content-Type": "application/json"},
                    ))

                with mock.patch.object(app.orchestrator, "_direct_client", return_value=_FakeMCP()):
                    uri = "/api/plugins/mothowl/rpc/mothowl_item_dispatch"
                    body = b'{"item_id":42,"title":"Renew certificate"}'
                    with self.assertRaises(urllib.error.HTTPError) as forbidden:
                        plugin_call(uri, body)
                    self.assertEqual(forbidden.exception.code, 403)
                    forbidden.exception.close()
                    with plugin_call(uri, body, admin=True) as response:
                        self.assertEqual(json.load(response)["run"]["session_id"], "s-101")
                    app.orchestrator.dispatch_cycle()

                    with plugin_call("/api/plugins/mothowl/agents") as response:
                        data = json.load(response)
                        self.assertEqual(data["needs_human_count"], 1)
                        self.assertEqual(data["dispatches"][0]["ref"], "I-42")
                        self.assertNotIn("messages", data["dispatches"][0])
                    with plugin_call("/api/plugins/mothowl/attention") as response:
                        attention = json.load(response)["attention_items"][0]
                        self.assertEqual(attention["waiting_kind"], "question")
                        self.assertEqual(attention["waiting_prompt"], "Which repository?")
                    with plugin_call("/api/plugins/mothowl/items/runs") as response:
                        self.assertEqual(json.load(response)["runs"]["42"]["state"], "awaiting_approval")

                    for gone, payload in (
                        ("/agents/s-101", None), ("/agents/s-101/diff", None),
                        ("/agents/spinup", b"{}"), ("/agents/s-101/steer", b"{}"),
                        ("/agents/s-101/stop", b"{}"), ("/agents/s-101/archive", b"{}"),
                        ("/rpc/mothowl_agent_spinup", b"{}"),
                    ):
                        with self.assertRaises(urllib.error.HTTPError) as missing:
                            plugin_call("/api/plugins/mothowl" + gone, payload, admin=True)
                        self.assertEqual(missing.exception.code, 404)
                        missing.exception.close()

                # Legacy link-item endpoint is removed (404).
                link_uri = "/api/plugins/mothowl/anomalies/link-item"
                link_body = json.dumps({"acahti_item_id": 42}).encode("utf-8")
                tok_l = _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="POST", uri=link_uri, body=link_body)
                with self.assertRaises(urllib.error.HTTPError) as gone_err:
                    urllib.request.urlopen(urllib.request.Request(f"{base}{link_uri}", data=link_body, method="POST", headers={ASSERTION_HEADER: tok_l, "Content-Type": "application/json"}))
                self.assertEqual(gone_err.exception.code, 404)

                # Async inspect trigger returns immediately.
                ins_uri = "/api/plugins/mothowl/inspect/run"
                tok_i = _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="POST", uri=ins_uri, body=b"{}", admin=True)
                with urllib.request.urlopen(urllib.request.Request(f"{base}{ins_uri}", data=b"{}", method="POST", headers={ASSERTION_HEADER: tok_i, "Content-Type": "application/json"})) as r:
                    idata = json.loads(r.read().decode("utf-8"))
                    self.assertTrue(idata["ok"])
                    self.assertTrue(idata["scanning"])
                # Wait for background inspection thread to finish before closing store.
                app.wait_background(timeout_s=5.0)

                # Mute endpoint.
                mute_uri = "/api/plugins/mothowl/anomalies/mute"
                mute_body = json.dumps({"dedup_key": "tls:edge.example.com", "days": 7}).encode("utf-8")
                tok_m = _sign_assertion(seed=seed, pub=pub, issuer=issuer, audience=origin, method="POST", uri=mute_uri, body=mute_body)
                with urllib.request.urlopen(urllib.request.Request(f"{base}{mute_uri}", data=mute_body, method="POST", headers={ASSERTION_HEADER: tok_m, "Content-Type": "application/json"})) as r:
                    self.assertEqual(json.loads(r.read().decode("utf-8"))["muted_days"], 7)
            finally:
                srv.shutdown()
                srv.server_close()
                app.store.close()

    def test_contract_v3_unified_rpc_schema_and_parity(self) -> None:
        pub, seed = _ed25519_keypair(bytes.fromhex("22" * 32))
        issuer = "https://acahti.example.com"
        origin = "https://mothowl.example.com"
        clean_env = {
            k: v
            for k, v in os.environ.items()
            if k not in ("ACAHTI_ROOT_URL", "ACAHTI_TOKEN", "MOTHOWL_RUNNER_TOKEN")
        }
        with mock.patch.dict(os.environ, clean_env, clear=True), tempfile.TemporaryDirectory() as tmp:
            tdir = Path(tmp)
            manifest = tdir / "fleet.json"
            manifest.write_text(json.dumps({"env": "test", "probes": []}), encoding="utf-8")
            app = DashboardApp(
                manifest,
                state_db=tdir / "state.db",
                runner_config=tdir / "runner.json",
                out_dir=tdir / "out",
            )
            surface = AcahtiPluginSurface(
                store=app.store,
                origin=origin,
                issuer=issuer,
                issuer_key_b64url=_b64u(pub),
                version=__version__,
            )
            app.plugin = surface
            app.store.upsert_governed_task(
                dedup_key="tls:edge.example.com",
                stage="optimize",
                category="tls",
                priority="P2",
                autonomy_level="L2_GITOPS_PR",
                target="edge.example.com",
                title="TLS cert expires in 14d",
                detail="Renew certificate before expiry",
            )
            srv = create_server(app, host="127.0.0.1", port=0)
            port = srv.server_address[1]
            threading.Thread(target=srv.serve_forever, daemon=True).start()
            base = f"http://127.0.0.1:{port}"

            def rpc_post(
                op: str,
                body: dict[str, object] | None = None,
                *,
                admin: bool = True,
                prefix: str = "/rpc/",
            ) -> tuple[int, dict]:
                uri = f"{prefix}{op}"
                raw = json.dumps(body if body is not None else {}).encode("utf-8")
                tok = _sign_assertion(
                    seed=seed, pub=pub, issuer=issuer, audience=origin,
                    method="POST", uri=uri, body=raw, admin=admin,
                )
                req = urllib.request.Request(
                    f"{base}{uri}",
                    data=raw,
                    method="POST",
                    headers={ASSERTION_HEADER: tok, "Content-Type": "application/json"},
                )
                try:
                    with urllib.request.urlopen(req) as resp:
                        return resp.status, json.loads(resp.read().decode("utf-8"))
                except urllib.error.HTTPError as err:
                    payload = json.loads(err.read().decode("utf-8"))
                    return err.code, payload

            def plugin_post(uri: str, body: dict[str, object] | None = None, *, admin: bool = True) -> tuple[int, dict]:
                raw = json.dumps(body if body is not None else {}).encode("utf-8")
                tok = _sign_assertion(
                    seed=seed, pub=pub, issuer=issuer, audience=origin,
                    method="POST", uri=uri, body=raw, admin=admin,
                )
                req = urllib.request.Request(
                    f"{base}{uri}",
                    data=raw,
                    method="POST",
                    headers={ASSERTION_HEADER: tok, "Content-Type": "application/json"},
                )
                try:
                    with urllib.request.urlopen(req) as resp:
                        return resp.status, json.loads(resp.read().decode("utf-8"))
                except urllib.error.HTTPError as err:
                    payload = json.loads(err.read().decode("utf-8"))
                    return err.code, payload

            def plugin_get(uri: str, *, admin: bool = True) -> tuple[int, dict]:
                tok = _sign_assertion(
                    seed=seed, pub=pub, issuer=issuer, audience=origin,
                    method="GET", uri=uri, admin=admin,
                )
                req = urllib.request.Request(f"{base}{uri}", headers={ASSERTION_HEADER: tok})
                try:
                    with urllib.request.urlopen(req) as resp:
                        return resp.status, json.loads(resp.read().decode("utf-8"))
                except urllib.error.HTTPError as err:
                    payload = json.loads(err.read().decode("utf-8"))
                    return err.code, payload

            try:
                manifest_ops = {op["name"] for op in surface.build_descriptor()["operations"]}
                self.assertEqual(len(manifest_ops), 10)

                for prefix in ("/rpc/", "/api/plugins/mothowl/rpc/"):
                    for op in (
                        "mothowl_overview",
                        "mothowl_agents_list",
                        "mothowl_attention",
                        "mothowl_item_runs",
                        "mothowl_repos_drift",
                    ):
                        code, _payload = rpc_post(op, prefix=prefix)
                        self.assertEqual(code, 200, f"{prefix}{op}")

                    code, guard = rpc_post("mothowl_guard_check", {"action": "raw_sql_write"}, prefix=prefix)
                    self.assertEqual(code, 200)
                    self.assertEqual(guard["level"], "BLOCKED")

                    code, search_alias = rpc_post(
                        "mothowl_search",
                        {"q": "tls", "page": 1.0, "page_size": 10},
                        prefix=prefix,
                    )
                    self.assertEqual(code, 200, f"{prefix}mothowl_search")
                    self.assertGreaterEqual(search_alias["total"], 1)

                    with mock.patch.object(
                        app,
                        "drilldown_logs",
                        return_value={"app": "nonexistent-app", "around_ts": 1, "window_s": 120, "lines": []},
                    ):
                        code, _ = rpc_post("mothowl_logs_drilldown", {"app": "nonexistent-app"}, prefix=prefix)
                        self.assertEqual(code, 200, f"{prefix}mothowl_logs_drilldown")

                    code, _ = rpc_post("mothowl_inspect_trigger", admin=False, prefix=prefix)
                    self.assertEqual(code, 403, f"{prefix}mothowl_inspect_trigger non-admin")

                    with mock.patch.object(app, "trigger_inspect_async", return_value={"ok": True, "scanning": True}):
                        code, tr = rpc_post("mothowl_inspect_trigger", admin=True, prefix=prefix)
                        self.assertEqual(code, 200, f"{prefix}mothowl_inspect_trigger")
                        self.assertTrue(tr["scanning"])

                    dispatch_body = {"item_id": 7, "title": "test"}
                    code, _ = rpc_post("mothowl_item_dispatch", dispatch_body, admin=False, prefix=prefix)
                    self.assertEqual(code, 403, f"{prefix}mothowl_item_dispatch non-admin")

                    with mock.patch.object(
                        app.orchestrator,
                        "dispatch_item",
                        return_value={"run": {"session_id": "s-mock"}},
                    ):
                        code, dispatched = rpc_post("mothowl_item_dispatch", dispatch_body, admin=True, prefix=prefix)
                        self.assertEqual(code, 200, f"{prefix}mothowl_item_dispatch")
                        self.assertEqual(dispatched["run"]["session_id"], "s-mock")

                code, search_rpc = rpc_post(
                    "mothowl_search",
                    {"q": "tls", "page": 1, "page_size": 10},
                )
                self.assertEqual(code, 200)

                code, _ = plugin_get("/api/plugins/mothowl/overview")
                self.assertEqual(code, 200)
                code, _ = plugin_get("/api/plugins/mothowl/overview?extra=")
                self.assertEqual(code, 400)

                code, _ = plugin_post("/api/plugins/mothowl/logs/drilldown", {"app": ""})
                self.assertEqual(code, 400)

                uri_get = "/api/plugins/mothowl/search?q=tls&page=1&page_size=10"
                code, search_get = plugin_get(uri_get)
                self.assertEqual(code, 200)
                self.assertEqual(search_get["total"], search_rpc["total"])
                self.assertEqual(search_get["items"], search_rpc["items"])

                uri_limit = "/api/plugins/mothowl/search?q=tls&limit=10"
                code, search_limit = plugin_get(uri_limit)
                self.assertEqual(code, 200)
                self.assertEqual(search_limit["items"], search_rpc["items"])

                for hit in search_rpc["items"]:
                    for field in ("id", "title", "url", "excerpt"):
                        self.assertIsInstance(hit[field], str)
                        self.assertTrue(hit[field].strip(), field)
                    self.assertEqual(hit["type"], "mothowl")

                for bad_body in (
                    {"q": "tls", "page": None},
                    {"q": "tls", "extra": 1},
                    {"q": ""},
                    {"q": None},
                    {"q": "tls", "page": 0},
                    {"q": "tls", "page": 1.5},
                    {"q": "tls", "page_size": 101},
                    {"q": "tls", "page": True},
                ):
                    code, _err = rpc_post("mothowl_search", bad_body)
                    self.assertEqual(code, 400, bad_body)

                for bad_query in (
                    "/api/plugins/mothowl/search?q=tls&page=abc",
                    "/api/plugins/mothowl/search?q=tls&page=",
                    "/api/plugins/mothowl/search?q=tls&extra=",
                    "/api/plugins/mothowl/search?q=tls&page=1&page=2",
                    "/api/plugins/mothowl/search?q=tls&limit=5&page_size=5",
                ):
                    code, _ = plugin_get(bad_query)
                    self.assertEqual(code, 400, bad_query)

                code, _err = rpc_post("nonexistent_op")
                self.assertEqual(code, 404)

                # Verify distinct IDs when tasks share a dedup_key and duplicate log fingerprints are deduplicated.
                tid_closed = app.store.upsert_governed_task(
                    dedup_key="tls:recur.example.com",
                    stage="optimize",
                    category="tls",
                    priority="P2",
                    autonomy_level="L2_GITOPS_PR",
                    target="recur.example.com",
                    title="TLS cert recurrence 1",
                    detail="Initial expiry alert",
                )
                app.store.update_task(tid_closed, runner_status="done")
                app.store.upsert_governed_task(
                    dedup_key="tls:recur.example.com",
                    stage="optimize",
                    category="tls",
                    priority="P2",
                    autonomy_level="L2_GITOPS_PR",
                    target="recur.example.com",
                    title="TLS cert recurrence 2",
                    detail="Recurring expiry alert",
                )
                with mock.patch.object(
                    app.store,
                    "latest_inspection",
                    return_value={
                        "report": {"cases": []},
                        "findings": {
                            "noise_evaluation": {
                                "unexpected": [
                                    {"app": "api", "fingerprint": "dup-fp", "count": 2, "template": "boom"},
                                    {"app": "api", "fingerprint": "dup-fp", "count": 2, "template": "boom"},
                                ],
                                "expired": [],
                                "suppressed": [],
                            }
                        },
                    },
                ):
                    code, task_search = rpc_post("mothowl_search", {"q": "recur.example.com"})
                    self.assertEqual(code, 200)
                    task_ids = [h["id"] for h in task_search["items"]]
                    self.assertEqual(len(task_ids), 2)
                    self.assertEqual(len(set(task_ids)), 2)

                    code, log_search = rpc_post("mothowl_search", {"q": "dup-fp"})
                    self.assertEqual(code, 200)
                    self.assertEqual(len(log_search["items"]), 1)
                    self.assertEqual(log_search["items"][0]["id"], "log:unexpected:dup-fp")
            finally:
                srv.shutdown()
                srv.server_close()
                app.store.close()

    def test_overview_returns_up_to_200_including_done_and_archived(self) -> None:
        clean_env = {
            k: v
            for k, v in os.environ.items()
            if k not in ("ACAHTI_ROOT_URL", "ACAHTI_TOKEN", "MOTHOWL_RUNNER_TOKEN")
        }
        with mock.patch.dict(os.environ, clean_env, clear=True), tempfile.TemporaryDirectory() as tmp:
            tdir = Path(tmp)
            manifest = tdir / "fleet.json"
            manifest.write_text(json.dumps({"env": "test", "probes": []}), encoding="utf-8")
            app = DashboardApp(
                manifest,
                state_db=tdir / "state.db",
                runner_config=tdir / "runner.json",
                out_dir=tdir / "out",
            )
            try:
                for i in range(150):
                    tid = app.store.upsert_governed_task(
                        dedup_key=f"probe:svc-{i}",
                        stage="inspect",
                        category="probe",
                        priority="P2",
                        autonomy_level="L2_GITOPS_PR",
                        target=f"svc-{i}",
                        title=f"Probe issue {i}",
                        detail="detail",
                    )
                    if i % 3 == 0:
                        app.store.update_task(tid, runner_status="done")
                    elif i % 3 == 1:
                        app.store.update_task(tid, runner_status="archived")
                ov = app.overview()
                self.assertEqual(len(ov["tasks"]), 150)
                statuses = {task["runner_status"] for task in ov["tasks"]}
                self.assertTrue({"open", "done", "archived"} <= statuses)
                surface = AcahtiPluginSurface(store=app.store, version=__version__)
                desc = surface.build_descriptor()
                for asset in ("plugin.js", "plugin.css"):
                    raw = (_REPO_ROOT / "src" / "mothowl" / "plugin_assets" / asset).read_bytes()
                    self.assertEqual(sha256_prefixed(raw), desc["assets"][asset])
            finally:
                app.store.close()
