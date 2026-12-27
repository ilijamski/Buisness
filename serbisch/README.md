# Serbisch mit Vuk

Lern-App für Standardserbisch (Ekavisch), Erklärungen auf Deutsch, Niveau A1 bis B1. Reines HTML, CSS und JavaScript ohne Build-Schritt.

**Starten:** `python3 -m http.server` in diesem Ordner, dann `http://localhost:8000` öffnen. (Per Doppelklick lädt der Browser die Tondateien nicht.) Der Ordner kann unverändert auf jeden Webspace.

| Datei | Inhalt |
|---|---|
| `data.js` | Kurs: 30 Einheiten, 364 Wörter, 334 Sätze, 41 Verben, 12 Geschichten |
| `app.js` | Lernstand, Ton, Übungstypen, Lektionen, Wiederholung |
| `games.js` | zehn Spiele |
| `start.js` | Ansichten, Geschichten, freies Gespräch |
| `audio/`, `audio-index.js` | 2083 Sprachclips, erzeugt, nicht von Hand ändern |
| `tools/` | Datenprüfung und Audio-Erzeugung |

**Inhalt ändern:** `data.js` bearbeiten, `node tools/check.js` ausführen, dann die Audios neu bauen (Aufruf steht oben in `tools/build-audio.py`). Vorhandene Clips werden wiederverwendet.

**Stimmen:** `sr-RS-Sophie` und `sr-RS-Nicholas` von Microsoft, erzeugt mit dem inoffiziellen Paket `edge-tts`. Die Nutzungsrechte daran sind nicht geklärt. Vor einer öffentlichen oder kommerziellen Veröffentlichung dieselben Stimmen über einen eigenen Azure-Speech-Zugang neu erzeugen.

**Nur innerhalb von Claude:** Speichern im Konto und das Gespräch mit Vuk. Außerhalb speichert die App im Browser, und das Gespräch wird ausgeblendet.
