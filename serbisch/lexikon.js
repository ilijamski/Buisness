/* ───── Formen-Wörterbuch: jedes Wort in allen Formen ─────
   Daten: lexikon.txt (Aufbau siehe tools/build-lexikon.py). Ein Eintrag besteht aus Stamm und Muster,
   nachgeschlagen wird über alle möglichen Stämme des eingetippten Wortes. */
let LEX = null, lexWait = null;
const loadLex = () => LEX ? Promise.resolve(LEX) : lexWait ||= fetch('lexikon.txt').then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => {
  const nl = t.indexOf('\n'), pats = JSON.parse(t.slice(0, nl)).map(p => p.split(',').map(c => c ? c.split('/').map(x => x === '=' ? '' : x) : null));
  pats.forEach(p => { p[0] ||= ['']; });
  const list = [], stems = new Map, de = new Map;
  for (const l of t.slice(nl + 1).split('\n')) {
    const [k, st, p, f, a, g] = l.split('|'), e = { k: k[0] === 'Z' ? 'A' : k[0], g: k[1] || '', name: k[0] === 'E', st, p: +p, f: +f, a, de: '', en: '', gov: '' };
    let m = g; if (e.k === 'S') [e.gov, m] = g.split('§'); if (m[0] === '~') e.en = m.slice(1); else e.de = m;
    e.k = e.k === 'E' ? 'N' : e.k; e.w = st + pats[e.p][0][0]; list.push(e);
    const key = plain(st); stems.has(key) ? stems.get(key).push(e) : stems.set(key, [e]);
    if (e.de) for (const d of e.de.split(/[,;]/)) { const q = bare(d); if (q) de.has(q) ? de.get(q).push(e) : de.set(q, [e]); }
  }
  return LEX = { pats, list, stems, de };
}).catch(e => { lexWait = null; throw e; });
const bare = s => s.toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/^\s*(der|die|das|sich|ein|eine|zu)\s+/, '').replace(/^\s*(der|die|das|sich)\s+/, '').trim();
const cells = e => e.cells ||= LEX.pats[e.p].map(c => c ? c.map(x => e.st + x) : []);
const cell = (e, i) => cells(e)[i + 1] || [];    // Platz 0 der Muster ist die Grundform

/* Wörter ohne eigene Beugungstabelle in den Daten */
const SIX = 'Nominativ|Genitiv|Dativ|Akkusativ|Instrumental|Lokativ'.split('|');
const PRON = {
  ja: ['ich', 'ja|mene, me|meni, mi|mene, me|mnom|meni'], ti: ['du', 'ti|tebe, te|tebi, ti|tebe, te|tobom|tebi'], on: ['er', 'on|njega, ga|njemu, mu|njega, ga|njim|njemu'], ono: ['es', 'ono|njega, ga|njemu, mu|njega, ga|njim|njemu'], ona: ['sie (eine Frau)', 'ona|nje, je|njoj, joj|nju, je, ju|njom|njoj'],
  mi: ['wir', 'mi|nas|nama, nam|nas|nama|nama'], vi: ['ihr, Sie', 'vi|vas|vama, vam|vas|vama|vama'], oni: ['sie (Männer oder gemischt)', 'oni|njih, ih|njima, im|njih, ih|njima|njima'], one: ['sie (nur Frauen)', 'one|njih, ih|njima, im|njih, ih|njima|njima'],
  sebe: ['sich, mich, dich … (selbst)', '|sebe, se|sebi|sebe, se|sobom|sebi'], ko: ['wer', 'ko|koga|kome|koga|kim|kome'], šta: ['was', 'šta|čega|čemu|šta|čim(e)|čemu'], niko: ['niemand', 'niko|nikoga|nikome|nikoga|nikim|nikome'], neko: ['jemand', 'neko|nekoga|nekome|nekoga|nekim|nekome'], ništa: ['nichts', 'ništa|ničega|ničemu|ništa|ničim|ničemu'], nešto: ['etwas', 'nešto|nečega|nečemu|nešto|nečim|nečemu'],
};
const NUM = 'jedan=eins|dva=zwei|tri=drei|četiri=vier|pet=fünf|šest=sechs|sedam=sieben|osam=acht|devet=neun|deset=zehn|jedanaest=elf|dvanaest=zwölf|trinaest=dreizehn|četrnaest=vierzehn|petnaest=fünfzehn|šesnaest=sechzehn|sedamnaest=siebzehn|osamnaest=achtzehn|devetnaest=neunzehn|dvadeset=zwanzig|trideset=dreißig|četrdeset=vierzig|pedeset=fünfzig|šezdeset=sechzig|sedamdeset=siebzig|osamdeset=achtzig|devedeset=neunzig|sto=hundert|dvesta=zweihundert|hiljadu=tausend'.split('|').map(x => x.split('='));
const SPECIAL = [
  ...Object.entries(PRON).map(([w, [de, f]]) => ({ k: 'O', w, de, f: 9, forms: f.split('|') })),
  ...NUM.filter(n => n[0] !== 'jedan').map(([w, de]) => ({ k: '#', w, de, f: 9, forms: w === 'dva' ? ['dva', 'dve', 'dvoje', 'dvojica'] : w === 'tri' ? ['tri', 'troje', 'trojica'] : [w] })),
];
const VSPEC = {
  biti: { a: 'i', pr: 'sam,si,je,smo,ste,su', neg: 'nisam,nisi,nije,nismo,niste,nisu', long: 'jesam,jesi,jeste,jesmo,jeste,jesu', imp: ['budi', 'budimo', 'budite'], imf: ['bejah', 'beše', 'beše', 'bejasmo', 'bejaste', 'bejahu'], aor: ['bih', 'bi', 'bi', 'bismo', 'biste', 'biše'], ci: 'budući', vsi: 'bivši' },
  hteti: { pr: 'hoću,hoćeš,hoće,hoćemo,hoćete,hoće', neg: 'neću,nećeš,neće,nećemo,nećete,neće', long: '', imp: [], imf: [], aor: ['htedoh', 'htede', 'htede', 'htedosmo', 'htedoste', 'htedoše'], ci: '', vsi: 'htevši' },
  imati: { neg: 'nemam,nemaš,nema,nemamo,nemate,nemaju' }, moći: { neg: '' },
};

