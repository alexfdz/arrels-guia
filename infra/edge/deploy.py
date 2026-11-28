"""Deploy one stable workers.dev proxy per service and optionally point it at a tunnel.

Usage:
    python3 deploy.py [--route SERVICE=https://<name>.trycloudflare.com ...]

Needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID, read from the environment, this
folder's .env, or the file named by CF_ENV_FILE (default: the arrels-whatsapp .env).
The per-service update secrets are generated on first run and kept in this folder's .env.
"""

import argparse
import json
import os
import secrets
import sys
import urllib.error
import urllib.request
import uuid
from pathlib import Path

HERE = Path(__file__).resolve().parent
LOCAL_ENV = HERE / ".env"
DEFAULT_CF_ENV = Path.home() / "projects/personal/arrels-whatsapp/.env"
API = "https://api.cloudflare.com/client/v4"
SERVICES = ("backoffice", "whatsapp-bot")
KV_TITLE = "arrels-edge-routes"
DEFAULT_SUBDOMAIN = "arrels"
COMPATIBILITY_DATE = "2026-11-01"
NO_SUBDOMAIN_ERROR = 10007


def read_env(path: Path) -> dict[str, str]:
    """Parse KEY=value lines; a missing file is an empty mapping."""
    if not path.exists():
        return {}
    values = {}
    for line in path.read_text().splitlines():
        key, sep, value = line.strip().partition("=")
        if sep and not key.startswith("#"):
            values[key] = value.strip().strip("'\"")
    return values


def set_env(key: str, value: str) -> None:
    """Write KEY=value to this folder's .env, replacing an existing KEY line."""
    lines = LOCAL_ENV.read_text().splitlines() if LOCAL_ENV.exists() else []
    kept = [line for line in lines if not line.startswith(f"{key}=")]
    LOCAL_ENV.write_text("\n".join([*kept, f"{key}={value}"]) + "\n")


def secret_var(service: str) -> str:
    return "UPDATE_SECRET_" + service.upper().replace("-", "_")


class Cloudflare:
    """Minimal client for the account-scoped Cloudflare API calls this script needs."""

    def __init__(self, token: str, account: str) -> None:
        self.token = token
        self.account = account

    def call(self, method: str, path: str, body: bytes | None = None, ctype: str = "") -> dict:
        url = f"{API}/accounts/{self.account}{path}"
        request = urllib.request.Request(url, body, method=method)
        request.add_header("Authorization", f"Bearer {self.token}")
        if ctype:
            request.add_header("Content-Type", ctype)
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                raw = response.read()
        except urllib.error.HTTPError as error:
            raw = error.read()
        return json.loads(raw) if raw else {"success": True}

    def ok(self, method: str, path: str, body: bytes | None = None, ctype: str = "") -> dict:
        reply = self.call(method, path, body, ctype)
        if not reply.get("success"):
            sys.exit(f"Cloudflare {method} {path} failed: {reply.get('errors')}")
        return reply

    def json(self, method: str, path: str, payload: object) -> dict:
        return self.ok(method, path, json.dumps(payload).encode(), "application/json")


def ensure_subdomain(cf: Cloudflare, wanted: str) -> str:
    """Create the account's workers.dev subdomain, or check it already equals `wanted`."""
    reply = cf.call("GET", "/workers/subdomain")
    if reply.get("success"):
        current = reply["result"]["subdomain"]
        if current != wanted:
            sys.exit(
                f"The account's workers.dev subdomain is {current!r} but .env asks for "
                f"{wanted!r}. Cloudflare can't rename it in place: change it in the dashboard "
                "(Workers & Pages → Settings → Subdomain) or DELETE /workers/subdomain first."
            )
        return current
    if not any(e.get("code") == NO_SUBDOMAIN_ERROR for e in reply.get("errors", [])):
        sys.exit(f"Could not read the workers.dev subdomain: {reply.get('errors')}")
    return cf.json("PUT", "/workers/subdomain", {"subdomain": wanted})["result"]["subdomain"]


