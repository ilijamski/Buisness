#!/usr/bin/env python3
"""Holt das Material, schreibt mit und legt Standbilder an, damit der Agent auswaehlen kann.

Clip:        python3 prep.py --url CLIP_URL --dir ORDNER
VOD-Stelle:  python3 prep.py --url VOD_URL_ODER_DATEI --von 4210 --bis 4330 --dir ORDNER
Ergebnis: source.mp4, words.json (Woerter mit Zeiten), sheet.jpg (Standbilder mit Zeitstempel).
"""
import argparse, json, re, subprocess, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urljoin


# Immer die beste Fassung, aber nie Twitchs eigenen Hochkant-Zuschnitt: der schneidet Leute ab.
BEST = ["-f", "bv*[format_id!*=portrait]+ba/b[format_id!*=portrait]/b", "-S", "res,fps,vbr"]


def run(*cmd, **kw):
    p = subprocess.run([str(c) for c in cmd], capture_output=True, text=True, **kw)
    if p.returncode:
        raise SystemExit(f"{cmd[0]} fehlgeschlagen:\n{p.stderr[-1200:]}")
    return p.stdout


def probe(path):
    d = json.loads(run("ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height", "-of", "json", path))
    v = next(s for s in d["streams"] if s["codec_type"] == "video")
    return float(d["format"]["duration"]), v["width"], v["height"], any(s["codec_type"] == "audio" for s in d["streams"])


def sheet(video, out, cols=5, rows=4, width=384):
    dur, w, h, _ = probe(video)
    step = dur / (cols * rows)
    run("ffmpeg", "-y", "-v", "error", *(["-skip_frame", "nokey"] if step > 3 else []), "-i", video, "-vf",
        f"fps=1/{step:.4f}:start_time=0,scale={width}:-2,drawtext=text='%{{pts\\:flt}}':x=6:y=6:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.7,tile={cols}x{rows}",
        "-frames:v", "1", "-q:v", "4", out)


def pick_segments(playlist, base, start, end):
    """Kopfdatei, Stuecke und Beginn des ersten Stuecks, die [start, end] abdecken."""
    init, picked, first, t, dur = None, [], None, 0.0, 0.0
    for line in playlist.splitlines():
        if line.startswith("#EXT-X-MAP:"):
            init = urljoin(base, re.search(r'URI="([^"]+)"', line)[1])
        elif line.startswith("#EXTINF:"):
            dur = float(line[8:].split(",")[0])
        elif line and not line.startswith("#"):
            if t + dur > start and t < end:
                first = t if first is None else first
                picked.append(urljoin(base, line))
            t += dur
    return init, picked, first


def grab(url):
    from curl_cffi import requests
    for wait in (0, 2, 6):
        time.sleep(wait)
        r = requests.get(url, impersonate="chrome", timeout=30)
        if r.status_code == 200:
            return r.content
    raise SystemExit(f"HTTP {r.status_code} bei {url[:120]}")


def fetch_section(url, start, end, out, cache):
    """VOD-Stelle direkt aus dem Stream schneiden. Die Stream-Adresse wird gemerkt, weil Kick
    haeufige Abfragen mit 429 beantwortet."""
    known = json.loads(cache.read_text()) if cache.exists() else {}
    if url not in known:
        for wait in (0, 10, 25):
            time.sleep(wait)
            p = subprocess.run(["yt-dlp", "-q", "--no-warnings", *BEST, "-g", url], capture_output=True, text=True, timeout=60)
            if p.returncode == 0:
                break
        else:
            raise SystemExit(f"Stream-Adresse nicht abrufbar:\n{p.stderr[-400:]}")
        known[url] = p.stdout.strip().splitlines()
        cache.write_text(json.dumps(known))
    # Nur die noetigen Stuecke laden: ffmpeg kann in Twitchs fMP4-Streams nicht springen.
    stream = known[url][0]
    init, parts, first = pick_segments(grab(stream).decode(), stream, start, end)
    if not parts:
        raise SystemExit(f"Der Stream hat bei {start} bis {end} s kein Material.")
    raw = out.with_suffix(".raw")
    with ThreadPoolExecutor(6) as pool, raw.open("wb") as f:
        for blob in pool.map(grab, ([init] if init else []) + parts):
            f.write(blob)
    run("ffmpeg", "-y", "-v", "error", "-ss", max(0, start - first), "-i", raw, "-t", end - start, "-map", "0:v:0", "-map", "0:a:0", "-c", "copy", out, timeout=120)
    raw.unlink()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", required=True)
    ap.add_argument("--dir", required=True)
    ap.add_argument("--von", type=float)
    ap.add_argument("--bis", type=float)
    ap.add_argument("--modell", default="small.en", help="small fuer andere Sprachen als Englisch")
    a = ap.parse_args()
    d = Path(a.dir)
    d.mkdir(parents=True, exist_ok=True)
    src = d / "source.mp4"
    if not src.exists():
        if a.von is not None and Path(a.url).exists():
            run("ffmpeg", "-y", "-v", "error", "-ss", a.von, "-i", a.url, "-t", a.bis - a.von, "-c", "copy", src)
        elif a.von is not None:
            fetch_section(a.url, a.von, a.bis, src, d.parent / "vod_urls.json")
        else:
            run("yt-dlp", "-q", "--no-warnings", *BEST, "--remux-video", "mp4", "-N", "4", "-o", src, a.url, timeout=300)
    dur, w, h, audio = probe(src)
    if not audio:
        raise SystemExit("Quelle hat keinen Ton.")
    import numpy
    from faster_whisper import WhisperModel
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
    sound = numpy.frombuffer(pcm, numpy.int16).astype(numpy.float32) / 32768
    segs, info = WhisperModel(a.modell, device="cpu", compute_type="int8", cpu_threads=4).transcribe(sound, word_timestamps=True, vad_filter=True, beam_size=1, condition_on_previous_text=False)
    words, lines = [], []
    for s in segs:
        lines.append(f"[{s.start:6.1f}-{s.end:6.1f}] {s.text.strip()}")
        words += [{"w": x.word.strip(), "s": round(x.start, 2), "e": round(x.end, 2), "p": round(x.probability, 2)} for x in s.words]
    (d / "words.json").write_text(json.dumps(words, ensure_ascii=False))
    sheet(src, d / "sheet.jpg")
    print(f"{src}: {dur:.1f}s {w}x{h}, Sprache {info.language}, {len(words)} Woerter")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
