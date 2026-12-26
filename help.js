// Ask Mimansa: a helper that answers only from the content of this website, always with a link.
// It runs on the reader's device. Questions are not sent anywhere.
(()=>{
const {$,E,T,hi,get,rich,calm,copy,loadNote}=MM;
let hx=null,hf=null,hdf=null,hb=null,hv=null,hbusy=0,hrep=null,hlast=null;
const HST=new Set("a an the of in on at to for from by with and or but if is are was were be been being it its this that these those as not no nor so than then there here he she they them his her their we you i our your my me us who whom which what when where why how do does did done has have had can could may might must shall should will would about into over under after before between through during more most much many few some any all each every other another such only own same very also just even both either neither one two three four five first second third new old made make makes became become he's say says said while because until still never often always".split(' ')),
 HASK=new Set('explain tell give find show search need want please help meaning define definition discuss describe examine latest current recent information info detail details note notes topic about know regarding related upsc link data figure number statistic statistics fact india indian'.split(' ')),
 HAB={imr:'infant mortality rate',mmr:'maternal mortality ratio',tfr:'total fertility rate',gdp:'gdp growth',cpi:'retail inflation',npa:'gross npa banks',fdi:'fdi inflow',msme:'msme',lwe:'left-wing extremism naxal',naxal:'left-wing extremism naxal',naxalism:'left-wing extremism naxal',ec:'election commission',eci:'election commission',cec:'chief election commissioner election commission',dpsp:'directive principles',fr:'fundamental rights',fd:'fundamental duties',pil:'public interest litigation',cag:'comptroller auditor general',upsc:'union public service commission',pri:'panchayati raj',shg:'self-help groups',shgs:'self-help groups',ngo:'ngo civil society',ngos:'ngo civil society',rte:'right to education',rti:'right to information',nep:'national education policy',hdi:'human development index',ghi:'global hunger index',unsc:'un security council',un:'united nations',cad:'current account deficit',ucc:'uniform civil code',onoe:'one nation one election simultaneous',afspa:'armed forces special powers',pesa:'pesa gram sabha',jjm:'tap water jal jeevan',lac:'line of actual control china',loc:'line of control pakistan',fta:'trade agreement',ai:'artificial intelligence',ir:'international relations',nfhs:'nfhs stunting',ews:'economically weaker sections',sc:'scheduled castes',st:'scheduled tribes',obc:'backward classes',dbt:'direct benefit transfer',cop:'cop31 climate conference',caa:'citizenship amendment',nhrc:'national human rights commission',emperor:'emperor',pm:'prime minister',cm:'chief minister',mp:'members of parliament',isro:'space isro',rbi:'reserve bank rbi',gst:'gst',wto:'wto',who:'world health organization',iwt:'indus waters treaty'},
 HT={c:'Note',t:'Note',p:'Revision',a:'Model answer',i:'News analysis',m:'Mains question',l:'Live',q:'Prelims question',n:'Monthly news',b:'Value addition',f:'Key figure',y:'Syllabus topic'};
// The rules for Hindi words also stand in tools/hindi.py
const HSH=new Set('का की के को से में पर और या है हैं था थी थे हो होता होती होते हुआ हुई हुए कि यह ये वह वे इस उस इन उन इसका इसकी इसके उसका उसकी उसके इसे उसे जो जिस जिन तो भी ही न नहीं ने एक दो तक लिए साथ बाद पहले अपने अपनी अपना कर करना करने करता करती करते किया किए गया गई गए जाता जाती जाते रहा रही रहे सकता सकती सकते द्वारा बीच जब तब जहां वहां यहां क्या क्यों कैसे कौन कब कहां कुछ सभी हर अधिक बहुत लेकिन परंतु किंतु बताओ बताइए बताएं समझाओ समझाइए दीजिए चाहिए मुझे बारे विषय'.split(' '));
const hN=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u093c]/g,'').replace(/\u0901/g,'\u0902');
function hS(w){if(/^\d+$/.test(w)||w.length<4)return w;
  if(w>'\u0900')return w.replace(/(ियों|ियां|ाओं|ाएं|ुओं|ों|ें|ओं|एं|ी|ा|े|ि|ो|ु|ू)$/,'');
  if(w.endsWith('ies')&&w.length>4)w=w.slice(0,-3)+'y';else if(w.endsWith('sses'))w=w.slice(0,-2);else if(w.endsWith('s')&&!/(ss|us|is)$/.test(w))w=w.slice(0,-1);
  if(w.endsWith('ing')&&w.length>6)w=w.slice(0,-3);else if(w.endsWith('ed')&&w.length>5)w=w.slice(0,-2);
  if(w.endsWith('e')&&w.length>4)w=w.slice(0,-1);return w}