/* Suche: serbische Grundform, gebeugte Form (auch ohne Häkchen oder kyrillisch) oder deutsches Wort */
function findForms(raw) {
  const w = norm(raw).replace(/ se$/, '').replace(/^se /, ''), hits = new Map, sc = (e, s) => { if (!hits.has(e) || hits.get(e) < s) hits.set(e, s); };
  if (!w) return [];
  for (const x of SPECIAL) { if (x.w === w) sc(x, 100); else if (x.forms.some(f => f.split(', ').includes(w))) sc(x, 61); else if (bare(x.de.split(',')[0]) === w) sc(x, 45); else if (plain(x.w) === plain(w) && plain(w).length > 1) sc(x, 40); }
  const look = (q, base) => {
    const pq = plain(q);
    for (let i = 0; i <= pq.length; i++) for (const e of LEX.stems.get(pq.slice(0, i)) || []) {
      const rest = pq.slice(i); if (!LEX.pats[e.p].some(c => c && c.some(x => plain(x) === rest))) continue;
      const lw = e.w.toLowerCase(), exact = cells(e).some(c => c.some(f => f.toLowerCase() === q));
      sc(e, base + (lw === q ? 60 : exact ? 40 : plain(lw) === pq ? 30 : 15) + e.f * (lw === q ? .3 : 1.6) - (e.name ? 6 : 0));
    }
  };
  look(w, 0);
  const verb = (b, s = 45) => { for (const e of LEX.stems.size ? findBase(b) : []) if (e.k === 'V') sc(e, s + e.f); };
  const fu = w.match(/^(.{2,}?)(ću|ćeš|će|ćemo|ćete)$/); if (fu) { verb(fu[1] + 'ti'); if (fu[1].endsWith('š')) verb(fu[1].slice(0, -1) + 'sti'); }
  if (/^ni(sam|si|je|smo|ste|su)$/.test(w) || /^(jesam|jesi|jeste|jesmo|jesu|beše|bejah|behu|budi|budite)$/.test(w)) verb('biti', 100);
  if (/^(ne|ho)ć(u|eš|e|emo|ete)$/.test(w)) verb('hteti', 100); if (/^nema(m|š|mo|te|ju)?$/.test(w)) verb('imati', 100);
  if (/^naj.{3,}/.test(w)) look(w.slice(3), -12);
  const de = bare(raw); for (const e of LEX.de.get(de) || []) sc(e, 44 + e.f);
  for (const a of ALLW) if (a.de.split(/[,;]/).some(d => bare(d) === de)) findBase(norm(a.sr).replace(/ se$/, '')).forEach(e => sc(e, 58));
  return [...hits].sort((a, b) => b[1] - a[1]).map(x => x[0]).filter((e, i, l) => i < 6 && (hits.get(e) > hits.get(l[0]) - 45));
}
const findBase = w => { const p = plain(w), out = []; for (let i = 0; i <= p.length; i++) for (const e of LEX.stems.get(p.slice(0, i)) || []) if (e.w.toLowerCase() === w) out.push(e); return out; };
const suggest = raw => { const w = plain(raw), d = bare(raw); if (w.length < 2) return []; return uniq([...LEX.list.filter(e => !e.name && (plain(e.w).startsWith(w) || (d.length > 2 && e.de && e.de.toLowerCase().split(/, /).some(x => bare(x).startsWith(d)))))].sort((a, b) => b.f - a.f || a.w.length - b.w.length), e => e.w).slice(0, 8); };
/* Unbekanntes Wort: beugen wie die Wörter, die genauso enden */
function guess(raw) {
  const w = norm(raw).replace(/ se$/, ''); if (!/^\p{L}{3,}$/u.test(w)) return null;
  for (let k = Math.min(w.length - 1, 7); k >= 3; k--) {
    const end = w.slice(-k), c = new Map; let ex = {};
    for (const e of LEX.list) if (!e.name && 'VNA'.includes(e.k) && e.w.endsWith(end) && w.endsWith(LEX.pats[e.p][0][0])) { const key = e.k + e.g + e.p; c.set(key, (c.get(key) || 0) + 1); if (!ex[key] || ex[key].f < e.f) ex[key] = e; }
    const best = [...c].sort((a, b) => b[1] - a[1])[0]; if (!best || best[1] < 2) continue;
    const m = ex[best[0]]; return { ...m, cells: null, st: w.slice(0, w.length - LEX.pats[m.p][0][0].length), w, de: '', en: '', a: '', f: 0, like: m.w };
  }
  return null;
}
const meaning = e => { const c = ALLW.find(a => norm(a.sr).replace(/ se$/, '') === e.w.toLowerCase() && (!a.g || e.k === 'N')); return e.k !== 'O' && c && !(e.k === 'S') ? c.de : e.de; };

