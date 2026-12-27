/* Themen: neue Alltagseinheiten, zusätzliche Wörter und die Einordnung aller Einheiten.
   Aufbau der Einheiten wie in data.js. Wird nach data.js und data2.js geladen. */

U('tage', 'A1', 'Dani i meseci', 'Tage, Monate und Zeit', {
  h: 'Wann? u petak, u maju, svakog dana',
  p: ['Bei Wochentagen steht nach **u** der Akkusativ: **u petak**, **u sredu**. Bei Monaten steht der Lokativ auf **-u**: **u maju**, **u januaru**.', 'Wochentage und Monate schreibt man klein. **Nedelja** heißt Sonntag und auch Woche.'],
  t: [['Zeit', 'Serbisch', 'Deutsch'], ['Tag', 'u sredu', 'am Mittwoch'], ['Monat', 'u maju', 'im Mai'], ['regelmäßig', 'svakog petka', 'jeden Freitag'], ['Dauer', 'dve nedelje', 'zwei Wochen']],
}, `
danas|heute|📅
sada|jetzt|⏱️
ponedeljak|der Montag|📅|m
utorak|der Dienstag|📅|m
sreda|der Mittwoch|📅|f
četvrtak|der Donnerstag|📅|m
petak|der Freitag|🎉|m
subota|der Samstag|📅|f
nedelja|der Sonntag, die Woche|📅|f
minut|die Minute|⏱️|m
mesec|der Monat, der Mond|🌙|m
godina|das Jahr|🗓️|f
ponekad|manchmal|🔁
retko|selten|🔁
prekosutra|übermorgen|⏭️
prekjuče|vorgestern|⏮️
januar|der Januar|❄️|m
februar|der Februar|❄️|m
mart|der März|🌱|m
april|der April|🌧️|m
maj|der Mai|🌼|m
jun|der Juni|☀️|m
jul|der Juli|🏖️|m
avgust|der August|🌻|m
septembar|der September|🍂|m
oktobar|der Oktober|🎃|m
novembar|der November|🌫️|m
decembar|der Dezember|🎄|m`, `
Danas je [ponedeljak].|Heute ist Montag.|ponedeljka,ponedeljku,ponedeljkom
Vidimo se u [sredu].|Wir sehen uns am Mittwoch.|sreda,srede,sredi
Moj rođendan je u [maju].|Mein Geburtstag ist im Mai.|maj,maja,majem
U [petak] idem u bioskop.|Am Freitag gehe ich ins Kino.|petka,petku,petkom|Idem u bioskop u petak
Ona radi i u [subotu].|Sie arbeitet auch am Samstag.|subota,subote,suboti
Ostajemo dve [nedelje].|Wir bleiben zwei Wochen.|nedelja,nedelju,nedeljom|Mi ostajemo dve nedelje
Godina ima dvanaest [meseci].|Ein Jahr hat zwölf Monate.|mesec,meseca,mesecu
Oni [sada] ne mogu da dođu.|Sie können jetzt nicht kommen.|sutra,retko,ponekad`);

