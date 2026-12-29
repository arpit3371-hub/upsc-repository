#!/usr/bin/env python3
"""Makes the Hindi copy of the site.

  python3 tools/hindi.py translate [seconds]   translate sentences that have no Hindi yet
  python3 tools/hindi.py build                 write content/hi/ from the memory

English sentence -> Hindi sentence pairs are kept in tools/hi/*.jsonl (the memory). A sentence is
translated once. tools/hi/fix.txt holds wording set by hand; it always wins over the machine.
The model is AI4Bharat's IndicTrans2 (MIT licence). See setup() for the files it needs.
"""
import json, glob, os, re, sys, time, hashlib, collections
HERE = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(HERE, '..', 'content') + '/'; M = os.path.join(HERE, 'hi') + '/'
SKIP = {'tech','id','u','updated','gs','value','unit','o','p','report','telegram','email','ref','days','type','topics','opt','checked','src','bank','issue','paper','answer','kind','author','licence','licenceUrl','page','date','months','month','link','k','marks','words','url','v_'}
ID = re.compile(r'^[a-z0-9]+(?:-[a-z0-9]+)*$')
def keep(d, k):
    "True when the text under key k of the object d stays in English"
    if k == 'answer' and isinstance(d[k], (dict, list)): return False   # a model answer, not the number of an option
    if k == 'p' and 'o' not in d: return False                          # a period in a chart
    if k == 'value' and isinstance(d[k], str) and len(d[k].split()) > 6: return False   # how to use a case; a figure stays
    if k in SKIP: return True
    if k == 't' and 'u' in d: return True                 # names of sources
    if k == 'l' and 'o' in d: return True                 # language of a quotation
    if k == 'name' and 'role' in d: return False
    return False
def strings(o, out):
    if isinstance(o, dict):
        for k, v in o.items():
            if not keep(o, k): strings(v, out)
    elif isinstance(o, list):
        for v in o: strings(v, out)
    elif isinstance(o, str) and re.search(r'[A-Za-z]{2}', o) and not (ID.match(o) and (len(o) < 4 or '-' in o or any(c.isdigit() for c in o))): out.append(o)
def files():
    G = lambda p: sorted(glob.glob(B + p), reverse=True)
    st = [f for f in G('static/*.json') if not f.endswith('index.json')]
    opt = [f for f in st if os.path.basename(f).startswith(('psir-', 'soc-', 'pa-'))]
    top = [f for f in G('*.json') if os.path.basename(f) not in ('search.json', 'help.json', 'repository.json', 'papers.json')]
    return top + [B + 'static/index.json'] + G('syllabus/*.json') + G('days/*.json') + G('months/*.json') + [f for f in st if f not in opt] + sorted(opt)
ABB = r'(?:\b(?:Dr|Mr|Mrs|Ms|St|No|Nos|Art|Arts|Sec|vs|v|cf|etc|viz|Prof|Smt|Shri|Lt|Gen|Col|Govt|Ltd|Co|Rs|p|pp|ed|vol|approx|Jr|Sr|Mt|Fr|B\.C|A\.D|i\.e|e\.g)|\b[A-Z](?:\.[A-Z])*)\.$'
def sents(p):
    out = []; cur = ''
    for part in re.split(r'(?<=[.?!])(["”’)]?)\s+(?=["“‘(\[₹]?[A-Z0-9])', p):
        if not part: continue
        if part in '"”’)': cur += part; continue
        if cur and not re.search(ABB, cur): out.append(cur); cur = part
        else: cur = (cur + ' ' + part) if cur else part
    if cur: out.append(cur)
    return out
def pieces(s):
    "splits a field: lines, run-in heading in bold, sentences. Gives (text, joiner, kind)"
    r = []
    for i, line in enumerate(s.split('\n')):
        if i: r.append((None, '\n', ''))
        m = re.match(r'^\*\*([^*]{2,90}[.?:!])\*\*\s+(?=\S)', line)
        if m: r.append((m.group(1), ' ', 'head')); line = line[m.end():]
        for x in sents(line): r.append((x, ' ', ''))
    return r
