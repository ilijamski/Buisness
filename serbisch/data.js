/* Kursinhalt: Standardserbisch (Ekavisch), Erklärungen auf Deutsch.
   Wörter:  serbisch|deutsch|Bild|Genus
   Sätze:   serbisch mit [Lücke]|deutsch|falsche Formen|weitere richtige Lösungen (mit ; getrennt)
   (Mann)/(Frau) hinter dem Deutschen legt fest, wer spricht, und damit auch die Stimme. */
const UNITS = [];
const U = (id, level, sr, de, rules, words, sents) => UNITS.push({
  id, level, sr, de, rules,
  words: words.trim().split('\n').map(l => { const [s, d, e = '', g = ''] = l.trim().split('|'); return { sr: s, de: d, e, g }; }),
  sents: sents.trim().split('\n').map(l => {
    const [s, d, x = '', a = ''] = l.trim().split('|');
    const m = s.match(/\[(.+?)\]/);
    return { sr: s.replace(/[\[\]]/g, ''), de: d, gap: m ? m[1] : '', pre: m ? s.slice(0, m.index) : '', post: m ? s.slice(m.index + m[0].length) : '', x: x.split(',').filter(Boolean), alt: a.split(';').filter(Boolean) };
  }),
});

/* ───────────── A1 ───────────── */
U('pozdravi', 'A1', 'Pozdravi', 'Begrüßen und vorstellen', {
  h: 'Serbisch liest man, wie man es schreibt',
  p: ['Jeder Buchstabe hat genau einen Laut, stumme Buchstaben gibt es nicht. Wenn du die Sonderzeichen kannst, kannst du jedes Wort lesen.', '**r** kann eine Silbe tragen: **Srbija**, **crn**. **h** ist immer hörbar, auch vor anderen Buchstaben: **hvala**.'],
  t: [['Buchstabe', 'klingt wie', 'Beispiel'], ['č', 'tsch in „Matsch“, hart', 'čaj'], ['ć', 'tch in „Brötchen“, weich', 'noć'], ['dž', 'dsch in „Dschungel“', 'džep'], ['đ', 'weiches dj, fast „dsch“', 'doviđenja'], ['š', 'sch', 'šta'], ['ž', 'j in „Journal“', 'žena'], ['c', 'z in „Zug“', 'cena'], ['z', 's in „Sonne“', 'zdravo'], ['v', 'w in „Wasser“', 'voda'], ['lj / nj', 'li in „Familie“ / gn in „Champagner“', 'prijatelj, konj']],
}, `
zdravo|hallo|👋
dobro jutro|guten Morgen|🌅
dobar dan|guten Tag|☀️
dobro veče|guten Abend|🌆
laku noć|gute Nacht|🌙
doviđenja|auf Wiedersehen|🚪
hvala|danke|💐
molim|bitte|🤲
izvini|entschuldige|😅
da|ja|👍
ne|nein|👎
prijatelj|der Freund|🧑‍🤝‍🧑|m`, `
Zdravo, ja [sam] Ana.|Hallo, ich bin Ana.|si,je,smo
Kako [si]?|Wie geht es dir?|sam,je,su
Dobro [sam], hvala.|Mir geht es gut, danke.|si,je,ste
Kako [ste], gospodine Petroviću?|Wie geht es Ihnen, Herr Petrović?|si,je,sam
Kako se [zoveš]?|Wie heißt du?|zovem,zove,zovu
[Zovem] se Marko.|Ich heiße Marko.|Zoveš,Zove,Zovu|Ja se zovem Marko
Ona se [zove] Milica.|Sie heißt Milica.|zovem,zoveš,zovu
On je iz [Srbije], a ona je iz Nemačke.|Er ist aus Serbien und sie ist aus Deutschland.|Srbija,Srbiju,Srbiji
Drago mi [je].|Freut mich.|sam,si,su
Vidimo se [sutra]!|Wir sehen uns morgen!|juče,danas,sada`);

U('biti', 'A1', 'Ja sam, ti si', 'Sein: das wichtigste Verb', {
  h: 'biti: sein',
  p: ['Die kurzen Formen stehen nie am Satzanfang: **Ja sam umoran** oder **Umoran sam**, aber nie „Sam umoran“.', 'Serbisch unterscheidet auch im Plural das Geschlecht: **oni** sind Männer oder gemischte Gruppen, **one** nur Frauen. Adjektive passen sich an: **umoran** (m), **umorna** (f), **umorno** (n), **umorni** (Männer), **umorne** (Frauen).'],
  t: [['Person', 'bejaht', 'verneint'], ['ja', 'sam', 'nisam'], ['ti', 'si', 'nisi'], ['on / ona / ono', 'je', 'nije'], ['mi', 'smo', 'nismo'], ['vi', 'ste', 'niste'], ['oni / one', 'su', 'nisu']],
}, `
ja|ich
ti|du
on|er
ona|sie (eine Frau)
ono|es
mi|wir
vi|ihr, Sie
oni|sie (Männer oder gemischt)
one|sie (nur Frauen)
umoran|müde|😴
srećan|glücklich|😊
gladan|hungrig|🍽️
spreman|bereit|🎒`, `
Ja [sam] umoran.|Ich bin müde. (Mann)|si,je,smo|Umoran sam
Ja sam [umorna].|Ich bin müde. (Frau)|umoran,umorno,umorni|Umorna sam
Ti [si] moj prijatelj.|Du bist mein Freund.|sam,je,ste
On [je] student, a ona je lekarka.|Er ist Student und sie ist Ärztin.|si,su,sam
Dete je umorno. Ono [je] gladno.|Das Kind ist müde. Es ist hungrig.|si,su,sam
Mi [smo] iz Austrije.|Wir sind aus Österreich.|ste,su,sam
Vi [ste] veoma ljubazni.|Ihr seid sehr freundlich.|si,smo,su
Oni [su] srećni.|Sie sind glücklich. (gemischte Gruppe)|ste,je,smo
One su [srećne].|Sie sind glücklich. (nur Frauen)|srećni,srećna,srećno
Ja [nisam] gladna.|Ich bin nicht hungrig. (Frau)|nisi,nije,nisu|Nisam gladna
[Jesi] li spreman?|Bist du bereit? (zu einem Mann)|Jesam,Jeste,Jesu
One [nisu] kod kuće.|Sie sind nicht zu Hause. (nur Frauen)|nije,niste,nisi`);

U('porodica', 'A1', 'Moja porodica', 'Familie und mein, dein, sein', {
  h: 'Drei Geschlechter, am Ende erkennbar',
  p: ['Du brauchst keinen Artikel zu lernen, denn Serbisch hat keinen. Das Geschlecht verrät meist der letzte Buchstabe: Konsonant ist männlich (**brat**), **-a** weiblich (**sestra**), **-o / -e** sächlich (**dete**).', 'Ausnahme: **tata** und **deda** enden auf -a, sind aber männlich: **moj tata**.'],
  t: [['', 'brat (m)', 'sestra (f)', 'dete (n)'], ['mein', 'moj', 'moja', 'moje'], ['dein', 'tvoj', 'tvoja', 'tvoje'], ['sein', 'njegov', 'njegova', 'njegovo'], ['ihr (eine Frau)', 'njen', 'njena', 'njeno'], ['unser', 'naš', 'naša', 'naše'], ['euer / Ihr', 'vaš', 'vaša', 'vaše'], ['ihr (mehrere)', 'njihov', 'njihova', 'njihovo']],
}, `
porodica|die Familie|👨‍👩‍👧‍👦|f
majka|die Mutter|👩|f
otac|der Vater|👨|m
brat|der Bruder|👦|m
sestra|die Schwester|👧|f
sin|der Sohn|🧒|m
ćerka|die Tochter|👧🏽|f
dete|das Kind|👶|n
baba|die Oma|👵|f
deda|der Opa|👴|m
žena|die Frau|💁‍♀️|f
muž|der Ehemann|🤵|m`, `
Ovo je [moja] majka.|Das ist meine Mutter.|moj,moje,moji
[Moj] otac se zove Dragan.|Mein Vater heißt Dragan.|Moja,Moje,Moju
Da li je ovo [tvoje] dete?|Ist das dein Kind?|tvoj,tvoja,tvoji|Je li ovo tvoje dete
[Njegova] sestra je lekarka.|Seine Schwester ist Ärztin.|Njegov,Njegovo,Njena
[Njen] brat živi u Beču.|Ihr Bruder lebt in Wien. (Bruder einer Frau)|Njena,Njegov,Njeno
[Naša] baba ima osamdeset godina.|Unsere Oma ist achtzig Jahre alt.|Naš,Naše,Naši
Da li je [vaš] sin kod kuće?|Ist euer Sohn zu Hause?|vaša,vaše,vaši|Je li vaš sin kod kuće
[Njihova] ćerka ide u školu.|Ihre Tochter geht zur Schule. (Tochter der beiden)|Njihov,Njihovo,Njegov
Moj [deda] nije star.|Mein Opa ist nicht alt.|baba,sestra,majka
Dete je malo, ono [ima] dve godine.|Das Kind ist klein, es ist zwei Jahre alt.|imam,imaš,imaju
Mi [imamo] veliku porodicu.|Wir haben eine große Familie.|imate,imaju,imam|Imamo veliku porodicu`);

U('stvari', 'A1', 'U kući', 'Dinge im Haus, es gibt', {
  h: 'ima und nema: es gibt, es gibt nicht',
  p: ['**Ima** heißt „es gibt“, **nema** „es gibt nicht“. Nach **nema** steht der Genitiv: männlich/sächlich **-a**, weiblich **-e**: **nema hleba**, **nema vode**.', '**Ovo je …** heißt „Das ist …“ und passt immer, egal welches Geschlecht folgt. Vor dem Nomen wird angepasst: **ovaj sto**, **ova soba**, **ovo dete**.'],
  t: [['', 'hier', 'dort bei dir'], ['m', 'ovaj sto', 'taj sto'], ['f', 'ova soba', 'ta soba'], ['n', 'ovo selo', 'to selo']],
}, `
kuća|das Haus|🏠|f
soba|das Zimmer|🛏️|f
sto|der Tisch|🪵|m
stolica|der Stuhl|🪑|f
vrata|die Tür|🚪
prozor|das Fenster|🪟|m
ključ|der Schlüssel|🔑|m
knjiga|das Buch|📖|f
telefon|das Telefon|📱|m
torba|die Tasche|👜|f
pas|der Hund|🐕|m
mačka|die Katze|🐈|f`, `
Šta je ovo? Ovo [je] ključ.|Was ist das? Das ist ein Schlüssel.|su,sam,si
[Ova] soba je velika.|Dieses Zimmer ist groß.|Ovaj,Ovo,Ovi
[Ovaj] sto je nov.|Dieser Tisch ist neu.|Ova,Ovo,Ove
Gde [je] moj telefon?|Wo ist mein Telefon?|su,si,ste
Gde [su] ključevi?|Wo sind die Schlüssel?|je,si,sam
U sobi [ima] jedan prozor.|Im Zimmer gibt es ein Fenster.|imam,imaju,je
U kući [nema] hleba.|Im Haus gibt es kein Brot.|nije,nisu,nemam
Ona ima psa, a on [ima] mačku.|Sie hat einen Hund und er hat eine Katze.|imam,imaju,imaš
Pas je na [stolici].|Der Hund ist auf dem Stuhl.|stolica,stolicu,stolice
To [nije] moja torba.|Das ist nicht meine Tasche.|nisam,nisu,nema
Vrata [su] otvorena.|Die Tür ist offen.|je,smo,ste`);

U('glagoli1', 'A1', 'Čitam, čitaš, čita', 'Verben auf -am', {
  h: 'Verben auf -am: immer dasselbe Muster',
  p: ['Die Endung zeigt schon, wer handelt. Darum lässt man **ja**, **ti**, **mi**, **vi** meistens weg: **Čitam** genügt. Bei **on / ona / ono** nennt man die Person, wenn unklar ist, wer gemeint ist.', 'Verneint wird mit **ne** davor: **ne čitam**. Nur drei Verben verschmelzen: **nemam**, **neću**, **nisam**.'],
  t: [['Person', 'Endung', 'čitati'], ['ja', '-m', 'čitam'], ['ti', '-š', 'čitaš'], ['on / ona / ono', '–', 'čita'], ['mi', '-mo', 'čitamo'], ['vi', '-te', 'čitate'], ['oni / one', '-ju', 'čitaju']],
}, `
čitati|lesen|📖
gledati|schauen|👀
slušati|hören, zuhören|🎧
imati|haben|🤲
znati|wissen, kennen|💡
kuvati|kochen|🍳
spavati|schlafen|😴
igrati|spielen, tanzen|💃
pevati|singen|🎤
čekati|warten|⏳
muzika|die Musik|🎵|f
novine|die Zeitung|📰`, `
Ja [čitam] knjigu.|Ich lese ein Buch.|čitaš,čita,čitaju|Čitam knjigu
Šta ti [gledaš]?|Was schaust du?|gledam,gleda,gledaju|Šta gledaš
On [sluša] muziku.|Er hört Musik.|slušam,slušaš,slušaju
Ona [peva] veoma lepo.|Sie singt sehr schön.|pevam,pevaš,pevaju
Dete [spava]. Ono je umorno.|Das Kind schläft. Es ist müde.|spavam,spavaš,spavaju
Mi [kuvamo] ručak.|Wir kochen das Mittagessen.|kuvate,kuvaju,kuvam|Kuvamo ručak
Vi [čekate] autobus.|Ihr wartet auf den Bus.|čekamo,čekaju,čekaš|Čekate autobus
Oni [igraju] fudbal.|Sie spielen Fußball. (gemischte Gruppe)|igramo,igrate,igra
One [čitaju] novine.|Sie lesen Zeitung. (nur Frauen)|čitamo,čitate,čita
Ja [nemam] vremena.|Ich habe keine Zeit.|nemaš,nema,nisam|Nemam vremena
Da li [znaš] njenog brata?|Kennst du ihren Bruder?|znam,zna,znaju|Znaš li njenog brata
Ne [znam] gde je on.|Ich weiß nicht, wo er ist.|znaš,zna,znaju|Ja ne znam gde je on`);