/* Vorlesen: vorhandene Aufnahme, sonst die Stimme des Geräts */
let CLIPS = null, voice = null;
const clipOf = t => { if (!CLIPS) { CLIPS = {}; for (const p in AUDIO) for (const k in AUDIO[p]) CLIPS[k.toLowerCase()] ||= [p, k]; } return CLIPS[t.toLowerCase()]; };
const getVoice = () => { try { const v = speechSynthesis.getVoices(), f = l => v.find(x => x.lang.toLowerCase().startsWith(l)); voice = f('sr') || f('hr') || f('bs') || null; } catch { } return voice; };
try { getVoice(); speechSynthesis.addEventListener('voiceschanged', () => { const had = voice; getVoice(); if (!had && voice && stage.hidden && view() === 'suchen' && $('#fres')) drawForms(); }); } catch { }
function sayAny(t) { const c = clipOf(t); if (c) return play(...c); if (!getVoice()) return; stopAudio(); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = voice.lang; u.rate = .85; speechSynthesis.speak(u); }

/* ───── Tabellen ───── */
const PS6 = ['ja', 'ti', 'on / ona / ono', 'mi', 'vi', 'oni / one'], AUX6 = 'sam si je smo ste su'.split(' '), FU6 = 'ću ćeš će ćemo ćete će'.split(' '), KO6 = 'bih bi bi bismo biste bi'.split(' '), BU6 = 'budem budeš bude budemo budete budu'.split(' ');
const alt = a => (a || []).filter(Boolean).join(' / ');
const futOf = (inf, i) => inf.endsWith('ći') ? `${inf} ${FU6[i]}` : inf.endsWith('sti') ? inf.slice(0, -3) + 'š' + FU6[i] : inf.slice(0, -2) + FU6[i];
/* Eine Verbtabelle als Daten: [Titel, Hinweis, [[Person, Form, zum Vorlesen], …]] */
function verbTables(e, se) {
  const sp = VSPEC[e.w] || {}, C = i => cell(e, i), pr = sp.pr ? sp.pr.split(',') : [1, 2, 3, 4, 5, 6].map(i => alt(C(i))), pt = [10, 11, 12, 13, 14, 15].map(i => C(i)[0] || ''), r = se ? ' se' : '';
  const row6 = f => PS6.map((p, i) => { const x = f(i); return x && [p, x, (['ja', 'ti', 'on', 'mi', 'vi', 'oni'][i]) + ' ' + x.split(' / ')[0]]; }).filter(Boolean);
  const mf = i => i < 3 ? `${pt[0]} / ${pt[1]}` : `${pt[3]} / ${pt[4]}`, x3 = i => i === 2 && pt[2] ? ` / ${pt[2]}` : '';
  const perf = i => i === 2 && se ? `${mf(i)}${x3(i)} se` : `${mf(i)}${x3(i)} ${AUX6[i]}${r}`;
  const own = (sp.imp || [7, 8, 9].map(i => C(i)[0])), pf = e.a === 'p', out = [];
  out.push(['Gegenwart', e.w === 'reći' ? 'Hier nimmt man die Formen von kazati.' : pf ? 'Vollendetes Verb: steht nur nach Wörtern wie da, kad oder ako.' : e.w === 'biti' ? 'Betont und in Antworten: ' + sp.long.replace(/,/g, ', ') + '.' : e.w === 'hteti' ? 'Kurzformen für die Zukunft: ću, ćeš, će, ćemo, ćete, će.' : '', row6(i => pr[i] && pr[i].split(' / ').map(f => f + r).join(' / '))]);
  if (sp.neg) out.push(['Gegenwart, verneint', '', sp.neg.split(',').map((f, i) => [PS6[i], f, ['ja', 'ti', 'on', 'mi', 'vi', 'oni'][i] + ' ' + f])]);
  if (pt[0]) out.push(['Vergangenheit', 'männlich / weiblich / sächlich', row6(perf).map((x, i) => [x[0], x[1], `${i < 3 ? pt[0] : pt[3]} ${i === 2 && se ? '' : AUX6[i]}${r}`.replace('  ', ' ')])]);
  out.push(['Zukunft', 'Mit Pronomen getrennt: ja ću ' + (se ? 'se ' : '') + e.w + '.', row6(i => futOf(e.w, i) + r).map((x, i) => [x[0], x[1], x[1]])]);
  if (pt[0]) out.push(['Würde-Form', 'Potencijal: ich würde …', row6(i => `${mf(i)}${x3(i)} ${KO6[i]}${r}`).map((x, i) => [x[0], x[1], `${i < 3 ? pt[0] : pt[3]} ${KO6[i]}${r}`])]);
  if (own[0]) out.push(['Befehl', '', [['ti', own[0] + r + '!'], ['mi', own[1] + r + '!'], ['vi, Sie', own[2] + r + '!']].map(x => [...x, x[1]])]);
  if (pt[0]) out.push(['Futur II', 'Nach kad, ako, čim.', row6(i => `${BU6[i]}${r} ${mf(i)}${x3(i)}`).map((x, i) => [x[0], x[1], `${BU6[i]}${r} ${i < 3 ? pt[0] : pt[3]}`])], ['Vorvergangenheit', 'Was davor schon geschehen war.', row6(i => `${i < 3 ? 'bio / bila' : 'bili / bile'} ${AUX6[i]}${r} ${mf(i)}`).map((x, i) => [x[0], x[1], `${i < 3 ? 'bio' : 'bili'} ${AUX6[i]}${r} ${i < 3 ? pt[0] : pt[3]}`])]);
  const ao = sp.aor || [16, 17, 18, 19, 20, 21].map(i => alt(C(i))), im = sp.imf || [22, 23, 24, 25, 26, 27].map(i => alt(C(i)));
  if (ao[0]) out.push(['Aorist', 'Lebendiges Erzählen, vor allem in Büchern.', row6(i => ao[i] && ao[i] + r).map(x => [x[0], x[1], x[1].split(' / ')[0]])]);
  if (im[0]) out.push(['Imperfekt', 'Heute fast nur noch in alten Texten.', row6(i => im[i] && im[i] + r).map(x => [x[0], x[1], x[1].split(' / ')[0]])]);
  const ot = [['Grundform', e.w + r], ['Partizip m / f / n', pt.slice(0, 3).filter(Boolean).join(' / ')], ['Partizip Mehrzahl', pt.slice(3).filter(Boolean).join(' / ')], ['Passiv m / f / n', e.w === 'biti' ? '' : [30, 31, 32].map(i => C(i)[0]).filter(Boolean).join(' / ')], ['während man es tut', sp.ci ?? (pf ? '' : alt(C(28)))], ['nachdem man es tat', sp.vsi ?? alt(C(29))]].filter(x => x[1]);
  out.push(['Weitere Formen', '', ot.map(x => [...x, x[1].split(' / ')[0]])]);
  return out;
}
const CASE = [['Nominativ', 'ko? šta?', 'wer? was?'], ['Genitiv', 'koga? čega?', 'von wem? wovon?'], ['Dativ', 'kome? čemu?', 'wem?'], ['Akkusativ', 'koga? šta?', 'wen? was?'], ['Instrumental', 's kim? čime?', 'mit wem? womit?'], ['Lokativ', 'o kome? o čemu?', 'über wen? wo?'], ['Vokativ', 'ej!', 'Anrede']];
const NI = [0, 1, 2, 3, 4, 5, 6];
function nounRows(e) { return NI.map(i => [CASE[i][0], CASE[i][1], alt(cell(e, i)), alt(cell(e, i + 7))]); }
function adjRows(e) {
  const c = i => alt(cell(e, i)), nom = c(1) || c(2);
  return [['Nominativ', nom, c(8), c(13)], ['Genitiv', c(3), c(9), c(3)], ['Dativ, Lokativ', c(4) || c(7), c(10), c(4) || c(7)], ['Akkusativ', c(5) && c(5) !== nom ? `${nom} / ${c(5)}` : nom, c(11), c(13)], ['Instrumental', c(6), c(12), c(6)]];
}
const adjPl = e => { const c = i => alt(cell(e, i)); return [['Nominativ', c(14), c(16), c(17)], ['Genitiv', c(18), c(18), c(18)], ['Dativ, Lok., Instr.', c(19), c(19), c(19)], ['Akkusativ', c(15) || c(16), c(16), c(17)]]; };
const say = (txt, shown = txt) => { const first = txt.split(' / ')[0], can = first && (clipOf(first) || voice); return !shown ? '–' : can ? `<button class="w" data-say="${esc(first)}" lang="sr">${esc(T(shown))}</button>` : `<span lang="sr">${esc(T(shown))}</span>`; };
const table = (head, rows, cls = head.length > 3 ? 'wide' : '') => `<div class="scroll"><table class="ft ${cls}"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td>${r.slice(1).map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const KIND = { V: 'Verb', N: 'Nomen', A: 'Adjektiv', R: 'Adverb', S: 'Verhältniswort', I: 'unveränderlich', P: 'Pronomen', O: 'Pronomen', '#': 'Zahl' }, ASP = { i: 'unvollendet', p: 'vollendet', b: 'vollendet und unvollendet', ip: 'vollendet und unvollendet', bi: 'vollendet und unvollendet', bp: 'vollendet und unvollendet' }, GOV = { g: 'Genitiv', d: 'Dativ', a: 'Akkusativ', i: 'Instrumental', l: 'Lokativ' };
function formsHtml(e, se) {
  const w = e.w + (se ? ' se' : ''), m = meaning(e), sub = [KIND[e.k], e.k === 'N' && GEN[e.g], e.k === 'V' && ASP[VSPEC[e.w]?.a || e.a], e.name && 'Eigenname'].filter(Boolean).join(', ');
  let h = `<div class="fh"><h2>${say(w)}</h2><p><b>${esc(m || (e.en ? 'Englisch: ' + e.en : ''))}</b></p><p class="dim">${sub}</p></div>`;
  if (e.like) h += `<p class="warn">Dieses Wort steht nicht im Wörterbuch. Die Formen sind nach dem Muster von <b lang="sr">${esc(T(e.like))}</b> gebildet und können falsch sein.</p>`;
  if (e.k === 'V') h += `<div class="ftg">${verbTables(e, se).map(([t, n, r], i) => `<details ${i ? '' : 'open'}><summary>${t}</summary>${n ? `<p class="dim">${esc(n)}</p>` : ''}${table(['', ''], r.map(x => [esc(T(x[0])), say(x[2], x[1])]), 'nohead')}</details>`).join('')}</div>`;
  else if (e.k === 'N') h += table(['Fall', 'Einzahl', 'Mehrzahl'], nounRows(e).map(r => [`${r[0]}<small lang="sr">${esc(T(r[1]))}</small>`, say(r[2]), say(r[3])]));
  else if (e.k === 'A' || e.k === 'P') {
    h += `<h3>Einzahl</h3>${table(['Fall', 'männlich', 'weiblich', 'sächlich'], adjRows(e).map(r => [r[0], ...r.slice(1).map(x => say(x))]))}<h3>Mehrzahl</h3>${table(['Fall', 'männlich', 'weiblich', 'sächlich'], adjPl(e).map(r => [r[0], ...r.slice(1).map(x => say(x))]))}`;
    if (e.k === 'A' && cell(e, 1)[0] && cell(e, 2)[0] && cell(e, 1)[0] !== cell(e, 2)[0]) h += `<p>Mit bestimmter Bedeutung („der …“) heißt die männliche Form <b lang="sr">${esc(T(cell(e, 2)[0]))}</b>. Im Akkusativ männlich steht die zweite Form bei Menschen und Tieren.</p>`;
    if (cell(e, 20)[0]) h += `<h3>Steigerung</h3>${table(['', 'männlich', 'weiblich', 'sächlich'], [['mehr', ...[20, 21, 22].map(i => say(cell(e, i)[0] || ''))], ['am meisten', ...[20, 21, 22].map(i => say(cell(e, i)[0] ? 'naj' + cell(e, i)[0] : ''))]])}`;
  } else if (e.k === 'O') h += table(['Fall', 'Formen'], SIX.map((c, i) => [c, say(e.forms[i].split(', ')[0], e.forms[i])]).filter((_, i) => e.forms[i])) + '<p>Die kurzen Formen stehen unbetont an zweiter Stelle im Satz, die langen betont oder nach Verhältniswörtern.</p>';
  else if (e.k === '#') h += `<p>${e.w === 'dva' ? 'dva für männlich und sächlich, dve für weiblich, dvoje für Kinder und gemischte Gruppen, dvojica für zwei Männer.' : e.w === 'tri' ? 'Für Kinder und gemischte Gruppen troje, für drei Männer trojica.' : 'Diese Zahl verändert sich nicht.'} ${/^(dva|tri|četiri)$/.test(e.w) ? 'Danach steht die Form auf -a (männlich, sächlich) oder -e (weiblich): ' + e.w + ' brata, ' + (e.w === 'dva' ? 'dve' : e.w) + ' sestre.' : 'Danach steht der Genitiv Plural: ' + e.w + ' studenata.'}</p>`;
  else if (e.k === 'R') h += cell(e, 1)[0] ? table(['', ''], [['Grundstufe', say(e.w)], ['mehr', say(cell(e, 1)[0])], ['am meisten', say('naj' + cell(e, 1)[0])]], 'nohead') : '<p>Dieses Wort verändert sich nicht.</p>';
  else if (e.k === 'S') h += `<p>Danach steht: <b>${[...e.gov].map(x => GOV[x]).filter(Boolean).join(' oder ')}</b>. Das Wort selbst verändert sich nicht.</p>`;
  else h += '<p>Dieses Wort verändert sich nicht.</p>';
  return h;
}

/* ───── Ansicht „Alle Formen“ ───── */
let fq = '', fhits = [], fpick = 0, fse = false;
const FTRY = ['raditi', 'kuća', 'dobar', 'ići', 'čovek', 'schreiben'];
const formsTab = () => `<input class="in" id="fq" type="search" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="Serbisch oder Deutsch" aria-label="Wort eingeben" value="${esc(fq)}"><div id="fres" class="fres" aria-live="polite">${formsBody()}</div>`;
function formsBody() {
  if (!LEX) { loadLex().then(() => { if (fq) search(fq); else drawForms(); }).catch(() => { const r = $('#fres'); if (r) r.innerHTML = '<p>Das Wörterbuch konnte nicht geladen werden. Prüfe deine Verbindung.</p><button class="btn soft" data-fre="1">Noch einmal laden</button>'; }); return '<p>Das Wörterbuch wird geladen …</p>'; }
  if (!norm(fq)) return `<div class="chips">${FTRY.map(w => `<button class="chip" data-fw="${w}">${esc(w)}</button>`).join('')}</div><p class="dim">${LEX.list.length.toLocaleString('de-DE')} Wörter. Formen aus dem Lexikon <a href="http://hdl.handle.net/11356/1233" target="_blank" rel="noopener">srLex 1.3</a>, Bedeutungen teils aus <a href="https://kaikki.org" target="_blank" rel="noopener">Wiktionary</a>, beide unter <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.de" target="_blank" rel="noopener">CC BY-SA</a>.</p>`;
  const e = fhits[fpick], sg = suggest(fq).filter(x => !fhits.includes(x));
  const more = sg.length ? `<div class="chips"><span class="dim">Ähnlich:</span>${sg.map(x => `<button class="chip" data-fw="${esc(x.w)}" lang="sr">${esc(T(x.w))}</button>`).join('')}</div>` : '';
  const mine = norm(fq).length > 2 ? uniq(ALLW, w => w.sr).filter(w => w.sr.includes(' ') && (plain(w.sr).includes(plain(fq)) || w.de.toLowerCase().includes(fq.toLowerCase().trim()))).slice(0, 6) : []; // Wendungen aus dem Kurs
  if (!e && mine.length) return words(mine);
  if (!e) return `<p>Dieses Wort habe ich nicht gefunden. Prüfe die Schreibweise.</p>${more}${ask ? '<button class="btn soft" data-fask="1">Claude danach fragen</button><div id="fask"></div>' : ''}`;
  const tabs = fhits.length > 1 ? `<div class="chips" role="group" aria-label="Treffer">${fhits.map((x, i) => `<button class="chip" data-fp="${i}" aria-pressed="${i === fpick}"><span lang="sr">${esc(T(x.w))}</span> <small>${esc((meaning(x) || KIND[x.k]).split(',')[0].slice(0, 24))}</small></button>`).join('')}</div>` : '';
  return `${tabs}${formsHtml(e, fse && e.k === 'V')}<div class="row">${tasks(e).length ? '<button class="btn" data-fdo="1">Dieses Wort üben</button>' : ''}${e.k === 'V' ? `<button class="btn soft" data-fse="1" aria-pressed="${fse}">${fse ? 'Ohne se zeigen' : 'Mit se zeigen'}</button>` : ''}${ask ? '<button class="btn soft" data-fask="1">Beispielsätze von Claude</button>' : ''}</div><div id="fask"></div>${voice || clipOf(e.w) ? '' : '<p class="dim">Für dieses Wort gibt es keine Aufnahme, und dein Gerät hat keine serbische Stimme.</p>'}${more}`;
}
const drawForms = () => { const r = $('#fres'); if (r) r.innerHTML = formsBody(); };
function search(v) { fq = v; fpick = 0; if (LEX && norm(v)) { fhits = findForms(v); if (!fhits.length) { const g = guess(v); fhits = g ? [g] : []; } fse = / se$/.test(norm(v)); } drawForms(); }
function showForms(w) { fq = w; if (LEX) search(w); if (view() !== 'suchen') location.hash = 'suchen'; else render(0); }
$('#main').addEventListener('input', e => { if (e.target.id === 'fq') { clearTimeout(search.t); const v = e.target.value; search.t = setTimeout(() => search(v), 160); } });
$('#main').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.say) sayAny(d.say); else if (d.fw) { $('#fq').value = d.fw; search(d.fw); } else if (d.fp) { fpick = +d.fp; drawForms(); } else if (d.fse) { fse = !fse; drawForms(); }
  else if (d.fdo) drill(fhits[fpick]); else if (d.fre) drawForms(); else if (d.fask) askWord(b); else if (d.form) showForms(d.form);
});
async function askWord(b) {
  const box = $('#fask'), w = fhits[fpick]?.w || norm(fq), mine = fq; b.disabled = true; box.innerHTML = '<p>Claude überlegt …</p>';
  try {
    const r = await ask.json(`Du hilfst in einer Serbisch-Lernapp für Deutschsprachige. Erkläre das serbische Wort ${JSON.stringify(w.slice(0, 40))} (Standardserbisch, Ekavisch, lateinische Schrift). Gib drei kurze, natürliche Beispielsätze auf Niveau ${S.opt.lvl} mit verschiedenen Personen oder Fällen. Wenn es das Wort nicht gibt, lass "saetze" leer und sag es in "info". Antworte nur mit JSON: {"de":"deutsche Bedeutung","info":"ein kurzer Hinweis zum Gebrauch auf Deutsch","saetze":[{"sr":"","de":""}]}`, { cache: true });
    if (fq !== mine || !box.isConnected) return;
    box.innerHTML = `<div class="read"><p><b>${esc(r.de || '')}</b> ${esc(r.info || '')}</p>${(Array.isArray(r.saetze) ? r.saetze : []).slice(0, 4).map(s => `<div class="ln show"><b lang="sr" style="font-weight:500">${esc(T(String(s.sr || '')))}</b><span>${esc(s.de || '')}</span></div>`).join('')}<p class="dim">Von Claude geschrieben, kann Fehler enthalten.</p></div>`;
  } catch (e) { box.innerHTML = `<p>${e?.code === 'rate_limited' ? 'Dein Claude-Kontingent ist gerade ausgeschöpft.' : e?.code === 'not_granted' ? 'Dafür braucht die App deine Erlaubnis, Claude zu nutzen.' : 'Die Antwort kam nicht an. Versuche es noch einmal.'}</p>`; }
  b.disabled = false;
}