def clean(s): return re.sub(r'\s+', ' ', s.replace('**', '')).strip()
key = lambda s: hashlib.sha1(s.encode()).hexdigest()[:14]
def bolds(s): return [clean(b) for b in re.findall(r'\*\*(.+?)\*\*', s) if re.search('[A-Za-z]{2}', b)]
def memory():
    T = {}
    for f in sorted(glob.glob(M + '*.jsonl')):
        for l in open(f, encoding='utf-8'):
            try: k, v = json.loads(l); T[k] = v
            except ValueError: pass
    return T
def need(f):
    S = []; strings(json.load(open(f, encoding='utf-8')), S)
    for s in dict.fromkeys(S):
        for t, _, _ in pieces(s):
            if t and re.search('[A-Za-z]{2}', t):
                yield clean(t); yield from bolds(t)
def split_long(s, n=60):
    w = s.split()
    if len(w) <= n: return [s]
    for pat in (r'(?<=;)\s+', r'(?<=:)\s+', r'(?<=,)\s+(?=and |but |while |which |so )', r'(?<=,)\s+'):
        c = re.split(pat, s)
        if len(c) > 1:
            out = []
            for x in c:
                if out and len((out[-1] + ' ' + x).split()) <= n: out[-1] += ' ' + x
                else: out.append(x)
            if max(len(x.split()) for x in out) <= n * 1.6: return out
    return [' '.join(w[i:i + n]) for i in range(0, len(w), n)]
VIS = ('अतः','प्रायः','क्रमशः','मूलतः','स्वतः','पूर्णतः','अंशतः','मुख्यतः','सामान्यतः','विशेषतः','संभवतः','पुनः','अन्ततः','अंततः','फलतः','वस्तुतः','छः','शनैः','अक्षरशः','शब्दशः','संभवत:','नमः','दुःख','निःशुल्क','अन्तः','प्रातः','शतशः','बहुधा','यतः','कोटिशः','प्रथमतः','तत्वतः','तत्त्वतः','स्पष्टतः','अधिकांशतः','आंशिकतः','निश्चयतः','साधारणतः','सिद्धांततः','व्यक्तितः','प्रत्यक्षतः','परिणामतः')
def tidy(src, h):
    h = h.replace(' ।', '।').replace('( ', '(').replace(' )', ')')
    def c(m): return m.group(0) if m.group(1) + 'ः' in VIS else m.group(1) + ':'
    h = re.sub(r'([\u0900-\u097F]+)ः(?=\s|$|["”])', c, h)
    if src.endswith(':') and h.endswith('।'): h = h[:-1] + ':'
    if not re.search(r'[.?!:]["”)]?$', src): h = re.sub(r'।$', '', h)
    return re.sub(r'\s+', ' ', h).strip()
class Model:
    def __init__(s, d, beam):
        import ctranslate2, sentencepiece as spm
        sys.path.insert(0, os.environ.get('HI_PKG', '')); from bhashantar import textprep
        from bhashantar.engine import _clean_up_spaces, _SPECIAL
        s.tp, s.cl, s.sx, s.beam = textprep, _clean_up_spaces, _SPECIAL, beam
        s.sp = spm.SentencePieceProcessor(model_file=d + '/model.SRC'); s.m = ctranslate2.Translator(d, device='cpu', compute_type='int8', inter_threads=os.cpu_count(), intra_threads=1)
    def __call__(s, L):
        flat = [(i, x) for i, t in enumerate(L) for x in split_long(t)]
        P = [s.tp.prepare(x, 'hin_Deva') for _, x in flat]; X = []
        for p in P:
            a, b, c = (p.model_text + ' ').split(' ', 2); X.append([a, b] + s.sp.encode(c, out_type=str)[:250])
        R = s.m.translate_batch(X, beam_size=s.beam, max_batch_size=1536, batch_type='tokens', max_decoding_length=256)
        out = [''] * len(L)
        for (i, x), p, r in zip(flat, P, R):
            h = s.tp.finish(s.cl(''.join(t for t in r.hypotheses[0] if t not in s.sx).replace('▁', ' ').strip()), 'hin_Deva', p.placeholders)
            out[i] = (out[i] + ' ' + h).strip()
        return [tidy(a, b) for a, b in zip(L, out)]