U('reci', 'A1', 'Male reči', 'Kleine wichtige Wörter', {
  h: 'Wo ist es? Ortswörter mit Genitiv',
  p: ['Nach **ispred** (vor), **iza** (hinter), **pored** (neben), **između** (zwischen), **bez** (ohne) und **posle** (nach) steht der Genitiv: **ispred kuće**, **iza škole**.', '**I** heißt „und“ und auch „auch“, **ali** heißt „aber“, **ili** heißt „oder“.'],
  t: [['Wort', 'Beispiel', 'Deutsch'], ['ispred', 'ispred kuće', 'vor dem Haus'], ['iza', 'iza škole', 'hinter der Schule'], ['pored', 'pored prozora', 'neben dem Fenster'], ['bez', 'bez šećera', 'ohne Zucker']],
}, `
i|und|➕
ali|aber|↔️
ili|oder|🔀
sa|mit|🤝
bez|ohne|🚫
ovde|hier|📍
tamo|dort|👉
gore|oben|⬆️
dole|unten|⬇️
ispred|vor (örtlich)|🚪
iza|hinter|🚪
pored|neben|↔️
između|zwischen|↔️
posle|nach, danach|⏭️
pre|vor (zeitlich)|⏮️
mnogo|viel|💯
malo|wenig, ein bisschen|🤏
samo|nur|☝️
takođe|auch, ebenfalls|➕
opet|wieder|🔁
veoma|sehr|❗
neko|jemand|👤
niko|niemand|🚷
na primer|zum Beispiel|📌
osim toga|außerdem|➕`, `
Auto je ispred [kuće].|Das Auto ist vor dem Haus.|kuća,kući,kuću
Kafa bez [šećera], molim.|Einen Kaffee ohne Zucker, bitte.|šećer,šećeru,šećerom
Hoćeš li čaj [ili] kafu?|Möchtest du Tee oder Kaffee?|ali,i,bez
Umoran sam, [ali] idem na posao.|Ich bin müde, aber ich gehe zur Arbeit. (Mann)|ili,samo,bez
Škola je [pored] crkve.|Die Schule ist neben der Kirche.|ovde,mnogo,posle
Oni žive [ovde], a mi tamo.|Sie wohnen hier und wir dort.|pre,ispred,bez
[Neko] je na vratima.|Jemand ist an der Tür.|Niko,Samo,Opet
Posle [ručka] pijemo kafu.|Nach dem Mittagessen trinken wir Kaffee.|ručak,ručku,ručkom|Mi pijemo kafu posle ručka;Pijemo kafu posle ručka`);

U('osobine', 'A1', 'Kakav je?', 'Eigenschaften', {
  h: 'Adjektive passen sich dem Nomen an',
  p: ['Männlich ohne Endung, weiblich **-a**, sächlich **-o**: **brz voz**, **brza ptica**, **brzo dete**. In der Mehrzahl **-i**, **-e**, **-a**.', 'Oft fällt ein **a** weg, sobald eine Endung kommt: **dobar → dobra**, **hladan → hladna**, **kratak → kratka**.'],
  t: [['', 'männlich', 'weiblich', 'sächlich'], ['gut', 'dobar', 'dobra', 'dobro'], ['kalt', 'hladan', 'hladna', 'hladno'], ['warm', 'topao', 'topla', 'toplo'], ['schwer', 'težak', 'teška', 'teško']],
}, `
dobar|gut|👍
loš|schlecht|👎
brz|schnell|⚡
spor|langsam|🐢
topao|warm|🌡️
hladan|kalt|🧊
jak|stark|💪
slab|schwach|🥀
pametan|klug|🧠
glup|dumm|🙃
mlad|jung|🧒
ružan|hässlich|👹
siromašan|arm|🪙
sit|satt|😋
žedan|durstig|🥤
čist|sauber|🧼
prljav|schmutzig|🧦
težak|schwer|🏋️
lak|leicht|🪶
dug|lang|📏
kratak|kurz|✂️
pun|voll|🧺
prazan|leer|🫙
otvoren|offen|🔓
zatvoren|geschlossen|🔒`, `
Supa je [topla].|Die Suppe ist warm.|topao,toplo,topli
Ovo pivo je [hladno].|Dieses Bier ist kalt.|hladan,hladna,hladni
Ona je veoma [pametna].|Sie ist sehr klug.|pametan,pametno,pametni
Ti si [dobar] prijatelj.|Du bist ein guter Freund.|dobra,dobro,dobri
Deca su [žedna].|Die Kinder sind durstig.|žedan,žedni,žedno
Put je bio [dug].|Der Weg war lang.|duga,dugo,dugi
Torba nije [teška].|Die Tasche ist nicht schwer.|težak,teško,teški
Prodavnice su [zatvorene].|Die Geschäfte sind geschlossen.|zatvoren,zatvorena,zatvoreni`);

