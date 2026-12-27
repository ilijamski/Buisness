#!/usr/bin/env python3
"""Findet die staerksten Stellen in Streams anhand des Chats, auf Kick und Twitch.

Wenn der Chat ploetzlich ausrastet, ist gerade etwas passiert. Das findet auch
Stellen, die noch niemand geclippt hat. Haben Zuschauer dieselbe Stelle schon
geclippt, zaehlt das als Beweis obendrauf.

Taeglich:  python3 moments.py --scout scout.json --out m.json
           nimmt von jedem Streamer das neueste VOD und stellt alle in eine Rangliste.
Einzeln:   python3 moments.py --scout scout.json --nur N3on --out m.json
"""
import argparse, json, math, re, statistics, sys, time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from pathlib import Path

from state import load, weights

HYPE = re.compile(r"\b(l+m+f*a+o+|lol+|o+m+g+|wtf|no+ way|na+h+|clip|holy|crazy|bro+|yo+|what+|w+|l+)\b|kekw|omegalul|sadge|pog|emojidead|💀|😭|😂|🔥|\?{2,}", re.I)
CAP = 25  # die Schnittstelle liefert hoechstens 25 Nachrichten je Abfrage


def messages(vod, offset):
    """[(zeit in Sekunden, text)] ab dieser Stelle, oder None, wenn die Abfrage scheitert."""
    from curl_cffi import requests
    from scout import gql
    for wait in (0, 1, 4):
        time.sleep(wait)
        try:
            if vod["plattform"] == "twitch":
                v = gql('{video(id:"%s"){comments(contentOffsetSeconds:%d){edges{node{contentOffsetSeconds message{fragments{text}}}}}}}' % (vod["id"], offset))["video"]
                return [(e["node"]["contentOffsetSeconds"], "".join(f["text"] for f in e["node"]["message"]["fragments"])) for e in v["comments"]["edges"]]
            t = (datetime.fromisoformat(vod["start"].replace("Z", "+00:00")) + timedelta(seconds=offset)).strftime("%Y-%m-%dT%H:%M:%S.000Z")
            r = requests.get(f"https://web.kick.com/api/v1/chat/{vod['kanal_id']}/history?start_time={t}", impersonate="chrome", timeout=15)
            if r.status_code == 200:
                return [(datetime.fromisoformat(m["created_at"].replace("Z", "+00:00")).timestamp(), re.sub(r"\[emote:\d+:(\w+)\]", r"\1", m["content"]))
                        for m in r.json()["data"]["messages"] or []]
        except Exception:
            pass
    return None


def rate(msgs, full):
    """Nachrichten pro Sekunde. Ist die Antwort voll, zaehlt die wirklich abgedeckte Zeitspanne."""
    if not msgs:
        return 0.0
    if len(msgs) < full:
        return len(msgs) / 5
    return len(msgs) / max(1.0, max(t for t, _ in msgs) - min(t for t, _ in msgs))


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


def newest(streamer, blocked, now):
    """Das neueste VOD mit genug Material aus den letzten drei Tagen, laufende Streams eingeschlossen."""
    for v in sorted(streamer["vods"], key=lambda v: v["start"], reverse=True):
        age = (now - datetime.fromisoformat(v["start"].replace("Z", "+00:00"))).total_seconds()
        length = v["dauer"] or (age if v["live"] else 0)
        if age - length < 3 * 86400 and length > 900 and not set(v["kategorien"]) & set(blocked):
            return {**v, "dauer": int(length)}


