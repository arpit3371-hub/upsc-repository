#!/usr/bin/env python3
"""Builds content/search.json, the index of the chat helper. Run it after every change of content:
   python3 tools/build_search.py   (from the folder that holds content/)"""
import json, re, math, glob, os, unicodedata, collections
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'content') + '/'
J = lambda p: json.load(open(B + p, encoding='utf-8'))
STOP = set("a an the of in on at to for from by with and or but if is are was were be been being it its this that these those as not no nor so than then there here he she they them his her their we you i our your my me us who whom which what when where why how do does did done has have had can could may might must shall should will would about into over under after before between through during more most much many few some any all each every other another such only own same very also just even both either neither one two three four five first second third new old made make makes became become he's say says said while because until still never often always".split())
def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')
def stem(w):  # the same rules stand in help.js
    if w.isdigit() or len(w) < 4: return w
    if w.endswith('ies') and len(w) > 4: w = w[:-3] + 'y'
    elif w.endswith('sses'): w = w[:-2]
    elif w.endswith('s') and not w.endswith(('ss', 'us', 'is')): w = w[:-1]
    if w.endswith('ing') and len(w) > 6: w = w[:-3]
    elif w.endswith('ed') and len(w) > 5: w = w[:-2]
    if w.endswith('e') and len(w) > 4: w = w[:-1]
    return w
def toks(s): return [stem(w) for w in re.findall(r'[a-z0-9]+', norm(s).replace("'s", '').replace("'", '')) if w not in STOP and (len(w) > 1 or w.isdigit())]
def flat(x):
    if isinstance(x, str): return x
    if isinstance(x, dict): return ' '.join(flat(v) for k, v in x.items() if k not in ('u', 'id', 'link', 'page', 'src', 'sources'))
    if isinstance(x, list): return ' '.join(map(flat, x))
    return ''
def cut(s, n=260):
    s = re.sub(r'\s+', ' ', s.replace('**', '')).strip()
    if len(s) <= n: return s
    c = s[:n]; k = max(c.rfind('. '), c.rfind('? '))
    return c[:k + 1] if k > n * .45 else c[:c.rfind(' ')] + '…'
# Guard: the site never links to or names pages made for exam preparation. The build stops if one is found.
_bad = []
for _p in glob.glob(B + '**/*.json', recursive=True):
    if _p.endswith('search.json'): continue
    for _h in re.findall(r'https?://([^/"\s]+)(/[^"\s]*)?', open(_p, encoding='utf-8').read()):
        h, path = _h[0].lower(), _h[1].lower()
        if h.endswith('upsc.gov.in') or h in ('github.com', 'www.ias.ac.in'): continue  # www.ias.ac.in is the Indian Academy of Sciences
        if re.search(r'ias\b|^ias|\.ias|upsc|currentaffairs|civils|coaching|exam|prep', h) or re.search(r'/(upsc|current-affairs|daily-current-affairs)[/-]', path): _bad.append((os.path.relpath(_p, B), h + path))
if _bad: raise SystemExit('Exam-preparation links found, replace them with official, academic or news sources:\n' + '\n'.join(map(' '.join, _bad)))
# The Prelims and quick quiz questions follow the pattern of the UPSC paper of 2026: no "how many statements", hardly any one-line recall
_f = lambda z: any(z.get(k) for k in ('statements', 'premises', 'passage', 'table', 'lists')) or bool(re.search(r"best describes|[Ii]dentify|following (statements|pairs|conclusions)", z['q']))
for _p in glob.glob(B + 'days/*.json'):
    _x = json.load(open(_p, encoding='utf-8')); _z = _x.get('quiz') or []; _a = _z + (_x.get('prelims') or [])
    if any('How many of the statements' in q.get('ask', '') for q in _a): raise SystemExit(_p + ': the 2026 paper does not ask how many statements are correct')
    if sum(map(_f, _z)) < .75 * len(_z): raise SystemExit(_p + ': quick quiz is not in the pattern of the 2026 paper')
