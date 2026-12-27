/* ───── Spiele ───── jedes bekommt (g): Bühne, Punktestand und finish() */
let gameTopic = null; // Thema, aus dem die Wörter kommen, sonst das gewählte Niveau
const pool = () => uniq((gameTopic ? wordsOf(gameTopic) : ALLW.filter(w => LV(w.lv) <= LV(S.opt.lvl))).filter(w => w.sr.length < 15), w => w.sr);
const sentPool = () => UNITS.filter(u => u.level === S.opt.lvl).flatMap(u => u.sents);
function startGame(id, u) {
  gameTopic = u || null;
  const G = GAMES.find(x => x.id === id), st = openStage(`<span class="t">${G.name}</span><span class="sc">0</span>`); let score = 0, over = false;
  const g = {
    ...st, score: n => { score = Math.max(0, score + n); $('.sc', st.bar).textContent = score; }, get pts() { return score; },
    timer(sec, end) { st.bar.insertAdjacentHTML('afterend', '<div class="clock"><i></i></div>'); const i = $('.clock i', stage), t0 = performance.now(), iv = setInterval(() => { const l = 1 - (performance.now() - t0) / sec / 1000; i.style.width = Math.max(0, l * 100) + '%'; if (l <= 0) { clearInterval(iv); end(); } }, 100); onClean(() => clearInterval(iv)); g.stop = () => clearInterval(iv); },
    wait(ms, f) { const t = setTimeout(f, ms); onClean(() => clearTimeout(t)); },
    foot(h) { st.foot.firstElementChild.innerHTML = h; },
    finish(max, line) {
      if (over) return; over = true; clean.forEach(f => f()); clean = []; const pc = Math.min(100, Math.round(score / max * 100)), rec = score > (S.g[id] || 0); S.g[id] = Math.max(score, S.g[id] || 0); const pts = Math.min(40, Math.round(score / 2.5)); addPts(pts); save();
      $('.clock', stage)?.remove(); endScreen(st, { pc, pts, line: `${line || ''} Spielstand: ${score}.${rec && score ? ' Neuer Rekord!' : ` Dein Rekord: ${S.g[id]}.`}`, again: () => startGame(id, u) });
    },
  };
  G.run(g);
}
/* Runde mit Auswahlknöpfen: n Runden, make() liefert {html, opts, right, after} */
function rounds(g, n, make, max) {
  let i = 0; const nx = () => {
    if (i++ >= n) return g.finish(max); g.foot(''); const r = make(i); g.body.innerHTML = r.html + `<div class="opts ${r.two === false ? '' : 'two'}" ${r.de ? '' : 'lang="sr"'}>${r.opts.map(o => `<button class="opt">${esc(o)}</button>`).join('')}</div>`; r.start?.();
    const os = $$('.opts .opt', g.body); os.forEach((o, k) => o.onclick = () => { if (r.lock?.()) return; const ok = k === r.right; os.forEach(q => q.disabled = true); os[r.right].classList.add('r', 'pop'); if (!ok) o.classList.add('w'); beep(ok); g.score(ok ? 10 : -3); r.after?.(ok); if (r.note) g.body.insertAdjacentHTML('beforeend', `<p class="task">${r.note}</p>`); g.wait(ok ? (r.ms || 1100) : (r.ms || 1100) + 1100, nx); });
  }; nx();
}