U('svakidan', 'A2', 'Svaki dan', 'Verben für jeden Tag', {
  h: 'misliti, pitati, razumeti: Verben im Satz',
  p: ['**Pitati** steht mit dem Akkusativ: **Pitam nju**. **Odgovoriti** steht mit dem Dativ: **Odgovaram joj**.', 'Nach einem Verb folgt oft **da** mit der Gegenwart: **Moram da ustanem**, wörtlich „ich muss, dass ich aufstehe“.'],
  t: [['Verb', 'ja', 'on / ona', 'oni / one'], ['misliti', 'mislim', 'misli', 'misle'], ['pitati', 'pitam', 'pita', 'pitaju'], ['ustati', 'ustanem', 'ustane', 'ustanu'], ['plakati', 'plačem', 'plače', 'plaču']],
}, `
videti|sehen|👁️
razumeti|verstehen|💡
misliti|denken, meinen|🤔
pitati|fragen|❓
odgovoriti|antworten|💬
razgovarati|sich unterhalten|🗣️
tražiti|suchen|🔎
koristiti|benutzen|🛠️
nositi|tragen|👜
ustati|aufstehen|⏰
čistiti|putzen|🧹
prati|waschen|🧺
smejati se|lachen|😂
plakati|weinen|😢
sanjati|träumen|💤
prodati|verkaufen|🏷️
poslati|schicken|📤
otpevati|singen (ein Lied ganz)|🎤
stajati|stehen|🧍
sedeti|sitzen|🪑
ležati|liegen|🛌
vikati|schreien|📢`, `
Ne [razumem] ovo pitanje.|Ich verstehe diese Frage nicht.|razumeš,razume,razumeju|Ja ne razumem ovo pitanje
Šta ti [misliš] o tome?|Was denkst du darüber?|mislim,misli,misle|Šta misliš o tome
Ona [traži] svoje ključeve.|Sie sucht ihre Schlüssel.|tražim,tražiš,traže
Sutra moram da [ustanem] rano.|Morgen muss ich früh aufstehen.|ustati,ustaneš,ustane|Moram da ustanem rano sutra
Zašto beba [plače]?|Warum weint das Baby?|plačem,plaču,plakati
Oni [razgovaraju] telefonom.|Sie telefonieren gerade miteinander.|razgovaram,razgovara,razgovaramo
Mi [čistimo] stan svake subote.|Wir putzen jeden Samstag die Wohnung.|čistim,čiste,čistite|Svake subote čistimo stan;Čistimo svake subote stan
Da li [vidite] onu crkvu?|Sehen Sie die Kirche dort?|vidim,vide,vidi|Vidite li onu crkvu`);

U('odeca', 'A2', 'Odeća', 'Kleidung', {
  h: 'nositi und obući: tragen und anziehen',
  p: ['**Nositi** heißt „tragen“, **obući** „anziehen“, **skinuti** „ausziehen“. Danach steht der Akkusativ: **Nosim crvenu haljinu**.', '**Pantalone**, **farmerke** und **naočare** gibt es nur in der Mehrzahl: **Pantalone su nove**.'],
  t: [['Nominativ', 'Akkusativ: Nosim …', 'Deutsch'], ['plava jakna', 'plavu jaknu', 'eine blaue Jacke'], ['crn džemper', 'crn džemper', 'einen schwarzen Pullover'], ['nove čizme', 'nove čizme', 'neue Stiefel']],
}, `
odeća|die Kleidung|👗|f
pantalone|die Hose|👖
farmerke|die Jeans|👖
majica|das T-Shirt|👕|f
džemper|der Pullover|🧶|m
jakna|die Jacke|🧥|f
suknja|der Rock|👗|f
odelo|der Anzug|🤵|n
čarape|die Socken|🧦
čizme|die Stiefel|👢
patike|die Turnschuhe|👟
kapa|die Mütze|🧢|f
šešir|der Hut|🎩|m
šal|der Schal|🧣|m
rukavice|die Handschuhe|🧤
naočare|die Brille|👓
kaiš|der Gürtel|🪢|m
džep|die Tasche (an der Kleidung)|👖|m
prsten|der Ring|💍|m
obući|anziehen|👚
skinuti|ausziehen|👕`, `
Ona nosi [plavu] jaknu.|Sie trägt eine blaue Jacke.|plava,plave,plavoj
Gde [su] moje naočare?|Wo ist meine Brille?|je,sam,si
Ove pantalone [su] mi male.|Diese Hose ist mir zu klein.|je,sam,ste
Kupio sam nov [džemper].|Ich habe einen neuen Pullover gekauft. (Mann)|džempera,džemperu,džemperom|Ja sam kupio nov džemper
Stavi [kapu], napolju je hladno!|Setz die Mütze auf, draußen ist es kalt!|kapa,kape,kapi
On nikad ne nosi [šal].|Er trägt nie einen Schal.|šala,šalu,šalom|On ne nosi šal nikad
Tvoja [suknja] je veoma lepa.|Dein Rock ist sehr schön.|suknju,suknje,suknji
Deca su [skinula] čizme.|Die Kinder haben die Stiefel ausgezogen.|skinuli,skinuo,skinule`);