const hW=s=>(hN(s).replace(/['’]s/g,'').replace(/['’]/g,'').match(/[a-z0-9]+|[\u0900-\u0963\u0971-\u097f]+/g)||[]).filter(w=>!HST.has(w)&&!HSH.has(w)&&(w.length>1||/\d/.test(w))),hK=s=>hW(s).map(hS);
async function hload(){if(hx)return;const[a,b]=await Promise.all([get('search.json'),get('help.json')]);hf=b;hdf=new Map();
  hx=a.recs.map(([t,ti,sub,link,j,g,k,en])=>{const r={t,ti,sub,link,j,g,T:new Set(hK(ti+' '+(en||''))),S:new Set(hK(sub)),K:new Map(k.split(' ').map((w,i)=>[w,i]))};for(const w of new Set([...r.T,...r.S,...r.K.keys()]))hdf.set(w,(hdf.get(w)||0)+1);return r});
  for(const n of MM.nums())if(!hx.some(r=>r.link=='n-'+n.id))hx.push({t:'f',ti:n.label,sub:n.asof,link:'n-'+n.id,j:'',g:n.value+n.unit,T:new Set(hK(n.label)),S:new Set(),K:new Map()})}
// Small spelling mistakes: the nearest word that the website really uses
function hfix(w){if(hdf.has(w)||w.length<5||/\d/.test(w))return w;let best=null,bs=9;const lim=w.length>7?2:1;
  for(const[v,n]of hdf){if(Math.abs(v.length-w.length)>lim||v[0]!=w[0])continue;const p=Array.from({length:v.length+1},(_,i)=>i);let q=p;
    for(let i=1;i<=w.length;i++){const c=[i];for(let j=1;j<=v.length;j++)c[j]=Math.min(q[j]+1,c[j-1]+1,q[j-1]+(w[i-1]!=v[j-1]));q=c}
    const d=q[v.length]-Math.min(.5,Math.log(n+1)/20);if(q[v.length]<=lim&&d<bs){bs=d;best=v}}return best||w}
function hparse(s){const w=hW(s),o=[];for(const x of w){const e=HAB[x];if(e)hW(e).forEach(y=>o.push(hS(y)));else if(!HASK.has(x))o.push(hfix(hS(x)))}
  if(!o.length)w.forEach(x=>o.push(hfix(hS(x))));return[...new Set(o)]}
function hfind(s){const q=hparse(s);if(!q.length)return{q,r:[]};const N=hx.length,id=w=>Math.log(1+N/(hdf.get(w)||.3)),tot=q.reduce((a,w)=>a+id(w),0),ph=q.join(' ');
  const fig=/\b(how many|how much|rate|ratio|percent|percentage|number|figure|data|statistic|rank|index|share|total|size|amount|value|latest)\b|%|दर|अनुपात|प्रतिशत|कितन|संख्या|आ[ँं]कड|सूचकांक/i.test(s),ask=/\b(question|answer|model answer|pyq|write)\b|प्रश्न|उत्तर/i.test(s),nws=/\b(news|latest|recent|current|today|2026|month)\b/i.test(s);
  const r=[];for(const x of hx){let v=0,m=0,tm=0;for(const w of q){const i=id(w),k=x.K.get(w);let z=0;if(x.T.has(w)){z=6;tm+=i}else if(x.S.has(w))z=2.6;if(k!==undefined)z+=2.4*(1-k/140);if(z){v+=z*i;m+=i}}
    if(!m)continue;const c=m/tot;v*=c*c;if(tm)v*=1+.9*(tm/tot)*Math.min(1,(q.length+.6)/(x.T.size||1));if(q.length>1&&[...x.T].join(' ').includes(ph))v*=1.35;
    if(x.t=='f')v*=fig?1.7:q.length<3?.95:.7;if(x.t=='a'||x.t=='m')v*=ask?1.6:.62;if(x.t=='q')v*=ask?.9:.4;if(x.t=='y')v*=.3;if(x.t=='p')v*=.75;if(x.t=='n'||x.t=='i')v*=nws?1.35:.95;if(x.t=='t')v*=1.05;
    r.push({x,v,c})}
  return{q,fig,r:r.sort((a,b)=>b.v-a.v).slice(0,40)}}