U('glagoli2', 'A1', 'Govorim i pijem', 'Verben auf -im und -em', {
  h: 'Zwei weitere Muster: -im und -em',
  p: ['Nur die Form mit **oni / one** musst du dir extra merken: **-im** wird zu **-e** (**govore**), **-em** wird zu **-u** (**piju**).', 'Manche Verben ändern den Stamm: **pisati → pišem**, **jesti → jedem**, **ići → idem**. Lerne deshalb Infinitiv und Ich-Form immer zusammen.'],
  t: [['Person', 'govoriti', 'piti', 'ići'], ['ja', 'govorim', 'pijem', 'idem'], ['ti', 'govoriš', 'piješ', 'ideš'], ['on / ona / ono', 'govori', 'pije', 'ide'], ['mi', 'govorimo', 'pijemo', 'idemo'], ['vi', 'govorite', 'pijete', 'idete'], ['oni / one', 'govore', 'piju', 'idu']],
}, `
govoriti|sprechen|🗣️
raditi|arbeiten, tun|🛠️
učiti|lernen|📚
voleti|lieben, mögen|❤️
živeti|leben, wohnen|🏡
piti|trinken|🥤
jesti|essen|🍴
pisati|schreiben|✍️
ići|gehen|🚶
trčati|laufen, rennen|🏃
jezik|die Sprache|💬|m
posao|die Arbeit, der Job|💼|m`, `
Ja [govorim] nemački i malo srpski.|Ich spreche Deutsch und ein bisschen Serbisch.|govoriš,govori,govore|Govorim nemački i malo srpski
Gde ti [radiš]?|Wo arbeitest du?|radim,radi,rade|Gde radiš
Ona [uči] srpski jezik.|Sie lernt die serbische Sprache.|učim,učiš,uče
On [voli] kafu.|Er mag Kaffee.|volim,voliš,vole
Dete [pije] mleko.|Das Kind trinkt Milch.|pijem,piješ,piju
Ono [trči] brže od mene.|Es läuft schneller als ich.|trčim,trčiš,trče
Mi [živimo] u Nemačkoj.|Wir leben in Deutschland.|živite,žive,živim|Živimo u Nemačkoj
Šta [jedete]?|Was esst ihr?|jedemo,jedu,jedeš|Šta vi jedete
Oni [idu] na posao.|Sie gehen zur Arbeit. (gemischte Gruppe)|idemo,idete,ide
One [pišu] poruke.|Sie schreiben Nachrichten. (nur Frauen)|pišemo,pišete,piše
Ja ne [pijem] pivo.|Ich trinke kein Bier.|piješ,pije,piju|Ne pijem pivo
Moji roditelji [govore] srpski.|Meine Eltern sprechen Serbisch.|govori,govorimo,govorite`);

U('hrana', 'A1', 'Hrana i piće', 'Essen, Trinken und der Akkusativ', {
  h: 'Akkusativ: wen oder was?',
  p: ['Nach Verben wie **jesti**, **piti**, **voleti**, **imati** steht der Akkusativ. Weibliche Wörter ändern **-a** zu **-u**: **kafa → pijem kafu**.', 'Männliche Dinge bleiben gleich (**vidim sto**), aber lebende männliche Wesen bekommen **-a**: **vidim brata**, **imam psa**. Sächliche bleiben gleich.'],
  t: [['', 'Nominativ', 'Akkusativ'], ['weiblich', 'kafa, voda', 'kafu, vodu'], ['männlich, Ding', 'sir, hleb', 'sir, hleb'], ['männlich, lebendig', 'brat, pas', 'brata, psa'], ['sächlich', 'mleko, jaje', 'mleko, jaje']],
}, `
hleb|das Brot|🍞|m
voda|das Wasser|💧|f
kafa|der Kaffee|☕|f
čaj|der Tee|🍵|m
mleko|die Milch|🥛|n
sir|der Käse|🧀|m
meso|das Fleisch|🥩|n
jabuka|der Apfel|🍎|f
jaje|das Ei|🥚|n
supa|die Suppe|🍲|f
riba|der Fisch|🐟|f
krompir|die Kartoffel|🥔|m`, `
Ja pijem [kafu] bez šećera.|Ich trinke Kaffee ohne Zucker.|kafa,kafe,kafi|Pijem kafu bez šećera
Ona jede [jabuku].|Sie isst einen Apfel.|jabuka,jabuke,jabuci
On voli [sir] i hleb.|Er mag Käse und Brot.|sira,siru,sirom
Da li [hoćeš] čaj?|Möchtest du Tee?|hoću,hoće,hoćemo|Hoćeš li čaj
Mi [jedemo] ribu petkom.|Wir essen freitags Fisch.|jedete,jedu,jedem|Jedemo ribu petkom;Petkom jedemo ribu
Dete pije [vodu], ono ne voli sok.|Das Kind trinkt Wasser, es mag keinen Saft.|voda,vode,vodi
Vi ne [jedete] meso?|Ihr esst kein Fleisch?|jedemo,jedu,jedeš|Ne jedete meso
Oni [kupuju] krompir na pijaci.|Sie kaufen Kartoffeln auf dem Markt. (gemischte Gruppe)|kupuje,kupujemo,kupujete
Baba kuva [supu].|Oma kocht Suppe.|supa,supe,supi
Vidim tvog [brata].|Ich sehe deinen Bruder.|brat,bratu,bratom|Ja vidim tvog brata
Ova supa je [ukusna].|Diese Suppe ist lecker.|ukusan,ukusno,ukusni`);

U('brojevi', 'A1', 'Brojevi i vreme', 'Zahlen und Uhrzeit', {
  h: 'Nach Zahlen ändert sich das Nomen',
  p: ['Nach **1** steht die Einzahl: **jedan sat**. Nach **2, 3, 4** steht der Genitiv Singular: **dva sata**. Ab **5** steht der Genitiv Plural: **pet sati**.', '**dva** ist männlich und sächlich, **dve** weiblich: **dva brata**, **dve sestre**. Bei 21, 22 … zählt die letzte Ziffer: **dvadeset jedan sat**.'],
  t: [['', 'sat (Stunde)', 'godina (Jahr)', 'dan (Tag)'], ['1', 'jedan sat', 'jedna godina', 'jedan dan'], ['2–4', 'dva sata', 'dve godine', 'tri dana'], ['ab 5', 'pet sati', 'pet godina', 'pet dana']],
}, `
jedan|eins|1️⃣
dva|zwei|2️⃣
tri|drei|3️⃣
četiri|vier|4️⃣
pet|fünf|5️⃣
šest|sechs|6️⃣
sedam|sieben|7️⃣
osam|acht|8️⃣
devet|neun|9️⃣
deset|zehn|🔟
dvadeset|zwanzig
sto|hundert|💯
sat|die Stunde, die Uhr|⏰|m
dan|der Tag|📅|m`, `
Koliko je [sati]?|Wie spät ist es?|sat,sata,sate
Sada je pet [sati].|Jetzt ist es fünf Uhr.|sat,sata,sate
Imam dva [brata].|Ich habe zwei Brüder.|brat,braće,brate|Ja imam dva brata
Ona ima [dve] sestre.|Sie hat zwei Schwestern.|dva,dvoje,drugi
On ima dvadeset [godina].|Er ist zwanzig Jahre alt.|godinama,godine,godinu
Dete ima tri [godine].|Das Kind ist drei Jahre alt.|godina,godinu,godini
Voz polazi u [osam] sati.|Der Zug fährt um acht Uhr ab.|osmi,osmo,osma
Koliko [koštaju] ove jabuke?|Wie viel kosten diese Äpfel?|košta,koštam,koštate
Mi radimo pet [dana] nedeljno.|Wir arbeiten fünf Tage pro Woche.|dan,dani,danu|Radimo pet dana nedeljno
Čekam te već jedan [sat].|Ich warte schon eine Stunde auf dich.|sati,sata,satu|Ja te čekam već jedan sat
Oni imaju četiri [deteta].|Sie haben vier Kinder. (gemischte Gruppe)|dete,deca,detetu|Oni imaju četvoro dece`);

U('grad', 'A1', 'U gradu', 'In der Stadt: wo und wohin?', {
  h: 'Wo? Lokativ. Wohin? Akkusativ.',
  p: ['Nach **u** (in) und **na** (auf, an) entscheidet die Frage. **Gde?** (wo) verlangt den Lokativ, **kuda?** (wohin) den Akkusativ. Das ist wie im Deutschen: „in der Schule“ gegen „in die Schule“.', 'Zu Hause heißt **kod kuće**, nach Hause **kući**. Beides ohne **u**.'],
  t: [['', 'Gde si? (wo)', 'Kuda ideš? (wohin)'], ['škola', 'u školi', 'u školu'], ['grad', 'u gradu', 'u grad'], ['pijaca', 'na pijaci', 'na pijacu'], ['more', 'na moru', 'na more']],
}, `
grad|die Stadt|🏙️|m
ulica|die Straße|🛣️|f
škola|die Schule|🏫|f
prodavnica|das Geschäft|🏪|f
pijaca|der Markt|🧺|f
bolnica|das Krankenhaus|🏥|f
crkva|die Kirche|⛪|f
most|die Brücke|🌉|m
reka|der Fluss|🏞️|f
levo|links|⬅️
desno|rechts|➡️
pravo|geradeaus|⬆️`, `
Ja živim u [gradu].|Ich wohne in der Stadt.|grad,grada,gradom|Živim u gradu
Ti ideš u [grad].|Du gehst in die Stadt.|gradu,grada,gradom|Ideš u grad
On radi u [bolnici].|Er arbeitet im Krankenhaus.|bolnica,bolnicu,bolnice
Ona ide u [školu].|Sie geht in die Schule.|škola,školi,škole
Dete je u [školi].|Das Kind ist in der Schule.|škola,školu,škole
Mi smo na [pijaci].|Wir sind auf dem Markt.|pijaca,pijacu,pijace|Na pijaci smo
Kuda [idete]?|Wohin geht ihr?|idemo,idu,ideš|Kuda vi idete
Oni idu [kući].|Sie gehen nach Hause. (gemischte Gruppe)|kuća,kuću,kod kuće
One su kod [kuće].|Sie sind zu Hause. (nur Frauen)|kuća,kući,kuću
Idite pravo, pa [levo].|Gehen Sie geradeaus und dann links.|levi,leva,levu
Beograd leži na dve [reke].|Belgrad liegt an zwei Flüssen.|reka,reku,rekama
Izvinite, gde je [most]?|Entschuldigung, wo ist die Brücke?|mosta,mostu,mostom`);

U('pitanja', 'A1', 'Ko, šta, gde?', 'Fragen stellen', {
  h: 'Zwei Arten, eine Ja/Nein-Frage zu stellen',
  p: ['**Da li** vor den normalen Satz: **Da li govoriš srpski?** Oder Verb nach vorn plus **li**: **Govoriš li srpski?** Beides ist richtig, die zweite Form klingt etwas kürzer und schriftlicher.', '**Gde** fragt nach dem Ort, **kuda** nach dem Ziel, **odakle** nach der Herkunft. **Čiji** (wessen) richtet sich nach dem Gegenstand: **čiji pas**, **čija torba**, **čije dete**.'],
  t: [['Serbisch', 'Deutsch', 'Serbisch', 'Deutsch'], ['ko', 'wer', 'zašto', 'warum'], ['šta', 'was', 'kako', 'wie'], ['gde', 'wo', 'koliko', 'wie viel'], ['kada', 'wann', 'koji', 'welcher'], ['odakle', 'woher', 'čiji', 'wessen']],
}, `
ko|wer|👤
šta|was|❓
gde|wo|📍
kuda|wohin|🧭
odakle|woher|🌍
kada|wann|📆
zašto|warum|🤔
kako|wie
koliko|wie viel|🔢
čiji|wessen
zato što|weil
pitanje|die Frage|🙋|n`, `
[Ko] je ona?|Wer ist sie?|Šta,Gde,Kada
[Šta] radiš večeras?|Was machst du heute Abend?|Ko,Gde,Čiji|Šta ti radiš večeras
[Odakle] ste vi?|Woher kommt ihr?|Kuda,Gde,Kada|Odakle ste
[Kada] počinje film?|Wann beginnt der Film?|Ko,Čiji,Kuda
[Zašto] on ne jede?|Warum isst er nicht?|Ko,Kuda,Čiji
Ne jede [zato što] nije gladan.|Er isst nicht, weil er nicht hungrig ist.|zašto,da li,koliko|On ne jede zato što nije gladan;Ne jede jer nije gladan
[Čija] je ovo torba?|Wessen Tasche ist das?|Čiji,Čije,Ko
Da li [govorite] nemački?|Sprechen Sie Deutsch?|govorim,govori,govore|Govorite li nemački
[Koliko] to košta?|Wie viel kostet das?|Ko,Kuda,Čiji
[Kuda] idu tvoji prijatelji?|Wohin gehen deine Freunde?|Ko,Šta,Čiji
Znaš li [gde] ona radi?|Weißt du, wo sie arbeitet?|ko,čiji,kuda|Da li znaš gde ona radi`);

U('danas', 'A1', 'Moj dan', 'Tagesablauf und das Wörtchen se', {
  h: 'se steht an zweiter Stelle',
  p: ['Reflexive Verben haben immer **se**, für alle Personen gleich: **budim se**, **budiš se**, **budi se**. Es heißt also nie „mich, dich, sich“.', 'Kurze Wörter wie **se**, **sam**, **ću**, **mi**, **ga** rutschen an die zweite Stelle im Satz: **Ja se budim rano** oder **Budim se rano**, aber **Svako jutro se budim rano**.'],
  t: [['Person', 'buditi se: aufwachen'], ['ja', 'budim se'], ['ti', 'budiš se'], ['on / ona / ono', 'budi se'], ['mi', 'budimo se'], ['vi', 'budite se'], ['oni / one', 'bude se']],
}, `
jutro|der Morgen|🌅|n
podne|der Mittag|🕛|n
veče|der Abend|🌇
noć|die Nacht|🌃|f
doručak|das Frühstück|🥐|m
ručak|das Mittagessen|🍝|m
večera|das Abendessen|🍽️|f
buditi se|aufwachen|⏰
tuširati se|duschen|🚿
odmarati se|sich ausruhen|🛋️
uvek|immer
nikad|nie
često|oft`, `
Ja se [budim] u sedam sati.|Ich wache um sieben Uhr auf.|budiš,budi,bude|Budim se u sedam sati
Kada se ti [budiš]?|Wann wachst du auf?|budim,budi,bude|Kada se budiš
On se [tušira] svako jutro.|Er duscht jeden Morgen.|tuširam,tuširaš,tuširaju|On se svako jutro tušira
Ona [uvek] doručkuje kod kuće.|Sie frühstückt immer zu Hause.|nikad,juče,pravo
Dete se [igra] u parku.|Das Kind spielt im Park.|igram,igraš,igraju
Posle ručka [se] odmaramo.|Nach dem Mittagessen ruhen wir uns aus.|sam,ga,mi|Posle ručka se mi odmaramo
Vi [nikad] ne spavate popodne.|Ihr schlaft nie am Nachmittag.|uvek,često,sutra|Nikad ne spavate popodne
Oni [večeraju] u osam.|Sie essen um acht zu Abend. (gemischte Gruppe)|večera,večeramo,večerate
Uveče one [gledaju] seriju.|Abends schauen sie eine Serie. (nur Frauen)|gleda,gledamo,gledate|One uveče gledaju seriju
[Često] pijem kafu ujutru.|Ich trinke morgens oft Kaffee.|Nikad,Pravo,Koliko|Ujutru često pijem kafu`);

