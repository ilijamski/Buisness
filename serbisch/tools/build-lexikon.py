"""Erzeugt lexikon.txt: Beugungstabellen für das Feld „Jedes Wort in allen Formen“.
Quellen: srLex 1.3 (CLARIN.SI, CC BY-SA 4.0) für Formen und Häufigkeit, Wiktionary über kaikki.org (CC BY-SA) für Bedeutung und Aspekt.
Aufruf:  python3 tools/build-lexikon.py srLex_v1.3.gz sh.json de.json
         sh.json / de.json: Auszüge, erzeugt mit tools/wiktionary.py
Format:  Zeile 1 = Muster als JSON, danach je Wort: Art|Stamm|Muster|Häufigkeit|Aspekt|Bedeutung
         Ein Muster ist die Liste der Endungen je Platz, Nebenformen stehen mit / dahinter."""
import collections, gzip, json, math, pathlib, pickle, re, sys

root = pathlib.Path(__file__).resolve().parent.parent
CY = dict(zip('абвгдђежзијклмнопрстћуфхцчш', ['a','b','v','g','d','đ','e','ž','z','i','j','k','l','m','n','o','p','r','s','t','ć','u','f','h','c','č','š'])) | {'љ': 'lj', 'њ': 'nj', 'џ': 'dž'}
lat = lambda s: ''.join(CY.get(c, CY.get(c.lower(), c).capitalize() if c.lower() in CY else c) for c in s)
eka = lambda s: re.sub('ije|je', 'e', s).replace('io', 'eo')

PR = [p + n for n in 'sp' for p in '123']
SLOT = {}
for i, t in enumerate(PR): SLOT['Vmr' + t] = SLOT['Var' + t] = 1 + i
for i, t in enumerate(['2s', '1p', '2p']): SLOT['Vmm' + t] = 7 + i
for i, t in enumerate(['sm', 'sf', 'sn', 'pm', 'pf', 'pn']): SLOT['Vmp-' + t] = 10 + i
for i, t in enumerate(PR): SLOT['Vma' + t] = 16 + i; SLOT['Vme' + t] = 22 + i
NV = 32                                   # 28 Adverb -ći, 29 Adverb -vši, 30/31 Passiv m/f … siehe unten
CASES = 'ngdailv'
AS = {'msnn': 1, 'msny': 2, 'msgy': 3, 'msdy': 4, 'msayy': 5, 'msiy': 6, 'msly': 7, 'fsny': 8, 'fsgy': 9, 'fsdy': 10, 'fsay': 11, 'fsiy': 12, 'nsny': 13, 'mpny': 14, 'mpay': 15, 'fpny': 16, 'npny': 17, 'mpgy': 18, 'mpdy': 19}
PS = {'msn': 1, 'msg': 3, 'msd': 4, 'msay': 5, 'msi': 6, 'msl': 7, 'fsn': 8, 'fsg': 9, 'fsd': 10, 'fsa': 11, 'fsi': 12, 'nsn': 13, 'mpn': 14, 'mpa': 15, 'fpn': 16, 'npn': 17, 'mpg': 18, 'mpd': 19}

def place(tag, form):
    """Wortart und Platz in der Tabelle, None = nicht gebraucht"""
    if tag[0] == 'V': return 'V', 0 if tag[2] == 'n' else SLOT.get(tag)
    if tag == 'Rr': return 'V', 28 if form.endswith('ći') else 29
    if tag.startswith('App'): return 'V', {'msnn': 30, 'fsny': 31, 'nsny': 32, 'mpny': 33}.get(tag[3:])
    if tag[0] == 'N' and len(tag) > 4 and tag[2] in 'mfn': return ('N' if tag[1] == 'c' else 'E') + tag[2], CASES.index(tag[4]) + 7 * (tag[3] == 'p')
    if tag[:3] in ('Agp', 'Aop'): return 'A', AS.get(tag[3:])
    if tag[:3] == 'Agc': return 'A', {'msny': 20, 'fsny': 21, 'nsny': 22}.get(tag[3:])
    if tag[:3] == 'Asp': return 'Z', AS.get(tag[3:])
    if tag[:2] == 'Rg': return 'R', {'p': 0, 'c': 1}.get(tag[2])
    if tag[0] == 'S': return 'S', 0
    if tag[0] in 'CQIY': return 'I', 0
    if tag[:3] == 'Mlo': return 'A', PS.get(tag[3:])
    if tag[0] == 'P' and len(tag) >= 6 and tag[1] in 'sdqix': return 'P', PS.get(tag[3:])
    return None, None

