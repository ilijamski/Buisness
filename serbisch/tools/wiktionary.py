#!/usr/bin/env python3
"""Zieht die Wortbedeutungen für build-lexikon.py aus den Wiktionary-Auszügen von kaikki.org (CC BY-SA).

  python3 wiktionary.py sh kaikki.org-dictionary-SerboCroatian.jsonl sh.json   # englische Bedeutungen
  python3 wiktionary.py de de-extract.jsonl.gz de.json                         # deutsche Übersetzungen
"""
import collections, gzip, json, sys

art, quelle, ziel = sys.argv[1:4]
lesen = gzip.open if quelle.endswith('.gz') else open

if art == 'sh':
    out = []
    for zeile in lesen(quelle, 'rt', encoding='utf8'):
        d = json.loads(zeile)
        if d.get('pos') == 'name': continue
        sinn = [(x['glosses'][-1], x.get('tags', [])) for x in d.get('senses', []) if x.get('glosses') and not {'form-of', 'alt-of'} & set(x.get('tags', []))]
        if sinn: out.append([d['word'], d['pos'], [t.get('expansion', '') for t in d.get('head_templates', [])][:1], sinn[:3]])
else:
    out = collections.defaultdict(list)
    for zeile in lesen(quelle, 'rt', encoding='utf8'):
        if not any(x in zeile for x in ('"Serbisch', '"sr"', '"sh"', 'Serbokroatisch')): continue
        d = json.loads(zeile)
        if d.get('lang_code') != 'de':
            if d.get('lang_code') in ('sr', 'sh'): out['_own'].append([d['word'], d.get('pos'), [g for s in d.get('senses', []) for g in s.get('glosses', [])]])
            continue
        for t in d.get('translations', []):
            if t.get('lang_code') in ('sr', 'sh') and t.get('word'): out[t['word']].append([d['word'], d.get('pos'), t.get('roman') or '', t.get('sense', '')[:60], t.get('sense_index', '')])

json.dump(out, open(ziel, 'w', encoding='utf8'), ensure_ascii=False)
print(len(out), 'Einträge')