def ensure_kv(cf: Cloudflare) -> str:
    namespaces = cf.ok("GET", "/storage/kv/namespaces?per_page=100")["result"]
    for namespace in namespaces:
        if namespace["title"] == KV_TITLE:
            return namespace["id"]
    return cf.json("POST", "/storage/kv/namespaces", {"title": KV_TITLE})["result"]["id"]


def multipart(parts: list[tuple[str, str, bytes]]) -> tuple[bytes, str]:
    """Encode (name, content_type, data) parts; the part name doubles as its filename."""
    boundary = uuid.uuid4().hex
    chunks = []
    for name, ctype, data in parts:
        header = (
            f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"; filename="{name}"'
            f"\r\nContent-Type: {ctype}\r\n\r\n"
        )
        chunks += [header.encode(), data, b"\r\n"]
    chunks.append(f"--{boundary}--\r\n".encode())
    return b"".join(chunks), f"multipart/form-data; boundary={boundary}"


def deploy_service(cf: Cloudflare, service: str, kv_id: str, secret: str) -> None:
    metadata = {
        "main_module": "worker.js",
        "compatibility_date": COMPATIBILITY_DATE,
        "bindings": [
            {"type": "kv_namespace", "name": "ROUTES", "namespace_id": kv_id},
            {"type": "plain_text", "name": "SERVICE", "text": service},
            {"type": "secret_text", "name": "UPDATE_SECRET", "text": secret},
        ],
    }
    body, ctype = multipart(
        [
            ("metadata", "application/json", json.dumps(metadata).encode()),
            ("worker.js", "application/javascript+module", (HERE / "worker.js").read_bytes()),
        ]
    )
    cf.ok("PUT", f"/workers/scripts/{service}", body, ctype)
    workers_dev = {"enabled": True, "previews_enabled": False}
    cf.json("POST", f"/workers/scripts/{service}/subdomain", workers_dev)


def parse_routes(pairs: list[str]) -> dict[str, str]:
    routes = {}
    for pair in pairs:
        service, sep, url = pair.partition("=")
        if not sep or service not in SERVICES or not url.startswith("https://"):
            sys.exit(f"Bad --route {pair!r}: expected SERVICE=https://..., SERVICE in {SERVICES}")
        routes[service] = url.rstrip("/")
    return routes


def credentials(local: dict[str, str]) -> tuple[str, str]:
    """Return (token, account id) from the environment, this folder's .env or CF_ENV_FILE."""
    cf_env = read_env(Path(os.environ.get("CF_ENV_FILE", DEFAULT_CF_ENV)))
    values = []
    for key in ("CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"):
        value = os.environ.get(key) or local.get(key) or cf_env.get(key)
        if not value:
            sys.exit(f"Missing {key}: set it in the environment, {LOCAL_ENV} or CF_ENV_FILE.")
        values.append(value)
    return values[0], values[1]


def main() -> None:
    parser = argparse.ArgumentParser(description="Deploy the stable workers.dev proxies.")
    parser.add_argument("--route", action="append", default=[], help="SERVICE=https://...")
    routes = parse_routes(parser.parse_args().route)

    local = read_env(LOCAL_ENV)
    cf = Cloudflare(*credentials(local))

    subdomain = ensure_subdomain(cf, local.get("CF_WORKERS_SUBDOMAIN", DEFAULT_SUBDOMAIN))
    if local.get("CF_WORKERS_SUBDOMAIN") != subdomain:
        set_env("CF_WORKERS_SUBDOMAIN", subdomain)
    kv_id = ensure_kv(cf)

    for service in SERVICES:
        secret = local.get(secret_var(service))
        if not secret:
            secret = secrets.token_urlsafe(32)
            set_env(secret_var(service), secret)
        deploy_service(cf, service, kv_id, secret)
        print(f"deployed https://{service}.{subdomain}.workers.dev")

    for service, url in routes.items():
        cf.ok("PUT", f"/storage/kv/namespaces/{kv_id}/values/{service}", url.encode(), "text/plain")
        print(f"route {service} -> {url}")


if __name__ == "__main__":
    main()
