"""Pure-stdlib Acahti Contract v3 plugin surface and RFC 8032 Ed25519 assertion verifier."""

import base64
import hashlib
import json
import math
import os
import re
import threading
import time
from dataclasses import dataclass
from pathlib import Path
from typing import TYPE_CHECKING, Any

from mothowl import __version__

if TYPE_CHECKING:
    from mothowl.store import LifecycleStore

ASSERTION_HEADER = "Acahti-Plugin-Assertion"
PLUGIN_ID = "mothowl"
MAX_ASSERTION_RAW_B64 = 32768
MAX_ASSERTION_SIG_B64 = 128
MAX_SEEN_JTIS = 65536
ASSERTION_TTL_S = 15

_B64URL_RE = re.compile(r"^[A-Za-z0-9_-]+$")
_ASSERTION_KEYS = frozenset(
    {
        "version",
        "iss",
        "aud",
        "plugin",
        "jti",
        "iat",
        "exp",
        "method",
        "uri",
        "body_sha256",
        "actor",
    }
)
_ACTOR_KEYS = frozenset({"sub", "login", "name", "org", "admin", "teams", "scopes"})
_PACKAGE_ASSETS_DIR = Path(__file__).resolve().parent / "plugin_assets"
_REPO_ROOT = Path(__file__).resolve().parent.parent.parent

