#!/usr/bin/env python3
"""Hindi notes and syllabuses in a few bundles for the copy on Claude: python3 tools/pack_hi.py <folder>
A single file under content/hi/ is always preferred by the page, so later changes can be published one by one."""
import json, glob, os, sys, collections
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'content', 'hi') + '/'
os.makedirs(sys.argv[1], exist_ok=True)
for d, m in (('static', 12), ('syllabus', 2)):
    P = collections.defaultdict(dict)
    for f in glob.glob(B + d + '/*.json'):
        k = os.path.basename(f)[:-5]
        if k == 'index': continue
        n = 0
        for c in k: n = (n * 31 + ord(c)) % 997
        P[n % m][k] = json.load(open(f, encoding='utf-8'))
    for n, x in P.items():
        o = f'{sys.argv[1]}/{d}-{n}.json'; json.dump(x, open(o, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print(o, len(x), os.path.getsize(o) // 1024, 'KB')
