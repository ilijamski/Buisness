"""Erzeugt die Sprachaufnahmen (Stimmen sr-RS-Sophie und sr-RS-Nicholas).
Aufruf:  pip install edge-tts  &&  node tools/clips.js > clips.json  &&  python tools/build-audio.py clips.json CACHE_ORDNER
Jedes Paket (eine Einheit, ein Verb, eine Geschichte) ist eine MP3-Datei aus aneinandergehängten Clips,
audio-index.js merkt sich Anfang und Ende jedes Clips in Bytes. Vorhandene Clips werden nicht neu erzeugt."""
import asyncio, hashlib, json, os, pathlib, subprocess, sys
import certifi
if os.environ.get("SSL_CERT_FILE"): certifi.where = lambda: os.environ["SSL_CERT_FILE"]
import edge_tts
from concurrent.futures import ThreadPoolExecutor

clips = json.load(open(sys.argv[1], encoding="utf8")); cache = pathlib.Path(sys.argv[2]); cache.mkdir(exist_ok=True)
root = pathlib.Path(__file__).resolve().parent.parent
for c in clips: c["f"] = cache / hashlib.sha1((c["voice"] + c["text"]).encode()).hexdigest()

async def fetch(c, sem):
    raw = c["f"].with_suffix(".raw.mp3")
    if raw.exists() and raw.stat().st_size > 500: return
    async with sem:
        for k in range(5):
            try:
                await edge_tts.Communicate(c["text"], f"sr-RS-{c['voice']}Neural").save(str(raw)); return
            except Exception as e:
                err = e; await asyncio.sleep(2 ** k)
        print("FEHLT", c["key"], repr(err)[:120])

def trim(c):
    raw, out = c["f"].with_suffix(".raw.mp3"), c["f"].with_suffix(".mp3")
    if out.exists() and out.stat().st_size > 300: return
    s = "silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.05"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"{s},areverse,{s},areverse,apad=pad_dur=0.12",
                    "-ac", "1", "-ar", "24000", "-b:a", "48k", "-write_xing", "0", "-id3v2_version", "0", "-map_metadata", "-1", out], check=True)

async def main():
    sem = asyncio.Semaphore(12)
    await asyncio.gather(*(fetch(c, sem) for c in clips))
asyncio.run(main())
with ThreadPoolExecutor(4) as ex: list(ex.map(trim, clips))
packs, idx = {}, {}
for c in clips:
    b = c["f"].with_suffix(".mp3").read_bytes(); p = packs.setdefault(c["pack"], bytearray())
    idx.setdefault(c["pack"], {})[c["key"]] = [len(p), len(p) + len(b)]; p += b
for n, b in packs.items(): (root / "audio" / f"{n}.mp3").write_bytes(b)
(root / "audio-index.js").write_text("const AUDIO = " + json.dumps(idx, ensure_ascii=False, separators=(",", ":")).replace("},", "},\n") + ";\n", encoding="utf8")
print(len(clips), "Clips,", len(packs), "Pakete,", sum(map(len, packs.values())) // 1024, "KB")
