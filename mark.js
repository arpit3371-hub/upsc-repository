// The marking engine of "Check my copy". It compares an answer with what stands on Mimansa: model answers, notes,
// judgments, committees, laws, thinkers and key figures. No outside service takes part. Remarks are fixed sentences
// filled with facts of the site, so nothing is invented.
var MK=(()=>{
const STOP=new Set("a an the of in on at to for from by with and or but if is are was were be been being it its this that these those as not no nor so than then there here he she they them his her their we you i our your my me us who whom which what when where why how do does did done has have had can could may might must shall should will would about into over under after before between through during more most much many few some any all each every other another such only own same very also just even both either neither one two three four five first second third new old made make makes became become said while because until still never often always discuss examine critically analyse analyze evaluate comment explain elucidate describe assess question answer marks words india indian का की के को से में पर और या है हैं था थी थे हो होता होती होते हुआ हुई कि यह ये वह वे इस उस इन उन जो भी ही न नहीं ने एक दो तक लिए साथ बाद पहले अपने कर करना करने किया किए गया गई गए जाता जाती रहा रही रहे सकता सकती सकते द्वारा कीजिए चर्चा भारत भारतीय".split(' '));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u093c]/g,'').replace(/\u0901/g,'\u0902').replace(/['’]s\b/g,'').replace(/['’]/g,'');
const stem=w=>{if(/^\d+$/.test(w)||w.length<4)return w;if(w>'\u0900')return w.replace(/(ियों|ियां|ाओं|ाएं|ुओं|ों|ें|ओं|एं|ी|ा|े|ि|ो|ु|ू)$/,'');
  if(w.endsWith('ies')&&w.length>4)w=w.slice(0,-3)+'y';else if(w.endsWith('sses'))w=w.slice(0,-2);else if(w.endsWith('s')&&!/(ss|us|is)$/.test(w))w=w.slice(0,-1);
  if(w.endsWith('ing')&&w.length>6)w=w.slice(0,-3);else if(w.endsWith('ed')&&w.length>5)w=w.slice(0,-2);if(w.endsWith('e')&&w.length>4)w=w.slice(0,-1);return w};
const raw=s=>norm(s).match(/[a-z0-9]+|[\u0900-\u0963\u0966-\u097f]+/g)||[],tk=s=>raw(s).filter(w=>!STOP.has(w)&&(w.length>2||/\d/.test(w))).map(stem);
const words=s=>(String(s).match(/\S*[\p{L}\p{N}]\S*/gu)||[]).length,plain=s=>String(s||'').replace(/\*\*/g,'');
const ed=(a,b,m)=>{if(Math.abs(a.length-b.length)>m)return 9;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];let lo=9;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));lo=Math.min(lo,c[j])}if(lo>m)return 9;p=c}return p[b.length]};
const near=(a,b)=>a==b||a.length>6&&b.length>6&&a[0]==b[0]&&ed(a,b,a.length>9?2:1)<=(a.length>9?2:1);
const proper=t=>(String(t).match(/\b[A-Z][A-Za-z’'-]{3,}/g)||[]).map(x=>x.toLowerCase().replace(/['’]s?$/,'')).filter(x=>x.length>3&&!low.has(x)&&!low.has(x.replace(/s$/,''))&&!COMMON.has(x)).map(stem);
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),uniq=a=>[...new Set(a)];
let low=new Set(),recs=[],F=null,FG=[],df=new Map(),voc=null;
function init(r,f,g){recs=r.map(([t,ti,sub,link,j,gi,k,en])=>({t,ti,sub,link,j,T:new Set(tk(ti+' '+(en||''))),K:new Map(k.split(' ').map((w,i)=>[w,i]))}));df=new Map();for(const x of recs)for(const w of new Set([...x.T,...x.K.keys()]))df.set(w,(df.get(w)||0)+1);
  F=f;FG=(g?.groups||[]).flatMap(q=>q.items.map(i=>({...i,g:q.name,K:tk(i.l+' '+q.name)})));low=new Set(F.words.split(' ').filter(w=>w[0]>='a'));for(const b of F.bank){b.K=new Set(tk(b.t+' '+b.u+' '+b.g));b.n=naming(b)}
  voc=new Map();for(const w of F.words.split(' ')){const l=w.toLowerCase(),k=l[0]+l.length;if(!voc.has(k))voc.set(k,[]);voc.get(k).push(l)}voc.all=new Set(F.words.toLowerCase().split(' '))}
