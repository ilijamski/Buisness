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
  learn: '<path d="M4 4h7v16H4zM13 4h7v16h-7z"/><path fill="var(--bg)" d="M6 7h3v2H6zM15 7h3v2h-3zM6 11h3v2H6zM15 11h3v2h-3z"/>',
  play: '<path d="M7 5h10v2h3v3h2v8h-5v-3H7v3H2v-8h2V7h3z"/><path fill="var(--bg)" d="M6 9h2v2h2v2H8v1H6v-1H5v-2h1zM15 10h2v2h-2z"/>',
  read: '<path d="M2 5h8v2h1V5h11v14H13v2h-2v-2H2z"/><path fill="var(--bg)" d="M5 8h4v2H5zM5 12h4v2H5zM15 8h4v2h-4zM15 12h4v2h-4z"/>',
  find: '<path d="M7 3h7v2h2v2h2v6h-2v2h2v2h2v2h2v3h-3v-2h-2v-2h-2v-2H9v-2H7v-2H5V7h0V5h2z"/><path fill="var(--bg)" d="M9 7h5v5H9z"/>',
  me: '<path d="M8 3h8v2h2v6h-2v2H8v-2H6V5h2zM4 15h16v6H4z"/>',
  spk: '<path d="M3 9h4V7h2V5h3v14H9v-2H7v-2H3zM14 9h2v6h-2zM18 6h2v12h-2z"/>',
  slow: '<path d="M7 8h8v2h2v3h2V9h3v5h-2v2h-2v3h-3v-2H9v2H6v-3H2v-3h2v-3h3z"/>',
  x: '<path d="M4 4h4v2h2v2h4V6h2V4h4v4h-2v2h-2v4h2v2h2v4h-4v-2h-2v-2h-4v2H8v2H4v-4h2v-2h2v-4H6V8H4z"/>',
  ok: '<path d="M3 12h3v2h2v2h3v-2h2v-2h2v-2h2V8h2V6h3v3h-2v3h-2v2h-2v2h-2v2h-2v2H8v-2H6v-2H3z"/>',
  star: '<path d="M10 2h4v4h2v2h6v4h-2v2h-2v3h2v5h-4v-2h-3v-2h-2v2H8v2H4v-5h2v-3H4v-2H2V8h6V6h2z"/>',
  words: '<path d="M3 4h12v10H9v2H7v2H4v-4H3z"/><path d="M17 8h4v9h-1v4h-3v-2h-2v-2h-4v-1h6z"/>',
  sent: '<path d="M2 5h9v5H2zM13 5h9v5h-9zM2 13h6v5H2zM10 13h12v5H10z"/>',
  form: '<path d="M4 3h16v4H4zM4 10h7v11H4zM13 10h7v4h-7zM13 17h7v4h-7z"/>',
  crown: '<path d="M2 6h3v3h2v2h2V8h1V4h4v4h1v3h2V9h2V6h3v14H2z"/>',
  test: '<path d="M4 2h13v3h3v17H4z"/><path fill="var(--bg)" d="M7 7h2v2h2V7h2V5h2v2h-2v2h-2v2H9V9H7zM7 14h10v2H7zM7 18h7v2H7z"/>',
  mic: '<path d="M9 2h6v12H9zM5 10h2v5h2v2h6v-2h2v-5h2v7h-2v2h-4v3h-2v-3H7v-2H5z"/>',
};
const ic = n => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${IC[n]}</svg>`;
const stars = n => `<div class="stars" aria-label="${n} von 3 Sternen">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" fill="${i <= n ? '#ffc52e' : 'var(--panel2)'}">${IC.star}</svg>`).join('')}</div>`;

