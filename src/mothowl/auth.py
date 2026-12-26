"""Pure-stdlib OAuth 2.0 PKCE (S256) SSO client and HMAC session token helpers."""

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass
from typing import Any


def _b64u_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64u_decode(text: str) -> bytes:
    pad = "=" * ((4 - len(text) % 4) % 4)
    return base64.urlsafe_b64decode((text + pad).encode("ascii"))


def _env_bool(name: str) -> bool | None:
    raw = os.environ.get(name, "").strip().lower()
    if raw in ("1", "true", "yes", "on"):
        return True
    if raw in ("0", "false", "no", "off"):
        return False
    return None


@dataclass(frozen=True)
class OAuthSettings:
    enabled: bool = False
    provider_name: str = "Acahti SSO"
    issuer: str = ""
    client_id: str = ""
    public_origin: str = ""
    require_admin: bool = True
    allowed_users: tuple[str, ...] = ()
    callback_path: str = "/api/auth/sso/acahti/callback"
    session_ttl_s: int = 86400 * 7

    @property
    def redirect_uri(self) -> str:
        origin = self.public_origin.rstrip("/")
        path = self.callback_path if self.callback_path.startswith("/") else f"/{self.callback_path}"
        return f"{origin}{path}"


def load_oauth_settings(manifest: dict[str, Any]) -> OAuthSettings:
    """Load OAuth SSO configuration from manifest['oauth'] with environment overrides."""
    raw = manifest.get("oauth") if isinstance(manifest.get("oauth"), dict) else {}
    issuer = (os.environ.get("MOTHOWL_OAUTH_ISSUER") or str(raw.get("issuer") or "")).strip().rstrip("/")
    client_id = (os.environ.get("MOTHOWL_OAUTH_CLIENT_ID") or str(raw.get("client_id") or "")).strip()
    public_origin = (
        os.environ.get("MOTHOWL_OAUTH_PUBLIC_ORIGIN") or str(raw.get("public_origin") or "")
    ).strip().rstrip("/")
    provider_name = (
        os.environ.get("MOTHOWL_OAUTH_PROVIDER_NAME")
        or str(raw.get("provider_name") or "Acahti SSO")
    ).strip() or "Acahti SSO"
    callback_path = (
        str(raw.get("callback_path") or "/api/auth/sso/acahti/callback").strip()
        or "/api/auth/sso/acahti/callback"
    )
    req_admin_env = _env_bool("MOTHOWL_OAUTH_REQUIRE_ADMIN")
    require_admin = req_admin_env if req_admin_env is not None else bool(raw.get("require_admin", True))

    allowed_raw = raw.get("allowed_users") or []
    allowed_users = (
        tuple(str(x).strip().lower() for x in allowed_raw if str(x).strip())
        if isinstance(allowed_raw, list)
        else ()
    )
    session_ttl_s = max(300, int(raw.get("session_ttl_s", 86400 * 7)))

    enabled_env = _env_bool("MOTHOWL_OAUTH_ENABLED")
    configured = bool(issuer and client_id and public_origin)
    if enabled_env is not None:
        enabled = enabled_env and configured
    elif "enabled" in raw:
        enabled = bool(raw["enabled"]) and configured
    else:
        enabled = configured

    return OAuthSettings(
        enabled=enabled,
        provider_name=provider_name,
        issuer=issuer,
        client_id=client_id,
        public_origin=public_origin,
        require_admin=require_admin,
        allowed_users=allowed_users,
        callback_path=callback_path,
        session_ttl_s=session_ttl_s,
    )


def pkce_pair() -> tuple[str, str]:
    """Generate an RFC 7636 PKCE (code_verifier, S256 code_challenge) pair."""
    verifier = _b64u_encode(secrets.token_bytes(32))
    challenge = _b64u_encode(hashlib.sha256(verifier.encode("ascii")).digest())
    return (verifier, challenge)


