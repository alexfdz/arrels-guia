import httpx

from guia_bot import fetch_transport
from guia_bot.fetch_transport import FetchTransport, request_headers, response_headers


def test_request_headers_drop_what_fetch_sets_itself():
    pairs = [("Host", "x"), ("Content-Length", "3"), ("Authorization", "Bearer t")]
    assert request_headers(pairs) == [("Authorization", "Bearer t")]


def test_response_headers_drop_encoding_already_undone_by_fetch():
    pairs = [("content-encoding", "gzip"), ("Content-Length", "10"), ("content-type", "text/x")]
    assert response_headers(pairs) == [("content-type", "text/x")]


def test_install_makes_new_clients_use_fetch(monkeypatch):
    monkeypatch.setattr(httpx._client, "HTTPTransport", httpx._client.HTTPTransport)
    fetch_transport.install()
    client = httpx.Client(timeout=5)
    assert isinstance(client._transport, FetchTransport)
