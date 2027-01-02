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
- 2026-12-26 Nacht: Nutzer will nur noch international bekannte Streamer und Event-Clips zuerst. Zwoelf kleinere aus der Config genommen, TheBurntPeanut dazu
  (Streams Charts 2026: Platz 1 USA und Kanada; DeenTheGreat dort Platz 9, bleibt). `moments.py` gibt Events Zuschlag und durchsucht bei allen Twitch-Streamern
  auch die Zuschauer-Clips des letzten Monats ab 20.000 Aufrufen. Am 02.01. pruefen: liegen Themen `event` und `stargast` ueber dem Rest?
- 2026-12-26 Nacht, Reserve (fertig in Buffer hochgeladen, noch nicht geplant, beide zuerst am 27.12. ab 23:30 einplanen und erst dann in posts.json eintragen):
  Asset `6b3025d0c070b81a60d4b2a2` Kai Cenat, "KAI CENAT ASKED FOR A MARVEL ROLE AND GOT COOKED", 16,1 s, quelle_id `vod_2956741889_8620`, thema event;
  Asset `6b302154065091f2aa00e3d2` N3on, "N3ON DIDN'T KNOW WHO BABYFACE IS", 21,7 s, quelle_id `vod_01a2a48c-da00-71fb-bf14-e51aee20b1aa_1177`, thema stargast (schwaecher).
- 2026-12-26 Nacht: Noch ungenutzte Event-Quelle: Streamer Awards vom 12.11., Twitch-VOD 2926669289 (Verleihung etwa Sekunde 45000 bis 63000).
  Laut Presse: Speed gewinnt Streamer of the Year und redet auf Indonesisch, ein DDG-Fan stuermt die Buehne. Twitch loescht das VOD wohl um den 11.01.
- 2026-12-26 Nacht: Zuschauer-Clips koennen reine Filmszenen sein (Kai schaut Wolverine). Immer das Bild ansehen, solche Stellen nie nehmen.
- 2026-12-26 Nacht: Nutzer ueberlaesst alle Entscheidungen. Neu: `state.py abgleich` traegt die echten TikTok-Zahlen selbst ein, `state.py gewichte` leitet
  daraus ab, was mehr oder weniger Plaetze bekommt. Erst zwei Beitraege sind aelter als 24 Stunden, die Gewichte sagen also noch nichts.
  Am 02.01. pruefen: haben die hoch gewichteten Gruppen auch in der Folgewoche mehr Aufrufe? Wenn nicht, war es Zufall und die Daempfung muss staerker werden.
- 2026-12-26 Nacht: Speeds Korea-Stream (YouTube A9_aOWaeCt8, 26.12., 8,5 Mio. Aufrufe) nochmals versucht: LOGIN_REQUIRED, auf Twitch und Kick nichts davon gefunden.
  Zeitstempel aus den Kommentaren: 55:30 Hearts2Hearts, 1:08:00 Flirt (68 Likes), 3:00:20 fragt wieder nach Carmen (Running Gag, auch 2:21:08, 2:26:17, 5:44:07, 5:45:20),
  3:18:40 Giselle, 5:14:50 Youngji, 6:37:47 Mandarin mit Minnie. Kommt eine Aufnahme vom Nutzer, diese Stellen zuerst.
- 2026-12-27 Live-Lauf: Beste Quelle war Clavicular live auf Kick (Termin fuer die Kiefer-OP, Ausraster ueber Haende im Gesicht), beides Minuten vorher noch ohne Clip.
  `live.py` darf auf zwei Kick-Kanaelen gleichzeitig laufen, und schon waehrend der Aufnahme laesst sich eine Kopie der `live.ts` abhoeren. Nicht 18 Minuten warten.
  Ausschnitte aus `live.ts` nie mit `-ss ... -c copy` holen: Bild und Ton starten dann versetzt, die Untertitel sind rund eine Sekunde daneben. Neu kodieren
  (`-c:v libx264 -crf 14 -af aresample=async=1:first_pts=0`) und den fertigen Clip noch einmal abhoeren.
  Kai/AMP-Polizei steht jetzt auf 27.12. 23:30, Clavicular "Haende" auf 28.12. 01:30. Reserve bleibt: Kai Marvel, Babyface.
