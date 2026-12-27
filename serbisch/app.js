/* ───── Helfer ───── */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n);
const uniq = (a, f) => { const s = new Set; return a.filter(x => !s.has(f(x)) && s.add(f(x))); };
const dayNum = (d = new Date) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const T = s => S.opt.cyr ? toCyr(s) : s;               // serbischer Text in der gewählten Schrift
const sr = s => `<span lang="sr">${esc(T(s))}</span>`;
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b lang="sr">$1</b>');
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2400); };

const IC = {
  learn: '<path d="M4 5h6M4 12h6M4 19h6M14 5h6M14 12h6M14 19h6"/>',
  play: '<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7.500 10.500v4M5.500 12.500h4M16 11.500h.01M18 14h.01"/>',
  read: '<path d="M12 6.500C9.500 4.500 6 4.500 3 5.500v13c3-1 6.500-1 9 1 2.500-2 6-2 9-1v-13c-3-1-6.500-1-9 1zM12 6.500v13"/>',
  find: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>',
  spk: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4.500 4.500 0 010 6M18.500 6.500a8 8 0 010 11"/>',
  slow: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', go: '<path d="M9 5l7 7-7 7"/>', back: '<path d="M15 5l-7 7 7 7"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0013 0M12 18v3"/>',
};
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
/* ───── Lernstand ───── */
const KEY = 'serbisch-vuk-1';
const fresh = () => ({ pts: 0, sk: { n: 0, last: 0 }, log: {}, done: {}, w: {}, err: [], st: {}, g: {}, v: {}, ex: {}, name: '', opt: { cyr: false, snd: true, mic: false, goal: 60, lvl: 'A1', dir: 'sd', f: '' } });
let S = fresh();
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) S = { ...S, ...o, opt: { ...S.opt, ...o.opt } }; } catch { }
let cloud = null, dirty = false, busy = false;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } dirty = true; clearTimeout(save.t); save.t = setTimeout(push, 2500); }
async function push() {
  if (!cloud || busy || !dirty) return; busy = true; dirty = false;
  try { await cloud.set({ json: JSON.stringify(S) }); } catch { dirty = true; } busy = false;
}
/* Zwei Geräte zusammenführen: Es gilt immer der weitere Stand. */
function merge(o) {
  const max = (a, b) => { for (const k in b) a[k] = Math.max(a[k] || 0, b[k]); };
  S.pts = Math.max(S.pts, o.pts || 0); max(S.log, o.log || {}); max(S.g, o.g || {}); max(S.st, o.st || {}); max(S.v, o.v || {}); max(S.ex, o.ex || {});
  if (o.sk && (o.sk.last > S.sk.last || (o.sk.last === S.sk.last && o.sk.n > S.sk.n))) S.sk = { ...o.sk };
  for (const k in o.done || {}) S.done[k] = [...Array(SLOTS).keys()].map(i => Math.max(S.done[k]?.[i] || 0, o.done[k][i] || 0));
  for (const k in o.w || {}) if (!S.w[k] || o.w[k][1] > S.w[k][1]) S.w[k] = [...o.w[k]];
  S.err = [...new Set([...S.err, ...(o.err || [])])].slice(-40); S.name ||= o.name || '';
}
function addPts(n) {
  if (n <= 0) return; const d = dayNum(), before = S.log[d] || 0;
  S.pts += n; S.log[d] = before + n; for (const k in S.log) if (k < d - 60) delete S.log[k];
  if (S.sk.last !== d) S.sk = { n: S.sk.last === d - 1 ? S.sk.n + 1 : 1, last: d };
  if (before < S.opt.goal && S.log[d] >= S.opt.goal) setTimeout(() => toast('Tagesziel geschafft!'), 900);
  save();
}
const streak = () => S.sk.last >= dayNum() - 1 ? S.sk.n : 0;
const GAP = [0, 1, 2, 4, 8, 16, 35];
function mark(k, ok) { const b = S.w[k]?.[0] || 0, n = ok ? Math.min(6, b + 1) : 0; S.w[k] = [n, dayNum() + GAP[n]]; }
const ALLW = UNITS.flatMap(u => u.all.map(w => ({ ...w, u: u.id, lv: u.level, k: u.id + ':' + w.sr })));
const BYK = Object.fromEntries(ALLW.map(w => [w.k, w]));
UNITS.forEach((u, i) => { u.n = i; u.sents.forEach((s, j) => { s.u = u.id; s.k = u.id + '#' + j; }); });
const BYU = Object.fromEntries(UNITS.map(u => [u.id, u]));
const BYS = Object.fromEntries(UNITS.flatMap(u => u.sents.map(s => [s.k, s])));
const due = () => ALLW.filter(w => S.w[w.k] && S.w[w.k][1] <= dayNum());