R = []  # type, title, group, link, jump, gist, text
add = lambda t, title, sub, link, jump, gist, text: R.append([t, title, sub, link, jump, cut(gist), text])
for e in J('static/index.json'):
    n = J(f"static/{e['id']}.json"); lab = (e.get('opt') or '').upper().replace('SOCIOLOGY', 'Sociology').replace('PUBLIC-ADMINISTRATION', 'Public Administration') or e['gs']; lk = 's-' + e['id']; sub = f"{lab} note: {n['title']}"
    add('t', n['title'], f"{lab}, {n['subject']}", lk, '', n['intro'], flat([n['summary'], n['intro'], n.get('traps', []), [c['h'] for c in n.get('concepts', [])]]))
    for i, c in enumerate(n.get('concepts', [])): add('c', c['h'], sub, lk, f'cx{i}', c['paras'][0], c['q'] + ' ' + flat(c['paras']))
    for c in n.get('sections', []):
        if c['h'].startswith('What scholars'): add('p', 'What scholars, diplomats and columnists say', sub, lk, '', '; '.join(' | '.join(r) for r in c['table']['rows'][:3]), flat(c))
        elif not n.get('concepts') or c.get('points') or c.get('table'): add('p', c['h'], sub, lk, '', flat(c.get('paras') or [p['b'] + ': ' + p['t'] for p in c.get('points', [])][:3] or [' | '.join(r) for r in c['table']['rows'][:3]]), flat(c))
    for q in n.get('qa', []): add('a', q['q'], sub, lk, 'qa', q.get('intro') or (q.get('paras') or [''])[0], flat(q))
days = sorted((os.path.basename(f)[:-5] for f in glob.glob(B + 'days/*.json')), reverse=True); seen = set()
for d in days:
    x = J(f'days/{d}.json')
    for i in x['issues']: add('i', i['title'], f"News analysis, {i['subject']}, {d}", 'i-' + i['id'], '', i['summary'], flat([i['facts'], i['thesis'], i['antithesis'], i['synthesis'], i.get('analysis', []), i['q']]))
    for m in x.get('mains', []): add('m', m['q'], f"Mains question, {m['paper']}, {m['marks']} marks", 'm-' + m['id'], '', m.get('intro') or flat(m.get('approach', '')), flat([m['topic'], m.get('parts', []), m.get('close', '')]))
    for v in (x.get('live') or {}).values(): add('l', v['title'], f"{'Case law' if v['kind'] == 'case' else 'Committee'} of the day, {v['meta']}", 'l-' + v['id'], '', v['why'], flat([v['background'], v['points'], v['value'], v['limit'], v['line']]))
    for q in x.get('prelims', []): add('q', q['q'], f"Prelims question, {q['subject']}", 'prelims', q['id'], ' '.join(map(str, q.get('statements') or q['options']))[:280], flat([q.get('statements', []), q['options'], q['why']]))
for f in sorted(glob.glob(B + 'months/*.json'), reverse=True):
    x = J('months/' + os.path.basename(f)); m = x['month']
    for n in x['news']: add('n', n['title'], f"Monthly news, {n['subject']}, {m}", 'month-' + m, n['title'], n['text'], flat([n['text'], n.get('background', ''), n.get('pre', []), n.get('analysis', []), n.get('cases', {})]))
for c in J('live.json')['committees']: add('l', c['name'], "Committee at work" + (f", chair: {c['chair']}" if c['chair'] else ''), 'live', c['id'], c['now'], flat([c['task'], c['now']]))
for b in J('bank.json'): add('b', b['title'], f"Value addition, {b['type']}, {b['meta']}", 'b-' + b['id'], '', b['gist'] + ' ' + b['line'], flat([b['gist'], b['use'], b['line']]))
for n in J('numbers.json'): add('f', n['label'], n['asof'], 'n-' + n['id'], '', n['value'] + n['unit'], flat([n['what'], n['reading']]))
for g in J('figures.json')['groups']:
    for x in g['items']: add('f', x['l'], x['d'], 'numbers', x['l'], x['v'], x['n'] + ' ' + g['name'])
for g in J('syllabus.json') if isinstance(J('syllabus.json'), list) else []: add('y', g['name'], f"Value additions for a syllabus topic, {g['gs']}", 'bank', g['id'], 'All judgments, committees, studies and laws saved for this topic.', g['name'])
df = collections.Counter(); C = []
for r in R:
    c = collections.Counter(toks(r[6])); C.append(c); df.update(set(c) | set(toks(r[1] + ' ' + r[2])))
N = len(R)
out = []
for r, c in zip(R, C):
    k = sorted(c, key=lambda w: -(1 + math.log(c[w])) * math.log(1 + N / df[w]))[:90]
    out.append(r[:6] + [' '.join(k)])
json.dump(dict(built=days[0], recs=out), open(B + 'search.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(N, 'entries', os.path.getsize(B + 'search.json') // 1024, 'KB')
# What "Check my copy" knows is built from the same content
import runpy
runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_facts.py'), run_name='__main__')
