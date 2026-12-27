// Prüft die Kursdaten auf Tippfehler in der Struktur. Aufruf: node tools/check.js
const D = require('./kurs.js'); let bad = 0; const e = m => { bad++; console.log('✗', m); };
const seen = {};
for (const u of D.UNITS) {
  if (u.words.length < 10) e(`${u.id}: nur ${u.words.length} Wörter`);
  if (!u.area) e(`${u.id}: keinem Thema zugeordnet`);
  if (new Set(u.all.map(w => w.sr)).size !== u.all.length) e(`${u.id}: Wort doppelt`);
  if (u.sents.length < 8) e(`${u.id}: zu wenige Sätze`);
  for (const w of u.all) { if (!w.de) e(`${u.id}: ${w.sr} ohne Deutsch`); const k = w.sr + '|' + w.de; if (seen[k]) e(`doppelt: ${k} in ${seen[k]} und ${u.id}`); seen[k] = u.id; }
  for (const s of u.sents) {
    if (!s.gap) e(`${u.id}: Lücke fehlt: ${s.sr}`);
    if (s.x.length !== 3) e(`${u.id}: ${s.x.length} falsche Formen: ${s.sr}`);
    if (s.x.includes(s.gap) || new Set(s.x).size !== s.x.length) e(`${u.id}: doppelte Antwort: ${s.sr}`);
    if (/[а-яђжљњћџ]/i.test(s.sr)) e('kyrillisches Zeichen: ' + s.sr);
  }
  for (const r of u.rules.t) if (r.length !== u.rules.t[0].length) e(`${u.id}: Tabelle schief: ${r}`);
}
for (const s of D.STORIES) for (const q of s.quiz) if (q.a.length !== 4 || new Set(q.a).size !== 4) e(`${s.id}: Quiz ${q.q}`);
for (const s of D.STORIES) for (const l of s.lines) if (!l.de) e(`${s.id}: ohne Deutsch ${l.sr}`);
for (const v of D.VERBS) if (v.pr.length !== 6) e(v.inf);
const n = k => D.UNITS.reduce((a, u) => a + u[k].length, 0);
console.log(`${D.UNITS.length} Themen, ${n('all')} Wörter, ${n('sents')} Sätze, ${D.VERBS.length} Verben, ${D.STORIES.length} Geschichten, ${bad} Fehler`);
process.exit(bad ? 1 : 0);