def translate(limit):
    os.makedirs(M, exist_ok=True); T = memory(); todo = []; seen = set(T); FX = fixes()
    for f in files():
        for t in need(f):
            k = key(t)
            if k not in seen and t not in FX: seen.add(k); todo.append(t)
    W = sum(len(t.split()) for t in todo); print(len(todo), 'sentences to do,', W, 'words', flush=True)
    if not todo: return
    m = Model(os.environ['HI_MODEL'], int(os.environ.get('HI_BEAM', '2'))); a = time.time(); done = 0; n = 640
    name = M + time.strftime('%Y-%m-%d') + '.jsonl'
    for i in range(0, len(todo), n):
        c = sorted(todo[i:i + n], key=len); r = m(c)
        with open(name, 'a', encoding='utf-8') as o:
            for t, h in zip(c, r): o.write(json.dumps([key(t), h], ensure_ascii=False) + '\n')
        done += sum(len(t.split()) for t in c); e = time.time() - a
        print(f'{i + len(c)}/{len(todo)} {done * 100 // W}% {done / e:.0f} w/s left {(W - done) / max(done / e, 1) / 60:.0f} min', flush=True)
        if limit and e > limit: break
def fixes():
    p = M + 'fix.txt'; r = {}
    if os.path.exists(p):
        for l in open(p, encoding='utf-8'):
            if ' ¦ ' in l and l[0] != '#': a, b = l.rstrip('\n').split(' ¦ '); r[a] = b
    return r

# ---- checks. A sentence that fails keeps its English until a better Hindi is found
DG = str.maketrans('०१२३४५६७८९', '0123456789')
def _n(x): x = x.replace(',', '').rstrip('.'); return x.rstrip('0').rstrip('.') if '.' in x else x
def nums(t): return collections.Counter(_n(x) for x in re.findall(r'\d[\d,]*(?:\.\d+)?', t.translate(DG)))
def indian(en):
    "1.2 million -> 12 lakh, 761 million -> 76.1 crore, as Hindi readers count"
    def f(m):
        v = float(m.group(1).replace(',', '')) * (1e6 if m.group(2)[0] in 'mM' else 1e9); u, n = ('lakh crore', 1e12) if v >= 1e12 else ('crore', 1e7) if v >= 1e7 else ('lakh', 1e5)
        return f'{v / n:.6f}'.rstrip('0').rstrip('.') + ' ' + u
    return re.sub(r'(\d[\d,]*(?:\.\d+)?) (million|billion)\b', f, en)
_N = r'(\d[\d,]*(?:\.\d+)?)[ -]*'
UE = [('lakh crore', 1e12), ('thousand crore', 1e10), ('crore', 1e7), ('lakh', 1e5), ('trillion', 1e12), ('billion', 1e9), ('million', 1e6), ('thousand', 1e3)]
UH = [('लाख करोड़', 1e12), ('हज़?ार करोड़', 1e10), ('करोड़', 1e7), ('लाख', 1e5), ('ट्रिलियन|खरब', 1e12), ('अरब|बिलियन', 1e9), ('मिलियन', 1e6), ('हज़?ार', 1e3)]
def amounts(t, U):
    out = []; R = re.compile(_N + '(' + '|'.join(u for u, _ in U) + ')')
    for n, u in R.findall(t.translate(DG)):
        v = next(v for k, v in U if re.fullmatch(k, u)); out.append(float(n.replace(',', '')) * (1e11 if u == 'खरब' else v))
    return out
def units(en, h):
    "every amount in the English (55.5 million) must stand in the Hindi at the same size (5.55 करोड़)"
    a, b = amounts(en, UE), amounts(h, UH) + [float(x.replace(',', '')) for x in re.findall(r'\d[\d,]*(?:\.\d+)?', h)]
    near = lambda x, y: abs(x - y) <= .006 * x
    return all(any(near(x, y) for y in b) for x in a) and (not a or all(any(near(y, x) for x in a + [float(z.replace(',', '')) for z in re.findall(r'\d[\d,]*(?:\.\d+)?', en)]) for y in amounts(h, UH)))