def sign_token(secret: str, payload: dict[str, Any]) -> str:
    """Create a compact HMAC-SHA256 signed JSON token."""
    body = _b64u_encode(json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8"))
    sig = _b64u_encode(hmac.new(secret.encode("utf-8"), body.encode("ascii"), hashlib.sha256).digest())
    return f"{body}.{sig}"


def verify_token(secret: str, token: str) -> dict[str, Any] | None:
    """Verify an HMAC-SHA256 signed token and enforce its exp claim."""
    if not secret or not token or "." not in token:
        return None
    parts = token.split(".")
    if len(parts) != 2:
        return None
    body, sig = parts
    expected = _b64u_encode(hmac.new(secret.encode("utf-8"), body.encode("ascii"), hashlib.sha256).digest())
    if not hmac.compare_digest(sig, expected):
        return None
    try:
        payload = json.loads(_b64u_decode(body).decode("utf-8"))
    except Exception:
        return None
    if not isinstance(payload, dict):
        return None
    exp = payload.get("exp")
    if exp is not None:
        try:
            if float(exp) < time.time():
                return None
        except (TypeError, ValueError):
            return None
    return payload


def build_authorize_redirect(
    settings: OAuthSettings,
    secret: str,
    *,
    next_path: str = "/",
) -> tuple[str, str]:
    """Return (authorize_url, signed_state_cookie_value) for PKCE S256 login."""
    if not settings.enabled:
        raise ValueError("OAuth SSO is not enabled")
    verifier, challenge = pkce_pair()
    state = secrets.token_urlsafe(24)
    safe_next = next_path if next_path.startswith("/") and not next_path.startswith("//") else "/"
    cookie_val = sign_token(
        secret,
        {
            "state": state,
            "verifier": verifier,
            "next": safe_next,
            "exp": int(time.time()) + 600,
        },
    )
    query = urllib.parse.urlencode(
        {
            "response_type": "code",
            "client_id": settings.client_id,
            "redirect_uri": settings.redirect_uri,
            "state": state,
            "code_challenge": challenge,
            "code_challenge_method": "S256",
        }
    )
    return (f"{settings.issuer}/oauth/authorize?{query}", cookie_val)


def exchange_code_and_verify_user(
    settings: OAuthSettings,
    code: str,
    code_verifier: str,
    *,
    timeout_s: float = 12.0,
) -> dict[str, Any]:
    """Exchange an authorization code with PKCE verifier and validate user authorization."""
    form = urllib.parse.urlencode(
        {
            "grant_type": "authorization_code",
            "client_id": settings.client_id,
            "code": code,
            "redirect_uri": settings.redirect_uri,
            "code_verifier": code_verifier,
        }
    ).encode("utf-8")
    tok_req = urllib.request.Request(
        f"{settings.issuer}/oauth/token",
        data=form,
        method="POST",
        headers={
            "Content-Type": "application/x-www-form-urlencoded",
            "Accept": "application/json",
            "User-Agent": "mothowl-sso/0.6",
        },
    )
    try:
        with urllib.request.urlopen(tok_req, timeout=timeout_s) as resp:
            tok_data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:200]
        raise RuntimeError(f"OAuth token exchange failed ({exc.code}): {detail}") from exc

    access_token = str(tok_data.get("access_token") or "").strip()
    if not access_token:
        raise RuntimeError("OAuth token endpoint returned no access_token")

    me_req = urllib.request.Request(
        f"{settings.issuer}/api/me",
        headers={
            "Authorization": f"Bearer {access_token}",
            "Accept": "application/json",
            "User-Agent": "mothowl-sso/0.6",
        },
    )
    try:
        with urllib.request.urlopen(me_req, timeout=timeout_s) as resp:
            me = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"OAuth userinfo request failed ({exc.code})") from exc

    if not isinstance(me, dict) or not str(me.get("login") or "").strip():
        raise RuntimeError("OAuth userinfo response missing login")

    login = str(me["login"]).strip()
    is_admin = bool(me.get("site_admin") or me.get("org_admin") or me.get("org_owner"))
    in_allow = login.lower() in settings.allowed_users
    if settings.require_admin and not (is_admin or in_allow):
        raise PermissionError(f"Account '{login}' does not have admin access for this console")

    return {
        "login": login,
        "name": str(me.get("git_name") or me.get("name") or login),
        "is_admin": is_admin,
    }