U('boje', 'A1', 'Boje i opisi', 'Farben und Beschreibungen', {
  h: 'Adjektive passen sich dem Nomen an',
  p: ['Männlich endet auf Konsonant oder **-i**, weiblich auf **-a**, sächlich auf **-o** oder **-e**. Im Plural: Männer **-i**, Frauen **-e**, sächlich **-a**.', 'Achte auf das verschwindende **a**: **dobar → dobra**, **umoran → umorna**. Und auf **l → o** am Wortende: **beo → bela**, **debeo → debela**.'],
  t: [['', 'm', 'f', 'n', 'Plural m / f'], ['groß', 'veliki', 'velika', 'veliko', 'veliki / velike'], ['gut', 'dobar', 'dobra', 'dobro', 'dobri / dobre'], ['weiß', 'beo', 'bela', 'belo', 'beli / bele'], ['blau', 'plav', 'plava', 'plavo', 'plavi / plave']],
}, `
crven|rot|🔴
plav|blau|🔵
zelen|grün|🟢
žut|gelb|🟡
beo|weiß|⚪
crn|schwarz|⚫
veliki|groß|🐘
mali|klein|🐜
nov|neu|✨
star|alt|🏚️
lep|schön|🌹
visok|hoch, groß (Person)|🗼`, `
Moj auto je [crven].|Mein Auto ist rot.|crvena,crveno,crveni
Njena haljina je [plava].|Ihr Kleid ist blau. (Kleid einer Frau)|plav,plavo,plavi
Nebo je [plavo].|Der Himmel ist blau.|plav,plava,plave
On je [visok], a ona je niska.|Er ist groß und sie ist klein.|visoka,visoko,visoki
To je [dobra] ideja.|Das ist eine gute Idee.|dobar,dobro,dobri
Dete je malo, ali [pametno].|Das Kind ist klein, aber klug.|pametan,pametna,pametni
Naši prijatelji su [dobri] ljudi.|Unsere Freunde sind gute Menschen.|dobar,dobre,dobra
Njene sestre su [lepe].|Ihre Schwestern sind schön. (Schwestern einer Frau)|lepi,lepa,lepo
Kupujem [novu] torbu.|Ich kaufe eine neue Tasche.|nova,nov,nove|Ja kupujem novu torbu
Imate li [belo] vino?|Haben Sie Weißwein?|beo,bela,beli|Da li imate belo vino
Ovo selo je [staro].|Dieses Dorf ist alt.|star,stara,stari`);

/* ───────────── A2 ───────────── */
U('juce', 'A2', 'Šta je bilo juče?', 'Vergangenheit: das Perfekt', {
  h: 'Perfekt: sam, si, je + Partizip',
  p: ['Partizip bilden: **-ti** weg, Endung dran. **raditi → radio, radila, radilo**. Es richtet sich nach dem Geschlecht der handelnden Person. Ein Mann sagt **radio sam**, eine Frau **radila sam**.', 'Ohne Pronomen steht das Partizip vorn: **Radio sam**. Verneint mit **nisam**: **Nisam radio**.'],
  t: [['Person', 'Mann / Männer', 'Frau / Frauen'], ['ja', 'radio sam', 'radila sam'], ['ti', 'radio si', 'radila si'], ['on / ona', 'on je radio', 'ona je radila'], ['ono', 'ono je radilo', ''], ['mi', 'radili smo', 'radile smo'], ['vi', 'radili ste', 'radile ste'], ['oni / one', 'oni su radili', 'one su radile']],
}, `
juče|gestern|⏪
sinoć|gestern Abend|🌃
prošle nedelje|letzte Woche|📆
već|schon
film|der Film|🎬|m
koncert|das Konzert|🎸|m
vikend|das Wochenende|🏖️|m
rođendan|der Geburtstag|🎂|m
poklon|das Geschenk|🎁|m
dobiti|bekommen|📬
kupiti|kaufen|🛍️
ostati|bleiben|🧍`, `
Juče sam [radio] ceo dan.|Gestern habe ich den ganzen Tag gearbeitet. (Mann)|radila,radilo,radili|Ja sam juče radio ceo dan
Juče sam [radila] ceo dan.|Gestern habe ich den ganzen Tag gearbeitet. (Frau)|radio,radilo,radili|Ja sam juče radila ceo dan
Da li si [gledala] taj film?|Hast du diesen Film gesehen? (zu einer Frau)|gledao,gledalo,gledali|Jesi li gledala taj film
On je [kupio] poklon.|Er hat ein Geschenk gekauft.|kupila,kupilo,kupili|Kupio je poklon
Ona je [kupila] kartu.|Sie hat eine Karte gekauft.|kupio,kupilo,kupili|Kupila je kartu
Dete je [spavalo] dva sata.|Das Kind hat zwei Stunden geschlafen.|spavao,spavala,spavali|Dete je dva sata spavalo
Mi smo [ostali] kod kuće.|Wir sind zu Hause geblieben. (gemischte Gruppe)|ostale,ostala,ostao|Ostali smo kod kuće
Šta ste [radili] za vikend?|Was habt ihr am Wochenende gemacht?|radio,radila,radilo
Oni su [slušali] koncert.|Sie haben das Konzert gehört. (gemischte Gruppe)|slušale,slušala,slušao|Slušali su koncert
One su [pevale] cele noći.|Sie haben die ganze Nacht gesungen. (nur Frauen)|pevali,pevala,pevao|Pevale su cele noći
Za rođendan sam [dobio] sat.|Zum Geburtstag habe ich eine Uhr bekommen. (Mann)|dobila,dobilo,dobili|Dobio sam sat za rođendan
Nisam [spavala] sinoć.|Ich habe gestern Nacht nicht geschlafen. (Frau)|spavao,spavalo,spavali|Sinoć nisam spavala;Ja nisam spavala sinoć`);

U('isao', 'A2', 'Išao sam, rekla je', 'Unregelmäßige Partizipien', {
  h: 'Die unregelmäßigen Partizipien',
  p: ['Gerade die häufigsten Verben tanzen aus der Reihe. Lerne die Form für **on** und **ona** als Paar, der Rest folgt der weiblichen Form: **išla → išlo, išli, išle**.'],
  t: [['Infinitiv', 'er', 'sie', 'sie (Plural)'], ['ići (gehen)', 'išao', 'išla', 'išli'], ['doći (kommen)', 'došao', 'došla', 'došli'], ['moći (können)', 'mogao', 'mogla', 'mogli'], ['reći (sagen)', 'rekao', 'rekla', 'rekli'], ['jesti (essen)', 'jeo', 'jela', 'jeli'], ['hteti (wollen)', 'hteo', 'htela', 'hteli']],
}, `
doći|kommen|🚶‍♂️
reći|sagen|💬
naći|finden|🔍
otići|weggehen|👋
pasti|fallen|🍂
početi|anfangen|🏁
zaboraviti|vergessen|🤦
izgubiti|verlieren|😟
kasno|spät|🕚
rano|früh|🐓
nešto|etwas
ništa|nichts`, `
Kada si [došao]?|Wann bist du gekommen? (zu einem Mann)|došla,došlo,došli
Kada si [došla]?|Wann bist du gekommen? (zu einer Frau)|došao,došlo,došli
On nije [mogao] da spava.|Er konnte nicht schlafen.|mogla,moglo,mogli|Nije mogao da spava
Ona nije [rekla] ništa.|Sie hat nichts gesagt.|rekao,reklo,rekli|Nije rekla ništa;Ona ništa nije rekla
Dete je [palo], ali nije plakalo.|Das Kind ist hingefallen, aber es hat nicht geweint.|pao,pala,pali
Mi smo [išli] peške.|Wir sind zu Fuß gegangen. (gemischte Gruppe)|išao,išla,išle|Išli smo peške
Zašto ste [otišli] tako rano?|Warum seid ihr so früh weggegangen?|otišao,otišla,otišlo
Oni su [našli] tvoj ključ.|Sie haben deinen Schlüssel gefunden. (gemischte Gruppe)|našao,našla,našle|Našli su tvoj ključ
One su [htele] da ostanu.|Sie wollten bleiben. (nur Frauen)|hteli,hteo,htela|Htele su da ostanu
Ja sam [zaboravio] tvoje ime.|Ich habe deinen Namen vergessen. (Mann)|zaboravila,zaboravilo,zaboravili|Zaboravio sam tvoje ime
Film je već [počeo].|Der Film hat schon angefangen.|počela,počelo,počeli|Film je počeo već
Šta ste [jeli] sinoć?|Was habt ihr gestern Abend gegessen?|jeo,jela,jelo|Šta ste sinoć jeli`);

U('sutra', 'A2', 'Šta ćeš raditi sutra?', 'Zukunft', {
  h: 'Futur: ću, ćeš, će',
  p: ['Mit Pronomen steht **ću** getrennt: **Ja ću raditi**. Ohne Pronomen verschmilzt es mit dem Verb, das **-ti** fällt weg: **Radiću**. Verben auf **-ći** bleiben getrennt: **Ići ću**, **Doći ću**.', 'Verneint: **neću, nećeš, neće** … **Neću raditi**. Umgangssprachlich hörst du sehr oft **Ja ću da radim**, auch das ist verständlich und verbreitet.'],
  t: [['Person', 'mit Pronomen', 'ohne', 'verneint'], ['ja', 'ja ću raditi', 'radiću', 'neću raditi'], ['ti', 'ti ćeš raditi', 'radićeš', 'nećeš raditi'], ['on / ona / ono', 'on će raditi', 'radiće', 'neće raditi'], ['mi', 'mi ćemo raditi', 'radićemo', 'nećemo raditi'], ['vi', 'vi ćete raditi', 'radićete', 'nećete raditi'], ['oni / one', 'oni će raditi', 'radiće', 'neće raditi']],
}, `
sutra|morgen|⏩
večeras|heute Abend|🌆
uskoro|bald|🔜
sledeće godine|nächstes Jahr|📅
odmor|der Urlaub|🏖️|m
more|das Meer|🌊|n
planina|der Berg, das Gebirge|⛰️|f
pozvati|anrufen, einladen|📞
kiša|der Regen|🌧️|f
putovati|reisen|🧳
možda|vielleicht|🤷
sigurno|sicher, bestimmt|🔒`, `
Ja [ću] te pozvati sutra.|Ich rufe dich morgen an.|ćeš,će,ćemo|Pozvaću te sutra;Sutra ću te pozvati
Šta [ćeš] raditi večeras?|Was wirst du heute Abend machen?|ću,će,ćemo|Šta ćeš večeras raditi
On [će] doći kasnije.|Er wird später kommen.|ću,ćeš,ćete|Doći će kasnije
Ona će [naučiti] srpski.|Sie wird Serbisch lernen.|naučila,nauči,naučim|Naučiće srpski
Dete [će] biti srećno.|Das Kind wird glücklich sein.|ću,ćeš,ćemo
Sledeće godine [ćemo] ići na more.|Nächstes Jahr fahren wir ans Meer.|ću,ćete,će|Ići ćemo na more sledeće godine
Da li [ćete] biti kod kuće?|Werdet ihr zu Hause sein?|ćemo,će,ću|Hoćete li biti kod kuće
Oni [neće] putovati vozom.|Sie werden nicht mit dem Zug reisen. (gemischte Gruppe)|neću,nećemo,nisu|Neće putovati vozom
One [će] ostati u planini.|Sie werden im Gebirge bleiben. (nur Frauen)|ću,ćemo,ćete|Ostaće u planini
Sutra će [padati] kiša.|Morgen wird es regnen.|pada,padala,padaju|Sutra će kiša padati;Padaće kiša sutra
[Neću] zaboraviti ovaj dan.|Ich werde diesen Tag nicht vergessen.|Nećeš,Nisam,Nemam|Ja neću zaboraviti ovaj dan`);

U('modali', 'A2', 'Mogu, moram, hoću', 'Können, müssen, wollen, dürfen', {
  h: 'Modalverb + da + Präsens',
  p: ['Wo Deutsch den Infinitiv nimmt, sagt man in Serbien meist **da** + Präsens, und **beide** Verben werden gebeugt: **Moram da radim** (ich muss arbeiten), **Moraš da radiš** (du musst arbeiten).', '**Treba** ist unpersönlich: **Treba da učim** (ich soll lernen), **Treba da učiš** (du sollst lernen). Nur das zweite Verb ändert sich.'],
  t: [['Person', 'moći', 'hteti', 'morati', 'smeti'], ['ja', 'mogu', 'hoću', 'moram', 'smem'], ['ti', 'možeš', 'hoćeš', 'moraš', 'smeš'], ['on / ona / ono', 'može', 'hoće', 'mora', 'sme'], ['mi', 'možemo', 'hoćemo', 'moramo', 'smemo'], ['vi', 'možete', 'hoćete', 'morate', 'smete'], ['oni / one', 'mogu', 'hoće', 'moraju', 'smeju']],
}, `
moći|können|💪
morati|müssen|❗
hteti|wollen|🙋
smeti|dürfen|🚦
treba|man soll, es ist nötig|📌
pomoći|helfen|🤝
plivati|schwimmen|🏊
voziti|fahren (lenken)|🚗
pušiti|rauchen|🚬
parkirati|parken|🅿️
odmah|sofort|⚡
ponovo|wieder, noch einmal|🔁`, `
Ja [mogu] da ti pomognem.|Ich kann dir helfen.|možeš,može,možemo|Mogu da ti pomognem
Ti [moraš] da učiš.|Du musst lernen.|moram,mora,moraju|Moraš da učiš
On hoće da [ide] kući.|Er will nach Hause gehen.|idem,ideš,idu|Hoće da ide kući
Ona ne [može] da dođe danas.|Sie kann heute nicht kommen.|mogu,možeš,možemo|Ona danas ne može da dođe
Dete ne [sme] samo da pliva.|Das Kind darf nicht allein schwimmen.|smem,smeš,smeju|Dete ne sme da pliva samo
Mi moramo da [krenemo] odmah.|Wir müssen sofort los.|krenem,krenete,krenu|Moramo odmah da krenemo;Moramo da krenemo odmah
Da li [možete] da ponovite?|Können Sie das wiederholen?|mogu,možemo,može|Možete li da ponovite
Oni ne [smeju] ovde da puše.|Sie dürfen hier nicht rauchen. (gemischte Gruppe)|sme,smemo,smete|Oni ne smeju da puše ovde
One hoće da [voze] auto.|Sie wollen Auto fahren. (nur Frauen)|vozi,vozimo,vozite|Hoće da voze auto
Treba da [spavaš] više.|Du solltest mehr schlafen.|spavam,spava,spavaju|Treba više da spavaš
Ovde ne [možeš] da parkiraš.|Hier kannst du nicht parken.|mogu,može,mogla|Ne možeš ovde da parkiraš`);

