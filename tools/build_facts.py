#!/usr/bin/env python3
"""Builds content/facts.json, what "Check my copy" knows: cases, committees, laws and thinkers of the site with their years,
names used in the optional notes, and the words of the site (to repair words read from handwriting).
   python3 tools/build_facts.py     (after build_search.py)"""
import json, glob, os, re, collections
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'content') + '/'
J = lambda p: json.load(open(B + p, encoding='utf-8'))
def flat(x):
    if isinstance(x, str): return x + '\n'
    if isinstance(x, dict): return ''.join(flat(v) for k, v in x.items() if k not in ('u', 'id', 'src', 'link', 'page', 'image', 'sources', 'o', 'p'))
    return ''.join(map(flat, x)) if isinstance(x, list) else ''
bank = []
for f in [B + 'bank.json'] + sorted(glob.glob(B + 'days/*.json')):
    d = json.load(open(f, encoding='utf-8'))
    for b in (d if isinstance(d, list) else d.get('bank', [])):
        if any(x['i'] == b['id'] for x in bank): continue
        y = re.findall(r'\b(1[789]\d\d|20\d\d)\b', b['meta'])
        bank.append(dict(i=b['id'], y=b['type'], t=b['title'], m=b['meta'], yr=int(y[-1]) if y and b['type'] in ('case', 'committee') else 0, g=b['gist'], l=b['line'], u=b['use'], gs=b['gs']))
IDX = J('static/index.json'); txt = collections.defaultdict(str); names = collections.defaultdict(collections.Counter)
NAME = re.compile(r"\*\*((?:[A-Z]\.\s?)*[A-Z][\w’'-]+(?:\s(?:[A-Z]\.|de|von|van|du|al|bin|[A-Z][\w’'-]+)){0,3})\*\*")
NO = set('The In Its This These Under Part Article Articles Section First Second Third Fourth State Union India Indian Parliament Constitution Government President Governor Supreme Court High Act Bill Committee Commission Report Party Congress League War Schedule Amendment Rajya Lok Sabha National International World United Nations Bank Fund Council Board Ministry Department Directive Principles Rights Duties Emergency'.split())
for e in IDX:
    n = J(f"static/{e['id']}.json"); t = flat(n); k = e.get('opt') or e['gs']; txt[k] += t
    if e.get('opt'):
        for m in NAME.findall(t):
            w = m.split()
            if not any(x in NO for x in w) and len(m) > 3: names[k][m] += 1
allt = ''.join(txt.values()) + flat(J('bank.json')) + ''.join(flat(json.load(open(f, encoding='utf-8'))) for f in glob.glob(B + 'days/*.json') + glob.glob(B + 'months/*.json'))
# Acts, committees and commissions whose year is the same everywhere on the site
Y = collections.defaultdict(collections.Counter)
for m in re.finditer(r"((?:[A-Z][\w’'-]+(?: (?:of|and|for|the|to) | )){1,7}(?:Act|Commission|Committee|Convention|Treaty|Pact|Report))(?:\*\*)?(?:, | of | \()(1[789]\d\d|20\d\d)\b", allt):
    a = re.sub(r'^(?:(?:The|In|Under|By|And|An?|After|Before|Since|With|When|From|On|Example|Its) )+', '', m.group(1).strip())
    if len(a.split()) > 1: Y[a][m.group(2)] += 1
DROP = set('Factory Act|Amending Act|Finance Act|National Commission|Singh Committee|Companies Act|Amendment Act|Replaces the Act|Disabilities Act|Juvenile Justice Act|Land Acquisition Act|Human Rights Act|Human Development Report|Prevention of Corruption Act|US Trade Act|Amending Act|Citizenship Amendment Act|RTE Act|Patents Act'.split('|'))
yrs = {a: int(c.most_common(1)[0][0]) for a, c in Y.items() if len(c) == 1 and sum(c.values()) > 1 and a not in DROP}
wc = collections.Counter(re.findall(r"[A-Za-z][a-z]{2,}", re.sub(r'\*\*', '', allt)))
words = sorted(w for w, c in wc.items() if c >= 3 and (w.lower() == w or wc[w.lower()] == 0))
low = {w for w in wc if w[0].islower()}
for k in names:      # a single word that is also an ordinary word is no name
    names[k] = collections.Counter({m: c for m, c in names[k].items() if ' ' in m and not all(x.lower().rstrip('s') in low or x.lower() in low for x in re.findall('[A-Za-z]{3,}', m)) or ' ' not in m and m.lower() not in low and m.lower().rstrip('s') not in low})
out = dict(bank=bank, names={k: [n for n, c in v.most_common(400)] for k, v in names.items()}, years=yrs, words=' '.join(words))
json.dump(out, open(B + 'facts.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(bank), 'entries', {k: len(v) for k, v in out['names'].items()}, len(yrs), 'years', len(words), 'words', os.path.getsize(B + 'facts.json') // 1024, 'KB')
