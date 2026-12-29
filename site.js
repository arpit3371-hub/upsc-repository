{
const $=i=>document.getElementById(i), E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TY={case:['Judgments','Judgment'],committee:['Committees','Committee'],study:['Case studies','Case study'],foreign:['Laws abroad','Law abroad'],report:['Reports and data','Report'],law:['Laws and treaties','Law or treaty'],thinker:['Thinkers and ideas','Thinker or idea']};
const PAPERS=[['GS1','Society, history','heritage-ppp'],['GS2','Polity, world','delimitation-107'],['GS3','Economy, nature','women-work'],['GS4','Ethics','anti-doping'],['','Every issue','aravalli']];
let stat=[],sp='',gsy=[],optl=[],opi='psir',opd={},syl=[],topic='',shown=36;
let idx={days:[],log:[],exam:[]},issues=[],bank=[],nums=[],quiz=[],pre=[],lives=[],mains=[],mp='',loaded=0,paper='',type='',ready=false;
const STEP=30;
let saved=[];try{saved=JSON.parse(localStorage.getItem('aj-saved')||'[]')}catch{}
if(!Array.isArray(saved))saved=[];
let read=[];try{read=JSON.parse(localStorage.getItem('aj-read')||'[]')}catch{}
if(!Array.isArray(read))read=[];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const okimg=i=>i&&/^img\/[\w-]+\.jpg$/.test(i.src||'');
const pic=(i,c='')=>okimg(i.image)?`<img class="${c}" src="${i.image.src}" alt="${E(i.image.alt)}" loading="lazy" width="960" height="600">`:'';
const tag=(m,link)=>!m?.author?'':link?`<small class="cr"><a href="${/^https:\/\//.test(m.page)?E(m.page):'#'}" target="_blank" rel="noopener">${E(m.author)}</a>, ${/^https:\/\//.test(m.licenceUrl||'')?`<a href="${E(m.licenceUrl)}" target="_blank" rel="noopener">${E(m.licence)}</a>`:E(m.licence)}</small>`:`<small class="cr">${E(m.author)}, ${E(m.licence)}</small>`;
const keep=()=>{try{localStorage.setItem('aj-saved',JSON.stringify(saved))}catch{}};
// Live countdown to 12 midnight India time at the start of each exam date
const left=d=>new Date(d+'T00:00:00+05:30')-Date.now();
let clockT=0;
function examClock(){
  const st=e=>{const l=left(e.date);return l>0?1:l>-864e5?0:-1},L=(idx.exam||[]).filter(e=>st(e)>=0);
  $('exam').innerHTML=L.map(e=>`<div role="timer"><dt>${E(e.label)}<br>${E(fmt(e.date))}</dt><dd>${left(e.date)>0?['days','hours','min','sec'].map(u=>`<span><b data-u="${u}"></b><small>${u}</small></span>`).join(''):'<span><b>Today</b></span>'}</dd></div>`).join('');
  const boxes=[...$('exam').children],was=L.map(st);
  const tick=()=>{
    if(L.some((e,i)=>st(e)!=was[i]))return examClock();
    L.forEach((e,i)=>{const t=Math.floor(left(e.date)/1000);if(t<0)return;
      const v=[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60];
      boxes[i].querySelectorAll('[data-u]').forEach((b,n)=>{const x=n?String(v[n]).padStart(2,'0'):String(v[n]);if(b.textContent!=x)b.textContent=x})});
    clockT=setTimeout(tick,1000-Date.now()%1000+5);
  };
  clearTimeout(clockT);tick();
}
const day=d=>{const[y,m,x]=String(d).split('-').map(Number);return new Date(y,m-1,x)};
const fmt=d=>day(d).toLocaleDateString(loc(),{day:'numeric',month:'long',year:'numeric'});
const raw=p=>fetch('content/'+p,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(p);return r.json()});
// One-click Hindi. content/hi/ holds the same files in Hindi (made by tools/hindi.py); a missing file opens in English
let lg='en',ut={},up=[];try{lg=/[?&]hi\b/.test(location.search)||localStorage.getItem('aj-lang')=='hi'?'hi':'en'}catch{}
// On the Claude copy the Hindi notes and syllabuses come in bundles (tools/pack_hi.py); a single file, where there is one, comes first
const packs={},packed=p=>{const m=/^(static|syllabus)\/([\w-]+)\.json$/.exec(p);if(!m)return Promise.reject();let n=0;for(const c of m[2])n=(n*31+c.charCodeAt(0))%997;const k=m[1]+'-'+n%(m[1]=='static'?12:2);return(packs[k]??=raw('hi/pack/'+k+'.json')).then(d=>d[m[2]]??Promise.reject())};
const get=p=>lg=='hi'?raw('hi/'+p).catch(()=>packed(p)).catch(()=>raw(p)):raw(p);
const loc=()=>lg=='hi'?'hi-IN':'en-IN';
const T=s=>{if(lg!='hi')return s;const k=s.replace(/\s+/g,' ').trim();if(!k)return s;let v=ut[k];
  if(v===undefined)for(const[r,t]of up){const m=r.exec(k);if(m){v=t.replace(/([$@])(\d)/g,(_,a,n)=>a=='@'?T(m[n]):m[n]);break}}
  return v===undefined?s:s.match(/^\s*/)[0]+v+s.match(/\s*$/)[0]};
const TL=t=>lg!='hi'?t:t.split('\n').map(l=>{const w=T(l);if(w!=l)return w;const m=/^(- )?([A-Z][A-Za-z ]{2,24}:)( .+)$/.exec(l);return m?(m[1]||'')+T(m[2])+m[3]:l}).join('\n');
const LA=['placeholder','aria-label','title','label'],olds=new Map();
const tn=n=>{if(!/[A-Za-z]{2}/.test(n.data)||n.parentElement?.closest('script,style,[data-en],textarea'))return;const v=T(n.data);if(v!=n.data){olds.set(n,n.data);n.data=v}};
const ta=e=>{for(const a of LA){const v=e.getAttribute(a);if(v&&/[A-Za-z]{2}/.test(v)){const w=T(v);if(w!=v){const o=olds.get(e)||{};o[a]=v;olds.set(e,o);e.setAttribute(a,w)}}}};
const tw=r=>{if(r.nodeType==3)return tn(r);if(r.nodeType!=1)return;ta(r);r.querySelectorAll('[placeholder],[aria-label],[title],[label]').forEach(ta);const w=document.createTreeWalker(r,4);let n;while(n=w.nextNode())tn(n)};
const eye=new MutationObserver(l=>{for(const m of l){if(m.type=='characterData')tn(m.target);else m.addedNodes.forEach(tw)}if(olds.size>9000)for(const n of olds.keys())if(!n.isConnected)olds.delete(n)});
async function setLang(){
  const hi=lg=='hi',b=$('lang');document.documentElement.lang=lg;b.textContent=hi?'English':'हिन्दी';b.lang=hi?'en':'hi';b.setAttribute('aria-label',hi?'Read the website in English':'पूरी वेबसाइट हिन्दी में पढ़ें');$('hinote').hidden=!hi;
  if(!hi){eye.disconnect();for(const[n,o]of olds){if(typeof o=='string')n.data=o;else for(const a in o)n.setAttribute(a,o[a])}olds.clear();return}
  if(!up.length){const d=await raw('hi/ui.json');ut=d.t;up=d.p.map(([r,t])=>[RegExp(r),t])}
  tw(document.body);eye.observe(document.body,{childList:true,subtree:true,characterData:true});
}
const has=(o,q)=>{const t=JSON.stringify(o).toLowerCase();return q.toLowerCase().split(/\s+/).every(w=>t.includes(w))};
const gs=a=>(a||[]).map(g=>`<b>${E(g)}</b>`).join('');
const item=i=>`<a class="item" href="#i-${E(i.id)}">${pic(i)?`<span class="ph">${pic(i)}${tag(i.image)}</span>`:''}<div><div class="m">${gs(i.gs)}<span>${E(i.subject)}</span><span>${E(fmt(i.date))}</span>${read.includes(i.id)?'<span class="done">Read</span>':''}</div><h3>${E(i.title)}</h3><p>${E(i.summary)}</p></div></a>`;
const save=k=>{const on=saved.includes(k);return`<button class="save" data-save="${E(k)}" aria-pressed="${on}">${on?'Saved':'Save to my notes'}</button>`};
const card=b=>`<div class="card" data-t="${E(b.type)}"><div class="m">${gs(b.gs)}<span>${E(TY[b.type]?.[1])}</span></div><h3><a href="#b-${E(b.id)}">${E(b.title)}</a></h3><p class="meta">${E(b.meta)}</p><p>${E(b.gist)}</p><p class="line">${E(b.line)}</p>${save('b-'+b.id)}</div>`;
const bars=n=>`<div class="bars">${n.series.map((s,k)=>`<span>${E(s.p)}</span><i class="${k==n.series.length-1?'now':''}" style="width:${Math.max(1,Math.min(100,+s.v/+n.max*100))||1}%"></i><b>${E((+s.v).toFixed(n.id=='flfpr'||n.id=='gdp'||n.id=='ur'?1:2))}${E(n.unit)}</b>`).join('')}</div>`;
const links=a=>`<ul class="src">${(a||[]).filter(s=>/^https:\/\//.test(s.u)).map(s=>`<li><a href="${E(s.u)}" target="_blank" rel="noopener">${E(s.t)}</a></li>`).join('')}</ul>`;
const srcs=a=>`<ul class="src">${(a||[]).map(s=>/^https:\/\//.test(s.u)?`<li><a href="${E(s.u)}" target="_blank" rel="noopener">${E(s.t)}</a></li>`:`<li>${E(s.t)}</li>`).join('')}</ul>`;
const list=a=>`<ul>${(a||[]).map(x=>`<li>${E(x)}</li>`).join('')}</ul>`;
const dia=(a,b,c,la='Thesis',lb='Antithesis')=>`<div class="dia"><div><h2>${la}</h2><p>${E(a)}</p></div><div><h2>${lb}</h2><p>${E(b)}</p></div><div><h2>Synthesis</h2><p>${E(c)}</p></div></div>`;

