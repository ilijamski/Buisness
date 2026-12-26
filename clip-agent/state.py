#!/usr/bin/env python3
"""Gedaechtnis des Agenten: was wurde gepostet, wie lief es, wie weit ist das Ziel.

  python3 state.py add  '{"quelle_id": "...", "streamer": "N3on", "hook": "...", "caption": "...", "layout": "blur", "thema": "irl", "quelle": "vod", "buffer_id": "...", "geplant": "2026-12-26T19:00:00+01:00"}'
  python3 state.py zahlen '{"buffer_id": "...", "aufrufe": 1200, "likes": 80, "kommentare": 4, "geteilt": 9, "sekunden_im_schnitt": 21}'
  python3 state.py bericht [--follower 120]
"""
import json, statistics, sys
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

HERE = Path(__file__).parent
POSTS = HERE / "state/posts.json"
NEED = ("quelle_id", "streamer", "hook", "caption", "geplant")


def load():
    return json.loads(POSTS.read_text()) if POSTS.exists() else []


def save(posts):
    POSTS.write_text(json.dumps(posts, ensure_ascii=False, indent=1) + "\n")


def add(posts, p):
    missing = [k for k in NEED if not p.get(k)]
    if missing:
        raise SystemExit(f"Es fehlt: {', '.join(missing)}")
    if any(x["quelle_id"] == p["quelle_id"] for x in posts):
        raise SystemExit(f"{p['quelle_id']} wurde schon benutzt. Nicht noch einmal posten.")
    return posts + [{**p, "zahlen": {}}]


def numbers(posts, z):
    hit = [p for p in posts if p.get("buffer_id") and p["buffer_id"] == z.get("buffer_id")]
    if not hit:
        raise SystemExit(f"Kein Beitrag mit buffer_id {z.get('buffer_id')}")
    hit[0]["zahlen"] = {k: v for k, v in z.items() if k != "buffer_id"} | {"stand": datetime.now(timezone.utc).isoformat(timespec="minutes")}
    return posts


def report(posts, now, goal, followers=None):
    due = lambda p: datetime.fromisoformat(p["geplant"])
    live = [p for p in posts if p["zahlen"].get("aufrufe") is not None and now - due(p) >= timedelta(hours=24)]
    month = sum(p["zahlen"]["aufrufe"] for p in live if now - due(p) <= timedelta(days=30))
    out = [f"Aufrufe der letzten 30 Tage: {month} von {goal['aufrufe_30_tage']} ({100 * month / goal['aufrufe_30_tage']:.1f} %)"]
    if followers is not None:
        out.append(f"Follower: {followers} von {goal['follower']}")
    if not live:
        return "\n".join(out + ["Noch keine auswertbaren Beitraege (mindestens 24 Stunden alt)."])
    for p in live:
        p.setdefault("uhrzeit", p["geplant"][11:16])
        p.setdefault("laenge", "kurz" if p.get("dauer", 61) < 60 else "lang")
    for field in ("streamer", "thema", "uhrzeit", "quelle", "layout", "laenge"):
        groups = defaultdict(list)
        for p in live:
            groups[p.get(field) or "?"].append(p["zahlen"]["aufrufe"])
        out.append(f"\nNach {field} (Median Aufrufe, Anzahl):")
        out += [f"  {k}: {statistics.median(v):.0f} ({len(v)})" + ("  nur ein Hinweis" if len(v) < 5 else "")
                for k, v in sorted(groups.items(), key=lambda g: -statistics.median(g[1]))]
    ranked = sorted(live, key=lambda p: -p["zahlen"]["aufrufe"])
    out.append("\nBeste Hooks:")
    out += [f"  {p['zahlen']['aufrufe']:>8}  {p['hook']}  ({p['streamer']})" for p in ranked[:5]]
    return "\n".join(out)


def main():
    cmd, args = sys.argv[1], sys.argv[2:]
    if cmd == "add":
        save(add(load(), json.loads(args[0])))
    elif cmd == "zahlen":
        save(numbers(load(), json.loads(args[0])))
    elif cmd == "bericht":
        goal = json.loads((HERE / "config.json").read_text())["ziel"]
        print(report(load(), datetime.now(timezone.utc), goal, int(args[1]) if args[:1] == ["--follower"] else None))
    else:
        raise SystemExit(__doc__)


if __name__ == "__main__":
    main()
