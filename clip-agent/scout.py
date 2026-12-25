#!/usr/bin/env python3
"""Findet heraus, welche Streamer und welche Clips gerade am besten laufen.

Aufruf:  python3 scout.py --out /pfad/scout.json
Schreibt ausserdem die Tageswerte nach state/history.jsonl, damit der naechste
Lauf Wachstum erkennt. Alle Quellen sind ohne Anmeldung oeffentlich.
"""
import argparse, json, math, re, statistics, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path

HERE = Path(__file__).parent
STATE = HERE / "state"
KICK = "https://web.kick.com/api/v1"
# Wie stark ein Signal in den Streamer-Wert eingeht. TikTok zaehlt am meisten,
# weil dort gepostet wird.
WEIGHTS = {"tiktok": 0.45, "youtube": 0.25, "clips": 0.20, "vod": 0.10}
NEUTRAL = 0.5


def get_json(url):
    from curl_cffi import requests
    r = requests.get(url, impersonate="chrome", timeout=20)
    if r.status_code != 200:
        raise RuntimeError(f"HTTP {r.status_code} bei {url}")
    return r.json()


def ytdlp(url, n):
    """Liest nur Metadaten einer Liste, laedt nichts herunter."""
    p = subprocess.run(["yt-dlp", "--flat-playlist", "--playlist-end", str(n), "-j",
                        "--socket-timeout", "15", "--retries", "1", url],
                       capture_output=True, text=True, timeout=60)
    rows = [json.loads(l) for l in p.stdout.splitlines() if l.startswith("{")]
    if not rows and p.returncode:
        raise RuntimeError((p.stderr.strip().splitlines() or ["leer"])[-1][:160])
    return rows


