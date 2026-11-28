"""Try the bot from the terminal, without WhatsApp.

uv run --env-file .env guia-bot "¿Dónde me puedo duchar hoy en Ciutat Vella?"
uv run --env-file .env guia-bot --audio nota.ogg
"""

import argparse
import os
from pathlib import Path

from guia_bot import agent
from guia_bot.backend import CatalogSource
from guia_bot.catalog import Catalog
from guia_bot.providers import OpenAICompatible, Settings


def main() -> None:
    parser = argparse.ArgumentParser(description="Ask the street-guide bot one question")
    parser.add_argument("question", nargs="?", default="")
    parser.add_argument("--audio", type=Path, help="Voice note to transcribe first")
    parser.add_argument("--data", type=Path, default=Path("data/guia.json"))
    args = parser.parse_args()
    client = OpenAICompatible(Settings.from_env())
    question = args.question
    if args.audio:
        question = client.transcribe(args.audio.read_bytes(), args.audio.name)
        print(f"🎙️ «{question}»\n")
    if not question:
        parser.error("Give a question or --audio")
    source = CatalogSource(Catalog.load(args.data), os.environ.get("GUIA_API_URL"))
    turn = agent.answer(question, source.get(), client)
    print(turn.reply)
    print(f"\n[idioma={turn.language} tipo={turn.kind} búsquedas={turn.searches}]")