QTY = re.compile(r'(\d[\d,]*(?:\.\d+)?)\s*(?:करोड़|लाख|हजार|हज़ार|अरब|प्रतिशत|फीसदी|%)')
QTE = re.compile(r'(\d[\d,]*(?:\.\d+)?)[ -]*(?:crore|lakh|per cent|percent|%)')
NEG = re.compile(r"\b(not|no|never|cannot|neither|nor|without|nobody|nothing|none|unless|except)\b|n['’]t\b", re.I)
NEGH = re.compile(r'नहीं|\bन\b|(?:^|\s)न(?:\s|$)|मत\b|बिना|बगैर|बग़ैर|नही|सिवाय|अतिरिक्त|छोड़कर|अलावा|जब तक|रहित|विहीन|के बजाय|बिनु|शून्य|कोई भी|अभाव|नाहीं|ना |गैर|ग़ैर|अ\w+|के सिवा|रोक|असमर्थ|मुक्त|निषेध|कभी|इनकार|कम |विफल|वंचित|निर्')
_w = lambda x: re.compile(r'(?<![\u0900-\u0963\u0966-\u097f])(?:' + x + r')(?![\u0900-\u0963\u0966-\u097f])')
# the model can slip into Maithili, Bhojpuri, Marathi, Nepali, Sanskrit and others that share the script
OTHER = _w('अछि|छथि|छल|छलाह|छलनि|छैक|कयल|कएल|सकैत|होइत|एहि|ओहि|एकर|ओकर|जाहि|केर|लेल|गेल|भेल|अपन|आओर|करैत|रहल|दऽ|बाटे|बाड़न|खातिर|आहे|आहेत|आणि|होते|झाला|झाली|झाले|नाही|च्या|साठी|मध्ये|किंवा|हे|या|छन्|गर्न|गर्ने|गरेको|हरू|हुन्छ|भएको|छन|रूपमा|अस्ति|भवति|सन्ति|इति|एवम्|तथैव|आसीत्|मे|कें|सँ|सं|ओ|तँ|नञि|जे|ई|हुनकर|हुनका'.replace('|हे|', '|').replace('|या|', '|').replace('|होते|', '|').replace('|इति|', '|').replace('|सं|', '|').replace('|ओ|', '|').replace('|जे|', '|').replace('|ई|', '|').replace('|एवम्|', '|').replace('|खातिर|', '|').replace('|छन|', '|'))
HFW = _w('है|हैं|था|थी|थे|का|की|के|में|को|से|ने|और|पर|हो|होगा|होगी|होंगे|या|कि|इस|एवं|तथा')
def bad(en, h):
    if not h: return 'empty'
    if not re.search('[\u0900-\u097f]', h): return '' if len(en.split()) < 5 else 'latin'
    b = nums(h); W = {'2.5': 'ढाई', '1.5': 'डेढ़', '0.5': 'आध'}
    miss = lambda a: any(b[k] < 1 and not (k in W and W[k] in h) for k in a if len(k) > 1 or '.' in k)
    a = nums(en)
    if miss(a):
        en = indian(en); a = nums(en)
        if miss(a): return 'number'
    if not re.search(r'million|billion|trillion|thousand', en):
        if any(not b[_n(x)] for x in QTE.findall(en)): return 'number'
        if not re.search(r'\b(one|two|three|four|five|six|seven|eight|nine|ten|hundred|half|third|quarter|fifth|tenth)\b', en, re.I) and any(not a[_n(x)] for x in QTY.findall(h)): return 'extra number'
    if any(b[k] and not a[k] and len(k) > 2 for k in b): return 'extra number'
    if not units(en, h): return 'unit'
    if NEG.search(en) and not NEGH.search(h): return 'negation'
    if OTHER.search(re.sub('गेल|केर', '', h) if re.search('Gail|Kerr|Gayle', en) else h): return 'other language'
    w = h.split(); n = len(en.split())
    if n > 13 and len(re.findall('[,;:]', en)) < 3 and not HFW.search(h): return 'other language'
    if n > 5 and (len(w) > 2.6 * n + 6 or len(w) < (.3 if n < 12 else .45) * n): return 'length'
    if re.search(r'(\S+(?:\s+\S+){0,4})(?:\s+\1){3,}', h): return 'loop'
    if '<' in h or 'ID' in h and 'ID' not in en: return 'tag'
    return ''