U('priroda', 'A2', 'Priroda i životinje', 'Natur und Tiere', {
  h: 'Tiere im Akkusativ: vidim psa',
  p: ['Männliche Tiere und Menschen bekommen im Akkusativ **-a**: **vidim konja**. Männliche Dinge ändern sich nicht: **vidim most**.', 'Weibliche Tiere bekommen wie immer **-u**: **vidim pticu**.'],
  t: [['Nominativ', 'Akkusativ: Vidim …', 'Mehrzahl'], ['konj', 'konja', 'konji'], ['zec', 'zeca', 'zečevi'], ['ptica', 'pticu', 'ptice'], ['krava', 'kravu', 'krave']],
}, `
priroda|die Natur|🌿|f
šuma|der Wald|🌲|f
drvo|der Baum, das Holz|🌳|n
trava|das Gras|🌱|f
jezero|der See|🏞️|n
nebo|der Himmel|🌌|n
zvezda|der Stern|⭐|f
ostrvo|die Insel|🏝️|n
polje|das Feld|🌾|n
selo|das Dorf|🏡|n
životinja|das Tier|🐾|f
ptica|der Vogel|🐦|f
konj|das Pferd|🐴|m
krava|die Kuh|🐄|f
svinja|das Schwein|🐖|f
ovca|das Schaf|🐑|f
kokoška|das Huhn|🐔|f
medved|der Bär|🐻|m
zec|der Hase|🐇|m
lisica|der Fuchs|🦊|f
pčela|die Biene|🐝|f
grmljavina|das Gewitter, der Donner|⛈️|f`, `
U šumi smo videli [medveda].|Im Wald haben wir einen Bären gesehen.|medved,medvedu,medvedom|Videli smo medveda u šumi;Mi smo videli medveda u šumi
Deda ima dva [konja].|Opa hat zwei Pferde.|konj,konji,konju
Na nebu je mnogo [zvezda].|Am Himmel sind viele Sterne.|zvezde,zvezdu,zvezdama|Mnogo zvezda je na nebu
Ptice [pevaju] svakog jutra.|Die Vögel singen jeden Morgen.|peva,pevam,pevate|Svakog jutra ptice pevaju
Volim da šetam po [šumi].|Ich gehe gern im Wald spazieren.|šuma,šumu,šume|Ja volim da šetam po šumi
Ovo [drvo] je staro sto godina.|Dieser Baum ist hundert Jahre alt.|drveta,drvetu,drvetom
Krava [jede] travu.|Die Kuh frisst Gras.|jedem,jedu,jesti
Da li si ikad jahao [konja]?|Bist du schon mal auf einem Pferd geritten? (Mann)|konj,konju,konjem|Jesi li ikad jahao konja`);