U('restoran', 'A2', 'U restoranu', 'Bestellen und mit wem?', {
  h: 'Instrumental: mit',
  p: ['Nach **s / sa** (mit) steht der Instrumental: männlich und sächlich **-om / -em**, weiblich **-om**. **kafa s mlekom**, **idem sa sestrom**.', '**sa** nimmt man vor s, z, š, ž und schwer sprechbaren Gruppen, im Alltag auch sonst oft. Höflich bestellen geht mit **Želeo bih** (Mann) oder **Želela bih** (Frau).'],
  t: [['', 'Nominativ', 'mit …'], ['m', 'brat, prijatelj', 's bratom, s prijateljem'], ['f', 'sestra', 'sa sestrom'], ['n', 'mleko', 's mlekom'], ['Personen', 'ja, ti, on, ona', 'sa mnom, s tobom, s njim, s njom'], ['Personen Plural', 'mi, vi, oni', 's nama, s vama, s njima']],
}, `
račun|die Rechnung|🧾|m
jelovnik|die Speisekarte|📋|m
konobar|der Kellner|🤵‍♂️|m
naručiti|bestellen|🛎️
platiti|bezahlen|💳
čaša|das Glas|🥛|f
flaša|die Flasche|🍾|f
vino|der Wein|🍷|n
pivo|das Bier|🍺|n
kolač|der Kuchen|🍰|m
sladak|süß|🍬
gorak|bitter|🍋`, `
Želeo bih [čašu] vina.|Ich hätte gern ein Glas Wein. (Mann)|čaša,čaše,čaši|Ja bih želeo čašu vina
Želela bih kafu s [mlekom].|Ich hätte gern einen Kaffee mit Milch. (Frau)|mleko,mleka,mleku|Ja bih želela kafu s mlekom;Želela bih kafu sa mlekom
[Račun], molim vas.|Die Rechnung, bitte.|Računa,Računu,Računom
Šta [ste] naručili?|Was habt ihr bestellt?|smo,su,si|Šta ste vi naručili
On sedi sa [sestrom].|Er sitzt mit der Schwester.|sestra,sestru,sestri
Ona ruča s [prijateljem].|Sie isst mit einem Freund zu Mittag.|prijatelj,prijatelja,prijatelju|Ona ruča sa prijateljem
Hoćeš li sa [mnom] na kafu?|Kommst du mit mir einen Kaffee trinken?|ja,mene,meni
Mi ćemo platiti [karticom].|Wir zahlen mit Karte.|kartica,karticu,kartice|Platićemo karticom
Oni [jedu] ćevape s lukom.|Sie essen Ćevapi mit Zwiebeln. (gemischte Gruppe)|jede,jedemo,jedete|Oni jedu ćevape sa lukom
Da li je kolač [sladak]?|Ist der Kuchen süß?|slatka,slatko,slatki|Je li kolač sladak
Dete pije sok, ono ne pije [pivo].|Das Kind trinkt Saft, es trinkt kein Bier.|piva,pivu,pivom`);

U('telo', 'A2', 'Kod lekara', 'Körper und Gesundheit', {
  h: 'Boli me: mir tut etwas weh',
  p: ['Bei **boleti** ist der Körperteil das Subjekt, die Person steht im Akkusativ: **Boli me glava** heißt wörtlich „Mich schmerzt der Kopf“. Tut mehreres weh, wird das Verb Plural: **Bole me leđa**.', 'Die kurzen Formen **me, te, ga, je** stehen an zweiter Stelle.'],
  t: [['Person', 'kurz', 'betont', 'Beispiel'], ['ja', 'me', 'mene', 'Boli me glava.'], ['ti', 'te', 'tebe', 'Vidim te.'], ['on / ono', 'ga', 'njega', 'Znam ga.'], ['ona', 'je / ju', 'nju', 'Volim je.'], ['mi', 'nas', 'nas', 'Čuje nas.'], ['vi', 'vas', 'vas', 'Zovem vas.'], ['oni / one', 'ih', 'njih', 'Čekam ih.']],
}, `
glava|der Kopf|🗣️|f
ruka|die Hand, der Arm|✋|f
noga|das Bein, der Fuß|🦵|f
oko|das Auge|👁️|n
uvo|das Ohr|👂|n
zub|der Zahn|🦷|m
stomak|der Bauch||m
leđa|der Rücken
lekar|der Arzt|👨‍⚕️|m
lek|das Medikament|💊|m
bolestan|krank|🤒
zdrav|gesund|💪`, `
Boli [me] glava.|Mir tut der Kopf weh.|mi,ja,meni|Glava me boli
Šta [te] boli?|Was tut dir weh?|ti,tebi,tvoj
Boli [ga] zub.|Ihm tut ein Zahn weh.|mu,on,njemu|Zub ga boli;Njega boli zub
[Bole] je leđa.|Ihr tut der Rücken weh. (einer Frau)|Boli,Bolim,Boliš|Nju bole leđa
Dete ima temperaturu, [ono] je bolesno.|Das Kind hat Fieber, es ist krank.|on,ona,oni
Moraš da [ideš] kod lekara.|Du musst zum Arzt gehen.|idem,ide,idu|Ti moraš da ideš kod lekara
Uzimam [lek] dva puta dnevno.|Ich nehme das Medikament zweimal täglich.|leka,leku,lekom|Ja uzimam lek dva puta dnevno
Lekar [nas] je pregledao.|Der Arzt hat uns untersucht.|nam,naš,mi
Mi smo [zdravi], a oni su bolesni.|Wir sind gesund und sie sind krank. (gemischte Gruppe)|zdrav,zdrava,zdravo
Ona ne vidi dobro na levo [oko].|Sie sieht auf dem linken Auge nicht gut.|oči,oka,oku
Čekam [ih] u bolnici.|Ich warte im Krankenhaus auf sie. (mehrere)|im,oni,njima|Ja ih čekam u bolnici`);

U('vremenska', 'A2', 'Kakvo je vreme?', 'Wetter und Jahreszeiten', {
  h: 'Sätze ohne „es“',
  p: ['Das deutsche „es“ bei Wetter und Gefühl fällt weg: **Hladno je** (es ist kalt), **Kasno je** (es ist spät), **Pada kiša** (es regnet). Das Adjektiv steht in der sächlichen Form auf **-o**.', 'Friert jemand, kommt die Person im Dativ dazu: **Hladno mi je** (mir ist kalt), **Hladno joj je** (ihr ist kalt).'],
  t: [['Jahreszeit', 'im …'], ['proleće (Frühling)', 'u proleće, na proleće'], ['leto (Sommer)', 'leti'], ['jesen (Herbst)', 'u jesen, na jesen'], ['zima (Winter)', 'zimi']],
}, `
vreme|das Wetter, die Zeit|🌤️|n
sunce|die Sonne|☀️|n
sneg|der Schnee|❄️|m
vetar|der Wind|💨|m
oblak|die Wolke|☁️|m
proleće|der Frühling|🌷|n
leto|der Sommer|🏖️|n
jesen|der Herbst|🍂|f
zima|der Winter|⛄|f
toplo|warm|🌡️
hladno|kalt|🥶
kišobran|der Regenschirm|☂️|m`, `
Danas je [hladno].|Heute ist es kalt.|hladan,hladna,hladni
[Pada] sneg.|Es schneit.|Padaju,Padam,Padamo|Sneg pada
Juče je [padala] kiša.|Gestern hat es geregnet.|padao,padalo,padali|Kiša je padala juče
Hladno [mi] je.|Mir ist kalt.|me,ja,moj
Da li [ti] je toplo?|Ist dir warm?|te,tebe,tvoj|Je li ti toplo
Njoj [je] uvek hladno zimi.|Ihr ist im Winter immer kalt.|su,si,sam|Njoj je zimi uvek hladno
[Leti] idemo na more.|Im Sommer fahren wir ans Meer.|Leto,Zimi,Zima|Leti mi idemo na more
Zimi oni [skijaju] na Kopaoniku.|Im Winter fahren sie auf dem Kopaonik Ski. (gemischte Gruppe)|skija,skijamo,skijate|Oni zimi skijaju na Kopaoniku
Sunce [sija], a vetar ne duva.|Die Sonne scheint und der Wind weht nicht.|sijaju,sijam,sijaš
Uzmi [kišobran], padaće kiša!|Nimm einen Regenschirm mit, es wird regnen!|kišobrana,kišobranu,kišobranom
Proleće je [lepše] od zime.|Der Frühling ist schöner als der Winter.|lepo,lepši,najlepša`);

U('putovanje', 'A2', 'Putovanje', 'Reisen und Verkehrsmittel', {
  h: 'Womit, woher, bis wohin',
  p: ['Verkehrsmittel stehen im Instrumental **ohne** „mit“: **putujem vozom**, **idem autobusom**. Mit **s / sa** hieße es „zusammen mit dem Zug“.', 'Nach **iz** (aus), **od** (von), **do** (bis), **kod** (bei), **blizu** (in der Nähe von) steht der Genitiv: männlich **-a**, weiblich **-e**.'],
  t: [['', 'Beispiel', 'Fall'], ['womit', 'vozom, kolima, avionom', 'Instrumental'], ['iz (aus)', 'iz Beograda, iz Nemačke', 'Genitiv'], ['od … do', 'od Niša do Novog Sada', 'Genitiv'], ['preko (über)', 'preko mosta', 'Genitiv']],
}, `
voz|der Zug|🚆|m
autobus|der Bus|🚌|m
avion|das Flugzeug|✈️|m
auto|das Auto|🚗|m
bicikl|das Fahrrad|🚲|m
karta|die Fahrkarte, die Karte|🎫|f
stanica|die Haltestelle, der Bahnhof|🚏|f
aerodrom|der Flughafen|🛫|m
pasoš|der Reisepass|🛂|m
kofer|der Koffer|🧳|m
granica|die Grenze|🚧|f
put|der Weg, die Reise|🛤️|m`, `
Ja putujem [vozom].|Ich reise mit dem Zug.|voz,voza,vozu|Putujem vozom
Ti ideš na posao [biciklom]?|Fährst du mit dem Fahrrad zur Arbeit?|bicikl,bicikla,biciklu|Ideš biciklom na posao;Ideš na posao biciklom
On je došao [avionom] iz Berlina.|Er ist mit dem Flugzeug aus Berlin gekommen.|avion,aviona,avionu|Došao je avionom iz Berlina
Ona je izgubila [pasoš] na granici.|Sie hat an der Grenze den Reisepass verloren.|pasoša,pasošu,pasošem
Autobus ide od Niša do [Beograda].|Der Bus fährt von Niš bis Belgrad.|Beograd,Beogradu,Beogradom
Mi stanujemo blizu [stanice].|Wir wohnen in der Nähe des Bahnhofs.|stanica,stanicu,stanici|Stanujemo blizu stanice
Kada [stižete] na aerodrom?|Wann kommt ihr am Flughafen an?|stižemo,stižu,stižeš
Oni su putovali [kolima].|Sie sind mit dem Auto gereist. (gemischte Gruppe)|kola,auto,automobil|Putovali su kolima
Jednu [kartu] za Novi Sad, molim.|Eine Fahrkarte nach Novi Sad, bitte.|karta,karte,karti
Moj kofer je [teži] od tvog.|Mein Koffer ist schwerer als deiner.|teška,teže,težak
Dete je zaspalo u [autobusu].|Das Kind ist im Bus eingeschlafen.|autobus,autobusa,autobusom`);

U('kupovina', 'A2', 'Kupovina', 'Einkaufen und vergleichen', {
  h: 'Mengen und Steigerung',
  p: ['Nach Mengen steht der Genitiv: **kilo jabuka**, **litar mleka**, **malo sira**, **mnogo ljudi**.', 'Steigern: Endung **-iji**, **-ji** oder **-ši**, davor **naj-** für den Superlativ. „Als“ heißt **od** + Genitiv oder **nego**: **On je viši od mene**.'],
  t: [['Grundform', 'Komparativ', 'Superlativ'], ['nov (neu)', 'noviji', 'najnoviji'], ['lep (schön)', 'lepši', 'najlepši'], ['jeftin (billig)', 'jeftiniji', 'najjeftiniji'], ['skup (teuer)', 'skuplji', 'najskuplji'], ['dobar (gut)', 'bolji', 'najbolji'], ['loš (schlecht)', 'gori', 'najgori'], ['veliki (groß)', 'veći', 'najveći'], ['mali (klein)', 'manji', 'najmanji']],
}, `
novac|das Geld|💶|m
cena|der Preis|🏷️|f
skup|teuer|💎
jeftin|billig|🪙
košulja|das Hemd, die Bluse|👔|f
cipela|der Schuh|👞|f
haljina|das Kleid|👗|f
kaput|der Mantel|🧥|m
veličina|die Größe|📏|f
prodavac|der Verkäufer|🧑‍💼|m
probati|anprobieren, probieren|🪞
bolji|besser|🥇`, `
Kilo [jabuka], molim.|Ein Kilo Äpfel, bitte.|jabuke,jabuku,jabukama
Ova košulja je [skuplja] od one.|Dieses Hemd ist teurer als jenes.|skuplji,skuplje,skupa
On je [viši] od mene.|Er ist größer als ich.|visok,viša,više
Ona je [najbolja] u školi.|Sie ist die Beste in der Schule.|najbolji,bolja,dobra
Mogu li da [probam] ovaj kaput?|Kann ich diesen Mantel anprobieren?|probaš,proba,probaju|Da li mogu da probam ovaj kaput
Ovo je [najlepše] mesto u gradu.|Das ist der schönste Ort in der Stadt.|najlepši,najlepša,lepši
Nemamo dovoljno [novca].|Wir haben nicht genug Geld.|novac,novcu,novcem|Mi nemamo dovoljno novca
Koju [veličinu] nosite?|Welche Größe tragen Sie?|veličina,veličine,veličini
Oni [kupuju] samo jeftine stvari.|Sie kaufen nur billige Sachen. (gemischte Gruppe)|kupuje,kupujemo,kupujete|Kupuju samo jeftine stvari
Danas je mnogo [ljudi] na pijaci.|Heute sind viele Leute auf dem Markt.|ljude,čovek,ljudima
Ove cipele su mi [male].|Diese Schuhe sind mir zu klein.|mali,mala,malo`);

