# Lektionen

Eine Zeile je Erkenntnis: Datum, was die Zahlen zeigen, wie sicher das ist, was sich aendert.

- 2026-12-25: Startannahme, noch ohne eigene Zahlen. N3on: IRL-Momente mit normalen Leuten sind gut brauchbar, Casino-Streams nicht.
- 2026-12-25: Auf Kick haben selbst Top-Clips oft unter 500 Aufrufe. Die Chat-Spitzen im VOD sind dort das bessere Signal als die Clip-Rangliste.
- 2026-12-25: Erster Lauf ueber alle neuesten VODs. Mehrere Zuschauer-Clips an derselben Stelle (Kai Cenat, 6 Clips in 90 Sekunden) fanden den besten Moment sofort. Noch ohne eigene Zahlen.
- 2026-12-25: Was am Telefon gesagt wird, fehlt im ersten Transkript. Bei StableRonaldo steckte genau dort die Pointe. Leise Stellen nachhoeren.
- 2026-12-25 Abend: DeenTheGreats Haus-Stream hatte laute Musik ueber allem (Transkript leer) und die Chat-Spitze galt einer Billardrunde. Live-Mitschnitt nur, wenn geredet wird: vorher 20 Sekunden anhoeren bzw. transkribieren, sonst sind 25 Minuten vergeudet.
- 2026-12-25 Abend: Noch frei fuer den 26.12.: Lacy 1:00:41 (VOD 2966152181, 6667 Aufrufe) und 2:09:04, CaseOh 3:33:15 (VOD 2966444449, 8083 Aufrufe).
- 2026-12-26: Vom Nutzer gemeldet: Speed fehlte. Ursache: gesucht wurde nur in Twitch- und Kick-VODs der letzten drei Tage, Speed streamt aber auf YouTube. Geaendert: `moments.py` nimmt fuer solche Streamer die staerksten Zuschauer-Clips des Monats. Pruefen am 02.01.: Liegen die Speed-Clips ueber dem Schnitt der anderen?
- 2026-12-26: Erste echte Zahlen (oeffentliches Profil, rund 10 bis 16 Stunden alt): N3on Strom 278 Aufrufe, Deji 275, N3on Boxen 262, Lacy Reporter 268 mit 8 Likes. Alle vier gleichauf, das ist nur die Testgruppe von TikTok. Noch kein Befund, welcher Clip besser zieht. Lacy hat die beste Like-Rate (3 %).
- 2026-12-26: Kai Cenat mit dem explodierenden Scherz-Geschenk ist in Buffer gesendet, aber auf dem Profil nicht oeffentlich sichtbar. Grund unbekannt, Verdacht: Waffe und Explosion. Solche Motive ab jetzt weglassen.
- 2026-12-26: Der Hook lag bei Facecam-Clips genau auf dem Gesicht. Geaendert: Feld `facecam` in `render.py`. Fertigen Clip immer als Bilderbogen ansehen, bevor er hochgeht.
- 2026-12-26: Auswahl ab jetzt zuerst nach bewiesenen Zuschauer-Clips (xQc 84.000, Speed 26.000), erst danach nach Chat-Spitzen. Am 25.12. war es umgekehrt. Pruefen am 02.01. an den mittleren Aufrufen.
- 2026-12-26: Nicht genommen: Lacy und Clix mit dem PS5-Fan (Witz ueber die Hand des Fans), CaseOh Toilette (leerer Stuhl), Speed 8:33:40 (Strip-Club), Speed 3:10:10 (Ton stumm, Blut).
- 2026-12-26: Nutzer will viel mehr Speed und deutlich mehr als fuenf Posts. Geaendert: neun Zeiten am Tag (17:00 bis 05:00, mindestens eine Stunde Abstand), davon rund fuenf Speed. Risiko: sehr viele Posts auf einem neuen Kanal koennen je Clip weniger Reichweite bringen. Pruefen am 02.01.: mittlere Aufrufe je Clip und Aufrufe am Tag gegen die Tage mit fuenf Posts.
- 2026-12-26: Die Suche nach Speed-Stellen nahm nur den Monat und uebersah die staerksten IRL-Stellen (Biggie-Szene 55.000 Aufrufe). Jetzt zusaetzlich alle Zeiten: 59 statt 25 Stellen. Viele davon sind GTA 6 mit Sexszenen oder Schiessereien und fallen weg, der Vorrat an guten ist also kleiner.
- 2026-12-26: Untertitel nicht nach Klang raten. "Andrew Garfield" klang plausibel, war im zweiten Durchlauf aber nicht zu halten. Unklares ohne Untertitel lassen.
- 2026-12-26: Vorgabe des Nutzers: jeder Clip mit Rand oben und unten oder mit Streamer oben und Spiel unten. `render.py` lehnt bildfuellende Clips jetzt ab. Der Schuh-Clip wurde deshalb neu gebaut.
- 2026-12-26 Abend: Stand der Aufrufe: Speed 250.000-Dollar-Prank 265 nach 3,7 Stunden mit 15 Likes (5,6 %, beste Like-Rate bisher), alle anderen langen Clips stehen bei 270 bis 310. Damit kam noch keiner ueber die Testgruppe hinaus. Die Clips von 61 bis 72 Sekunden hielten offenbar nicht genug Leute bis zum Ende (Vermutung, die Abschlussrate ist fuer uns nicht sichtbar).
- 2026-12-26 Abend: Neue Regel des Nutzers: 15 bis 20 Sekunden, bis 100.000 Aufrufe im Monat erreicht sind, im Creator-Programm dann 80 % ueber einer Minute. Umgesetzt mit `phase` in der Config. Pruefen am 02.01. mit `state.py bericht` (Gruppe `laenge`): Liegen kurze Clips im Median ueber den langen?
- 2026-12-26 Abend: Die Suche war zu eng, Lacy, CaseOh, Togi, Marlon und Clavicular hatten seit Tagen kein neues VOD. Neu dabei: Jynxzi, Fanum, Clix, Agent00, Cinna, YourRAGE, Silky, DDG. Frische Momente bekommen in `moments.py` jetzt Zusatzpunkte.
- 2026-12-26 Abend: Bester Fund war ein Stargast (N3on mit Tiwa Savage, darueber berichtete die Presse). VOD-Titel mit bekannten Gaesten zuerst durchsehen: eine Szene gab drei verschiedene kurze Clips her.
- 2026-12-26 Abend: Bei kurzen Clips zaehlt das erste Bild. Der Hickey-Clip begann verwackelt, deshalb Anfang auf die Nahaufnahme verlegt. Erstes Bild muss scharf sein und das Thema zeigen.
- 2026-12-26 Abend: Nicht genommen: Davis jagt den Grinch bei Fanum (Partymusik im Ton), Jasontheween 5:12:48 (nur Sexgespraech), Erobb (Football-Uebertragung im Bild), Jynxzi (Alltag).