# RFC 8032 Ed25519 curve constants.
_ED_P = 2**255 - 19
_ED_Q = 2**252 + 27742317777372353535851937790883648493
_ED_D = (-121665 * pow(121666, -1, _ED_P)) % _ED_P
_ED_I = pow(2, (_ED_P - 1) // 4, _ED_P)


def _ed_recover_x(y: int, sign: int) -> int | None:
    if y >= _ED_P:
        return None
    u = (y * y - 1) % _ED_P
    v = (_ED_D * y * y + 1) % _ED_P
    v3 = (v * v * v) % _ED_P
    v7 = (v3 * v3 * v) % _ED_P
    x = (u * v3 * pow(u * v7, (_ED_P - 5) // 8, _ED_P)) % _ED_P
    check = (v * x * x) % _ED_P
    if check == u:
        pass
    elif check == (-u) % _ED_P:
        x = (x * _ED_I) % _ED_P
    else:
        return None
    if x == 0 and sign == 1:
        return None
    if (x & 1) != sign:
        x = _ED_P - x
    return x


_ED_BY = (4 * pow(5, -1, _ED_P)) % _ED_P
_ED_BX = _ed_recover_x(_ED_BY, 0)
assert _ED_BX is not None
_ED_BASE: tuple[int, int, int, int] = (_ED_BX, _ED_BY, 1, (_ED_BX * _ED_BY) % _ED_P)
_ED_NEUTRAL: tuple[int, int, int, int] = (0, 1, 1, 0)


def _ed_point_add(
    p: tuple[int, int, int, int],
    q: tuple[int, int, int, int],
) -> tuple[int, int, int, int]:
    a = ((p[1] - p[0]) * (q[1] - q[0])) % _ED_P
    b = ((p[1] + p[0]) * (q[1] + q[0])) % _ED_P
    c = (2 * p[3] * q[3] * _ED_D) % _ED_P
    d = (2 * p[2] * q[2]) % _ED_P
    e = (b - a) % _ED_P
    f = (d - c) % _ED_P
    g = (d + c) % _ED_P
    h = (b + a) % _ED_P
    return ((e * f) % _ED_P, (g * h) % _ED_P, (f * g) % _ED_P, (e * h) % _ED_P)


def _ed_point_mul(scalar: int, point: tuple[int, int, int, int]) -> tuple[int, int, int, int]:
    result = _ED_NEUTRAL
    cur = point
    k = scalar
    while k > 0:
        if k & 1:
            result = _ed_point_add(result, cur)
        cur = _ed_point_add(cur, cur)
        k >>= 1
    return result


def _ed_point_equal(
    p: tuple[int, int, int, int],
    q: tuple[int, int, int, int],
) -> bool:
    if (p[0] * q[2] - q[0] * p[2]) % _ED_P != 0:
        return False
    if (p[1] * q[2] - q[1] * p[2]) % _ED_P != 0:
        return False
    return True


def _ed_point_decompress(encoded: bytes) -> tuple[int, int, int, int] | None:
    if len(encoded) != 32:
        return None
    y = int.from_bytes(encoded, "little")
    sign = y >> 255
    y &= (1 << 255) - 1
    if y >= _ED_P:
        return None
    x = _ed_recover_x(y, sign)
    if x is None:
        return None
    return (x, y, 1, (x * y) % _ED_P)


def verify_ed25519(public_key: bytes, message: bytes, signature: bytes) -> bool:
    """Verify an RFC 8032 Ed25519 signature using pure Python stdlib arithmetic."""
    if len(public_key) != 32 or len(signature) != 64:
        return False
    point_a = _ed_point_decompress(public_key)
    point_r = _ed_point_decompress(signature[:32])
    if point_a is None or point_r is None:
        return False
    s = int.from_bytes(signature[32:], "little")
    if s >= _ED_Q:
        return False
    k_digest = hashlib.sha512(signature[:32] + public_key + message).digest()
    k = int.from_bytes(k_digest, "little") % _ED_Q
    lhs = _ed_point_mul(s, _ED_BASE)
    rhs = _ed_point_add(point_r, _ed_point_mul(k, point_a))
    return _ed_point_equal(lhs, rhs)


def _decode_b64url_raw(value: str) -> bytes:
    if not value or not _B64URL_RE.match(value) or len(value) % 4 == 1:
        raise ValueError("invalid base64url encoding")
    padded = value + ("=" * ((4 - len(value) % 4) % 4))
    raw = base64.urlsafe_b64decode(padded.encode("ascii"))
    canonical = base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")
    if canonical != value:
        raise ValueError("non-canonical base64url encoding")
    return raw


def _sha256_hex(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_prefixed(data: bytes) -> str:
    return f"sha256:{_sha256_hex(data)}"


def _is_strict_int(val: Any) -> bool:
    return isinstance(val, int) and not isinstance(val, bool)


def _validate_schema_value(
    field: str,
    val: Any,
    spec: dict[str, Any],
    *,
    coerce_query: bool,
) -> Any:
    typ = spec.get("type")
    if typ == "string":
        if not isinstance(val, str):
            raise ValueError(f"{field}: must be a string")
        min_len = spec.get("minLength")
        max_len = spec.get("maxLength")
        if min_len is not None and len(val) < int(min_len):
            raise ValueError(f"{field}: string shorter than minLength")
        if max_len is not None and len(val) > int(max_len):
            raise ValueError(f"{field}: string longer than maxLength")
        return val
    if typ == "integer":
        if isinstance(val, bool):
            raise ValueError(f"{field}: must be an integer")
        if coerce_query and isinstance(val, str):
            s = val.strip()
            if not s or not re.fullmatch(r"-?\d+", s):
                raise ValueError(f"{field}: must be an integer")
            val = int(s, 10)
        elif isinstance(val, float) and math.isfinite(val) and val.is_integer():
            val = int(val)
        elif not isinstance(val, int):
            raise ValueError(f"{field}: must be an integer")
        minimum = spec.get("minimum")
        maximum = spec.get("maximum")
        if minimum is not None and val < int(minimum):
            raise ValueError(f"{field}: below minimum")
        if maximum is not None and val > int(maximum):
            raise ValueError(f"{field}: above maximum")
        return val
    if typ == "boolean":
        if coerce_query and isinstance(val, str):
            low = val.strip().lower()
            if low in ("true", "1"):
                return True
            if low in ("false", "0"):
                return False
            raise ValueError(f"{field}: must be a boolean")
        if not isinstance(val, bool):
            raise ValueError(f"{field}: must be a boolean")
        return val
    if typ == "array":
        if not isinstance(val, list):
            raise ValueError(f"{field}: must be an array")
        max_items = spec.get("maxItems")
        if max_items is not None and len(val) > int(max_items):
            raise ValueError(f"{field}: too many items")
        item_spec = spec.get("items") or {}
        if not isinstance(item_spec, dict):
            item_spec = {}
        return [
            _validate_schema_value(f"{field}[{i}]", item, item_spec, coerce_query=coerce_query)
            for i, item in enumerate(val)
        ]
    raise ValueError(f"{field}: unsupported schema type")


@dataclass(frozen=True)
class AcahtiActor:
    sub: str
    login: str
    name: str
    org: str
    admin: bool
    teams: tuple[str, ...]
    scopes: tuple[str, ...]

    def to_dict(self) -> dict[str, Any]:
        return {
            "sub": self.sub,
            "login": self.login,
            "name": self.name,
            "org": self.org,
            "admin": self.admin,
            "teams": list(self.teams),
            "scopes": list(self.scopes),
        }


@dataclass(frozen=True)
class ReleaseIdentity:
    version: str
    commit: str
    image_digest: str

    def to_headers(self, plugin_id: str = PLUGIN_ID) -> dict[str, str]:
        return {
            "Acahti-Plugin-ID": plugin_id,
            "Acahti-Plugin-Version": self.version,
            "Acahti-Plugin-Commit": self.commit,
            "Acahti-Plugin-Image-Digest": self.image_digest,
        }

    def to_dict(self) -> dict[str, str]:
        return {
            "version": self.version,
            "commit": self.commit,
            "imageDigest": self.image_digest,
        }


class AcahtiAssertionVerifier:
    """Validates Acahti-Plugin-Assertion tokens matching acahti/sdk/protocol/assertion.go."""

    def __init__(
        self,
        *,
        public_key: bytes,
        issuer: str,
        audience: str,
        plugin_id: str = PLUGIN_ID,
    ) -> None:
        if len(public_key) != 32:
            raise ValueError("Ed25519 public key must be 32 bytes")
        if not issuer or not audience or not plugin_id:
            raise ValueError("issuer, audience, and plugin_id are required")
        self.public_key = public_key
        self.issuer = issuer.rstrip("/")
        self.audience = audience.rstrip("/")
        self.plugin_id = plugin_id
        self._lock = threading.Lock()
        self._seen: dict[str, int] = {}

    def verify(
        self,
        header_value: str,
        *,
        method: str,
        uri: str,
        body: bytes,
        now_ts: int | None = None,
    ) -> AcahtiActor:
        if not header_value or "." not in header_value:
            raise ValueError("invalid plugin assertion")
        raw_b64, sig_b64 = header_value.split(".", 1)
        if (
            not raw_b64
            or not sig_b64
            or "." in sig_b64
            or len(raw_b64) > MAX_ASSERTION_RAW_B64
            or len(sig_b64) > MAX_ASSERTION_SIG_B64
        ):
            raise ValueError("invalid plugin assertion")
        raw_bytes = _decode_b64url_raw(raw_b64)
        sig_bytes = _decode_b64url_raw(sig_b64)
        if not verify_ed25519(self.public_key, raw_bytes, sig_bytes):
            raise ValueError("invalid plugin assertion signature")
        try:
            payload = json.loads(raw_bytes.decode("utf-8"))
        except Exception as exc:
            raise ValueError("invalid plugin assertion payload") from exc
        if not isinstance(payload, dict) or not set(payload.keys()).issubset(_ASSERTION_KEYS):
            raise ValueError("invalid plugin assertion fields")
        if set(payload.keys()) != _ASSERTION_KEYS:
            raise ValueError("missing plugin assertion fields")

        iat = payload["iat"]
        exp = payload["exp"]
        version = payload["version"]
        jti = payload["jti"]
        iss = payload["iss"]
        aud = payload["aud"]
        plugin = payload["plugin"]
        req_method = payload["method"]
        req_uri = payload["uri"]
        body_hash = payload["body_sha256"]
        actor_raw = payload["actor"]

        now = int(time.time() if now_ts is None else now_ts)
        if (
            not _is_strict_int(version)
            or version != 1
            or not isinstance(iss, str)
            or iss.rstrip("/") != self.issuer
            or not isinstance(aud, str)
            or aud.rstrip("/") != self.audience
            or plugin != self.plugin_id
            or not isinstance(jti, str)
            or len(jti) != 48
            or not _is_strict_int(iat)
            or not _is_strict_int(exp)
            or iat > now
            or exp <= now
            or (exp - iat) != ASSERTION_TTL_S
            or req_method != method
            or req_uri != uri
            or body_hash != _sha256_hex(body)
        ):
            raise ValueError("invalid plugin assertion claims")

        if not isinstance(actor_raw, dict) or not set(actor_raw.keys()).issubset(_ACTOR_KEYS):
            raise ValueError("invalid plugin assertion actor")
        sub = actor_raw.get("sub")
        login = actor_raw.get("login")
        name = actor_raw.get("name", "")
        org = actor_raw.get("org")
        admin = actor_raw.get("admin")
        teams_raw = actor_raw.get("teams")
        scopes_raw = actor_raw.get("scopes")
        if (
            not isinstance(sub, str)
            or not sub
            or not isinstance(login, str)
            or not login
            or not isinstance(org, str)
            or not org
            or not isinstance(name, str)
            or not isinstance(admin, bool)
        ):
            raise ValueError("invalid plugin assertion actor claims")
        teams = _string_tuple(teams_raw, "teams")
        scopes = _string_tuple(scopes_raw, "scopes")

        with self._lock:
            expired = [key for key, expiry in self._seen.items() if expiry <= now]
            for key in expired:
                del self._seen[key]
            if jti in self._seen or len(self._seen) >= MAX_SEEN_JTIS:
                raise ValueError("replayed plugin assertion")
            self._seen[jti] = exp

        return AcahtiActor(
            sub=sub,
            login=login,
            name=name,
            org=org,
            admin=admin,
            teams=teams,
            scopes=scopes,
        )


def _string_tuple(val: Any, field: str) -> tuple[str, ...]:
    if val is None:
        return ()
    if not isinstance(val, list) or not all(isinstance(item, str) for item in val):
        raise ValueError(f"invalid actor {field}")
    return tuple(val)


def _canonical_json_bytes(obj: Any) -> bytes:
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":"), sort_keys=True).encode("utf-8")


def _default_plugin_json_path() -> Path:
    packaged = _PACKAGE_ASSETS_DIR / "plugin.json"
    if packaged.is_file():
        return packaged
    return _REPO_ROOT / "plugin.json"


def _resolve_dir(env_name: str, default_sub: str = "") -> Path:
    override = os.environ.get(env_name, "").strip()
    if override:
        return Path(override).expanduser()
    base = _PACKAGE_ASSETS_DIR
    return (base / default_sub) if default_sub else base


class AcahtiPluginSurface:
    """Serves Contract v3 descriptor, receipts, assets, docs, auth, and lifecycle state."""

    def __init__(
        self,
        store: "LifecycleStore | None" = None,
        *,
        plugin_json_path: str | Path | None = None,
        assets_dir: str | Path | None = None,
        docs_dir: str | Path | None = None,
        release_dir: str | Path | None = None,
        version: str | None = None,
        commit: str | None = None,
        origin: str | None = None,
        issuer: str | None = None,
        issuer_key_b64url: str | None = None,
        image: str | None = None,
        image_digest: str | None = None,
        source: str | None = None,
        publisher: str | None = None,
        last_active_release: ReleaseIdentity | None = None,
        initial_draining: bool | None = None,
    ) -> None:
        self.store = store
        manifest_path = Path(plugin_json_path) if plugin_json_path else _default_plugin_json_path()
        self.base_manifest: dict[str, Any] = json.loads(manifest_path.read_text(encoding="utf-8"))
        self.assets_dir = Path(assets_dir) if assets_dir else _resolve_dir("ACAHTI_PLUGIN_ASSETS_DIR")
        self.docs_dir = Path(docs_dir) if docs_dir else _resolve_dir("ACAHTI_PLUGIN_DOCS_DIR", "docs")
        env_release_dir = os.environ.get("ACAHTI_PLUGIN_RELEASE_DIR", "").strip()
        self.release_dir = Path(release_dir) if release_dir else (Path(env_release_dir) if env_release_dir else None)

        raw_ver = version if version is not None else os.environ.get("ACAHTI_PLUGIN_VERSION", __version__)
        self.version = raw_ver.strip().lstrip("v") or __version__
        raw_commit = commit if commit is not None else os.environ.get("ACAHTI_PLUGIN_COMMIT", "")
        raw_commit = raw_commit.strip().lower()
        self.commit = raw_commit if re.fullmatch(r"[a-f0-9]{40}", raw_commit) else ("0" * 40)
        self.origin = (
            origin if origin is not None else os.environ.get("ACAHTI_PLUGIN_ORIGIN", "https://mothowl.example.com")
        ).strip().rstrip("/")
        self.issuer = (
            issuer if issuer is not None else os.environ.get("ACAHTI_PLUGIN_ISSUER", "")
        ).strip().rstrip("/")
        self.issuer_key_raw = (
            issuer_key_b64url if issuer_key_b64url is not None else os.environ.get("ACAHTI_PLUGIN_ISSUER_KEY", "")
        ).strip()
        self.image = (
            image if image is not None else os.environ.get("ACAHTI_PLUGIN_IMAGE", "harbor.example.com/platform/mothowl")
        ).strip()
        self.source = (
            source if source is not None else os.environ.get("ACAHTI_PLUGIN_SOURCE", str(self.base_manifest.get("source") or ""))
        ).strip()
        self.publisher = (
            publisher
            if publisher is not None
            else os.environ.get("ACAHTI_PLUGIN_PUBLISHER", str(self.base_manifest.get("publisher") or "benchyard"))
        ).strip()

        self.verifier: AcahtiAssertionVerifier | None = None
        if self.issuer and self.issuer_key_raw:
            pub_bytes = _decode_b64url_raw(self.issuer_key_raw)
            self.verifier = AcahtiAssertionVerifier(
                public_key=pub_bytes,
                issuer=self.issuer,
                audience=self.origin,
                plugin_id=PLUGIN_ID,
            )

        oci_file = (self.release_dir / "oci.json") if self.release_dir else None
        if oci_file is not None and oci_file.is_file():
            self.oci_bytes = oci_file.read_bytes()
        else:
            self.oci_bytes = _canonical_json_bytes(
                {
                    "schemaVersion": 2,
                    "plugin": PLUGIN_ID,
                    "version": self.version,
                    "commit": self.commit,
                }
            )
        env_digest = image_digest if image_digest is not None else os.environ.get("ACAHTI_PLUGIN_IMAGE_DIGEST", "")
        self.image_digest = env_digest.strip() or sha256_prefixed(self.oci_bytes)

        dep_file = (self.release_dir / "deployment.json") if self.release_dir else None
        if dep_file is not None and dep_file.is_file():
            self.deployment_bytes = dep_file.read_bytes()
        else:
            self.deployment_bytes = _canonical_json_bytes(
                {
                    "id": PLUGIN_ID,
                    "operation": "release",
                    "plugin": PLUGIN_ID,
                    "version": self.version,
                    "image": self.image,
                    "image_digest": self.image_digest,
                    "commit": self.commit,
                }
            )

        self.current_release = ReleaseIdentity(
            version=self.version,
            commit=self.commit,
            image_digest=self.image_digest,
        )
        self._state_lock = threading.Lock()
        self._admitted_release = (
            last_active_release if last_active_release is not None else self._load_admitted_release()
        )
        if initial_draining is not None:
            self._draining = initial_draining
        else:
            # Rolling updates with a previously admitted release stay open and stamp the
            # admitted headers until /lifecycle/resume promotes current_release.
            self._draining = False
        self._active = 0

    def get_operation(self, name: str) -> dict[str, Any] | None:
        for operation in self.base_manifest.get("operations", []):
            if operation.get("name") == name:
                return operation
        return None

    def has_rpc_operation(self, name: str) -> bool:
        return self.get_operation(name) is not None

    def validate_operation_args(
        self,
        name: str,
        args: dict[str, Any],
        *,
        coerce_query: bool = False,
    ) -> dict[str, Any]:
        op = self.get_operation(name)
        if op is None:
            raise KeyError(f"Unknown operation: {name}")
        if not isinstance(args, dict):
            raise ValueError("args must be an object")
        schema = op.get("schema") or {}
        properties = schema.get("properties") or {}
        if not isinstance(properties, dict):
            properties = {}
        required = schema.get("required") or []
        if schema.get("additionalProperties") is False:
            unexpected = sorted(k for k in args if k not in properties)
            if unexpected:
                raise ValueError(f"Unexpected field(s): {', '.join(unexpected)}")
        for key in required:
            if key not in args:
                raise ValueError(f"Missing required field: {key}")
        clean: dict[str, Any] = {}
        for key, val in args.items():
            if key not in properties:
                continue
            prop = properties[key]
            if not isinstance(prop, dict):
                prop = {}
            clean[key] = _validate_schema_value(key, val, prop, coerce_query=coerce_query)
        return clean

    def _load_admitted_release(self) -> ReleaseIdentity | None:
        if self.store is not None:
            raw_meta = self.store.get_meta("acahti_admitted_release", "")
            parsed = _parse_release_json(raw_meta)
            if parsed is not None:
                return parsed
        env_raw = os.environ.get("ACAHTI_LAST_ACTIVE_RELEASE", "").strip()
        if env_raw:
            return _parse_release_json(env_raw)
        return None

    def _persist_admitted_release(self, rel: ReleaseIdentity) -> None:
        if self.store is None:
            return
        try:
            self.store.set_meta("acahti_admitted_release", json.dumps(rel.to_dict(), separators=(",", ":")))
        except Exception:
            pass

    @property
    def configured(self) -> bool:
        return self.verifier is not None

    def is_draining(self) -> bool:
        with self._state_lock:
            return self._draining

    def active_count(self) -> int:
        with self._state_lock:
            return self._active

    def lifecycle_status(self) -> dict[str, Any]:
        with self._state_lock:
            return {"draining": self._draining, "active": self._active}

    def drain(self) -> dict[str, Any]:
        with self._state_lock:
            self._draining = True
            return {"draining": True, "active": self._active}

    def resume(self) -> dict[str, Any]:
        with self._state_lock:
            self._draining = False
            self._admitted_release = self.current_release
            active = self._active
        self._persist_admitted_release(self.current_release)
        return {"draining": False, "active": active}

    def enter_request(self) -> bool:
        with self._state_lock:
            if self._draining:
                return False
            self._active += 1
            return True

    def exit_request(self) -> None:
        with self._state_lock:
            if self._active > 0:
                self._active -= 1

    def response_headers(self, path: str) -> dict[str, str]:
        is_live = (
            path == "/api/plugins/mothowl"
            or path.startswith("/api/plugins/mothowl/")
            or path.startswith("/rpc/")
        )
        with self._state_lock:
            stamp = self._admitted_release if (is_live and self._admitted_release is not None) else self.current_release
        return stamp.to_headers(PLUGIN_ID)

    def read_asset(self, name: str) -> bytes:
        if name not in ("plugin.js", "plugin.css"):
            raise FileNotFoundError(name)
        target = self.assets_dir / name
        if target.is_file():
            return target.read_bytes()
        if name == "plugin.css":
            return b"/* mothowl */\n"
        return b"export function Page(){return null}export function Provider({children}){return children}\n"

    def read_doc(self, name: str) -> bytes:
        clean = Path(name).name
        if not clean or clean != name or not clean.endswith(".md"):
            raise FileNotFoundError(name)
        root = self.docs_dir.resolve()
        target = (root / clean).resolve()
        if target.parent != root or not target.is_file():
            raise FileNotFoundError(name)
        return target.read_bytes()

    def build_descriptor(self) -> dict[str, Any]:
        js_bytes = self.read_asset("plugin.js")
        css_bytes = self.read_asset("plugin.css")
        desc = dict(self.base_manifest)
        desc.pop("manifest_digest", None)
        desc.pop("deployment_digest", None)
        desc["version"] = self.version
        desc["commit"] = self.commit
        desc["origin"] = self.origin
        desc["image"] = self.image
        desc["image_digest"] = self.image_digest
        desc["source"] = self.source
        desc["publisher"] = self.publisher
        desc["assets"] = {
            "plugin.js": sha256_prefixed(js_bytes),
            "plugin.css": sha256_prefixed(css_bytes),
        }
        return desc

    def verify_request(
        self,
        header_value: str,
        *,
        method: str,
        uri: str,
        body: bytes,
    ) -> AcahtiActor:
        if self.verifier is None:
            raise RuntimeError("plugin identity unavailable")
        return self.verifier.verify(header_value, method=method, uri=uri, body=body)

    def plugin_redirect_url(self) -> str:
        if not self.issuer:
            return ""
        return f"{self.issuer}/mothowl"


def _parse_release_json(raw: str) -> ReleaseIdentity | None:
    if not raw:
        return None
    try:
        data = json.loads(raw)
    except (TypeError, json.JSONDecodeError):
        return None
    if not isinstance(data, dict):
        return None
    ver = str(data.get("version") or "").strip()
    commit = str(data.get("commit") or "").strip()
    digest = str(data.get("imageDigest") or data.get("image_digest") or "").strip()
    if ver and commit and digest:
        return ReleaseIdentity(version=ver, commit=commit, image_digest=digest)
    return None