// Phone menu
{
  const mb=$('menu'),nv=document.querySelector('.top nav'),set=o=>{nv.classList.toggle('open',o);mb.setAttribute('aria-expanded',o)};
  mb.addEventListener('click',()=>set(!nv.classList.contains('open')));
  nv.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
}
let at=0,flip=0,held=calm,timer;
function spot(){
  const l=issues.slice(0,6);if(!l.length)return;at=(at+l.length)%l.length;const i=l[at];
  $('spot').innerHTML=`${pic(i,'bg')}${tag(i.image,1)}<div class="sb"><div class="m">${gs(i.gs)}<span>${E(i.subject)}</span></div><h2><a href="#i-${E(i.id)}">${E(i.title)}</a></h2><div class="sides"><button data-side="0" aria-pressed="${!flip}">For</button><button data-side="1" aria-pressed="${!!flip}">Against</button></div><p>${E((flip?i.antithesis:i.thesis).split(/(?<=[.?!।])\s/).slice(0,2).join(' '))}</p><div class="sn"><button data-go="-1" aria-label="Previous issue">Back</button><span>${at+1} of ${l.length}</span><button data-go="1" aria-label="Next issue">Next</button><button data-hold aria-pressed="${held}">${held?'Play':'Pause'}</button></div></div>`;
}
function play(){clearInterval(timer);if(!held)timer=setInterval(()=>{if(document.hidden||$('v-today').hidden||$('spot').matches(':hover,:focus-within'))return;at++;flip=0;spot()},7000)}
let qn=-1,picked=-1,score=0,asked=0;
function quizView(){
  if(!quiz.length){$('quiz').hidden=true;return}
  if(qn<0)qn=Math.floor(Date.now()/864e5)%quiz.length;const z=quiz[qn],done=picked>=0;
  $('quiz').innerHTML=`<h2>Quick quiz</h2>${qb(z)}${z.options.map((o,k)=>`<button data-opt="${k}" class="${done?(k==z.answer?'ok':k==picked?'no':''):''}" ${done?'disabled':''}><b>(${'abcd'[k]})</b> ${E(o)}${done&&k==z.answer?' (correct)':done&&k==picked?' (your answer)':''}</button>`).join('')}<div role="status">${done?`<p><strong>${picked==z.answer?'Correct.':'Not this time.'}</strong> ${E(z.why)} ${/^[ibn]-[\w-]+$/.test(z.ref||'')?`<a href="#${z.ref}">Read more</a>`:''}</p>`:''}</div><div class="qn"><span>${asked?`${score} of ${asked} right, ${(score*2-(asked-score)*2/3).toFixed(2)} marks`:'New question every day'}</span><button data-next>${done?'Next question':'Skip'}</button></div>`;
}
// One quotation or shloka a day, changing at 12 midnight India time
let qs=[],qT=0;
const LC={Sanskrit:'sa',Tamil:'ta',Awadhi:'awa',Pali:'pi',Latin:'la',German:'de',French:'fr','Ancient Greek':'grc','Classical Chinese':'lzh',Urdu:'ur-Deva'};
const istDay=(ms=Date.now())=>Math.floor((ms+198e5)/864e5);
function quoteDay(){
  clearTimeout(qT);if(!qs.length)return;
  const n=istDay(),q=qs[n%qs.length],s=q.k=='s',en=q.l=='English'&&!q.e;
  $('qday').innerHTML=`<figure class="qd${s?' sh':''}"><figcaption>${s?'Shloka':'Quote'} of the day <span>${E(q.t)}</span></figcaption><blockquote${LC[q.l]?` lang="${LC[q.l]}"`:''}>${E(q.o).replace(/\n/g,'<br>')}</blockquote>${en?'':`<p>${E(q.e)}</p>`}<cite>${q.a?`<b>${E(q.a)}</b>, `:''}${E(q.w)}${en?'':` <span>${E(q.l)}</span>`}</cite>${q.p?`<p class="pron"><b>Pronunciation:</b> ${E(q.p).replace(/\n/g,'<br>')}</p>`:''}</figure>`;
  qT=setTimeout(quoteDay,Math.min((n+1)*864e5-198e5-Date.now()+500,36e5));
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)quoteDay()});
// Visitor tracker. GC is the GoatCounter code; the corner box shows only on the owner's own devices
const GC='mimansa';
const gcu=GC&&`https://${GC}.goatcounter.com`,store=(k,v)=>{try{return v===undefined?localStorage.getItem(k):v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{return null}};
const gcDay=n=>new Date(n*864e5).toISOString().slice(0,10);
// Each visit is filed under its India-time date, because the service itself splits days at 5:30 AM India time
const gcPath=n=>'/day/'+gcDay(n);
const gcGet=async n=>{const r=await fetch(`${gcu}/counter/${encodeURIComponent(gcPath(n))}.json`);if(r.status==404)return 0;if(!r.ok)throw Error(r.status);return+String((await r.json()).count).replace(/\D/g,'')||0};
function tracker(){
  if(!gcu||!/^https:/.test(location.protocol)||/(^|\.)(claude\.(ai|com)|claudeusercontent\.com|localhost)$/.test(location.hostname))return;
  if(location.hash=='#owner'){store('aj-owner','1');history.replaceState(null,'',location.pathname)}
  if(store('aj-owner')!='1'){if(!navigator.webdriver)new Image().src=`${gcu}/count?p=${encodeURIComponent(gcPath(istDay()))}&t=${encodeURIComponent('Visitors on '+gcDay(istDay()))}&r=${encodeURIComponent(document.referrer)}&s=${innerWidth}&rnd=${Date.now()}`;return}
  const b=document.createElement('details');b.className='trk';
  b.innerHTML='<summary>Visitors today <b>…</b></summary><div></div>';document.body.append(b);
  const n0=()=>istDay(),f=x=>x.toLocaleString('en-IN');
  const now=()=>gcGet(n0()).then(v=>{b.querySelector('b').textContent=f(v)}).catch(()=>{b.querySelector('b').textContent='not available'});
  now();setInterval(()=>{if(!document.hidden)now()},3e5);
  b.addEventListener('toggle',async()=>{if(!b.open)return;const d=b.lastElementChild,n=n0();d.textContent='Loading…';
    try{const v=await Promise.all([...Array(7)].map((_,i)=>gcGet(n-i))),m=Math.max(1,...v);
      d.innerHTML=`<ol>${v.map((x,i)=>`<li><span>${i?i==1?'Yesterday':new Date((n-i)*864e5).toLocaleDateString(loc(),{day:'numeric',month:'short',timeZone:'UTC'}):'Today'}</span><i><u style="width:${x/m*100}%"></u></i><b>${f(x)}</b></li>`).join('')}</ol><p>These numbers can be up to 4 hours old. The full report is always current.</p><a href="${gcu}" target="_blank" rel="noopener">Open full report</a><button type="button">Hide on this device</button>`;
      d.querySelector('button').onclick=()=>{store('aj-owner',null);b.remove()}
    }catch{d.textContent='The numbers could not be loaded. Please try again later.'}});
}
function progress(){const n=issues.filter(i=>read.includes(i.id)).length;$('ptext').textContent=n?`You have read ${n} of ${issues.length} issues`:`${issues.length} issues to read`;$('pbar').style.width=(issues.length?n/issues.length*100:0)+'%'}
function count(){if(calm)return;document.querySelectorAll('#figs b').forEach((b,k)=>{const n=nums[k],v=+n.value,d=(n.value.split('.')[1]||'').length,t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/900);b.textContent=(v*(1-(1-p)**3)).toFixed(d)+n.unit;if(p<1)requestAnimationFrame(f);else b.textContent=n.value+n.unit};requestAnimationFrame(f)})}
function ticker(){const t=(idx.log||[]).slice(0,8).map(c=>/^[ibn]-[\w-]+$/.test(c.ref||'')?`<a href="#${c.ref}">${E(c.text)}</a>`:'').join('')+issues.slice(0,6).map(i=>`<a href="#i-${E(i.id)}">${E(i.title)}</a>`).join('');$('tick').innerHTML=`<div>${t}</div><div aria-hidden="true" inert>${t}</div>`}
function today(){$('livehome').innerHTML=['case','committee'].map(newest).filter(Boolean).map(v=>`<a href="#l-${E(v.id)}"><em class="dot" aria-hidden="true"></em><span><small>${lk[v.kind]} of the day</small><b>${E(v.title)}</b><span>${E(v.line)}</span></span></a>`).join('');$('sn').textContent=`${stat.filter(n=>!n.opt).length} notes and the full GS syllabus`;$('pn').textContent=`${pre.length} questions with full explanations`;$('mn').textContent=`${mains.length} model answers for GS1 to GS4 and essay`;spot();quizView();progress();
  const now=new Date();now.setHours(0,0,0,0);
  examClock();
  $('arcade').innerHTML=PAPERS.map(([g,t,p])=>{const n=g?issues.filter(i=>i.gs.includes(g)).length:issues.length;return`<button data-gs="${g}" aria-pressed="${paper===g}"><img src="img/${p}.jpg" alt="" loading="lazy">${tag(issues.find(i=>i.id==p)?.image)}<b>${g||'All'}</b><span>${t}</span><span>${n} issue${n==1?'':'s'}</span></button>`}).join('');
  $('figs').innerHTML=nums.map(n=>`<a href="#n-${E(n.id)}"><b>${E(n.value)}${E(n.unit)}</b><span>${E(n.label)}</span><small>${E(n.asof)}</small></a>`).join('');
  const l=issues.filter(i=>!paper||i.gs.includes(paper));
  $('sylgo').href='#static'+(paper?'-'+paper:'');$('sylgo').textContent=paper?`Full ${paper} syllabus and static notes`:'Full syllabus and static notes for every paper';
  $('listh').textContent=paper?`In the news for ${paper}`:'In the news';
  $('tlist').innerHTML=l.slice(0,12).map(item).join('')||'<p>No issues for this paper yet.</p>';
  const pool=bank.filter(b=>b.type!='report'&&(!paper||b.gs.includes(paper)));
  const seed=Math.floor((now-new Date(2026,0,1))/864e5);
  $('pick').innerHTML=pool.length?card(pool[seed*7%pool.length]):'';
  $('log').innerHTML=(idx.log||[]).slice(0,8).map(c=>`<li><time>${E(fmt(c.date))}</time>${/^[ibn]-[\w-]+$/.test(c.ref||'')?`<a href="#${c.ref}">${E(c.text)}</a>`:E(c.text)}</li>`).join('');
}
function issuesView(){
  const s=$('f-sub'),v=s.value,subs=[...new Set(issues.map(i=>i.subject))].sort();
  s.innerHTML='<option value="">All subjects</option>'+subs.map(x=>`<option>${E(x)}</option>`).join('');s.value=subs.includes(v)?v:'';
  const q=$('q-issue').value.trim(),l=issues.filter(i=>(!$('f-gs').value||i.gs.includes($('f-gs').value))&&(!s.value||i.subject==s.value)&&(!q||has(i,q)));
  $('icount').textContent=l.length?`${l.length} issue${l.length==1?'':'s'}`:'Nothing matches. Try a shorter word or clear a filter.';
  $('ilist').innerHTML=l.map(item).join('');$('older').hidden=loaded>=idx.days.length;
}
function bankView(){
  const PN={GS1:'Society, history, geography',GS2:'Polity, governance, world',GS3:'Economy, environment, security',GS4:'Ethics'},open=[...document.querySelectorAll('#syl details[open]')].map(d=>d.dataset.g),cur=syl.find(t=>t.id==topic);
  $('syl').innerHTML=Object.keys(PN).map(g=>`<details data-g="${g}" ${open.includes(g)||cur?.gs==g?'open':''}><summary><b>${g}</b> ${PN[g]}</summary><div>${syl.filter(t=>t.gs==g).map(t=>`<button data-topic="${E(t.id)}" aria-pressed="${topic===t.id}">${E(t.name)} <i>${bank.filter(b=>(b.topics||[]).includes(t.id)).length}</i></button>`).join('')}</div></details>`).join('');
  $('types').innerHTML=[['','All'],...Object.entries(TY).map(([k,v])=>[k,v[0]])].map(([k,t])=>`<button data-type="${k}" aria-pressed="${type===k}">${t}</button>`).join('');
  const q=$('q-bank').value.trim(),g=$('b-gs').value,l=bank.filter(b=>(!topic||(b.topics||[]).includes(topic))&&(!type||b.type==type)&&(!g||b.gs.includes(g))&&(!q||has(b,q)));
  $('bcount').innerHTML=(cur?`<strong>${E(cur.gs)}: ${E(cur.name)}</strong> <button class="link" data-topic="">Show the whole syllabus</button><br>`:'')+(l.length?`${l.length} entr${l.length==1?'y':'ies'}`:'Nothing matches. Try a shorter word or clear a filter.');
  $('blist').innerHTML=l.slice(0,shown).map(card).join('');$('bmore').hidden=l.length<=shown;
}
const numbersView=()=>{$('nlist').innerHTML=nums.map(n=>`<a href="#n-${E(n.id)}"><h3>${E(n.label)}</h3><div class="big">${E(n.value)}${E(n.unit)}</div><p>${E(n.asof)}</p>${bars(n)}</a>`).join('');kfView()};
// Key figures of every subject, loaded when the page is first opened
let kf=null,kq='';
const kfRow=x=>`<li><div><b>${E(x.l)}</b><small>${E(x.d)}</small></div><strong>${E(x.v)}</strong><p>${E(x.n)} <a href="${/^(https:\/\/|#)/.test(x.s.u)?E(x.s.u):'#'}"${x.s.u[0]=='#'?'':' target="_blank" rel="noopener"'}>${E(x.s.t)}</a></p></li>`;
function kfList(){const w=kq.trim().toLowerCase(),g=kf.groups.map(g=>({...g,items:g.items.filter(x=>!w||[g.name,g.gs,x.l,x.v,x.n,x.d].join(' ').toLowerCase().includes(w))})).filter(g=>g.items.length);
  $('kflist').innerHTML=g.map(g=>`<section id="kf-${E(g.id)}"><h2 tabindex="-1">${E(g.name)} <small>${E(g.gs)}</small></h2><ul class="kf">${g.items.map(kfRow).join('')}</ul></section>`).join('')||'<p>Nothing matches. Try a shorter word.</p>'}
