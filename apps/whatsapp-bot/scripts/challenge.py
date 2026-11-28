"""Run a set of hard questions through the real bot and check what can be checked automatically.

Usage: uv run --env-file .env python scripts/challenge.py scripts/challenge_questions.json OUT.jsonl

Each question may declare the expected language, kind, filters the model should use, text the
reply must or must not contain. Results go to OUT.jsonl (one line per question) for a human or
another model to review. Requests are paced to stay under the free tier's tokens-per-minute.
"""

import json
import os
import re
import sys
import time
from pathlib import Path

from openai import RateLimitError

from guia_bot import agent
from guia_bot.backend import CatalogSource
from guia_bot.catalog import Catalog
from guia_bot.providers import OpenAICompatible, Settings

PAUSE_SECONDS = 25
CARD_NAME = re.compile(r"^(?:✅ )?\*\d+\. (.+)\*$", re.MULTILINE)


def filters_used(searches: list[dict], expected: dict) -> bool:
    return any(all(search.get(k) == v for k, v in expected.items()) for search in searches)


def checks(case: dict, turn: agent.Turn) -> dict[str, bool]:
    reply = turn.reply
    names = CARD_NAME.findall(reply)
    result = {"no_duplicate_cards": len(names) == len(set(names))}
    if "lang" in case:
        result["language"] = turn.language == case["lang"]
    if "kind" in case:
        result["kind"] = turn.kind == case["kind"]
    if "filters" in case:
        result["filters"] = filters_used(turn.searches, case["filters"])
    for text in case.get("mention", []):
        result[f"mentions {text}"] = text in reply
    if "mention_any" in case:
        result["mentions one of " + "/".join(case["mention_any"])] = any(
            text in reply for text in case["mention_any"]
        )
    for text in case.get("not_mention", []):
        result[f"does not repeat {text}"] = text.casefold() not in reply.casefold()
    return result


def ask(question: str, source: CatalogSource, client: OpenAICompatible) -> agent.Turn:
    try:
        return agent.answer(question, source.get(), client)
    except RateLimitError as error:
        if "per day" in str(error):
            raise
        time.sleep(60)
        return agent.answer(question, source.get(), client)


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit("Usage: challenge.py QUESTIONS.json OUT.jsonl")
    cases = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    out = Path(sys.argv[2])
    snapshot = Catalog.load(Path("data/guia.json"))
    source = CatalogSource(snapshot, os.environ.get("GUIA_API_URL"))
    client = OpenAICompatible(Settings.from_env())
    failures = 0
    with out.open("w", encoding="utf-8") as log:
        for number, case in enumerate(cases, start=1):
            turn = ask(case["q"], source, client)
            result = checks(case, turn)
            failed = [name for name, ok in result.items() if not ok]
            failures += bool(failed)
            row = {
                "n": number,
                "question": case["q"],
                "language": turn.language,
                "kind": turn.kind,
                "searches": turn.searches,
                "failed_checks": failed,
                "reply": turn.reply,
            }
            log.write(json.dumps(row, ensure_ascii=False) + "\n")
            log.flush()
            print(f"{number:2} {'FAIL ' + ', '.join(failed) if failed else 'ok'}", flush=True)
            if number < len(cases):
                time.sleep(PAUSE_SECONDS)
    print(f"{failures} of {len(cases)} questions failed an automatic check")


if __name__ == "__main__":
    main()
