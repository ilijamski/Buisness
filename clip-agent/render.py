#!/usr/bin/env python3
"""Baut aus einer Schnittliste den fertigen TikTok-Clip (1080x1920).

Aufruf:  python3 render.py spec.json

spec.json:
{
  "source": "source.mp4", "words": "words.json", "out": "clip.mp4",
  "hook": "HE DID NOT EXPECT THIS",        Text oben, erste Sekunden
  "hook_sekunden": 4,
  "credit": "N3on on Kick",                 bleibt klein stehen
  "segments": [                              Reihenfolge = Reihenfolge im Clip
    {"von": 41.0, "bis": 44.5, "layout": "crop", "x": 0.5},
    {"von": 3.0,  "bis": 40.0, "layout": "blur", "zoom": 1.35, "label": "2 minutes earlier"},
    {"von": 40.0, "bis": 60.0, "layout": "split", "oben": [0,0,0.3,0.4], "unten": [0.2,0,0.6,1]}
  ],
  "voice": [{"bei": 0.2, "text": "Own commentary, spoken"}],
  "ersetzen": {"clap": "Clav"},             Hoerfehler in den Untertiteln
  "ohne_untertitel": [[59.0, 70.0]]          Stellen der Quelle, deren Text nicht stimmt
}
Zeiten bei segments beziehen sich auf die Quelle, bei voice auf den fertigen Clip.
"""
import json, os, re, sys
from pathlib import Path

from prep import probe, run, sheet

W, H, FPS = 1080, 1920, 30
CACHE = Path(os.environ.get("CLIP_AGENT_CACHE", Path.home() / ".cache/clip-agent"))
# Hassrede wird stummgeschaltet und im Text verdeckt; Fluchen nur im Text entschaerft.
SLURS = re.compile(r"^(n[i1]gg\w*|f[a@]gg?\w*|r[e3]tard\w*|k[i1]ke\w*|tr[a@]nn\w*|ch[i1]nk\w*|sp[i1]c|sp[i1]cs)$", re.I)
SWEARS = re.compile(r"^(\w*fuck\w*|\w*shit\w*|bitch\w*|pussy|dick\w*|cunt\w*|whore\w*|slut\w*)$", re.I)


def bare(w):
    return re.sub(r"[^\w@]", "", w)


def mask(w):
    b = bare(w)
    return w.replace(b, b[0] + "*" * (len(b) - 1)) if b and (SLURS.match(b) or SWEARS.match(b)) else w


def box(b):
    x, y, w, h = b
    return f"crop=iw*{w}:ih*{h}:iw*{x}:ih*{y}"


def layout(seg, i, sw, sh):
    """Filterkette von [vi] nach [oi], immer 1080x1920."""
    kind, z = seg.get("layout", "blur"), float(seg.get("zoom", 1))
    if sh > sw or kind == "crop":
        # Ausschnitt 9:16, x/y geben die Bildmitte an (0 bis 1).
        ch = min(sh, sw * H / W) / z
        cw = ch * W / H
        x = min(max(sw * float(seg.get("x", 0.5)) - cw / 2, 0), sw - cw)
        y = min(max(sh * float(seg.get("y", 0.5)) - ch / 2, 0), sh - ch)
        return f"[v{i}]crop={cw:.0f}:{ch:.0f}:{x:.0f}:{y:.0f},scale={W}:{H}:flags=lanczos,setsar=1[o{i}]"
    if kind == "split":
        top = int(seg.get("hoehe_oben", 0.4) * H) // 2 * 2
        fill = lambda h: f"scale={W}:{h}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{h},setsar=1"
        return (f"[v{i}]split[a{i}][b{i}];[a{i}]{box(seg['oben'])},{fill(top)}[c{i}];"
                f"[b{i}]{box(seg['unten'])},{fill(H - top)}[d{i}];[c{i}][d{i}]vstack[o{i}]")
    if kind != "blur":
        raise SystemExit(f"Unbekanntes Layout: {kind}")
    cw = sw / z
    x = min(max(sw * float(seg.get("x", 0.5)) - cw / 2, 0), sw - cw)
    return (f"[v{i}]split[a{i}][b{i}];[a{i}]scale={W // 4}:{H // 4}:force_original_aspect_ratio=increase,crop={W // 4}:{H // 4},"
            f"gblur=sigma=12,eq=brightness=-0.18,scale={W}:{H}[c{i}];"
            f"[b{i}]crop={cw:.0f}:ih:{x:.0f}:0,scale={W}:-2:flags=lanczos[d{i}];[c{i}][d{i}]overlay=0:(H-h)/2,setsar=1[o{i}]")


def remap(words, segments, fixes):
    """Woerter der Quelle auf die Zeitachse des fertigen Clips umrechnen."""
    fixes, out, t = {k.lower(): v for k, v in fixes.items()}, [], 0.0
    for n, s in enumerate(segments):
        for w in words:
            mid = (w["s"] + w["e"]) / 2
            if s["von"] <= mid < s["bis"]:
                b = bare(w["w"])
                text = w["w"].replace(b, fixes[b.lower()]) if b.lower() in fixes else w["w"]
                if text.strip():
                    out.append({"w": text, "s": max(w["s"], s["von"]) - s["von"] + t, "e": min(w["e"], s["bis"]) - s["von"] + t, "seg": n})
        t += s["bis"] - s["von"]
    return out, t