MIN = {'V': 3, 'Nm': 25, 'Nf': 25, 'Nn': 25, 'Em': 500, 'Ef': 500, 'En': 500, 'A': 25, 'Z': 1500, 'R': 40, 'S': 50, 'I': 50, 'P': 200}
SIZE = {'V': 34, 'N': 14, 'E': 14, 'A': 23, 'Z': 23, 'P': 23, 'R': 2, 'S': 1, 'I': 1}
sh = json.load(open(sys.argv[2], encoding='utf8')); de = json.load(open(sys.argv[3], encoding='utf8'))
hand = {}
for l in (root / 'tools' / 'bedeutungen.txt').read_text(encoding='utf8').replace('|', '\n').split('\n'):
    if '=' in l: k, v = l.split('=', 1); hand[k.strip()] = v.strip()
KIND = {'verb': 'V', 'noun': 'N', 'adj': 'A', 'adv': 'R', 'prep': 'S', 'conj': 'I', 'intj': 'I', 'pron': 'P', 'name': 'E', 'particle': 'I'}
gde = collections.defaultdict(list)
for w, ts in de.items():
    if w == '_own': continue
    for g, pos, roman, sense, idx in ts:
        k = (lat(w).lower(), KIND.get(pos))
        if ' ' not in k[0] and g not in gde[k] and len(gde[k]) < 3: gde[k].append(g)
gen, asp = {}, {}
for w, pos, head, senses in sh:
    k = (lat(w).lower(), KIND.get(pos))
    if k not in gen: gen[k] = re.sub(r'\s*\([^)]*\)', '', senses[0][0]).split(';')[0].strip()[:60]
    m = re.search(r'\b(impf or pf|impf|pf)\b', head[0]) if head else None
    if m: asp.setdefault(k[0], set()).add({'impf or pf': 'b', 'impf': 'i', 'pf': 'p'}[m[1]])

def read():
    """Zählt Formen je Wort und Platz. Das dauert, darum liegt das Ergebnis als Zwischenspeicher neben der Quelle."""
    cache = pathlib.Path(sys.argv[1] + '.pickle')
    if cache.exists(): return pickle.loads(cache.read_bytes())
    words = {}
    for line in gzip.open(sys.argv[1], 'rt', encoding='utf8'):
        form, lemma, tag, _, _, _, n, _ = line.split('\t')
        if tag[0] in 'ZX' or tag[:3] == 'Mlc': continue
        k, slot = place(tag, form)
        if not k or not lemma.isalpha(): continue
        w = words.setdefault((k, lemma), [0, {}, set()]); w[0] += int(n)
        if slot is not None: w[1].setdefault(slot, collections.Counter())[form] += int(n)
        if k == 'S': w[2].add(tag[1])
    cache.write_bytes(pickle.dumps(words)); return words
words = read()
asp |= {'kupiti': {'p'}, 'pasti': {'p'}, 'nositi': {'i'}, 'postajati': {'i'}, 'davati': {'i'}, 'postati': {'p'}}

def pick(c, lemma):
    c = c.most_common(); out = []
    for f, n in c:
        if any(eka(f) == eka(o) and f != o for o, _ in out): continue
        out.append((f, n))
    # ekavische Form bevorzugen, wenn beide vorkommen
    best = []
    for f, n in out:
        v = [x for x, _ in c if eka(x) == eka(f)]
        best.append((min(v, key=lambda x: (len(x), 'io' in x)) if 'je' not in lemma else f, n))
    if any(f.endswith('im') for f, _ in best) and any(f.endswith('ima') for f, _ in best): best.sort(key=lambda x: x[0].endswith('ima'))
    if any(f.endswith('eju') for f, _ in best): best = [x for x in best if not x[0].endswith('iju')]
    top = max(n for _, n in best)
    r = [f for f, n in best if n >= max(1, top * .15)][:2] if top else [f for f, _ in best][:2]
    return '/'.join(dict.fromkeys(r))