def mend(en, h):
    "puts back commas, points and spaces inside numbers, guided by the English"
    h = h.translate(DG)
    m = re.match(r'\d+\.\d+(?:\.\d+)* (?=[A-Z])', en)      # numbered headings of the syllabus
    if m: h = m.group(0) + re.sub(r'^\d+\.?\s?\d*\.?\d*\s+(?=[^\d])', '', h)
    for big, small in (('करोड़', 'लाख'), ('लाख', 'हज़?ार')):      # 5 लाख 51 हजार -> 5.51 लाख
        h = re.sub(r'(?<![\d.,])(\d+) ' + big + r' (\d{1,2}) ' + small + r'(?![\u0900-\u097f])', lambda m: f'{m.group(1)}.{int(m.group(2)):02d} {big}', h)
    for n in sorted(set(re.findall(r'\d+(?:[.,]\d+)+', en)), key=len, reverse=True):
        h = re.sub(r'(?<![\d.,])' + r'[.,]\s*'.join(re.split('[.,]', n)) + r'(?![\d])', n, h)
    E = set(re.findall(r'\d+', en))
    def L(m):
        p = re.split(r',\s*', m.group(0)); return ', '.join(p) if m.group(0) not in en and all(x in E for x in p) else m.group(0)
    h = re.sub(r'(?<![\d.])\d+(?:,\s*\d+)+(?![\d.])', L, h)
    for a, b in re.findall(r'(\d+),\D{0,14}?(\d+)', en): h = re.sub(r'(?<![\d,.])' + a + ',' + b + r'(?!\d)', a + ', ' + b, h) if a + ',' + b not in en else h
    return h