def group(words, max_words=3, max_chars=16, gap=0.6):
    """Kurze Einblendungen; neue Zeile bei Pause, Satzende oder Schnitt."""
    out = []
    for w in words:
        g = out[-1] if out else None
        if (g and len(g) < max_words and sum(len(x["w"]) + 1 for x in g) + len(w["w"]) <= max_chars
                and w["s"] - g[-1]["e"] < gap and w["seg"] == g[-1]["seg"] and not re.search(r"[.!?]$", g[-1]["w"])):
            g.append(w)
        else:
            out.append([w])
    return out


def stamp(t):
    cs = max(0, round(t * 100))
    return f"{cs // 360000}:{cs // 6000 % 60:02}:{cs // 100 % 60:02}.{cs % 100:02}"


def clean(t):
    return t.replace("\\", "").replace("{", "(").replace("}", ")").replace("\n", " ")


def seam(segments, t):
    """Im Split-Layout sitzt der Untertitel auf der Trennlinie statt auf dem unteren Gesicht."""
    for s in segments:
        if t < s["bis"] - s["von"]:
            return int(H - float(s.get("hoehe_oben", 0.4)) * H - 50) if s.get("layout") == "split" else 0
        t -= s["bis"] - s["von"]
    return 0


def subtitles(spec, words, voice, total):
    ev = []
    add = lambda layer, s, e, style, text, mv=0: ev.append(f"Dialogue: {layer},{stamp(s)},{stamp(e)},{style},,0,0,{mv},,{text}")
    busy = [(v["s"], v["e"]) for v in voice]
    groups = [(g, "Cap") for g in group([w for w in words if not any(s < (w["s"] + w["e"]) / 2 < e for s, e in busy)])]
    groups += [(g, "Voice") for v in voice for g in group(v["words"])]
    groups.sort(key=lambda x: x[0][0]["s"])
    shots = [(w, g, i, style) for g, style in groups for i, w in enumerate(g)]
    for n, (w, g, i, style) in enumerate(shots):
        # Endet spaetestens, wenn das naechste Wort kommt: sonst stapelt libass zwei Zeilen uebereinander.
        nxt = shots[n + 1][0]["s"] if n + 1 < len(shots) else total
        end = min(nxt, total) if i + 1 < len(g) else min(w["e"] + 0.35, nxt, total)
        if end - w["s"] < 0.02:
            continue
        line = " ".join((r"{\c&H00E5FF&}" + clean(mask(x["w"])).upper() + r"{\c&HFFFFFF&}") if k == i else clean(mask(x["w"])).upper() for k, x in enumerate(g))
        add(2, w["s"], end, style, line, seam(spec["segments"], w["s"]))
    if spec.get("hook"):
        add(3, 0, min(float(spec.get("hook_sekunden", 4)), total), "Hook", clean(spec["hook"]))
    if spec.get("credit"):
        add(1, 0, total, "Credit", clean(spec["credit"]))
    t = 0.0
    for s in spec["segments"]:
        if s.get("label"):
            add(3, t, min(t + 2.2, total), "Label", clean(s["label"]))
        t += s["bis"] - s["von"]
    # Raender halten Abstand zu den TikTok-Knoepfen rechts und der Beschreibung unten.
    style = lambda n, size, color, border, bs, al, ml, mr, mv, back="&H00000000": \
        f"Style: {n},Inter ExtraBold,{size},{color},&H00FFFFFF,{back},{back},0,0,0,0,100,100,0,0,{bs},{border},0,{al},{ml},{mr},{mv},1"
    return "\n".join([
        "[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "WrapStyle: 0", "ScaledBorderAndShadow: yes", "", "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        style("Cap", 88, "&H00FFFFFF", 8, 1, 2, 90, 150, 520), style("Voice", 80, "&H00FFFFFF", 8, 1, 2, 90, 150, 520),
        style("Hook", 66, "&H00111111", 20, 3, 8, 90, 130, 250, "&H00FFFFFF"),
        style("Label", 50, "&H00FFFFFF", 16, 3, 8, 90, 130, 470, "&H30000000"),
        style("Credit", 34, "&H30FFFFFF", 3, 1, 7, 60, 60, 170),
        "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text", *ev, ""])