/* ───── Ton ───── */
const el = new Audio(), packs = {}; el.preload = 'auto';
const loadPack = p => packs[p] ||= fetch(`audio/${p}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(e => { delete packs[p]; throw e; });
let playId = 0;
async function play(pack, key, slow) {
  const id = ++playId, pos = AUDIO[pack]?.[key]; el._done?.(); if (!pos) return;
  try {
    const b = await loadPack(pack); if (id !== playId) return;
    if (el._u) URL.revokeObjectURL(el._u);
    el.src = el._u = URL.createObjectURL(new Blob([b.slice(...pos)], { type: 'audio/mpeg' }));
    el.preservesPitch = true; el.defaultPlaybackRate = el.playbackRate = slow ? .65 : 1;
    await el.play();
    await new Promise(r => { el._done = el.onended = el.onpause = el.onerror = r; });
  } catch (e) { if (e?.name !== 'NotAllowedError' && e?.name !== 'AbortError') toast('Ton konnte nicht geladen werden. Prüfe deine Verbindung.'); }
  return id === playId;
}
const stopAudio = () => { playId++; el.pause(); };
const sayW = (w, slow) => play('u-' + w.u, w.sr, slow), sayS = (s, slow) => play('u-' + s.u, s.sr, slow);
const spk = (pack, key, big) => `<button class="spk ${big ? 'big' : ''}" data-p="${esc(pack)}" data-k="${esc(key)}" aria-label="Anhören">${ic('spk')}</button>`;
const slowBtn = (pack, key) => `<button class="spk slow" data-p="${esc(pack)}" data-k="${esc(key)}" data-slow="1" aria-label="Langsam anhören">${ic('slow')}</button>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) play(b.dataset.p, b.dataset.k, b.dataset.slow); });
let ac;
function beep(ok) {
  if (!S.opt.snd) return;
  try {
    ac ||= new (window.AudioContext || webkitAudioContext); ac.resume(); const t = ac.currentTime;
    (ok ? [660, 990] : [230, 170]).forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ok ? 'triangle' : 'square'; o.frequency.value = f; g.gain.setValueAtTime(ok ? .12 : .05, t + i * .09); g.gain.exponentialRampToValueAtTime(.001, t + i * .09 + .16); o.connect(g).connect(ac.destination); o.start(t + i * .09); o.stop(t + i * .09 + .18); });
  } catch { }
}

/* ───── Antworten prüfen ───── */
const norm = s => toLat(s).toLowerCase().normalize('NFC').replace(/[^\p{L}\d\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const plain = s => norm(s).replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z').replace(/đ|dj/g, 'd');
const CLIT = new Set('sam si je smo ste su se ću ćeš će ćemo ćete bih bi bismo biste me te ga ih mu joj nam vam im nas vas li'.split(' '));
const DEPRO = [[/^Ich\b/, ['ja']], [/^Du\b/, ['ti']], [/^Wir\b/, ['mi']], [/^Ihr (seid|habt|wartet|esst|geht|schlaft)\b/, ['vi']], [/^Er\b/, ['on']], [/^Sie\b/, ['ona', 'oni', 'one', 'vi']]];
function solutions(s) {
  const out = new Set([s.sr, ...s.alt].map(norm));
  for (const c of [...out]) {
    const w = c.split(' ');
    if (['ja', 'ti', 'mi', 'vi'].includes(w[0]) && !CLIT.has(w[1])) out.add(w.slice(1).join(' '));
    const p = DEPRO.find(([r]) => r.test(s.de))?.[1];
    if (p?.length === 1 && !w.includes(p[0]) && !CLIT.has(w[1])) out.add(p[0] + ' ' + c);
  }
  return [...out];
}
function check(input, sols) {
  const u = norm(input), srt = x => x.split(' ').sort().join(' ');
  if (sols.includes(u)) return 'ok';
  if (sols.some(c => plain(c) === plain(u))) return 'dia';
  if (sols.some(c => srt(c) === srt(u))) return 'order';
  return 'no';
}
/* Deutsche Eingabe: Artikel, Klammern und Groß-/Kleinschreibung sind egal, ein Tippfehler ist erlaubt */
function deOk(input, de) {
  const n = s => s.toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/[^\p{L}\d\s]/gu, ' ').replace(/\s+/g, ' ').trim().replace(/^(der|die|das|ein|eine|sich) (?=.)/, '');
  const u = n(input), all = [n(de), ...de.replace(/\([^)]*\)/g, '').split(/[,;/]/).map(n)].filter(Boolean); if (all.includes(u)) return 'ok';
  return all.some(a => a.length > 4 && lev(a, u) === 1) ? 'dia' : 'no';
}
const lev = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };
const diff = (user, sol) => { const w = new Set(norm(sol).split(' ')); return `<span class="diff">${user.trim().split(/\s+/).map(x => w.has(norm(x)) ? esc(x) : `<u>${esc(x)}</u>`).join(' ')}</span>`; };

/* ───── Bühne ───── */
const stage = $('#stage'); let clean = [], back;
function openStage(top) {
  closeStage(true); back = document.activeElement; stage.hidden = false; document.body.style.overflow = 'hidden';
  stage.innerHTML = `<div class="top"><button class="x" aria-label="Beenden">${ic('x')}</button>${top}</div><div class="body"></div><div class="foot" aria-live="polite"><div></div></div>`;
  $('.x', stage).onclick = () => closeStage(); stage.focus({ preventScroll: true });
  return { body: $('.body', stage), foot: $('.foot', stage), bar: $('.top', stage) };
}
function closeStage(quiet) { redo = false; clean.forEach(f => f()); clean = []; stage.hidden = true; stage.innerHTML = ''; document.body.style.overflow = ''; stopAudio(); if (!quiet) { render(); back?.isConnected && back.focus(); } }
const onClean = f => clean.push(f);
document.addEventListener('keydown', e => {
  if (stage.hidden) return;
  if (e.key === 'Escape') return closeStage();
  if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { const b = $('.foot .btn:not(:disabled)', stage); if (b) { e.preventDefault(); b.click(); } }
  if (/^[1-9]$/.test(e.key) && e.target.tagName !== 'INPUT') $$('.body .opts .opt', stage)[e.key - 1]?.click();
});

