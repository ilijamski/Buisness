#!/usr/bin/env python3
"""Baut aus einer Schnittliste den fertigen TikTok-Clip (1080x1920).

Aufruf:  python3 render.py spec.json

spec.json:
{
  "source": "source.mp4", "words": "words.json", "out": "clip.mp4",
  "hook": "HE DID NOT EXPECT THIS",        Text oben, steht den ganzen Clip
  "hook_sekunden": 5,                       optional: nur so lange, etwa wenn er ein Gesicht verdeckt
  "credit": "N3on on Kick",                 bleibt klein stehen
  "segments": [                              Reihenfolge = Reihenfolge im Clip
    {"von": 41.0, "bis": 44.5, "layout": "blur", "zoom": 1.7, "x": 0.5},
    {"von": 3.0,  "bis": 40.0, "layout": "blur", "zoom": 1.35, "label": "2 minutes earlier"},
    {"von": 40.0, "bis": 60.0, "layout": "split", "oben": [0,0,0.3,0.4], "unten": [0.2,0,0.6,1],
     "facecam": true}                        oben ist nur ein Gesicht: Hook und Untertitel ruecken unter die Trennlinie
                                             ("naht": nur der Hook, Untertitel bleiben auf der Trennlinie, wenn unten Text zu lesen ist)
  ],
  "ersetzen": {"clap": "Clav"},             Hoerfehler in den Untertiteln
  "ohne_untertitel": [[59.0, 70.0]]          Stellen der Quelle, deren Text nicht stimmt
}
Zeiten beziehen sich auf die Quelle. Der Ton ist immer der Originalton, keine Sprecherstimme.
"""
import json, re, sys
from pathlib import Path

from prep import probe, run, sheet

W, H = 1080, 1920
MAX_MB = 95  # Buffer nimmt hoechstens 100 MB
# Hassrede wird stummgeschaltet und im Text verdeckt; Fluchen nur im Text entschaerft.
SLURS = re.compile(r"^(n[i1]gg\w*|f[a@]gg?\w*|r[e3]tard\w*|k[i1]ke\w*|tr[a@]nn\w*|ch[i1]nk\w*|sp[i1]c|sp[i1]cs)$", re.I)
SWEARS = re.compile(r"^(\w*fuck\w*|\w*shit\w*|bitch\w*|pussy|dick\w*|cunt\w*|whore\w*|slut\w*)$", re.I)


def bare(w):
    return re.sub(r"[^\w@]", "", w)


def mask(w):
    b = bare(w)
    return w.replace(b, b[0] + "*" * (len(b) - 1)) if b and (SLURS.match(b) or SWEARS.match(b)) else w


def frame_rate(video):
    """Bildrate der Quelle behalten, hoechstens 60 (mehr nimmt TikTok nicht)."""
    r = run("ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", video).strip().strip(",")
    a, b = map(int, r.split("/"))
    return r if 23 <= a / b <= 60 else "60"


def bitrate(total):
    """Hoechste Videorate in kbit/s, die in MAX_MB passt; ueber 16 Mbit bringt es nichts mehr."""
    return min(16000, int(MAX_MB * 8000 / total) - 300)


def box(b):
    x, y, w, h = b
    return f"crop=iw*{w}:ih*{h}:iw*{x}:ih*{y}"


def length_ok(total, cfg):
    """Entweder ein kurzer Reichweiten-Clip oder ein langer ueber einer Minute. Dazwischen bringt keins von beidem."""
    return any(lo <= total <= hi for lo, hi in (cfg["dauer_kurz"], cfg["dauer_lang"]))


