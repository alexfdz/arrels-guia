"""Arithmetic behind proyeccion-costes.html (all inputs in one place)."""

FX = round(1 / 1.0957, 4)  # EUR per USD, ECB reference rate 2026-11-27
VOLUMES = [1_000, 2_000, 8_000, 60_000]
WA_RATE, WA_FREE = 0.0166, 1_000
IN_TOK, OUT_TOK = 2_400, 740
LLM_IN, LLM_OUT = 0.15, 0.60  # USD per 1M tokens, Groq gpt-oss-120b
STT_HOUR, VOICE_SHARE, VOICE_SECONDS = 0.04, 0.20, 20
SERVER, BACKUP_SHARE, SIM_MIN, SIM_REC = 5.49, 0.20, 1.00, 3.00


def es(value: float, digits: int = 2) -> str:
    text = f"{value:,.{digits}f}"
    return text.replace(",", "X").replace(".", ",").replace("X", ".")


def averages() -> None:
    s_in, s_out = (2081 + 2807) / 2, (275 + 1268) / 2
    mix_in, mix_out = 0.9 * s_in + 0.1 * 1040, 0.9 * s_out + 0.1 * 140
    retry_in, retry_out = 0.075 * s_in / 2, 0.075 * s_out / 2
    print("search mid", s_in, s_out, "mix", mix_in, mix_out, "retry", retry_in, retry_out)
    print("avg", mix_in + retry_in, mix_out + retry_out, "calls", 0.9 * 2 + 0.1 + 0.075)
    low = (0.9 * 2081 + 104 + 0.05 * 1040, 0.9 * 275 + 14 + 0.05 * 140)
    high = (0.9 * 2807 + 104 + 0.10 * 2807 / 2, 0.9 * 1268 + 14 + 0.10 * 1268 / 2)
    for name, (i, o) in {"low": low, "high": high, "avg": (IN_TOK, OUT_TOK)}.items():
        usd = (i * LLM_IN + o * LLM_OUT) / 1e6
        print(name, round(i), round(o), round(i + o), "usd/1000q", round(usd * 1000, 3),
              "free q/day", round(200_000 / (i + o), 1), "q/min", round(8000 / (i + o), 2))


def main() -> None:
    averages()
    llm_q = (IN_TOK * LLM_IN + OUT_TOK * LLM_OUT) / 1e6
    print("FX", FX, "llm usd/q", llm_q, "eur/q", llm_q * FX, "wa/llm", WA_RATE / (llm_q * FX))
    fixed_rec = SERVER * (1 + BACKUP_SHARE) + SIM_REC
    print("fixed rec", es(fixed_rec), "backup", es(SERVER * BACKUP_SHARE))
    for n in VOLUMES:
        wa = max(0, n - WA_FREE) * WA_RATE
        llm_usd = n * llm_q
        hours = n * VOICE_SHARE * VOICE_SECONDS / 3600
        stt_usd = hours * STT_HOUR
        stt15 = n * VOICE_SHARE * 15 / 3600 * STT_HOUR
        llm, stt = llm_usd * FX, stt_usd * FX
        free_ai = n <= 1000
        minimo = SIM_MIN + (0 if free_ai else llm + stt)
        rec = fixed_rec + llm + stt
        ong = SIM_REC + llm + stt
        print(f"\n== {n} q/month  ({n / 30:.0f}/day, webhook req {4 * n}, {4 * n / 30:.0f}/day)")
        print(" WA", es(wa), "| LLM $", es(llm_usd), "EUR", es(llm), "| STT h", es(hours),
              "$", es(stt_usd, 3), "EUR", es(stt), "(15s $", es(stt15, 3), ")")
        print(" minimo: exento", es(minimo), "sin", es(minimo + wa))
        print(" recom.: exento", es(rec), "sin", es(rec + wa), "| WA share", es(100 * wa / (rec + wa), 1))
        print("   anual: exento", es(rec * 12), "sin", es((rec + wa) * 12))
        print(" ong:", es(ong), "anual", es(ong * 12), "| minimo anual", es(minimo * 12), es((minimo + wa) * 12))
        paid = max(0, n - WA_FREE)
        for label, rate in {"MA": 0.0190, "RO": 0.0239, "AF": 0.0033, "LATAM": 0.0094}.items():
            mix = 0.7 * WA_RATE + 0.3 * rate
            print(f"   30% {label}: rate {mix:.5f} ({100 * (mix / WA_RATE - 1):+.1f}%) -> {es(paid * mix)}")
        web = max(0, 0.7 * n - WA_FREE) * WA_RATE
        print("   30% web chat: WA", es(web), "ahorro", es(wa - web))
        print("   two bubbles per reply: WA", es(max(0, 2 * n - WA_FREE) * WA_RATE))
        for model, (pi, po) in {"oss20b": (0.075, 0.30), "haiku55 same tok": (0.10, 0.50),
                                "gpt5nano": (0.05, 0.40)}.items():
            print(f"   {model}: $ {es(n * (IN_TOK * pi + OUT_TOK * po) / 1e6)}")
        haiku = n * ((IN_TOK * 1.3 + 2 * 286) * 0.10 + OUT_TOK * 1.3 * 0.50) / 1e6
        cache = n * 2000 * 0.075 / 1e6
        print("   haiku +30% tok +286x2: $", es(haiku), "| groq cache max saving $", es(cache))
    print("\nworkers paid EUR", es(5 * FX), "supabase pro EUR", es(25 * FX),
          "cloud run free q/month at 10 vCPU-s:", 180_000 / 10)
    print("whisper free: notes/day at 20s", 28_800 / 20, "per hour", 7_200 / 20,
          "voice notes/day at 60k:", 60_000 * 0.2 / 30)


main()