LET = dict(zip('ए बी सी डी ई एफ जी एच आई जे के एल एम एन ओ पी क्यू आर एस टी यू वी डब्ल्यू एक्स वाई जेड'.split(), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')); LET.update({'जेड': 'Z', 'ज़ेड': 'Z', 'वाय': 'Y', 'डब्लू': 'W', 'जै': 'J'})
_L = '(?:' + '|'.join(sorted(LET, key=len, reverse=True)) + ')'
SPELT = re.compile(r'(?<![\u0900-\u0963\u0966-\u097f])' + _L + r'(?:\. ?|-| )(?:' + _L + r'(?:\. ?|-| ))*' + _L + r'(?![\u0900-\u0963\u0966-\u097f])\.?')
def abbr(en, h):
    "spelt-out letters (यू. पी. आई.) go back to the usual short form (UPI)"
    caps = set(re.findall(r'[A-Z][A-Z&-]*[A-Z]', en))
    def f(m):
        L = ''.join(LET[x] for x in re.findall(_L, m.group(0)))
        for c in caps:
            if c.replace('&', '').replace('-', '') == L: return c + (' ' if m.group(0).endswith(' ') else '')
        return m.group(0)
    return SPELT.sub(f, h)
def label(en, h):
    "(a), (b) and Section A stay as in the official paper"
    m = re.match(r'\(([a-z]{1,4}|[ivx]+)\) ', en)
    if m: h = re.sub(r'^\([^)]{1,5}\) ', m.group(0), h)
    if re.search(r'\([a-f]\)', en):
        for x, y in zip('क ख ग घ ङ च ए बी सी डी'.split(), 'a b c d e f a b c d'.split()): h = h.replace(f'({x})', f'({y})')
    m = re.match(r'(Section|Part|Group|Paper) ([A-Z])\b', en)
    if m: h = re.sub(r'^(\S+) (ए|बी|सी|डी|क|ख|ग|घ)(?=[\s:.]|$)', r'\1 ' + m.group(2), h)
    return h
def choose(t, T, FX):
    if t in FX: return FX[t]
    for h in T.get(key(t), []):
        h = mend(t, h)
        if not bad(t, h): return gloss(t, label(t, abbr(t, h)))
    return None
GL = None
def gloss(en, h):
    "terms.txt: English word ¦ wrong Hindi ¦ right Hindi"
    global GL
    if GL is None:
        GL = []
        if os.path.exists(M + 'terms.txt'):
            for l in open(M + 'terms.txt', encoding='utf-8'):
                if l.count(' ¦ ') == 2 and l[0] != '#': a, b, c = l.rstrip('\n').split(' ¦ '); GL.append((re.compile(a, re.I), re.compile(b), c))
    for a, b, c in GL:
        if a.search(en): h = b.sub(c, h)
    return h
def allmem():
    T = {}
    for f in sorted(glob.glob(M + '*.jsonl')):
        for l in open(f, encoding='utf-8'):
            try: k, v = json.loads(l)
            except ValueError: continue
            if v not in T.setdefault(k, []): T[k].append(v)
    return T
MISS = collections.Counter()
def whole(t, h):
    "a piece of several sentences: those that are bold from first to last word in English are bold in Hindi as well"
    e = [x for x in re.split(r'(?<=[.?!])(?:\*\*)?\s+(?=(?:\*\*)?["“]?[A-Z])', t) if x]; v = [x for x in re.split(r'(?<=[।?!])\s+', h) if x]
    if len(e) < 2 or len(e) != len(v) or '**' in h: return h
    on = False; out = []
    for m, y in zip(re.finditer(r'(?:(?!(?<=[.?!])(?:\*\*)?\s+(?:\*\*)?["“]?[A-Z]).)+(?:\*\*)?\s*', t, re.S), v):
        x = m.group(0).strip(); inner = x[2:] if x.startswith('**') and not on else x
        full = (on or x.startswith('**')) and '**' not in re.sub(r'\*\*$', '', inner)
        if x.count('**') % 2: on = not on
        out.append('**' + y + '**' if full else y)
    return ' '.join(out) if len(out) == len(v) else h
def hin(s, T, FX):
    "the Hindi of one field, with its bold words"
    if s.strip() in ('Sl. No.', 'S. No.'): return 'क्रम सं.'
    out = ''; op = False
    for t, j, kind in pieces(s):
        if t is None: out = out.rstrip(' ') + '\n'; op = False; continue
        if kind != 'head':                          # bold over several sentences: each sentence gets its own marks
            if op: t = '**' + t
            op = t.count('**') % 2 == 1
            if op: t += '**'
        c = clean(t); h = choose(c, T, FX) if re.search('[A-Za-z]{2}', c) else c
        if h is None: MISS['kept'] += 1; out += t + j; continue
        MISS['done'] += 1
        if kind == 'head': h = '**' + h + '**'
        elif t.startswith('**') and t.endswith('**') and t.count('**') == 2: h = '**' + h + '**'
        else:
            h = whole(t, h)
            for b in bolds(t):
                if h.count('**') and b[-1] in '.?!' and len(b.split()) > 5: continue
                x = choose(b, T, FX)
                if not x: continue
                x = x.rstrip('।.,:; '); i = h.find(x)
                if i < 0 and len(x.split()) > 1:      # the ending of the last word may differ
                    y = ' '.join(x.split()[:-1]); i = h.find(y); 
                    if i >= 0:
                        e = h.find(' ', i + len(y) + 1); x = h[i:e if e > 0 else len(h)].rstrip('।.,:;)')
                while i >= 0 and i + len(x) < len(h) and re.match('[\u0900-\u0903\u093a-\u094f\u0962\u0963]', h[i + len(x)]): x = h[i:i + len(x) + 1]
                if i >= 0 and h[:i].count('**') % 2 == 0 and '**' not in x: h = h[:i] + '**' + x + '**' + h[i + len(x):]
        out += h + j
    return out.rstrip(' ')
def conv(o, T, FX, top=''):
    if not isinstance(o, dict): return lists(o, T, FX)
    r = {}
    for k, v in o.items():
        if isinstance(v, str):
            one = []; 
            if not keep(o, k): strings(v, one)
            r[k] = hin(v, T, FX) if one else v
        elif isinstance(v, list):
            r[k] = v if keep(o, k) else [((hin(x, T, FX) if (lambda z: (strings(x, z), z)[1])([]) else x) if isinstance(x, str) else conv(x, T, FX)) for x in v]
        elif isinstance(v, dict): r[k] = v if keep(o, k) else conv(v, T, FX)
        else: r[k] = v
    if 'title' in o and isinstance(o['title'], str):
        if (o.get('type') == 'case' or o.get('kind') == 'case') and r['title'] != o['title']: r['title'] += ' (' + o['title'] + ')'
        if 'id' in o: r['en'] = o['title']          # so that English words also find it
    return r
def lists(o, T, FX):
    "tables are lists inside lists"
    if isinstance(o, str):
        z = []; strings(o, z); return hin(o, T, FX) if z else o
    if isinstance(o, list): return [lists(v, T, FX) for v in o]
    return conv(o, T, FX) if isinstance(o, dict) else o
def build(only=None):
    T = allmem(); FX = fixes(); H = B + 'hi/'; tot = 0
    QE = json.load(open(M + 'quotes.json', encoding='utf-8')) if os.path.exists(M + 'quotes.json') else {}
    dump = lambda p, d: (os.makedirs(os.path.dirname(p), exist_ok=True), open(p, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':'))))
    for f in files():
        rel = os.path.relpath(f, B); src = json.load(open(f, encoding='utf-8')); d = conv(src, T, FX) if isinstance(src, dict) else lists(src, T, FX)
        if rel == 'quotes.json':
            for a, b in zip(src['items'], d['items']):
                if a['o'] in QE: b['e'] = QE[a['o']]
                if a['t'] == 'Work': b['t'] = 'कर्म'
        dump(H + rel, d)
    ui = dict(t={}, p=[])
    for l in open(M + 'ui.txt', encoding='utf-8'):
        if ' ¦ ' in l and l[0] != '#':
            a, b = l.rstrip('\n').split(' ¦ ')
            if a[0] == '~': ui['p'].append([a[1:], b])
            else: ui['t'][a] = b
    dump(H + 'ui.json', ui)
    hp = json.load(open(M + 'help.json', encoding='utf-8')); hp.update({k: v for k, v in json.load(open(B + 'help.json', encoding='utf-8')).items() if k != 'faq'}); dump(H + 'help.json', hp)
    print(dict(MISS)); search()
