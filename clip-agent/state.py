#!/usr/bin/env python3
"""Gedaechtnis des Agenten: was wurde gepostet, wie lief es, wie weit ist das Ziel.

  python3 state.py add  '{"quelle_id": "...", "streamer": "N3on", "hook": "...", "caption": "...", "layout": "blur", "thema": "irl", "quelle": "vod", "buffer_id": "...", "geplant": "2026-12-26T19:00:00+01:00"}'
  python3 state.py zahlen '{"buffer_id": "...", "aufrufe": 1200, "likes": 80, "kommentare": 4, "geteilt": 9, "sekunden_im_schnitt": 21}'
  python3 state.py abgleich              liest Aufrufe, Likes usw. aus dem oeffentlichen TikTok-Profil und meldet, was dort fehlt
  python3 state.py gewichte              was laeuft ueber, was unter dem Schnitt: Streamer, Thema, Laenge (nutzt auch moments.py)
  python3 state.py bericht [--follower 120]
"""
import json, math, re, statistics, subprocess, sys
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


def plain(text):
    return re.sub(r"[^a-z0-9]", "", text.lower())


def match(posts, videos, now):
    """Ordnet TikTok-Videos ueber den Anfang der Caption zu. Gibt zurueck, welche gesendeten Beitraege im Profil fehlen."""
    missing = []
    for p in posts:
        if datetime.fromisoformat(p["geplant"]) > now - timedelta(hours=1):
            continue
        key = plain(p["caption"])[:35]
        v = next((v for v in videos if key and plain(v.get("title") or "").startswith(key)), None)
        if not v:
            missing.append(p)
            continue
        p["zahlen"] |= {"aufrufe": v.get("view_count") or 0, "likes": v.get("like_count") or 0, "kommentare": v.get("comment_count") or 0,
                        "geteilt": v.get("repost_count") or 0, "gespeichert": v.get("save_count") or 0, "stand": now.isoformat(timespec="minutes")}
    return missing


def success(p):
    """Aufrufe zaehlen, Reaktionen zaehlen mehr, weil TikTok danach weiterverteilt."""
    z = p["zahlen"]
    return 1 + z["aufrufe"] + 10 * (z.get("likes") or 0) + 30 * sum(z.get(k) or 0 for k in ("kommentare", "geteilt", "gespeichert"))


def weights(posts, now, days=21):
    """1.0 ist der Schnitt des Kanals. Wenige Beitraege ziehen das Gewicht zur 1, damit ein einzelner Treffer oder Fehlschlag
    nicht alles umwirft. Begrenzt auf 0.6 bis 1.8, damit nichts ganz verschwindet oder alles verdraengt."""
    live = [p for p in posts if p["zahlen"].get("aufrufe") is not None
            and timedelta(hours=24) <= now - datetime.fromisoformat(p["geplant"]) <= timedelta(days=days)]
    if not live:
        return {}
    middle, out = statistics.median(success(p) for p in live), {}
    for field in ("streamer", "thema", "laenge"):
        groups = defaultdict(list)
        for p in live:
            name = ("kurz" if (p.get("dauer") or 61) < 60 else "lang") if field == "laenge" else p.get(field)
            if name:
                groups[name].append(math.log(success(p) / middle))
        out[field] = {k: {"gewicht": round(min(1.8, max(0.6, math.exp(sum(v) / (len(v) + 3)))), 2), "anzahl": len(v)} for k, v in groups.items()}
    return out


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
    elif cmd == "abgleich":
        name = json.loads((HERE / "config.json").read_text())["tiktok"]["name"]
        got = subprocess.run(["yt-dlp", "--flat-playlist", "-J", f"https://www.tiktok.com/@{name}"], capture_output=True, text=True, timeout=55)
        if got.returncode:
            raise SystemExit("TikTok-Profil nicht lesbar: " + got.stderr.strip()[-160:])
        posts, now = load(), datetime.now(timezone.utc)
        missing = match(posts, json.loads(got.stdout)["entries"], now)
        save(posts)
        print(f"{sum(bool(p['zahlen']) for p in posts)} Beitraege mit Zahlen")
        for p in missing:
            print(f"FEHLT im Profil: {p['geplant'][:16]} {p['streamer']}: {p['hook']}")
    elif cmd == "gewichte":
        for field, rows in weights(load(), datetime.now(timezone.utc)).items() or [("Noch keine Zahlen ueber 24 Stunden", {})]:
            print(field)
            for k, v in sorted(rows.items(), key=lambda r: -r[1]["gewicht"]):
                print(f"  {v['gewicht']:.2f}  {k} ({v['anzahl']})")
    elif cmd == "bericht":
        goal = json.loads((HERE / "config.json").read_text())["ziel"]
        print(report(load(), datetime.now(timezone.utc), goal, int(args[1]) if args[:1] == ["--follower"] else None))
    else:
        raise SystemExit(__doc__)


if __name__ == "__main__":
    main()
