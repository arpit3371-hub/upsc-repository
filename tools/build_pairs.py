#!/usr/bin/env python3
"""Builds lib/reader/pairs.json: which word follows which on the pages of Mimansa. The handwriting reader uses it to choose
between words that look alike. Run it after build_lexicon.py."""
import json, re, glob, collections, os
w = json.load(open('lib/reader/lexicon.json'))['w'].split(' ')
ix = {x: i for i, x in enumerate(w)}
T = []
def walk(x):
    if isinstance(x, str):
        if len(x) > 25 and not x.startswith('http'): T.append(x)
    elif isinstance(x, list): [walk(y) for y in x]
    elif isinstance(x, dict): [walk(v) for k, v in x.items() if k not in ('url', 'src', 'id')]
for f in sorted(glob.glob('content/static/*.json') + glob.glob('content/days/*.json') + glob.glob('content/months/*.json')): walk(json.load(open(f, encoding='utf-8')))
B, U = collections.Counter(), collections.Counter()
for t in T:
    for s in re.split(r'[.;:!?|()\n]', t.replace('**', '')):
        a = [ix.get(x, -1) for x in re.findall(r'[a-z]+', s.lower())]
        U.update(x for x in a if x >= 0)
        B.update((x, y) for x, y in zip(a, a[1:]) if x >= 0 and y >= 0)
by = collections.defaultdict(list)
for (x, y), v in B.items():
    if v > 1: by[x].append((y, v))
o = []
for x in sorted(by):
    p, s = 0, []
    for y, v in sorted(by[x]): s.append(str(y - p) + ('.%d' % min(v, 999) if v > 2 else '')); p = y
    o.append(f'{x}:{U[x]}:' + ' '.join(s))
json.dump({'n': sum(U.values()), 'b': '\n'.join(o)}, open('lib/reader/pairs.json', 'w'))
print(len(o), 'words', os.path.getsize('lib/reader/pairs.json') // 1024, 'KB')