HSTOP = None
def htoks(s):
    global HSTOP
    if HSTOP is None: HSTOP = set(re.search(r"HSH=new Set\('([^']+)'", open(os.path.join(HERE, '..', 'help.js'), encoding='utf-8').read()).group(1).split())
    import unicodedata
    s = re.sub('[\u0300-\u036f\u093c]', '', unicodedata.normalize('NFD', s.lower())).replace('\u0901', '\u0902')
    st = lambda w: w if len(w) < 4 else re.sub('(ियों|ियां|ाओं|ाएं|ुओं|ों|ें|ओं|एं|ी|ा|े|ि|ो|ु|ू)$', '', w)
    return [st(w) for w in re.findall('[\u0900-\u0963\u0971-\u097f]+', s) if w not in HSTOP and len(w) > 1]
LAB = [(r'^News analysis, ', 'समाचार विश्लेषण, '), (r'^Mains question, ', 'मुख्य परीक्षा प्रश्न, '), (r'^Prelims question, ', 'प्रारंभिक परीक्षा प्रश्न, '), (r'^Monthly news, ', 'मासिक समाचार, '), (r'^Case law of the day, ', 'आज का निर्णय, '), (r'^Committee of the day, ', 'आज की समिति, '),
       (r'^Value additions for a syllabus topic, ', 'पाठ्यक्रम विषय के लिए मूल्य संवर्धन, '), (r'^Value addition, case, ', 'मूल्य संवर्धन, निर्णय, '), (r'^Value addition, committee, ', 'मूल्य संवर्धन, समिति, '), (r'^Value addition, study, ', 'मूल्य संवर्धन, केस स्टडी, '), (r'^Value addition, foreign, ', 'मूल्य संवर्धन, विदेशी कानून, '), (r'^Value addition, report, ', 'मूल्य संवर्धन, रिपोर्ट, '), (r'^Value addition, law, ', 'मूल्य संवर्धन, कानून, '), (r'^Value addition, thinker, ', 'मूल्य संवर्धन, विचारक, '),
       (r'^(GS\d|PSIR|Sociology|Public Administration) note: ', r'\1 नोट: '), (r' marks$', ' अंक'), (r'\bSociology\b', 'समाजशास्त्र'), (r'\bPublic Administration\b', 'लोक प्रशासन'), (r'^All judgments, committees, studies and laws saved for this topic\.$', 'इस विषय के सभी निर्णय, समितियाँ, केस स्टडी और कानून।'), (r'^What scholars, diplomats and columnists say$', 'विद्वान, राजनयिक और स्तंभकार क्या कहते हैं')]