/* Vuk, der Wolf */
function wolf(mood = 'hi') {
  const eye = x => mood === 'happy' ? `<path d="M${x - 13} 104q13-17 26 0" fill="none" stroke="#1a1030" stroke-width="6" stroke-linecap="round"/>`
    : `<path d="M${x - 14} 98l14-10 14 10-14 12z" fill="#ffc52e"/><circle cx="${x + (mood === 'hi' ? 2 : 0)}" cy="${mood === 'sad' ? 101 : 98}" r="5.5" fill="#1a1030"/>` + (mood === 'sad' ? `<path d="M${x - 16} ${x < 100 ? 92 : 80}L${x + 16} ${x < 100 ? 80 : 92}" stroke="#1a1030" stroke-width="5"/>` : '');
  const mouth = { hi: '<path d="M100 152v9q-14 12-24 1M100 161q14 12 24 1" fill="none" stroke="#1a1030" stroke-width="4.5" stroke-linecap="round"/>', happy: '<path d="M78 158h44q-4 25-22 25t-22-25z" fill="#8f0c1d"/><path d="M90 175q10-8 20 0-4 8-10 8t-10-8z" fill="#ff8b8b"/>', sad: '<path d="M80 170q20-16 40 0" fill="none" stroke="#1a1030" stroke-width="4.5" stroke-linecap="round"/>' }[mood];
  const d = (x, c) => `<path fill="${c}" d="M${x} 214l9-9 9 9-9 9z"/>`;
  return `<svg class="wolf" viewBox="0 0 200 240" role="img" aria-label="Vuk, der Wolf"><path d="M18 240q4-46 44-54h76q40 8 44 54z" fill="#33437f"/><path d="M100 240h82q-4-46-44-54h-38z" fill="#29366b"/>
<path d="M34 12l46 44-46 48z" fill="#33437f"/><path d="M42 34l26 26-24 26z" fill="#e98b8b"/><path d="M166 12l-46 44 46 48z" fill="#29366b"/><path d="M158 34l-26 26 24 26z" fill="#c96d74"/>
<path d="M62 46h76l32 48-8 42-34 38-28 16-28-16-34-38-8-42z" fill="#4a5fae"/><path d="M100 46h38l32 48-8 42-34 38-28 16z" fill="#3c4f97"/><path d="M100 46l15 36-15 28-15-28z" fill="#6f84d2"/>
<path d="M30 118l42 2 28 22 28-22 42-2-8 20-34 38-28 16-28-16-34-38z" fill="#eef1fd"/><path d="M100 142l28-22 42-2-8 20-34 38-28 16z" fill="#cdd7f6"/>
${eye(66)}${eye(134)}<path d="M84 136h32l-5 13-11 7-11-7z" fill="#1a1030"/><path d="M89 139h11v4h-9z" fill="#5b5480"/>${mouth}
<path d="M44 193q56 26 112 0l6 34q-62 24-124 0z" fill="#ffc52e"/><path d="M100 206q30 0 56-13l6 34q-30 11-62 11z" fill="#f2a81d"/>${d(48, '#8f0c1d')}${d(70, '#1d2b6b')}${d(92, '#8f0c1d')}${d(114, '#1d2b6b')}${d(136, '#8f0c1d')}</svg>`;
}

/* Ćilim-Muster: kleine Pixelkachel, je Einheit anders */
const RUGS = [['#c4162a', '#ffc52e', '#1d2b6b', '#fff'], ['#1d2b6b', '#fff', '#c4162a', '#ffc52e'], ['#ffc52e', '#c4162a', '#fff', '#1d2b6b'], ['#8f0c1d', '#fff', '#ffc52e', '#1d2b6b'], ['#0f6e6e', '#ffc52e', '#fff', '#c4162a']];
const rugCache = {};
function rug(n, pale) {
  const key = n + (pale ? 'p' : '') + (pale && dark());
  if (rugCache[key]) return rugCache[key];
  const c = document.createElement('canvas'), W = 14 + (n % 3) * 2, H = 9; c.width = W; c.height = H;
  const g = c.getContext('2d'), pal = RUGS[n % RUGS.length], m = W / 2;
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) {
    const dx = Math.min(Math.abs(x - m), W - Math.abs(x - m)), dy = Math.abs(y - 4);
    const v = [dx + dy, Math.max(dx, dy) + (dx + dy) % 2, dx + dy * 2, Math.abs(dx - dy), dx * dy % 5 + dy][(n * 7 + (n / 5 | 0)) % 5];
    g.fillStyle = y === 0 || y === H - 1 ? pal[1] : pal[(v >> (n % 2)) % 4]; g.fillRect(x, y, 1, 1);
  }
  if (pale) { g.globalCompositeOperation = 'source-over'; g.fillStyle = dark() ? 'rgba(45,18,25,.84)' : 'rgba(255,248,246,.84)'; g.fillRect(0, 0, W, H); }
  return rugCache[key] = `url(${c.toDataURL()})`;
}
const dark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; };

