#!/usr/bin/env python3
"""Findet die staerksten Stellen eines Kick-Streams anhand des Chats.

Wenn der Chat ploetzlich ausrastet, ist gerade etwas passiert. Das findet auch
Stellen, die noch niemand geclippt hat.

Aufruf:  python3 moments.py --kanal-id 1227772 --start 2026-12-23T14:33:18Z --dauer 9704 --out m.json
(Werte stehen je VOD in scout.json unter "vods".)
"""
import argparse, json, re, statistics
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
from pathlib import Path

HYPE = re.compile(r"\b(l+m+f*a+o+|lol+|o+m+g+|wtf|no+ way|na+h+|clip|holy|crazy|bro+|yo+|what+|w+|l+)\b|kekw|omegalul|sadge|pog|emojidead|💀|😭|😂|🔥|\?{2,}", re.I)
CAP = 25  # die Schnittstelle liefert hoechstens 25 Nachrichten je Abfrage


def sample(channel, start, offset):
    from curl_cffi import requests
    t = (start + timedelta(seconds=offset)).strftime("%Y-%m-%dT%H:%M:%S.000Z")
    for _ in range(3):
        try:
            r = requests.get(f"https://web.kick.com/api/v1/chat/{channel}/history?start_time={t}", impersonate="chrome", timeout=15)
            if r.status_code == 200:
                return offset, r.json()["data"]["messages"] or []
        except Exception:
            pass
    return offset, None


def rate(msgs):
    """Nachrichten pro Sekunde. Bei vollen Antworten zaehlt die wirklich abgedeckte Zeitspanne."""
    if not msgs:
        return 0.0
    if len(msgs) < CAP:
        return len(msgs) / 5
    ts = [datetime.fromisoformat(m["created_at"].replace("Z", "+00:00")) for m in msgs]
    return len(msgs) / max(1.0, (max(ts) - min(ts)).total_seconds())


def find_peaks(points, count, gap=75, window=300):
    """points: [(sekunde, rate, hype_anteil)]. Vergleicht jede Stelle mit dem Umfeld,
    damit ein allgemein lauter Abschnitt nicht alle Plaetze belegt."""
    scored = []
    for t, r, h in points:
        near = [x for s, x, _ in points if abs(s - t) <= window]
        base = statistics.median(near) if near else 0
        scored.append((round((r + 0.2) / (base + 0.2) * (1 + h), 2), t, r, h))
    picked = []
    for item in sorted(scored, reverse=True):
        if all(abs(item[1] - p[1]) >= gap for p in picked):
            picked.append(item)
        if len(picked) == count:
            break
    return picked


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--kanal-id", required=True)
    ap.add_argument("--start", required=True)
    ap.add_argument("--dauer", type=int, required=True)
    ap.add_argument("--anzahl", type=int, default=12)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    start = datetime.fromisoformat(a.start.replace("Z", "+00:00"))
    step = 10 if a.dauer <= 7200 else 15 if a.dauer <= 14400 else max(20, a.dauer // 900)
    with ThreadPoolExecutor(6) as pool:
        got = list(pool.map(lambda o: sample(a.kanal_id, start, o), range(0, a.dauer, step)))
    ok = {o: m for o, m in got if m is not None}
    if len(ok) < 0.8 * len(got):
        raise SystemExit(f"Nur {len(ok)} von {len(got)} Chat-Abfragen haben geklappt, Ergebnis waere unzuverlaessig.")
    points = [(o, rate(m), sum(bool(HYPE.search(x["content"])) for x in m) / max(1, len(m))) for o, m in sorted(ok.items())]
    out = []
    for score, t, r, h in find_peaks(points, a.anzahl):
        words = Counter(re.sub(r"\[emote:\d+:(\w+)\]", r"\1", x["content"])[:60] for x in ok[t])
        out.append({"wert": score, "sekunde": t, "zeit": str(timedelta(seconds=t)), "fenster": [max(0, t - 60), t + 25],
                    "chat_pro_sekunde": round(r, 1), "hype": round(h, 2), "chat": [w for w, _ in words.most_common(8)]})
    Path(a.out).write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(f"{len(ok)} Messpunkte alle {step} s, Median {statistics.median(p[1] for p in points):.1f} Nachrichten/s")
    for m in out:
        print(f"{m['wert']:>5}  {m['zeit']}  {m['chat_pro_sekunde']}/s hype {m['hype']}  {' | '.join(m['chat'][:6])[:150]}")


if __name__ == "__main__":
    main()