async function kfView(){let h=$('kfall');if(!h){h=document.createElement('div');h.id='kfall';$('nlist').after(h)}
  if(!kf){h.innerHTML='<p>Loading all figures.</p>';try{kf=await get('figures.json')}catch{h.innerHTML='<p>The figures did not load. Check your connection and open this page again.</p>';return}}
  if($('kflist'))return;
  const n=kf.groups.reduce((a,g)=>a+g.items.length,0);
  h.innerHTML=`<h2>Key figures for every subject</h2><p>${n} figures, last checked on ${E(fmt(kf.updated))}. Each one has its date, a hint for your answer and a source. Where the official release could not be opened, the link leads to a report that quotes it. Always write the year with a figure.</p><div class="kft"><label for="kfq">Search the figures</label><input id="kfq" type="search" placeholder="For example: women, forest, exports"></div><div class="kfj" role="group" aria-label="Subjects">${kf.groups.map(g=>`<button data-kf="${E(g.id)}">${E(g.name)}</button>`).join('')}</div><div id="kflist"></div>`;
  $('kfq').addEventListener('input',e=>{kq=e.target.value;kfList()});
  h.querySelector('.kfj').addEventListener('click',e=>{const b=e.target.closest('[data-kf]');if(!b)return;if(kq){kq='';$('kfq').value='';kfList()}const s=$('kf-'+b.dataset.kf);s.scrollIntoView({behavior:calm?'auto':'smooth'});s.querySelector('h2').focus({preventScroll:true})});
  kq='';kfList()}