// The best few sentences of a chapter for the words asked
async function hpass(x,q){let P=[];if(x.link.startsWith('s-')){const n=await loadNote(x.link.slice(2));if(!n)return x.g;if(/^cx/.test(x.j))P=n.concepts?.[+x.j.slice(2)]?.paras||[];else if(x.t=='t')P=[n.intro,...(n.concepts?.[0]?.paras||[])];else if(x.t=='a'){const a=(n.qa||[]).find(a=>a.q==x.ti);P=a?.paras||[a?.intro||x.g]}}
  if(!P.length)return x.g;let b=0,bs=-1;P.forEach((p,i)=>{const w=hK(p),set=new Set(w);let v=q.reduce((a,t)=>a+(set.has(t)?Math.log(1+hx.length/(hdf.get(t)||1)):0),0);if(!i)v*=1.12;if(v>bs){bs=v;b=i}});
  const S=P[b].match(/[^.?!।]+(?:[.?!।]+["”)*]*\s*|$)/g)||[P[b]];let k=0,ks=-1;S.forEach((t,i)=>{const set=new Set(hK(t)),v=q.filter(w=>set.has(w)).length-(i*.05);if(v>ks){ks=v;k=i}});
  k=Math.max(0,Math.min(k,S.length-3));let o='';for(let i=k;i<S.length&&o.length<430;i++)o+=S[i];return(k?'… ':'')+o.trim()+(k+1<S.length&&o.length<P[b].slice(P[b].indexOf(S[k])).length-2?' …':'')}
const hL=x=>/^[nbimlqy]$/.test(x.t)?x.sub:T(HT[x.t])+(hi()?', ':'. ')+x.sub;
const hA=(x,t)=>`<a href="#${E(x.link)}" data-hj="${E(x.j)}" data-ht="${x.t}">${E(t||x.ti)}</a>`;
function hsay(h,me){const d=document.createElement('div');d.className=me?'hm me':'hm';d.innerHTML=h;$('hlog').append(d);d.scrollIntoView({block:me?'end':'start',behavior:calm?'auto':'smooth'});return d}
const hchips=a=>`<div class="hc">${a.map(([t,v])=>`<button data-hq="${E(v||t)}">${E(t)}</button>`).join('')}</div>`;
const hfaq=s=>{const w=new Set(hW(s).filter(x=>!/^(website|site|mimansa|page|please)$/.test(x)).map(hS));let b=null,bs=0;for(const f of hf.faq){const k=new Set(hW(f.k).map(hS));let n=0;for(const x of w)if(k.has(x))n++;const v=n/Math.max(1,w.size);if(n&&v>bs){bs=v;b=f}}return[b,bs]};
const hfaqs=f=>`<p>${E(f.a)}</p>${f.l.length||f.tg?`<ul class="hl">${f.l.map(([t,l])=>`<li><a href="#${E(l)}" data-hj="">${E(t)}</a></li>`).join('')}${f.tg?`<li><a href="${E(hf.telegram)}" target="_blank" rel="noopener">Join the Telegram channel</a></li>`:''}</ul>`:''}`;
async function hans(s){
  const R=/\b(report|complain|complaint|grievance|mistake|error|wrong|incorrect|typo|broken|not (?:working|opening|loading)|doesn.?t (?:work|open|load)|bug|suggestion|suggest|feedback|contact|redress\w*|shikayat)\b/i,words=hW(s);
  if(/^नम(स्ते|स्कार)/.test(s.trim())||/^(hi|hii+|hello|hey|namaste|namaskar|good (morning|evening|afternoon))\b/i.test(s.trim())&&words.length<3)return hsay('<p>Hello. Which topic, figure or question are you looking for?</p>');
  if(/^(thanks|thank you|thankyou|ok|okay|great|nice)\b/i.test(s.trim())&&words.length<4)return hsay('<p>You are welcome. Ask me anything else you need for your preparation.</p>');
  if(/[\u0900-\u097F]/.test(s)&&!hi())return hsay('<p>हिन्दी में खोजने के लिए पहले पृष्ठ के ऊपर <b>हिन्दी</b> बटन दबाएँ, फिर यही प्रश्न पूछें।</p><p>To search in Hindi, first press the <b>हिन्दी</b> button at the top of the page.</p>');
  if(/गलती|ग़लत|गलत|त्रुटि|शिकायत|सुझाव/.test(s)&&(s.trim().split(/\s+/).length<4||/वेबसाइट|साइट|पृष्ठ|पेज|लिंक|मुझे/.test(s)))return hstart(s);
  if(R.test(s)&&(words.length<4&&!/\be-?mail\b/i.test(s)||/\b(this|the|your|site|website|page|link|answer|figure|note|there is|i want|i have|how (?:do|can|to))\b/i.test(s)&&!/\b(grievance redressal|error of|contact language)\b/i.test(s)))return hstart(s);
  const[f,fs]=hfaq(s);if(f&&fs>=.6&&(words.length>1||fs==1)&&/\b(you|website|site|mimansa|download|pdf|save|saved|update|updated|telegram|free|login|account|e-?mail|mail id|founder|arpit|practi[cs]e|mcq|quiz|test|optional|model answers?|monthly|magazine|how (?:do|can|to) (?:i|use)|sources?|verified|help|my copy|evaluat\w*|upload)\b|कॉपी|अपलोड|वेबसाइट|साइट|मीमांसा|डाउनलोड|पीडीएफ|सहेज|टेलीग्राम|निःशुल्क|मुफ्त|शुल्क|संस्थापक|ईमेल|मासिक|अभ्यास/i.test(s))return hsay(hfaqs(f));
  const{q,fig,r}=hfind(s),top=r[0];
  if(!top||top.c<.5){hlast=s;const near=r.slice(0,3);return hsay(`<p>I could not find a clear answer to this on Mimansa.</p>${near.length?`<p>The nearest pages are:</p><ul class="hl">${near.map(({x})=>`<li>${hA(x)}<small>${E(hL(x))}</small></li>`).join('')}</ul>`:''}<p>Try fewer or simpler words, or ask us to add the topic.</p>${hchips([['Ask us to add this topic','::add'],['Report a problem','::rep']])}`)}
  let h='';const F=r.filter(a=>a.x.t=='f'&&a.c>=(fig?.6:.8)&&a.v>top.v*.32).slice(0,3),used=new Set(F.map(a=>a.x));
  if(F.length&&(fig||top.x.t=='f'||F[0].v>top.v*.6))h+=`<ul class="hf">${F.map(({x})=>`<li><span>${E(x.ti)}</span><b>${E(x.g)}</b><small>${E(x.sub)}. ${hA(x,'Meaning and source')}</small></li>`).join('')}</ul>`;else used.clear();
  const M=r.find(a=>!used.has(a.x)&&a.x.t!='f'&&a.x.t!='y');
  if(M&&(M.c>=.5)){used.add(M.x);let p=M.x.g;try{p=await hpass(M.x,q)}catch{}h+=`<p class="ha">${rich(p)}</p><p class="hs">From: ${hA(M.x)}<small>${E(hL(M.x))}</small></p>`}
  const L=[],seen=new Set([M?.x.link+M?.x.j]),cnt={};for(const a of r){const x=a.x;if(used.has(x)||a.c<.5||a.v<top.v*.12||seen.has(x.link+x.j)||(cnt[x.t]||0)>1||x.t=='c'&&[...used].some(u=>u.link==x.link)&&(cnt.same=(cnt.same||0)+1)>1)continue;seen.add(x.link+x.j);cnt[x.t]=(cnt[x.t]||0)+1;L.push(x);if(L.length>4)break}
  if(L.length)h+=`<p class="hh">More on Mimansa</p><ul class="hl">${L.map(x=>`<li>${hA(x)}<small>${E(hL(x))}${x.t=='f'?': '+E(x.g):''}</small></li>`).join('')}</ul>`;
  hlast=s;hsay(h)}
// Reporting a problem. Nothing is sent until the student sends it.
const HK=[['A fact or figure is wrong','fact'],['A link or page does not work','page'],['Please add a topic','topic'],['Something else','other']];
function hstart(s){hrep={step:0,page:location.hash||'#today',said:s||''};hsay(`<p>I can help you report this. What is it about?</p><div class="hc">${HK.map(([t,k])=>`<button data-hr="${k}">${E(t)}</button>`).join('')}</div>`)}
function hkind(k,txt){if(!hrep)hrep={page:location.hash||'#today'};hrep.kind=HK.find(x=>x[1]==k)[0];hrep.step=1;
  hsay(`<p>${k=='topic'?'Which topic should we add? Write the paper and the topic.':k=='page'?'What did you open, and what happened?':'Please write what is wrong and, if you can, the correct fact with its source.'}</p><p>Do not write your phone number, address or other private details.</p>`);if(txt)hreport(txt);else $('hq').focus()}
function hreport(s){const id='M'+Date.now().toString(36).toUpperCase().slice(-6),pg=location.origin+location.pathname+hrep.page,ti=`${hrep.kind}: ${s.slice(0,70)}`,body=`Type: ${hrep.kind}\nReference: ${id}\nPage: ${pg}\n\n${s}`;hrep=null;
  const u=hf.report+'?title='+encodeURIComponent(ti)+'&body='+encodeURIComponent(body.slice(0,3500));
  hsay(`<p>Your report is ready. <b>It is not sent yet.</b> Choose how to send it:</p><pre>${E(body)}</pre><ul class="hl">${hf.email?`<li><a href="mailto:${E(hf.email)}?subject=${encodeURIComponent('Mimansa '+id+': '+ti)}&amp;body=${encodeURIComponent(body.slice(0,1500))}">Send it by email</a><small>Opens your mail app with the report filled in. If it does not open, copy the report and send it to <b>${E(hf.email)}</b>.</small></li>`:''}${hf.contact.map(c=>`<li><a href="${/^(https:\/\/|mailto:)/.test(c.u)?E(c.u):'#'}" target="_blank" rel="noopener">${E(c.t)}</a></li>`).join('')}<li><a href="${E(u)}" target="_blank" rel="noopener">Send it on GitHub</a><small>Opens a filled form. You need a free GitHub account, and everybody can read the report. You can follow the reply there.</small></li><li><button class="link" data-hcopy>Copy the report</button><small>Use it if you want to send it in another way.</small></li></ul><p>Reports are checked against the source. A confirmed mistake is corrected on the page itself.</p>`).dataset.body=body}
async function hask(s){s=s.trim();if(!s||hbusy)return;
  if(s=='::add'){hsay(E('Ask us to add this topic'),1);hrep={page:location.hash||'#today'};return hkind('topic',hlast)}
  if(s=='::rep'){hsay(E('Report a problem'),1);return hstart()}
  hsay(E(s),1);if(hrep?.step==1)return hreport(s);hrep=null;
  hbusy=1;const w=hsay('<p>Searching the website.</p>');try{await hload();w.remove();await hans(s)}catch{w.remove();hsay('<p>The search did not load. Check your connection and ask again.</p>')}hbusy=0}
// Open the page, then the exact place in it
async function hgo(a){const j=a.dataset.hj,t=a.dataset.ht;if(!j)return;if(innerWidth<760)hclose();
  for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,150));let e=null;
    if(t=='n'){if($('v-month').hidden||!$('molist').children.length)continue;MM.month(j);e=$('molist')}
    else if(t=='f'){if(!$('kfq')||$('v-numbers').hidden)continue;$('kfq').value=j;$('kfq').dispatchEvent(new Event('input'));e=$('kflist')}
    else if(t=='q')e=$('q-'+j)
    else if(t=='y'){if($('v-bank').hidden)continue;MM.bank(j);e=$('bcount')}
    else if(!$('v-item').hidden)e=$(j);
    if(e){if(e.tagName=='DETAILS')e.open=true;e.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'});return}}}
function hclose(){$('help').hidden=true;$('hopen').hidden=false;$('hopen').focus()}
function hopen(){let p=$('help');if(!p){p=document.createElement('section');p.id='help';p.setAttribute('role','dialog');p.setAttribute('aria-label','Ask Mimansa');
  p.innerHTML=`<header><div><strong>Ask Mimansa</strong><small>Answers come only from this website</small></div><button id="hx" aria-label="Close the helper">Close</button></header><div id="hlog" aria-live="polite"></div><form id="hform"><label for="hq">Your question</label><div><input id="hq" autocomplete="off" maxlength="300" placeholder="Topic, figure or problem"><button>Ask</button></div></form>`;
  document.body.append(p);
  hsay(`<p>Ask for any topic, figure, judgment, scholar or model answer. I search the whole website and give you the link.</p>${hchips([['Infant mortality rate'],['Rawls on justice'],['Ganga Water Treaty'],['Model answer on federalism'],['Report a problem','::rep']])}`);
  $('hform').addEventListener('submit',e=>{e.preventDefault();const v=$('hq').value;$('hq').value='';hask(v)});
  p.addEventListener('keydown',e=>{if(e.key=='Escape')hclose()});
  p.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;e.stopPropagation();
    if(b.id=='hx')hclose();else if('hq'in d)hask(d.hq);else if('hr'in d)hkind(d.hr);
    else if('hcopy'in d)copy(b.closest('.hm').dataset.body,m=>{b.textContent=m;setTimeout(()=>b.textContent='Copy the report',2500)});
    else if(b.tagName=='A'&&b.getAttribute('href')[0]=='#'&&b.getAttribute('href').length>1){if('#'+location.hash.slice(1)==b.getAttribute('href')&&d.hj)e.preventDefault();hgo(b);if(!d.hj&&innerWidth<760)hclose()}})}
  p.hidden=false;$('hopen').hidden=true;$('hq').focus({preventScroll:true});hload().catch(()=>{})}
window.hopen=hopen;window.hlang=()=>{hx=null;if(hopenReady&&$('help')&&!$('help').hidden)hload().catch(()=>{})};window.MMfind=s=>hload().then(()=>hfind(s));
})();