/* ───── Übungen ───── */
const GEN = { m: 'männlich', f: 'weiblich', n: 'sächlich' };
const options = (w, pool, f, n = 3) => shuffle([w, ...sample(uniq(pool.filter(x => f(x) !== f(w) && x.sr !== w.sr), f), n)]);
const EX = {
  choose(c, x) { // ask: audio | sr | de
    const w = x.w, toDe = x.ask !== 'de', opts = options(w, x.pool, toDe ? o => o.de : o => o.sr);
    c.body.innerHTML = `<p class="task">${{ audio: 'Was hörst du?', sr: 'Was bedeutet das?', de: 'Wie heißt das auf Serbisch?' }[x.ask]}</p>
      ${x.ask === 'audio' ? `<div class="row">${spk('u-' + w.u, w.sr, 1)}${slowBtn('u-' + w.u, w.sr)}</div>` : x.ask === 'sr' ? `<div class="row">${spk('u-' + w.u, w.sr)}<span class="big">${sr(w.sr)}</span></div>` : `<div class="big">${w.e} ${esc(w.de)}</div>`}
      <div class="opts">${opts.map(o => `<button class="opt" ${toDe ? '' : 'lang="sr"'}>${esc(toDe ? o.de : T(o.sr))}</button>`).join('')}</div>`;
    if (x.ask !== 'de') sayW(w);
    pickOne(c, opts.indexOf(w), ok => { mark(w.k, ok); if (!toDe) sayW(w); return { sol: `${sr(w.sr)} = ${esc(w.de)}`, say: ['u-' + w.u, w.sr] }; });
  },
  match(c, x) {
    const a = shuffle(x.words), b = shuffle(x.words); let sel = null, left = x.words.length, miss = 0;
    c.body.innerHTML = `<p class="task">Finde die Paare.</p><div class="mat">${a.map((w, i) => `<button class="opt" data-s="0" data-k="${esc(w.k)}">${esc(w.de)}</button><button class="opt" lang="sr" data-s="1" data-k="${esc(b[i].k)}">${esc(T(b[i].sr))}</button>`).join('')}</div>`;
    $$('.opt', c.body).forEach(o => o.onclick = () => {
      const w = BYK[o.dataset.k]; if (o.dataset.s === '1') sayW(w);
      if (!sel || sel.dataset.s === o.dataset.s) { sel?.classList.remove('sel'); sel = o; o.classList.add('sel'); return; }
      if (sel.dataset.k === o.dataset.k) { [sel, o].forEach(q => { q.classList.remove('sel'); q.classList.add('r', 'gone'); q.disabled = true; }); beep(true); mark(w.k, true); if (!--left) c.result(miss < 3, { msg: miss ? `Alle gefunden, ${miss} Mal danebengetippt` : 'Alle Paare ohne Fehler', noRetry: 1 }); }
      else { miss++; beep(false); const p = sel; p.classList.remove('sel'); [p, o].forEach(q => { q.classList.add('w'); setTimeout(() => q.classList.remove('w'), 450); }); }
      sel = null;
    });
  },
  build(c, x) { // Satz aus Bausteinen, von: 'de' | 'audio'
    const s = x.s, words = s.sr.replace(/[„“?!.,:]/g, '').split(' '), extra = s.x.filter(y => !y.includes(' ')).slice(0, 2);
    const cap = w => /^(Ana|Marko|Milica|Milana|Ivan|Dragan|Beč|Beograd|Niš|Novi|Sad|Srbij|Nemačk|Austrij|Berlin|Kopaonik|Uskrs|Božić|Petrović|Jovanović)/.test(w) ? w : w[0].toLowerCase() + w.slice(1);
    const tiles = shuffle([...words, ...extra].map(cap)), used = [];
    c.body.innerHTML = `<p class="task">${x.from === 'audio' ? 'Baue den Satz, den du hörst.' : 'Baue den Satz auf Serbisch.'}</p>${x.from === 'audio' ? `<div class="row">${spk('u-' + s.u, s.sr, 1)}${slowBtn('u-' + s.u, s.sr)}</div>` : `<div class="big">${esc(s.de)}</div>`}<div class="line" lang="sr" aria-label="Dein Satz"></div><div class="bank" lang="sr">${tiles.map((w, i) => `<button class="tile" data-i="${i}">${esc(T(w))}</button>`).join('')}</div>`;
    if (x.from === 'audio') sayS(s);
    const line = $('.line', c.body), bank = $$('.bank .tile', c.body), draw = () => { line.innerHTML = used.map(i => `<button class="tile" data-i="${i}">${esc(T(tiles[i]))}</button>`).join(''); bank.forEach((b, i) => b.classList.toggle('u', used.includes(i))); $('.btn', c.foot).disabled = !used.length; };
    c.main('Prüfen', () => { line.onclick = $('.bank', c.body).onclick = null; judge(c, used.map(i => tiles[i]).join(' '), s); }); draw();
    $('.bank', c.body).onclick = e => { const b = e.target.closest('.tile'); if (b) { used.push(+b.dataset.i); draw(); } };
    line.onclick = e => { const b = e.target.closest('.tile'); if (b) { used.splice(used.indexOf(+b.dataset.i), 1); draw(); } };
  },
  mean(c, x) {
    const s = x.s, opts = options(s, x.pool, o => o.de, 2);
    c.body.innerHTML = `<p class="task">${x.text ? 'Was bedeutet der Satz?' : 'Höre den Satz. Was bedeutet er?'}</p>${x.text ? `<div class="row">${spk('u-' + s.u, s.sr)}<span class="big" style="flex:1">${sr(s.sr)}</span></div>` : `<div class="row">${spk('u-' + s.u, s.sr, 1)}${slowBtn('u-' + s.u, s.sr)}</div>`}<div class="opts">${opts.map(o => `<button class="opt">${esc(o.de)}</button>`).join('')}</div>`; sayS(s);
    pickOne(c, opts.indexOf(s), ok => { miss(s, ok); return { sol: `${sr(s.sr)}<br>${esc(s.de)}`, say: ['u-' + s.u, s.sr] }; });
  },
  gap(c, x) {
    const s = x.s, opts = shuffle([s.gap, ...s.x]);
    c.body.innerHTML = `<p class="task">Welche Form passt?</p><div class="big" lang="sr">${esc(T(s.pre))}<span class="gap">?</span>${esc(T(s.post))}</div><p>${esc(s.de)}</p><div class="opts two" lang="sr">${opts.map(o => `<button class="opt">${esc(T(o))}</button>`).join('')}</div>`;
    pickOne(c, opts.indexOf(s.gap), ok => { const g = $('.gap', c.body); g.textContent = T(s.gap); g.classList.add('f'); sayS(s); miss(s, ok); return { sol: sr(s.sr), say: ['u-' + s.u, s.sr] }; });
  },
  gapType(c, x) {
    const s = x.s; c.body.innerHTML = `<p class="task">Schreibe die fehlende Form.</p><div class="big" lang="sr">${esc(T(s.pre))}<span class="gap">?</span>${esc(T(s.post))}</div><p>${esc(s.de)}</p>${field()}`;
    typed(c, v => { const g = $('.gap', c.body); g.textContent = T(s.gap); g.classList.add('f'); sayS(s); judge(c, v, { ...s, k: s.k }, [norm(s.gap)]); });
  },
  type(c, x) { const s = x.s; c.body.innerHTML = `<p class="task">Übersetze ins Serbische.</p><div class="big">${esc(s.de)}</div>${field()}`; typed(c, v => judge(c, v, s)); },
  dict(c, x) { const s = x.s; c.body.innerHTML = `<p class="task">Diktat: Schreibe, was du hörst.</p><div class="row">${spk('u-' + s.u, s.sr, 1)}${slowBtn('u-' + s.u, s.sr)}</div>${field()}`; sayS(s); typed(c, v => judge(c, v, s, [norm(s.sr)])); },
  buildDe(c, x) { // serbischer Satz, deutsche Bausteine
    const s = x.s, clean = d => d.replace(/\([^)]*\)/g, '').replace(/[„“?!.,:;]/g, ' ').replace(/\s+/g, ' ').trim(), words = clean(s.de).split(' '), other = sample(BYU[s.u].sents.filter(o => o !== s), 4).flatMap(o => clean(o.de).split(' ')).filter(w => !words.some(q => q.toLowerCase() === w.toLowerCase()));
    const tiles = shuffle([...words, ...[...new Set(other)].slice(0, 2)]), used = [];
    c.body.innerHTML = `<p class="task">Übersetze ins Deutsche.</p><div class="row">${spk('u-' + s.u, s.sr)}<span class="big" style="flex:1">${sr(s.sr)}</span></div><div class="line" aria-label="Dein Satz"></div><div class="bank">${tiles.map((w, i) => `<button class="tile" data-i="${i}">${esc(w)}</button>`).join('')}</div>`; sayS(s);
    const line = $('.line', c.body), bank = $$('.bank .tile', c.body), draw = () => { line.innerHTML = used.map(i => `<button class="tile" data-i="${i}">${esc(tiles[i])}</button>`).join(''); bank.forEach((b, i) => b.classList.toggle('u', used.includes(i))); $('.btn', c.foot).disabled = !used.length; };
    c.main('Prüfen', () => {
      line.onclick = $('.bank', c.body).onclick = null; const u = used.map(i => tiles[i]).join(' ').toLowerCase(), t = words.join(' ').toLowerCase(), so = v => v.split(' ').sort().join(' '), ok = u === t, near = !ok && so(u) === so(t); miss(s, ok || near);
      c.result(ok, { sol: esc(s.de), say: ['u-' + s.u, s.sr], msg: near ? 'Alle Wörter stimmen, üblich ist diese Reihenfolge' : '', noRetry: near, soft: near, q: T(s.sr) });
    }); draw();
    $('.bank', c.body).onclick = e => { const b = e.target.closest('.tile'); if (b) { used.push(+b.dataset.i); draw(); } };
    line.onclick = e => { const b = e.target.closest('.tile'); if (b) { used.splice(used.indexOf(+b.dataset.i), 1); draw(); } };
  },
  flash(c, x) { // Karteikarte
    const w = x.w, sd = x.dir === 'sd', de = `<b>${esc(w.de)}</b>`, se = `<b lang="sr">${esc(T(w.sr))}</b>${w.g ? `<small>${GEN[w.g]}</small>` : ''}`; let open = false;
    c.body.innerHTML = `<p class="task">${sd ? 'Was heißt das auf Deutsch?' : 'Wie heißt das auf Serbisch?'}</p><button class="fc"></button>`; const f = $('.fc', c.body);
    const draw = () => f.innerHTML = open ? `${sd ? de : se}<small>${sd ? sr(w.sr) : esc(w.de)}</small>` : `<span class="e">${w.e}</span>${sd ? se : de}<small>Tippe zum Umdrehen</small>`;
    const turn = () => { open = !open; draw(); if (open !== sd) sayW(w); if (open) { c.foot.firstElementChild.innerHTML = '<div class="opts two"><button class="btn soft">Noch üben</button><button class="btn">Wusste ich</button></div>'; $$('.btn', c.foot).forEach((b, i) => b.onclick = () => { mark(w.k, !!i); c.count(!!i); }); } };
    f.onclick = turn; draw(); if (sd) sayW(w); c.main('Umdrehen', turn);
  },
  typeW(c, x) { // Wort übersetzen und tippen
    const w = x.w, sd = x.dir === 'sd'; c.body.innerHTML = `<p class="task">${sd ? 'Schreibe die deutsche Bedeutung.' : 'Schreibe das Wort auf Serbisch.'}</p>${sd ? `<div class="row">${spk('u-' + w.u, w.sr)}<span class="big">${sr(w.sr)}</span></div>` : `<div class="big">${w.e} ${esc(w.de)}</div>`}${field(sd)}`; if (sd) sayW(w);
    typed(c, v => {
      const r = sd ? deOk(v, w.de) : check(v, ALLW.filter(o => o === w || o.de.split(/, ?/).some(d => w.de.split(/, ?/).includes(d))).map(o => norm(o.sr))), ok = r === 'ok' || r === 'dia'; mark(w.k, ok); if (!sd) sayW(w);
      c.result(ok, { sol: `${sr(w.sr)} = ${esc(w.de)}`, say: ['u-' + w.u, w.sr], user: v, msg: r === 'dia' ? sd ? 'Richtig, achte auf die Schreibweise' : 'Richtig, achte auf die Häkchen' : '' });
    });
  },
  right(c, x) { // Stimmt der Satz?
    const s = x.s, good = Math.random() < .5, form = good ? s.gap : s.x[0];
    c.body.innerHTML = `<p class="task">Ist dieser Satz richtig?</p><div class="big" lang="sr">${esc(T(s.pre + form + s.post))}</div><p>${esc(s.de)}</p><div class="opts two"><button class="opt">Richtig</button><button class="opt">Falsch</button></div>`;
    pickOne(c, good ? 0 : 1, ok => { sayS(s); miss(s, ok); return { sol: sr(s.sr), say: ['u-' + s.u, s.sr] }; });
  },
  speak(c, x) {
    const s = x.s; c.body.innerHTML = `<p class="task">Höre zu und sprich den Satz laut nach.</p><div class="row">${spk('u-' + s.u, s.sr, 1)}${slowBtn('u-' + s.u, s.sr)}</div><div class="big">${sr(s.sr)}</div><p>${esc(s.de)}</p><div class="row rec"></div>`; sayS(s);
    recorder($('.rec', c.body));
    c.foot.firstElementChild.innerHTML = `<p>Wie klang es im Vergleich?</p><div class="opts two"><button class="btn soft">Nochmal üben</button><button class="btn">Gut getroffen</button></div>`;
    const [a, b] = $$('.btn', c.foot); a.onclick = () => { sayS(s, true); toast('Erst langsam hören, dann mitsprechen.'); }; b.onclick = () => c.next(true);
  },
  form(c, x) { // Verbform: Auswahl oder Tippen
    const { v, f, tense: t } = x, pack = 'v-' + VERBS.indexOf(v), lab = TENSE[t];
    c.body.innerHTML = `<p class="task">${lab}: Welche Form passt?</p><div class="big"><span lang="sr">${esc(T(f.p))}</span> <span class="gap">?</span></div><p><b lang="sr">${esc(T(v.inf))}</b>: ${esc(v.de)}${f.tag ? `. Es spricht ${f.p === 'ja' ? (f.tag === 'Mann' ? 'ein Mann' : 'eine Frau') : (f.tag === 'Mann' ? 'jemand mit einem Mann' : 'jemand mit einer Frau')}.` : ''}</p>`;
    const fin = () => { const g = $('.gap', c.body); g.textContent = T(f.form); g.classList.add('f'); play(pack, f.full); return { sol: `${sr(f.full)}`, say: [pack, f.full] }; };
    if (x.typed) { c.body.insertAdjacentHTML('beforeend', field()); typed(c, val => { const sols = [norm(f.form), norm(f.full)]; if (t === 'fu') sols.push(norm(shortFut(v, PERSONS.find(p => p[0] === f.p)[1]))); if (t === 'pa') sols.push(norm(f.form.split(' ').reverse().join(' '))); const r = check(val, sols); c.result(r === 'ok' || r === 'dia', { ...fin(), msg: r === 'dia' ? 'Richtig, achte auf die Häkchen' : '', user: val }); }); return; }
    const opts = shuffle([f.form, ...sample([...new Set(forms(v, t).map(o => o.form))].filter(o => o !== f.form), 3)]);
    c.body.insertAdjacentHTML('beforeend', `<div class="opts two" lang="sr">${opts.map(o => `<button class="opt">${esc(T(o))}</button>`).join('')}</div>`);
    pickOne(c, opts.indexOf(f.form), fin);
  },
  quiz(c, x) {
    const opts = shuffle(x.q.a); c.body.innerHTML = `<p class="task">Frage ${x.i + 1} von ${x.n}</p><div class="big">${esc(x.sr ? T(x.q.q) : x.q.q)}</div><div class="opts">${opts.map(o => `<button class="opt">${esc(x.sr ? T(o) : o)}</button>`).join('')}</div>`;
    pickOne(c, opts.indexOf(x.q.a[0]), () => ({ sol: esc(x.sr ? T(x.q.a[0]) : x.q.a[0]), noRetry: 1 }));
  },
};
const TENSE = { pr: 'Gegenwart', pa: 'Vergangenheit', fu: 'Zukunft' };
let redo = false; // Beim zweiten Versuch in derselben Runde bleibt der Satz für die Wiederholung vorgemerkt
const miss = (s, ok) => { if (redo) return; S.err = S.err.filter(k => k !== s.k); if (!ok) S.err.push(s.k); S.err = S.err.slice(-40); };
function pickOne(c, right, fin) {
  const os = $$('.opts .opt', c.body);
  os.forEach((o, i) => o.onclick = () => { os.forEach(q => q.disabled = true); os[right].classList.add('r', 'pop'); if (i !== right) o.classList.add('w'); c.result(i === right, fin(i === right)); });
}
const field = de => de ? '<input class="in" id="answer" lang="de" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Auf Deutsch" aria-label="Deine Antwort">' : `<input class="in" id="answer" lang="sr" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Auf Serbisch" aria-label="Deine Antwort"><div class="keys" aria-label="Sonderzeichen">${[...'čćšžđ'].map(k => `<button type="button">${k}</button>`).join('')}</div>`;
function typed(c, fn) {
  const i = $('.in', c.body); c.main('Prüfen', () => { if (!i.value.trim()) return; i.readOnly = true; $$('.keys button', c.body).forEach(b => b.disabled = true); fn(i.value); });
  const b = $('.btn', c.foot); b.disabled = true; i.oninput = () => b.disabled = !i.value.trim();
  $$('.keys button', c.body).forEach(k => { k.onpointerdown = e => e.preventDefault(); k.onclick = () => { i.setRangeText(k.textContent, i.selectionStart, i.selectionEnd, 'end'); i.focus(); i.oninput(); }; });
  if (matchMedia('(pointer:fine)').matches) i.focus();
}
function judge(c, user, s, sols) {
  const r = check(user, sols || solutions(s)), ok = r === 'ok' || r === 'dia'; miss(s, ok || r === 'order'); sayS(s);
  c.result(ok, { sol: sr(s.sr), say: ['u-' + s.u, s.sr], user, msg: r === 'dia' ? 'Richtig, achte auf die Häkchen' : r === 'order' ? 'Alle Wörter stimmen, üblich ist diese Reihenfolge' : ok && norm(user) !== norm(s.sr) && !sols ? 'Richtig, so geht es auch' : '', noRetry: r === 'order', soft: r === 'order' && !sols, de: s.de });
}
/* Aufnehmen und mit dem Original vergleichen, sofern das Gerät es erlaubt */
function recorder(box) {
  if (!S.opt.mic || !navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { box.hidden = true; return; }
  let mr, url; box.innerHTML = `<button class="btn soft">${ic('mic').replace('<svg', '<svg width="22"')}Aufnehmen</button><button class="btn soft" hidden>Meine Aufnahme anhören</button>`;
  const [a, b] = $$('button', box), own = new Audio;
  a.onclick = async () => {
    if (mr?.state === 'recording') return mr.stop();
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true }), ch = []; stopAudio(); mr = new MediaRecorder(st);
      const off = () => st.getTracks().forEach(t => t.stop()); onClean(off);
      mr.ondataavailable = e => ch.push(e.data); mr.onstop = () => { off(); url && URL.revokeObjectURL(url); own.src = url = URL.createObjectURL(new Blob(ch, { type: mr.mimeType })); a.lastChild.textContent = 'Neu aufnehmen'; b.hidden = false; own.play().catch(() => { }); };
      mr.start(); a.lastChild.textContent = 'Aufnahme beenden'; setTimeout(() => mr.state === 'recording' && mr.stop(), 12000);
    } catch { box.innerHTML = '<p>Das Mikrofon ist hier nicht verfügbar. Sprich einfach laut mit.</p>'; }
  };
  b.onclick = () => own.play();
}