const find=k=>({s:stat,i:issues,b:bank,n:nums,m:mains,l:lives})[k[0]]?.find(x=>x.id==k.slice(2));
function savedView(){
  const l=saved.map(k=>[k,find(k)]).filter(x=>x[1]);
  $('slist').innerHTML=l.map(([k,x])=>k[0]=='b'?card(x):`<div class="card"><h3><a href="#${E(k)}">${E(x.title||x.label||x.q)}</a></h3><p>${E(x.summary||x.why||x.line||x.paper+', '+x.marks+' marks')}</p>${save(k)}</div>`).join('')||'<p>Nothing saved yet. Use “Save to my notes” on any issue or value addition.</p>';
  $('copyall').disabled=$('clear').disabled=!l.length;
}
const note=(k,x)=>k[0]=='s'?[x.title,x.intro||x.summary,...(x.sections||[]).flatMap(c=>['',c.h,...(c.paras||[]).map(t=>t.replace(/\*\*/g,'')),...(c.points||[]).map(p=>'- '+p.b+': '+p.t),...(c.table?[c.table.head.join(' | '),...c.table.rows.map(r=>r.join(' | '))]:[])]),...(x.concepts||[]).flatMap(c=>['',c.h,'Question: '+c.q,...c.paras.map(t=>t.replace(/\*\*/g,'')),...(c.dia?['Diagram: '+c.dia.title,...c.dia.items.map(i=>'- '+i.b+': '+i.t)]:[])]),...(x.timeline?['','Timeline',...x.timeline.map(t=>t.join(': '))]:[]),...(x.traps?['','Prelims traps',...x.traps.map(t=>'- '+t)]:[]),...(x.q?['','Mains: '+x.q.text,...x.q.frame.map(t=>'- '+t)]:[])].join('\n'):k[0]=='l'?[x.title+' ('+x.meta+')',x.background,x.pointsTitle+':',...x.points.map((p,n)=>(n+1)+'. '+p),'Value: '+x.value,'Limits: '+x.limit,'Line: '+x.line].join('\n'):k[0]=='m'?[x.q,...(x.case?[x.case]:[]),'Approach:',...x.approach.map(a=>'- '+a),...(x.essay||['Introduction: '+x.intro,...x.parts.flatMap(p=>[p.h,...p.points.map((t,n)=>(n+1)+'. '+t.b+': '+t.t)]),'Conclusion: '+x.close])].join('\n'):k[0]=='i'?[x.title,x.summary,'Facts:',...x.facts.map(f=>'- '+f),'Thesis: '+x.thesis,'Antithesis: '+x.antithesis,'Synthesis: '+x.synthesis,...(x.analysis||[]).flatMap(a=>['',a.h,...a.points.map((p,n)=>(n+1)+'. '+p.b+': '+p.t)]),...x.cross.map(c=>c.lens+': '+c.view),'Question: '+x.q.text].join('\n'):k[0]=='b'?[x.title+' ('+x.meta+')',x.gist,'Use for: '+x.use,'Line: '+x.line].join('\n'):[x.label+': '+x.value+x.unit+' ('+x.asof+')',x.synthesis].join('\n');
// Static notes: content/static/index.json lists them, content/static/<id>.json holds each full note
async function loadNote(id){const n=stat.find(x=>x.id==id);if(n?.opt)await loadOpt(n.opt);if(n&&!n.sections)Object.assign(n,await get(`static/${id}.json`).catch(()=>({})));return n}
const SN={GS1:'History, society, geography',GS2:'Polity, governance, world',GS3:'Economy, environment, security',GS4:'Ethics'};
const ncard=(n,q)=>`<a class="stn" href="#s-${E(n.id)}">${q===1?'':`<small>${E(n.subject)}</small>`}<b>${E(n.title)}</b><span>${E(n.summary)}</span>${n.concepts?`<em>${n.concepts.length} section${n.concepts.length==1?'':'s'} in detail</em>`:''}</a>`;
// One syllabus line, with a link to every note written on it
const sline=(i,ns)=>i.h?`<li class="sh"><h4>${E(i.h)}</h4></li>`:`<li>${E(i.t)}${ns.map(n=>` <a href="#s-${E(n.id)}">Read note: ${E(n.title)}</a>`).join('')}</li>`;
const sblock=(p,open)=>`<details class="syb" ${open?'open':''}><summary>Full syllabus: ${E(p.title)}</summary>${p.sub?`<p><strong>${E(p.sub)}</strong></p>`:''}${p.lead?`<p>${E(p.lead)}</p>`:''}<ul>${p.items.map(i=>sline(i,stat.filter(n=>!n.opt&&i.topics.some(x=>(n.topics||[n.topic]).includes(x))))).join('')}</ul></details>`;
const UPSC='https://www.upsc.gov.in/uploads/2026/05/Civil-Services-Preliminary-Examination-2026-Notice-E.pdf';
const usrc=`<p class="usrc">Syllabus from the <a href="${UPSC}" target="_blank" rel="noopener">UPSC notice for the Civil Services Examination, 2026</a>.</p>`;
function staticView(){
  const q=$('q-static').value.trim(),all=stat.filter(n=>!n.opt);
  $('stp').innerHTML=[['','All papers'],...gsy.map(p=>[p.id,p.id])].map(([k,t])=>`<button data-sp="${E(k)}" aria-pressed="${sp===k}">${E(t)}</button>`).join('');
  const inp=(n,p)=>n.gs==p.id||(p.id=='Prelims'&&sp=='Prelims'&&p.items.some(i=>i.topics.some(x=>(n.topics||[n.topic]).includes(x))));
  const rows=gsy.filter(p=>!sp||p.id==sp).map(p=>{
    const a=all.filter(n=>inp(n,p)&&(!q||has([n,syl.find(t=>t.id==n.topic)?.name],q)));
    const f=x=>q?{...x,items:x.items.filter(i=>has(i.t,q))}:x,sb=[p,p.more].filter(Boolean).map(f).filter(x=>x.items.length);
    return[p,a,sb]}).filter(r=>r[1].length||r[2].length);
  const n=new Set(rows.flatMap(r=>r[1].map(x=>x.id))).size;
  $('stc').textContent=rows.length?(n?`${n} note${n==1?'':'s'}`:q?'No note on this yet, but it is in the syllabus below.':''):'Nothing matches. Try a shorter word or another paper.';
  $('stl').innerHTML=rows.map(([p,a,sb])=>`<section class="stg"><h2>${E(p.id)}${SN[p.id]?`: ${SN[p.id]}`:''}</h2>${a.length?`<div class="stgrid">${a.map(ncard).join('')}</div>`:''}${sb.map(x=>sblock(x,!!sp||!!q)).join('')}</section>`).join('')+(rows.length?usrc:'');
}
async function loadOpt(id){if(!opd[id])opd[id]=await get(`syllabus/${id}.json`).catch(()=>null);return opd[id]}
function optionalView(){
  const g=l=>optl.filter(o=>!!o.lit==l).map(o=>`<option value="${E(o.id)}" ${o.id==opi?'selected':''}>${E(o.name)}</option>`).join('');
  $('op-s').innerHTML=`<optgroup label="Subjects">${g(false)}</optgroup><optgroup label="Literature">${g(true)}</optgroup>`;
  const o=opd[opi],q=$('q-op').value.trim(),ns=stat.filter(n=>n.opt==opi);
  $('oph').textContent=o?.name||'Optional subjects';
  if(!o){$('opl').innerHTML='<p>This syllabus did not load. Check your connection and choose the subject again.</p>';return}
  const h=o.papers.map(p=>{const a=ns.filter(n=>n.gs==p.name&&(!q||has(n,q))),it=q?p.items.filter(i=>i.t&&has(i.t,q)):p.items;
    return a.length||it.length?`<section class="stg"><h2>${E(p.name)}</h2>${[...new Set(a.map(n=>n.subject))].map(u=>`<h3 class="sgh">${E(u)}</h3><div class="stgrid">${a.filter(n=>n.subject==u).map(n=>ncard(n,1)).join('')}</div>`).join('')}${it.length?`<details class="syb" open><summary>Full syllabus: ${E(p.name)}</summary><ul>${it.map(i=>sline(i,i.id?ns.filter(n=>n.topic==i.id||(n.topics||[]).includes(i.id)):[])).join('')}</ul></details>`:''}</section>`:''}).join('');
  $('opl').innerHTML=`${ns.length?`<p>${ns.length} notes ready</p>`:'<p>The syllabus is complete. Notes for this subject have not started yet.</p>'}${o.intro?.length&&!q?o.intro.map(t=>`<p>${E(t)}</p>`).join(''):''}${h||'<p>Nothing matches. Try a shorter word.</p>'}${usrc}${/math|stat|phys|chem|engineer/.test(opi)?'<p class="usrc">For formulas and symbols, check the official notice.</p>':''}`;
}
const ON=id=>id=='psir'?'PSIR':optl.find(o=>o.id==id)?.name||'Optional';
// Note paragraphs mark important names and views with **double stars**
const rich=t=>E(t).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>');
const stTable=t=>`<div class="scroll"><table class="stt"><thead><tr>${t.head.map(h=>`<th scope="col">${E(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r=>`<tr>${r.map((c,i)=>i?`<td data-h="${E(t.head[i])}">${E(c)}</td>`:`<th scope="row">${E(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
// Diagrams are plain data drawn as text and boxes, so they work with a screen reader and on a phone
const dgm=d=>{if(!d||!Array.isArray(d.items))return'';const b=d.items,n=b.length,box=i=>`<b>${E(i.b)}</b><span>${E(i.t)}</span>`,mx=Math.max(...b.map(i=>+i.t||0),1);
  return`<figure class="dg dg-${E(d.type)}"><figcaption>${E(d.title)}</figcaption>${
  d.type=='bars'?`<div>${b.map(i=>`<div class="dbar"><b>${E(i.b)}</b><i><u style="width:${(+i.t/mx*100).toFixed(1)}%"></u></i><span>${E((+i.t).toLocaleString('en-IN'))}</span></div>`).join('')}</div>`:
  d.type=='compare'?`<div class="dcmp">${[0,1].map(k=>`<div><b>${E(k?b[0].t:b[0].b)}</b><ul>${b.slice(1).map(i=>`<li>${E(k?i.t:i.b)}</li>`).join('')}</ul></div>`).join('')}</div>`:
  d.type=='tree'?`<div class="dtree"><p>${box(b[0])}</p><ul>${b.slice(1).map(i=>`<li>${box(i)}</li>`).join('')}</ul></div>`:
  `<ol style="--n:${n}">${b.map((i,k)=>`<li style="--i:${k}">${box(i)}</li>`).join('')}</ol>${d.type=='cycle'?'<p class="dback">and the cycle begins again</p>':''}`}</figure>`};
function noteBody(x){
  if(!x.sections)return'<h1>This note did not load</h1><p>Check your connection and reload the page. <a href="#static">Go to all static notes</a></p>';
  const vs=bank.filter(b=>(b.topics||[]).some(q=>(x.topics||[x.topic]).includes(q))),nx=stat.filter(n=>n.gs==x.gs&&n.opt==x.opt&&n.id!=x.id).sort((a,b)=>(b.subject==x.subject)-(a.subject==x.subject)).slice(0,3),t=x.opt?opd[x.opt]?.papers.flatMap(p=>p.items).find(i=>i.id==x.topic):syl.find(s=>s.id==x.topic),on=x.opt?ON(x.opt):'',lab=x.opt?on+' '+x.gs:x.gs,tl=x.opt&&x.topics?opd[x.opt]?.papers.flatMap(p=>p.items).filter(i=>x.topics.includes(i.id)).map(i=>i.t):x.topics?.length>1?[syl.filter(s=>x.topics.includes(s.id)).map(s=>s.name).join(', ')]:null;
  // Full chapters come first; point lists move below them for revision
  const secb=c=>`${(c.paras||[]).map(t=>`<p>${rich(t)}</p>`).join('')}${c.points?`<dl class="stp">${c.points.map(p=>`<div><dt>${E(p.b)}</dt><dd>${E(p.t)}</dd></div>`).join('')}</dl>`:''}${c.table?stTable(c.table):''}`,sec=(c,i)=>`<section id="sec${i}"><h2 tabindex="-1">${E(c.h)}</h2>${secb(c)}</section>`,rv=x.concepts?x.sections.filter(c=>c.points):[],ov=x.concepts?x.sections.filter(c=>!c.points):x.sections;
  return`<a class="back" href="#${x.opt?'optional-'+x.opt:'static'}">${x.opt?'All '+on+' notes':'All static notes'}</a><div class="m"><b>${E(lab)}</b><span>${E(x.subject)}</span></div><h1>${E(x.title)}</h1>${okimg(x.image)?`<figure class="nimg">${pic(x)}${tag(x.image,1)}</figure>`:''}<p class="lead">${E(x.intro)}</p>${tl?.length?`<p><strong>Syllabus:</strong> ${E(tl.map(q=>q.replace(/^\([a-z]\) /,'')).join(' '))}</p>`:t?`<p><strong>Syllabus:</strong> ${E(t.name||t.t.replace(/^\d+\. /,''))}</p>`:''}<div class="row">${save('s-'+x.id)}<button class="quiet" data-copy="s-${E(x.id)}">Copy as notes</button></div>
  ${x.concepts?`<div class="cxn" role="group" aria-label="Contents"><strong>In this chapter</strong><div>${x.concepts.map((c,i)=>`<button data-cx="${i}">${E(c.h)}</button>`).join('')}</div></div>`:''}
  ${!x.concepts&&x.sections.length>6?`<div class="cxn" role="group" aria-label="Contents"><strong>Jump to a part of this note</strong><div>${x.sections.map((c,i)=>`<button data-sec="${i}">${E(c.h)}</button>`).join('')}</div></div>`:''}
  <div class="stb">${x.concepts&&ov.length?'<h2 class="ovh">Overview</h2>':''}${ov.map(sec).join('')}
  ${x.timeline?`<section><h2>Timeline</h2><ol class="tml">${x.timeline.map(([y,e])=>`<li><b>${E(y)}</b><span>${E(e)}</span></li>`).join('')}</ol></section>`:''}
  ${x.concepts?`<section class="cx"><h2>The chapter in detail</h2>${x.concepts.map((c,i)=>`<details id="cx${i}" open><summary>${E(c.h)}</summary><p class="cq"><strong>Question it prepares you for:</strong> ${E(c.q)}</p>${c.paras.map((t,k)=>`<p>${rich(t)}</p>${k==1?dgm(c.dia):''}`).join('')}${c.src?`<p class="cs"><strong>Checked against:</strong> ${E(c.src)}</p>`:''}</details>`).join('')}</section>`:''}
  ${rv.length?`<section class="cx rvs"><h2>Points for quick revision</h2><p>Short lists for the days before the examination. Read the chapter first.</p>${rv.map(c=>`<details><summary>${E(c.h)}</summary>${secb(c)}</details>`).join('')}</section>`:''}
  <section class="trap"><h2>${x.gs=='GS4'||x.opt?'Common mistakes':'Prelims traps'}</h2>${list(x.traps)}</section>
  ${(x.qa||[]).length?`<section class="cx qas" id="qa"><h2>${x.qa.length>1?'Questions with model answers':'Question with model answer'}</h2>${x.qa.map(c=>`<details open><summary>${E(c.q)}</summary><button class="link ckb" data-check="s-${E(x.id)}" data-q="${E(c.q)}">Write it yourself and get it marked</button><p class="cq">${E(c.marks)} marks, ${E(c.words)} words in the examination. ${c.paras?'The answer below is fuller than you can write, so keep its line of argument and its scholars.':'The answer below gives more points than you need, so choose the best.'}</p>${c.paras?c.paras.map(t=>`<p>${rich(t)}</p>`).join(''):''}${c.intro?`<p><strong>Introduction.</strong> ${E(c.intro)}</p>`:''}${(c.parts||[]).map(g=>`<h3>${E(g.h)}</h3>${qp(g.points)}`).join('')}${c.close?`<p><strong>Conclusion.</strong> ${E(c.close)}</p>`:''}${c.plus?.length?`<h3>To enrich the answer</h3>${qp(c.plus)}`:''}</details>`).join('')}</section>`:''}
  <section class="ans"><h2>Write this answer</h2><p class="qt">${E(x.q.text)} (${E(x.q.marks)} marks)</p><ol>${x.q.frame.map(f=>`<li>${E(f)}</li>`).join('')}</ol></section>
  ${vs.length?`<section><h2>Value addition for this topic</h2><div class="stgrid">${vs.slice(0,6).map(b=>`<a class="stn" href="#b-${E(b.id)}"><small>${E(TY[b.type]?.[1])}</small><b>${E(b.title)}</b><span>${E(b.line)}</span></a>`).join('')}</div></section>`:''}
  ${nx.length?`<section><h2>More ${E(lab)} notes</h2><div class="stgrid">${nx.map(n=>`<a class="stn" href="#s-${E(n.id)}"><small>${E(n.subject)}</small><b>${E(n.title)}</b><span>${E(n.summary)}</span></a>`).join('')}</div></section>`:''}
  <section><h2>Read further</h2>${srcs(x.sources)}</section></div>`;
}
function itemView(k){
  const x=find(k),el=$('v-item');
  if(!x){el.innerHTML='<h1>This entry is not here</h1><p>It may be in an older day that has not loaded, or it may have moved. <a href="#issues">Go to all issues</a></p>';return}
  if(k[0]=='s')el.innerHTML=noteBody(x);
  else if(k[0]=='l')el.innerHTML=`<a class="back" href="#live">Live</a><div class="lvs one">${lcard(x)}</div>`;
  else if(k[0]=='m')el.innerHTML=mbody(x);
  else if(k[0]=='i'){
    if(!read.includes(x.id)){read.push(x.id);try{localStorage.setItem('aj-read',JSON.stringify(read))}catch{}}
    const vs=x.bank.map(b=>bank.find(y=>y.id==b)).filter(Boolean);
    el.innerHTML=`<a class="back" href="#issues">All issues</a><div class="m">${gs(x.gs)}<span>${E(x.subject)}</span><span>${E(fmt(x.date))}</span></div><h1>${E(x.title)}</h1>${okimg(x.image)?`<figure>${pic(x)}${tag(x.image,1)}</figure>`:''}<p class="lead">${E(x.summary)}</p><p><strong>Syllabus:</strong> ${E(x.syllabus)}</p><div class="row">${save(k)}<button class="quiet" data-copy="${E(k)}">Copy as notes</button></div>
    <section><h2>Facts to quote</h2>${list(x.facts)}</section>${dia(x.thesis,x.antithesis,x.synthesis)}${(x.analysis||[]).map(a=>`<section><h2>${E(a.h)}</h2>${qp(a.points)}</section>`).join('')}
    <div class="read"><div><section><h2>Cross-analytical views</h2><dl class="cross">${x.cross.map(c=>`<div><dt>${E(c.lens)}</dt><dd>${E(c.view)}</dd></div>`).join('')}</dl></section>
    <section class="ans"><h2>Write this answer</h2><p class="qt">${E(x.q.text)} (${E(x.q.marks)} marks)</p><p><strong>Introduction:</strong> ${E(x.q.intro)}</p><p><strong>Body</strong></p>${list(x.q.body)}<p><strong>Conclusion:</strong> ${E(x.q.close)}</p></section></div>
    <div class="side">${vs.length?`<section><h2>Value addition</h2>${vs.map(b=>`<a class="v" href="#b-${E(b.id)}"><b>${E(b.title)}</b><span>${E(b.line)}</span></a>`).join('')}</section>`:''}<section><h2>For Prelims</h2>${list(x.prelims)}</section>${pre.some(p=>p.issue==x.id)||mains.some(m=>m.issue==x.id)?`<section><h2>Practise this</h2>${mains.filter(m=>m.issue==x.id).map(m=>`<a class="v" href="#m-${E(m.id)}"><b>Mains: ${E(m.paper)}, ${E(m.marks)} marks</b><span>${E(m.q)}</span></a>`).join('')}${pre.some(p=>p.issue==x.id)?'<a class="v" href="#prelims"><b>Prelims Bow and Arrow</b><span>A question on this issue is waiting</span></a>':''}</section>`:''}<section><h2>Sources</h2>${links(x.sources)}</section></div></div>`;
  }else if(k[0]=='b'){
    const us=issues.filter(i=>i.bank.includes(x.id));
    el.innerHTML=`<a class="back" href="#bank">All value additions</a><div class="m">${gs(x.gs)}<span>${E(TY[x.type]?.[1])}</span></div><h1>${E(x.title)}</h1><p>${E(x.meta)}</p><p class="lead">${E(x.gist)}</p><div class="ans"><h2>Line for your answer</h2><p class="line">${E(x.line)}</p></div><p><strong>Use it for:</strong> ${E(x.use)}</p>${(x.topics||[]).length?`<p><strong>Syllabus:</strong> ${x.topics.map(t=>syl.find(s=>s.id==t)).filter(Boolean).map(t=>`<button class="link" data-go-topic="${E(t.id)}">${E(t.gs)}, ${E(t.name)}</button>`).join('; ')}</p>`:''}<p><strong>Reference:</strong> ${E(x.src)}</p>${x.link&&/^https:\/\//.test(x.link.u)?`<p><strong>Read more:</strong> <a href="${E(x.link.u)}" target="_blank" rel="noopener">${E(x.link.t)}</a>${x.checked?`. Entry reviewed ${E(fmt(x.checked))}`:''}</p>`:''}<div class="row">${save(k)}<button class="quiet" data-copy="${E(k)}">Copy as notes</button></div>${us.length?`<h2>Issues where it fits</h2><div class="list wide">${us.map(item).join('')}</div>`:''}`;
  }else{
    el.innerHTML=`<a class="back" href="#numbers">All key figures</a><h1>${E(x.label)}: ${E(x.value)}${E(x.unit)}</h1><p>${E(x.asof)}</p><p class="lead">${E(x.what)}</p>${bars(x)}${dia(x.reading,x.counter,x.synthesis,'One reading','The other reading')}<div class="ans"><h2>Line for your answer</h2><p class="line">${E(x.line)}</p></div><div class="row">${save(k)}<button class="quiet" data-copy="${E(k)}">Copy as notes</button></div><h2>Sources</h2>${links(x.sources)}`;
  }
}
// one question body for the quiz and the Prelims page, following the 2026 paper's formats
const qb=z=>`${z.q?`<p class="pqq">${E(z.q)}</p>`:''}${z.passage?`<p class="pass">${E(z.passage)}</p>`:''}${z.premises?`<ol class="stm rom">${z.premises.map(s=>`<li>${E(s)}</li>`).join('')}</ol>`:''}${z.mid?`<p class="pqq">${E(z.mid)}</p>`:''}${z.statements?`<ol class="stm">${z.statements.map(s=>`<li>${E(s)}</li>`).join('')}</ol>`:''}${z.table?`<div class="scroll"><table class="qt"><tr>${z.table.head.map(x=>`<th>${E(x)}</th>`).join('')}</tr>${z.table.rows.map(r=>`<tr>${r.map(x=>`<td>${E(x)}</td>`).join('')}</tr>`).join('')}</table></div>`:''}${z.lists?`<div class="lst"><div><strong>${E(z.lists.ha)}</strong><ol type="A">${z.lists.a.map(x=>`<li>${E(x)}</li>`).join('')}</ol></div><div><strong>${E(z.lists.hb)}</strong><ol>${z.lists.b.map(x=>`<li>${E(x)}</li>`).join('')}</ol></div></div>`:''}${z.ask?`<p class="pqq">${E(z.ask)}</p>`:''}`;
let pans={};try{pans=JSON.parse(localStorage.getItem('aj-prelims')||'{}')||{}}catch{}
const qp=a=>`<ul class="qp">${a.map(p=>`<li><strong>${E(p.b)}:</strong> ${E(p.t)}</li>`).join('')}</ul>`;
const opts=(id,a,all)=>{const s=$(id),v=s.value;s.innerHTML=`<option value="">${all}</option>`+[...new Set(a)].sort().map(x=>`<option>${E(x)}</option>`).join('');s.value=a.includes(v)?v:''};
const issueLink=x=>{const i=issues.find(i=>i.id==x.issue);return i?`<p>From the news: <a href="#i-${E(i.id)}">${E(i.title)}</a></p>`:''};
function pq(p){const k=pans[p.id],done=Number.isInteger(k);return`<li id="q-${E(p.id)}"><div class="m"><b>Prelims</b><span>${E(p.subject)}</span><span>${E(p.format)}</span><span>${E(fmt(p.date))}</span></div>${qb(p)}<div class="po">${p.options.map((o,n)=>`<button data-pq="${E(p.id)}" data-n="${n}" ${done?'disabled':''} class="${done?(n==p.answer?'ok':n==k?'no':''):''}"><b>(${'abcd'[n]})</b> <span>${E(o)}${done&&n==p.answer?' (correct)':done&&n==k?' (your answer)':''}</span></button>`).join('')}</div>${done?`<div class="why"><h3>${k==p.answer?'On target':'Missed'}: the answer is (${'abcd'[p.answer]})</h3><p>${E(p.why)}</p>${issueLink(p)}<p><strong>Sources</strong></p>${srcs(p.sources)}</div>`:''}</li>`}
function prelimsView(){
  opts('p-sub',pre.map(p=>p.subject),'All subjects');opts('p-fmt',pre.map(p=>p.format),'All types');
  const l=pre.filter(p=>(!$('p-sub').value||p.subject==$('p-sub').value)&&(!$('p-fmt').value||p.format==$('p-fmt').value));
  const d=pre.filter(p=>Number.isInteger(pans[p.id])),c=d.filter(p=>pans[p.id]==p.answer).length;
  $('pscore').textContent=d.length?`${c} right, ${d.length-c} wrong of ${pre.length}. Score with one-third negative marking: ${(c*2-(d.length-c)*2/3).toFixed(2)} marks`:`${pre.length} questions, 2 marks each`;$('preset').hidden=!d.length;
  $('plist').innerHTML=l.map(pq).join('')||'<li>No question matches both filters.</li>';
}
const lk={case:'Case law',committee:'Committee recommendation'};
const lcard=v=>`<article class="lv"><div class="m"><b>${lk[v.kind]}</b>${gs(v.gs)}<span>${E(fmt(v.date))}</span></div><h2>${E(v.title)}</h2><p class="meta">${E(v.meta)}</p><p><strong>Why it matters now:</strong> ${E(v.why)}</p><p><strong>Background:</strong> ${E(v.background)}</p><h3>${E(v.pointsTitle)}</h3><ol class="pts">${v.points.map(p=>`<li>${E(p)}</li>`).join('')}</ol><p><strong>Value for Mains:</strong> ${E(v.value)}</p><p><strong>Limits:</strong> ${E(v.limit)}</p>${v.now?`<p><strong>Where it stands now:</strong> ${E(v.now.t)} <small>(${E(fmt(v.now.d))})</small></p>`:''}<div class="ans"><p class="line">${E(v.line)}</p></div>${issueLink(v)}<div class="ver"><strong>Verified against</strong>${srcs(v.sources)}<p>${E(v.verified)}</p></div><div class="row">${save('l-'+v.id)}<button class="quiet" data-copy="l-${E(v.id)}">Copy as notes</button></div></article>`;
const newest=k=>lives.filter(v=>v.kind==k)[0];
// content/live.json: committees whose work is still going on, with the stage they have reached
let atwork=null;
const ccard=c=>`<div class="card"><div class="m"><b>Committee</b>${gs(c.gs)}</div><h3>${E(c.name)}</h3>${c.chair?`<p class="meta"><strong>Chair:</strong> ${E(c.chair)}</p>`:''}<p>${E(c.task)}</p><p><strong>Where it stands now:</strong> ${E(c.now)}</p>${srcs([c.src])}</div>`;
function liveView(){const n=[newest('case'),newest('committee')].filter(Boolean),old=lives.filter(v=>!n.includes(v));$('lvtoday').innerHTML=`<div class="lvs">${n.map(lcard).join('')}</div>`+(atwork?.committees?.length?`<h2>Committees at work</h2><p>Committees and commissions whose work is not finished or whose report awaits a decision. Checked on ${E(fmt(atwork.updated))}.</p><div class="bank">${atwork.committees.map(ccard).join('')}</div>`:'');$('lvh').hidden=!old.length;$('lvold').innerHTML=old.map(v=>`<div class="card"><div class="m"><b>${lk[v.kind]}</b><span>${E(fmt(v.date))}</span></div><h3><a href="#l-${E(v.id)}">${E(v.title)}</a></h3><p>${E(v.why)}</p><p class="line">${E(v.line)}</p></div>`).join('')}
const mitem=m=>`<a class="item" href="#m-${E(m.id)}"><div><div class="m"><b>${E(m.paper)}</b><span>${E(m.topic)}</span><span>${E(m.marks)} marks</span><span>${E(m.words)} words</span></div><h3>${E(m.q)}</h3>${m.case?`<p>${E(m.case.split(/(?<=\.)\s/).slice(0,2).join(' '))}</p>`:''}</div></a>`;
function mainsView(){
  const ps=['','GS1','GS2','GS3','GS4','Essay'];$('mpapers').innerHTML=ps.map(p=>`<button data-mp="${p}" aria-pressed="${mp===p}">${p||'All papers'}</button>`).join('');
  const l=mains.filter(m=>!mp||m.paper==mp).sort((a,b)=>ps.indexOf(a.paper)-ps.indexOf(b.paper)||a.marks-b.marks);
  $('mcount').textContent=`${l.length} question${l.length==1?'':'s'} with approach and model answer`;$('mlist').innerHTML=l.map(mitem).join('');
  if(prac)pracView();else get('practice.json').then(d=>{prac=d;pracView()}).catch(()=>{$('pracw').hidden=true});
}
// practice questions: content/practice.json, answers open on demand
let prac=null,pk='ans',pn=20;
function pracView(){
  const F={ans:['With model answers',p=>p.answer],'2026-11':[],'2026-10':[]},ms=[...new Set(prac.map(p=>p.month))].sort().reverse();
  const o=[['ans','With model answers'],...ms.map(m=>[m,mname(m)]),['','All']];
  $('prch').innerHTML=o.map(([k,t])=>`<button data-pk="${k}" aria-pressed="${pk===k}">${E(t)}</button>`).join('');
  const l=prac.filter(p=>(!mp||p.gs.includes(mp))&&(!pk||(pk=='ans'?p.answer:p.month==pk)));
  $('prcount').textContent=l.length?`${l.length} question${l.length==1?'':'s'}${mp?' for '+mp:''}`:'No practice question for this choice. Choose another paper or month.';
  const pts=a=>{let h='',u='';const f=()=>{if(u)h+=`<ul>${u}</ul>`;u=''};for(const p of a){if(/[:?]$/.test(p)&&p.length<90){f();h+=`<h4>${E(p.replace(/:$/,''))}</h4>`}else{const m=/^([^.:]{3,70}):\s(.+)$/.exec(p);u+=`<li>${m?`<strong>${E(m[1])}:</strong> ${E(m[2])}`:E(p)}</li>`}}f();return h};
  const head=p=>`<span class="m">${gs(p.gs)}<span>${E(p.marks)} marks</span></span><span class="qq">${E(p.q)}</span>`;
  $('prlist').innerHTML=l.slice(0,pn).map(p=>p.answer?`<details class="pr"><summary>${head(p)}<em>Answer</em></summary><div class="pa"><p><strong>Introduction.</strong> ${E(p.answer.intro)}</p>${pts(p.answer.points)}<p><strong>Conclusion.</strong> ${E(p.answer.close)}</p></div></details>`:`<div class="pr"><div class="nq">${head(p)}</div></div>`).join('');
  $('prmore').hidden=l.length<=pn;
}
const mbody=x=>`<a class="back" href="#mains">All Mains questions</a><div class="m"><b>${E(x.paper)}</b><span>${E(x.topic)}</span><span>${E(x.marks)} marks</span><span>${E(x.words)} words</span></div><h1 class="mq">${E(x.q)}</h1>${x.case?`<div class="ans"><h2>The case</h2><p>${E(x.case)}</p></div>`:''}<div class="row">${save('m-'+x.id)}<button class="quiet" data-copy="m-${E(x.id)}">Copy answer</button><button class="quiet" data-check="m-${E(x.id)}" data-q="">Check my copy</button></div><div class="ans"><h2>Approach</h2>${list(x.approach)}</div><h2>Model answer</h2>${x.essay?`<div class="essay">${x.essay.map(p=>`<p>${E(p)}</p>`).join('')}</div>`:`<p><strong>Introduction.</strong> ${E(x.intro)}</p>${x.parts.map(p=>`<section><h2>${E(p.h)}</h2><ol class="pts">${p.points.map(t=>`<li><strong>${E(t.b)}.</strong> ${E(t.t)}</li>`).join('')}</ol></section>`).join('')}<p><strong>Conclusion.</strong> ${E(x.close)}</p>`}${issueLink(x)}<h2>Sources</h2>${srcs(x.sources)}`;
let prof={name:'Arpit Jain',role:'Founder of Mimansa, researcher and PhD scholar',sections:[]};
// content/profile.json: about = text; sections = [{title, items:[text or {t,u}]}]
const aboutView=()=>{const ss=(prof.sections||[]).filter(s=>s.items?.length);$('v-about').innerHTML=`<div class="who"><div class="mono" aria-hidden="true"><img src="img/logo-seal.svg" alt=""></div><div><h1>${E(prof.name)}</h1><p class="lead">${E(prof.role)}</p><p>${prof.about?E(prof.about):'Profile details will be added soon.'}</p><a class="tg" href="https://t.me/upsccontentnotes" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 4 2.500 11.300l5.700 1.900L18 7l-7.500 7.700-.3 4.800 3-3 4 3z"/></svg>Join our Telegram</a></div></div>${ss.map(s=>`<section class="card"><h2>${E(s.title)}</h2><ul>${s.items.map(i=>i.u&&/^https:\/\//.test(i.u)?`<li><a href="${E(i.u)}" target="_blank" rel="noopener">${E(i.t)}</a></li>`:`<li>${E(i.t||i)}</li>`).join('')}</ul></section>`).join('')}<h2>Mimansa: Where Inquiry Meets UPSC</h2><p>Mimansa means deep inquiry. It is also the name of one of the six classical schools of Indian philosophy. Each issue here is studied in the same spirit: facts first, then thesis, antithesis and synthesis.</p><h2>Explore Mimansa</h2><div class="explore">${[['static',stat.filter(n=>!n.opt).length,'static notes'],['optional',stat.filter(n=>n.opt).length,'PSIR notes'],['issues',issues.length,'issues in depth'],['prelims',pre.length,'Prelims questions'],['mains',mains.length,'Mains answers'],['bank',bank.length,'value additions']].map(([k,n,t])=>`<a href="#${k}"><b>${n}</b>${t}</a>`).join('')}</div>`};
// Monthly news: content/months/YYYY-MM.json plus every full issue dated in that month
let mon='',briefs={},mrows=[];
const mname=m=>day(m+'-01').toLocaleDateString(loc(),{month:'long',year:'numeric'});
const mkey=()=>mon||(idx.months||[])[0]||String(idx.updated).slice(0,7);
async function loadMonth(m){
  if(!briefs[m])briefs[m]=await get(`months/${m}.json`).catch(()=>({news:[]}));
  while(loaded<idx.days.length&&idx.days[loaded].slice(0,7)>=m)await more();
}
let mt='';
const mtier=x=>x.full||x.analysis?'main':x.pre?'snap':'brief';
const mfull=x=>`<details class="mx"><summary>Read the full analysis</summary>${x.background?`<h4>Background</h4><p>${E(x.background)}</p>`:''}${x.analysis.map(a=>`<h4>${E(a.h)}</h4>${qp(a.points)}`).join('')}${x.cases?`<h4>Case study: India</h4>${qp(x.cases.india)}<h4>Case study: abroad</h4>${qp(x.cases.abroad)}`:''}${x.mq?`<h4>Mains practice question</h4><p>${E(x.mq.text)} <span class="mk">${E(x.mq.gs)}, ${x.mq.marks} marks, ${x.mq.marks>10?250:150} words</span></p>`:''}</details>`;
const mrow=x=>`<li><time datetime="${E(x.date)}">${E(x.date.length>7?day(x.date).toLocaleDateString(loc(),{day:'numeric',month:'short'}):day(x.date+'-01').toLocaleDateString(loc(),{month:'short'}))}</time><div><h3>${x.full?`<a href="#i-${E(x.id)}">${E(x.title)}</a>`:E(x.title)}</h3><p>${E(x.text)}</p>${!x.full&&x.pre?`<div class="mp"><b>For Prelims</b><ul>${x.pre.map(t=>`<li>${E(t)}</li>`).join('')}</ul></div>`:''}${!x.full&&x.analysis?mfull(x):''}<div class="m">${gs(x.gs)}${x.full?`<a href="#i-${E(x.id)}">Read the full analysis</a>`:`${['Newspaper','Article','PPT'].includes(x.from)?`<span>${E(x.from)}</span>`:''}${(x.src||[]).map(r=>/^https:\/\//.test(r.u||'')?`<a href="${E(r.u)}" target="_blank" rel="noopener">${E(r.t)}</a>`:`<span>${E(r.t)}</span>`).join('')}`}</div></div></li>`;
const mtext=x=>x.full||!(x.pre||x.analysis)?'':'\n'+[x.background,...(x.analysis||[]).flatMap(a=>[a.h+':',...a.points.map(p=>'- '+p.b+': '+p.t)]),...(x.cases?['Case studies:',...[...x.cases.india,...x.cases.abroad].map(p=>'- '+p.b+': '+p.t)]:[]),...(x.pre?['For Prelims:',...x.pre.map(t=>'- '+t)]:[]),x.mq&&'Mains: '+x.mq.text].filter(Boolean).join('\n');
function monthView(){
  const m=mkey(),f=briefs[m]||{news:[]},all=[...issues.filter(i=>i.date.slice(0,7)==m).map(i=>({...i,text:i.summary,full:1})),...f.news].sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
  $('mth').textContent=`News of ${mname(m)}`;
  $('mchips').innerHTML=(idx.months||[]).map(x=>`<button data-month="${E(x)}" aria-pressed="${x==m}">${E(mname(x))}</button>`).join('');
  opts('mo-sub',all.map(x=>x.subject),'All subjects');
  const g=$('mo-gs').value,s=$('mo-sub').value,q=$('q-month').value.trim();
  mrows=all.filter(x=>(!g||x.gs.includes(g))&&(!s||x.subject==s)&&(!q||has([x.title,x.text,x.subject,x.gs,x.from||'',...(x.pre||[])],q)));
  $('mocount').textContent=(mrows.length?`${mrows.length} item${mrows.length==1?'':'s'}`:'Nothing matches. Try a shorter word or clear a filter.')+(f.partial?'. This month is covered only in part, because the site opened in December 2026.':'');
  $('mocopy').hidden=!mrows.length;
  const by=t=>mrows.filter(x=>mtier(x)==t),TT={main:'Main topics',snap:'Prelims snapshot',brief:'News in brief'};
  $('mochips')?.remove();$('mchips').insertAdjacentHTML('afterend',`<div class="chips" id="mochips" role="group" aria-label="Part of the month">${[['','Everything'],...Object.entries(TT)].map(([k,t])=>`<button data-tier="${k}" aria-pressed="${mt==k}">${t}${k?` (${by(k).length})`:''}</button>`).join('')}</div>`);
  $('molist').innerHTML=[...new Set(mrows.map(x=>x.subject))].sort().map(s=>{const g=Object.keys(TT).filter(t=>!mt||t==mt).map(t=>[t,by(t).filter(x=>x.subject==s)]).filter(r=>r[1].length);return g.length?`<section class="mo"><h2>${E(s)}</h2>${g.map(([t,r])=>`<p class="mt mt-${t}">${TT[t]}</p><ul>${r.map(mrow).join('')}</ul>`).join('')}</section>`:''}).join('');
}
// Check my copy loads its own script when it is first opened
let ckq=null;
const checkGo=()=>{checkView();if(ckq){const[l,q]=ckq;ckq=null;checkOpen(l,q)}};
const checkPage=()=>{if(window.checkView)return checkGo();const fail=()=>{$('v-check').innerHTML='<p>This page did not load. Check your connection and open it again.</p>'},add=(u,f)=>{const s=document.createElement('script');s.src=u;s.onload=f;s.onerror=fail;document.head.append(s)};add('mark.js',()=>add('check.js',checkGo))};
const V={check:checkPage,static:staticView,optional:optionalView,month:monthView,live:liveView,about:aboutView,prelims:prelimsView,mains:mainsView,today,issues:issuesView,bank:bankView,numbers:numbersView,saved:savedView};
async function route(move){
  if(!ready)return;
  let k=location.hash.slice(1);const mm=/^month(?:-(\d{4}-\d\d))?$/.exec(k);if(mm){if(mm[1]&&(idx.months||[]).includes(mm[1]))mon=mm[1];k='month';await loadMonth(mkey())}
  const ms=/^static-(\w+)$/.exec(k),mo=/^optional-([a-z-]+)$/.exec(k);if(ms){sp=gsy.some(p=>p.id==ms[1])?ms[1]:'';k='static'}if(mo){if(optl.some(o=>o.id==mo[1]))opi=mo[1];k='optional'}if(k=='optional')await loadOpt(opi);
  const isItem=/^[sibnml]-/.test(k),v=isItem?'item':V[k]?k:'today';
  if(k[0]=='s'&&isItem)await loadNote(k.slice(2));
  while(isItem&&k[0]!='s'&&!find(k)&&loaded<idx.days.length)await more();
  for(const s of['check','static','optional','today','month','live','about','prelims','mains','issues','bank','numbers','saved','item'])$('v-'+s).hidden=s!=v;
  isItem?itemView(k):V[v]();
  const cur=isItem?{s:stat.find(n=>'s-'+n.id==k)?.opt?'optional':'static',i:'issues',b:'bank',n:'numbers',m:'mains',l:'live'}[k[0]]:v;
  document.querySelectorAll('nav a,.name').forEach(a=>a.getAttribute('href')=='#'+cur?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  document.body.dataset.v=cur;badge();if(move)scrollTo(0,0);
}
const badge=()=>$('nsaved').textContent=saved.length||'';
async function more(){
  const ds=idx.days.slice(loaded,loaded+STEP);loaded+=ds.length;
  for(const r of await Promise.allSettled(ds.map(d=>get(`days/${d}.json`))))if(r.status=='fulfilled'){
    for(const i of r.value.issues||[])if(!issues.some(x=>x.id==i.id))issues.push(i);
    for(const b of r.value.bank||[])if(!bank.some(x=>x.id==b.id))bank.push(b);
    quiz.push(...(r.value.quiz||[]).filter(z=>z&&Array.isArray(z.options)&&z.options[z.answer]!=null));
    for(const p of r.value.prelims||[])if(!pre.some(x=>x.id==p.id))pre.push(p);
    for(const v of Object.values(r.value.live||{}))if(v?.id&&!lives.some(x=>x.id==v.id))lives.push(v);
    for(const m of r.value.mains||[])if(!mains.some(x=>x.id==m.id))mains.push(m);
  }
  lives.sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
  issues.sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
}
async function copy(t,done){t=TL(t);try{await navigator.clipboard.writeText(t);done('Copied')}catch{done('Copy was blocked. Select the text and copy it.')}}
addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.check){ckq=[d.check,d.q];location.hash='check';return}
  if(b.id=='lang'){lg=lg=='hi'?'en':'hi';store('aj-lang',lg);return boot(1)}
  if('gs'in d){paper=d.gs;today();$('arcade').querySelector(`[data-gs="${paper}"]`).focus({preventScroll:true})}
  else if(d.goTopic){topic=d.goTopic;type='';$('b-gs').value='';$('q-bank').value='';location.hash='bank'}
  else if('topic'in d){topic=d.topic===topic?'':d.topic;type='';shown=36;$('b-gs').value='';$('q-bank').value='';bankView();$('bcount').scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})}
  else if(b.id=='bmore'){shown+=36;bankView()}
  else if('type'in d){type=d.type;shown=36;bankView();$('types').querySelector(`[data-type="${type}"]`).focus()}
  else if(d.pq){pans[d.pq]=+d.n;try{localStorage.setItem('aj-prelims',JSON.stringify(pans))}catch{};const p=pre.find(x=>x.id==d.pq);prelimsView();const w=$('q-'+p.id);if(w){w.tabIndex=-1;w.focus({preventScroll:true})}}
  else if('tier' in d){mt=d.tier;monthView();$('mochips').querySelector(`[data-tier="${mt}"]`)?.focus()}
  else if(d.month){mon=d.month;$('mo-sub').value='';loadMonth(mon).then(()=>{monthView();$('mchips').querySelector(`[data-month="${mon}"]`)?.focus()})}
  else if(b.id=='mocopy')copy($('mth').textContent+'\n\n'+mrows.filter(x=>!mt||mtier(x)==mt).map(x=>`${x.date.length>7?fmt(x.date):mname(x.date)} | ${x.subject} | ${x.gs.join(', ')}\n${x.title}\n${x.text}${mtext(x)}`).join('\n\n'),t=>{b.textContent=t;setTimeout(()=>b.textContent='Copy this list',2500)});
  else if('pk'in d){pk=d.pk;pn=20;pracView();$('prch').querySelector(`[data-pk="${pk}"]`).focus()}
  else if(b.id=='prmore'){pn+=20;pracView()}
  else if('sec'in d){const t=$('sec'+d.sec);t.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});t.querySelector('h2').focus({preventScroll:true})}
  else if('cx'in d){const t=$('cx'+d.cx);t.open=true;t.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});t.querySelector('summary').focus({preventScroll:true})}
  else if('sp'in d){sp=d.sp;staticView();$('stp').querySelector(`[data-sp="${sp}"]`).focus()}
  else if('mp'in d){mp=d.mp;pn=20;mainsView();$('mpapers').querySelector(`[data-mp="${mp}"]`).focus()}
  else if(b.id=='preset'){pans={};try{localStorage.removeItem('aj-prelims')}catch{};prelimsView()}
  else if('go'in d){at+=+d.go;flip=0;spot();$('spot').querySelector(`[data-go="${d.go}"]`).focus()}
  else if('side'in d){flip=+d.side;held=true;play();spot();$('spot').querySelector(`[data-side="${flip}"]`).focus()}
  else if('hold'in d){held=!held;play();spot();$('spot').querySelector('[data-hold]').focus()}
  else if('opt'in d){picked=+d.opt;asked++;if(picked==quiz[qn].answer)score++;quizView();$('quiz').querySelector('[data-next]').focus()}
  else if('next'in d){qn=(qn+1)%quiz.length;picked=-1;quizView();$('quiz').querySelector('[data-opt]').focus()}
  else if(b.id=='tstop'){const p=$('tick').classList.toggle('off');document.documentElement.classList.toggle('still',p);b.setAttribute('aria-pressed',p);b.textContent=p?'Play':'Pause'}
  else if(d.save){const on=saved.includes(d.save);saved=on?saved.filter(x=>x!=d.save):[...saved,d.save];keep();badge();if(!$('v-saved').hidden)savedView();else{b.textContent=on?'Save to my notes':'Saved';b.setAttribute('aria-pressed',!on)}}
  else if(d.copy)copy(note(d.copy,find(d.copy)),m=>{b.textContent=m;setTimeout(()=>b.textContent='Copy as notes',2500)});
  else if(b.id=='copyall')Promise.all(saved.filter(k=>k[0]=='s').map(k=>loadNote(k.slice(2)))).then(()=>copy(saved.map(k=>[k,find(k)]).filter(x=>x[1]).map(x=>note(...x)).join('\n\n'),m=>$('copied').textContent=m));
  else if(b.id=='clear'){if(b.dataset.ok){saved=[];keep();badge();savedView();delete b.dataset.ok;b.textContent='Clear notes'}else{b.dataset.ok=1;b.textContent='Tap again to clear';setTimeout(()=>{delete b.dataset.ok;b.textContent='Clear notes'},4000)}}
  else if(b.id=='older')more().then(issuesView);
});
for(const i of['q-issue','f-gs','f-sub'])$(i).addEventListener('input',()=>ready&&issuesView());
for(const i of['q-month','mo-gs','mo-sub'])$(i).addEventListener('input',()=>ready&&monthView());
$('q-static').addEventListener('input',()=>ready&&staticView());
$('q-op').addEventListener('input',()=>ready&&optionalView());
$('op-s').addEventListener('change',e=>{$('q-op').value='';location.hash='optional-'+e.target.value});
for(const i of['p-sub','p-fmt'])$(i).addEventListener('input',()=>ready&&prelimsView());
for(const i of['q-bank','b-gs'])$(i).addEventListener('input',()=>ready&&bankView());
let lastK='';addEventListener('hashchange',()=>{const k=location.hash,same=/^#optional/.test(k)&&/^#optional/.test(lastK);lastK=k;route(!same)});
async function boot(again){
  const lb=$('lang');lb.disabled=true;
  if(again){clearInterval(timer);ready=false;loaded=0;issues=[];quiz=[];pre=[];lives=[];mains=[];opd={};kf=null;prac=null;for(const k in briefs)delete briefs[k];topic='';picked=-1;document.querySelectorAll('.tools select:not(#op-s)').forEach(x=>x.value='');document.querySelectorAll('.tools input').forEach(x=>x.value='')}
  try{
    await setLang().catch(()=>{lg='en';store('aj-lang','en');return setLang()});
    [idx,bank,nums,syl]=await Promise.all([get('index.json'),get('bank.json'),get('numbers.json'),get('syllabus.json')]);
    [stat,gsy,optl]=await Promise.all(['static/index.json','syllabus/gs.json','syllabus/optionals.json'].map(f=>get(f).catch(()=>[])));await more();get('live.json').then(d=>{atwork=d;liveView()}).catch(()=>{});get('quotes.json').then(d=>{qs=d.items||[];quoteDay()}).catch(()=>{});if(!again)tracker();prof=await get('profile.json').catch(()=>prof);ready=true;$('load').hidden=true;$('upd').textContent='Last updated '+fmt(idx.updated);ticker();examClock();await route();count();play();
    window.hlang?.();window.ckLang?.();
  }catch{$('load').hidden=false;$('load').textContent='The issues did not load. Check your connection and reload the page.'}
  lb.disabled=false;
}
boot();
// What the helper (help.js) may use
window.MM={$,E,T,hi:()=>lg=='hi',get,rich,calm,copy,loadNote,find,opts:()=>optl,nums:()=>nums,month:q=>{mt='';$('mo-sub').value='';$('mo-gs').value='';$('q-month').value=q;monthView()},bank:t=>{topic=t;type='';$('b-gs').value='';$('q-bank').value='';bankView()}};
}
// Ask Mimansa: the helper loads only when a reader opens it
{const b=document.createElement('button');b.id='hopen';b.type='button';b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v12H10l-5 4v-4H4z"/></svg>Ask Mimansa';document.body.append(b);
b.addEventListener('click',()=>{if(window.hopenReady)return window.hopen();b.disabled=true;const s=document.createElement('script');s.src='help.js';s.onload=()=>{window.hopenReady=1;b.disabled=false;window.hopen()};s.onerror=()=>{b.disabled=false;b.lastChild.textContent='Could not load. Tap again'};document.head.append(s)})}