const GAMES = [
  { id: 'memo', e: '🃏', name: 'Memory', de: 'Finde Bild und Wort, die zusammengehören',
    run(g) {
      const ws = sample(uniq(pool().filter(w => w.e && w.sr.length < 11 && w.e.length < 8), w => w.e), 6), cs = shuffle(ws.flatMap(w => [{ w, p: 1 }, { w }])); let open = [], left = 6, turns = 0;
      g.body.innerHTML = `<div class="memo">${cs.map((c, i) => `<button class="mc" data-i="${i}" aria-label="Karte ${i + 1}">${c.p ? `<span class="e" hidden>${c.w.e}</span><span hidden>${esc(c.w.de)}</span>` : `<span lang="sr" hidden>${esc(T(c.w.sr))}</span>`}</button>`).join('')}</div>`;
      const show = (b, on) => { b.classList.toggle('up', on); $$('span', b).forEach(s => s.hidden = !on); };
      $('.memo', g.body).onclick = e => {
        const b = e.target.closest('.mc'); if (!b || b.classList.contains('up') || open.length > 1) return; const c = cs[b.dataset.i]; show(b, true); if (!c.p) sayW(c.w); open.push(b); if (open.length < 2) return; turns++;
        const [x, y] = open; if (cs[x.dataset.i].w === cs[y.dataset.i].w) { [x, y].forEach(q => q.classList.add('hit', 'pop')); beep(true); mark(c.w.k, true); if (c.p) sayW(c.w); open = []; g.score(10); if (!--left) { g.score(Math.max(0, 40 - Math.max(0, turns - 8) * 4)); g.wait(1300, () => g.finish(100, `Alle Paare in ${turns} Zügen.`)); } }
        else g.wait(1000, () => { show(x, false); show(y, false); open = []; });
      };
    } },
  { id: 'regen', e: '🌧️', name: 'Wortregen', de: 'Tippe das richtige Wort, bevor es landet',
    run(g) {
      const all = pool().filter(w => w.sr.length < 12); let life = 3, n = 0, target, drops = [], raf, last = 0, sp = 1;
      g.body.style.padding = '0 0 8px'; g.body.innerHTML = `<div class="sky"><div class="ask"></div><div class="soil"></div></div>`; const sky = $('.sky', g.body);
      const lives = () => g.foot(`<p style="font-weight:600">Leben: ${life} von 3, Wörter gefangen: ${n}</p>`);
      const wave = () => {
        drops.forEach(d => d.el.remove()); target = sample(all, 1)[0]; const ws = options(target, all, w => w.de, 2); $('.ask', sky).textContent = `${target.e} ${target.de}`; lives();
        drops = ws.map((w, i) => { const b = document.createElement('button'); b.className = 'drop'; b.lang = 'sr'; b.textContent = T(w.sr); b.style.left = 2.5 + i * 32.5 + '%'; sky.append(b); const d = { el: b, y: -60 - Math.random() * 90, v: 52 + Math.random() * 20, w }; b.onpointerdown = b.onclick = e => { e.preventDefault(); if (d.hit) return; d.hit = 1; if (w === target) { beep(true); sayW(w); mark(w.k, true); n++; g.score(5); sp += .06; if (n >= 25) return g.finish(100, 'Alle 25 Wörter gefangen!'); wave(); } else { beep(false); d.el.style.opacity = .3; lose(false); } }; return d; });
      };
      const lose = nw => { life--; mark(target.k, false); lives(); if (life <= 0) { cancelAnimationFrame(raf); return g.finish(100, `${n} Wörter gefangen.`); } if (nw) wave(); };
      const tick = t => { const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; const h = sky.clientHeight - 84; for (const d of drops) { d.y += d.v * sp * dt; d.el.style.transform = `translateY(${d.y}px)`; if (d.y > h && d.w === target) { toast(`${target.de} = ${T(target.sr)}`); sayW(target); beep(false); lose(true); break; } } if (!stage.hidden && life > 0) raf = requestAnimationFrame(tick); };
      wave(); raf = requestAnimationFrame(tick); onClean(() => cancelAnimationFrame(raf));
    } },
  { id: 'blitz', e: '⚡', name: 'Blitzwort', de: 'Kurz sehen, richtig erkennen. Es wird schneller',
    run(g) {
      const all = pool().filter(w => w.sr.length > 2); rounds(g, 12, i => {
        const w = sample(all, 1)[0], near = uniq(ALLW, x => x.sr).filter(x => x.sr !== w.sr).map(x => [lev(x.sr, w.sr) + Math.random() * .9, x]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]), o = shuffle([w, ...near]), ms = Math.max(170, 900 - i * 65); let hid = false;
        return { html: `<p class="task">Runde ${i} von 12. Merke dir das Wort!</p><div class="flash" lang="sr"></div>`, opts: o.map(x => T(x.sr)), right: o.indexOf(w), lock: () => !hid, start() { const f = $('.flash', g.body), b = $('.opts', g.body); b.style.visibility = 'hidden'; g.wait(650, () => { f.textContent = T(w.sr); g.wait(ms, () => { f.textContent = '?'; hid = true; b.style.visibility = ''; }); }); }, after() { $('.flash', g.body).textContent = T(w.sr); sayW(w); }, note: `${w.e} ${esc(w.de)}` };
      }, 120);
    } },
  { id: 'zug', e: '🚂', name: 'Satzzug', de: 'Hänge die Wagen in der richtigen Reihenfolge an',
    run(g) {
      const ss = sample(sentPool().filter(s => { const n = s.sr.split(' ').length; return n > 2 && n < 9; }), 7); let i = 0;
      const nx = () => {
        if (i >= ss.length) return g.finish(100, `${ss.length} Züge abgefahren.`); const s = ss[i++], words = s.sr.replace(/[„“,:]/g, '').split(' '), tiles = shuffle(words.map((w, k) => ({ w, k }))), used = []; let bad = 0;
        g.body.innerHTML = `<p class="task">Zug ${i} von ${ss.length}</p><div class="big" style="font-size:24px">${esc(s.de)}</div><div class="train" lang="sr"><svg viewBox="0 0 96 72" aria-hidden="true"><path fill="var(--acc)" d="M6 22h30V6h34v16h20v34H6z"/><path fill="#fff" d="M44 13h18v13H44z"/><path fill="var(--soft)" d="M12 8h12v14H12z"/><circle cx="24" cy="60" r="11" fill="var(--ink)"/><circle cx="70" cy="60" r="11" fill="var(--ink)"/></svg></div><div class="bank" lang="sr">${tiles.map((t, k) => `<button class="wag" data-i="${k}">${esc(T(t.w))}</button>`).join('')}</div>`;
        g.foot(''); const tr = $('.train', g.body), alts = [s.sr, ...s.alt].map(norm);
        $('.bank', g.body).onclick = e => {
          const b = e.target.closest('.wag'); if (!b || b.classList.contains('u')) return; const t = tiles[b.dataset.i], cand = norm([...used, t.w].join(' '));
          if (!alts.some(a => a === cand || a.startsWith(cand + ' '))) { bad++; beep(false); b.animate?.([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 180); if (bad > 2) { const nxt = tiles.findIndex((q, k) => !$$('.bank .wag', g.body)[k].classList.contains('u') && alts.some(a => (a + ' ').startsWith(norm([...used, q.w].join(' ')) + ' '))); $$('.bank .wag', g.body)[nxt]?.style.setProperty('background', 'var(--okbg)'); } return; }
          used.push(t.w); b.classList.add('u'); tr.insertAdjacentHTML('beforeend', `<span class="wag pop">${esc(T(t.w))}</span>`);
          if (used.length === words.length) { beep(true); g.score(Math.max(4, 15 - bad * 3)); miss(s, bad < 3); sayS(s).then(() => { tr.classList.add('go'); g.wait(900, nx); }); }
        };
      }; nx();
    } },
  { id: 'duell', e: '⏱️', name: 'Verb-Blitz', de: '60 Sekunden: Welche Form gehört zu wem?',
    run(g) {
      const ts = S.opt.lvl === 'A1' ? ['pr'] : ['pr', 'pa', 'fu'], lim = S.opt.lvl === 'A1' ? 30 : VERBS.length; let n = 0, ok = 0; g.timer(60, () => g.finish(150, `${ok} von ${n} richtig.`));
      const nx = () => {
        const v = sample(VERBS.slice(0, lim), 1)[0], t = sample(ts, 1)[0], fs = forms(v, t), f = sample(fs, 1)[0], o = shuffle([f.form, ...sample([...new Set(fs.map(x => x.form))].filter(x => x !== f.form), 3)]);
        g.body.innerHTML = `<p class="task">${TENSE[t]}: ${sr(v.inf)} (${esc(v.de)})</p><div class="big" style="font-size:46px">${sr(f.p)}${f.tag ? ` <span style="font-size:20px">(${f.tag})</span>` : ''} …</div><div class="opts two" lang="sr">${o.map(x => `<button class="opt">${esc(T(x))}</button>`).join('')}</div>`;
        const os = $$('.opt', g.body); os.forEach((b, k) => b.onclick = () => { os.forEach(q => q.disabled = true); n++; const good = o[k] === f.form; os[o.indexOf(f.form)].classList.add('r'); if (good) ok++; else b.classList.add('w'); beep(good); g.score(good ? 10 : -4); play('v-' + VERBS.indexOf(v), f.full); g.wait(good ? 450 : 1500, nx); });
      }; nx();
    } },
  { id: 'ohr', e: '👂', name: 'Ohrenspitzer', de: 'kuća oder kuca? Höre genau hin',
    run(g) { loadPack('pairs').catch(() => { }); let ps = []; rounds(g, 10, i => { if (!ps.length) ps = shuffle(PAIRS); const p = ps.pop(), w = sample(p, 1)[0]; return { html: `<p class="task">Runde ${i} von 10. Welches Wort hörst du?</p><div class="row">${spk('pairs', w.sr, 1)}${slowBtn('pairs', w.sr)}</div>`, opts: p.map(x => T(x.sr)), right: p.indexOf(w), start: () => play('pairs', w.sr), after: ok => ok || play('pairs', w.sr, true), note: p.map(x => `<b lang="sr">${esc(T(x.sr))}</b> = ${esc(x.de)}`).join('<br>') }; }, 100); } },
  { id: 'korb', e: '🧺', name: 'Drei Körbe', de: 'moj, moja oder moje? Sortiere die Nomen',
    run(g) {
      const ws = sample(pool().filter(w => w.g), 15), M = { m: 'moj', f: 'moja', n: 'moje' }; let i = 0;
      const nx = () => {
        if (i >= ws.length) return g.finish(150); const w = ws[i++]; g.body.innerHTML = `<p class="task">Wort ${i} von ${ws.length}. In welchen Korb gehört es?</p><div class="end"><div style="font-size:64px;line-height:1">${w.e}</div><div class="big">${sr(w.sr)}</div><p>${esc(w.de)}</p></div><div class="bask">${Object.keys(M).map(k => `<button class="opt" data-g="${k}"><span lang="sr">${T(M[k])}</span><small>${GEN[k]}</small></button>`).join('')}</div>`; sayW(w);
        const os = $$('.bask .opt', g.body); os.forEach(b => b.onclick = () => { os.forEach(q => { q.disabled = true; if (q.dataset.g === w.g) q.classList.add('r', 'pop'); }); const ok = b.dataset.g === w.g; if (!ok) { b.classList.add('w'); $('.end p', g.body).innerHTML = `${esc(w.de)}: <b lang="sr">${esc(T(M[w.g] + ' ' + w.sr))}</b>`; } beep(ok); g.score(ok ? 10 : -3); g.wait(ok ? 650 : 2100, nx); });
      }; nx();
    } },
  { id: 'stimmt', e: '✅', name: 'Stimmt’s?', de: 'Richtiger Satz oder Quatsch?',
    run(g) { const ss = sample(sentPool(), 12); rounds(g, 12, i => { const s = ss[i - 1], good = Math.random() < .5, f = good ? s.gap : sample(s.x, 1)[0]; return { html: `<p class="task">Satz ${i} von 12</p><div class="big" lang="sr">${esc(T(s.pre + f + s.post))}</div><p>${esc(s.de)}</p>`, opts: ['Stimmt', 'Quatsch'], de: 1, right: good ? 0 : 1, after: ok => { sayS(s); miss(s, ok); }, note: good ? 'Der Satz ist richtig.' : `Richtig: <b>${sr(s.sr)}</b>`, ms: 1900 }; }, 120); } },
  { id: 'salat', e: '🔠', name: 'Buchstabensalat', de: 'Setze das Wort aus den Buchstaben zusammen',
    run(g) {
      const ws = sample(pool().filter(w => !w.sr.includes(' ') && w.sr.length > 2 && w.sr.length < 10), 8); let i = 0;
      const nx = () => {
        if (i >= ws.length) return g.finish(100); const w = ws[i++], ls = T(w.sr).match(S.opt.cyr ? /./gu : /dž|lj|nj|./gu), tl = shuffle(ls); let pos = 0, bad = 0;
        g.body.innerHTML = `<p class="task">Wort ${i} von ${ws.length}</p><div class="big">${w.e} ${esc(w.de)}</div><div class="line" lang="sr" style="min-height:76px;justify-content:center">${ls.map(() => '<span class="tile" style="background:var(--panel2);color:var(--ink);min-width:46px;text-align:center"> </span>').join('')}</div><div class="bank" lang="sr">${tl.map(l => `<button class="tile" style="font-size:25px;min-width:54px;min-height:54px;padding:6px">${l}</button>`).join('')}</div><div class="row" style="justify-content:center"><button class="btn soft hint">Wort anhören</button></div>`; $('.hint', g.body).onclick = () => { sayW(w); bad++; };
        $('.bank', g.body).onclick = e => { const b = e.target.closest('.tile'); if (!b || b.classList.contains('u')) return; if (b.textContent !== ls[pos]) { bad++; beep(false); b.animate?.([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 180); return; } $$('.line .tile', g.body)[pos++].textContent = b.textContent; b.classList.add('u'); if (pos === ls.length) { beep(true); mark(w.k, bad < 3); g.score(Math.max(3, 13 - bad * 2)); sayW(w); g.wait(1500, nx); } };
      }; nx();
    } },
  { id: 'azbuka', e: '🔎', name: 'Azbuka-Jagd', de: '45 Sekunden: Finde den kyrillischen Buchstaben',
    run(g) {
      let n = 0, prev; g.timer(45, () => g.finish(180, `${n} Buchstaben gefunden.`));
      const nx = () => { let a; do a = sample(AZBUKA, 1)[0]; while (a === prev); prev = a; const o = shuffle([a, ...sample(AZBUKA.filter(x => x !== a), 7)]); g.body.innerHTML = `<p class="task">Finde den Buchstaben</p><div class="big" style="font-size:64px;text-align:center">${a[0].toUpperCase()} ${a[0]}</div><p style="text-align:center">wie in <b lang="sr">${a[2]}</b> (${a[3]})</p><div class="az opts" lang="sr">${o.map(x => `<button class="opt">${x[1].toUpperCase()}</button>`).join('')}</div>`; const os = $$('.opt', g.body); os.forEach((b, k) => b.onclick = () => { const ok = o[k] === a; beep(ok); g.score(ok ? 10 : -4); if (ok) { n++; b.classList.add('r'); os.forEach(q => q.disabled = true); g.wait(260, nx); } else { b.classList.add('w'); b.disabled = true; } }); }; nx();
    } },
];