U('dativ', 'A2', 'Sviđa mi se', 'Gefallen, geben, mir und dir', {
  h: 'Dativ: wem?',
  p: ['**Sviđa mi se** heißt „mir gefällt“. Was gefällt, bestimmt das Verb: **Sviđa mi se grad**, **Sviđaju mi se cipele**.', 'Die Kurzformen kommen an die zweite Stelle, der Dativ vor dem Akkusativ: **Dao mi ga je** (er hat ihn mir gegeben).'],
  t: [['Person', 'kurz', 'betont'], ['ja', 'mi', 'meni'], ['ti', 'ti', 'tebi'], ['on / ono', 'mu', 'njemu'], ['ona', 'joj', 'njoj'], ['mi', 'nam', 'nama'], ['vi', 'vam', 'vama'], ['oni / one', 'im', 'njima']],
}, `
sviđati se|gefallen|😍
dati|geben|🤲
pokazati|zeigen|👉
objasniti|erklären|👩‍🏫
verovati|glauben|🙏
pismo|der Brief|✉️|n
slika|das Bild|🖼️|f
cvet|die Blume|🌸|m
priča|die Geschichte|📜|f
istina|die Wahrheit|⚖️|f
dosadno|langweilig|🥱
zanimljivo|interessant|🧐`, `
Sviđa [mi] se tvoja slika.|Mir gefällt dein Bild.|me,ja,moj|Tvoja slika mi se sviđa
Da li [ti] se sviđa Beograd?|Gefällt dir Belgrad?|te,tebe,tvoj|Sviđa li ti se Beograd
Dajem [mu] knjigu.|Ich gebe ihm ein Buch.|ga,on,njega|Ja mu dajem knjigu
On [joj] je kupio cvet.|Er hat ihr eine Blume gekauft.|je,nju,ona|Kupio joj je cvet
Detetu je dosadno, [ono] hoće napolje.|Dem Kind ist langweilig, es will nach draußen.|on,ona,oni
Baba [nam] priča priče.|Oma erzählt uns Geschichten.|nas,naš,mi|Baba nam priče priča
Mogu li da [vam] pomognem?|Kann ich Ihnen helfen?|vas,vaš,vi|Da li mogu da vam pomognem
Pokazali smo [im] grad.|Wir haben ihnen die Stadt gezeigt.|ih,njih,oni|Mi smo im pokazali grad
Sviđaju li [joj] se cipele?|Gefallen ihr die Schuhe?|je,nju,ona|Da li joj se sviđaju cipele
Objasni [mi] to još jednom.|Erklär mir das noch einmal.|me,mene,ja|Objasni mi to ponovo
Ona [mu] ne veruje.|Sie glaubt ihm nicht.|ga,njega,njegov`);

/* ───────────── B1 ───────────── */
U('vid', 'B1', 'Pisati ili napisati?', 'Der Verbalaspekt', {
  h: 'Fast jedes Verb gibt es doppelt',
  p: ['Der **unvollendete** Aspekt zeigt den Verlauf oder die Gewohnheit: **Pisao sam pismo** (ich war am Schreiben). Der **vollendete** zeigt das Ergebnis: **Napisao sam pismo** (der Brief ist fertig).', 'Signalwörter helfen: **uvek, često, svaki dan, dva sata** verlangen den unvollendeten Aspekt. **odjednom, konačno, za pet minuta** den vollendeten. Vollendete Verben können keine Gegenwart ausdrücken, sie stehen nach **da, kad, ako**.'],
  t: [['unvollendet', 'vollendet', 'Deutsch'], ['pisati', 'napisati', 'schreiben'], ['čitati', 'pročitati', 'lesen'], ['kupovati', 'kupiti', 'kaufen'], ['učiti', 'naučiti', 'lernen'], ['dolaziti', 'doći', 'kommen'], ['davati', 'dati', 'geben'], ['otvarati', 'otvoriti', 'öffnen']],
}, `
napisati|(fertig) schreiben|✅
pročitati|(zu Ende) lesen|📕
naučiti|(etwas) erlernen|🎓
popiti|austrinken|🥛
pojesti|aufessen|🍽️
otvoriti|öffnen|🔓
zatvoriti|schließen|🔐
odjednom|plötzlich|💥
konačno|endlich|🎉
svaki dan|jeden Tag|🔁
završiti|beenden, fertig werden|🏁
domaći zadatak|die Hausaufgabe|📝|m`, `
Svaki dan [pišem] dnevnik.|Jeden Tag schreibe ich Tagebuch.|napišem,napisao,napisati|Ja svaki dan pišem dnevnik
Konačno sam [napisao] pismo.|Endlich habe ich den Brief fertig geschrieben. (Mann)|pisao,pišem,napisala|Konačno sam pismo napisao
Dok je ona [čitala], on je kuvao.|Während sie las, kochte er.|pročitala,pročitao,čita
Ona je [pročitala] knjigu za dva dana.|Sie hat das Buch in zwei Tagen ausgelesen.|čitala,čitao,pročita|Pročitala je knjigu za dva dana
Moraš da [popiješ] ceo čaj.|Du musst den ganzen Tee austrinken.|piješ,popio,popiti|Moraš ceo čaj da popiješ
Dete je [pojelo] sve i tražilo još.|Das Kind hat alles aufgegessen und noch mehr verlangt.|jelo,pojeo,jede
Često smo [kupovali] hleb ovde.|Wir haben hier oft Brot gekauft. (gemischte Gruppe)|kupili,kupimo,kupio|Ovde smo često kupovali hleb
Odjednom su se vrata [otvorila].|Plötzlich ging die Tür auf.|otvarala,otvoreno,otvara|Vrata su se odjednom otvorila
Jeste li [završili] domaći zadatak?|Habt ihr die Hausaufgabe beendet?|završavali,završio,završite|Da li ste završili domaći zadatak
Oni su godinama [učili] nemački.|Sie haben jahrelang Deutsch gelernt. (gemischte Gruppe)|naučili,nauče,učio|Godinama su učili nemački
Kad [naučim] srpski, preseliću se u Beograd.|Wenn ich Serbisch gelernt habe, ziehe ich nach Belgrad.|učio,naučio,naučiti`);

U('imperativ', 'B1', 'Dođi! Slušajte!', 'Bitten, auffordern, verbieten', {
  h: 'Imperativ',
  p: ['Ausgangspunkt ist die Form mit **oni**. Endet der Stamm auf **j**, bleibt es bei **-j**: **čitaju → čitaj!** Sonst kommt **-i**: **rade → radi!** Für **vi** hängst du **-te** an, für **wir** (lass uns) **-mo**.', 'Verbieten geht mit **nemoj da** oder **ne** + unvollendetem Verb: **Nemoj da kasniš!** oder **Ne kasni!**'],
  t: [['Verb', 'ti', 'vi', 'mi'], ['čitati', 'čitaj!', 'čitajte!', 'čitajmo!'], ['raditi', 'radi!', 'radite!', 'radimo!'], ['doći', 'dođi!', 'dođite!', 'dođimo!'], ['piti', 'pij!', 'pijte!', 'pijmo!'], ['biti', 'budi!', 'budite!', 'budimo!'], ['nicht …', 'nemoj!', 'nemojte!', 'nemojmo!']],
}, `
pažnja|die Achtung, die Aufmerksamkeit|⚠️|f
pravilo|die Regel|📏|n
savet|der Rat, der Tipp|💡|m
tišina|die Stille, die Ruhe|🤫|f
stati|anhalten, stehen bleiben|🛑
sesti|sich setzen|🪑
požuriti|sich beeilen|🏃‍♀️
brinuti|sich sorgen|😟
pustiti|loslassen, lassen|🕊️
miran|ruhig|🧘
hajde|los, komm|👉
nemoj|tu das nicht|🚫`, `
[Dođi] ovamo, molim te!|Komm bitte her!|Dođe,Dođem,Došao|Molim te dođi ovamo
[Slušajte] pažljivo!|Hört aufmerksam zu!|Slušaj,Slušate,Slušaju|Pažljivo slušajte
Nemoj da [brineš], sve će biti u redu.|Mach dir keine Sorgen, alles wird gut.|brinem,brine,brinuti
Hajde da [idemo], kasno je.|Lass uns gehen, es ist spät.|idem,ideš,ići
[Budite] mirni, dete spava.|Seid ruhig, das Kind schläft.|Budi,Ste,Bili
[Sedite], izvolite!|Setzen Sie sich, bitte!|Sedi,Sede,Sedimo|Izvolite sedite
Ne [zaboravi] ključeve!|Vergiss die Schlüssel nicht!|zaboraviš,zaboravio,zaboravim|Nemoj da zaboraviš ključeve
Neka ona [dođe] sutra.|Sie soll morgen kommen.|dođi,dođu,dođem|Neka dođe sutra
Neka oni [sačekaju] ispred.|Sie sollen draußen warten. (gemischte Gruppe)|sačekaj,sačeka,sačekam|Neka sačekaju ispred
Daj [mi] savet, šta da radim?|Gib mir einen Rat, was soll ich tun?|me,ja,moj
Nemojte [pušiti] ovde!|Rauchen Sie hier nicht!|pušite,puši,pušili|Ne pušite ovde;Nemojte ovde pušiti`);

U('kondicional', 'B1', 'Voleo bih…', 'Würde, könnte, hätte', {
  h: 'Potencijal: bih, bi, bismo',
  p: ['Partizip + **bih**: **radio bih** (ich würde arbeiten, Mann), **radila bih** (Frau). In der gesprochenen Sprache hört man oft **bi** für alle Personen, schriftlich gilt die Tabelle.', 'Irreale Bedingung: **Kad bih imao vremena, došao bih** (wenn ich Zeit hätte, käme ich). **Da** + Gegenwart geht auch: **Da imam vremena, došao bih**.'],
  t: [['Person', 'Mann', 'Frau'], ['ja', 'radio bih', 'radila bih'], ['ti', 'radio bi', 'radila bi'], ['on / ona', 'radio bi', 'radila bi'], ['ono', 'radilo bi', ''], ['mi', 'radili bismo', 'radile bismo'], ['vi', 'radili biste', 'radile biste'], ['oni / one', 'radili bi', 'radile bi']],
}, `
želja|der Wunsch|🌠|f
san|der Traum, der Schlaf|💭|m
sreća|das Glück|🍀|f
mesto|der Ort, der Platz|📍|n
slobodan|frei|🕊️
bogat|reich|💰
svet|die Welt|🌍|m
umesto|anstatt
inače|sonst
rado|gern|😊
predložiti|vorschlagen|💡
odlučiti|entscheiden|🤔`, `
Voleo [bih] da živim na moru.|Ich würde gern am Meer leben. (Mann)|bi,bismo,biste|Ja bih voleo da živim na moru
Šta bi ti [uradila]?|Was würdest du tun? (zu einer Frau)|uradio,uradim,uraditi|Šta bi uradila
Da sam bogat, [kupio] bih kuću.|Wenn ich reich wäre, würde ich ein Haus kaufen. (Mann)|kupim,kupila,kupiti
On bi rado [došao], ali ne može.|Er würde gern kommen, aber er kann nicht.|dođe,došla,doći
Ona bi [htela] da vidi svet.|Sie würde gern die Welt sehen.|hteo,hoće,hteti|Htela bi da vidi svet
Dete bi [jelo] samo kolače.|Das Kind würde nur Kuchen essen.|jeo,jela,jede
Mi [bismo] naručili, molim vas.|Wir würden gern bestellen, bitte. (gemischte Gruppe)|bih,bi,biste|Naručili bismo molim vas
Da li [biste] mi pomogli?|Würden Sie mir helfen?|bih,bi,bismo|Biste li mi pomogli
Kad bi oni [znali] istinu, bili bi ljuti.|Wenn sie die Wahrheit wüssten, wären sie wütend. (gemischte Gruppe)|znaju,znao,znati
One bi [radije] ostale kod kuće.|Sie würden lieber zu Hause bleiben. (nur Frauen)|rado,najradije,rada|Radije bi ostale kod kuće
Bilo bi [lepo] da se vidimo.|Es wäre schön, wenn wir uns sehen.|lep,lepa,lepi`);