def speak(items, work, voice_name="am_michael"):
    """Eigener Kommentar per Kokoro. Wortzeiten werden nach Laenge verteilt."""
    if not items:
        return []
    import soundfile
    from kokoro_onnx import Kokoro
    k, out = Kokoro(str(CACHE / "kokoro.onnx"), str(CACHE / "voices.bin")), []
    for n, v in enumerate(items):
        audio, sr = k.create(v["text"], voice=v.get("stimme", voice_name), speed=float(v.get("tempo", 1.12)), lang="en-us")
        path = work / f"voice{n}.wav"
        soundfile.write(path, audio, sr)
        s, dur = float(v["bei"]), len(audio) / sr
        parts = v["text"].split()
        size, t, ws = sum(len(p) + 2 for p in parts), s, []
        for p in parts:
            d = dur * (len(p) + 2) / size
            ws.append({"w": p, "s": t, "e": t + d, "seg": 0})
            t += d
        out.append({"path": path, "s": s, "e": s + dur, "words": ws})
    return out


def main():
    spec_path = Path(sys.argv[1]).resolve()
    spec, base = json.loads(spec_path.read_text()), spec_path.parent
    cfg = json.loads((Path(__file__).parent / "config.json").read_text())
    src, out = base / spec["source"], base / spec["out"]
    dur, sw, sh, _ = probe(src)
    segs = spec["segments"]
    for s in segs:
        if not 0 <= s["von"] < s["bis"] <= dur + 0.1:
            raise SystemExit(f"Segment {s['von']}-{s['bis']} liegt ausserhalb der Quelle (0-{dur:.1f}).")
    heard = [w for w in json.loads((base / spec["words"]).read_text())
             if not any(a <= w["s"] < b for a, b in spec.get("ohne_untertitel", []))]
    words, total = remap(heard, segs, spec.get("ersetzen", {}))
    lo, hi = cfg["dauer_sekunden"]
    if not lo <= total <= hi and not spec.get("dauer_egal"):
        raise SystemExit(f"Clip waere {total:.1f}s lang, erlaubt sind {lo} bis {hi}s.")
    voice = speak(spec.get("voice", []), base)
    if any(v["e"] > total for v in voice):
        raise SystemExit("Der eigene Kommentar laeuft laenger als der Clip.")
    (base / "subs.ass").write_text(subtitles(spec, words, voice, total))

    n, fc = len(segs), []
    # Jedes Segment ist ein eigener Eingang mit Sprungmarke: ffmpeg dekodiert nur, was gebraucht wird.
    for i, s in enumerate(segs):
        d = s["bis"] - s["von"]
        fc.append(f"[{i}:v]fps={FPS},setpts=PTS-STARTPTS[v{i}]")
        fc.append(layout(s, i, sw, sh))
        fc.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={d - 0.03:.3f}:d=0.03[p{i}]")
    fc.append("".join(f"[o{i}][p{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[vc][ac]")
    fc.append("[vc]ass=subs.ass,format=yuv420p[vout]")
    mute = "+".join(f"between(t,{w['s'] - 0.06:.2f},{w['e'] + 0.06:.2f})" for w in words if SLURS.match(bare(w["w"])))
    duck = "+".join(f"between(t,{v['s'] - 0.1:.2f},{v['e'] + 0.1:.2f})" for v in voice)
    chain = [f"volume=0:enable='{mute}'"] if mute else []
    # Erst den Clip-Ton angleichen, dann absenken: sonst zieht loudnorm die Absenkung wieder hoch.
    chain += ["loudnorm=I=-15:TP=-1.5:LRA=9", "aresample=48000"] + ([f"volume=0.22:enable='{duck}'"] if duck else [])
    fc.append(f"[ac]{','.join(chain)}[a0]")
    for i, v in enumerate(voice):
        ms = int(v["s"] * 1000)
        fc.append(f"[{n + i}:a]aresample=48000,volume=1.6,aformat=channel_layouts=stereo,adelay={ms}|{ms}[w{i}]")
    fc.append("[a0]" + "".join(f"[w{i}]" for i in range(len(voice))) + f"amix=inputs={len(voice) + 1}:duration=first:normalize=0,alimiter=limit=0.9[aout]")
    cuts = [x for s in segs for x in ("-ss", str(s["von"]), "-t", f"{s['bis'] - s['von']:.3f}", "-i", src)]
    run("ffmpeg", "-y", "-v", "error", *cuts, *[x for v in voice for x in ("-i", v["path"])], "-filter_complex", ";".join(fc),
        "-map", "[vout]", "-map", "[aout]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-g", "60", "-maxrate", "9M", "-bufsize", "18M",
        "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-t", f"{total:.3f}", "-movflags", "+faststart", out, cwd=base)

    real, w, h, audio = probe(out)
    mb = out.stat().st_size / 1e6
    if (w, h) != (W, H) or not audio or abs(real - total) > 0.3 or mb > 100:
        raise SystemExit(f"Pruefung fehlgeschlagen: {w}x{h}, {real:.1f}s statt {total:.1f}s, {mb:.0f} MB, Ton {audio}")
    sheet(out, out.with_suffix(".jpg"), cols=6, rows=2, width=300)
    print(f"{out}: {real:.1f}s, {mb:.1f} MB, {out.stat().st_size} Bytes. Stummgeschaltet: {mute.count('between')}. Standbilder: {out.with_suffix('.jpg')}")


if __name__ == "__main__":
    main()
