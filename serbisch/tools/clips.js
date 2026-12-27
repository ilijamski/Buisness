// Liste aller Audioclips als JSON: [{pack, key, text, voice}]
const D = require('../data.js'), { toCyr } = require('../translit.js'), out = [];
const V = ['Sophie', 'Nicholas'], add = (pack, key, v) => { if (!out.some(o => o.pack === pack && o.key === key)) out.push({ pack, key, text: toCyr(key), voice: V[v] }); };
const who = (de, i) => /\(Frau\)/.test(de) ? 0 : /\(Mann\)/.test(de) ? 1 : i % 2;
D.UNITS.forEach(u => { const p = 'u-' + u.id; u.words.forEach((w, i) => add(p, w.sr, i % 2)); u.sents.forEach((s, i) => add(p, s.sr, who(s.de, i))); });
D.VERBS.forEach((v, n) => { const p = 'v-' + n; add(p, v.inf, 0); for (const t of ['pr', 'pa', 'fu']) D.forms(v, t).forEach(f => add(p, f.full, f.tag ? +(f.tag === 'Mann') : +['ja', 'on', 'mi', 'oni'].includes(f.p))); });
D.STORIES.forEach((s, n) => { const v = s.id === 'recept' ? 0 : n % 2; s.lines.forEach(l => add('s-' + s.id, l.sr, v)); });
D.PAIRS.forEach((p, i) => p.forEach(w => add('pairs', w.sr, i % 2)));
D.AZBUKA.forEach((a, i) => add('azbuka', a[2], i % 2));
console.log(JSON.stringify(out));