U('koji', 'B1', 'Čovek koji…', 'Relativsätze', {
  h: 'koji, koja, koje',
  p: ['**koji** richtet sich in Geschlecht und Zahl nach dem Wort davor, der Fall hängt vom Nebensatz ab: **čovek koji radi** (der arbeitet), **čovek kojeg vidim** (den ich sehe), **žena kojoj pomažem** (der ich helfe).', '**što** nimmt man nach **sve, ništa, nešto, ono**: **sve što znam** (alles, was ich weiß).'],
  t: [['', 'm', 'f', 'n'], ['Nominativ', 'koji', 'koja', 'koje'], ['Akkusativ', 'kojeg / koji', 'koju', 'koje'], ['Dativ, Lokativ', 'kojem', 'kojoj', 'kojem'], ['Instrumental', 'kojim', 'kojom', 'kojim'], ['Plural Nom.', 'koji', 'koje', 'koja']],
}, `
čovek|der Mensch, der Mann|🧍‍♂️|m
komšija|der Nachbar|🏘️|m
pisac|der Schriftsteller|✒️|m
glumica|die Schauspielerin|🎭|f
firma|die Firma|🏢|f
događaj|das Ereignis|📰|m
sećati se|sich erinnern|🧠
upoznati|kennenlernen|🤝
poznat|bekannt|🌟
isti|derselbe, gleich|👯
sve|alles
jedini|der einzige|☝️`, `
To je čovek [koji] živi pored nas.|Das ist der Mann, der neben uns wohnt.|koja,koje,kojeg
Ona je žena [koju] volim.|Sie ist die Frau, die ich liebe.|koja,koje,kojoj
Gde je dete [koje] je plakalo?|Wo ist das Kind, das geweint hat?|koji,koja,koju
Ovo je knjiga o [kojoj] sam ti pričao.|Das ist das Buch, von dem ich dir erzählt habe. (Mann)|koja,koju,kojom
To je sve [što] znam.|Das ist alles, was ich weiß.|koji,koja,koje|To je sve što ja znam
Prijatelji s [kojima] putujemo su iz Niša.|Die Freunde, mit denen wir reisen, sind aus Niš.|koji,koje,kojih
Firma u [kojoj] on radi je velika.|Die Firma, in der er arbeitet, ist groß.|koja,koju,koje
Sećaš li se glumice [koja] je pevala?|Erinnerst du dich an die Schauspielerin, die gesungen hat?|koji,koju,kojoj
Vi ste jedini [koji] me razumete.|Ihr seid die Einzigen, die mich verstehen.|koje,koja,kojima
Pas [kojeg] smo našli je mali.|Der Hund, den wir gefunden haben, ist klein.|koji,koja,kojem|Pas koga smo našli je mali
One su žene [koje] vode firmu.|Sie sind die Frauen, die die Firma leiten.|koji,koja,kojima`);

U('veznici', 'B1', 'Ako, iako, dok', 'Sätze verbinden', {
  h: 'Bindewörter, ohne Verb am Ende',
  p: ['Gute Nachricht: Das Verb wandert im Nebensatz **nicht** ans Ende. **Ostajem kod kuće jer pada kiša** folgt der normalen Wortstellung.', 'Bei Bedingungen in der Zukunft steht **ako** oder **kad** + Präsens (vollendet) oder das Futur II mit **budem**: **Ako budem imao vremena, doći ću**.'],
  t: [['Serbisch', 'Deutsch', 'Serbisch', 'Deutsch'], ['jer, zato što', 'weil', 'dok', 'während'], ['ako', 'wenn, falls', 'čim', 'sobald'], ['kad(a)', 'wenn, als', 'pre nego što', 'bevor'], ['iako', 'obwohl', 'pošto', 'nachdem, da'], ['da', 'dass, damit', 'zato', 'deshalb']],
}, `
ako|wenn, falls
iako|obwohl
jer|denn, weil
dok|während
čim|sobald
pre nego što|bevor
ipak|trotzdem
zato|deshalb
zakasniti|zu spät kommen|⏱️
uspeti|es schaffen|🏆
saobraćaj|der Verkehr|🚦|m
razlog|der Grund|🤷‍♂️|m`, `
Ostajem kod kuće [jer] pada kiša.|Ich bleibe zu Hause, weil es regnet.|iako,ako,čim|Ja ostajem kod kuće jer pada kiša;Ostajem kod kuće zato što pada kiša
On radi [iako] je bolestan.|Er arbeitet, obwohl er krank ist.|ako,čim,zato
Ako ona [dođe], idemo u bioskop.|Wenn sie kommt, gehen wir ins Kino.|došla,doći,dođi
Javiću ti [čim] stignem.|Ich melde mich, sobald ich ankomme.|iako,jer,zato|Čim stignem javiću ti
[Dok] dete spava, mi radimo.|Während das Kind schläft, arbeiten wir.|Iako,Zato,Ipak|Mi radimo dok dete spava
Operi ruke [pre nego što] jedeš.|Wasch dir die Hände, bevor du isst.|iako,zato,ipak
Ako [budete] imali pitanja, pozovite me.|Falls Sie Fragen haben, rufen Sie mich an.|budu,budem,bili
Bila je gužva, [zato] su zakasnili.|Es war Stau, deshalb sind sie zu spät gekommen. (gemischte Gruppe)|iako,ako,dok
Bio sam umoran, [ipak] sam išao na trening.|Ich war müde, trotzdem bin ich zum Training gegangen. (Mann)|jer,ako,dok
Uspele su [jer] su mnogo radile.|Sie haben es geschafft, weil sie viel gearbeitet haben. (nur Frauen)|iako,ako,dok|One su uspele jer su mnogo radile;Uspele su zato što su mnogo radile
Znaš li [da] on govori pet jezika?|Weißt du, dass er fünf Sprachen spricht?|jer,što li,ako|Da li znaš da on govori pet jezika`);

U('posaoB', 'B1', 'Posao i škola', 'Beruf, Ausbildung, Passiv', {
  h: 'Passiv mit se oder mit biti',
  p: ['Alltäglich ist die Form mit **se**: **Ovde se govori nemački** (hier wird Deutsch gesprochen), **Kako se to kaže?** (wie sagt man das?).', 'Für ein Ergebnis steht **je** + Partizip auf **-n / -t**: **Ugovor je potpisan** (der Vertrag ist unterschrieben). Es passt sich an: **knjiga je napisana**, **pismo je napisano**.'],
  t: [['Verb', 'm', 'f', 'n'], ['napisati', 'napisan', 'napisana', 'napisano'], ['otvoriti', 'otvoren', 'otvorena', 'otvoreno'], ['zatvoriti', 'zatvoren', 'zatvorena', 'zatvoreno'], ['završiti', 'završen', 'završena', 'završeno']],
}, `
ugovor|der Vertrag|📄|m
plata|das Gehalt|💵|f
sastanak|das Treffen, die Besprechung|📅|m
kolega|der Kollege|👨‍💼|m
šef|der Chef|🧑‍💼|m
iskustvo|die Erfahrung|🎖️|n
ispit|die Prüfung|📝|m
fakultet|die Universität, die Fakultät|🎓|m
zaposliti se|eine Stelle finden|💼
prijaviti se|sich anmelden, sich bewerben|🖊️
položiti|(eine Prüfung) bestehen|✅
odgovoran|verantwortlich, verantwortungsvoll|🫡`, `
Ovde se [govori] nemački.|Hier wird Deutsch gesprochen.|govore,govorim,govoriš|Nemački se govori ovde
Kako se to [kaže] na srpskom?|Wie sagt man das auf Serbisch?|kažu,kažem,kažeš|Kako se to na srpskom kaže
Ugovor je [potpisan].|Der Vertrag ist unterschrieben.|potpisana,potpisano,potpisao
Prodavnica je [zatvorena] nedeljom.|Das Geschäft ist sonntags geschlossen.|zatvoren,zatvoreno,zatvorila|Nedeljom je prodavnica zatvorena;Prodavnica je nedeljom zatvorena
Pismo je [napisano] rukom.|Der Brief ist von Hand geschrieben.|napisan,napisana,napisalo
Ona se [prijavila] za novi posao.|Sie hat sich für eine neue Stelle beworben.|prijavio,prijavljen,prijaviti
On je [položio] ispit iz prve.|Er hat die Prüfung beim ersten Mal bestanden.|položila,položen,polagati|Položio je ispit iz prve
Tražimo osobu s [iskustvom].|Wir suchen eine Person mit Erfahrung.|iskustvo,iskustva,iskustvu|Tražimo osobu sa iskustvom
Koliko [dugo] već radite ovde?|Wie lange arbeiten Sie schon hier?|dug,duga,dugi
Sastanci se [održavaju] ponedeljkom.|Die Besprechungen finden montags statt.|održava,održan,održavam|Sastanci se ponedeljkom održavaju
Moje koleginice su [zaposlene] u banci.|Meine Kolleginnen sind bei einer Bank angestellt.|zaposleni,zaposlena,zaposlen`);

U('osecanja', 'B1', 'Mislim da…', 'Meinung und Gefühle', {
  h: 'Meinung sagen und Gefühle zeigen',
  p: ['Meinungen leitest du mit **Mislim da**, **Čini mi se da**, **Po mom mišljenju** ein. Gefühle brauchen oft den Dativ: **Žao mi je** (es tut mir leid), **Drago mi je** (ich freue mich), **Dosadno mi je**.', 'Achte auf die Verben mit festem Fall: **bojati se** + Genitiv (**bojim se psa**), **radovati se** + Dativ (**radujem se letu**), **ponositi se** + Instrumental (**ponosim se tobom**).'],
  t: [['Wendung', 'Deutsch'], ['Slažem se s tobom.', 'Ich bin deiner Meinung.'], ['Ne slažem se.', 'Ich bin nicht einverstanden.'], ['Imaš pravo. / U pravu si.', 'Du hast recht.'], ['Zavisi od …', 'Es kommt auf … an.'], ['S jedne strane … s druge strane …', 'einerseits … andererseits …']],
}, `
mišljenje|die Meinung|💭|n
osećanje|das Gefühl|💗|n
strah|die Angst|😨|m
ljubav|die Liebe|❤️|f
ljut|wütend|😠
tužan|traurig|😢
ponosan|stolz|🦚
iznenađen|überrascht|😲
slagati se|einverstanden sein|🤝
bojati se|Angst haben|👻
radovati se|sich freuen|🥳
nadati se|hoffen|🤞`, `
Mislim da [imaš] pravo.|Ich glaube, dass du recht hast.|imam,ima,imati|Mislim da si u pravu;Ja mislim da imaš pravo
Ne [slažem] se s tobom.|Ich bin nicht deiner Meinung.|slažeš,slaže,slažu|Ja se ne slažem s tobom;Ne slažem se sa tobom
On se [boji] velikih pasa.|Er hat Angst vor großen Hunden.|bojim,bojiš,boje
Ona se raduje [letu].|Sie freut sich auf den Sommer.|leto,leta,letom
Žao [mi] je što nisi došla.|Es tut mir leid, dass du nicht gekommen bist. (zu einer Frau)|me,ja,moj
Dete se [uplašilo] grmljavine.|Das Kind hat sich vor dem Gewitter erschreckt.|uplašio,uplašila,uplaši
Mi se [nadamo] da ćete doći.|Wir hoffen, dass ihr kommt.|nadate,nadaju,nadam|Nadamo se da ćete doći
Roditelji su [ponosni] na nju.|Die Eltern sind stolz auf sie. (eine Frau)|ponosan,ponosna,ponosne
Zašto [ste] bili tako ljuti?|Warum wart ihr so wütend?|smo,su,si
One su bile [iznenađene] poklonom.|Sie waren von dem Geschenk überrascht. (nur Frauen)|iznenađeni,iznenađen,iznenađena
Čini [mu] se da niko ne sluša.|Ihm scheint, dass niemand zuhört.|ga,njega,on`);

U('obicaji', 'B1', 'Srbija i običaji', 'Kultur, Feste, Anrede', {
  h: 'Vokativ: jemanden ansprechen',
  p: ['Wer jemanden ruft oder anredet, benutzt einen eigenen Fall. Männlich **-e** (**brate!**, **doktore!**) oder **-u** nach weichen Lauten (**prijatelju!**), weiblich oft **-o** (**ženo!**, **bako!**) oder unverändert bei Namen (**Ana!**).', 'Die **slava** ist das Fest des Familienpatrons und typisch serbisch. Man gratuliert mit **Srećna slava, domaćine!**'],
  t: [['Nominativ', 'Anrede'], ['brat', 'brate!'], ['prijatelj', 'prijatelju!'], ['gospodin', 'gospodine!'], ['gospođa', 'gospođo!'], ['Marko', 'Marko!'], ['Petar', 'Petre!'], ['sestra', 'sestro!']],
}, `
običaj|der Brauch|🎏|m
praznik|der Feiertag|🎊|m
slava|das Fest des Familienpatrons|🕯️|f
gost|der Gast|🛎️|m
domaćin|der Gastgeber|🏡|m
kolo|der Reigentanz|💃|n
Božić|Weihnachten|🎄|m
Uskrs|Ostern|🥚|m
svadba|die Hochzeit|💒|f
živeli|prost|🥂
čestitati|gratulieren|🎉
tradicija|die Tradition|🏺|f`, `
Srećna slava, [domaćine]!|Alles Gute zur Slava, Gastgeber!|domaćin,domaćina,domaćinu
Gde si, [brate], dugo te nisam video!|Wo steckst du, Bruder, ich habe dich lange nicht gesehen! (Mann)|brat,brata,bratu
Dobar dan, [gospođo] Jovanović!|Guten Tag, Frau Jovanović!|gospođa,gospođu,gospođe
Božić se u Srbiji [slavi] sedmog januara.|Weihnachten wird in Serbien am siebten Januar gefeiert.|slave,slavio,slavim|U Srbiji se Božić slavi sedmog januara
Na svadbi su svi [igrali] kolo.|Auf der Hochzeit haben alle Kolo getanzt.|igrao,igrala,igraju
Baba je [spremila] slavski kolač.|Oma hat den Slava-Kuchen vorbereitet.|spremio,spremilo,spremati|Baba je slavski kolač spremila
Gosti [donose] vino i cveće.|Die Gäste bringen Wein und Blumen mit.|donosi,donosimo,donosite
Čestitam [ti] rođendan!|Ich gratuliere dir zum Geburtstag!|te,tebe,tvoj
Kako vi [slavite] Uskrs?|Wie feiert ihr Ostern?|slavimo,slave,slaviš|Kako slavite Uskrs
Podignimo čaše: [živeli]!|Heben wir die Gläser: Prost!|živela,živeo,živi
Taj običaj postoji više od sto [godina].|Diesen Brauch gibt es seit mehr als hundert Jahren.|godine,godinu,godinama`);

/* ───────────── Verben ─────────────
   Infinitiv|deutsch|ja,ti,on,mi,vi,oni|Partizip er|Partizip sie|Hinweis */