const idf=w=>Math.log(1+(recs.length||1)/(df.get(w)||.4)),sum=a=>a.reduce((x,y)=>x+y,0);
// The word by which a judgment, committee or thinker is recognised in a copy
const COMMON=new Set('state union india association people national civil liberties limited others government republic commissioner board supreme court committee commission report high powered council justice rights democratic reforms steel authority mineral area development welfare forum citizens medical centre workers trust society institute bank'.split(' '));
function naming(b){const t=b.t.replace(/\(.*?\)/g,'').split(/\s+v\.?\s+/)[0],w=(t.match(/[A-Z][A-Za-z’'-]{3,}/g)||[]).map(x=>x.toLowerCase().replace(/['’]s$/,'')).filter(x=>!COMMON.has(x)&&!low.has(x)&&!low.has(x.replace(/s$/,'')));if(b.y=='case'||b.y=='thinker')return w.sort((a,c)=>c.length-a.length).slice(0,1);if(b.y=='committee')return w.slice(0,1);return[]}
// Words read from handwriting are repaired with the words of the site
function mend(t){return t.replace(/[A-Za-z]{5,}/g,w=>{const l=w.toLowerCase();if(!voc||voc.all.has(l)||voc.all.has(l.replace(/s$|ed$|ing$/,'')))return w;let b=null,bd=3;const m=l.length>8?2:1;for(const k of[0,1,-1])for(const v of voc.get(l[0]+(l.length+k))||[]){const d=ed(l,v,m);if(d<=m&&d<bd){bd=d;b=v}}return b?(w[0]<='Z'?b[0].toUpperCase()+b.slice(1):b):w})}

// What Mimansa has on a question: its own model answer, or the chapters nearest to it
const qtok=q=>uniq(tk(q.replace(/^\s*\(?[a-e0-9]+[).]\s*/,'')));
function fit(r,Q,W){let a=0;for(const w of Q){const i=idf(w),k=r.K.get(w);if(r.T.has(w))a+=i*1.8;else if(k!==undefined)a+=i*(.95-.35*k/160)}const T=[...r.T];return a/W+.5*sum(T.filter(w=>Q.includes(w)).map(idf))/(sum(T.map(idf))||1)}
function nearest(q,t,o){
  const Q=qtok(q),W=sum(Q.map(idf))||1,opt=t=='opt',GS={gs1:'GS1',gs2:'GS2',gs3:'GS3',eth:'GS4',case:'GS4'}[t],lab=o=='psir'?/^PSIR|PSIR/:o=='sociology'?/Sociology|समाजशास्त्र/:o=='public-administration'?/Public Administration|लोक प्रशासन/:null;
  if(!Q.length||opt&&!lab)return{A:[],C:[]};
  const inp=r=>opt?lab.test(r.sub):!/PSIR|Sociology|Public Administration|समाजशास्त्र|लोक प्रशासन/.test(r.sub),pen=r=>opt||!GS||r.sub.includes(GS)||r.t=='i'||r.t=='n'?1:.86;
  const A=recs.filter(r=>(r.t=='a'||r.t=='m')&&inp(r)).map(r=>{const T=[...r.T],w=sum(T.map(idf))||1,h=sum(Q.filter(x=>r.T.has(x)).map(idf));return{r,s:h/W*.6+h/w*.4}}).filter(x=>x.s>.62).sort((a,b)=>b.s-a.s).slice(0,2);
  const C=recs.filter(r=>(r.t=='c'||r.t=='t'||!opt&&(r.t=='i'||r.t=='n'))&&inp(r)).map(r=>({r,s:fit(r,Q,W)*pen(r)})).filter(x=>x.s>.8).sort((a,b)=>b.s-a.s).filter((x,i,a)=>x.s>a[0].s*.72).slice(0,4);
  // names in the question: the best chapter for each of them, too
  const NM=uniq(proper(q)).slice(0,4);if(NM.length){const add=[];for(const w of NM){if(C.some(x=>x.r.T.has(w)&&NM.length<2))continue;const b=recs.filter(r=>(r.t=='c'||r.t=='t')&&r.T.has(w)&&inp(r)).map(r=>({r,s:fit(r,Q,W)*pen(r)+.35})).sort((a,b)=>b.s-a.s).slice(0,NM.length>1?2:1);add.push(...b)}
    for(const x of add)if(!C.some(c=>c.r==x.r))C.push(x);C.sort((a,b)=>b.s-a.s);C.length=Math.min(C.length,6)}
  return{A,C}}
