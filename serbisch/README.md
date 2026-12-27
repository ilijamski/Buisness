# Serbisch mit Vuk

Lern-App für Standardserbisch (Ekavisch), Erklärungen auf Deutsch, Niveau A1 bis C1. Reines HTML, CSS und JavaScript ohne Build-Schritt.

**Starten:** `python3 -m http.server` in diesem Ordner, dann `http://localhost:8000` öffnen. (Per Doppelklick lädt der Browser die Tondateien nicht.) Der Ordner kann unverändert auf jeden Webspace.

| Datei | Inhalt |
|---|---|
| `data.js`, `data2.js` | Kurs: A1 bis B1 und B2 bis C1, zusammen 47 Einheiten, 568 Wörter, 521 Sätze, 66 Verben, 18 Geschichten |
| `app.js` | Lernstand, Ton, Übungstypen, Lektionen, Einheitstests, Abschlussprüfungen, Wiederholung |
| `games.js` | zehn Spiele |
| `lexikon.js` | „Alle Formen“: Suche, Tabellen, Formen üben |
| `lexikon.txt` | 53.372 Wörter mit allen Formen, erzeugt, nicht von Hand ändern |
| `start.js` | Ansichten, Geschichten, freies Gespräch |
| `audio/`, `audio-index.js` | Sprachclips, erzeugt, nicht von Hand ändern. Im Repository liegen nur A1 bis B1, der Ton für B2 und C1 fehlt bewusst (siehe Stimmen) und lässt sich mit `tools/` erzeugen |
| `tools/` | Datenprüfung, Audio-Erzeugung, Aufbau des Lexikons (`bedeutungen.txt` enthält die von Hand geschriebenen Bedeutungen) |

**Inhalt ändern:** `data.js` oder `data2.js` bearbeiten, `node tools/check.js` ausführen, dann die Audios neu bauen (Aufruf steht oben in `tools/build-audio.py`). Vorhandene Clips werden wiederverwendet.

**Formen-Wörterbuch:** Die Formen stammen aus [srLex 1.3](http://hdl.handle.net/11356/1233) (Ljubešić u. a., CLARIN.SI), Bedeutungen und Aspekt teils aus Wiktionary über [kaikki.org](https://kaikki.org). Beide Quellen stehen unter CC BY-SA. `lexikon.txt` ist eine Bearbeitung davon und steht deshalb ebenfalls unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de). Der Hinweis in der App muss bleiben. Neu bauen: siehe Kopf von `tools/build-lexikon.py`. Wörter, die fehlen, beugt die App nach ähnlichen Wörtern und kennzeichnet das.

**Stimmen:** `sr-RS-Sophie` und `sr-RS-Nicholas` von Microsoft, erzeugt mit dem inoffiziellen Paket `edge-tts`. Die Nutzungsrechte daran sind nicht geklärt. Vor einer öffentlichen oder kommerziellen Veröffentlichung dieselben Stimmen über einen eigenen Azure-Speech-Zugang neu erzeugen.

**Nur innerhalb von Claude:** Speichern im Konto und das Gespräch mit Vuk. Außerhalb speichert die App im Browser, und das Gespräch wird ausgeblendet.