const VERBS = `
biti|sein|sam,si,je,smo,ste,su|bio|bila|Zukunft auch: biću, bićeš, biće
imati|haben|imam,imaš,ima,imamo,imate,imaju|imao|imala|verneint: nemam, nemaš, nema
raditi|arbeiten, tun|radim,radiš,radi,radimo,radite,rade|radio|radila|
govoriti|sprechen|govorim,govoriš,govori,govorimo,govorite,govore|govorio|govorila|
učiti|lernen|učim,učiš,uči,učimo,učite,uče|učio|učila|
voleti|lieben, mögen|volim,voliš,voli,volimo,volite,vole|voleo|volela|
živeti|leben, wohnen|živim,živiš,živi,živimo,živite,žive|živeo|živela|
videti|sehen|vidim,vidiš,vidi,vidimo,vidite,vide|video|videla|
misliti|denken|mislim,misliš,misli,mislimo,mislite,misle|mislio|mislila|
trčati|rennen|trčim,trčiš,trči,trčimo,trčite,trče|trčao|trčala|
sedeti|sitzen|sedim,sediš,sedi,sedimo,sedite,sede|sedeo|sedela|
nositi|tragen|nosim,nosiš,nosi,nosimo,nosite,nose|nosio|nosila|
voziti|fahren (lenken)|vozim,voziš,vozi,vozimo,vozite,voze|vozio|vozila|
kupiti|kaufen|kupim,kupiš,kupi,kupimo,kupite,kupe|kupio|kupila|vollendet
otvoriti|öffnen|otvorim,otvoriš,otvori,otvorimo,otvorite,otvore|otvorio|otvorila|vollendet
zaboraviti|vergessen|zaboravim,zaboraviš,zaboravi,zaboravimo,zaboravite,zaborave|zaboravio|zaboravila|vollendet
čitati|lesen|čitam,čitaš,čita,čitamo,čitate,čitaju|čitao|čitala|
gledati|schauen|gledam,gledaš,gleda,gledamo,gledate,gledaju|gledao|gledala|
slušati|hören|slušam,slušaš,sluša,slušamo,slušate,slušaju|slušao|slušala|
znati|wissen, kennen|znam,znaš,zna,znamo,znate,znaju|znao|znala|
pitati|fragen|pitam,pitaš,pita,pitamo,pitate,pitaju|pitao|pitala|
čekati|warten|čekam,čekaš,čeka,čekamo,čekate,čekaju|čekao|čekala|
kuvati|kochen|kuvam,kuvaš,kuva,kuvamo,kuvate,kuvaju|kuvao|kuvala|
spavati|schlafen|spavam,spavaš,spava,spavamo,spavate,spavaju|spavao|spavala|
morati|müssen|moram,moraš,mora,moramo,morate,moraju|morao|morala|
dati|geben|dam,daš,da,damo,date,daju|dao|dala|vollendet
piti|trinken|pijem,piješ,pije,pijemo,pijete,piju|pio|pila|
jesti|essen|jedem,jedeš,jede,jedemo,jedete,jedu|jeo|jela|
pisati|schreiben|pišem,pišeš,piše,pišemo,pišete,pišu|pisao|pisala|
putovati|reisen|putujem,putuješ,putuje,putujemo,putujete,putuju|putovao|putovala|
ići|gehen|idem,ideš,ide,idemo,idete,idu|išao|išla|
doći|kommen|dođem,dođeš,dođe,dođemo,dođete,dođu|došao|došla|vollendet
otići|weggehen|odem,odeš,ode,odemo,odete,odu|otišao|otišla|vollendet
reći|sagen|kažem,kažeš,kaže,kažemo,kažete,kažu|rekao|rekla|Gegenwart von kazati
uzeti|nehmen|uzmem,uzmeš,uzme,uzmemo,uzmete,uzmu|uzeo|uzela|vollendet
početi|anfangen|počnem,počneš,počne,počnemo,počnete,počnu|počeo|počela|vollendet
pomoći|helfen|pomognem,pomogneš,pomogne,pomognemo,pomognete,pomognu|pomogao|pomogla|vollendet
razumeti|verstehen|razumem,razumeš,razume,razumemo,razumete,razumeju|razumeo|razumela|
smeti|dürfen|smem,smeš,sme,smemo,smete,smeju|smeo|smela|
moći|können|mogu,možeš,može,možemo,možete,mogu|mogao|mogla|
hteti|wollen|hoću,hoćeš,hoće,hoćemo,hoćete,hoće|hteo|htela|verneint: neću, nećeš, neće`
.trim().split('\n').map(l => { const [inf, de, pr, m, f, note] = l.split('|'); return { inf, de, pr: pr.split(','), m, f, note }; });