def parse_time(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00").replace(" ", "T"))


def aware(t):
    return t if t.tzinfo else t.replace(tzinfo=timezone.utc)


def kick_clip(c):
    return {"id": c["id"], "plattform": "kick", "streamer": c["channel"]["slug"], "titel": c["title"].strip(),
            "views": c["views_count"], "dauer": c["duration"], "erstellt": c["created_at"],
            "kategorie": (c.get("category") or {}).get("name", ""), "mature": c.get("is_mature", False),
            "url": c["playback_url"]}


def twitch_clip(c, slug):
    return {"id": f"twitch_{c['id']}", "plattform": "twitch", "streamer": slug, "titel": (c.get("title") or "").strip(),
            "views": c.get("view_count") or 0, "dauer": c.get("duration") or 0,
            "erstellt": datetime.fromtimestamp(c.get("timestamp") or 0, timezone.utc).isoformat(),
            "kategorie": "", "mature": False, "url": c["url"]}


def scan(s, now):
    """Alle Signale fuer einen Streamer. Faellt eine Quelle aus, steht der Grund in 'fehler'."""
    out = {"name": s["name"], "freigabe": s.get("freigabe", "offen"), "roh": {}, "clips": [], "vods": [],
           "tiktok_top": [], "youtube_top": [], "fehler": []}

    def attempt(label, fn):
        try:
            fn()
        except Exception as e:  # eine tote Quelle darf den Tageslauf nicht stoppen
            out["fehler"].append(f"{label}: {str(e)[:160]}")

    def kick():
        cid = get_json(f"https://kick.com/api/v2/channels/{s['kick']}")["id"]
        seen = {}
        for span in ("day", "week"):
            for c in get_json(f"{KICK}/channels/{cid}/clips?sort=views&time={span}")["data"]["clips"]:
                seen[c["id"]] = kick_clip(c)
        out["clips"] += seen.values()
        vods = get_json(f"https://kick.com/api/v2/channels/{s['kick']}/videos")
        fresh = [v for v in vods if now - aware(parse_time(v["created_at"])) < timedelta(days=7)]
        for v in fresh:
            out["vods"].append({"kanal_id": cid, "slug": s["kick"], "titel": v.get("session_title"), "views": v.get("views") or 0,
                                "start": aware(parse_time(v["start_time"])).isoformat(), "dauer": round((v.get("duration") or 0) / 1000),
                                "kategorien": [c["name"] for c in v.get("categories") or []],
                                "url": f"https://kick.com/{s['kick']}/videos/{(v.get('video') or {}).get('uuid')}"})
        out["roh"]["vod"] = max([v["views"] for v in out["vods"]], default=0)

    def twitch():
        rows = {}
        for span in ("24hr", "7d"):
            for c in ytdlp(f"https://www.twitch.tv/{s['twitch']}/clips?filter=clips&range={span}", 20):
                rows[c["id"]] = twitch_clip(c, s["twitch"])
        out["clips"] += rows.values()

    def tiktok():
        rows = [r for r in ytdlp(f"https://www.tiktok.com/@{s['tiktok']}", 12) if r.get("view_count")]
        recent = [r for r in rows if r.get("timestamp") and now.timestamp() - r["timestamp"] < 14 * 86400]
        if recent:
            out["roh"]["tiktok"] = round(statistics.median([r["view_count"] for r in recent]))
        out["tiktok_top"] = [{"text": (r.get("title") or "")[:140], "views": r["view_count"], "url": r["url"]}
                             for r in sorted(recent, key=lambda r: -r["view_count"])[:4]]

    def youtube():
        # sp=EgIIAw%3D%3D begrenzt die Suche auf diese Woche.
        q = s.get("youtube_suche", s["suche"] + " clip").replace(" ", "+")
        rows = ytdlp(f"https://www.youtube.com/results?search_query={q}&sp=EgIIAw%3D%3D", 25)
        words = s["suche"].lower().split()
        rows = [r for r in rows if r.get("view_count") and any(w in (r.get("title") or "").lower() for w in words)]
        out["roh"]["youtube"] = sum(r["view_count"] for r in rows)
        out["youtube_top"] = [{"text": r["title"][:140], "views": r["view_count"], "url": r["url"]}
                              for r in sorted(rows, key=lambda r: -r["view_count"])[:4]]

    for label, fn in (("kick", kick), ("twitch", twitch), ("tiktok", tiktok), ("suche", youtube)):
        if s.get(label):
            attempt(label, fn)
    out["roh"]["clips"] = sum(c["views"] for c in out["clips"])
    return out


def score_streamers(rows, history):
    """0 bis 100. Jedes Signal wird logarithmisch am Tagesbesten gemessen. Fehlt eine Quelle
    (privates Profil, keine Videos in 14 Tagen), zaehlt sie neutral mit NEUTRAL: weder
    Strafe noch Vorteil."""
    top = {k: max([r["roh"].get(k) or 0 for r in rows], default=0) for k in WEIGHTS}
    for r in rows:
        r["wert"] = round(100 * sum(w * (math.log1p(r["roh"][k]) / math.log1p(top[k]) if r["roh"].get(k) else NEUTRAL)
                                    for k, w in WEIGHTS.items()), 1)
        old = history.get(r["name"])
        r["trend"] = round(r["wert"] - old, 1) if old is not None else None
    return sorted(rows, key=lambda r: -r["wert"])


def speed(c, now):
    """Aufrufe pro Tag; die ersten zwei Stunden werden geglaettet."""
    age = max(2.0, (now - aware(parse_time(c["erstellt"]))).total_seconds() / 3600)
    return c["views"] / age * 24


def score_clip(c, median, platform_best, streamer_score, now):
    """0 bis 100: Tempo im Vergleich zur eigenen Plattform (Kick zaehlt viel kleinere Zahlen
    als Twitch), Ausreisser gegenueber dem eigenen Kanal, Laenge und Streamer-Wert."""
    tempo = math.log1p(speed(c, now)) / math.log1p(max(1, platform_best))
    outlier = min(1.0, math.log2(1 + c["views"] / max(1, median)) / 5)
    length = 1.0 if c["dauer"] >= 55 else 0.9 if c["dauer"] >= 28 else 0.7
    return round(100 * (0.35 * tempo + 0.30 * outlier + 0.35 * streamer_score / 100) * length, 1)


def latin(text):
    letters = [ch for ch in text if ch.isalpha()]
    return not letters or sum(ord(ch) < 0x250 for ch in letters) / len(letters) > 0.8


def discover(known, blocked):
    """Kanaele ausserhalb der Liste, die gerade auffallen."""
    found = {}
    for span in ("day", "week"):
        for c in get_json(f"{KICK}/clips?sort=views&time={span}")["data"]["clips"]:
            k = kick_clip(c)
            if k["streamer"] not in known and latin(k["titel"]) and k["kategorie"] not in blocked:
                found.setdefault(k["streamer"], {"slug": k["streamer"], "clips": []})["clips"].append(k)
    for l in get_json(f"{KICK}/livestreams?limit=40&sort=viewer_count_desc&language=en")["data"]["livestreams"]:
        slug, cat = l["channel"]["slug"], (l.get("category") or {}).get("name", "")
        if slug not in known and cat in ("IRL", "Just Chatting"):
            found.setdefault(slug, {"slug": slug, "clips": []})["live_zuschauer"] = l["viewer_count"]
    return sorted(found.values(), key=lambda f: -(f.get("live_zuschauer", 0) + sum(c["views"] for c in f["clips"])))[:12]


def load_history(path, today):
    """Juengster Wert je Streamer vor heute."""
    last = {}
    if path.exists():
        for line in path.read_text().splitlines():
            row = json.loads(line)
            if row["datum"] < today:
                last.update(row["werte"])
    return last


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--top", type=int, default=25)
    a = ap.parse_args()
    cfg = json.loads((HERE / "config.json").read_text())
    now = datetime.now(timezone.utc)
    today = now.date().isoformat()
    hist = STATE / "history.jsonl"

    with ThreadPoolExecutor(6) as pool:
        rows = list(pool.map(lambda s: scan(s, now), cfg["streamer"]))
    rows = score_streamers(rows, load_history(hist, today))

    posts = STATE / "posts.json"
    used = {p["quelle_id"] for p in json.loads(posts.read_text())} if posts.exists() else set()
    best = {}
    for c in (c for r in rows for c in r["clips"]):
        best[c["plattform"]] = max(best.get(c["plattform"], 0), speed(c, now))
    clips, dropped = [], 0
    for r in rows:
        median = statistics.median([c["views"] for c in r["clips"]]) if r["clips"] else 0
        for c in r["clips"]:
            if c["id"] in used or c["kategorie"] in cfg["gesperrte_kategorien"] or c["mature"]:
                dropped += 1
                continue
            clips.append({**c, "name": r["name"], "freigabe": r["freigabe"], "wert": score_clip(c, median, best[c["plattform"]], r["wert"], now)})
    clips.sort(key=lambda c: -c["wert"])
    per = {}  # hoechstens fuenf Kandidaten je Streamer, sonst fuellt einer die ganze Liste
    clips = [c for c in clips if per.setdefault(c["name"], []).append(1) or len(per[c["name"]]) <= 5]

    try:
        fresh = discover({s.get("kick") for s in cfg["streamer"]}, cfg["gesperrte_kategorien"])
    except Exception as e:
        fresh = [{"fehler": str(e)[:160]}]

    Path(a.out).write_text(json.dumps({"stand": now.isoformat(), "streamer": [{k: v for k, v in r.items() if k != "clips"} for r in rows],
                                       "clips": clips[:a.top], "entdeckungen": fresh}, ensure_ascii=False, indent=1))
    # Ein zweiter Lauf am selben Tag ersetzt die Zeile, statt den Trend zu verfaelschen.
    lines = [l for l in hist.read_text().splitlines() if json.loads(l)["datum"] != today] if hist.exists() else []
    lines.append(json.dumps({"datum": today, "werte": {r["name"]: r["wert"] for r in rows}}, ensure_ascii=False))
    hist.write_text("\n".join(lines) + "\n")

    print(f"{'STREAMER':<15}{'WERT':>6}{'TREND':>7}{'TikTok-Median':>15}{'YouTube Woche':>15}{'Clip-Views':>12}")
    for r in rows:
        raw = r["roh"]
        print(f"{r['name']:<15}{r['wert']:>6}{'neu' if r['trend'] is None else r['trend']:>7}"
              f"{raw.get('tiktok', '-'):>15}{raw.get('youtube', '-'):>15}{raw.get('clips', 0):>12}"
              + (f"  ! {'; '.join(r['fehler'])}" if r["fehler"] else ""))
    print(f"\nTOP-CLIPS ({dropped} aussortiert: Kategorie, 18+ oder schon benutzt)")
    for c in clips[:20]:
        print(f"{c['wert']:>6} {c['name']:<14}{c['views']:>7} Views {c['dauer']:>4.0f}s {c['erstellt'][:16]} {c['titel'][:55]}  [{c['id']}]")
    print("\nNEU AUFGEFALLEN: " + ", ".join(f"{f.get('slug', f.get('fehler'))}({f.get('live_zuschauer', 0)} live)" for f in fresh))


if __name__ == "__main__":
    sys.exit(main())
