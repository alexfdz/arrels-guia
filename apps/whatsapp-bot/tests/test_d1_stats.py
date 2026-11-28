import json
from pathlib import Path
from typing import Any

from guia_bot import d1_stats
from guia_bot.agent import Turn


class FakeStatement:
    def __init__(self, db: "FakeD1", sql: str) -> None:
        self.db, self.sql = db, sql

    def bind(self, *values: Any) -> "FakeStatement":
        self.db.calls.append((self.sql, values))
        return self

    def run(self) -> str:
        if self.db.fail:
            raise RuntimeError("D1 is down")
        return "pending"


class FakeD1:
    def __init__(self, fail: bool = False) -> None:
        self.calls: list[tuple[str, tuple]] = []
        self.fail = fail

    def prepare(self, sql: str) -> FakeStatement:
        return FakeStatement(self, sql)


def turn() -> Turn:
    return Turn("reply", "es", "respuesta", [{"categoria": "higiene", "nombre": "x"}], 2)


def test_record_inserts_only_the_anonymous_fields() -> None:
    db, waited = FakeD1(), []
    d1_stats.record(db, Path("ignored"), turn(), "texto", wait=waited.append)
    ((sql, values),) = db.calls
    assert sql == d1_stats.INSERT
    assert values[1:4] == ("texto", "es", "respuesta")
    assert json.loads(values[4]) == [{"categoria": "higiene", "por_nombre": True}]
    assert values[5] == 2
    assert waited == ["pending"]


def test_record_never_binds_none() -> None:
    db = FakeD1()
    blank = Turn("r", None, None)  # ty: ignore[invalid-argument-type]  # the model may omit them
    d1_stats.record(db, Path("ignored"), blank, "web-texto", wait=lambda _: None)
    assert None not in db.calls[0][1]


def test_a_d1_failure_does_not_break_the_reply(caplog) -> None:
    d1_stats.record(FakeD1(fail=True), Path("ignored"), turn(), "texto", wait=lambda _: None)
    assert "Could not save" in caplog.text
