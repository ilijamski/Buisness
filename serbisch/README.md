# Serbisch lernen

Lern-App für Standardserbisch (Ekavisch), Erklärungen auf Deutsch, Niveau A1 bis C1, nach Themen geordnet, Übungen von Serbisch nach Deutsch und umgekehrt. Reines HTML, CSS und JavaScript ohne Build-Schritt.

**Starten:** `python3 -m http.server` in diesem Ordner, dann `http://localhost:8000` öffnen. (Per Doppelklick lädt der Browser die Tondateien nicht.) Der Ordner kann unverändert auf jeden Webspace.

| Datei | Inhalt |
|---|---|
| `data.js`, `data2.js` | Kurs: A1 bis B1 und B2 bis C1: Wörter, Sätze, Regeln, 66 Verben, 18 Geschichten |
| `themen.js` | sieben Alltagsthemen, zusätzliche Wörter und die Einordnung in sechs Bereiche. Insgesamt 54 Themen, 898 Wörter, 577 Sätze |
| `app.js` | Lernstand, Ton, Übungstypen, Übungsarten je Thema (`MODES`), Thementests, Abschlussprüfungen, Wiederholung |
| `games.js` | zehn Spiele |
| `lexikon.js` | „Alle Formen“: Suche, Tabellen, Formen üben |
| `lexikon.txt` | 53.372 Wörter mit allen Formen, erzeugt, nicht von Hand ändern |
| `start.js` | Ansichten, Geschichten, freies Gespräch |
| `audio/`, `audio-index.js` | 3664 Sprachclips, erzeugt, nicht von Hand ändern (Rechte: siehe Stimmen) |
| `tools/` | Datenprüfung, Audio-Erzeugung, Aufbau des Lexikons (`bedeutungen.txt` enthält die von Hand geschriebenen Bedeutungen) |

**Inhalt ändern:** `data.js`, `data2.js` oder `themen.js` bearbeiten, `node tools/check.js` ausführen, dann die Audios neu bauen (Aufruf steht oben in `tools/build-audio.py`). Vorhandene Clips werden wiederverwendet.

**Formen-Wörterbuch:** Die Formen stammen aus [srLex 1.3](http://hdl.handle.net/11356/1233) (Ljubešić u. a., CLARIN.SI), Bedeutungen und Aspekt teils aus Wiktionary über [kaikki.org](https://kaikki.org). Beide Quellen stehen unter CC BY-SA. `lexikon.txt` ist eine Bearbeitung davon und steht deshalb ebenfalls unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de). Der Hinweis in der App muss bleiben. Neu bauen: siehe Kopf von `tools/build-lexikon.py`. Wörter, die fehlen, beugt die App nach ähnlichen Wörtern und kennzeichnet das.

**Stimmen:** `sr-RS-Sophie` und `sr-RS-Nicholas` von Microsoft, erzeugt mit dem inoffiziellen Paket `edge-tts`. Die Nutzungsrechte liegen nach Angabe des Inhabers dieses Repositorys vor.

**Nur innerhalb von Claude:** Speichern im Konto und das Gespräch mit Claude. Außerhalb speichert die App im Browser, und das Gespräch wird ausgeblendet.
