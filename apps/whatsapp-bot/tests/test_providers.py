from types import SimpleNamespace
from typing import Any

import httpx2
import pytest
from openai import BadRequestError

from guia_bot.providers import TOOL_REMINDER, OpenAICompatible, Settings

SETTINGS = Settings(base_url="http://test", api_key="k", model="m", stt_model="s")


def bad_request(text: str) -> BadRequestError:
    response = httpx2.Response(400, request=httpx2.Request("POST", "http://test"))
    return BadRequestError(text, response=response, body=None)


def reply(content: str) -> SimpleNamespace:
    message = SimpleNamespace(model_dump=lambda **_: {"role": "assistant", "content": content})
    return SimpleNamespace(choices=[SimpleNamespace(message=message)])


class ScriptedCompletions:
    def __init__(self, *outcomes: Any) -> None:
        self.outcomes = list(outcomes)
        self.calls: list[dict[str, Any]] = []

    def create(self, **kwargs: Any) -> SimpleNamespace:
        self.calls.append(kwargs)
        outcome = self.outcomes.pop(0)
        if isinstance(outcome, Exception):
            raise outcome
        return outcome


def client_with(completions: ScriptedCompletions) -> OpenAICompatible:
    client = OpenAICompatible(SETTINGS)
    client.client = SimpleNamespace(chat=SimpleNamespace(completions=completions))  # ty: ignore[invalid-assignment]  # test double
    return client


def test_invented_tool_is_retried_with_a_reminder() -> None:
    unknown = bad_request("tool call validation failed: attempted to call tool 'json'")
    completions = ScriptedCompletions(unknown, reply("{}"))
    assert (
        client_with(completions).complete([{"role": "user", "content": "hola"}], [])["content"]
        == "{}"
    )
    assert completions.calls[1]["messages"][-1]["content"] == TOOL_REMINDER
    assert completions.calls[1]["tool_choice"] == "auto"


def test_second_invented_tool_disables_tools() -> None:
    unknown = bad_request("tool call validation failed")
    completions = ScriptedCompletions(unknown, unknown, reply("{}"))
    client_with(completions).complete([], [])
    assert completions.calls[2]["tool_choice"] == "none"


def test_other_bad_requests_are_raised() -> None:
    completions = ScriptedCompletions(bad_request("context length exceeded"))
    with pytest.raises(BadRequestError):
        client_with(completions).complete([], [])