const sents=t=>(plain(t).match(/[^.?!।]+(?:\.(?=[a-z0-9])[^.?!।]*)*[.?!।]+["”)]*|[^.?!।]+$/g)||[]).map(s=>s.trim()).reduce((o,s)=>{if(o.length&&(/\b(?:[A-Z]|Dr|Mr|St|No|v|vs|Art|Rs|i\.e|e\.g)\.$/.test(o.at(-1))||words(s)<3))o[o.length-1]+=' '+s;else o.push(s);return o},[]);
const bold=t=>(String(t).match(/\*\*(.+?)\*\*/g)||[]).map(x=>x.replace(/\*/g,'')).filter(x=>x.length<60);
function fromAnswer(c,link,ti){
  const P=[];(c.parts||[]).forEach((p,i)=>p.points.forEach(x=>P.push({b:plain(x.b).replace(/[:.]$/,''),t:plain(x.t),part:i,h:p.h})));
  (c.paras||[]).slice(1,-1).forEach(p=>{const s=sents(p),k=s.map(x=>[x,bold(p).filter(b=>x.includes(b))]).filter(x=>x[1].length);(k.length?k.slice(0,2):[[s[0],[]]]).forEach(([x,b])=>P.push({b:b[0]||x.split(' ').slice(0,6).join(' ')+'…',t:x}))});
  const pr=c.paras||[];return{kind:'answer',link,ti,P,intro:plain(c.intro||pr[0]||''),close:plain(c.close||pr.at(-1)||''),plus:(c.plus||[]).map(x=>({b:plain(x.b),t:plain(x.t)}))}}
function fromNotes(q,L){const Q=new Set(qtok(q)),S=[];
  for(const{paras,link,ti,w}of L)paras.forEach((p,i)=>{for(const x of sents(p)){const n=words(x);if(n<7||n>60)continue;const T=uniq(tk(x)),B=bold(p).filter(b=>x.includes(b));S.push({b:B[0]||'',t:x,link,ti,s:(sum(T.filter(t=>Q.has(t)).map(idf))+(B.length?2.2:0)+(/\d{4}|Article|per cent|%/.test(x)?.8:0))*w,T})}});
  S.sort((a,b)=>b.s-a.s);const P=[],per={},most=Math.max(5,Math.ceil(16/new Set(L.map(l=>l.ti)).size)+1);for(const x of S){if(P.length>=16)break;if((per[x.ti]||0)>=most)continue;if(P.some(y=>{const h=x.T.filter(t=>y.T.includes(t)).length;return h/Math.min(x.T.length,y.T.length)>.6||x.b&&x.b==y.b}))continue;per[x.ti]=(per[x.ti]||0)+1;P.push(x)}
  return{kind:'notes',link:L[0]?.link,ti:L[0]?.ti,more:S.filter(x=>!P.includes(x)).slice(0,140).map(x=>({b:x.b,t:x.t,link:x.link})),P:P.map(({b,t,link,ti})=>({b:/[A-Za-z\u0900-\u097f]{3}/.test(b)?b.replace(/['’]s$/,''):'',t,link,ti})),intro:'',close:'',plus:[]}}

// A model answer is one good way; the chapters around it show what else is correct
const widen=(r,n)=>{if(n)r.more=[...n.P,...n.more];return r};
// Sentences of a copy, each with its page and height
function units(B,hand){const U=[];for(const p of B){let cur=null;const end=()=>{if(cur&&words(cur.t)>1)U.push(cur);cur=null};
    for(const b of p.b){const bul=/^\s*(?:[-•*→>]|\(?[0-9ivx]{1,3}[).]|\(?[a-e]\))\s*\S/.test(b.t);if(!hand||bul)end();
      if(hand){for(const w of b.t.split(/\s+/)){cur??={p:p.p,y:b.y,t:''};cur.t+=(cur.t?' ':'')+w;if(/[.?!।]$/.test(w)&&words(cur.t)>5||words(cur.t)>=30)end()}}
      else for(const s of sents(b.t))U.push({p:p.p,y:b.y,t:s})}end()}return U}
const RX={con:/\b(however|but|although|though|on the other hand|yet|limitations?|critici[sz]\w*|challenges?|drawbacks?|despite|whereas|fails?|failed|weakness\w*|against|opponents?|nevertheless|problems?|gaps?)\b|परंतु|लेकिन|किंतु|हालाँकि|हालांकि|दूसरी ओर|आलोचन|सीमाएँ|सीमाएं|चुनौति|विपरीत/gi,
 jud:/\b(therefore|thus|hence|overall|on balance|in conclusion|to conclude|in sum|on the whole|it can be said|clearly)\b|अतः|इस प्रकार|निष्कर्ष|कुल मिलाकर|इसलिए/gi,
 cau:/\b(because|due to|leads? to|led to|as a result|caused?|causes|owing to|results? in|resulted|consequen\w+|since)\b|क्योंकि|के कारण|परिणाम|की वजह/gi,
 ex:/\b(for example|for instance|such as|e\.g\.|example|like the|illustrat\w+)\b|उदाहरण|जैसे/gi,
 way:/\b(should|must|needs? to|reforms?|recommend\w*|suggest\w*|steps?|way ahead|way forward|strengthen\w*)\b|चाहिए|सुधार|सुझाव|आगे की राह|सिफारिश/gi,
 cmp:/\b(whereas|while|unlike|both|similarly|in contrast|on the other hand|compared|differs?|difference|common)\b|जबकि|दोनों|तुलना|अंतर|समान/gi,
 def:/\b(means?|refers? to|is defined|defined as|denotes|is the|are the|is an?|under article|came into)\b|का अर्थ|कहते हैं|परिभाष|से तात्पर्य/i,
 fill:/\b(very important|vital role|since ancient times|now ?a ?days|in today'?s world|in this modern world|plays an important role|very much|good and|and so on|etc)\b|बहुत महत्वपूर्ण|आजकल|प्राचीन काल से|इत्यादि/i};
const cnt=(t,r)=>(t.match(r)||[]).length;
// What each direction word needs, in signs that can be found in a text
const NEED={'Critically examine':[['con',2],['jud',1]],'Critically analyse':[['con',2],['jud',1]],'To what extent':[['con',1],['jud',1]],'Do you agree?':[['con',1],['jud',1]],'Justify or substantiate':[['ev',2]],'Compare or distinguish':[['cmp',2]],'Evaluate or assess':[['con',1],['jud',1]],Examine:[['cau',1],['con',1]],Analyse:[['cau',1]],'Give reasons':[['cau',2]],'Explain or elucidate':[['ex',1]],Illustrate:[['ex',2]],Trace:[['yr',3]],'Describe or highlight':[['ev',1]],Suggest:[['way',2]],Comment:[['jud',1]],'Direct question':[['jud',1]],Discuss:[['con',1],['jud',1]],'Essay topic':[['con',2],['jud',1]],'Solve or derive':[]};
const LACK={con:'The other side is missing or too thin. Add the limits, the criticism or the opposite view.',jud:'There is no clear judgement. Say in one line what you finally hold.',cau:'Causes and effects are not joined. Show what leads to what.',ex:'Examples are missing. Give at least one for each main point.',way:'Few steps are suggested. Name who should do what.',cmp:'The two sides are not set against each other. Use the same headings for both.',yr:'Dates are missing. A development needs its turning points with years.',ev:'The proofs are thin. Add facts, cases or reports.'};
function evidence(t,U,o,q){
  const Qn=raw(q||''),inq=w=>Qn.some(x=>stem(x)==stem(w)||w.startsWith(x)&&x.length>3&&!low.has(x)); // a name given by the question is no evidence
  const E=[],add=(k,n,ok,u)=>{if(!E.some(e=>e.k==k&&norm(e.n)==norm(n)))E.push({k,n,ok,u})},errs=[];
  U.forEach(u=>{const x=u.t;for(const m of x.matchAll(/\b(Article|Art\.?|Section|Schedule|Amendment)s?\s+(\d+[A-Z]*)|\b(\d+)(?:st|nd|rd|th)\s+(?:Constitutional\s+)?Amendment|(अनुच्छेद|धारा)\s*(\d+)/gi))add('law',m[0].trim(),1,u);
    for(const m of x.matchAll(/\d[\d,.]*\s*(?:%|per ?cent|crore|lakh|million|billion|प्रतिशत|करोड़|लाख)/gi))add('data',m[0],.5,u);
    const L=raw(x);for(const b of F.bank)if(b.n.length&&b.n.every(n=>{const w=norm(n);return L.some(v=>v==w||w.length>8&&near(v,w))})){add(b.y=='case'?'case':b.y,b.t,1,u);
        const i=norm(x).indexOf(L.find(v=>near(v,norm(b.n[0]))))||0,z=norm(x).slice(i,i+90),y=z.match(/\b(1[789]\d\d|20\d\d)\b/);
        if(b.yr&&y&&+y[1]!=b.yr&&!b.m.includes(y[1])&&!b.g.includes(y[1])&&Math.abs(+y[1]-b.yr)<40&&y.index<60)errs.push({u,b,yr:b.yr,got:y[1]});
        const v=x.match(/\b(\d{1,2})\s*[:–-]\s*(\d{1,2})\b(?=\s*(?:majority|verdict|decision|judgment|judgement|ratio|bench)|)/),g=(b.g+' '+b.m).match(/\b(\d{1,2}):(\d{1,2})\b/);if(b.y=='case'&&v&&g&&v[1]+v[2]!=g[1]+g[2]&&/majorit|decided|verdict|judges|by \d/i.test(x))errs.push({u,b,maj:g[0],got:v[0]})}
    for(const[n,y]of Object.entries(F.years)){const k=norm(n);if(norm(x).includes(k)){add('law',n,1,u);const z=norm(x).slice(norm(x).indexOf(k)+k.length).match(/^\W{0,3}(?:of|in)?\W{0,3}(1[789]\d\d|20\d\d)\b/);if(z&&+z[1]!=y)errs.push({u,b:{t:n},yr:y,got:z[1]})}}
    for(const m of x.matchAll(/\b((?:[A-Z][\w'’-]+\s){1,4}(?:Committee|Commission|Report|Act|Index|Survey|Scheme|Mission|Yojana))\b/g))add(/Committee|Commission/.test(m[1])?'committee':/Act/.test(m[1])?'law':'report',m[1],.6,u);
    for(const m of x.matchAll(/\b([A-Z][\w.'’-]+(?:\s[A-Z][\w.'’-]+){0,3})\s+(?:v\.?|vs\.?|versus)\s+[A-Z]/g))if(!E.some(e=>e.k=='case'&&e.u==u))add('case',m[0].slice(0,50),.6,u);
    for(const m of x.matchAll(/\b((?:[A-Z][\w'’-]+\s){1,4})\(?(?:1[89]|20)\d\d\)?/g))if(!/^(In|On|By|The|Since|From|After|Before|Until|January|February|March|April|May|June|July|August|September|October|November|December)\s$/.test(m[1])&&!E.some(e=>e.u==u))add('case',m[1].replace(/^(In|The|By|Since)\s/,'').trim(),.6,u);
    if(o)for(const n of F.names[o]||[]){const w=norm(n).split(/[\s.]+/).filter(v=>v.length>3).at(-1);if(w&&L.some(v=>v==w||w.length>7&&near(v,w))&&!inq(w)&&!E.some(e=>e.k=='name'&&stem(norm(e.n).split(/[\s.]+/).at(-1))==stem(w)))add('name',n,1,u)}});
  return{E,errs}}
const dot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};

const need_=m=>({10:4,15:6,20:8}[m]||Math.round(m*.4));
async function mark({q,m,t,o,solve,B,hand,ref,embed,dirs,parts,shares,lim}){
  // the question copied at the top is not part of the answer
  {const Qt=uniq(tk(q)),b0=B[0]?.b||[];let cutn=0;for(let i=0;i<Math.min(4,b0.length);i++){const L=uniq(b0.slice(0,i+1).flatMap(b=>tk(b.t))),hit=Qt.filter(w=>L.some(v=>near(v,w))).length;if(Qt.length>1&&hit/Qt.length>=.7&&L.filter(v=>Qt.some(w=>near(v,w))).length/L.length>=.6)cutn=i+1}if(cutn&&b0.length>cutn)B=[{...B[0],b:b0.slice(cutn)},...B.slice(1)]}
  const U0=units(B,hand),U=U0.map(u=>({...u,o:u.t,t:hand?mend(u.t):u.t})),txt=U.map(u=>u.t).join(' '),n=words(txt),hi=(txt.match(/[\u0900-\u097f]/g)||[]).length>txt.length*.3,opt=t=='opt',es=t=='essay',sol=solve,big=m>15,Q=qtok(q),W=sum(Q.map(idf))||1;
  U.forEach(u=>u.T=tk(u.t));const all=uniq(U.flatMap(u=>u.T)),has=w=>all.some(v=>v==w||near(v,w));
  const{E:ev,errs}=evidence(txt,U,opt?o:'',q);const P=ref?.P||[],rem=[],R=(u,kind,note,qt)=>{const z=(qt||u?.o||'').split(/\s+/).slice(0,11).join(' ');if(u&&!rem.some(x=>x.u==u&&x.kind==kind))rem.push({u,kind,note,quote:z,page:u.p,y:u.y,ord:U.indexOf(u)})};
  // coverage of the key ideas: same words, or the same meaning
  const X_=ref?.more||[];let vec=null;if(embed&&!hi&&P.length&&U.length)try{const v=await embed([...U.map(u=>u.t),...P.map(p=>p.b.replace(/…$/,'')+': '+p.t),...X_.map(p=>p.t)]);vec={u:v.slice(0,U.length),p:v.slice(U.length,U.length+P.length),x:v.slice(U.length+P.length)}}catch{vec=null}
  const C=P.map((p,i)=>{const K=uniq(tk(p.t)),LB=uniq(tk(p.b)),w=sum(K.map(idf))||1,lw=sum(LB.map(idf))||1;let best=null,bs=0,bl=0;const nm=proper(p.b),absent=nm.length&&!nm.some(has);
    U.forEach((u,j)=>{const X=[...u.T,...(U[j+1]&&U[j+1].p==u.p?U[j+1].T:[])],h=x=>u.T.includes(x)||X.some(v=>near(v,x)),l=sum(K.filter(h).map(idf))/w,b=LB.length?sum(LB.filter(h).map(idf))/lw:0,s=vec?dot(vec.u[j],vec.p[i]):0,c=cl(Math.max(cl((l-.12)/.38,0,1)*.6+cl(b,0,1)*.5,vec?(s-.42)/.28:0,vec?cl((s-.35)/.3,0,1)*.6+cl((l-.08)/.35,0,1)*.45:0),0,1);if(c>bs){bs=c;best=u;bl=LB.length?sum(LB.filter(x=>u.T.some(v=>near(v,x))).map(idf))/lw:0}});
    return{p,i,c:absent?Math.min(bs,.6):bs,u:best,bl}});
  // other correct ideas: sentences of the copy that agree with something else in the same chapters
  const own=new Set(C.filter(c=>c.c>=.42).map(c=>c.u)),extra=[];X_.forEach((p,i)=>{p.K??=uniq(tk(p.t));p.w??=sum(p.K.map(idf))||1});
  U.forEach((u,j)=>{if(own.has(u)||words(u.t)<6)return;let b=null,bs=0;X_.forEach((p,i)=>{const l=sum(p.K.filter(x=>u.T.some(v=>near(v,x))).map(idf))/p.w,s=vec?dot(vec.u[j],vec.x[i]):0,v=vec?cl((s-.45)/.25,0,1)*.65+cl((l-.12)/.3,0,1)*.5:cl((l-.2)/.3,0,1);if(v>bs){bs=v;b=p}});if(bs>=.55)extra.push({u,p:b,c:bs})});
  const full=C.filter(c=>c.c>=.72),half=C.filter(c=>c.c>=.42&&c.c<.72),need=Math.max(3,Math.min({10:5,15:8,20:10}[m]||Math.round(m*.5),Math.round(P.length*.75)||9)),cov=full.length+half.length*.5+Math.min(extra.length,need_(m))*.6;
  // demand: every part, and the direction word
  const PT=(parts.length?parts:[q]).map((a,i)=>{const T=qtok(a),w=sum(T.map(idf))||1,hit=T.filter(has),r=sum(hit.map(idf))/w,mine=C.filter(c=>c.p.part===i),pc=ref?.kind=='answer'&&mine.length&&parts.length==uniq(P.map(p=>p.part)).length?cl((mine.filter(c=>c.c>=.72).length+.5*mine.filter(c=>c.c>=.42&&c.c<.72).length)/Math.max(2,mine.length*.55),0,1):null,s=vec&&parts.length>1?0:0,v=cl(pc===null?(r-.15)/.6:.35*cl((r-.15)/.6,0,1)+.65*pc,0,1);
    const lack=T.filter(x=>!hit.includes(x)),lw=raw(a).filter(x=>lack.includes(stem(x))).slice(0,4);return{ask:a,v,covered:v>=.62?'full':v>=.3?'partial':'missing',note:v>=.62?'This part is answered.':v>=.3?lw.length?['This part is touched, but not finished. Words of the question that do not appear:',lw.join(', ')]:'This part is touched, but not finished.':'This part has hardly been answered.'}});
  const yrs=uniq(txt.match(/\b(1[5-9]\d\d|20\d\d)\b/g)||[]).length,sig=k=>k=='yr'?yrs:k=='ev'?ev.length:cnt(txt,RX[k]),lacks=uniq(dirs.flatMap(d=>(NEED[d]||[]).filter(([k,c])=>sig(k)<c).map(x=>x[0]))),asked=dirs.flatMap(d=>NEED[d]||[]).length,df1=asked?1-lacks.length/uniq(dirs.flatMap(d=>(NEED[d]||[]).map(x=>x[0]))).length:.7;
  const dm=sum(PT.map(p=>p.v))/PT.length,relevant=cl(sum(Q.filter(has).map(idf))/W,0,1);
  // beginning and end
  const hd=hand?U.slice(0,2):U.filter(u=>u.y===U[0]?.y&&u.p===U[0]?.p),IT=hd.map(u=>u.t).join(' ')||U[0]?.t||'',iw=words(IT);let ld=hand?U.slice(-2):U.filter(u=>u.y===U.at(-1)?.y&&u.p===U.at(-1)?.p),CT=ld.map(u=>u.t).join(' '),cw=words(CT);
  const iq=sum(Q.filter(w=>tk(IT).some(v=>near(v,w))).map(idf))/W,intro=(iq>.3?.4:iq>.12?.2:0)+(iw>=12&&iw<=lim*.22+12?.2:iw>=8?.1:0)+(RX.def.test(IT)||/\d{4}|Article|अनुच्छेद/.test(IT)?.25:0);
  const cq=sum(Q.filter(w=>tk(CT).some(v=>near(v,w))).map(idf))/W,mk=cnt(CT,RX.jud)>0||/^\s*(conclusion|way (ahead|forward)|निष्कर्ष|आगे की राह)/i.test(CT),close=U.length<4?0:(mk?.35:0)+(cq>.2?.25:cq>.08?.1:0)+(cnt(CT,RX.way)?.15:0)+(cw>=14?.1:0);
  // evidence and form
  const strong=sum(ev.map(e=>e.ok)),en=({10:3,15:5,20:6}[m]||m/20)+(opt?1:0),kinds=uniq(ev.map(e=>e.k)).length,val=cl(strong/en,0,1)*.7+cl(kinds/3,0,1)*.15;
  const blocks=B.flatMap(p=>p.b).length,heads=B.flatMap(p=>p.b).filter(b=>words(b.t)<9&&/[:\-–]\s*$|^[A-Z][^.]*$|^\s*\(?[a-e]\)/.test(b.t)).length,lists=B.flatMap(p=>p.b).filter(b=>/^\s*(?:[-•*→>]|\(?\d{1,2}[).]|\(?[ivx]+[).])\s/.test(b.t)).length,ln=n/lim,len=ln<.5?.2:ln<.75?.6:ln<=1.2?1:ln<=1.4?.7:.1,shape=opt||es?(blocks>=(es?8:3)||hand?.9:.4)-(lists>6?.3:0):heads+lists>=3||hand&&blocks>8?.9:blocks>=4?.6:.3,form=len*.5+shape*.4;
  const longS=U.filter(u=>words(u.t)>42),DIM=[['person and mind',/\b(self|mind|individual|person|inner|happiness)\b/i],['society',/\b(society|social|caste|women|family|community)\b/i],['history',/\b(history|ancient|empire|freedom struggle|century|1[0-9]{3})\b/i],['economy',/\b(econom\w+|market|growth|poverty|jobs?|income)\b/i],['polity',/\b(democra\w+|constitution|state|government|rights|law)\b/i],['nature',/\b(environment|nature|climate|forest|river|ecolog\w+)\b/i],['technology',/\b(technolog\w+|science|digital|internet|artificial)\b/i],['ethics and values',/\b(ethic\w*|moral\w*|values?|truth|compassion|duty)\b/i],['world',/\b(world|global|international|nations?|war|peace)\b/i],['culture',/\b(culture|art|literature|poet\w*|music|religio\w+)\b/i]].filter(d=>d[1].test(txt)).map(d=>d[0]);
  // marks
  const nothing=n<25||relevant<.12&&cov<1&&!es&&!sol,cap=v=>cl(v,0,1),st1=v=>.57*Math.pow(cap(v),.92),st2=v=>.64*cap(v),known=P.length>0&&!sol,f={
    demand:st1(es?.35+.35*relevant+.3*df1-.15*(relevant<.2):.62*dm+.38*df1),intro:st2(intro),body:known?st1(.82*cov/need+.18*cl(n/lim,0,1)*(cov?1:.2)):es?st1(DIM.length/7*.6+cl(n/lim,0,1)*.3):0,value:st1(val),form:st2(form),close:st2(close)};
  if(PT.some(p=>p.covered=='missing')&&PT.length>1){f.demand=Math.min(f.demand,.5);f.body=Math.min(f.body,.5)}if(df1<.5)f.demand=Math.min(f.demand,.5);if(!strong)f.value=0;if(ln<.5){for(const k of['body','form'])f[k]*=.75}
  if(nothing)for(const k in f)f[k]*=relevant>.05||cov>0?.45:.1;
  const bare=opt&&!known&&!(F.names[o]||[]).length&&!es,skip=sol?['demand','body','value','close']:known||es?[]:bare?['body','value']:['body'],down=(v,sh)=>sh<=.5?(v>=sh*.32?sh:0):Math.floor(v*2+.42)/2,ids=['demand','intro','body','value','form','close'],pen=Math.min(1.5,errs.length*.5);
  const seg=ids.map((id,i)=>{let g=down(shares[i]*f[id],shares[i]);if(id==(known?'body':'value'))g=Math.max(0,g-pen);if(nothing&&n>=50&&relevant>.05&&id=='demand')g=.5;return{id,got:cl(g,0,shares[i]),skip:skip.includes(id)}}),S=k=>seg.find(s=>s.id==k);
  S('demand').note=sol?'Not marked. A teacher should follow the steps.':dm>=.6&&df1>=.99?'All parts are answered in the way the question asks.':dm<.35?'The question is not really answered yet. Read its parts below.':'The question is answered in part.';
  S('intro').note=intro>=.6?'The beginning leads straight into the subject.':iw>lim*.25&&!hand?'The beginning is too long. Two or three sentences are enough.':iq<.12?'The beginning does not name the subject of the question.':'The beginning is general. Start with a definition, an Article, a date or a fact.';
  S('body').note=skip.includes('body')?sol?'Not marked. The page cannot follow a calculation.':'Not marked. Mimansa has no notes on this question yet, so the content must be judged by a teacher.':es?[`${DIM.length} sides of the subject were found:`,DIM.join(', ')]:[`${full.length} key ideas are complete and ${half.length} are half said. About ${need} are needed for these marks.`,extra.length?`${extra.length} other correct ideas were counted too.`:'',pen?'Marks were taken for the errors shown below.':''];
  S('value').note=sol||bare&&!ev.length?'Not marked.':ev.length?[ev.length==1?'One piece of evidence was found:':`${ev.length} pieces of evidence were found:`,ev.slice(0,6).map(e=>e.n).join(', ')]:'No Article, case, committee, report, scholar or figure was found.';
  S('form').note=len<.7&&ln<.75?`The answer has ${n} words. About ${lim} are expected.`:ln>1.2?`The answer has ${n} words, more than the ${lim} expected.`:opt||es?lists>6?'Too many short points. This paper wants connected paragraphs.':'Length and order are suitable.':heads+lists<3&&!hand?'Use short headings and points, so that the examiner finds each idea.':'Length and order are suitable.';
  S('close').note=sol?'Not marked.':close>=.6?'The end answers the question.':close>=.3?'There is an end, but it does not give your answer to the question.':'No real conclusion was found.';
  // remarks in the order of the copy
  errs.forEach(e=>R(e.u,'error',e.yr?['Check the year. On Mimansa this stands with another year:',`${e.b.t}, ${e.yr}`]:['Check the majority. On Mimansa it stands as:',`${e.b.t}, ${e.maj}`]));
  full.filter(c=>c.u).sort((a,b)=>b.c-a.c).slice(0,big?5:4).forEach(c=>R(c.u,'good',c.bl>.55?['A relevant key idea, clearly said:',c.p.b.replace(/…$/,'')]:'A relevant key idea, clearly said.'));
  extra.sort((a,b)=>b.c-a.c).slice(0,3).forEach(x=>R(x.u,'good','Correct and relevant.'));
  half.filter(c=>c.u).sort((a,b)=>b.c-a.c).slice(0,3).forEach(c=>R(c.u,'add',['This idea is only half said. Complete it:',c.p.t]));
  if(U[0]&&intro<.6&&!sol)R(U[0],'vague',iq<.12?'Name the subject of the question in your first sentence.':'Begin with something exact: a definition, an Article, a date or a figure.');
  U.filter(u=>RX.fill.test(u.t)).slice(0,2).forEach(u=>R(u,'vague','This is a general phrase. Replace it with a fact or an example.'));
  U.filter((u,i)=>i>0&&i<U.length-2&&words(u.t)>9&&!ev.some(e=>e.u==u)&&!C.some(c=>c.u==u&&c.c>=.42)&&!extra.some(x=>x.u==u)).slice(0,3).forEach(u=>R(u,'vague',opt?'A claim without support. Name the scholar, the work or an Indian example.':'A claim without support. Add a case, an Article, a committee or a figure.'));
  if(!hand)longS.slice(0,2).forEach(u=>R(u,'language','This sentence is very long. Cut it into two.'));
  if(U.length>3&&close<.6&&!sol)R(U.at(-1),'add',close<.3?'Close the answer here with two sentences: your judgement, and one step ahead.':'Say here plainly what your answer to the question is.');
  // what could be added, all of it from Mimansa
  const ctx=new Set([...Q,...(ref?tk(ref.ti||''):[])]),cW=sum([...ctx].map(idf))||1,gs={gs1:'GS1',gs2:'GS2',gs3:'GS3',eth:'GS4',case:'GS4'}[t],said=x=>ev.some(e=>e.n==x);
  const missing=C.filter(c=>c.c<.42).sort((a,b)=>(a.p.part||0)-(b.p.part||0)||a.i-b.i).slice(0,big?8:6).map(c=>({b:c.p.b.replace(/…$/,''),t:c.p.t,l:c.p.link||ref.link}));
  const value=[...(ref?.plus||[]).filter(x=>!tk(x.b).some(w=>w.length>5&&has(w))).slice(0,3).map(x=>({...x,l:ref.link})),...F.bank.filter(b=>!said(b.t)&&(es||opt||!gs||b.gs.includes(gs))).map(b=>({b,s:sum([...ctx].filter(w=>b.K.has(w)).map(idf))/cW})).filter(x=>x.s>(opt||es?.5:.3)).sort((a,b)=>b.s-a.s).slice(0,4).map(({b})=>({b:`${b.t} (${b.m})`,t:b.l,l:'b-'+b.i})),...FG.map(x=>({x,s:sum(uniq(x.K).filter(w=>ctx.has(w)).map(idf))/(sum(uniq(x.K).map(idf))||1)})).filter(x=>x.s>.5).sort((a,b)=>b.s-a.s).slice(0,2).map(({x})=>({b:`${x.l}: ${x.v}`,t:`${x.d}. ${x.n}`,l:'numbers'}))].slice(0,7);
  const rank=ids.filter(k=>!skip.includes(k)).map(k=>[k,f[k]]).sort((a,b)=>a[1]-b[1]),TIP={demand:'Underline every part of the question and the direction word before you write. Give each part its own heading.',intro:'Write the first two sentences around a definition, an Article, a date or a figure.',body:'Before you write, list the key ideas in the margin. Learn the missing points shown above.',value:opt?'Carry every main claim by a scholar and the work.':'Give every main point one proof: an Article, a case, a committee or a figure.',form:'Practise with a clock and keep to the word limit.',close:'Keep two minutes for the end: one sentence of judgement and one step ahead.'},GOODS={demand:'the demand of the question',intro:'the beginning',body:'the content',value:'the evidence',form:'order and length',close:'the conclusion'};
  const top=rank.at(-1),low=rank.find(([k])=>k!='form'||ln<.6||shares[4]>=1)||rank[0];
  return{overall:nothing?'This text does not answer the question, or too little of it could be read.':[top&&top[1]>.4?`Your strongest part is ${GOODS[top[0]]}.`:'No part of the answer is strong yet.',low?`Most marks can be gained in ${GOODS[low[0]]}.`:'',lacks.length?LACK[lacks[0]]:errs.length?'Check the facts marked in red.':''].filter(Boolean),
    words:n,segments:seg,directive:{followed:df1>=.99?'yes':df1>=.4?'partly':'no',note:lacks.length?lacks.map(k=>LACK[k]):'The answer has the turns that this kind of question needs.'},parts:PT,
    remarks:rem.sort((a,b)=>a.ord-b.ord).slice(0,big||es?18:12).map(({u,ord,...x})=>x),missing,value,better:{intro:ref?.intro||'',close:ref?.close||''},next:rank.slice(0,3).map(([k])=>TIP[k]),
    from:ref?{kind:ref.kind,ti:ref.ti,link:ref.link}:null,transcript:hand?B.map(p=>p.b.map(b=>b.t).join('\n')).join('\n\n'):''}}
return{init,nearest,proper,widen,fromAnswer,fromNotes,mark,tk,mend,idf,words,near,norm,sum,uniq,qtok}})();
if(typeof module!='undefined')module.exports=MK;