def missing_border(segments, sw, sh):
    """Wunsch des Nutzers (26.12.2026): Rand oben und unten ("blur") oder Streamer oben und Spiel unten ("split"), nie bildfuellend."""
    return [s["von"] for s in segments if sw >= sh and s.get("layout", "blur") == "crop"]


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
    if seg.get("ausschnitt"):  # nur dieser Kasten [x, y, w, h], etwa die Facecam ohne die Webseite daneben; auch der Rand entsteht daraus
        return (f"[v{i}]{box(seg['ausschnitt'])},split[a{i}][b{i}];[a{i}]scale={W // 4}:{H // 4}:force_original_aspect_ratio=increase,crop={W // 4}:{H // 4},"
                f"gblur=sigma=12,eq=brightness=-0.18,scale={W}:{H}[c{i}];"
                f"[b{i}]scale={W}:-2:flags=lanczos[d{i}];[c{i}][d{i}]overlay=0:(H-h)/2,setsar=1[o{i}]")
    cw = sw / z
    x = min(max(sw * float(seg.get("x", 0.5)) - cw / 2, 0), sw - cw)
    weg = float(seg.get("oben_weg", 0))  # Anteil, der oben abgeschnitten wird, etwa eine Chat-Einblendung
    return (f"[v{i}]split[a{i}][b{i}];[a{i}]scale={W // 4}:{H // 4}:force_original_aspect_ratio=increase,crop={W // 4}:{H // 4},"
            f"gblur=sigma=12,eq=brightness=-0.18,scale={W}:{H}[c{i}];"
            f"[b{i}]crop={cw:.0f}:{sh * (1 - weg):.0f}:{x:.0f}:{sh * weg:.0f},scale={W}:-2:flags=lanczos[d{i}];[c{i}][d{i}]overlay=0:(H-h)/2,setsar=1[o{i}]")


def brighten(seg):
    """`hell` 1.0 bis 1.8: Nachtszenen aufhellen, Schatten zuerst, helle Stellen bleiben. Erst entrauschen, sonst wird das Rauschen mit heller."""
    g = min(max(float(seg.get("hell", 1)), 1), 1.8)
    return f",hqdn3d=2:1.5:3:3,eq=gamma={g}:contrast={1 + (g - 1) * 0.25:.2f}:saturation={1 + (g - 1) * 0.25:.2f}" if g > 1 else ""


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
            return int(H - float(s.get("hoehe_oben", 0.4)) * H - 50) if s.get("layout") == "split" and s.get("facecam") is not True else 0
        t -= s["bis"] - s["von"]
    return 0


def hook_top(segments):
    """Facecam oben: der Hook gehoert unter das Gesicht, nicht darueber. 0 heisst Standardhoehe."""
    cams = [s for s in segments if s.get("layout") == "split" and s.get("facecam")]
    gap = 95 if any(s["facecam"] == "naht" for s in cams) else 45
    return int(max(float(s.get("hoehe_oben", 0.4)) for s in cams) * H + gap) if cams else 0


