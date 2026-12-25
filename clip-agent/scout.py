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


def gql(query):
    """Twitchs oeffentliche Webschnittstelle, mit der Kennung der Webseite, ohne Anmeldung."""
    from curl_cffi import requests
    r = requests.post("https://gql.twitch.tv/gql", json={"query": query}, impersonate="chrome", timeout=20,
                      headers={"Client-ID": "kimne78kx3ncx6brgo4mv6wki5h1ko"})
    if r.status_code != 200 or not r.json().get("data"):
        raise RuntimeError(f"Twitch HTTP {r.status_code}: {r.text[:120]}")
    return r.json()["data"]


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
    """vod_sekunde sagt, wo der Moment im VOD liegt: so laesst er sich laenger als 60 s schneiden."""
    return {"id": f"twitch_{c['slug']}", "plattform": "twitch", "streamer": slug, "titel": (c["title"] or "").strip(),
            "views": c["viewCount"], "dauer": c["durationSeconds"], "erstellt": c["createdAt"],
            "kategorie": (c.get("game") or {}).get("name") or "", "mature": False,
            "vod_id": (c.get("video") or {}).get("id"), "vod_sekunde": c.get("videoOffsetSeconds"),
            "url": f"https://www.twitch.tv/{slug}/clip/{c['slug']}"}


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
            out["vods"].append({"plattform": "kick", "id": (v.get("video") or {}).get("uuid"), "live": bool(v.get("is_live")), "kanal_id": cid, "slug": s["kick"], "titel": v.get("session_title"), "views": v.get("views") or 0,
                                "start": aware(parse_time(v["start_time"])).isoformat(), "dauer": round((v.get("duration") or 0) / 1000),
                                "kategorien": [c["name"] for c in v.get("categories") or []],
                                "url": f"https://kick.com/{s['kick']}/videos/{(v.get('video') or {}).get('uuid')}"})
        out["roh"]["vod"] = max([v["views"] for v in out["vods"] if v["plattform"] == "kick"], default=0)

    def twitch():
        clip = "edges{node{slug title viewCount durationSeconds videoOffsetSeconds createdAt game{name} video{id}}}"
        u = gql('{user(login:"%s"){stream{viewersCount} videos(first:3,type:ARCHIVE,sort:TIME){edges{node{id title lengthSeconds createdAt viewCount game{name}}}}'
                'tag:clips(first:30,criteria:{period:LAST_DAY,sort:VIEWS_DESC}){%s} woche:clips(first:30,criteria:{period:LAST_WEEK,sort:VIEWS_DESC}){%s}}}' % (s["twitch"], clip, clip))["user"]
        if not u:
            raise RuntimeError("Kanal nicht gefunden")
        rows = {e["node"]["slug"]: twitch_clip(e["node"], s["twitch"]) for k in ("tag", "woche") for e in u[k]["edges"]}
        out["clips"] += rows.values()
        for n, v in enumerate(e["node"] for e in u["videos"]["edges"]):
            if now - parse_time(v["createdAt"]) < timedelta(days=7):
                out["vods"].append({"plattform": "twitch", "id": v["id"], "titel": v["title"], "views": v["viewCount"] or 0, "start": v["createdAt"],
                                    "dauer": v["lengthSeconds"], "kategorien": [(v.get("game") or {}).get("name") or ""], "live": bool(u["stream"]) and n == 0,
                                    "url": f"https://www.twitch.tv/videos/{v['id']}"})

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
    talk = ("IRL", "Just Chatting")
    for l in get_json(f"{KICK}/livestreams?limit=40&sort=viewer_count_desc&language=en")["data"]["livestreams"]:
        slug, cat = l["channel"]["slug"], (l.get("category") or {}).get("name", "")
        if slug not in known and cat in talk:
            found.setdefault(slug, {"slug": slug, "clips": []})["live_zuschauer"] = l["viewer_count"]
    for e in gql("{streams(first:30,options:{languages:[EN],sort:VIEWER_COUNT}){edges{node{viewersCount broadcaster{login} game{name}}}}}")["streams"]["edges"]:
        n = e["node"]
        if n["broadcaster"]["login"] not in known and (n["game"] or {}).get("name") in talk:
            found.setdefault(n["broadcaster"]["login"], {"slug": n["broadcaster"]["login"], "clips": []}).update(plattform="twitch", live_zuschauer=n["viewersCount"])
    return sorted(found.values(), key=lambda f: -(f.get("live_zuschauer", 0) + sum(c["views"] for c in f["clips"])))[:12]


def trends(cfg):
    """Was gerade geclippt wird und zieht: Clip-Videos dieser Woche auf YouTube. TikToks eigene Suche ist
    ohne Anmeldung nicht lesbar, dort dienen die Profile der Streamer (tiktok_top) als Signal."""
    seen = {}
    with ThreadPoolExecutor(4) as pool:
        for rows in pool.map(lambda q: ytdlp(f"https://www.youtube.com/results?search_query={q.replace(' ', '+')}&sp=EgIIAw%3D%3D", 30), cfg["trend_suchen"]):
            seen.update({r["id"]: r for r in rows if r.get("view_count") and latin(r.get("title") or "")})
    rows = sorted(seen.values(), key=lambda r: -r["view_count"])
    named = {s["name"]: [r["view_count"] for r in rows if s["suche"] in (r["title"] or "").lower()] for s in cfg["streamer"]}
    makers = {}
    for r in rows:
        makers.setdefault(r.get("channel") or "?", []).append(r["view_count"])
    return {"videos": [{"text": r["title"][:140], "views": r["view_count"], "kanal": r.get("channel"), "dauer": r.get("duration"), "url": r["url"]} for r in rows[:25]],
            "streamer": sorted(({"name": k, "videos": len(v), "views": sum(v)} for k, v in named.items() if v), key=lambda x: -x["views"]),
            "clip_kanaele": sorted(({"kanal": k, "videos": len(v), "median": round(statistics.median(v))} for k, v in makers.items() if len(v) > 1), key=lambda x: -x["median"])[:10]}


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
        fresh = discover({s.get(k) for s in cfg["streamer"] for k in ("kick", "twitch")}, cfg["gesperrte_kategorien"])
    except Exception as e:
        fresh = [{"fehler": str(e)[:160]}]

    try:
        trend = trends(cfg)
    except Exception as e:
        trend = {"fehler": str(e)[:160], "videos": [], "streamer": []}

    Path(a.out).write_text(json.dumps({"stand": now.isoformat(), "streamer": [{("alle_clips" if k == "clips" else k): v for k, v in r.items()} for r in rows],
                                       "clips": clips[:a.top], "entdeckungen": fresh, "trends": trend}, ensure_ascii=False, indent=1))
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
    print("\nWIRD GERADE GECLIPPT: " + ", ".join(f"{t['name']} {t['views']} ({t['videos']} Videos)" for t in trend["streamer"][:8]))
    for t in trend["videos"][:12]:
        print(f"{t['views']:>10}  {t['text'][:90]}  [{t['kanal']}]")
    print("\nNEU AUFGEFALLEN: " + ", ".join(f"{f.get('slug', f.get('fehler'))}({f.get('live_zuschauer', 0)} live)" for f in fresh))


if __name__ == "__main__":
    sys.exit(main())