U('slobodno', 'A2', 'Slobodno vreme', 'Freizeit und Sport', {
  h: 'igrati, svirati, trenirati: „spielen“ auf Serbisch',
  p: ['Einen Sport **spielt** man mit **igrati**: **Igram fudbal**. Ein Instrument spielt man mit **svirati**: **Sviram gitaru**.', '**Ići na** steht bei Veranstaltungen: **Idem na utakmicu**, **na trening**. **Ići u** steht bei Gebäuden: **Idem u pozorište**.'],
  t: [['Deutsch', 'Serbisch', 'Fall'], ['Fußball spielen', 'igrati fudbal', 'Akkusativ'], ['Gitarre spielen', 'svirati gitaru', 'Akkusativ'], ['zum Spiel gehen', 'ići na utakmicu', 'na + Akkusativ'], ['beim Spiel sein', 'biti na utakmici', 'na + Lokativ']],
}, `
slobodno vreme|die Freizeit|🎈|n
sport|der Sport|🏅|m
fudbal|der Fußball|⚽|m
košarka|der Basketball|🏀|f
odbojka|der Volleyball|🏐|f
tenis|das Tennis|🎾|m
trening|das Training|🏋️|m
utakmica|das Spiel (Sport)|🏟️|f
lopta|der Ball|⚽|f
ekipa|die Mannschaft|👥|f
pobediti|gewinnen, siegen|🏆
hobi|das Hobby|🎨|m
bioskop|das Kino|🎬|m
pozorište|das Theater|🎭|n
muzej|das Museum|🏛️|m
plaža|der Strand|🏖️|f
bazen|das Schwimmbad|🏊|m
gitara|die Gitarre|🎸|f
svirati|ein Instrument spielen|🎹
pesma|das Lied|🎶|f
ples|der Tanz|💃|m
žurka|die Party|🥳|f
fotografija|das Foto|📷|f`, `
Moj brat igra [košarku].|Mein Bruder spielt Basketball.|košarka,košarke,košarci
Da li [sviraš] gitaru?|Spielst du Gitarre?|sviram,svira,sviraju|Sviraš li gitaru
Večeras idemo na [utakmicu].|Heute Abend gehen wir zum Spiel.|utakmica,utakmice,utakmici|Idemo večeras na utakmicu
Naša ekipa je [pobedila].|Unsere Mannschaft hat gewonnen.|pobedio,pobedili,pobedilo
One treniraju dva puta [nedeljno].|Sie trainieren zweimal pro Woche. (nur Frauen)|nedelja,nedelju,nedelji
U subotu idem u [pozorište].|Am Samstag gehe ich ins Theater.|pozorišta,pozorištu,pozorištem|Idem u pozorište u subotu
Šta radiš u slobodno [vreme]?|Was machst du in deiner Freizeit?|vremena,vremenu,vremenom
Juče smo bili na [plaži].|Gestern waren wir am Strand.|plaža,plažu,plaže|Bili smo juče na plaži;Mi smo juče bili na plaži`);

