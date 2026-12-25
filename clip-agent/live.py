#!/usr/bin/env python3
"""Schneidet einen laufenden Kick-Stream mit. Kicks VOD ist erst nach dem Stream abrufbar.
Laufende Twitch-Streams brauchen das nicht: dort waechst das VOD mit, moments.py nimmt es direkt.

Aufruf:  python3 live.py --kick deenthegreat --minuten 25 --dir ORDNER
Danach:  python3 prep.py --url ORDNER/live.ts --von … --bis … --dir ORDNER/<name>
"""
import argparse, json, subprocess
from datetime import datetime, timezone
from pathlib import Path

from moments import analyse
from prep import probe
from scout import get_json


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--kick", required=True)
    ap.add_argument("--minuten", type=float, default=25)
    ap.add_argument("--dir", required=True)
    a = ap.parse_args()
    if a.minuten > 60:
        raise SystemExit("Hoechstens 60 Minuten: eine Stunde belegt rund 4 GB.")
    c = get_json(f"https://kick.com/api/v2/channels/{a.kick}")
    if not c.get("livestream"):
        raise SystemExit(f"{a.kick} ist gerade nicht live.")
    d = Path(a.dir)
    d.mkdir(parents=True, exist_ok=True)
    out, start = d / "live.ts", datetime.now(timezone.utc)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", c["playback_url"], "-map", "0:v:0", "-map", "0:a:0", "-t", str(a.minuten * 60), "-c", "copy", str(out)],
                   timeout=a.minuten * 60 + 120)
    length = int(probe(out)[0])
    # Das Bild kommt rund zehn Sekunden nach dem Ereignis, der Chat reagiert ungefaehr genauso spaet.
    vod = {"plattform": "kick", "id": f"{c['livestream']['id']}_{start:%H%M}", "kanal_id": c["id"], "start": start.isoformat(), "dauer": length, "url": str(out), "live": True}
    rows = [{"streamer": a.kick, **m} for m in analyse(vod, [], 8)]
    (d / "moments.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1))
    print(f"{out}: {length} s aufgenommen")
    for m in rows:
        print(f"{m['wert']:>5}  {m['zeit']}  {m['chat_pro_sekunde']}/s hype {m['hype']}  {' | '.join(m['chat'][:5])[:120]}")


if __name__ == "__main__":
    main()
