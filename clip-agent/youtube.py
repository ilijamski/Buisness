#!/usr/bin/env python3
"""Neue YouTube-Streams von IShowSpeed melden, mit Links direkt zu den Stellen, die Zuschauer in den Kommentaren nennen.
Liest nur oeffentliche Angaben und Kommentare. Das Video selbst gibt YouTube hier nicht heraus, das wird nicht umgangen.

  python3 youtube.py            neue Streams seit dem letzten Aufruf
  python3 youtube.py <video-id> Stellen eines bestimmten Streams
"""
import json, re, subprocess, sys
from pathlib import Path

SEEN = Path(__file__).parent / "state/youtube_gesehen.json"
CHANNEL = "https://www.youtube.com/@IShowSpeed/streams"


def ytdlp(*args):
    p = subprocess.run(["yt-dlp", "--no-warnings", "-J", *args], capture_output=True, text=True, timeout=55)
    if not p.stdout.strip():
        raise SystemExit("YouTube nicht lesbar: " + p.stderr.strip()[-160:])
    return json.loads(p.stdout)


def spots(comments, count=5, gap=45):
    """Zeitstempel sammeln, Nachbarn innerhalb von 45 Sekunden zusammenlegen, nach Nennungen und Likes ordnen."""
    marks = []
    for c in comments:
        for line in c["text"].splitlines():
            for m in re.finditer(r"(?<![\d:])(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?![\d:])", line):
                t = int(m[1] or 0) * 3600 + int(m[2]) * 60 + int(m[3])
                text = re.sub(r"[\d:]{4,}", "", line).strip(" -|/().")
                marks.append((t, c.get("like_count") or 0, text))
    groups = []
    for t, likes, text in sorted(marks):
        if groups and t - groups[-1][-1][0] <= gap:
            groups[-1].append((t, likes, text))
        else:
            groups.append([(t, likes, text)])
    out = [{"sekunde": g[0][0], "nennungen": len(g), "likes": sum(x[1] for x in g),
            "text": max(g, key=lambda x: (bool(x[2]), x[1]))[2][:80]} for g in groups]
    return sorted(sorted(out, key=lambda s: (-s["nennungen"], -s["likes"]))[:count], key=lambda s: s["sekunde"])


def show(video):
    d = ytdlp("--skip-download", "--ignore-no-formats-error", "--write-comments", "--extractor-args",
              "youtube:max_comments=300,300,0,0;comment_sort=top", f"https://www.youtube.com/watch?v={video}")
    print(f"{d.get('title')} ({d.get('view_count')} Aufrufe) https://youtu.be/{video}")
    for s in spots(d.get("comments") or []):
        t = s["sekunde"]
        print(f"  {t // 3600}:{t // 60 % 60:02}:{t % 60:02}  https://youtu.be/{video}?t={max(0, t - 5)}  {s['nennungen']}x genannt, {s['likes']} Likes  {s['text']}")


def main():
    if sys.argv[1:]:
        return show(sys.argv[1])
    seen = json.loads(SEEN.read_text()) if SEEN.exists() else []
    rows = ytdlp("--flat-playlist", "--playlist-end", "5", CHANNEL)["entries"]
    fresh = [r for r in rows if r["id"] not in seen and r.get("live_status") not in ("is_live", "is_upcoming")]
    for r in fresh if seen else fresh[:1]:
        show(r["id"])
    SEEN.write_text(json.dumps((seen + [r["id"] for r in fresh])[-50:]) + "\n")
    print(f"{len(fresh)} neu" if fresh else "Kein neuer Stream")


if __name__ == "__main__":
    main()