/* Zusätzliche Wörter zu vorhandenen Themen */
const MORE = {
  pozdravi: `ćao|hi, tschüs|✌️
kako si?|wie geht es dir?|🙂
kako ste?|wie geht es Ihnen?|🙂
dobro sam|mir geht es gut|😊
drago mi je|freut mich|🤝
zovem se|ich heiße|🏷️
odakle si?|woher kommst du?|🌍
koliko imaš godina?|wie alt bist du?|🎂
hvala lepo|danke schön|🙏
nema na čemu|gern geschehen|😌
izvinite|entschuldigen Sie|😅
ne razumem|ich verstehe nicht|🤷
kako se kaže?|wie sagt man?|💬
dobrodošli|willkommen|🎉
srećno|viel Glück|🍀
vidimo se|bis bald|👋`,
  biti: `moj|mein|👤
tvoj|dein|👉
njegov|sein (Besitz)|👨
njen|ihr (einer Frau)|👩
naš|unser|👨‍👩‍👧
vaš|euer, Ihr|👥
njihov|ihr (mehrerer)|👥`,
  porodica: `roditelji|die Eltern|👫
beba|das Baby|👶|f
deca|die Kinder|🧒
ujak|der Onkel (Bruder der Mutter)|👨|m
stric|der Onkel (Bruder des Vaters)|👨|m
tetka|die Tante|👩|f
rođak|der Cousin, der Verwandte|👦|m
rođaka|die Cousine, die Verwandte|👧|f
unuk|der Enkel|👦|m
unuka|die Enkelin|👧|f
prijateljica|die Freundin|👭|f`,
  stvari: `stan|die Wohnung|🏢|m
kuhinja|die Küche|🍳|f
kupatilo|das Badezimmer|🛁|n
spavaća soba|das Schlafzimmer|🛏️|f
dnevna soba|das Wohnzimmer|🛋️|f
hodnik|der Flur|🚪|m
balkon|der Balkon|🌇|m
podrum|der Keller|🪜|m
pod|der Boden|🧹|m
plafon|die Zimmerdecke|💡|m
zid|die Wand|🧱|m
krevet|das Bett|🛏️|m
orman|der Schrank|🗄️|m
lampa|die Lampe|💡|f
ogledalo|der Spiegel|🪞|n
frižider|der Kühlschrank|🧊|m
veš mašina|die Waschmaschine|🧺|f`,
  hrana: `voće|das Obst|🍓|n
povrće|das Gemüse|🥦|n
banana|die Banane|🍌|f
paradajz|die Tomate|🍅|m
krastavac|die Gurke|🥒|m
luk|die Zwiebel|🧅|m
puter|die Butter|🧈|m
šećer|der Zucker|🍬|m
so|das Salz|🧂|f
pirinač|der Reis|🍚|m
testenina|die Nudeln|🍝|f
salata|der Salat|🥗|f
piletina|das Hähnchenfleisch|🍗|f
torta|die Torte|🎂|f
sladoled|das Speiseeis|🍦|m
čokolada|die Schokolade|🍫|f
sok|der Saft|🧃|m`,
  brojevi: `nula|null|0️⃣|f
jedanaest|elf|🔢
dvanaest|zwölf|🔢
trinaest|dreizehn|🔢
četrnaest|vierzehn|🔢
petnaest|fünfzehn|🔢
šesnaest|sechzehn|🔢
sedamnaest|siebzehn|🔢
osamnaest|achtzehn|🔢
devetnaest|neunzehn|🔢
trideset|dreißig|🔢
četrdeset|vierzig|🔢
pedeset|fünfzig|🔢
šezdeset|sechzig|🔢
sedamdeset|siebzig|🔢
osamdeset|achtzig|🔢
devedeset|neunzig|🔢
dvesta|zweihundert|🔢
hiljada|tausend|🔢|f
milion|die Million|🔢|m
pola|halb, die Hälfte|🌓`,
  boje: `siv|grau|🩶
smeđ|braun|🟤
roze|rosa|🌸
narandžast|orange|🟠
ljubičast|lila|🟣
zlatan|golden|🥇
srebrn|silbern|🥈
taman|dunkel|🌑
svetao|hell|☀️`,
  telo: `lice|das Gesicht|😊|n
nos|die Nase|👃|m
usta|der Mund|👄
kosa|das Haar|💇|f
vrat|der Hals|🧣|m
rame|die Schulter|💪|n
prst|der Finger|👆|m
koleno|das Knie|🦵|n
srce|das Herz|❤️|n
koža|die Haut|🧴|f
kost|der Knochen|🦴|f
mozak|das Gehirn|🧠|m
bol|der Schmerz|😣|m
recept|das Rezept|📋|m
temperatura|das Fieber, die Temperatur|🌡️|f
kašalj|der Husten|😷|m
prehlada|die Erkältung|🤧|f
alergija|die Allergie|🤧|f
apoteka|die Apotheke|💊|f
zdravlje|die Gesundheit|💚|n`,
  putovanje: `taksi|das Taxi|🚕|m
tramvaj|die Straßenbahn|🚊|m
metro|die U-Bahn|🚇|m
hotel|das Hotel|🏨|m
rezervacija|die Reservierung|📝|f
brod|das Schiff|🚢|m
blizu|nah|📍
daleko|weit|🔭`,
  kupovina: `supermarket|der Supermarkt|🛒|m
evro|der Euro|💶|m
dinar|der Dinar|💵|m
popust|der Rabatt|🏷️|m
kartica|die Karte (zum Bezahlen)|💳|f
gotovina|das Bargeld|💵|f
kesa|die Tüte|🛍️|f
koliko košta?|was kostet das?|💬`,
  posaoB: `preduzeće|das Unternehmen|🏢|n
kancelarija|das Büro|🖥️|f
projekat|das Projekt|📊|m
razgovor za posao|das Vorstellungsgespräch|🎤|m
veština|die Fähigkeit|🛠️|f
pauza|die Pause|☕|f
prekovremeni rad|die Überstunden|⏱️|m
penzija|die Rente|👴|f
učitelj|der Lehrer|🧑‍🏫|m
student|der Student|🎓|m
kuvar|der Koch|👨‍🍳|m
vozač|der Fahrer|🚚|m`,
  osecanja: `uzbuđen|aufgeregt|🤩
zbunjen|verwirrt|😕
stidljiv|schüchtern|😳
usamljen|einsam|🧍
zaljubljen|verliebt|😍
mislim da|ich denke, dass|🤔
slažem se|ich stimme zu|👍
sviđa mi se|es gefällt mir|❤️`,
  obicaji: `Srbija|Serbien|🇷🇸|f
Beograd|Belgrad|🏙️|m
srpski|serbisch|🗣️
ćirilica|die kyrillische Schrift|🔡|f
latinica|die lateinische Schrift|🔤|f
rakija|der Schnaps|🥃|f
ćevapi|die Ćevapčići|🍢
burek|der Burek (Blätterteig)|🥐|m
kajmak|der Kajmak (Rahm)|🧀|m
manastir|das Kloster|⛪|m`,
};
for (const id in MORE) UNITS.find(u => u.id === id).more = MORE[id].split('\n').map(l => { const [s, d, e = '', g = ''] = l.split('|'); return { sr: s, de: d, e, g }; });
for (const u of UNITS) u.all = [...u.words, ...(u.more || [])];