# Von Hand berichtigt, wo die Quelle lückenhaft ist oder im Serbischen eine andere Form üblich ist
FIX = {
    ('Nm', 'kabao'): 'kabao kabla kablu kabao kablom kablu kable kablovi kablova kablovima kablove kablovima kablovima kablovi',
    ('Nn', 'veče'): 'veče večeri večeri veče večeri večeri veče večeri večeri večerima večeri večerima večerima večeri',
    ('Nm', 'sto'): 'sto stola stolu sto stolom stolu stole stolovi stolova stolovima stolove stolovima stolovima stolovi',
    ('Nn', 'uvo'): 'uvo uva uvu uvo uvom uvu uvo uši ušiju ušima uši ušima ušima uši',
    ('Nn', 'oko'): 'oko oka oku oko okom oku oko oči očiju očima oči očima očima oči',
    ('Nm', 'otac'): 'otac oca ocu oca ocem ocu oče očevi očeva očevima očeve očevima očevima očevi',
    ('Nm', 'pas'): 'pas psa psu psa psom psu psu psi pasa psima pse psima psima psi',
    ('Nm', 'brat'): 'brat brata bratu brata bratom bratu brate braća braće braći braću braćom braći braćo',
    ('Nm', 'gospodin'): 'gospodin gospodina gospodinu gospodina gospodinom gospodinu gospodine gospoda gospode gospodi gospodu gospodom gospodi gospodo',
    ('Nf', 'pijaca'): 'pijaca pijace pijaci pijacu pijacom pijaci pijaco pijace pijaca pijacama pijace pijacama pijacama pijace',
    ('Nm', 'kofer'): 'kofer kofera koferu kofer koferom koferu koferu koferi kofera koferima kofere koferima koferima koferi',
    ('Nf', 'flaša'): 'flaša flaše flaši flašu flašom flaši flašo flaše flaša flašama flaše flašama flašama flaše',
    ('Nn', 'mišljenje'): 'mišljenje mišljenja mišljenju mišljenje mišljenjem mišljenju mišljenje mišljenja mišljenja mišljenjima mišljenja mišljenjima mišljenjima mišljenja',
}
# Fehlende Wörter, gebeugt wie ein vorhandenes: (Art, Wort) -> (Vorbild, Stamm des Vorbilds, eigener Stamm)
LIKE = {
    ('A', 'opasan'): ('gladan', 'glad', 'opas'), ('Nm', 'prevodilac'): ('čitalac', 'čita', 'prevodi'), ('Nm', 'parking'): ('trening', 'tren', 'park'),
    ('Nm', 'prosek'): ('oblak', 'obla', 'prose'), ('Nm', 'penzioner'): ('inženjer', 'inženj', 'penzion'), ('V', 'posedeti'): ('sedeti', 'sed', 'posed'),
}
VFIX = {'stajati': 'stojim stojiš stoji stojimo stojite stoje', 'dati': 'dam daš da damo date daju', 'smeti': 'smem smeš sme smemo smete smeju', 'ostati': 'ostanem ostaneš ostane ostanemo ostanete ostanu', 'postati': 'postanem postaneš postane postanemo postanete postanu', 'pasti': 'padnem padneš padne padnemo padnete padnu', 'reći': 'kažem kažeš kaže kažemo kažete kažu'}
IFIX = {'postati': 'postani postanimo postanite', 'pasti': 'padni padnimo padnite', 'otići': 'otiđi otiđimo otiđite', 'razumeti': 'razumi razumimo razumite'}
NOCOMP = {'isti', 'jedini', 'jedan', 'poslednji', 'dan', 'moj', 'svet', 'sav', 'mnogi', 'ostali'}
def repair(k, lemma, f):
    """Glättet Ausreißer der Quelle: uneinheitliche Verbstämme, Befehlsformen und einzelne Pluralendungen."""
    f = [x.replace('â', 'a') for x in f]
    if k == 'Nm':
        f[8] = re.sub(r'(ov|ev)e(?=/|$)', r'\1a', f[8]) if lemma != 'brat' else f[8]
        f[10] = re.sub(r'lie(?=/|$)', 'le', f[10])
    if k == 'V' and lemma not in ('biti', 'hteti', 'moći', 'reći', 'dati'):
        one = [x.split('/')[0] for x in f[1:7]]
        st = [re.sub(e + '$', '', x) for x, e in zip(one, ('m', 'š', '', 'mo', 'te')) if x]
        if len(set(st)) > 1:
            b = collections.Counter(st).most_common(1)[0][0]
            f[1:7] = [b + 'm', b + 'š', b, b + 'mo', b + 'te', b + 'ju' if b[-1] == 'a' else b[:-1] + ('e' if b[-1] == 'i' else 'u')]
        p, i1, i3 = f[6].split('/')[0], f[7].split('/')[0], f[9].split('/')[0]
        if p and i1 and (i3 != i1 + 'te' or p.endswith('eju') or f[8].split('/')[0] != i1 + 'mo') and lemma not in IFIX:
            i = p[:-1] if re.search('[aeiou]j[ue]$', p) else p[:-1] + 'i'
            f[7:10] = [i, i + 'mo', i + 'te']
    return f

