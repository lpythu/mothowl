"""Tests for OAuth PKCE S256 SSO, HEAD/healthz probes, repo ingest, and DER cert expiry."""

import base64
import hashlib
import http.client
import json
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from unittest import mock

from mothowl.auth import (
    OAuthSettings,
    build_authorize_redirect,
    load_oauth_settings,
    pkce_pair,
    sign_token,
    verify_token,
)
from mothowl.dashboard import DashboardApp, create_server
from mothowl.probes import _decode_not_after_from_der, _parse_x509_not_after_der


def _der_tlv(tag: int, val: bytes) -> bytes:
    ln = len(val)
    if ln < 0x80:
        hdr = bytes([tag, ln])
    else:
        nbytes = (ln.bit_length() + 7) // 8
        hdr = bytes([tag, 0x80 | nbytes]) + ln.to_bytes(nbytes, "big")
    return hdr + val


def _synthetic_x509_der(not_after_tag: int, not_after_bytes: bytes, *, include_version: bool = True) -> bytes:
    parts = []
    if include_version:
        parts.append(_der_tlv(0xA0, _der_tlv(0x02, b"\x02")))
    parts.append(_der_tlv(0x02, b"\x01"))  # serialNumber
    parts.append(_der_tlv(0x30, b"\x06\x01\x2b"))  # signature AlgId
    parts.append(_der_tlv(0x30, b""))  # issuer
    validity = _der_tlv(0x17, b"250101000000Z") + _der_tlv(not_after_tag, not_after_bytes)
    parts.append(_der_tlv(0x30, validity))
    tbs = _der_tlv(0x30, b"".join(parts))
    return _der_tlv(0x30, tbs + _der_tlv(0x30, b"") + _der_tlv(0x03, b"\x00"))


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class AuthAndContainerOpsTests(unittest.TestCase):
    def test_pkce_and_signed_tokens(self) -> None:
        verifier, challenge = pkce_pair()
        expected = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode("ascii")).digest()).rstrip(b"=").decode("ascii")
        self.assertEqual(challenge, expected)
        tok = sign_token("secret-key", {"sub": "alice", "exp": int(time.time()) + 60})
        self.assertEqual(verify_token("secret-key", tok)["sub"], "alice")
        self.assertIsNone(verify_token("wrong-key", tok))
        expired = sign_token("secret-key", {"sub": "alice", "exp": int(time.time()) - 5})
        self.assertIsNone(verify_token("secret-key", expired))

    def test_der_x509_not_after_fallback_utctime_and_generalized(self) -> None:
        der_utc = _synthetic_x509_der(0x17, b"300615123000Z", include_version=True)
        self.assertEqual(_parse_x509_not_after_der(der_utc), "Jun 15 12:30:00 2030 GMT")
        der_gen = _synthetic_x509_der(0x18, b"20510304050607Z", include_version=False)
        self.assertEqual(_parse_x509_not_after_der(der_gen), "Mar 04 05:06:07 2051 GMT")
        with mock.patch("mothowl.probes.subprocess.run", side_effect=FileNotFoundError("no openssl")):
            self.assertEqual(_decode_not_after_from_der(der_utc), "Jun 15 12:30:00 2030 GMT")

    def test_oauth_sso_healthz_openapi_gate_and_ingest_repos(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            tdir = Path(tmp)
            manifest = tdir / "fleet.json"
            manifest.write_text(
                json.dumps(
                    {
                        "env": "office",
                        "probes": [],
                        "oauth": {
                            "enabled": True,
                            "provider_name": "Example SSO",
                            "issuer": "https://idp.example",
                            "client_id": "mothowl-web",
                            "public_origin": "https://mothowl.example",
                            "require_admin": True,
                        },
                    }
                ),
                encoding="utf-8",
            )
            app = DashboardApp(
                manifest,
                state_db=tdir / "state.db",
                runner_config=tdir / "runner.json",
                out_dir=tdir / "out",
                require_auth=True,
                auth_token="test-console-secret",
            )
            srv = create_server(app, host="127.0.0.1", port=0)
            port = srv.server_address[1]
            threading.Thread(target=srv.serve_forever, daemon=True).start()
            base = f"http://127.0.0.1:{port}"
            opener = urllib.request.build_opener(_NoRedirect)
            try:
                # HEAD /healthz and GET /healthz are unauthenticated 200.
                conn = http.client.HTTPConnection("127.0.0.1", port, timeout=5)
                conn.request("HEAD", "/healthz")
                hresp = conn.getresponse()
                self.assertEqual(hresp.status, 200)
                self.assertEqual(hresp.read(), b"")
                conn.close()

                with urllib.request.urlopen(f"{base}/healthz") as r:
                    self.assertTrue(json.loads(r.read().decode("utf-8"))["ok"])

                # /api/overview and /openapi.json require auth when require_auth=True.
                for gated in ("/api/overview", "/openapi.json"):
                    with self.assertRaises(urllib.error.HTTPError) as ctx:
                        urllib.request.urlopen(f"{base}{gated}")
                    self.assertEqual(ctx.exception.code, 401)

                # /api/auth/status advertises SSO without leaking secrets.
                with urllib.request.urlopen(f"{base}/api/auth/status") as r:
                    st = json.loads(r.read().decode("utf-8"))
                    self.assertTrue(st["require_auth"])
                    self.assertFalse(st["authenticated"])
                    self.assertTrue(st["sso_enabled"])
                    self.assertEqual(st["sso_provider"], "Example SSO")

                # Start SSO flow -> 302 with S256 PKCE + state cookie.
                with self.assertRaises(urllib.error.HTTPError) as ctx:
                    opener.open(f"{base}/api/auth/sso/acahti/start")
                self.assertEqual(ctx.exception.code, 302)
                loc = ctx.exception.headers["Location"]
                parsed = urllib.parse.urlparse(loc)
                qs = urllib.parse.parse_qs(parsed.query)
                self.assertEqual(parsed.netloc, "idp.example")
                self.assertEqual(qs["client_id"], ["mothowl-web"])
                self.assertEqual(qs["code_challenge_method"], ["S256"])
                self.assertEqual(qs["redirect_uri"], ["https://mothowl.example/api/auth/sso/acahti/callback"])
                raw_sc = ctx.exception.headers["Set-Cookie"]
                self.assertIn("Secure", raw_sc)
                self.assertIn("SameSite=Lax", raw_sc)
                state_cookie = raw_sc.split(";", 1)[0]
                state_val = qs["state"][0]

                # Callback with admin user sets signed session cookie and allows /api/overview + /openapi.json.
                cb_url = f"{base}/api/auth/sso/acahti/callback?code=abc123&state={urllib.parse.quote(state_val)}"
                cb_req = urllib.request.Request(cb_url, headers={"Cookie": state_cookie})
                with mock.patch(
                    "mothowl.dashboard.exchange_code_and_verify_user",
                    return_value={"login": "adminuser", "name": "Admin", "is_admin": True},
                ):
                    with self.assertRaises(urllib.error.HTTPError) as cb_ctx:
                        opener.open(cb_req)
                self.assertEqual(cb_ctx.exception.code, 302)
                set_cookies = cb_ctx.exception.headers.get_all("Set-Cookie") or []
                sess_hdr = [c for c in set_cookies if c.startswith("mothowl_session=") and "Max-Age=0" not in c][0]
                sess_cookie = sess_hdr.split(";", 1)[0]

                with urllib.request.urlopen(
                    urllib.request.Request(f"{base}/api/auth/status", headers={"Cookie": sess_cookie})
                ) as r:
                    st2 = json.loads(r.read().decode("utf-8"))
                    self.assertTrue(st2["authenticated"])
                    self.assertEqual(st2["user"]["login"], "adminuser")

                with urllib.request.urlopen(
                    urllib.request.Request(f"{base}/openapi.json", headers={"Cookie": sess_cookie})
                ) as r:
                    self.assertEqual(r.status, 200)

                # Callback with non-admin user returns 403.
                with mock.patch(
                    "mothowl.dashboard.exchange_code_and_verify_user",
                    side_effect=PermissionError("admin required"),
                ):
                    with self.assertRaises(urllib.error.HTTPError) as deny_ctx:
                        opener.open(urllib.request.Request(cb_url, headers={"Cookie": state_cookie}))
                self.assertEqual(deny_ctx.exception.code, 403)

                # Authenticated POST /api/omni/ingest-repos stores snapshot and policy bundle.
                ingest_req = urllib.request.Request(
                    f"{base}/api/omni/ingest-repos",
                    data=json.dumps(
                        {
                            "repos": [
                                {
                                    "repo": "demo-svc",
                                    "remote_host": "github.com",
                                    "branch": "main",
                                    "head_sha": "abc1234",
                                    "head_subject": "init",
                                    "latest_tag": "v1.0.0",
                                    "ci_platforms": ["github-actions"],
                                    "health_score": 96,
                                    "policy_summary": {"rules": {"ci": "pass"}, "issues": []},
                                }
                            ],
                            "bundles": [
                                {
                                    "dedup_key": "opt:policy-bundle:demo-svc",
                                    "category": "policy-bundle",
                                    "priority": "P3",
                                    "level": "L2_GITOPS_PR",
                                    "target": "demo-svc",
                                    "title": "policy-bundle: demo-svc (1 checks)",
                                    "detail": "[branch-hygiene] clean",
                                    "issues": [],
                                }
                            ],
                        }
                    ).encode("utf-8"),
                    method="POST",
                    headers={
                        "Content-Type": "application/json",
                        "Authorization": "Bearer test-console-secret",
                    },
                )
                with urllib.request.urlopen(ingest_req) as r:
                    res = json.loads(r.read().decode("utf-8"))
                    self.assertTrue(res["ok"])
                    self.assertEqual(res["ingested_repos"], 1)
                    self.assertEqual(res["bundles"], 1)

                with urllib.request.urlopen(
                    urllib.request.Request(f"{base}/api/omni", headers={"Authorization": "Bearer test-console-secret"})
                ) as r:
                    om = json.loads(r.read().decode("utf-8"))
                    self.assertEqual(len(om["repo_matrix"]), 1)
                    self.assertEqual(om["repo_matrix"][0]["repo"], "demo-svc")
            finally:
                srv.shutdown()
                srv.server_close()
                app.store.close()