/* ───── Lernstand ───── */
const KEY = 'serbisch-vuk-1';
const fresh = () => ({ pts: 0, sk: { n: 0, last: 0 }, log: {}, done: {}, w: {}, err: [], st: {}, g: {}, v: {}, ex: {}, name: '', opt: { cyr: false, snd: true, mic: false, goal: 60, lvl: 'A1' } });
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
  for (const k in o.done || {}) S.done[k] = STEPS.map((_, i) => i).map(i => Math.max(S.done[k]?.[i] || 0, o.done[k][i] || 0));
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
const ALLW = UNITS.flatMap(u => u.words.map(w => ({ ...w, u: u.id, lv: u.level, k: u.id + ':' + w.sr })));
const BYK = Object.fromEntries(ALLW.map(w => [w.k, w]));
UNITS.forEach((u, i) => { u.n = i; u.sents.forEach((s, j) => { s.u = u.id; s.k = u.id + '#' + j; }); });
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
  cards(c, x) {
    c.body.innerHTML = `<p class="task">Neue Wörter: Tippe jedes an, höre zu und sprich es laut nach.</p><div class="words">${x.words.map((w, i) => `<button class="word" data-i="${i}"><span class="e">${w.e}</span><b lang="sr">${esc(T(w.sr))}</b><span>${esc(w.de)}</span>${w.g ? `<small>${GEN[w.g]}</small>` : ''}</button>`).join('')}</div>`;
    c.main('Weiter', () => c.next()); const btn = $('.btn', c.foot); btn.disabled = true; let n = new Set;
    $$('.word', c.body).forEach(b => b.onclick = () => { sayW(x.words[b.dataset.i]); b.classList.add('seen'); n.add(b.dataset.i); if (n.size === x.words.length) btn.disabled = false; });
  },
  rule(c, x) { c.body.innerHTML = ruleHtml(x.u); c.main('Verstanden, weiter', () => c.next()); },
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
    c.body.innerHTML = `<p class="task">Höre den Satz. Was bedeutet er?</p><div class="row">${spk('u-' + s.u, s.sr, 1)}${slowBtn('u-' + s.u, s.sr)}</div><div class="opts">${opts.map(o => `<button class="opt">${esc(o.de)}</button>`).join('')}</div>`; sayS(s);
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
const field = () => `<input class="in" id="answer" lang="sr" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Auf Serbisch" aria-label="Deine Antwort"><div class="keys" aria-label="Sonderzeichen">${[...'čćšžđ'].map(k => `<button type="button">${k}</button>`).join('')}</div>`;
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
const UNGRADED = new Set(['cards', 'rule', 'speak']);
/* exam: keine Rückmeldung und kein zweiter Versuch, die Auswertung kommt am Schluss */
function session({ exs, pat = 0, per = 2, done, again, nextUp, exam }) {
  const st = openStage(`<div class="prog" role="progressbar"><i style="width:0;background-image:${rug(pat)}"></i></div>${exam ? '<span class="sc"></span>' : ''}`);
  const q = [...exs], total = exs.filter(x => !UNGRADED.has(x.t)).length; let i = -1, good = 0, wrong = 0; const missed = [];
  const c = {
    ...st,
    main(label, fn, cls = '') { st.foot.className = 'foot'; st.foot.firstElementChild.innerHTML = `<button class="btn wide ${cls}">${label}</button>`; $('.btn', st.foot).onclick = fn; },
    next() {
      if (++i >= q.length) return end();
      $('.prog i', st.bar).style.width = i / q.length * 100 + '%'; st.foot.className = 'foot'; st.foot.firstElementChild.innerHTML = ''; st.body.scrollTop = 0; stopAudio();
      redo = !!q[i].re; if (exam) $('.sc', st.bar).textContent = `${i + 1} / ${q.length}`; EX[q[i].t](c, q[i]);
    },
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
  st.body.innerHTML = `<div class="end">${wolf(pc >= 60 ? 'happy' : 'hi')}<h2>${title || (pc >= 90 ? 'Odlično, fast perfekt!' : pc >= 60 ? 'Bravo, gut gemacht!' : 'Dobar početak, ein guter Anfang')}</h2>${stars(pc >= 90 ? 3 : pc >= 70 ? 2 : pc >= 40 ? 1 : 0)}<p>${line}</p><div class="num">+${pts}</div><p>Punkte</p></div>${missed.length ? `<div class="rule"><h3>Das waren deine Fehler</h3><div class="read">${missed.map(r => `<div class="mis">${r.say ? spk(...r.say) : ''}<div>${r.q || r.de ? `<small>${esc(r.q || r.de)}</small>` : ''}<b>${r.sol || ''}</b>${r.user ? `<small>Deine Antwort: ${esc(r.user)}</small>` : ''}</div></div>`).join('')}</div></div>` : ''}`; if (exam) st.body.scrollTop = 0;
  st.foot.className = 'foot'; st.foot.firstElementChild.innerHTML = `${nextUp ? `<button class="btn wide sun">${esc(nextUp[0])}</button>` : ''}<div class="opts ${again ? 'two' : ''}">${again ? '<button class="btn soft">Nochmal</button>' : ''}<button class="btn ${again ? '' : 'wide'}">Fertig</button></div>`;
  const b = $$('.btn', st.foot); let k = 0; if (nextUp) b[k++].onclick = nextUp[1]; if (again) b[k++].onclick = again; b[k].onclick = () => closeStage();
}

/* ───── Lektionen ───── */
const STEPS = [['Wörter', 'words'], ['Sätze', 'sent'], ['Formen', 'form'], ['Meister', 'crown'], ['Test', 'test']];
const PASS = 60, PASSX = 70, mark6 = pc => pc >= 92 ? 1 : pc >= 81 ? 2 : pc >= 70 ? 3 : pc >= 60 ? 4 : pc >= 30 ? 5 : 6; // Noten wie in der Schule
const stepsDone = id => (S.done[id] || []).filter(x => x > 0).length;
function nextStep() { for (const u of UNITS) if (LV(u.level) >= LV(S.opt.lvl)) for (let i = 0; i < STEPS.length; i++) if (!S.done[u.id]?.[i]) return [u, i]; for (const u of UNITS) for (let i = 0; i < STEPS.length; i++) if (!S.done[u.id]?.[i]) return [u, i]; return [UNITS[0], 3]; }
const LV = l => ['A1', 'A2', 'B1', 'B2', 'C1'].indexOf(l);
function lesson(u, step) {
  if (step === 4) return unitTest(u);
  loadPack('u-' + u.id).catch(() => { }); const ws = u.words.map(w => BYK[u.id + ':' + w.sr]), ss = u.sents; let exs = [];
  if (step === 0) {
    const pool = ws.length > 6 ? ws : ALLW;
    for (let i = 0; i < ws.length; i += 4) { const g = ws.slice(i, i + 4); if (g.length === 1) { exs.push({ t: 'cards', words: g }, { t: 'choose', ask: 'de', w: g[0], pool }); continue; } exs.push({ t: 'cards', words: g }); shuffle(g).forEach((w, j) => exs.push({ t: 'choose', ask: ['audio', 'de', 'sr', 'de'][j % 4], w, pool })); }
    exs.push({ t: 'match', words: sample(uniq(ws, w => w.de), 5) }); sample(ws, 3).forEach(w => exs.push({ t: 'choose', ask: 'de', w, pool }));
  } else if (step === 1) {
    const p = shuffle(ss); exs = [{ t: 'rule', u }, { t: 'mean', s: p[0], pool: ss }, { t: 'build', s: p[0], from: 'de' }, { t: 'mean', s: p[1], pool: ss }, { t: 'build', s: p[1], from: 'audio' }, { t: 'build', s: p[2], from: 'de' }, { t: 'mean', s: p[3], pool: ss }, { t: 'build', s: p[4], from: 'audio' }, { t: 'build', s: p[5], from: 'de' }, { t: 'speak', s: p[2] }, { t: 'build', s: p[6], from: 'de' }, { t: 'match', words: sample(uniq(ws, w => w.de), 5) }];
  } else if (step === 2) {
    const p = shuffle(ss); exs = [{ t: 'rule', u }, ...p.slice(0, 7).map(s => ({ t: 'gap', s })), ...p.slice(7, 10).map(s => ({ t: 'right', s })), ...sample(p.slice(0, 7), 3).map(s => ({ t: 'gapType', s })), ...unitTasks([u], 4)];
  } else {
    const p = shuffle(ss); exs = [{ t: 'dict', s: p[0] }, { t: 'type', s: p[1] }, { t: 'gapType', s: p[2] }, { t: 'type', s: p[3] }, { t: 'speak', s: p[4] }, { t: 'dict', s: p[5] }, { t: 'type', s: p[6] }, { t: 'gapType', s: p[7] }, { t: 'type', s: p[8] }, { t: 'speak', s: p[9] }, { t: 'type', s: p[4] }, ...unitTasks([u], 2, 1)];
  }
  session({
    exs, pat: u.n, per: [2, 3, 3, 5][step], again: () => lesson(u, step),
    done(pc) { (S.done[u.id] ||= STEPS.map(() => 0))[step] = Math.max(S.done[u.id][step] || 0, pc, 1); const [nu, ns] = nextStep(); return { nextUp: [`Weiter: ${nu.sr}, ${STEPS[ns][0]}`, () => lesson(nu, ns)] }; },
  });
}
/* Test am Ende jeder Einheit: jede Frage zählt einmal, wie beim Antolin-Quiz bringen Fehler Abzug */
async function unitTest(u) {
  loadPack('u-' + u.id).catch(() => { }); await Promise.race([loadLex().catch(() => { }), new Promise(r => setTimeout(r, 2500))]);
  const ws = shuffle(u.words.map(w => BYK[u.id + ':' + w.sr])), p = shuffle(u.sents), hard = LV(u.level) >= 2;
  startTest(`Test: ${u.sr}`, `${u.level}, ${u.de}`, PASS, [
    ...['audio', 'de', 'sr', 'de'].map((ask, i) => ({ t: 'choose', ask, w: ws[i], pool: ws })), { t: 'mean', s: p[0], pool: u.sents }, ...p.slice(1, 4).map(s => ({ t: 'gap', s })), { t: 'right', s: p[4] },
    ...unitTasks([u], 3), { t: 'build', s: p[5], from: 'de' }, { t: 'gapType', s: p[6] }, { t: 'gapType', s: p[7] }, { t: 'dict', s: p[8] }, hard ? { t: 'type', s: p[9] } : { t: 'build', s: p[9], from: 'audio' }, { t: 'type', s: p[10] || p[0] },
  ], u.n, () => unitTest(u), (pc, ok) => {
    const d = S.done[u.id] ||= STEPS.map(() => 0), old = S.ex['u:' + u.id] || 0; S.ex['u:' + u.id] = Math.max(old, pc); if (ok) d[4] = Math.max(d[4] || 0, pc);
    if (!ok) return {}; const [nu, ns] = nextStep(); return { nextUp: [`Weiter: ${nu.sr}, ${STEPS[ns][0]}`, () => lesson(nu, ns)] };
  }, 4);
}
/* Abschlussprüfung über eine ganze Stufe */
async function levelExam(l) {
  await Promise.race([loadLex().catch(() => { }), new Promise(r => setTimeout(r, 2500))]);
  const us = UNITS.filter(u => u.level === l), p = shuffle(us.flatMap(u => u.sents)), ws = sample(ALLW.filter(w => w.lv === l), 6), pool = ALLW.filter(w => w.lv === l);
  startTest(`Abschlussprüfung ${l}`, 'Fragen aus allen Einheiten dieser Stufe', PASSX, [
    ...ws.map((w, i) => ({ t: 'choose', ask: ['audio', 'de', 'sr'][i % 3], w, pool })), ...p.slice(0, 3).map(s => ({ t: 'mean', s, pool: p })), ...p.slice(3, 8).map(s => ({ t: 'gap', s })), ...p.slice(8, 10).map(s => ({ t: 'right', s })),
    ...unitTasks(us, 4), ...p.slice(10, 13).map(s => ({ t: 'gapType', s })), ...p.slice(13, 15).map(s => ({ t: 'dict', s })), ...p.slice(15, 17).map(s => ({ t: 'build', s, from: 'de' })), ...p.slice(17, 20).map(s => ({ t: 'type', s })),
  ], LV(l) + 5, () => levelExam(l), (pc, ok) => { const k = 'l:' + l; S.ex[k] = Math.max(S.ex[k] || 0, pc); return ok ? { title: `Du hast ${l} bestanden!`, extra: 'Deine Urkunde liegt im Profil.' } : {}; }, 6);
}
function startTest(name, sub, pass, exs, pat, again, save1, per) {
  const st = openStage(`<span class="t">${esc(T(name))}</span>`);
  st.body.innerHTML = `<div class="end">${wolf('hi')}<h2>Bereit für den Test?</h2><p>${esc(sub)}</p><p>${exs.length} Fragen. Jede zählt nur einmal, Lösungen siehst du erst am Schluss. Richtige Antworten bringen ${per} Punkte, falsche kosten einen. Bestanden hast du ab ${pass} Prozent.</p></div>`;
  st.foot.firstElementChild.innerHTML = '<button class="btn wide sun">Test starten</button>';
  $('.btn', st.foot).onclick = () => session({ exs, pat, exam: 1, again, done(pc, good, wrong) { const ok = pc >= pass, r = save1(pc, ok); return { pts: Math.max(0, good * per - wrong), title: r.title || (ok ? 'Test bestanden!' : 'Noch nicht bestanden'), line: `Note ${mark6(pc)}: ${good} von ${good + wrong} richtig, das sind ${pc} Prozent.${ok ? r.extra ? ' ' + r.extra : '' : ` Zum Bestehen brauchst du ${pass} Prozent. Übe die Fehler unten und versuche es noch einmal.`}`, nextUp: r.nextUp }; } });
}
function review() {
  const d = shuffle(due()).slice(0, 10), known = ALLW.filter(w => S.w[w.k]), ws = d.length >= 6 ? d : uniq([...d, ...shuffle(known).sort((a, b) => S.w[a.k][0] - S.w[b.k][0])], w => w.k).slice(0, 10);
  const er = sample(S.err, 5).map(k => BYS[k]).filter(Boolean); if (!ws.length && !er.length) return toast('Lerne zuerst ein paar Wörter, dann gibt es etwas zu wiederholen.');
  [...new Set([...ws, ...er].map(x => 'u-' + x.u))].forEach(p => loadPack(p).catch(() => { }));
  session({ exs: shuffle([...ws.map((w, i) => ({ t: 'choose', ask: ['de', 'audio', 'sr'][i % 3], w, pool: ALLW.filter(x => x.lv === w.lv) })), ...er.map((s, i) => ({ t: i % 2 ? 'gap' : 'gapType', s }))]), pat: 3, again: review });
}
function verbSession(v, t) {
  const fs = shuffle(forms(v, t)); loadPack('v-' + VERBS.indexOf(v)).catch(() => { });
  session({
    exs: [...fs.slice(0, 5).map(f => ({ t: 'form', v, f, tense: t })), ...fs.slice(4, 9).map(f => ({ t: 'form', v, f, tense: t, typed: 1 }))],
    pat: 4, again: () => verbSession(v, t), done(pc) { const k = v.inf + ':' + t; S.v[k] = Math.max(S.v[k] || 0, pc); },
  });
}
const ruleHtml = u => `<div class="rule"><h2>${esc(u.rules.h)}</h2>${u.rules.p.map(p => `<p>${md(p)}</p>`).join('')}<div class="scroll"><table><thead><tr>${u.rules.t[0].map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${u.rules.t.slice(1).map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><h3>Beispiele</h3><div class="read">${u.sents.slice(0, 4).map(s => `<button class="ln show" data-p="u-${u.id}" data-k="${esc(s.sr)}"><b lang="sr" style="font-weight:500">${esc(T(s.sr))}</b><span>${esc(s.de)}</span></button>`).join('')}</div></div>`;
