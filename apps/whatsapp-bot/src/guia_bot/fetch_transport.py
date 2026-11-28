"""httpx transport for Cloudflare Python Workers, where Pyodide has no sockets.

Each request goes through the runtime's fetch() and is awaited synchronously with
pyodide.ffi.run_sync (JSPI), so the app's synchronous httpx and OpenAI clients keep working.
"""

from collections.abc import Iterable
from typing import Any

import httpx

# fetch() sets these itself, or has already undone them (it decompresses the body).
DROPPED_REQUEST_HEADERS = frozenset({"host", "content-length", "connection"})
DROPPED_RESPONSE_HEADERS = frozenset({"content-encoding", "content-length", "transfer-encoding"})


def request_headers(pairs: Iterable[tuple[str, str]]) -> list[tuple[str, str]]:
    return [(k, v) for k, v in pairs if k.lower() not in DROPPED_REQUEST_HEADERS]


def response_headers(pairs: Iterable[tuple[str, str]]) -> list[tuple[str, str]]:
    return [(k, v) for k, v in pairs if k.lower() not in DROPPED_RESPONSE_HEADERS]


class FetchTransport(httpx.BaseTransport):
    """Drop-in for httpx.HTTPTransport inside a Worker; fetch() has no timeout or pool options."""

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        del args, kwargs

    def handle_request(self, request: httpx.Request) -> httpx.Response:
        # Imported here: these modules exist only inside the Workers runtime, not in tests.
        from js import Object, fetch  # noqa: PLC0415  # ty: ignore[import-not-found]
        from pyodide.ffi import run_sync, to_js  # noqa: PLC0415

        init: dict[str, Any] = {
            "method": request.method,
            "headers": request_headers(request.headers.multi_items()),
        }
        body = request.read()
        if body:
            init["body"] = to_js(body)
        options = to_js(init, dict_converter=Object.fromEntries)
        try:
            reply = run_sync(fetch(str(request.url), options))
            content = run_sync(reply.arrayBuffer()).to_bytes()
        except Exception as error:
            raise httpx.ConnectError(f"fetch() failed: {error}", request=request) from error
        pairs = [(str(pair[0]), str(pair[1])) for pair in reply.headers.entries()]
        return httpx.Response(
            reply.status, headers=response_headers(pairs), content=content, request=request
        )


def install() -> None:
    """Make every httpx.Client created from now on use fetch() instead of sockets."""
    httpx._client.HTTPTransport = FetchTransport  # ty: ignore[invalid-assignment]  # see docstring
