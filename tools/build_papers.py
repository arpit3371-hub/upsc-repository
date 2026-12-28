"""Which words belong to which paper: counted on the official syllabus of every optional, on the notes of Mimansa and on tools/papers.txt.
Writes content/papers.json for the copy checker, which finds the paper of a copy by its words."""
import json,re,glob,math,collections,os
C=os.path.join(os.path.dirname(__file__),'..','content/');J=lambda f:json.load(open(C+f))
STOP=set('the and for with from that this these those are was were has have had not but its their they them his her which who whom what when where why how into upon also than then there such each other others more most many some any all both between under over about after before during while can may must should would could will shall being been discuss explain examine critically comment describe analyse evaluate evaluation elucidate suitable example examples illustrate role significance importance context view light question answer marks words write note state give reasons brief detail main various different general basic introduction nature scope meaning features types concept concepts theory theories approach approaches paper section part following them however support made even way take makes'.split())
def stem(w):
    w=re.sub(r'(ations|ation|isms|ism|ists|ist|ities|ity|ments|ment|ness|ings|ing|ies|ied|ers|er|ed|es|s|al|ic|ical|ly|y|e)$','',w) if len(w)>5 else re.sub(r's$','',w)
    return w[:9]
tok=lambda t:[stem(w) for w in re.findall(r'[a-z]{3,}',t.lower().replace('’s','').replace("'s",'')) if w not in STOP]
def flat(x):
    if isinstance(x,str):return [x]
    if isinstance(x,dict):return [y for k,v in x.items() if k not in('id','u','src','sources','link','date','updated','img') for y in flat(v)]
    return [y for v in x for y in flat(v)] if isinstance(x,list) else []
D=collections.defaultdict(collections.Counter);OPT=json.load(open(C+'syllabus/optionals.json'))
for f in glob.glob(C+'syllabus/*.json'):
    k=os.path.basename(f)[:-5]
    if k in('gs','optionals') or k.endswith('-literature') and k!='english-literature':continue
    for t in flat(json.load(open(f)).get('papers',[])):D[k].update(tok(t))
for l in open(os.path.join(os.path.dirname(__file__),'papers.txt')):
    if '|' in l:
        k,t=l.strip().split('|',1);D[k].update({w:n*2 for w,n in collections.Counter(tok(t)).items()})
TECH={w for c in D.values() for w in c} # words of a syllabus or of the lists: only these count in the text of an answer
G={'GS1':'gs1','GS2':'gs2','GS3':'gs3','GS4':'eth'};N=collections.defaultdict(collections.Counter);DF=collections.Counter()
for x in J('static/index.json'):
    k=x.get('opt') or G.get(x.get('gs') if isinstance(x.get('gs'),str) else (x.get('gs') or [''])[0])
    if k:
        t=tok(' '.join(flat(J('static/'+x['id']+'.json'))));N[k].update(t);DF.update(set(t))
for d in glob.glob(C+'days/*.json'):
    for m in json.load(open(d)).get('mains',[]):
        k=G.get(m.get('paper'))
        if k:N[k].update(tok(m['q']))
for k,c in N.items(): # long notes are brought to the size of a syllabus
    s=sum(c.values());
    for w,n in c.items():
        if n>1:D[k][w]+=n*2500/s
B=collections.Counter()
for k,c in D.items():
    s=sum(c.values())
    for w,n in c.items():B[w]+=n/s/len(D)
A=300;keys=sorted(D);T={}
for w,b in B.items():
    if len(w)<3:continue
    v=[math.log((D[k][w]+A*b)/(sum(D[k].values())+A)/b) for k in keys]
    m=max(v)
    if m<.35:continue
    T[w]=[min(60,round(max(-1.5,x)*10)) for x in v]
out={'k':keys,'w':{w:('1' if w in TECH and DF[w]<60 else '0')+''.join(chr(50+x+(x>=42)) for x in v) for w,v in sorted(T.items())}}
json.dump(out,open(C+'papers.json','w'),separators=(',',':'));print(len(keys),len(T),os.path.getsize(C+'papers.json')//1000,'KB')
def find(q):
    s=[0]*len(keys)
    for w in set(tok(q)):
        if w in T:s=[a+b for a,b in zip(s,T[w])]
    return sorted(zip(s,keys),reverse=True)
if __name__=='__main__' and os.environ.get('TEST'):
    ok=n=o=m=0
    for l in open(os.environ['TEST']):
        k,*Q=l.strip().split('|');r=find(' '.join(Q));n+=1;ok+=r[0][1]==k
        if r[0][1]!=k:print('COPY',k,r[:3])
        for q in Q:
            z=find(q);m+=1;o+=z[0][1]==k
            if z[0][1]!=k:print('  ',k,z[:2],[x for x in z if x[1]==k],q[:60])
    print(ok,n,o,m)