def search():
    "the helper's index in Hindi: the same entries as content/search.json, findable by Hindi and by English words"
    import runpy
    src = open(os.path.join(HERE, 'build_search.py'), encoding='utf-8').read()
    R = {}
    for name, base in (('en', B), ('hi', B + 'hi/')):
        code = src[:src.index('df = collections.Counter()')].replace("B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'content') + '/'", 'B = ' + repr(base))
        if name == 'hi': code = code[:code.index('# Guard')] + code[code.index('R = []'):]
        code = code.replace("n.title", "n.title").replace("c['h'].startswith('What scholars')", "WS(c, n)")
        g = {'__name__': 'x', '__file__': os.path.join(HERE, 'build_search.py'), 'WS': None}; seq = R.setdefault('ws', [])
        if name == 'en':
            def ws(c, n, seq=seq): v = c['h'].startswith('What scholars'); seq.append(v); return v
        else:
            it = iter(seq)
            def ws(c, n, it=it): return next(it)
        g['WS'] = ws; exec(compile(code, name, 'exec'), g); R[name] = g['R']
    E, H = R['en'], R['hi']; assert len(E) == len(H), (len(E), len(H))
    kw = [r[6] for r in json.load(open(B + 'search.json', encoding='utf-8'))['recs']]; assert len(kw) == len(E), 'run build_search.py first'
    import math
    C = [collections.Counter(htoks(r[6] + ' ' + r[2])) for r in H]; df = collections.Counter()
    for c in C: df.update(set(c))
    out = []
    for e, h, c, k in zip(E, H, C, kw):
        assert e[3] == h[3] and (e[0] in 'nf' or e[4] == h[4]), (e[:5], h[:5])
        for i in (1, 2, 5):
            for a, b in LAB: h[i] = re.sub(a, b, h[i])
        if h[5].endswith('…') is False and len(h[5]) > 260: h[5] = h[5][:260]
        ks = sorted(c, key=lambda w: -(1 + math.log(c[w])) * math.log(1 + len(H) / df[w]))[:70]
        out.append(h[:6] + [k + ' ' + ' '.join(ks), e[1]])
    json.dump(dict(recs=out), open(B + 'hi/search.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print(len(out), 'Hindi search entries', os.path.getsize(B + 'hi/search.json') // 1024, 'KB')
HOLD = '37 43 57 63 73 83 93 47 53 67 87 97'.split()
def mask(en):
    "difficult figures give way to simple ones for the translation, then come back"
    en = indian(en); L = []
    def f(m):
        x = m.group(0)
        if re.fullmatch(r'(1[5-9]|20)\d\d|\d', x): return x
        free = [q for q in HOLD if q not in en and q not in [a for a, _ in L]]
        if not free: return x
        L.append((free[0], x)); return free[0]
    return re.sub(r'(?<![\w.,-])\d+(?:[.,]\d+)*(?![\w-])', f, en), L
def retry():
    "for the Hindi that failed the checks: figures held back, then a wider search, then a second model"
    FX = fixes(); base = os.environ['HI_MODEL']; second = os.environ.get('HI_MODEL2')
    for model, beam, hold in ((base, 5, 1), (base, 5, 0), (second, 5, 1), (second, 5, 0)):
        if not model: continue
        T = allmem(); todo = []; seen = set(); why = collections.Counter()
        for f in files():
            for t in need(f):
                if t in seen or t in FX: continue
                seen.add(t); hs = T.get(key(t))
                if hs and choose(t, T, FX) is None: todo.append(t); why[bad(t, mend(t, hs[0]))] += 1
        print(os.path.basename(model), 'hold' if hold else 'plain', len(todo), dict(why), flush=True)
        if not todo: return
        m = Model(model, beam); n = 0
        with open(M + 'z-retry.jsonl', 'a', encoding='utf-8') as o:
            for i in range(0, len(todo), 400):
                c = todo[i:i + 400]; K = [mask(t) if hold else (t, []) for t in c]
                for t, (_, L), h in zip(c, K, m([k[0] for k in K])):
                    h = h.translate(DG)
                    for a, b in L: h = re.sub(r'(?<![\d.,])' + a + r'(?![\d])', b, h, count=1)
                    if not bad(t, mend(t, h)): n += 1; o.write(json.dumps([key(t), h], ensure_ascii=False) + '\n')
        print('  now good:', n, flush=True); del m
def report(k=40):
    T = allmem(); FX = fixes(); n = 0
    for f in files():
        for t in need(f):
            hs = T.get(key(t))
            if hs and t not in FX and choose(t, T, FX) is None:
                n += 1
                if n <= k: h = mend(t, hs[-1]); print(bad(t, h), '|', t, '|', h)
    print(n)
if __name__ == '__main__':
    a = sys.argv[1]
    if a == 'translate': translate(int(sys.argv[2]) if len(sys.argv) > 2 else 0)
    elif a == 'retry': retry()
    elif a == 'build': build()
    elif a == 'report': report(int(sys.argv[2]) if len(sys.argv) > 2 else 40)