/* ───── Ablauf einer Übungsrunde ───── */
const UNGRADED = new Set(['speak']);
/* exam: keine Rückmeldung und kein zweiter Versuch, die Auswertung kommt am Schluss */
function session({ exs, per = 2, done, again, nextUp, exam }) {
  const st = openStage(`<div class="prog" role="progressbar"><i style="width:0"></i></div>${exam ? '<span class="sc"></span>' : ''}`);
  const q = [...exs], total = exs.filter(x => !UNGRADED.has(x.t)).length; let i = -1, good = 0, wrong = 0; const missed = [];
  const c = {
    ...st,
    main(label, fn, cls = '') { st.foot.className = 'foot'; st.foot.firstElementChild.innerHTML = `<button class="btn wide ${cls}">${label}</button>`; $('.btn', st.foot).onclick = fn; },
    next() {
      if (++i >= q.length) return end();
      $('.prog i', st.bar).style.width = i / q.length * 100 + '%'; st.foot.className = 'foot'; st.foot.firstElementChild.innerHTML = ''; st.body.scrollTop = 0; stopAudio();
      redo = !!q[i].re; if (exam) $('.sc', st.bar).textContent = `${i + 1} / ${q.length}`; EX[q[i].t](c, q[i]);
    },
    count(ok) { if (ok) { if (!q[i].re) good++; } else { wrong++; if (!q[i].re) q.push({ ...q[i], re: 1 }); } c.next(); }, // Karteikarten: selbst bewertet
    result(ok, r = {}) {
      if (exam) { ok ||= !!r.soft; if (ok) good++; else { wrong++; missed.push(r); } st.foot.className = 'foot'; st.foot.firstElementChild.innerHTML = ''; stopAudio(); setTimeout(() => !stage.hidden && c.next(), 260); return; }
      beep(ok); const x = q[i]; if (ok && !x.re) good++; if (!ok) { wrong++; if (!r.noRetry && !x.re) q.push({ ...x, re: 1 }); }
      st.foot.className = 'foot ' + (ok ? 'ok' : 'no');
      st.foot.firstElementChild.innerHTML = `<h3><span>${r.msg || (ok ? sample(['Tačno!', 'Bravo!', 'Odlično!', 'Super!'], 1)[0] : 'Noch nicht ganz')}</span>${r.say ? spk(...r.say) : ''}</h3>${r.user && !ok ? `<p>Deine Antwort: ${diff(r.user, r.sol.replace(/<[^>]+>/g, ''))}</p>` : ''}${r.sol ? `<p class="sol">${r.sol}</p>` : ''}${r.de ? `<p>${esc(r.de)}</p>` : ''}<button class="btn wide">Weiter</button>`;
      const b = $('.btn', st.foot); b.onclick = () => c.next(); if (matchMedia('(pointer:fine)').matches) b.focus({ preventScroll: true });
    },
  };
  function end() {
    const pc = total ? Math.round(good / total * 100) : 100, res = done?.(pc, good, wrong) || {}, pts = res.pts ?? good * per + (pc >= 90 ? 10 : 5); addPts(pts); save();
    endScreen(st, { pc, pts, line: res.line || `${good} von ${total} beim ersten Versuch richtig`, again, nextUp: res.nextUp || nextUp, title: res.title, missed, exam });
  }
  c.next();
}
function endScreen(st, { pc, pts, line, again, nextUp, title, missed = [], exam }) {
  $('.prog i', st.bar)?.style.setProperty('width', '100%'); stopAudio(); if (pc >= 60) beep(true);
  st.body.innerHTML = `<div class="end"><h2>${title || (pc >= 90 ? 'Fast perfekt!' : pc >= 60 ? 'Gut gemacht!' : 'Ein guter Anfang')}</h2><div class="num">${pc} %</div><p>${line}</p><p class="dim">+${pts} Punkte</p></div>${missed.length ? `<div class="rule"><h3>Das waren deine Fehler</h3><div class="read">${missed.map(r => `<div class="mis">${r.say ? spk(...r.say) : ''}<div>${r.q || r.de ? `<small>${esc(r.q || r.de)}</small>` : ''}<b>${r.sol || ''}</b>${r.user ? `<small>Deine Antwort: ${esc(r.user)}</small>` : ''}</div></div>`).join('')}</div></div>` : ''}`; if (exam) st.body.scrollTop = 0;
  st.foot.className = 'foot'; st.foot.firstElementChild.innerHTML = `${nextUp ? `<button class="btn wide">${esc(nextUp[0])}</button>` : ''}<div class="opts ${again ? 'two' : ''}">${again ? '<button class="btn soft">Nochmal</button>' : ''}<button class="btn ${again ? '' : 'wide'}">Fertig</button></div>`;
  const b = $$('.btn', st.foot); let k = 0; if (nextUp) b[k++].onclick = nextUp[1]; if (again) b[k++].onclick = again; b[k].onclick = () => closeStage();
}