/* ───────────── Lesegeschichten ───────────── */
const STORIES = [];
const STORY = (id, level, e, sr, de, text, quiz) => STORIES.push({
  id, level, e, sr, de,
  lines: text.trim().split('\n').map(l => { const [s, d] = l.split('|'); return { sr: s.trim(), de: d }; }),
  quiz: quiz.trim().split('\n').map(l => { const [q, ...a] = l.trim().split('|'); return { q, a }; }),
});
STORY('mila', 'A1', '🐈', 'Mačka Mila', 'Die Katze Mila', `
Ovo je Mila.|Das ist Mila.
Mila je mala bela mačka.|Mila ist eine kleine weiße Katze.
Ona živi u velikoj kući.|Sie lebt in einem großen Haus.
U kući žive Ana i njen brat Luka.|Im Haus wohnen Ana und ihr Bruder Luka.
Ana voli Milu, ali Luka voli pse.|Ana liebt Mila, aber Luka mag Hunde.
Mila pije mleko i spava na stolici.|Mila trinkt Milch und schläft auf dem Stuhl.
Danas Mila nije na stolici.|Heute ist Mila nicht auf dem Stuhl.
Gde je Mila? Ona je u Lukinoj torbi!|Wo ist Mila? Sie ist in Lukas Tasche!`, `
Welche Farbe hat Mila?|weiß|schwarz|grau|rot
Wer ist Luka?|Anas Bruder|Anas Vater|der Nachbar|ein Hund
Was mag Luka lieber?|Hunde|Katzen|Milch|Vögel
Wo schläft Mila normalerweise?|auf dem Stuhl|im Bett|im Garten|auf dem Tisch
Wo ist Mila heute?|in Lukas Tasche|auf dem Stuhl|in der Schule|bei Oma`);
STORY('pijaca', 'A1', '🍎', 'Subota na pijaci', 'Samstag auf dem Markt', `
Danas je subota i Jelena ide na pijacu.|Heute ist Samstag und Jelena geht auf den Markt.
Njen sin Marko ide s njom.|Ihr Sohn Marko geht mit ihr.
Oni kupuju jabuke, sir i krompir.|Sie kaufen Äpfel, Käse und Kartoffeln.
„Koliko koštaju jabuke?“, pita Jelena.|„Wie viel kosten die Äpfel?“, fragt Jelena.
„Kilo košta sto dinara“, kaže prodavac.|„Das Kilo kostet hundert Dinar“, sagt der Verkäufer.
Jelena uzima dva kila.|Jelena nimmt zwei Kilo.
Marko je gladan i jede jednu jabuku.|Marko ist hungrig und isst einen Apfel.
Kod kuće ima samo pet jabuka.|Zu Hause sind nur noch fünf Äpfel da.
„Marko, gde su jabuke?“, pita majka. Marko ćuti.|„Marko, wo sind die Äpfel?“, fragt die Mutter. Marko schweigt.`, `
Welcher Tag ist heute?|Samstag|Sonntag|Montag|Freitag
Was kaufen sie nicht?|Fisch|Käse|Äpfel|Kartoffeln
Wie viel kostet ein Kilo Äpfel?|hundert Dinar|zwei Dinar|fünf Dinar|zwanzig Dinar
Wie viel Kilo Äpfel nimmt Jelena?|zwei|eins|fünf|zehn
Warum fehlen am Ende Äpfel?|Marko hat sie gegessen.|Sie waren zu teuer.|Der Verkäufer hat sie behalten.|Jelena hat sie verschenkt.`);
STORY('skola', 'A1', '🎒', 'Prvi dan u školi', 'Der erste Schultag', `
Nina ima sedam godina.|Nina ist sieben Jahre alt.
Danas ona prvi put ide u školu.|Heute geht sie zum ersten Mal in die Schule.
Budi se rano, u šest sati.|Sie wacht früh auf, um sechs Uhr.
Njena torba je nova i crvena.|Ihre Tasche ist neu und rot.
Otac pita: „Da li si spremna?“|Der Vater fragt: „Bist du bereit?“
U školi Nina sedi pored devojčice koja se zove Sara.|In der Schule sitzt Nina neben einem Mädchen, das Sara heißt.
Sara govori srpski i mađarski.|Sara spricht Serbisch und Ungarisch.
One se igraju i smeju.|Sie spielen und lachen.
Popodne Nina kaže: „Tata, imam drugaricu!“|Am Nachmittag sagt Nina: „Papa, ich habe eine Freundin!“`, `
Wie alt ist Nina?|sieben|sechs|acht|neun
Wann wacht sie auf?|um sechs|um sieben|um acht|um fünf
Wie sieht die Tasche aus?|neu und rot|alt und blau|neu und grün|klein und schwarz
Welche Sprachen spricht Sara?|Serbisch und Ungarisch|Serbisch und Deutsch|Ungarisch und Deutsch|nur Serbisch
Worüber freut sich Nina am Ende?|Sie hat eine Freundin.|Sie hat frei.|Sie bekommt eine Tasche.|Sie darf schlafen.`);
STORY('kafa', 'A1', '☕', 'Kafa u Beogradu', 'Kaffee in Belgrad', `
Tomas je iz Hamburga i uči srpski.|Thomas ist aus Hamburg und lernt Serbisch.
On sedi u kafiću u Beogradu.|Er sitzt in einem Café in Belgrad.
Konobarica pita: „Šta želite?“|Die Kellnerin fragt: „Was wünschen Sie?“
Tomas kaže: „Jednu kafu, molim.“|Thomas sagt: „Einen Kaffee, bitte.“
„Domaću ili espreso?“|„Serbischen Mokka oder Espresso?“
Tomas ne razume, ali kaže: „Da!“|Thomas versteht nicht, sagt aber: „Ja!“
Konobarica se smeje i donosi dve kafe.|Die Kellnerin lacht und bringt zwei Kaffee.
Sada Tomas zna: domaća kafa je jaka i dobra.|Jetzt weiß Thomas: „Domaća kafa“, der serbische Mokka, ist stark und gut.`, `
Woher kommt Thomas?|aus Hamburg|aus Belgrad|aus Wien|aus Berlin
Was bestellt er?|einen Kaffee|zwei Kaffee|einen Tee|ein Wasser
Was macht er, als er die Frage nicht versteht?|Er sagt einfach Ja.|Er fragt noch einmal.|Er geht weg.|Er sagt Nein.
Was bringt die Kellnerin?|zwei Kaffee|einen Kaffee|die Rechnung|nichts
Wie ist „domaća kafa“?|stark und gut|schwach|süß und kalt|zu teuer`);
STORY('kljuc', 'A2', '🔑', 'Izgubljeni ključ', 'Der verlorene Schlüssel', `
Juče je Milan izgubio ključ od stana.|Gestern hat Milan den Wohnungsschlüssel verloren.
Tražio ga je u džepu, u torbi i u autu.|Er suchte ihn in der Tasche seiner Jacke, in der Tasche und im Auto.
Nije ga našao.|Er fand ihn nicht.
Pozvao je sestru, ali ona nije mogla da dođe.|Er rief seine Schwester an, aber sie konnte nicht kommen.
Onda je seo ispred vrata i čekao.|Dann setzte er sich vor die Tür und wartete.
Posle jednog sata došla je komšinica Vera.|Nach einer Stunde kam die Nachbarin Vera.
„Milane, zašto sediš tu? Vrata su otvorena!“|„Milan, warum sitzt du da? Die Tür ist offen!“
Milan je zaboravio da zaključa vrata, a ključ je bio na stolu.|Milan hatte vergessen, die Tür abzuschließen, und der Schlüssel lag auf dem Tisch.`, `
Šta je Milan izgubio?|ključ|telefon|torbu|novac
Koga je pozvao?|sestru|komšinicu|brata|majku
Koliko dugo je čekao?|jedan sat|dva sata|ceo dan|pet minuta
Ko je Vera?|komšinica|sestra|majka|lekarka
Gde je bio ključ?|na stolu|u džepu|u autu|kod sestre`);
STORY('more', 'A2', '🌊', 'Put na more', 'Die Reise ans Meer', `
Prošlog leta porodica Petrović je putovala na more.|Letzten Sommer reiste die Familie Petrović ans Meer.
Krenuli su rano ujutru, u četiri sata.|Sie fuhren früh am Morgen los, um vier Uhr.
Otac je vozio, majka je gledala kartu, a deca su spavala.|Der Vater fuhr, die Mutter schaute auf die Karte und die Kinder schliefen.
Posle osam sati videli su more.|Nach acht Stunden sahen sie das Meer.
„Plavo je kao nebo!“, viknula je mala Tea.|„Es ist blau wie der Himmel!“, rief die kleine Tea.
Tada je otac pitao: „Gde je veliki kofer?“|Da fragte der Vater: „Wo ist der große Koffer?“
Svi su ćutali. Kofer je ostao kod kuće.|Alle schwiegen. Der Koffer war zu Hause geblieben.
Kupili su nove peškire i kape, i to je bio njihov najlepši odmor.|Sie kauften neue Handtücher und Mützen, und es war ihr schönster Urlaub.`, `
Kada su krenuli?|u četiri ujutru|u osam ujutru|u podne|uveče
Ko je vozio?|otac|majka|Tea|deda
Koliko dugo su putovali do mora?|osam sati|četiri sata|dva dana|jedan sat
Šta su zaboravili?|kofer|kartu|Teu|novac
Kakav je bio odmor?|najlepši|dosadan|kratak i loš|preskup`);
STORY('recept', 'A2', '🥧', 'Bakina pita', 'Omas Pita', `
Kad sam bila mala, baba je svake nedelje pravila pitu sa sirom.|Als ich klein war, machte Oma jeden Sonntag Pita mit Käse.
Kuhinja je mirisala na toplo testo.|Die Küche roch nach warmem Teig.
Ja sam joj pomagala: mešala sam sir i jaja.|Ich half ihr: Ich mischte den Käse und die Eier.
Jednom sam umesto soli stavila šećer.|Einmal gab ich statt Salz Zucker hinein.
Baba je probala pitu i nasmejala se.|Oma probierte die Pita und lachte.
„Ovo je najbolji kolač na svetu!“, rekla je.|„Das ist der beste Kuchen der Welt!“, sagte sie.
Danas ja pravim pitu za svoju decu.|Heute mache ich die Pita für meine Kinder.
Ponekad namerno stavim malo šećera.|Manchmal gebe ich absichtlich ein bisschen Zucker hinein.`, `
Kada je baba pravila pitu?|svake nedelje|svakog dana|za Božić|jednom godišnje
Šta je bilo u piti?|sir i jaja|meso i luk|jabuke|krompir
Koju grešku je devojčica napravila?|Stavila je šećer umesto soli.|Zaboravila je sir.|Pojela je pitu.|Izgubila je recept.
Kako je baba reagovala?|Nasmejala se.|Bila je ljuta.|Plakala je.|Ništa nije rekla.
Za koga ona danas pravi pitu?|za svoju decu|za babu|za komšije|za goste`);
STORY('stan', 'A2', '🏢', 'Novi stan', 'Die neue Wohnung', `
Sofija i Nemanja traže stan u Novom Sadu.|Sofija und Nemanja suchen eine Wohnung in Novi Sad.
Prvi stan je bio lep, ali preskup.|Die erste Wohnung war schön, aber zu teuer.
Drugi je bio jeftiniji, ali mračan i hladan.|Die zweite war billiger, aber dunkel und kalt.
Treći stan se nalazi na petom spratu, bez lifta.|Die dritte Wohnung liegt im fünften Stock, ohne Aufzug.
Nemanja kaže: „Neću svaki dan da idem peške gore!“|Nemanja sagt: „Ich will nicht jeden Tag zu Fuß hochgehen!“
Sofija otvara prozor i vidi Dunav i tvrđavu.|Sofija öffnet das Fenster und sieht die Donau und die Festung.
„Dođi i pogledaj“, kaže ona tiho.|„Komm und schau“, sagt sie leise.
Nemanja gleda, ćuti, pa kaže: „Dobro. Biće to moj trening.“|Nemanja schaut, schweigt und sagt dann: „Gut. Das wird mein Training.“`, `
U kom gradu traže stan?|u Novom Sadu|u Beogradu|u Nišu|u Beču
Kakav je bio drugi stan?|mračan i hladan|lep i skup|velik i nov|mali i topao
Zašto Nemanja prvo neće treći stan?|Nema lifta.|Preskup je.|Hladan je.|Nema prozora.
Šta Sofija vidi kroz prozor?|Dunav i tvrđavu|more|planinu|stanicu
Šta su na kraju odlučili?|Uzeće treći stan.|Uzeće prvi stan.|Tražiće dalje.|Ostaće kod roditelja.`);
STORY('voz', 'B1', '🚆', 'Pismo u vozu', 'Der Brief im Zug', `
Kada je Jovana ušla u voz za Niš, na sedištu je našla pismo.|Als Jovana in den Zug nach Niš stieg, fand sie auf dem Sitz einen Brief.
Na koverti je pisalo samo: „Za onoga ko ovo nađe“.|Auf dem Umschlag stand nur: „Für den, der das findet“.
Iako je znala da ne treba čitati tuđa pisma, otvorila ga je.|Obwohl sie wusste, dass man fremde Briefe nicht lesen soll, öffnete sie ihn.
„Ako čitaš ovo, učini danas nešto dobro za nepoznatog čoveka“, pisalo je unutra.|„Wenn du das liest, tu heute etwas Gutes für einen Unbekannten“, stand darin.
Jovana je podigla pogled i videla staricu koja nije mogla da podigne kofer.|Jovana blickte auf und sah eine alte Frau, die ihren Koffer nicht heben konnte.
Pomogla joj je, i razgovarale su do kraja puta.|Sie half ihr, und sie unterhielten sich bis zum Ende der Fahrt.
Pre nego što je izašla, Jovana je vratila pismo na sedište.|Bevor sie ausstieg, legte Jovana den Brief auf den Sitz zurück.
Kad se okrenula, starica se smešila, kao da je sve znala.|Als sie sich umdrehte, lächelte die alte Frau, als hätte sie alles gewusst.`, `
Gde je Jovana našla pismo?|na sedištu u vozu|na stanici|u koferu|kod kuće
Šta je pisalo na koverti?|Za onoga ko ovo nađe|Za Jovanu|Ne otvaraj|Za Niš
Šta je pismo tražilo?|da učini nešto dobro|da pošalje novac|da napiše odgovor|da siđe iz voza
Kome je Jovana pomogla?|starici s koferom|konduktoru|jednom detetu|svojoj majci
Šta je na kraju uradila s pismom?|Vratila ga je na sedište.|Ponela ga je kući.|Bacila ga je.|Dala ga je starici.`);
STORY('posao', 'B1', '💼', 'Razgovor za posao', 'Das Vorstellungsgespräch', `
Stefan je mesecima tražio posao, ali bez uspeha.|Stefan suchte monatelang Arbeit, aber ohne Erfolg.
Konačno su ga pozvali na razgovor u jednu veliku firmu.|Endlich lud ihn eine große Firma zum Gespräch ein.
Toga jutra autobus je kasnio, pa je Stefan morao da trči.|An jenem Morgen hatte der Bus Verspätung, also musste Stefan rennen.
Ispred zgrade se sudario s čovekom i prosuo mu kafu po košulji.|Vor dem Gebäude stieß er mit einem Mann zusammen und verschüttete ihm Kaffee übers Hemd.
Izvinio se i ponudio mu svoju čistu jaknu.|Er entschuldigte sich und bot ihm seine saubere Jacke an.
Deset minuta kasnije ušao je u kancelariju, a za stolom je sedeo isti čovek.|Zehn Minuten später betrat er das Büro, und am Tisch saß derselbe Mann.
„Diplomu imaju svi kandidati“, rekao je direktor, „ali jaknu mi je dao samo jedan.“|„Ein Diplom haben alle Bewerber“, sagte der Direktor, „aber eine Jacke hat mir nur einer gegeben.“
Stefan je počeo da radi sledećeg ponedeljka.|Stefan fing am nächsten Montag an zu arbeiten.`, `
Zašto je Stefan morao da trči?|Autobus je kasnio.|Zaboravio je jaknu.|Voleo je sport.|Padala je kiša.
Šta se desilo ispred zgrade?|Prosuo je kafu na čoveka.|Izgubio je diplomu.|Pao je na ulici.|Sreo je prijatelja.
Šta je ponudio čoveku?|svoju jaknu|novac|novu kafu|svoju diplomu
Ko je bio taj čovek?|direktor firme|vozač autobusa|drugi kandidat|konobar
Zašto je Stefan dobio posao?|jer je bio ljubazan|jer je imao diplomu|jer je došao prvi|jer je poznavao direktora`);
STORY('slava', 'B1', '🕯️', 'Prva slava', 'Die erste Slava', `
Lea je iz Kelna i prvi put ide na slavu kod momkove porodice.|Lea ist aus Köln und geht zum ersten Mal zur Slava bei der Familie ihres Freundes.
Pitala je Nikolu šta treba da ponese.|Sie fragte Nikola, was sie mitbringen soll.
„Vino, cveće i prazan stomak“, odgovorio je on.|„Wein, Blumen und einen leeren Magen“, antwortete er.
Na vratima ih je dočekala njegova majka sa žitom, koje se prvo proba.|An der Tür empfing sie seine Mutter mit Žito, das man zuerst probiert.
Zatim su stigli supa, sarma, pečenje i pet vrsta kolača.|Dann kamen Suppe, Sarma, Braten und fünf Sorten Kuchen.
Svaki put kad bi Lea rekla „ne mogu više“, tetka bi joj dodala još malo.|Jedes Mal, wenn Lea sagte „ich kann nicht mehr“, gab ihr die Tante noch ein bisschen dazu.
Uveče su svi pevali, a deda ju je naučio da igra kolo.|Am Abend sangen alle, und der Opa brachte ihr bei, Kolo zu tanzen.
„Dogodine dolaziš ponovo“, rekla je majka. To nije bilo pitanje.|„Nächstes Jahr kommst du wieder“, sagte die Mutter. Das war keine Frage.`, `
Odakle je Lea?|iz Kelna|iz Beograda|iz Berlina|iz Niša
Šta Nikola NIJE rekao da ponese?|kolač|vino|cveće|prazan stomak
Šta se prvo proba na slavi?|žito|supa|sarma|kolač
Šta je tetka radila?|Stalno joj je dodavala hranu.|Pevala je sama.|Učila je nemački.|Otišla je rano.
Ko ju je naučio da igra kolo?|deda|Nikola|tetka|majka`);
STORY('zvezda', 'B1', '🔭', 'Čovek koji je brojao zvezde', 'Der Mann, der die Sterne zählte', `
U jednom selu živeo je čovek koji je svake noći brojao zvezde.|In einem Dorf lebte ein Mann, der jede Nacht die Sterne zählte.
Komšije su mu se smejale: „Šta ćeš s tim brojevima?“|Die Nachbarn lachten ihn aus: „Was willst du mit diesen Zahlen?“
On bi samo slegnuo ramenima i nastavio da piše u svesku.|Er zuckte nur mit den Schultern und schrieb weiter in sein Heft.
Jedne zime dečak iz sela se izgubio u planini.|In einem Winter verirrte sich ein Junge aus dem Dorf im Gebirge.
Sneg je pokrio sve puteve i niko nije znao kuda da krene.|Der Schnee bedeckte alle Wege, und niemand wusste, wohin er gehen sollte.
Čovek je pogledao nebo i rekao: „Pratite me, ja znam gde je sever.“|Der Mann blickte zum Himmel und sagte: „Folgt mir, ich weiß, wo Norden ist.“
Pre zore su našli dečaka, promrzlog, ali živog.|Vor der Morgendämmerung fanden sie den Jungen, durchgefroren, aber am Leben.
Od tada se niko više nije smejao, a uveče su mnogi izlazili da broje s njim.|Seitdem lachte niemand mehr, und abends kamen viele heraus, um mit ihm zu zählen.`, `
Šta je čovek radio svake noći?|brojao je zvezde|pisao je pisma|šetao je planinom|pevao je
Kako su komšije reagovale na početku?|Smejale su mu se.|Pomagale su mu.|Bojale su ga se.|Nisu ga znale.
Ko se izgubio?|dečak iz sela|komšija|čovek sa sveskom|jedna žena
Kako je čovek našao put?|pomoću zvezda|pomoću karte|pomoću psa|slučajno
Šta se promenilo na kraju?|Mnogi su brojali s njim.|Čovek je otišao.|Prestao je da broji.|Dečak je otišao u grad.`);

/* Hörpaare: klingen ähnlich, bedeuten Verschiedenes */
const PAIRS = `
kuća|Haus|kuca|Hündchen
kosa|Haare|koza|Ziege
koža|Haut|koza|Ziege
sok|Saft|šok|Schock
voda|Wasser|vođa|Anführer
džep|Hosentasche|čep|Korken
pet|fünf|peć|Ofen
pita|Pita|peta|Ferse
šuma|Wald|suma|Summe
noć|Nacht|nož|Messer
kos|Amsel|koš|Korb
žena|Frau|cena|Preis
car|Zar, Kaiser|čar|Zauber
sat|Uhr|sad|jetzt`.trim().split('\n').map(l => { const p = l.split('|'); return [{ sr: p[0], de: p[1] }, { sr: p[2], de: p[3] }]; });

/* Kyrillisch: Latein → Kyrillisch in der Reihenfolge der Azbuka */
const AZBUKA = 'a а avion Flugzeug,b б baba Oma,v в voda Wasser,g г grad Stadt,d д dete Kind,đ ђ đak Schüler,e е ekran Bildschirm,ž ж žaba Frosch,z з zub Zahn,i и igra Spiel,j ј jabuka Apfel,k к kuća Haus,l л lampa Lampe,lj љ ljubav Liebe,m м more Meer,n н noć Nacht,nj њ njiva Acker,o о oko Auge,p п pas Hund,r р riba Fisch,s с sunce Sonne,t т torba Tasche,ć ћ ćerka Tochter,u у ulica Straße,f ф film Film,h х hleb Brot,c ц cvet Blume,č ч čaj Tee,dž џ džep Hosentasche,š ш šuma Wald'.split(',').map(x => x.split(' ')); // Latein, Kyrillisch, Beispiel, Deutsch

const PERSONS = [['ja', 0], ['ti', 1], ['on', 2], ['ona', 2], ['ono', 2], ['mi', 3], ['vi', 4], ['oni', 5], ['one', 5]];
const FUT = ['ću', 'ćeš', 'će', 'ćemo', 'ćete', 'će'], AUX = ['sam', 'si', 'je', 'smo', 'ste', 'su'];
/* Alle Formen eines Verbs: [{p: Person, tag: 'Mann'|'Frau'|'', form, full}] */
function forms(v, tense) {
  if (tense === 'pr') return PERSONS.map(([p, i]) => ({ p, tag: '', form: v.pr[i], full: `${p} ${v.pr[i]}` }));
  if (tense === 'fu') return PERSONS.map(([p, i]) => ({ p, tag: '', form: `${FUT[i]} ${v.inf}`, full: `${p} ${FUT[i]} ${v.inf}` }));
  const st = v.f.slice(0, -1), out = [], add = (p, tag, i, part) => out.push({ p, tag, form: `${AUX[i]} ${part}`, full: `${p} ${AUX[i]} ${part}` });
  add('ja', 'Mann', 0, v.m); add('ja', 'Frau', 0, v.f); add('ti', 'Mann', 1, v.m); add('ti', 'Frau', 1, v.f);
  add('on', '', 2, v.m); add('ona', '', 2, v.f); add('ono', '', 2, st + 'o');
  add('mi', '', 3, st + 'i'); add('vi', '', 4, st + 'i'); add('oni', '', 5, st + 'i'); add('one', '', 5, st + 'e');
  return out;
}
/* Verschmolzene Zukunft: raditi → radiću, jesti → ješću, ići → ići ću */
const shortFut = (v, i) => v.inf.endsWith('ći') ? `${v.inf} ${FUT[i]}` : v.inf.endsWith('sti') ? v.inf.slice(0, -3) + 'š' + FUT[i] : v.inf.slice(0, -2) + FUT[i];

if (typeof module !== 'undefined') module.exports = { UNITS, VERBS, STORIES, PAIRS, AZBUKA, forms, shortFut };