- 2026-12-27 Mittag: Kai Cenat mit Robert Downey Jr. hat nach rund neun Stunden 846 Aufrufe, alle anderen stehen bei 240 bis 350. Erster Clip ueber der Testgruppe,
  aber nur ein einziger. Geaendert (die eine Verbesserung heute): `moments.py` erkennt Weltstars in VOD- und Clip-Titeln (`stars` und `star_bonus` in der Config)
  und sucht sie bei allen Twitch-Streamern auch in aelteren Clips. Heute drei Star-Clips auf 18:30, 21:00 und 23:30, schwaechere auf den 28.12. verschoben.
  Pruefen am 03.01.: liegen `stargast` und `event` im Median ueber dem Rest? Wenn nicht, `star_bonus` von 6 auf 3 senken.
- 2026-12-27 Mittag, Reserve: Asset `6b302154065091f2aa00e3d2` (N3on, Babyface, 21,7 s) liegt noch bereit. Ungeschnitten: Kai erklaert Letitia Wright und Kollegen den Chat
  (VOD 2956741889 Sekunde 7808 bis 7845, "360,000 people watching"), Kai mit SZA (VOD 2309521518 Sekunde 25321), Kai bei 1,63 m im S.H.I.E.L.D.-Ausweis (VOD 2954217358 Sekunde 25530).
  Nicht genommen: Kai mit John Cena (McDonald's, wirkt wie Werbung), LeBron-Schuhe (Werbung), Kevin Hart und Druski (Schimpfwoerter), Deen Pizza (Beleidigungen).
- 2026-12-27 Abend: Nutzer will auch Jynxzi. Drei Clips fertig (00:30, 28.12. 19:45 und 22:15), Layout `split`: Gesicht oben, Schachbrett oder Spiel unten.
  Ab jetzt taeglich ein Jynxzi-Clip, wenn einer stark genug ist. Ausschnitt: Kamera unten rechts [0.72,0.62,0.28,0.354], Brett [0.208,0.12,0.4375,0.82].
  Seine VODs tragen Zuschauer-Clips bis 55.000 Aufrufe. Weglassen: Mandy-Szene (GTA 6), "naked", Hotelzimmer mit einem Kind. Pruefen am 03.01.
- 2026-12-28 Live-Lauf: Beste Stelle war Jynxzi live (Gegner laeuft nach "You're not good enough" die Uhr ab), Chat-Spitze ohne einen einzigen Zuschauer-Clip.
  xQc (redet ueber Spielentwicklung) und Deen (Escape Room) gaben nichts her. Zweiter Schach-Clip mit Ausraster dafuer vom 28. auf den 29.12. 22:15 verschoben,
  28.12. 22:15 ist also frei. Zu pruefen im Mittagslauf: `mafiathon` und `marathon` in den VOD-Titeln heben fast alle alten Kai-Clips als EVENT nach oben und verdecken Frisches.
- 2026-12-28 Mittag: Jynxzi am Schachbrett zieht am besten: 1.167 Aufrufe nach rund neun Stunden (Gegner laeuft die Uhr ab) und 550 (Grossmeister-Erklaerung), alle uebrigen kurzen
  Clips 220 bis 360 (Ausnahme Robert Downey Jr. mit 955). Erst zwei Schach-Beitraege, also ein Hinweis und kein Befund. Versuch: heute drei neue Schach-Clips (22:15, 01:30 mit Hikaru, 05:00),
  dazu der Ausraster am 29.12. 22:15. Thema heisst ab jetzt `schach`, damit `state.py gewichte` es getrennt misst.
  Pruefen am 30.12.: Liegt der Median der sechs Schach-Clips ueber 500? Wenn ja, taeglich zwei bis drei. Wenn nein, zurueck auf einen am Tag.
- 2026-12-28 Mittag, die eine Verbesserung: `mafiathon` und `marathon` aus `events` genommen. Sie stehen in fast allen alten Kai-Titeln, deshalb belegten
  Clips von 2024 und 2025 die obersten 20 Plaetze der Liste und frische Stellen verschwanden. Weltstars und echte Events bekommen den Zuschlag weiter.
- 2026-12-28 Mittag: Zuschauer-Clips treffen die Stelle oft nur ungefaehr. Beim iPhone-Clip und beim Tanz-Clip lag das Beste 30 Sekunden davor oder danach. Immer 30 Sekunden mehr laden.
  Vor dem Upload warten, bis `render.py` fertig ist, sonst stimmt die Bytezahl nicht. Nicht genommen: Kai einkaufen, Kai mit Kevin Feige (langsam), xQc Schachbrett, Peanut (nur Spiel), Ron.
  Reserve bleibt N3on Babyface (Asset `6b302154065091f2aa00e3d2`). Speed-IRL auf Twitch ist fast aufgebraucht: 2908919980 (iPhone-Tag) noch ganz durchsuchen.
- 2026-12-29 Live-Lauf: Clip war um 02:20 fertig, dann stand der Container bis 09:55, der Platz um 03:30 lief mit dem Ersatz. Ersatz-Clips sind also wichtig: immer alle Naechte voll planen.
  Kuenftig im Live-Lauf den ersten Clip mit 8 Punkten sofort planen, erst danach weitersuchen. Der neue Clip (Hikaru-Trick, 15,6 s) steht jetzt am 30.12. um 01:30.
  Zahlen um 09:55: Schach 1.243, 669, 561, 313, 271 (Median 561, die letzten drei erst 5 bis 12 Stunden alt), uebrige vom 28./29.12. 242 bis 405.
  Reserve fuer den Mittagslauf: Jynxzi VOD 2971388893 bei 11260 bis 11285 (Dame gegen Turm, 0,2 Sekunden auf der Uhr, Remis, schimpft mit der Katze).
  Nicht genommen: CaseOh Horrorspiel 2970871707 (braucht Vorgeschichte), Deen live (Gespraeche ueber Essen, Tratsch ueber eine Privatperson).
- 2026-12-29 Mittag, die eine Verbesserung: Ein laufendes Ereignis bekommt bis zu drei Plaetze am selben Tag. Heute StableRonaldo, 72 Stunden im weissen Raum
  (VOD 2971823171, Tuer geht laut Titel erst 2027 auf): 17:00 Lacy faehrt ohne ihn los, 21:00 Ron sperrt Lacy in den Raum, 23:30 18 Minuten im Raum.
  Pruefen am 31.12.: Liegt der Median der drei ueber 316 (Median aller Beitraege vom 28./29.12. liegt um 280 bis 320)? Wenn nein, wieder hoechstens zwei.
  Bis zum 01.01. in jedem Lauf in seinen Stream schauen (Chat-Spitzen), vor allem beim Verlassen des Raums.
- 2026-12-29 Mittag, Zahlen um 10:42 UTC: Kanal 11.796 Aufrufe (28.12. mittags 8.421, also rund 3.400 mehr). Schach weiter vorn: 1.243, 674, 561, 315, 274. Uebrige 242 bis 406.
- 2026-12-29 Mittag: Speeds missglueckter Salto (Kai-VOD 2337465143 bei 113245, Zuschauer-Clip mit 396.000 Aufrufen) war trotz Alter besser als alles Frische.
  Kais Fortnite-Marathon mit Speed vom 27.12.2024 weiter durchsuchen, das ist Speed-Material, das auf Twitch offen liegt.
- 2026-12-29 Mittag: 19:45 bewusst leer gelassen, kein weiterer Clip mit 8 Punkten. Um 03:30 liegt Jynxzi mit 0,2 Sekunden (Asset `6b3398b2112672c74f27640b`) als Ersatz fuer den Live-Lauf,
  bei Verdraengung auf 30.12. 19:45 oder 22:15 schieben. Reserve: N3on Babyface (`6b302154065091f2aa00e3d2`, schwaecher).
  Ungeschnitten: Ron hoert nach zwei Stunden Stimmen (VOD 2971823171 bei 11961), Ron Albtraum "Get out of my body" (bei 13350, nur zehn Sekunden).
  Nicht genommen: CaseOh Nudeln-Ausraster (2971825540 bei 3774, sehr lustig, aber im Bild nur die leere Kueche), Clavicular mit John McEntee (Politik), Kai Big Mac und Tone (Werbung),
  Speed ueber links eingeblendete Anrufernummern (fuer den Clip herausgeschnitten, Lage der Nummern x 0 bis 0,36).
- 2026-12-29 Mittag: Der Container startete waehrend des Laufs viermal neu, ein create_post ging verloren. Nach jedem Neustart `list_posts` pruefen, Stand nach den ersten Beitraegen committen.
- 2026-12-30 Live-Lauf: Clip (Ron und die Kamera) war um 02:17 fertig hochgeladen, `create_post` blieb aber bis 09:54 haengen, Ersatz lief um 03:30. Steht jetzt am 30.12. um 17:00.
  Gemessen: Alle langen Stillstaende seit dem 25.12. begannen bei `create_post` oder `edit_post` (5 bis 457 Minuten), in zwei Naechten je rund 7,5 Stunden. Vermutlich wartet eine
  Freigabe-Abfrage in der App. Der Nutzer wurde gebeten, die Buffer-Werkzeuge unter claude.ai/customize/connectors auf immer erlauben zu stellen. Bis die Naechte durchlaufen:
  Ersatz nie vor dem neuen Clip verschieben und immer alle Plaetze voll planen.
  Noch ungeschnitten aus demselben VOD 2971823171: 74330 bis 74425 ("murderer on the loose ... that's what I just got told", unterm Bett), 48905 bis 48965 ("You good mutt?", Zuschauer-Clip 11.600),
  77645 ("In the beginning I was trolling, but this is not funny anymore"). Jynxzi VOD 2972459424 bei 8878 und 9775 (Chat x12, noch nicht angesehen).
- 2026-12-30 frueh, Nutzer: "poste Sachen, die gut laufen", jeden Tag bessere Qualitaet (mindestens 1080p), bessere Clips und Texte. Befund: Clips gingen schon mit 1080x1920 bei 60 Bildern
  raus, Quelle 1080p60 ("Source", mehr bietet Twitch hier nicht). Geaendert: `-crf` 17 auf 14 (weniger Kompression) und neues Feld `hell` fuer Nachtszenen.
  Schach-Pruefung vom 30.12.: 1.256, 702, 570, 552, 480, 367 und zwei um 300, Median ueber 500, also taeglich drei Schach-Clips. Naechste Pruefung 02.01.
- 2026-12-30 Vormittag, Nutzer fragt nach Togi: bisher kein Clip, weil alle VODs als Casino laufen und Zuschauer-Clips kaum Aufrufe haben. Das war zu frueh aufgegeben: VOD 01a2c466 beginnt mit 25 Minuten
  ohne Casino. Zwei Clips fuer heute 21:00 und 23:30. Buffer steht seit heute auf immer erlauben, `create_post` und `edit_post` liefen in Sekunden durch.
  Whisper hoerte "I'm an idiot", das groessere Modell "Immediate!": Traegt ein geschriener Satz den Hook, mit medium.en gegenpruefen.
- 2026-12-30 Mittag: neun Plaetze voll. Eine Aenderung: drei statt einem bis zwei Schach-Clips am Tag (18:30, 22:15, 03:30), dafuer nur zwei Speed. Pruefen am 02.01.: liegt der Median der
  Schach-Clips vom 30.12. unter 400, zurueck auf zwei. Der Clip um 05:00 (Speed auf dem Dach) ist ein Versuch: starkes Bild, fast kein Spruch.
  Schach: Der Hook verdeckt im `split` die oberste Reihe des Bretts. Faellt die Pointe dort, `hook_sekunden` kurz davor enden lassen. Springt der Streamer auf, vor dem Aufstehen schneiden.
  Reserve, ungeschnitten: Ron VOD 2971823171 bei 95824 bis 95829 ("there might be no one even typing ... or you might not even be streaming", danach fragt der Chat "does he know?"),
  Jynxzi 2972459424 bei 13376 bis 13433 ("pre-move like Hikaru Nakamura", gewinnt) und 2971388893 bei 13400 bis 13450. Speed 2916135200 bei 297 bis 330 (Spider-Man "rettet" jemanden, gespielt).
  Verworfen: Kai/LeBron Big Mac und John Cena (Werbung), Kai Kueche 2555855644 (Gras), Speed Turnschuhe (Werbung).
- 2026-12-31 Live-Lauf: Ron opfert Flasche "Carlos" (Chat x105, der staerkste Ausschlag im Stream) auf 05:00, Speed auf dem Dach auf 03:30 vorgezogen (sonst zweimal Ron hintereinander), Jynxzi "Maximum Aura" auf 31.12. 18:30.
  18:30 am 31.12. ist damit schon belegt. Der Schach-Test vom 30.12. hat nur zwei Clips am 30. (18:30, 22:15), der dritte zaehlt am 31.
  Verworfen: Ron bei 162580 (Selbstverletzung), Lacy bei 2248 ("they're trying to take me out", Burger geworfen; Kamerabild zu klein), Clavicular bei seinem Vortrag in New York (Pause).
- 2026-12-31 Mittag, die eine Verbesserung: Kaltstart. Fast alles bleibt bei rund 300 Aufrufen stehen, also in der ersten Testgruppe. Drei Clips beginnen deshalb mit 1,3 bis 3,5 Sekunden
  aus dem staerksten Moment (Speed verliert auf dem Rad das Gleichgewicht, Lacys "the day I stop breathing", Dele Allis "are you really gonna do me like that"), danach laeuft die Szene von vorn.
  In `posts.json` als `versuch: kaltstart` markiert. Pruefen am 02.01.: liegt der Median der drei ueber 350 (Median 30.12.: 294)? Wenn ja, bei jedem Clip ausser Schach. Wenn nein, wieder lassen.
  Das allererste Bild muss hell sein und die Person zeigen; der erste Schnitt begann mit einem schwarzen Schatten vor dem Himmel und wurde neu gerendert.
- 2026-12-31 Mittag, Pruefungen: Ereignis-Regel nicht bestanden (Ron Median 294, gefordert 316), also wieder hoechstens zwei Plaetze je Ereignis. Versuch "Bild statt Spruch" (Speed auf dem Dach): 222 Aufrufe,
  aber 14 Likes, bringt keine Reichweite. Schach Median 462 gegen 294 beim Rest, heute deshalb fuenf Schach-Clips, vier davon aus dem Stream mit GothamChess (VOD 2973405040).
- 2026-12-31 Mittag: Speed auf Twitch gibt mehr her als gedacht. `moments.classics("ishowspeed")` listet die meistgesehenen Stellen, z. B. Dele Alli (2921253522), New York (2797566468). Beide VODs weiter durchsuchen.
  Im `split` verdeckt der Hook ein Gesicht oben im Spielbild: `hook_sekunden` um 4,6 loest das.
  `pgrep -f` in einer Warteschleife findet sich selbst und haengt ewig: auf die Zeile "Bytes" in r.log warten.
- 2026-12-31 Mittag, fuer den Live-Lauf: 05:00 am 01.01. ist absichtlich frei. Jynxzi spielt laut eigener Aussage am 31.12. um 21:00 Berlin gegen Hikaru, der nur Koenig und Dame hat. Danach schauen, dazu Rons Tuer.
  Verworfen: Jynxzi Fried Liver (2973405040 bei 13535, Kamera faellt um, AnyDesk-Kennung im Bild), Speed GTA-6-Ende (Spoiler, Blut, Musik), Speed Ballon-Rede (Werbung), Kai GTA 6 bei 30914 (sexuell),
  Kai 2820831944 und 2821557824 (Gras, Werbung), Lacy "naked" (2972493901 bei 3190). Reserve: Jynxzi 2973405040 bei 12610 bis 12643, Ron 2971823171 bei 95820.
- 2027-01-01 Live-Lauf: Jynxzi gegen Hikaru mit Damen-Vorgabe (VOD 2974260911) ist die beste Quelle des Abends. Gepostet: acht Damen, Matt (Aufbau bei 4606, Ende bei 5297).
  Reserve fuer den Mittagslauf, Brett vorher pruefen: 6330 (Damentausch angeboten, dann selbst mattgesetzt, "Oh no, that was intentional"), 5675 ("Oh my god", Vorsprung verspielt), 8275, 13805, 15285 (Patt-Frage), 12650, 13500.
  Ausschnitt der Kamera in diesem Stream: oben [0.725,0.613,0.272,0.344], sonst fehlen beim Heranruecken die Augen. Bei 10590 traegt er ein Wett-Trikot: nicht verwenden.
  Zwei Stellen aus demselben VOD lassen sich vorher mit ffmpeg concat zu einer Quelle verbinden (Aufbau, dann Hoehepunkt).
  Lacy (2974413243): Scouting-Bericht bei 3410 nennt ihn uebergewichtig, verworfen (nichts Negatives ueber Lacy).
- 2027-01-01 Mittag, die eine Verbesserung: sechs statt fuenf oder drei Schach-Clips am Tag, in `posts.json` als `versuch: sechs_schach`. Letzte fuenf Schach-Clips: 599, 448, 862, 645, 662 (Median 645),
  der Rest vom 31.12. 225 bis 300. Dafuer nur ein Speed-Clip (gegen Cole Palmer) und zwei mit Ron (Tuer geht auf, Handy gehoert). Pruefen am 04.01.: Bleibt der Median der sechs ueber 450?
  Wenn nein, sind es zu viele, zurueck auf vier. Alle sechs stammen aus demselben Stream, sinkt er, kann es auch daran liegen.
- 2027-01-01 Mittag, Kaltstart nicht bestanden: 282, 225, 292 (gefordert 350). Wieder lassen, die Szene laeuft von vorn. Kanal: 21.839 Aufrufe auf 57 Beitraegen, 545 Likes.
- 2027-01-01 Mittag, Quellen: Jynxzi 2974260911 hat noch 8275 und 13805, 2973405040 noch 12580 bis 12645 (Brett pruefen), 2972459424 noch 13340. Ron 2973729717 ab 94500 (Tuer bei 94642).
  Speed gegen Cole Palmer 2901681630: Palmer oben rechts [0.83,0,0.17,0.42]. Die Hinweisbox oben bei x 0.65 bis 0.83 zeigt fremde Nachrichten, teils Beleidigungen: jede Stelle einzeln pruefen.
  Noch offen dort: 690 bis 880 (Speed lacht bei 860, Spielstand 3:8). Lacy 2974413243 bei 24817 ("valid crashout") und DeenTheGreat bei 11289 (Chat x18) noch nicht angesehen.
  Verworfen: Speed Ronaldo-Ruecktritt (rassistische Spende im Bild), Speed Fortnite-Skin (Werbung), Ron-Stellen mit Koerperlichem.
  Erstes Bild muss die Person aus dem Hook zeigen: Der Handy-Clip begann mit einem anderen und wurde zwei Sekunden spaeter angesetzt.
- 2027-01-02 Live-Lauf: Lacy laesst sich von einer KI ein Outro bauen und bekommt sein eigenes Standbild zurueck (VOD 2975243409 bei 12846, Pointe "exact screenshot" bei 12918, zu einem Clip verbunden) auf 03:30.
  Jynxzi "locked down" steht jetzt am 02.01. um 17:00, dieser Platz ist belegt. Lacys Kamera in diesem Stream: oben [0,0,0.278,0.275].
  Liegt die Pointe unten im Bild, darf der Untertitel sie nicht verdecken: Ausschnitt so legen, dass das Gesicht ueber der Untertitelzeile liegt (die sitzt bei rund 71 Prozent der Hoehe), und den Hook vorher enden lassen.
  Nicht genommen: Lacy Blackjack und Baccarat mit KI (2975243409 bei 5260, 5620, 7690, 10670), ueberall Casinoseite im Bild, keine Gewinn-Ausraster. Deen live: Streit mit und ueber Gaeste, derbe Sprache.
- 2027-01-02 Mittag, die eine Verbesserung: Schach nur noch nachts (23:30, 01:30, 03:30, 05:00), vier statt sechs, in `posts.json` als `versuch: schach_nachts`.
  Grund: Schach-Median nach Uhrzeit: 01:00 bis 05:30 594 (10 Clips), 21:00 bis 00:30 402 (8), bis 20:30 285 (3). Der Rest liegt zu jeder Zeit bei rund 290 bis 310.
  Der Tag mit sechs Schach-Clips aus einem Stream brachte 271, 333, 343, 345, 450 (Median 343, gefordert 450), am Tag davor lag der Median bei 666. Die Clips waren erst 6 bis 16 Stunden alt
  und es war Neujahr, der Vergleich ist also nicht sauber. Pruefen am 05.01.: Liegt der Median der vier Nacht-Clips ueber 500? Wenn nein, war die Uhrzeit Zufall, dann frei verteilen.
- 2027-01-02 Mittag, Quellen: GothamChess-Stream 2973405040 traegt weiter. Gepostet: 3975 ("Goodnight!"), 6740 (Brett ohne Hinsehen), 12580. Offen: 1980, 3280, 6800, 13560, Bauern-Zitat bei 6290 (2973405040).
  Kamera dort: oben [0.725,0.625,0.272,0.344]. Nach dem Matt steht er auf, dann fehlt das Gesicht: vorher enden.
  Hoerprobe lohnt: "Goodnight!" stand in keinem Transkript des Quellvideos, erst im fertigen Clip. Die lauteste Stelle immer untertiteln.
  Speed 2921253522 und 2797566468: `peaks.py` findet Stellen, die kein Zuschauer geclippt hat (Kind in Fortnite, Taenzer am Times Square).
  Verworfen: Jynxzi KI-Bild (2968823827 bei 2740, anzuegliches Motiv), Lacy x Clix (2966152181 bei 3600, Witz ueber Behinderung), Kai Paintball und Duke (Waffen, derbe Sprache),
  Kai 2821557824 und LeBron 23 (Werbung), Speed Fortnite-Jugendliche bei 7010. 17:00 blieb leer, weil kein neunter Clip gut genug war.