def subtitles(spec, words, total):
    ev = []
    add = lambda layer, s, e, style, text, mv=0: ev.append(f"Dialogue: {layer},{stamp(s)},{stamp(e)},{style},,0,0,{mv},,{text}")
    shots = [(w, g, i) for g in group(words) for i, w in enumerate(g)]
    for n, (w, g, i) in enumerate(shots):
        # Endet spaetestens, wenn das naechste Wort kommt: sonst stapelt libass zwei Zeilen uebereinander.
        nxt = shots[n + 1][0]["s"] if n + 1 < len(shots) else total
        end = min(nxt, total) if i + 1 < len(g) else min(w["e"] + 0.35, nxt, total)
        if end - w["s"] < 0.02:
            continue
        line = " ".join((r"{\c&H00E5FF&}" + clean(mask(x["w"])).upper() + r"{\c&HFFFFFF&}") if k == i else clean(mask(x["w"])).upper() for k, x in enumerate(g))
        add(2, w["s"], end, "Cap", line, seam(spec["segments"], w["s"]))
    if spec.get("hook"):
        add(3, 0, min(float(spec.get("hook_sekunden", total)), total), "Hook", clean(spec["hook"]), hook_top(spec["segments"]))
    if spec.get("credit"):
        add(1, 0, total, "Credit", clean(spec["credit"]))
    t = 0.0
    for s in spec["segments"]:
        if s.get("label"):
            add(3, t, min(t + 2.2, total), "Label", clean(s["label"]), hook_top(spec["segments"]) and hook_top(spec["segments"]) + 200)
        t += s["bis"] - s["von"]
    # Raender halten Abstand zu den TikTok-Knoepfen rechts und der Beschreibung unten.
    style = lambda n, size, color, border, bs, al, ml, mr, mv, back="&H00000000": \
        f"Style: {n},Inter ExtraBold,{size},{color},&H00FFFFFF,{back},{back},0,0,0,0,100,100,0,0,{bs},{border},0,{al},{ml},{mr},{mv},1"
    return "\n".join([
        "[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "WrapStyle: 0", "ScaledBorderAndShadow: yes", "", "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        style("Cap", 88, "&H00FFFFFF", 8, 1, 2, 90, 150, 520),
        style("Hook", 66, "&H00111111", 20, 3, 8, 90, 130, 250, "&H00FFFFFF"),
        style("Label", 50, "&H00FFFFFF", 16, 3, 8, 90, 130, 470, "&H30000000"),
        style("Credit", 34, "&H30FFFFFF", 3, 1, 7, 60, 60, 170),
        "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text", *ev, ""])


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
    if missing_border(segs, sw, sh) and not spec.get("ohne_rand"):
        raise SystemExit(f"Layout 'crop' ab {missing_border(segs, sw, sh)}: der Nutzer will immer den Rand ('blur') oder das Spiel unten ('split').")
    heard = [w for w in json.loads((base / spec["words"]).read_text())
             if not any(a <= w["s"] < b for a, b in spec.get("ohne_untertitel", []))]
    words, total = remap(heard, segs, spec.get("ersetzen", {}))
    if not length_ok(total, cfg) and not spec.get("dauer_egal"):
        raise SystemExit(f"Clip waere {total:.1f}s lang, erlaubt sind kurz {cfg['dauer_kurz']} oder lang {cfg['dauer_lang']} Sekunden.")
    (base / "subs.ass").write_text(subtitles(spec, words, total))

    n, fc = len(segs), []
    fps, peak = frame_rate(src), bitrate(total)
    # Jedes Segment ist ein eigener Eingang mit Sprungmarke: ffmpeg dekodiert nur, was gebraucht wird.
    for i, s in enumerate(segs):
        d = s["bis"] - s["von"]
        fc.append(f"[{i}:v]fps={fps},setpts=PTS-STARTPTS{brighten(s)}[v{i}]")
        fc.append(layout(s, i, sw, sh))
        fc.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={d - 0.03:.3f}:d=0.03[p{i}]")
    fc.append("".join(f"[o{i}][p{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[vc][ac]")
    fc.append("[vc]ass=subs.ass,format=yuv420p[vout]")
    mute = "+".join(f"between(t,{w['s'] - 0.06:.2f},{w['e'] + 0.06:.2f})" for w in words if SLURS.match(bare(w["w"])))
    chain = [f"volume=0:enable='{mute}'"] if mute else []
    fc.append(f"[ac]{','.join(chain + ['loudnorm=I=-15:TP=-1.5:LRA=9', 'aresample=48000'])}[aout]")
    cuts = [x for s in segs for x in ("-ss", str(s["von"]), "-t", f"{s['bis'] - s['von']:.3f}", "-i", src)]
    run("ffmpeg", "-y", "-v", "error", *cuts, "-filter_complex", ";".join(fc),
        "-map", "[vout]", "-map", "[aout]", "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-g", "120", "-maxrate", f"{peak}k", "-bufsize", f"{peak}k",
        "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-t", f"{total:.3f}", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", out, cwd=base)

    real, w, h, audio = probe(out)
    mb = out.stat().st_size / 1e6
    if (w, h) != (W, H) or not audio or abs(real - total) > 0.3 or mb > 100:
        raise SystemExit(f"Pruefung fehlgeschlagen: {w}x{h}, {real:.1f}s statt {total:.1f}s, {mb:.0f} MB, Ton {audio}")
    sheet(out, out.with_suffix(".jpg"), cols=6, rows=2, width=300)
    print(f"{out}: {real:.1f}s, {mb:.1f} MB, {out.stat().st_size} Bytes. Stummgeschaltet: {mute.count('between')}. Standbilder: {out.with_suffix('.jpg')}")


if __name__ == "__main__":
    main()