/* ───── Themen üben ───── */
const DIRS = { sd: ['Serbisch', 'Deutsch'], ds: ['Deutsch', 'Serbisch'], mix: ['Beides'] };
const dirs = n => S.opt.dir === 'mix' ? shuffle([...Array(n).keys()]).map(i => i % 2 ? 'sd' : 'ds') : Array(n).fill(S.opt.dir);
/* [Kennung, Name, Beschreibung, Platz im Lernstand] */
const MODES = [['karten', 'Karteikarten', 'Umdrehen und merken', 5], ['quiz', 'Quiz', 'Richtige Antwort wählen', 0], ['tippen', 'Schreiben', 'Übersetzung eintippen', 3], ['saetze', 'Sätze', 'Ganze Sätze übersetzen', 1], ['hoeren', 'Hören', 'Verstehen und nachsprechen', 6], ['formen', 'Formen', 'Lücken und Endungen', 2]], SLOTS = 7;
const PASS = 60, PASSX = 70, mark6 = pc => pc >= 92 ? 1 : pc >= 81 ? 2 : pc >= 70 ? 3 : pc >= 60 ? 4 : pc >= 30 ? 5 : 6; // Noten wie in der Schule
const LV = l => ['A1', 'A2', 'B1', 'B2', 'C1'].indexOf(l);
const wordsOf = u => u.all.map(w => BYK[u.id + ':' + w.sr]), known = u => wordsOf(u).filter(w => S.w[w.k]?.[0] > 0).length;
const fresh1 = (ws, n) => shuffle(ws).sort((a, b) => (S.w[a.k]?.[0] || 0) - (S.w[b.k]?.[0] || 0)).slice(0, n); // Neues und Unsicheres zuerst
async function practice(u, mode) {
  loadPack('u-' + u.id).catch(() => { }); const M = MODES.find(m => m[0] === mode), ws = wordsOf(u), p = shuffle(u.sents), pool = u.all, d = dirs(16); let exs;
  if (mode === 'karten') exs = fresh1(ws, 12).map((w, i) => ({ t: 'flash', w, dir: d[i] }));
  else if (mode === 'quiz') exs = [...fresh1(ws, 11).map((w, i) => ({ t: 'choose', ask: d[i] === 'sd' ? 'sr' : 'de', w, pool })), { t: 'match', words: sample(uniq(ws, w => w.de), 5) }];
  else if (mode === 'tippen') exs = fresh1(ws, 10).map((w, i) => ({ t: 'typeW', w, dir: d[i] }));
  else if (mode === 'saetze') exs = p.slice(0, 8).map((s, i) => d[i] === 'sd' ? i < 3 ? { t: 'mean', s, pool: u.sents, text: 1 } : { t: 'buildDe', s } : i < 5 ? { t: 'build', s, from: 'de' } : { t: 'type', s });
  else if (mode === 'hoeren') exs = [...sample(ws, 4).map(w => ({ t: 'choose', ask: 'audio', w, pool })), ...p.slice(0, 3).map(s => ({ t: 'mean', s, pool: u.sents })), { t: 'speak', s: p[3] }, { t: 'build', s: p[4], from: 'audio' }, { t: 'dict', s: p[5] }, { t: 'speak', s: p[6] }, { t: 'dict', s: p[7] }];
  else { await waitLex(); exs = [...p.slice(0, 5).map(s => ({ t: 'gap', s })), ...p.slice(5, 7).map(s => ({ t: 'right', s })), ...p.slice(0, 3).map(s => ({ t: 'gapType', s })), ...unitTasks([u], 5)]; }
  session({ exs, per: mode === 'karten' ? 1 : 2, again: () => practice(u, mode), done(pc) { const o = S.done[u.id] ||= []; for (let i = 0; i < SLOTS; i++) o[i] ||= 0; o[M[3]] = Math.max(o[M[3]], pc, 1); } });
}
const waitLex = () => Promise.race([loadLex().catch(() => { }), new Promise(r => setTimeout(r, 2500))]);
/* Test am Ende jedes Themas: jede Frage zählt einmal, wie beim Antolin-Quiz bringen Fehler Abzug */
async function unitTest(u) {
  loadPack('u-' + u.id).catch(() => { }); await waitLex();
  const ws = shuffle(wordsOf(u)), q = shuffle(u.sents), p = i => q[i % q.length], pool = u.all, hard = LV(u.level) >= 2;
  startTest(`Test: ${u.t}`, `Wörter, Sätze und Formen aus diesem Thema, in beide Richtungen.`, PASS, [
    ...['audio', 'de', 'sr', 'de'].map((ask, i) => ({ t: 'choose', ask, w: ws[i], pool })), { t: 'typeW', w: ws[4], dir: 'sd' }, { t: 'typeW', w: ws[5], dir: 'ds' }, { t: 'mean', s: p(0), pool: u.sents }, ...[1, 2, 3].map(i => ({ t: 'gap', s: p(i) })), { t: 'right', s: p(4) },
    ...unitTasks([u], 3), { t: 'build', s: p(5), from: 'de' }, { t: 'buildDe', s: p(6) }, { t: 'gapType', s: p(7) }, { t: 'dict', s: p(8) }, hard ? { t: 'type', s: p(9) } : { t: 'build', s: p(9), from: 'audio' }, { t: 'type', s: p(10) },
  ], () => unitTest(u), (pc, ok) => {
    const o = S.done[u.id] ||= []; for (let i = 0; i < SLOTS; i++) o[i] ||= 0; S.ex['u:' + u.id] = Math.max(S.ex['u:' + u.id] || 0, pc); if (ok) o[4] = Math.max(o[4], pc); return {};
  }, 4);
}
/* Abschlussprüfung über eine ganze Stufe */
async function levelExam(l) {
  await waitLex(); const us = UNITS.filter(u => u.level === l), p = shuffle(us.flatMap(u => u.sents)), ws = sample(ALLW.filter(w => w.lv === l), 6), pool = ALLW.filter(w => w.lv === l);
  startTest(`Abschlussprüfung ${l}`, 'Fragen aus allen Themen dieser Stufe', PASSX, [
    ...ws.map((w, i) => ({ t: 'choose', ask: ['audio', 'de', 'sr'][i % 3], w, pool })), ...p.slice(0, 3).map(s => ({ t: 'mean', s, pool: p })), ...p.slice(3, 8).map(s => ({ t: 'gap', s })), ...p.slice(8, 10).map(s => ({ t: 'right', s })),
    ...unitTasks(us, 4), ...p.slice(10, 13).map(s => ({ t: 'gapType', s })), ...p.slice(13, 15).map(s => ({ t: 'dict', s })), ...p.slice(15, 17).map(s => ({ t: 'build', s, from: 'de' })), ...p.slice(17, 20).map(s => ({ t: 'type', s })),
  ], () => levelExam(l), (pc, ok) => { const k = 'l:' + l; S.ex[k] = Math.max(S.ex[k] || 0, pc); return ok ? { title: `Du hast ${l} bestanden!`, extra: 'Deine Urkunde liegt im Profil.' } : {}; }, 6);
}
function startTest(name, sub, pass, exs, again, save1, per) {
  const st = openStage(`<span class="t">${esc(T(name))}</span>`);
  st.body.innerHTML = `<div class="end"><h2>Bereit für den Test?</h2><p>${esc(sub)}</p><p>${exs.length} Fragen. Jede zählt nur einmal, Lösungen siehst du erst am Schluss. Richtige Antworten bringen ${per} Punkte, falsche kosten einen. Bestanden hast du ab ${pass} Prozent.</p></div>`;
  st.foot.firstElementChild.innerHTML = '<button class="btn wide">Test starten</button>';
  $('.btn', st.foot).onclick = () => session({ exs, exam: 1, again, done(pc, good, wrong) { const ok = pc >= pass, r = save1(pc, ok); return { pts: Math.max(0, good * per - wrong), title: r.title || (ok ? 'Test bestanden!' : 'Noch nicht bestanden'), line: `Note ${mark6(pc)}: ${good} von ${good + wrong} richtig, das sind ${pc} Prozent.${ok ? r.extra ? ' ' + r.extra : '' : ` Zum Bestehen brauchst du ${pass} Prozent. Übe die Fehler unten und versuche es noch einmal.`}`, nextUp: r.nextUp }; } });
}
function review() {
  const d = shuffle(due()).slice(0, 10), seen = ALLW.filter(w => S.w[w.k]), ws = d.length >= 6 ? d : uniq([...d, ...shuffle(seen).sort((a, b) => S.w[a.k][0] - S.w[b.k][0])], w => w.k).slice(0, 10);
  const er = sample(S.err, 5).map(k => BYS[k]).filter(Boolean); if (!ws.length && !er.length) return toast('Lerne zuerst ein paar Wörter, dann gibt es etwas zu wiederholen.');
  [...new Set([...ws, ...er].map(x => 'u-' + x.u))].forEach(p => loadPack(p).catch(() => { }));
  session({ exs: shuffle([...ws.map((w, i) => ({ t: 'choose', ask: ['de', 'audio', 'sr'][i % 3], w, pool: BYU[w.u].all })), ...er.map((s, i) => ({ t: i % 2 ? 'gap' : 'gapType', s }))]), again: review });
}
function verbSession(v, t) {
  const fs = shuffle(forms(v, t)); loadPack('v-' + VERBS.indexOf(v)).catch(() => { });
  session({
    exs: [...fs.slice(0, 5).map(f => ({ t: 'form', v, f, tense: t })), ...fs.slice(4, 9).map(f => ({ t: 'form', v, f, tense: t, typed: 1 }))],
    again: () => verbSession(v, t), done(pc) { const k = v.inf + ':' + t; S.v[k] = Math.max(S.v[k] || 0, pc); },
  });
}
const ruleHtml = u => `<div class="rule"><h2>${esc(u.rules.h)}</h2>${u.rules.p.map(p => `<p>${md(p)}</p>`).join('')}<div class="scroll"><table><thead><tr>${u.rules.t[0].map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${u.rules.t.slice(1).map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
