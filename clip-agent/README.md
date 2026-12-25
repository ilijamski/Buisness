# Clip-Agent

Findet jeden Tag die staerksten Streamer-Momente und macht daraus TikTok-Clips.
Unabhaengig vom Fuhrpark-Manager in diesem Repo.

| Datei | Aufgabe |
| --- | --- |
| `scout.py` | Rangliste der Streamer und Clips aus Kick, Twitch, TikTok und YouTube, dazu Neuentdeckungen |
| `moments.py` | Durchsucht das neueste VOD jedes Streamers (Kick und Twitch) und stellt alle Momente in eine Rangliste |
| `comments.py` | Liest und beantwortet Kommentare auf dem eigenen Kanal (braucht einen Buffer-API-Schluessel in der Umgebung) |
| `live.py` | Schneidet einen laufenden Kick-Stream mit |
| `prep.py` | Laedt die Stelle, transkribiert, macht Standbilder |
| `render.py` | Schneidet auf 1080x1920 mit Text oben, Untertiteln und Nennung, Originalton |
| `state.py` | Merkt sich Beitraege und Zahlen, verhindert Doppelposts |
| `config.json` | Streamer, Freigaben, Zeitplan, Ziel |

Der Ablauf und die Auswahlregeln stehen in `.claude/skills/clip-agent/SKILL.md`. Starten mit `/clip-agent`.

    clip-agent/setup.sh
    python3 -m unittest discover -s clip-agent/tests

## Posten

Laeuft automatisch ueber Buffer auf den Kanal in `tiktok.channel_id`, fuenf Clips am Tag zu den Zeiten in `zeitplan_deutsche_zeit`.
Anhalten: `autopost` auf `false`. Einen Streamer ausschliessen: seine `freigabe` auf `nein`.
