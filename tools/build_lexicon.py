#!/usr/bin/env python3
"""The word list of the handwriting reader: general English words by rank and the words of the site by count.
   python3 tools/build_lexicon.py   writes lib/reader/lexicon.json (run it when many new notes have been added)"""
import json, glob, os, re, math, collections
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + '/'
def flat(x):
    if isinstance(x, str): return [x]
    if isinstance(x, dict): return [y for k, v in x.items() if k in ('paras', 't', 'text', 'q', 'points', 'concepts', 'qa', 'parts', 'intro', 'close', 'facts', 'b', 'h', 'title', 'gist', 'line') for y in flat(v)]
    return [y for v in x for y in flat(v)] if isinstance(x, list) else []
fs = [f for p in ('static', 'days', 'months') for f in glob.glob(H + f'content/{p}/*.json') if not f.endswith('index.json')] + [H + 'content/bank.json']
t = ' '.join(' '.join(flat(json.load(open(f, encoding='utf-8')))) for f in fs)
C = collections.Counter(re.findall('[a-z]+', re.sub(r"[^A-Za-z\s-]", '', t).lower().replace('-', ' '))); tot = sum(C.values()); W = {}
for i, w in enumerate(json.load(open(H + 'lib/reader/words.json', encoding='utf-8'))):
    if w and w.isascii() and w.isalpha() and (len(w) > 1 or w in 'ai') and i < 26000: W[w] = math.log(1 / (i - 840)) if i > 1000 else -14
for w, c in C.items():
    if (c >= 2 or w in W) and (len(w) > 1 or w in 'ai'): W[w] = max(W.get(w, -20), math.log(c / tot) + .7)
o = sorted((w for w in W if len(w) <= 18), key=lambda w: (len(w), w))
json.dump({'w': ' '.join(o), 'p': [round(W[w], 1) for w in o]}, open(H + 'lib/reader/lexicon.json', 'w'), separators=(',', ':')); print(len(o), 'words', os.path.getsize(H + 'lib/reader/lexicon.json') // 1024, 'KB')