pats, lines, skipped, done = {}, [], collections.Counter(), {}
def add(k, lemma, forms, n, g):
    allf = [f for x in forms for f in x.split('/') if f] + [lemma]
    p = 0
    while p < min(map(len, allf)) and len({f[p] for f in allf}) == 1: p += 1
    pat = ','.join([lemma[p:]] + ['/'.join('=' if not f[p:] else f[p:] for f in x.split('/')) if x else '' for x in forms]).rstrip(',')
    i = pats.setdefault(pat, len(pats))
    a = ''.join(sorted(asp.get(lemma.lower(), ''))) if k[0] == 'V' else ''
    lines.append((k, lemma[:p], i, min(9, int(math.log10(n + 1) * 1.7)), a, g.replace('|', '/'), lemma.lower()))

for (k, lemma), (n, slots, cs) in sorted(words.items(), key=lambda x: (x[0][1].lower(), x[0][0])):
    key = (lemma.lower(), k[0] if k[0] != 'Z' else 'A')
    g = hand.get(f'{lemma}:{k[0]}') or (hand.get(lemma) if k[0] in 'VNAR' else None) or ', '.join(gde.get(key, []))
    if (k, lemma) in FIX or (k, lemma) in LIKE: continue
    if n < MIN[k] and not g and key not in gen: skipped[k] += 1; continue
    if k[0] == 'V' and not (0 in slots and 1 in slots): skipped['V-lückenhaft'] += 1; continue
    if not g and key in gen: g = '~' + gen[key]
    forms = [pick(slots[i], lemma) if slots.get(i) else '' for i in range(SIZE[k[0]])]
    if k == 'S': forms = [lemma]; g = ''.join(sorted(cs - {'n'})) + '§' + g
    if k[0] in 'NE' and forms[7]: forms[13] = forms[7]
    if k[0] in 'AZP' and (re.search('[sčšc]ki$', lemma + 'i') and forms[1] == '' or lemma in NOCOMP or sum(slots.get(20, {}).values()) < 3): forms[20:] = [''] * 3
    if k == 'V' and lemma in IFIX: forms[7:10] = IFIX[lemma].split()
    if k == 'V' and lemma in VFIX: forms[1:7] = VFIX[lemma].split()
    if k == 'V' and asp.get(lemma) == {'p'}: forms[22:29] = [''] * 7
    if k == 'V' and asp.get(lemma) == {'i'}: forms[16:22] = [''] * 6
    if k == 'V' and lemma in ('moći', 'morati', 'hteti'): forms[7:10] = forms[30:34] = [''] * 3
    forms = repair(k, lemma, forms); done[k, lemma] = forms
    add(k, lemma, forms, n, g)
for (k, lemma), (model, a, b) in LIKE.items():
    forms = [re.sub(rf'(^|/){a}', rf'\1{b}', f) for f in done[k, model]]; asp[lemma] = {'p'}
    add(k, lemma, forms, 2000, hand.get(lemma) or ', '.join(gde.get((lemma, k[0]), [])) or '~' + gen.get((lemma, k[0]), ''))
for (k, lemma), forms in FIX.items():
    w = words.get((k, lemma), [2000]); add(k, lemma, forms.split(' '), max(w[0], 2000), hand.get(lemma) or ', '.join(gde.get((lemma, k[0]), [])))
lines.sort(key=lambda l: l[6])
used = collections.Counter(l[2] for l in lines); order = [i for i, _ in used.most_common()]; ren = {o: i for i, o in enumerate(order)}
byid = {v: k for k, v in pats.items()}
out = json.dumps([byid[i] for i in order], ensure_ascii=False, separators=(',', ':')) + '\n' + '\n'.join('|'.join([k, s, str(ren[i]), str(f), a, g]) for k, s, i, f, a, g, _ in lines)
(root / 'lexikon.txt').write_text(out, encoding='utf8')
c = collections.Counter(l[0] for l in lines)
print(len(lines), 'Wörter', dict(c), len(order), 'Muster,', len(out.encode()) // 1024, 'KB,', len(gzip.compress(out.encode())) // 1024, 'KB gepackt')
print('mit deutscher Bedeutung', sum(bool(l[5]) and '~' not in l[5] for l in lines), 'englisch', sum('~' in l[5] for l in lines), 'ohne', sum(not l[5] for l in lines))