def analyse(vod, clips, count):
    """Staerkste Stellen eines VODs. Sehr lange Streams werden nur in den letzten zehn Stunden durchsucht."""
    begin = max(0, vod["dauer"] - 36000)
    step = max(10, (vod["dauer"] - begin) // 700)
    with ThreadPoolExecutor(6) as pool:
        got = list(pool.map(lambda o: (o, messages(vod, o)), range(begin, vod["dauer"], step)))
    ok = {o: m for o, m in got if m is not None}
    if len(ok) < 0.8 * len(got):
        raise RuntimeError(f"nur {len(ok)} von {len(got)} Chat-Abfragen haben geklappt")
    full = CAP if vod["plattform"] == "kick" else 1  # Twitch liefert immer einen ganzen Block mit Zeitangaben
    points = [(o, rate(m, full), sum(bool(HYPE.search(x)) for _, x in m) / max(1, len(m))) for o, m in sorted(ok.items())]
    marks = [c for c in clips if c.get("vod_id") == vod["id"] and c.get("vod_sekunde") is not None]
    out, used = [], set()
    for score, t, r, h in find_peaks(points, count):
        near = [c for c in marks if t - 75 <= c["vod_sekunde"] <= t + 15]
        used |= {c["id"] for c in near}
        out.append(moment(vod, t, score, near, r, h, [x[:60] for x, _ in Counter(x for _, x in ok[t]).most_common(8)]))
    # Stellen, die mehrere Zuschauer geclippt haben, auch wenn der Chat dort nicht auffaellt.
    for c in sorted(marks, key=lambda c: -c["views"]):
        if c["id"] not in used:
            near = [x for x in marks if abs(x["vod_sekunde"] - c["vod_sekunde"]) <= 60 and x["id"] not in used]
            used |= {x["id"] for x in near}
            if len(near) > 1 or c["views"] >= 500:
                out.append(moment(vod, c["vod_sekunde"] + 20, 1.0, near, None, None, []))
    return out


def hours_old(vod, t):
    """Wie lange der Moment her ist. Archivstellen ohne Startzeit: None."""
    if not vod.get("start"):
        return None
    start = datetime.fromisoformat(vod["start"].replace("Z", "+00:00"))
    return max(0.0, (datetime.now(timezone.utc) - start).total_seconds() / 3600 - t / 3600)


def freshness(hours):
    """Aktualitaet zaehlt mit: was heute passiert ist, schlaegt gleich Starkes von vorgestern."""
    return 0 if hours is None else 4 if hours <= 12 else 2 if hours <= 24 else 0 if hours <= 48 else -3


def moment(vod, t, score, near, r, h, chat):
    views, age = sum(c["views"] for c in near), hours_old(vod, t)
    return {"alter_h": age and round(age, 1), "wert": round(min(score, 12) + 2 * min(len(near), 4) + math.log10(1 + views) * 1.5 + freshness(age), 1), "sekunde": t, "zeit": str(timedelta(seconds=t)),
            "fenster": [max(0, t - 75), t + 45], "vod": vod["url"], "vod_id": vod["id"], "live": vod["live"], "plattform": vod["plattform"], "chat_faktor": score,
            "chat_pro_sekunde": r and round(r, 1), "hype": h and round(h, 2), "chat": chat,
            "clips": [{"titel": c["titel"], "views": c["views"], "ab": c["vod_sekunde"], "id": c["id"]} for c in near]}


def event_bonus(m, title, events):
    """Events und Stargaeste zuerst: Zuschlag, wenn VOD- oder Clip-Titel ein Event-Wort enthaelt."""
    text = " ".join([title or "", *(c["titel"] or "" for c in m["clips"])]).lower()
    hit = next((w for w in events.get("worte", []) if w in text), None)
    star = star_name(text, events)
    bonus = events.get("star_bonus", 0) if star else events["bonus"] if hit else 0
    return {**m, "event": star or hit, "wert": round(m["wert"] + bonus, 1)}


def star_name(text, events):
    """Weltstar im Titel: der erste Clip damit (Robert Downey Jr. bei Kai Cenat) lief dreimal so gut wie alle anderen."""
    return next((n for n in events.get("stars", []) if re.search(rf"\b{re.escape(n)}\b", (text or "").lower())), None)


def learned(m, own):
    """Eigene Zahlen zaehlen mit: wer auf unserem Kanal besser laeuft, rutscht nach oben, hoechstens rund 3,5 Punkte."""
    factor = own.get(m["streamer"], {}).get("gewicht", 1.0)
    return {**m, "wert": round(m["wert"] + 4 * math.log2(factor), 1)}


def classics(login, minimum=1000, periods=("LAST_MONTH", "ALL_TIME")):
    """Fuer Streamer ohne frisches VOD (IShowSpeed streamt meist auf YouTube): die meistgesehenen Zuschauer-Clips
    des Monats und aller Zeiten, zusammengefasst je Stelle im alten Twitch-VOD. Clips geloeschter VODs fallen weg."""
    from scout import gql
    marks = {}
    for period in periods:
        user = gql('{user(login:"%s"){clips(first:100,criteria:{period:%s,sort:VIEWS_DESC}){edges{node{slug title viewCount videoOffsetSeconds video{id title}}}}}}' % (login, period))["user"]
        for n in (e["node"] for e in user["clips"]["edges"]):
            if n["video"] and n["videoOffsetSeconds"] is not None:
                marks[n["slug"]] = {"id": "twitch_" + n["slug"], "titel": n["title"], "views": n["viewCount"],
                                    "vod_sekunde": n["videoOffsetSeconds"], "vod_id": n["video"]["id"], "vod_titel": n["video"].get("title")}
    return group_classics(list(marks.values()), minimum)


def group_classics(marks, minimum):
    out, used = [], set()
    for c in sorted(marks, key=lambda c: -c["views"]):
        if c["id"] in used:
            continue
        near = [x for x in marks if x["vod_id"] == c["vod_id"] and abs(x["vod_sekunde"] - c["vod_sekunde"]) <= 60 and x["id"] not in used]
        used |= {x["id"] for x in near}
        if sum(x["views"] for x in near) >= minimum:
            vod = {"id": c["vod_id"], "url": f"https://www.twitch.tv/videos/{c['vod_id']}", "live": False, "plattform": "twitch"}
            out.append({**moment(vod, c["vod_sekunde"] + 20, 1.0, near, None, None, []), "archiv": True, "vod_titel": c.get("vod_titel")})
    return out


def already_used(m, posts):
    """Liegt die Stelle naeher als zwei Minuten an etwas schon Gepostetem oder enthaelt sie einen benutzten Clip?"""
    ids = {p["quelle_id"] for p in posts}
    spots = [int(i.rsplit("_", 1)[1]) for i in ids if i.startswith(f"vod_{m['vod_id']}_")]
    return any(abs(s - m["sekunde"]) < 120 for s in spots) or any(c["id"] in ids for c in m["clips"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--scout", required=True)
    ap.add_argument("--nur", help="nur dieser Streamer")
    ap.add_argument("--anzahl", type=int, default=8, help="Stellen je VOD")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    data = json.loads(Path(a.scout).read_text())
    cfg = json.loads((Path(__file__).parent / "config.json").read_text())
    blocked, events = cfg["gesperrte_kategorien"], cfg["events"]
    now = datetime.now(timezone.utc)
    jobs = [(s, v) for s in data["streamer"] if s["freigabe"] != "nein" and (not a.nur or s["name"] == a.nur) and (v := newest(s, blocked, now))]

    def side(platform):
        """Eine Plattform nach der anderen Anfrage fuer Anfrage, damit niemand mit 429 antwortet."""
        found = []
        for s, v in jobs:
            if v["plattform"] == platform:
                try:
                    found += [event_bonus({"streamer": s["name"], **m}, v.get("titel"), events) for m in analyse(v, s["alle_clips"], a.anzahl)]
                except Exception as e:
                    print(f"! {s['name']}: {str(e)[:160]}", file=sys.stderr)
        return found

    ohne = [s for s in data["streamer"] if s["freigabe"] != "nein" and (not a.nur or s["name"] == a.nur) and not any(s is x for x, _ in jobs)]
    logins = {s["name"]: s.get("twitch") for s in cfg["streamer"]}
    old = []
    for s in ohne:
        if logins.get(s["name"]):
            try:
                old += [event_bonus({"streamer": s["name"], **m}, m["vod_titel"], events) for m in classics(logins[s["name"]])]
            except Exception as e:
                print(f"! {s['name']} (Archiv): {str(e)[:160]}", file=sys.stderr)
    # Auch bei frischem VOD: was im letzten Monat nachweislich viral ging, vor allem Events.
    for s, v in jobs:
        if logins.get(s["name"]):
            try:
                viral = [m for m in classics(logins[s["name"]], events["archiv_ab_aufrufen"]) if m["vod_id"] != v["id"]]
                month = {c["id"] for m in classics(logins[s["name"]], events["archiv_ab_aufrufen"], ("LAST_MONTH",)) for c in m["clips"]}
                # Aelter als ein Monat nur mit einem Weltstar im Titel.
                old += [event_bonus({"streamer": s["name"], **m}, m["vod_titel"], events) for m in viral
                        if any(c["id"] in month for c in m["clips"]) or star_name(" ".join([m["vod_titel"] or "", *(c["titel"] or "" for c in m["clips"])]), events)]
            except Exception as e:
                print(f"! {s['name']} (Monat): {str(e)[:160]}", file=sys.stderr)
    posts = load()
    own = weights(posts, now).get("streamer", {})
    with ThreadPoolExecutor(2) as pool:
        rows = sorted((m for part in [*pool.map(side, ("kick", "twitch")), old] for m in part if not already_used(m, posts)), key=lambda m: -m["wert"])
    rows = sorted((learned(m, own) for m in rows), key=lambda m: -m["wert"])
    Path(a.out).write_text(json.dumps(rows, ensure_ascii=False, indent=1))
    print("Durchsucht: " + ", ".join(f"{s['name']} ({v['dauer'] / 3600:.1f} h{', live' if v['live'] else ''})" for s, v in jobs))
    print("Ohne frisches VOD, Archiv geprueft: " + (", ".join(s["name"] for s in ohne) or "keiner"))
    for m in rows[:30]:
        what = " | ".join(f"{c['titel'][:40]} ({c['views']})" for c in m["clips"][:2]) or "chat: " + " | ".join(m["chat"][:4])[:90]
        print(f"{m['wert']:>5}  {m['streamer']:<13} {m['zeit']:<8} {'vor %.0f h ' % m['alter_h'] if m['alter_h'] is not None else ''}{'EVENT ' if m.get('event') else ''}{'LIVE ' if m['live'] else 'ARCHIV ' if m.get('archiv') else ''}x{m['chat_faktor']}  {len(m['clips'])} Clips  {what}")


if __name__ == "__main__":
    main()