/* ───── Formen üben, mit jedem Wort ───── */
/* Aufgaben zu einem Wort: q = Aufgabe, pre/post = Satzrahmen, sol = richtige Formen, lv = ab Niveau */
const ONLY3 = new Set('boleti sviđati desiti dogoditi dešavati događati vredeti trebati ticati'.split(' ')); // nur er/sie/es und sie
const NOPL = new Set('voda muzika krompir jesen proleće tišina ljubav tama magla žurba sunce vreme mleko hleb so šećer kafa novac zdravlje sreća hrana jutro javnost redosled priroda vazduh kiša sneg'.split(' ')); // Mehrzahl ungewöhnlich
function tasks(e) {
  if (e.like || e.name) return [];
  const out = [], add = (lv, q, pre, sol, post = '', set = q) => { sol = sol.filter(Boolean); if (sol.length) out.push({ lv, q, pre, post, sol, set, e }); }, c = i => cell(e, i);
  if (e.k === 'V') {
    const sp = VSPEC[e.w] || {}, pr = sp.pr ? sp.pr.split(',').map(x => [x]) : [1, 2, 3, 4, 5, 6].map(c), P = ['ja', 'ti', 'ona', 'mi', 'vi', 'oni'], da = e.a === 'p' ? ['Hoću da ', 'Hoćeš da ', 'Ona hoće da ', 'Hoćemo da ', 'Hoćete da ', 'Oni hoće da '] : null;
    pr.forEach((f, i) => (!ONLY3.has(e.w) || i === 2 || i === 5) && add(0, 'Gegenwart', da ? da[i] : P[i] + ' ', f));
    if (c(10)[0]) { add(1, 'Vergangenheit', 'on je ', c(10)); add(1, 'Vergangenheit', 'ona je ', c(11)); add(1, 'Vergangenheit', 'ono je ', c(12)); add(1, 'Vergangenheit', 'oni su ', c(13)); add(1, 'Vergangenheit', 'one su ', c(14)); }
    if (!ONLY3.has(e.w)) [0, 1, 3].forEach(i => add(1, 'Zukunft, ein Ausdruck ohne Pronomen', `(${P[i]}) `, [futOf(e.w, i)]));
    const im = sp.imp || [7, 8, 9].map(i => c(i)[0]); if (im[0]) { add(2, 'Befehl', '(ti) ', [im[0]], '!'); add(2, 'Befehl', '(vi) ', [im[2]], '!'); }
    if (!VSPEC[e.w]) { if (e.a !== 'p') add(3, 'gleichzeitig: Form auf -ći', '', c(28)); add(3, 'vorher: Form auf -vši', '', c(29)); add(4, 'Aorist', 'ja ', c(16)); add(4, 'Aorist', 'oni ', c(21)); }
  } else if (e.k === 'N') {
    if (c(0)[0]) { add(0, 'Akkusativ, Einzahl', 'Vidim ', c(3), '.'); add(1, 'Genitiv, Einzahl', 'Nema ', c(1), '.'); add(2, 'Dativ, Einzahl', 'Idem ka ', c(2), '.'); add(1, 'Instrumental, Einzahl', 'Zajedno sa ', c(4), '.'); add(1, 'Lokativ, Einzahl', 'Pričamo o ', c(5), '.'); }
    if (!/(nje|stvo|ost)$/.test(e.w) && !NOPL.has(e.w)) { add(0, 'Nominativ, Mehrzahl', 'Ovo su ', c(7), '.'); add(1, 'Genitiv, Mehrzahl', 'Ovde je mnogo ', c(8), '.'); add(2, 'Dativ, Mehrzahl', 'Idem ka ', c(9), '.'); add(1, 'Akkusativ, Mehrzahl', 'Vidim ove ', e.g === 'n' ? [] : c(10), '.'); }
  } else if (e.k === 'A') {
    add(0, 'weiblich, Einzahl', 'Ona je ', c(8), '.'); add(0, 'sächlich, Einzahl', 'Ono je ', c(13), '.'); add(0, 'männlich, Mehrzahl', 'Oni su ', c(14), '.'); add(0, 'weiblich, Mehrzahl', 'One su ', c(16), '.');
    if (c(20)[0]) { add(1, 'Steigerung, männlich', 'On je još ', c(20), '.'); add(1, 'Steigerung, weiblich', 'Ona je još ', c(21), '.'); }
  }
  return out;
}
const lexOf = w => { if (!LEX || /\s/.test(w.sr)) return null; const b = w.sr.toLowerCase(), l = findBase(b).filter(e => 'VNA'.includes(e.k) && !e.name && (w.g ? e.k === 'N' && e.g === w.g : /(ti|ći)$/.test(b) ? e.k === 'V' : e.k !== 'N' || !cell(e, 0)[0])); return l.sort((a, c) => c.f - a.f)[0] || null; };
/* Formaufgaben zu den Wörtern einer Einheit, passend zum Niveau */
function unitTasks(us, n, typed) {
  const lv = Math.max(...us.map(u => LV(u.level))), seen = new Set, out = [];
  for (const w of shuffle(us.flatMap(u => u.all))) { const e = lexOf(w); if (!e || seen.has(e.w)) continue; const t = tasks(e).filter(x => x.lv <= lv && !(x.sol[0].toLowerCase() === e.w.toLowerCase())); if (!t.length) continue; seen.add(e.w); out.push({ t: 'wform', f: sample(t, 1)[0], de: w.de, typed }); if (out.length === n) break; }
  return out;
}
function drill(e) {
  const t = shuffle(tasks(e)), de = meaning(e) || e.en;
  session({ exs: [...t.slice(0, 5).map(f => ({ t: 'wform', f, de })), ...t.slice(3, 10).map(f => ({ t: 'wform', f, de, typed: 1 }))], again: () => drill(e) });
}
EX.wform = (c, x) => {
  const { f } = x, e = f.e, full = (f.pre.replace(/^\(.+?\) /, '') + f.sol[0] + f.post), sayIt = clipOf(full) ? full : f.sol[0];
  c.body.innerHTML = `<p class="task">${f.q}: Welche Form passt?</p><div class="big" lang="sr">${esc(T(f.pre))}<span class="gap">?</span>${esc(T(f.post))}</div><p><b lang="sr">${esc(T(e.w))}</b>: ${esc(x.de)}</p>`;
  const fin = () => { const g = $('.gap', c.body); g.textContent = T(f.sol[0]); g.classList.add('f'); sayAny(sayIt); return { sol: sr(full), q: `${f.q}: ${T(e.w)}` }; };
  if (x.typed) { c.body.insertAdjacentHTML('beforeend', field()); typed(c, v => { const r = check(v, [...f.sol, full].map(norm)), ok = r === 'ok' || r === 'dia'; c.result(ok, { ...fin(), user: v, msg: r === 'dia' ? 'Richtig, achte auf die Häkchen' : '' }); }); return; }
  const all = [...new Set(LEX.pats[e.p].flatMap((p, i) => p && i && i < (e.k === 'V' ? 17 : 24) ? [p[0]] : []).map(s => e.st + s))].filter(o => !f.sol.includes(o)), wrong = sample(all, 3), spare = shuffle(LEX.list.filter(o => o.k === e.k && o.f > 7).slice(0, 60));
  while (wrong.length < 3 && spare.length) { const o = spare.pop().w; if (!wrong.includes(o) && !f.sol.includes(o)) wrong.push(o); }
  const opts = shuffle([f.sol[0], ...wrong]); c.body.insertAdjacentHTML('beforeend', `<div class="opts two" lang="sr">${opts.map(o => `<button class="opt">${esc(T(o))}</button>`).join('')}</div>`); pickOne(c, opts.indexOf(f.sol[0]), fin);
};