/* Bereiche mit ihren Themen: id|Bild|Titel */
const AREAS = [
  ['start', '👋', 'Erste Schritte', `pozdravi|👋|Begrüßen und kennenlernen
biti|👤|Personen: ich, du, mein, dein
pitanja|❓|Fragen stellen
reci|🔤|Kleine wichtige Wörter
brojevi|🔢|Zahlen und Uhrzeit
tage|📅|Tage und Monate
glagoli1|⚡|Wichtige Verben, Teil 1
glagoli2|⚡|Wichtige Verben, Teil 2`],
  ['alltag', '🏠', 'Alltag und Zuhause', `porodica|👨‍👩‍👧|Familie
stvari|🏠|Haus und Wohnung
danas|⏰|Tagesablauf
svakidan|🔄|Verben für jeden Tag
hrana|🍞|Essen und Trinken
restoran|🍽️|Im Restaurant
kupovina|🛍️|Einkaufen
odeca|👕|Kleidung
telo|🩺|Körper und Gesundheit`],
  ['welt', '✈️', 'Unterwegs und Natur', `grad|🏙️|In der Stadt
putovanje|✈️|Reisen und Verkehr
kretanje|🚶|Wege beschreiben
vremenska|🌦️|Wetter und Jahreszeiten
priroda|🌿|Natur und Tiere
uzrok|♻️|Umwelt`],
  ['leben', '💬', 'Menschen und Leben', `boje|🎨|Farben und Aussehen
osobine|✨|Eigenschaften
osecanja|😊|Gefühle und Meinung
slobodno|⚽|Freizeit und Sport
posaoB|💼|Arbeit und Ausbildung
obicaji|🇷🇸|Serbien und Bräuche`],
  ['gesellschaft', '📰', 'Gesellschaft und Sprache', `mediji|📰|Nachrichten und Politik
brojnik|📊|Mengen und Statistik
davno|🏰|Geschichte
stil|✉️|Briefe und Ämter
debata|⚖️|Diskutieren
idiomi|🐘|Redewendungen
cestice|💭|Füllwörter und Zwischentöne`],
  ['grammatik', '🧩', 'Grammatik', `juce|⏪|Vergangenheit
isao|⏪|Vergangenheit: besondere Formen
sutra|⏩|Zukunft
modali|💪|Können, müssen, wollen, dürfen
dativ|🎁|Mir und dir: der Dativ
imperativ|📣|Bitten und auffordern
vid|✅|Der Verbalaspekt
kondicional|🌠|Würde und hätte
koji|🔗|Relativsätze
veznici|🔗|Sätze verbinden
neupravni|🗨️|Indirekte Rede
futurdva|⏳|Futur II und Bedingungen
prilozi|🎧|Zwei Handlungen in einem Satz
svoj|🪞|svoj, sebe und sam
aorist|📜|Der Aorist
irealno|🤷|Was wäre gewesen, wenn
enklitike|🔀|Reihenfolge der Kurzformen
prefiksi|🧱|Vorsilben bei Verben`],
].map(([id, e, de, l]) => ({ id, e, de, units: l.split('\n').map(x => { const [i, em, t] = x.split('|'), u = UNITS.find(q => q.id === i); u.e = em; u.t = t; u.area = id; return u; }) }));
