# Clip-Agent

Findet jeden Tag die staerksten Streamer-Momente und macht daraus TikTok-Clips.
Unabhaengig vom Fuhrpark-Manager in diesem Repo.

| Datei | Aufgabe |
| --- | --- |
| `scout.py` | Rangliste der Streamer und Clips aus Kick, Twitch, TikTok und YouTube, dazu Neuentdeckungen |
| `moments.py` | Findet Chat-Ausraster in einem Kick-VOD |
| `prep.py` | Laedt die Stelle, transkribiert, macht Standbilder |
| `render.py` | Schneidet auf 1080x1920 mit Hook, Untertiteln, Nennung und eigenem Kommentar |
| `state.py` | Merkt sich Beitraege und Zahlen, verhindert Doppelposts |
| `config.json` | Streamer, Freigaben, Zeitplan, Ziel |

Der Ablauf und die Auswahlregeln stehen in `.claude/skills/clip-agent/SKILL.md`. Starten mit `/clip-agent`.

    clip-agent/setup.sh
    python3 -m unittest discover -s clip-agent/tests

## Scharf schalten

1. Eigenen TikTok-Account in Buffer verbinden, Kanal-ID in `tiktok.channel_id` eintragen.
2. `freigabe` je Streamer auf `ja` setzen, wenn Clippen erlaubt ist.
3. `autopost` auf `true`.

Bis dahin liefert der Agent fertige Clips, postet aber nichts.
