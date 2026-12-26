// Check my copy: reads a written answer on the student's own device and marks it with what stands on Mimansa.
// The work is done by read.js (handwriting) and mark.js (marking). No answer and no photo leaves the device.
(()=>{
const {$,E,T,hi,get,calm,copy,loadNote,find}=MM;
// Last words of a question and what they ask for
const DW=[
 [/critically\s+(examine|evaluate|assess)|समालोचनात्मक|आलोचनात्मक परीक्षण/i,'Critically examine','Look closely at the claim, give its strong and its weak side with evidence, and end with a reasoned judgement.',['What the claim rests on','Points in its favour','Points against it, with evidence','Your own balanced judgement']],
 [/critically\s+(analy[sz]e|discuss|comment)|आलोचनात्मक विश्लेषण/i,'Critically analyse','Break the subject into its parts, show merits and defects of each, and give a judgement at the end.',['Parts of the issue','Merits','Defects or limits','Judgement and way ahead']],
 [/to what extent|how far|किस सीमा तक|कहाँ तक/i,'To what extent','Measure the claim. Say how much of it is true, where it stops being true, and why.',['Where the claim holds','Where it does not hold','What decides the difference','A measured verdict']],
 [/do you agree|are you in agreement|क्या आप सहमत/i,'Do you agree?','Take a clear position early, defend it with evidence, and answer the opposite view fairly.',['Your position','Reasons with evidence','The opposite view','Why your position still stands']],
 [/justify|substantiate|औचित्य|पुष्टि कीजिए/i,'Justify or substantiate','Accept the statement and prove it with facts, examples, cases and reports.',['Meaning of the statement','Three or four strong proofs','A limit, briefly','A closing line that confirms it']],
 [/compare|contrast|distinguish|differentiate|तुलना|अंतर स्पष्ट|विभेद/i,'Compare or distinguish','Set both sides against the same headings. A table or paired points work well.',['Common ground','Differences under the same headings','Why the differences matter','What each can learn from the other']],
 [/evaluate|assess|मूल्यांकन|आकलन/i,'Evaluate or assess','Judge the worth or success of something against a standard, using results and data.',['The aim or standard','What was achieved, with data','What fell short','Overall judgement and improvement']],
 [/examine|परीक्षण कीजिए|जाँच कीजिए/i,'Examine','Go below the surface: causes, working, effects and implications, with evidence.',['Context','Causes or working','Effects and implications','Conclusion from the evidence']],
 [/analy[sz]e|विश्लेषण/i,'Analyse','Divide the subject into parts and show how the parts are connected.',['Parts of the subject','How they are connected','Causes and effects','What follows from the analysis']],
 [/account for|give reasons|why (?:is|are|was|were|did|do|does|has|have)|कारण बताइए|क्यों/i,'Give reasons','Explain the causes, the most important first, and show how each led to the result.',['The fact to be explained','Main causes in order','Supporting evidence','Result or lesson']],
 [/elucidate|explain|clarify|स्पष्ट कीजिए|व्याख्या कीजिए|विशद/i,'Explain or elucidate','Make the idea clear: meaning, working and examples. Opinion comes last and is short.',['Meaning','How it works','Examples','Why it matters']],
 [/illustrate|with (?:suitable )?examples|उदाहरण/i,'Illustrate','Carry the answer by examples. Each main point needs at least one.',['The idea in one or two lines','Point with example','Point with example','What the examples show together']],
 [/trace|विकास का वर्णन|क्रमिक विकास/i,'Trace','Follow the development in order of time, with turning points and dates.',['Beginning','Turning points in order','Present position','Pattern in the change']],
 [/enumerate|list|identify|state |describe|bring out|highlight|वर्णन|उल्लेख|गिनाइए/i,'Describe or highlight','Give the main features clearly and in order, with facts.',['Short context','Main features, each with a fact','Significance','Closing line']],
 [/suggest|measures|way forward|सुझाव|उपाय/i,'Suggest','Offer practical steps, each tied to a problem you have named, with who should act.',['The problem in short','Steps that match each problem','Committee or best practice in support','Expected result']],
 [/comment|टिप्पणी/i,'Comment','Explain the statement, give your reasoned opinion and support it with evidence.',['Meaning of the statement','Reasons that support it','Reasons that qualify it','Your opinion']],
 [/\?/,'Direct question','Answer it in the first lines, then prove your answer.',['A direct answer','Reasons with evidence','The other side, if there is one','A closing line']],
 [/discuss|चर्चा कीजिए|विवेचन/i,'Discuss','Cover the subject from many sides, for and against, and close with a balanced view.',['Context','Different sides with evidence','Problems or limits','Balanced close and way ahead']]];
const TYP=[['gs1','GS Paper I'],['gs2','GS Paper II'],['gs3','GS Paper III'],['eth','GS Paper IV, theory'],['case','GS Paper IV, case study'],['essay','Essay'],['opt','Optional subject']];
// Optional subjects by the way they are answered. Every subject of the official list is covered; the rest are written in connected prose
const FAM={law:['law'],sci:['agriculture','animal-husbandry-and-veterinary-science','botany','zoology','medical-science','geology','chemistry','anthropology','psychology'],num:['mathematics','statistics','physics','civil-engineering','electrical-engineering','mechanical-engineering'],biz:['commerce-and-accountancy','economics','management'],geo:['geography']};
const SOLVE=[...FAM.num,...FAM.biz,'chemistry','geology','agriculture','geography','psychology'];
const fam=()=>st.t!='opt'?st.t:/-literature$/.test(st.o)?'lit':Object.keys(FAM).find(k=>FAM[k].includes(st.o))||'hum';
const solv=()=>st.t=='opt'&&st.s&&SOLVE.includes(st.o);
const lim=()=>st.t=='essay'?1100:st.m<=10?Math.round(st.m*15/10)*10:st.m<=15?250:st.t=='opt'?400:250;
// Segments of the marking and their share. The Commission publishes no marking scheme, so these are Mimansa's own
const SG0=['demand','intro','body','value','form','close'],
 SN={std:['Demand of the question','Introduction','Content, concepts and key words','Evidence and value addition','Flow and structure','Conclusion'],
  sol:['Understanding of the problem','Given data and principle','Method and working','Accuracy, units and diagrams','Neatness and order','Final result'],
  essay:['Understanding of the topic','Introduction','Range and depth of ideas','Examples, quotations and evidence','Flow, order and language','Conclusion']},
 SH={std:{10:[2,1,4,1,1,1],15:[2.5,1.5,6.5,2,1,1.5],20:[3.5,2,8.5,2.5,2,1.5]},sol:{10:[1.5,1.5,4,1.5,.5,1],15:[2,2,6,3,.5,1.5],20:[2.5,2.5,8.5,4,1,1.5]},essay:{125:[20,10,40,20,25,10]}};
const MAXP=64; // a full test booklet of 60 pages and a few more
const mode=()=>st.t=='essay'?'essay':solv()?'sol':'std',shares=()=>{const T=SH[mode()];if(T[st.m])return T[st.m];const b=mode()=='essay'?125:15,a=T[b].map(v=>Math.max(.5,Math.round(v*st.m/b*2)/2));a[2]=Math.max(.5,st.m-a.reduce((x,y,i)=>i==2?x:x+y,0));return a},names=()=>SN[mode()];
const ES=[['Essay topic','Find the question hidden in the topic, take a clear line on it, and carry that line through the whole essay.',['An opening scene, story or idea that leads to the topic','What the topic means, and your central line','Several sides: person, society, history, economy, polity, nature, technology, ethics','The strongest opposite view, and your reply','An end that returns to the opening']]],SO=[['Solve or derive','Write what is given, name the principle, show each step, and state the result with its unit.',['Given data and what is to be found','Principle or formula, with symbols explained','Steps in order','Result with unit and a quick check']]];
let st={q:'',m:15,t:'gs2',o:'psir',s:0,ref:null,text:'',all:0},job=null,pages=[],busy=0,stopped=0,res=null,recs=null;
const words=s=>(s.trim().match(/\S+/g)||[]).length;
const dir=q=>{if(st.t=='essay')return ES.map(x=>[0,...x]);if(solv())return SO.map(x=>[0,...x]);const P=parts(q),all=DW.filter(d=>P.some(p=>one(p).includes(d)));return all.slice(0,4)};
const one=q=>{let a=DW.filter(d=>d[0].test(q));if(/critically|आलोचनात्मक|समालोचनात्मक/i.test(q))a=a.filter(d=>!/^(Examine|Analyse|Evaluate or assess|Discuss|Comment)$/.test(d[1]));const w=a.filter(d=>d[1]!='Direct question');return(w.length?w:a).slice(0,2)};
const parts=q=>{const p=q.split(/(?=\([a-e]\)\s)/).map(s=>s.trim()).filter(s=>/^\([a-e]\)/.test(s));if(p.length>1)return p;const s=q.replace(/\s+/g,' ').match(/[^.?!।]+[.?!।]+["”]?/g)||[q];return s.map(x=>x.trim()).filter(x=>x.length>8)};
function view(){
  const v=$('v-check');if(v.dataset.on){ask();return}v.dataset.on=1;
  v.innerHTML=`<h1>Check my copy</h1><p>Upload the photos or PDF of your answer, or type it. It is read and marked on your own device with the notes, model answers, judgments and figures of Mimansa. Nothing is sent anywhere.</p>
  <ol class="ck">
  <li><h2>The question</h2>
    <div class="chips" role="group" aria-label="What do you want to check?"><button data-ck="one">One answer</button><button data-ck="all">Whole test copy, up to 60 pages</button></div>
    <label for="ck-q"><span id="ck-ql"></span><textarea id="ck-q" rows="3" maxlength="30000"></textarea></label>
    <label class="ckf2" id="ck-qfl" for="ck-qf">Or take the questions from a PDF of the question paper<input id="ck-qf" type="file" accept="application/pdf"></label><p id="ck-qm" role="status"></p>
    <details class="ckp" id="ck-pk"><summary>Or choose one from Mimansa</summary><label for="ck-s">Search the questions<input id="ck-s" type="search" autocomplete="off"></label><ul id="ck-l"></ul></details>
    <div class="tools two ckt"><label for="ck-t">Paper<select id="ck-t">${TYP.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label><label for="ck-m" id="ck-ml">Marks<select id="ck-m"></select></label></div>
    <label for="ck-o" id="ck-ol">Optional subject<select id="ck-o"></select></label><label class="ckx1" for="ck-n" id="ck-nl"><input type="checkbox" id="ck-n"> This is a numerical, proof or derivation</label>
    <div id="ck-d" role="status"></div></li>
  <li><h2>Your answer</h2>
    <label class="ckf" for="ck-f"><b>Add photos or a PDF</b><span>One photo for each page, in order, in good light.</span><input id="ck-f" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple></label><label class="ckx1" for="ck-fast"><input type="checkbox" id="ck-fast"> Quick reading: faster and lighter, with more mistakes</label><p id="ck-fm" role="status"></p><div id="ck-pg" class="ckpg"></div>
    <label for="ck-a" id="ck-al">Or type your answer<textarea id="ck-a" rows="9" maxlength="20000"></textarea></label><p id="ck-w"></p></li>
  <li><h2>The check</h2><div id="ck-go"></div><div id="ck-bar" hidden><i></i></div><p id="ck-msg" role="status"></p></li></ol><div id="ck-out" tabindex="-1"></div>`;
  $('ck-q').addEventListener('input',()=>{st.q=$('ck-q').value;st.ref=null;ask()});
  const O=MM.opts(),og=l=>O.filter(o=>!!o.lit==l).map(o=>`<option value="${E(o.id)}">${E(o.name)}</option>`).join('');$('ck-o').innerHTML=`<optgroup label="Subjects">${og(false)}</optgroup><optgroup label="Literature">${og(true)}</optgroup>`;
  $('ck-t').addEventListener('change',()=>{st.t=$('ck-t').value;st.ref=null;ask()});$('ck-o').addEventListener('change',()=>{st.o=$('ck-o').value;st.ref=null;ask()});$('ck-n').addEventListener('change',()=>{st.s=$('ck-n').checked?1:0;ask()});$('ck-m').addEventListener('change',()=>{st.m=+$('ck-m').value;ask()});
  $('ck-a').addEventListener('input',()=>{st.text=$('ck-a').value;ask()});
  $('ck-f').addEventListener('change',e=>add([...e.target.files]));$('ck-qf').addEventListener('change',e=>paper([...e.target.files]));
  $('ck-s').addEventListener('input',seek);
  v.addEventListener('click',click);try{const o=JSON.parse(localStorage.getItem('aj-copy')||'null');if(o?.B&&!job){job=o;job.old=1;st.all=1;st.t=o.t;st.o=o.o}}catch{}ask();ready();if(job)board();
}
function ready(){go()}
function go(){
  const e=$('ck-go');if(!e)return;const left=job&&job.A.some(a=>a.at&&!a.r);
  e.innerHTML=`<div class="row"><button data-ck="${st.all?'whole':'full'}"${busy?' disabled':''}>${st.all?left||pages.some(p=>p.r)&&!job?'Continue the marking':'Mark the whole copy':'Mark my copy'}</button>${busy?'<button class="quiet" data-ck="stop">Stop</button>':''}${job&&!busy?'<button class="quiet" data-ck="drop">Remove this copy</button>':''}</div>${AWAY?`<p class="warn"><span>Photos are read on the main website. A typed answer can be marked here.</span> <a href="${MAIN}" target="_blank" rel="noopener">Open the main website</a></p>`:''}<p>Photos, text and marks stay on this device. The first time, the reader is downloaded (about 120 MB, better on Wi-Fi). After that it is kept on the device.</p>${st.all?'<p>A copy of 60 pages takes about 10 to 40 minutes, depending on the device. Keep this page open. You can stop and continue.</p>':''}`;
}
function ask(){
  const M=st.t=='essay'?[125]:st.t=='case'?[20]:[10,15,20];if(!M.includes(st.m))st.m=M.length>1?15:M[0];const q=st.q.trim(),d=dir(q),L=lim(),w=words(st.text),P=parts(q),two=st.t!='essay'&&st.t!='case'&&P.length>1,al=!!st.all;document.querySelectorAll('#v-check .chips button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.ck=='all')==al));
  $('ck-ql').textContent=al?'Paste the question paper, one question on each line with its number and marks':'Write the question exactly as it was asked';for(const[i,h]of[['ck-qfl',!al],['ck-pk',al],['ck-ml',al],['ck-al',al],['ck-w',al]])$(i).hidden=h;go();
  $('ck-m').innerHTML=M.map(m=>`<option>${m}</option>`).join('');$('ck-ol').hidden=st.t!='opt';$('ck-nl').hidden=al||st.t!='opt'||!SOLVE.includes(st.o);$('ck-o').value=st.o;$('ck-n').checked=!!st.s;
  if($('ck-q').value!=st.q)$('ck-q').value=st.q;$('ck-m').value=st.m;$('ck-t').value=st.t;if($('ck-a').value!=st.text)$('ck-a').value=st.text;
  $('ck-d').innerHTML=al||q.length<8?'':`<div class="ans"><h3>What this question asks</h3>${two?`<ol>${P.map(p=>{const o=solv()?[]:one(p);return`<li>${E(p)}${o.length?`<br><strong>${o.map(x=>`<span>${x[1]}</span>`).join(', ')}:</strong> <span>${o[0][2]}</span>`:''}</li>`}).join('')}</ol>`:d.length?d.map(x=>`<p><strong><span>${x[1]}</span>:</strong> <span>${x[2]}</span></p>`).join(''):'<p>No direction word was found. Check that the question is complete.</p>'}${d.length?`<p><strong>A frame that fits:</strong></p><ul>${d[two&&!solv()?d.length-1:0][3].map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${solv()?'':`<p><strong>Length:</strong> <span>about ${L} words for ${st.m} marks</span></p>`}${st.ref?'<p>Your copy will also be compared with the model answer on Mimansa.</p>':''}</div>`;
  $('ck-w').textContent=w?solv()?`${w} words`:`${w} words of about ${L}`:'';
}
// ---- choosing a question
async function seek(){
  const s=$('ck-s').value.trim().toLowerCase();if(!recs)recs=(await get('search.json').catch(()=>({recs:[]}))).recs.filter(r=>r[0]=='a'||r[0]=='m');
  if(s.length<3)return $('ck-l').innerHTML='';const w=s.split(/\s+/),r=recs.filter(x=>{const t=(x[1]+' '+x[2]+' '+x[6]+' '+(x[7]||'')).toLowerCase();return w.every(y=>t.includes(y))}).slice(0,8);
  $('ck-l').innerHTML=r.map(x=>`<li><button class="link" data-ck="pick" data-l="${E(x[3])}" data-q="${E(x[1])}">${E(x[1])}</button><small>${E(x[2])}</small></li>`).join('')||'<li>Nothing matches. Try a shorter word.</li>';
}
async function pick(link,q){
  let c=null;if(link[0]=='m'){c=find(link);if(c){st.t=c.essay?'essay':c.paper=='GS4'?(c.case?'case':'eth'):({GS1:'gs1',GS2:'gs2',GS3:'gs3'}[c.paper]||'gs2');st.q=(c.case?c.case+'\n\n':'')+c.q}}
  else{const n=await loadNote(link.slice(2));c=(n?.qa||[]).find(a=>a.q==q);if(c){st.t=n.opt?'opt':n.gs=='GS4'?'eth':({GS1:'gs1',GS2:'gs2',GS3:'gs3'}[n.gs]||'gs2');if(n.opt)st.o=n.opt;st.s=0;st.q=c.q}}
  if(!c)return;st.m=[10,15,20,125].includes(+c.marks)?+c.marks:15;st.ref=c;st.link=link;
}
async function open(link,q){view();await pick(link,q);ask();$('ck-q').focus({preventScroll:true})}
// ---- photos and PDF pages, made smaller on the device
const script=u=>new Promise((y,n)=>{const s=document.createElement('script');s.src=u;s.onload=y;s.onerror=n;document.head.append(s)});
async function pdf(f,cb){
  if(!window.pdfjsLib){await script('lib/pdf.min.js');await script('lib/pdf.worker.min.js')}
  const d=await pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise;let n=0;
  for(let i=1;i<=Math.min(d.numPages,MAXP);i++){const p=await d.getPage(i),b=p.getViewport({scale:1}),v=p.getViewport({scale:1600/Math.max(b.width,1)}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise;p.cleanup();await cb(c);n++}d.destroy();return n}
async function pic(f,cb){const b=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,1600/b.width,2600/b.height),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close();await cb(c)}
const blob=c=>new Promise(r=>c.toBlob(r,'image/jpeg',.88));
const load=(f,cb)=>f.type=='application/pdf'||/\.pdf$/i.test(f.name)?pdf(f,cb):pic(f,cb);
async function add(fs){
  const m=$('ck-fm');let bad=0,over=0;job=null;drop();
  for(const f of fs){if(f.size>3e8){bad++;continue}
    try{await load(f,async c=>{if(pages.length>=MAXP){over=1;return}const t=document.createElement('canvas'),k=220/c.width;t.width=220;t.height=c.height*k;t.getContext('2d').drawImage(c,0,0,t.width,t.height);
      pages.push({b:await blob(c),u:c.toDataURL('image/jpeg',.7),t:t.toDataURL('image/jpeg',.6),land:c.height<c.width});c.width=c.height=1;m.textContent=`${T('Reading the pages.')} ${pages.length}`})}catch(e){console.warn(e);bad++}}
  $('ck-f').value='';m.textContent=bad?'One or more files could not be opened. Use clear JPG or PNG photos, or a PDF without a password.':over?`Only the first ${MAXP} pages were taken.`:pages.length?`${pages.length} pages added`:'';if(pages.length>8&&!st.all&&st.t!='essay'){st.all=1;ask()}thumbs();go()}
const thumbs=()=>{$('ck-pg').innerHTML=pages.map((p,i)=>`<figure><img src="${p.t}" alt="Page ${i+1} of your answer" loading="lazy"><figcaption><span>Page ${i+1}</span> <button class="link" data-ck="del" data-i="${i}">Remove</button></figcaption></figure>`).join('')};
const drop=()=>{try{localStorage.removeItem('aj-copy')}catch{}},store=()=>{if(job)try{localStorage.setItem('aj-copy',JSON.stringify({...job,old:undefined}))}catch{}};
async function paper(fs){const m=$('ck-qm');m.textContent='Reading the question paper.';try{if(!window.pdfjsLib){await script('lib/pdf.min.js');await script('lib/pdf.worker.min.js')}const d=await pdfjsLib.getDocument({data:await fs[0].arrayBuffer(),isEvalSupported:false}).promise;let o='';for(let i=1;i<=Math.min(12,d.numPages);i++){const c=await(await d.getPage(i)).getTextContent();let y=null;for(const t of c.items){if(y!==null&&Math.abs(t.transform[5]-y)>4)o+='\n';else if(o&&!/\s$/.test(o))o+=' ';o+=t.str;y=t.transform[5]}o+='\n'}
    const q=paperQ(o);if(q.length<2)throw 0;st.q=q.map(x=>`${x.no}. ${x.q} (${x.m})`).join('\n');m.textContent='The questions are in the box above. Please check them.';ask()}catch{m.textContent='No questions could be taken from this PDF. It may be a scan. Please paste or type them.'}$('ck-qf').value=''}

// The copy of the site on Claude cannot carry the reader's large files, so photos are read on the main website
const MAIN='https://arpit3371-hub.github.io/upsc-repository/#check',AWAY=/(^|\.)(claude\.(ai|com)|claudeusercontent\.com)$/.test(location.hostname);
// ---- the readers in the background. One on a phone, up to three on a computer
const phone=/Mobi|Android|iPhone|iPad/.test(navigator.userAgent),MAXW=phone?1:Math.max(1,Math.min(3,Math.floor((navigator.hardwareConcurrency||2)/2),(navigator.deviceMemory||8)>=8?3:(navigator.deviceMemory||8)>=4?2:1));
let W=[],seq=0;const wait=new Map();
function worker(i){if(W[i])return W[i];const w=new Worker('read.js');w.onmessage=({data:m})=>{const f=wait.get(m.id);if(!f)return;if(m.got)f.got?.(m.got);else if(m.line)f.line?.(m.line,m.of);else{wait.delete(m.id);m.e?f.n(Error(m.e)):f.y(m.r)}};w.onerror=e=>{for(const[k,f]of wait)if(f.w==w){wait.delete(k);f.n(Error('worker'))}};return W[i]=w}
const run=(i,msg,f={})=>new Promise((y,n)=>{const w=worker(i),id=++seq;wait.set(id,{...f,y,n,w});w.postMessage({...msg,id})});
const halt=()=>{stopped=1;W.forEach(w=>w?.terminate());W=[];for(const[k,f]of wait){wait.delete(k);f.n(Error('stop'))}};
const BIG={fast:14,careful:85,mini:23};let got={};
async function load1(what,say){if(got[what])return;let n=0;const mb=BIG[what];await run(0,{do:'ready',what},{got:v=>{n+=v;say(`${T('Getting the reader ready. This is needed only once.')} ${Math.min(mb,Math.round(n/1e6))} / ${mb} MB`)}});got[what]=1}
let data=null,dlang='';
// The site's knowledge in the language of the answer
async function know(h){const l=h?'hi':'en';if(data&&dlang==l)return data;const g=p=>fetch('content/'+(h?'hi/':'')+p).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>fetch('content/'+p).then(r=>r.json()));const[a,f,k]=await Promise.all([g('search.json'),fetch('content/facts.json').then(r=>r.json()),g('figures.json')]);MK.init(a.recs,f,k);dlang=l;return data={g,n:{}}}
const isH=t=>(t.match(/[\u0900-\u097f]/g)||[]).length>t.length*.3;
async function refer(q,h){const d=await know(h),note=async l=>d.n[l]??=await d.g('static/'+l.slice(2)+'.json').catch(()=>null);
  const{A,C}=MK.nearest(q,st.t,st.o,1);let a=st.ref&&!h&&q==st.ref.q?MK.fromAnswer(st.ref,st.link,st.ref.q):null;
  if(!a)for(const{r}of A){if(r.link[0]=='s'){const n=await note(r.link),c=(n?.qa||[]).find(x=>x.q==r.ti);if(c){a=MK.fromAnswer(c,r.link,r.ti);break}}else{const c=find(r.link);if(c&&(c.parts||c.paras)){a=MK.fromAnswer(c,r.link,r.ti);break}}}
  const L=[];for(const{r,s}of C)if(r.link[0]=='s'){const n=await note(r.link),c=/^cx/.test(r.j)?n?.concepts?.[+r.j.slice(2)]:null,p=c?c.paras:(n?.concepts||[]).flatMap(c=>c.paras.slice(0,2));if(p?.length)L.push({paras:p,link:r.link,ti:r.ti,w:s})}else if(r.link[0]=='i'){const i=find(r.link);if(i)L.push({paras:[...(i.facts||[]),i.thesis,i.antithesis,i.synthesis,...(i.analysis||[]).flatMap(a=>a.points.map(p=>'**'+p.b+'** '+p.t))].filter(Boolean),link:r.link,ti:r.ti,w:s*.9})}
  const n=L.length?MK.fromNotes(q,L):null;return a?MK.widen(a,n):n}
async function markOne(B,hand,say){
  const txt=B.map(p=>p.b.map(b=>b.t).join(' ')).join(' '),h=isH(txt),ref=solv()?null:await refer(st.q,h);let em=null;
  if(!h&&ref){try{await Promise.race([load1('mini',say),new Promise((_,n)=>setTimeout(()=>n(Error('slow')),90000))]);em=a=>run(0,{do:'embed',a})}catch(e){if(stopped)throw e;console.warn(e)}}
  const r=await MK.mark({q:st.q,m:st.m,t:st.t,o:st.o,solve:solv(),B,hand,ref,embed:em,dirs:dir(st.q).map(d=>d[1]),parts:st.t=='essay'||solv()?[]:parts(st.q),shares:shares(),lim:lim()});
  const L=B.flatMap(p=>p.b).filter(b=>b.c!==undefined);r.sure=L.length?L.reduce((a,b)=>a+b.c,0)/L.length:1;return r}
const why=e=>{const m=String(e?.message||e);return m=='stop'?'Stopped.':'The reader could not start or a page could not be read. Check your connection, close other tabs and try again. A typed answer always works.'};
const bar=(a,b)=>{$('ck-bar').hidden=!b;if(b)$('ck-bar').firstChild.style.width=100*a/b+'%'};
// Every page once; finished pages are kept
async function favs(){const o=new Set(),q=st.all?st.q:st.q;for(const w of (q.match(/[A-Za-z]{3,}/g)||[]))o.add(w.toLowerCase());try{const qs=st.all?paperQ(st.q).map(a=>a.q):[st.q];await know(false);for(const x of qs.slice(0,25)){const f=await refer(x,false);for(const p of f?.P||[])for(const w of (p.b+' '+p.t).match(/[A-Za-z]{4,}/g)||[])o.add(w.toLowerCase())}}catch(e){console.warn(e)}return[...o].slice(0,3000)}
async function readAll(say){const fav=await favs();
  const Q=pages.map((p,i)=>i).filter(i=>!pages[i].r),n=pages.length,t0=Date.now();let lines=0,done=n-Q.length;if(!Q.length)return;
  await load1('fast',say);let deep=!$('ck-fast').checked;if(deep)try{await load1('careful',say)}catch(e){if(stopped)throw e;console.warn(e);deep=false}
  const tell=()=>{const s=(Date.now()-t0)/1000,k=done-(n-Q0),left=k>0?s/k*(n-done):0;say(`${T('Reading the pages.')} ${done} / ${n}. ${lines} ${T('lines')}. ${left>90?`${T('Minutes left:')} ${Math.ceil(left/60)}.`:''}`);bar(done+.02,n)},Q0=Q.length;tell();
  const one=async i=>{if(i)await run(i,{do:'ready',what:'fast'}).then(()=>deep&&run(i,{do:'ready',what:'careful'}));for(let k;(k=Q.shift())!==undefined;){let l0=0;const r=await run(i,{do:'page',b:pages[k].b,deep,fav},{line:a=>{lines+=a-l0;l0=a;tell()}});pages[k].r=r.map(x=>({y:x.y,t:x.t,c:x.c}));done++;tell()}};
  await Promise.all(Array.from({length:Math.min(MAXW,Q.length)},(_,i)=>one(i)))}
const BL=()=>pages.map((p,i)=>({p:i+1,b:p.r||[]})),typed=()=>[{p:1,b:st.text.trim().split(/\n+/).filter(x=>x.trim()).map((t,i)=>({y:i,t}))}];
async function begin(f){if(busy)return;const m=$('ck-msg'),say=t=>m.textContent=t;busy=1;stopped=0;go();const lock=await navigator.wakeLock?.request('screen').catch(()=>null);try{await f(say);say('')}catch(e){console.warn(e);say(T(why(e))+(pages.some(p=>p.r)?' '+T('The work done so far is kept. Press the button to continue.'):''))}lock?.release?.();bar(0,0);busy=0;go()}
async function full(){
  if(st.q.trim().length<8){$('ck-msg').textContent='Write or choose the question first.';return $('ck-q').focus()}
  if(!pages.length&&words(st.text)<20){$('ck-msg').textContent='Add photos of your answer, or type at least 20 words.';return}
  await begin(async say=>{const P=pages.length>0;if(P)await readAll(say);say('Marking the answer.');const B=P?BL():typed();if(P&&words(B.map(p=>p.b.map(b=>b.t).join(' ')).join(' '))<8)throw Error('empty');res={r:await markOne(B,P,say),B:P?B:null};show()})}
// ---- a whole test copy
function paperQ(t){const o=[];for(const l of t.split(/\n+/)){const s=l.trim();if(!s)continue;const m=/^(?:Q(?:uestion)?\s*\.?\s*)?(\d{1,2}\s*(?:\(?[a-e]\)?)?|\([a-e]\))\s*[.):\-]*\s+(.{6,})$/i.exec(s);if(m){let no=m[1].replace(/\s+/g,'');if(/^\(/.test(no)&&o.length)no=(o.at(-1).no.match(/^\d+/)||[''])[0]+no;o.push({no,q:m[2]})}else if(o.length)o.at(-1).q+=' '+s;else o.push({no:'1',q:s})}
  return o.map(x=>{const m=/[([]?\s*(\d{1,3})\s*(?:marks?|अंक|m)?\s*[)\]]?\s*$/i.exec(x.q),v=m&&[5,10,12,15,20,25,50,125].includes(+m[1])&&/[([]|marks?|अंक/i.test(m[0])?+m[1]:0;return{no:x.no,q:v?x.q.slice(0,m.index).trim():x.q,m:v||(st.t=='essay'?125:15)}}).slice(0,40)}
const as=(a,f)=>{const k={q:st.q,m:st.m,t:st.t,ref:st.ref};Object.assign(st,{q:a.q,m:a.m,t:st.t=='eth'&&a.m==20?'case':st.t=='case'&&a.m<20?'eth':st.t,ref:null});const back=()=>Object.assign(st,k);let r;try{r=f()}catch(e){back();throw e}return r?.then?r.finally(back):(back(),r)};
// Which lines belong to which question: numbers written at the start of a line, and the words of the answer
async function share(A,B){
  await know(isH(B.map(p=>p.b.map(b=>b.t).join(' ')).join(' ')));const K=[];for(const a of A){const ref=await as(a,()=>refer(st.q,dlang=='hi')),w=new Map();for(const x of MK.qtok(a.q))w.set(x,MK.idf(x)*1.4);for(const p of ref?.P||[])for(const x of MK.tk(p.b+' '+p.t))if(!w.has(x))w.set(x,MK.idf(x)*.5);K.push(w)}
  const U=[];for(const p of B)p.b.forEach((b,i)=>U.push({p:p.p,i,t:b.t}));const n=A.length,N=U.length;if(!N)return;let S=new Float64Array(n),back=[];const num=A.map(a=>a.no.toLowerCase().replace(/[^0-9a-e]/g,''));
  U.forEach((u,k)=>{const T_=MK.uniq(MK.tk(MK.mend(u.t))),m=/^\s*(q|que|ques|question|a|an|ans|answer)?\s*[.:\-]*\s*\(?(\d{1,2})\s*[.):\-]*\s*\(?([a-e])?\)?(?=\W|$)/i.exec(u.t),mk=m?m[2]+(m[3]||'').toLowerCase():'',W_=T_.map(x=>K.reduce((c,w)=>c+(w.has(x)?1:0),0)),E_=new Float64Array(n);
    for(let j=0;j<n;j++){let v=0;T_.forEach((x,i)=>{const w=K[j].get(x);if(w)v+=w/W_[i]});E_[j]=v+(mk&&(num[j]==mk||!m[3]&&num[j].replace(/[a-e]/,'')==mk&&!/[b-e]/.test(num[j]))?(m[1]?14:2.5):0)}
    if(!k){S=E_;back.push(null);return}const top=S.indexOf(Math.max(...S)),B_=new Int16Array(n),V=new Float64Array(n);for(let j=0;j<n;j++){const stay=S[j],nx=j?S[j-1]-5:-1e9,far=S[top]-9;const b=Math.max(stay,nx,far);B_[j]=b==stay?j:b==nx?j-1:top;V[j]=b+E_[j]}S=V;back.push(B_)});
  let j=S.indexOf(Math.max(...S));const at=new Array(N);for(let k=N-1;k>=0;k--){at[k]=j;if(back[k])j=back[k][j]}
  A.forEach((a,j)=>{const I=at.map((x,k)=>x==j?k:-1).filter(k=>k>=0);a.at=null;if(!I.length)return;let b=[I[0],I[0]],c=b;for(const k of I.slice(1)){if(k-c[1]<=4)c[1]=k;else{if(c[1]-c[0]>b[1]-b[0])b=c;c=[k,k]}}if(c[1]-c[0]>b[1]-b[0])b=c;if(b[1]-b[0]<2&&N>20)return;a.at=[[U[b[0]].p,U[b[0]].i],[U[b[1]].p,U[b[1]].i]]})}
async function whole(){
  if(!job&&!pages.length){$('ck-msg').textContent='Add the photos or the PDF of the copy first.';return}
  const qs=paperQ(st.q);if(!job&&!qs.length){$('ck-msg').textContent='Paste the question paper first, one question on each line. The page needs it to know what was asked.';return $('ck-q').focus()}
  await begin(async say=>{if(!job){await readAll(say);say('Finding the questions and answers.');const B=BL();job={B,t:st.t,o:st.o,q:st.q,n:pages.length,A:qs};await share(job.A,B);store()}
    else{st.t=job.t;st.o=job.o}
    await each(say)})}
async function each(say){const n=job.A.filter(a=>a.at).length;board();for(const a of job.A)if(a.at&&!a.r){if(stopped)throw Error('stop');say(`${T('Marking the answers.')} ${job.A.filter(x=>x.r).length} / ${n}.`);bar(job.A.filter(x=>x.r).length,n);a.r=await as(a,()=>markOne(cut(a),true,say));store();board()}board()}
const KI={good:['✓','Good'],error:['✗','Error'],vague:['?','Make it exact'],add:['+','Add here'],language:['≈','Language']},kd=k=>KI[k]?k:'vague';
const half=n=>Math.round(n*2)/2,arr=a=>Array.isArray(a)?a:[],say=x=>Array.isArray(x)?x.filter(v=>v!==''&&v!=null).map(v=>`<span>${say(v)}</span>`).join(' '):E(typeof x=='string'||typeof x=='number'?x:'');
const note=(x,i,k)=>`<li id="ckr${k}${i}" class="k-${kd(x.kind)}"><b class="kn">${i+1}</b><div><strong>${KI[kd(x.kind)][1]}</strong>${x.quote?`<q>${say(x.quote)}</q>`:''}<p>${say(x.note)}</p></div></li>`;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const spot=x=>x.y===undefined||!pages.length?{}:{pg:(x.page||1)-1,top:cl(+x.y||0,1.5,98)};
const foot='<p class="usrc">The marks are worked out by a program from the notes and model answers of Mimansa. It compares ideas, facts and structure. It does not understand an answer as a person does, and it can misread handwriting. The UPSC does not publish its marking scheme, so this is a guide and not an official score. Show important answers to a teacher as well.</p>';
const SURE=.7;
const OUT=e=>e.seg.reduce((a,s)=>a+(s.skip?0:s.max),0);
function show(){
  const{r,B}=res,e=score(r),out=OUT(e);
  $('ck-out').innerHTML=`<section class="ckr"><div class="ckh"><div class="ckm"><b>${e.tot}</b><span>out of ${out}</span></div><div><h2>${band(e.tot/out*100)}</h2><p>${say(r.overall)}</p>${out<st.m?`<p class="warn">Only a part of the ${st.m} marks could be given here. The rest needs a teacher.</p>`:''}</div></div>${report(r,B,'')}<div class="row"><button data-ck="pdf">Download the checked copy</button><button class="quiet" data-ck="copy">Copy the marking</button><button class="quiet" data-ck="new">Check another answer</button></div>${foot}</section>`;
  $('ck-out').focus({preventScroll:true});$('ck-out').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})}
// Everything below the total, for one answer. k keeps the numbers of several answers apart
function report(r,B,k){
  const sol=solv(),es=st.t=='essay',{seg}=score(r),L=lim(),R=arr(r.remarks).slice(0,24).map((x,i)=>({...x,i,...spot(x)}));
  const li=(a,f)=>`<ul class="pts2">${a.map(f).join('')}</ul>`,site=x=>x.l?`<small><a href="#${E(x.l)}">Read more on Mimansa</a></small>`:'';
  let sheet='';
  const ink=B&&B.some(p=>pages[p.p-1]?.u);
  if(ink){sheet=pages.map((p,i)=>{if(B&&!B.some(q=>q.p==i+1))return'';const on=R.filter(x=>x.pg===i).sort((a,b)=>a.top-b.top);for(let k=1;k<on.length;k++)if(on[k].top-on[k-1].top<3.4)on[k].top=on[k-1].top+3.4;
    return`<div class="ckc"><figure><img src="${p.u}" alt="Page ${i+1} of your answer, marked" loading="lazy">${on.map(x=>`<a class="pin k-${kd(x.kind)}" style="top:${Math.min(99,x.top).toFixed(1)}%" href="#ckr${k}${x.i}" data-ck="pin" data-i="${k}${x.i}" aria-label="Remark ${x.i+1}">${KI[kd(x.kind)][0]}<sup>${x.i+1}</sup></a>`).join('')}</figure><ol class="ckn">${on.map(x=>note(x,x.i,k)).join('')||'<li class="no">No remark on this page.</li>'}</ol></div>`}).join('')}
  else{let t=E(B?B.map(p=>p.b.map(b=>b.t).join('\n')).join('\n'):st.text.trim());R.forEach(x=>{const q=E(String(x.quote||'').trim());if(q.length<4)return;const at=t.toLowerCase().indexOf(q.toLowerCase());if(at<0||t.slice(at,at+q.length).includes('<')||/<mark[^>]*>[^<]*$/.test(t.slice(0,at)))return;t=t.slice(0,at)+`<mark class="k-${kd(x.kind)}">${t.slice(at,at+q.length)}<sup>${x.i+1}</sup></mark>`+t.slice(at+q.length)});
    sheet=`<div class="ckc"><div class="ckx" data-en>${t.split(/\n+/).map(p=>`<p>${p}</p>`).join('')}</div><ol class="ckn">${R.map(x=>note(x,x.i,k)).join('')}</ol></div>`}
  const D=r.directive||{},FO={yes:'Followed',partly:'Partly followed',no:'Not followed'},CO={full:'Covered',partial:'Partly covered',missing:'Missing'};
  return`${k?`<p>${say(r.overall)}</p>`:''}
  ${B&&r.sure<SURE?`<p class="warn" data-sure="${r.sure.toFixed(2)}">Much of this handwriting could not be read well, so the marks are not reliable yet and are probably too low. Correct the text under “What was read from your handwriting” and mark again.</p>`:B?`<i hidden data-sure="${r.sure.toFixed(2)}"></i>`:''}
  <h2>Marks by segment</h2><table class="ckg"><tbody>${seg.map(s=>`<tr><th scope="row">${s.n}</th><td>${s.skip?'–':`<b>${s.got}</b> / ${s.max}<i><u style="width:${s.got/s.max*100}%"></u></i>`}</td><td>${say(s.note)}</td></tr>`).join('')}</tbody></table>
  <h2>Demand of the question</h2><p><strong><span>${FO[D.followed]||'Direction word'}</span>:</strong> ${dir(st.q).map(d=>`<span>${d[1]}</span>`).join(', ')}</p><p>${say(D.note)}</p>${li(arr(r.parts),p=>`<li class="c-${CO[p.covered]?p.covered:'partial'}"><strong><span>${CO[p.covered]||CO.partial}</span>:</strong> <b>${say(p.ask)}</b> <span>${say(p.note)}</span></li>`)}${sol?'':`<p><strong>Length:</strong> <span>${say(r.words)} words, the guide is ${es?'1,000 to 1,200':L}</span></p>`}
  <h2>Remarks on your copy</h2>${sheet}${ending(r)}
  ${arr(r.missing).length?`<h2>Points you could add</h2>${li(arr(r.missing),x=>`<li>${x.b?`<strong>${say(x.b)}.</strong> `:''}<span>${say(x.t)}</span> ${site(x)}</li>`)}`:''}
  ${arr(r.value).length?`<h2>Value addition for this answer</h2>${li(arr(r.value),x=>`<li><strong>${say(x.b)}.</strong> <span>${say(x.t)}</span> ${site(x)}</li>`)}`:''}
  ${r.better?.intro||r.better?.close?`<h2>How the model answer begins and ends</h2><div class="ans">${r.better.intro?`<p><strong>Introduction:</strong> <span>${say(r.better.intro)}</span></p>`:''}${r.better.close?`<p><strong>Conclusion:</strong> <span>${say(r.better.close)}</span></p>`:''}</div>`:''}
  ${r.from?`<p class="usrc"><span>${r.from.kind=='answer'?'Compared with this model answer:':'Compared with this chapter:'}</span> <a href="#${E(r.from.link)}">${E(r.from.ti)}</a></p>`:''}
  ${r.keys?.used?.length||r.keys?.add?.length?`<h2>Key words</h2>${r.keys.used.length?`<p><strong>Used:</strong> <span>${r.keys.used.map(E).join(', ')}</span></p>`:''}${r.keys.add.length?`<p><strong>Could be added:</strong> <span>${r.keys.add.map(E).join(', ')}</span></p>`:''}`:''}
  <h2>For your next answer</h2><ol class="pts">${arr(r.next).slice(0,5).map(x=>`<li>${say(x)}</li>`).join('')}</ol>
  ${B?`<details class="ckp"><summary>What was read from your handwriting</summary><p>Correct wrong words here and mark again. Better text gives fairer marks.</p>${B.map(p=>`<label>Page ${p.p}<textarea data-tr="${p.p}" rows="8">${E(p.b.map(b=>b.t).join('\n'))}</textarea></label>`).join('')}<div class="row"><button class="quiet" data-ck="again" data-i="${E(k)}">Mark again with these corrections</button></div></details>`:''}
`}
const cut=a=>job.B.filter(p=>p.p>=a.at[0][0]&&p.p<=a.at[1][0]).map(p=>({p:p.p,b:p.b.filter((_,i)=>(p.p>a.at[0][0]||i>=a.at[0][1])&&(p.p<a.at[1][0]||i<=a.at[1][1]))}));
const score=r=>{const sh=shares(),es=st.t=='essay',seg=SG0.map((id,i)=>{const g=arr(r.segments).find(s=>s?.id==id)||{};return{id,n:names()[i],max:sh[i],got:Math.max(0,Math.min(sh[i],half(+g.got||0))),note:g.note,skip:!!g.skip}});return{seg,tot:seg.reduce((a,s)=>a+(s.skip?0:s.got),0)}};
// The closing remark, as a teacher writes it under the answer
const last=r=>{const s=id=>arr(r.segments).find(x=>x.id==id)?.note,tail=x=>Array.isArray(x)?x:[x];return[...arr(r.overall),...tail(s('body')).filter(x=>/^(The concepts|Few key|The answer desc|The key words)/.test(x)),...tail(s('form')).filter(x=>/^(The answer flows|The flow|The points stand)/.test(x))]},
  adds=r=>[...arr(r.missing).slice(0,4),...arr(r.value).slice(0,2)];
const ending=r=>{const A=adds(r),K=r.keys?.add||[];return`<div class="ckend"><h3>Closing remark</h3><p>${last(r).map(x=>`<span>${say(x)}</span>`).join(' ')}</p>${A.length?`<h3>Add these points</h3><ul>${A.map(x=>`<li>${x.b&&!String(x.t).startsWith(x.b)?`<span>${say(x.b)}</span>: `:''}<span>${say(x.t)}</span></li>`).join('')}</ul>`:''}${K.length?`<h3>Add these key words</h3><p>${K.map(E).join(', ')}</p>`:''}</div>`};
// The checked copy as a PDF: every page with the remarks written beside it, then a sheet with marks and points for each answer. Made on the device
async function checked(tell){
  tell('Writing the remarks.');await Promise.all(['24px Pen','24px Pen'].map((f,i)=>document.fonts.load(f,i?'अक':'Aa')));
  const W=1500,PW=1000,RED='#b0121c',COL={good:'#13713a',error:RED,vague:RED,add:'#0b4c94',language:'#6a3d9a'},tr=x=>Array.isArray(x)?x.map(tr).join(' '):T(String(x??'')),out=[],m=document.createElement('canvas').getContext('2d');
  const wrap=(t,w,f)=>{m.font=f;const L=[];let l='';for(const x of String(t).split(/\s+/)){if(l&&m.measureText(l+' '+x).width>w){L.push(l);l=x}else l=l?l+' '+x:x}if(l)L.push(l);return L};
  const sheet=(h)=>{const c=document.createElement('canvas');c.width=W;c.height=Math.ceil(h);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,h);g.textBaseline='alphabetic';return[c,g]},keep=async c=>{out.push({w:c.width,h:c.height,d:new Uint8Array(await(await new Promise(r=>c.toBlob(r,'image/jpeg',.82))).arrayBuffer())});c.width=c.height=1};
  const ANS=st.all?job.A.filter(a=>a.r).map(a=>as(a,()=>({r:a.r,e:score(a.r),q:a.q,no:a.no,B:cut(a)}))):[{r:res.r,e:score(res.r),q:st.q.trim(),no:'',B:res.B}],bodies=ANS.map(a=>arr(a.r.remarks).slice(0,24).map(x=>({...x,...spot(x),a})));
  // remarks in the margin: each at its line, pushed down when the one above needs room
  const margin=(R,H)=>{let y=20;const f='25px Pen, cursive';return R.sort((a,b)=>a.top-b.top).map(x=>{const L=wrap(tr(x.note),W-PW-70,f),at=Math.max(y,x.top/100*H-6);y=at+34*L.length+42;return{x,L,at,end:y}})};
  const ink=(g,N,H)=>{let was=-99;for(const{x,L,at}of N){const c=COL[kd(x.kind)],py=Math.max(x.top/100*H,was+36);was=py;g.strokeStyle=g.fillStyle=c;g.lineWidth=2.5;g.beginPath();g.moveTo(PW-34,py);g.quadraticCurveTo(PW,py,PW+22,at+22);g.stroke();
      g.font='bold 34px sans-serif';g.lineWidth=5;g.beginPath();const k=kd(x.kind);if(k=='good'){g.moveTo(PW-72,py-2);g.lineTo(PW-60,py+13);g.lineTo(PW-36,py-20);g.stroke()}else if(k=='error'){g.moveTo(PW-66,py-13);g.lineTo(PW-42,py+13);g.moveTo(PW-42,py-13);g.lineTo(PW-66,py+13);g.stroke()}else g.fillText(k=='add'?'+':k=='language'?'~':'?',PW-62,py+12);
      g.font='bold 20px sans-serif';g.fillText(T(KI[k][1]),PW+30,at+24);g.font='25px Pen, cursive';L.forEach((l,i)=>g.fillText(l,PW+30,at+56+i*34))}};
  const used=pages.length?pages.map((p,i)=>i).filter(i=>ANS.some(a=>a.B?.some(q=>q.p==i+1))):[];
  if(used.length&&ANS[0].B)for(const i of used){tell(`${T('Page')} ${i+1} / ${pages.length}`);const im=await createImageBitmap(pages[i].b),H=im.height*PW/im.width,N=margin(bodies.flat().filter(x=>x.pg===i),H),[c,g]=sheet(Math.max(H,(N.at(-1)?.end||0)+20));g.drawImage(im,0,0,PW,H);im.close();g.strokeStyle='#d8b4b6';g.lineWidth=2;g.beginPath();g.moveTo(PW+8,0);g.lineTo(PW+8,c.height);g.stroke();ink(g,N,H);await keep(c)}
  else for(const[j,a]of ANS.entries()){ // a typed answer: the text on the left
    const t=a.B?a.B.map(p=>p.b.map(b=>b.t).join('\n')).join('\n'):st.text.trim(),f='25px Georgia, serif',P=t.split(/\n+/).map(p=>wrap(p,PW-130,f)),H=P.reduce((x,p)=>x+p.length*42+22,80);let y=70;const Y=[];P.forEach(p=>{p.forEach(l=>{Y.push([l,y]);y+=42});y+=22});
    const R=bodies[j].map(x=>{const q=String(x.quote||'').toLowerCase().split(/\s+/).slice(0,4).join(' '),all=Y.map(l=>l[0]).join(' ').toLowerCase();let at=all.indexOf(q),k=0;for(;k<Y.length-1&&at>Y[k][0].length;k++)at-=Y[k][0].length+1;return{...x,top:(Y[Math.min(k,Y.length-1)][1]-8)/H*100}}),N=margin(R,H),[c,g]=sheet(Math.max(H,(N.at(-1)?.end||0)+20));g.fillStyle='#1a1a1a';g.font=f;Y.forEach(([l,y])=>g.fillText(l,40,y));ink(g,N,H);await keep(c)}
  for(const a of ANS){const o=[],put=(t,f,c,x=60,w=W-120,lh=36,gap=0)=>{for(const l of wrap(t,w,f))o.push([l,f,c,x,lh]);if(gap)o.push(['','',c,x,gap])},h=t=>put(T(t),'bold 28px sans-serif','#1a1a1a',60,W-120,44),pen='27px Pen, cursive',tot=a.e.tot,mx=OUT(a.e);
    put((a.no?a.no+'  ':'')+a.q,'bold 28px Georgia, serif','#1a1a1a',60,W-420,40,30);while(o.reduce((x,l)=>x+l[4],0)<190)o.push(['','','',0,20]);
    if(a.B&&a.r.sure<SURE)put(T('Much of this handwriting could not be read well, so the marks are not reliable yet and are probably too low.'),'bold 24px sans-serif',RED,60,W-120,34,24);
    h('Marks by segment');a.e.seg.forEach(s=>put(`${T(s.n)}:  ${s.skip?'–':s.got+' / '+s.max}`,'25px sans-serif','#1a1a1a',60,W-120,38));o.push(['','','',0,22]);
    h('Closing remark');put(last(a.r).map(tr).join(' '),pen,RED,60,W-120,40,22);
    const M=[...arr(a.r.missing),...arr(a.r.value)];if(M.length){h('Add these points');M.forEach(x=>put('+  '+(x.b&&!String(x.t).startsWith(x.b)?tr(x.b)+': ':'')+tr(x.t),pen,COL.add,60,W-120,38,8));o.push(['','','',0,16])}
    if(a.r.keys?.add?.length){h('Add these key words');put(a.r.keys.add.join(', '),pen,COL.add,60,W-120,40,22)}
    if(arr(a.r.next).length){h('For your next answer');arr(a.r.next).forEach((x,i)=>put(`${i+1}.  ${tr(x)}`,pen,RED,60,W-120,38,6))}
    put(T('The marks are worked out by a program and are a guide, not an official score.')+' Mimansa: Where Inquiry Meets UPSC, by Arpit Jain','20px sans-serif','#666',60,W-120,30);
    const H=o.reduce((x,l)=>x+l[4],0)+130,[c,g]=sheet(H);let y=80;for(const[t,f,cl,x,lh]of o){if(t){g.font=f;g.fillStyle=cl;g.fillText(t,x,y)}y+=lh}
    g.strokeStyle=g.fillStyle=RED;g.lineWidth=6;g.beginPath();g.ellipse(W-190,130,120,88,-.08,0,7);g.stroke();g.textAlign='center';g.font='58px Pen, cursive';g.fillText(`${tot} / ${mx}`,W-190,150);await keep(c)}
  const F=bind(out),u=URL.createObjectURL(F),l=document.createElement('a');l.href=u;l.download='checked-copy.pdf';document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);window.ckFile=F}
// A plain PDF with one picture on each page
function bind(I){const enc=new TextEncoder(),P=[],at=[];let n=0;const w=x=>{const b=typeof x=='string'?enc.encode(x):x;P.push(b);n+=b.length},ob=(i,f)=>{at[i]=n;w(i+' 0 obj\n');f();w('\nendobj\n')};w('%PDF-1.4\n');ob(1,()=>w('<</Type/Catalog/Pages 2 0 R>>'));ob(2,()=>w(`<</Type/Pages/Count ${I.length}/Kids[${I.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`));
  I.forEach((p,i)=>{const k=3+i*3,W=720,H=(W*p.h/p.w).toFixed(1),s=`q ${W} 0 0 ${H} 0 0 cm /I Do Q`;ob(k,()=>w(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</I ${k+1} 0 R>>>>/Contents ${k+2} 0 R>>`));ob(k+1,()=>{w(`<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.d.length}>>\nstream\n`);w(p.d);w('\nendstream')});ob(k+2,()=>w(`<</Length ${s.length}>>\nstream\n${s}\nendstream`))});
  const x=n,c=3+I.length*3;w(`xref\n0 ${c}\n0000000000 65535 f \n${Array.from({length:c-1},(_,i)=>String(at[i+1]).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${c}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(P,{type:'application/pdf'})}
const band=pc=>pc>=59?'Outstanding':pc>=54?'Very good':pc>=46?'Good':pc>=30?'Average, can improve':'Needs more work';
function board(){
  if(!job?.A)return;const o=$('ck-out'),op=[...o.querySelectorAll('details[data-a][open]')].map(d=>d.dataset.a),A=job.A,E1=A.map(a=>a.r?as(a,()=>{const e=score(a.r);return{...e,out:OUT(e)}}):null),done=A.reduce((x,a,i)=>x+(a.r?E1[i].out:a.at?0:a.m),0),tot=E1.reduce((x,e)=>x+(e?.tot||0),0),pend=A.some(a=>a.at&&!a.r),np=job.n;
  // the pattern of the whole copy: which segment earns and which loses, over all answers
  const G={};E1.forEach(e=>e?.seg.forEach((g,i)=>{if(!g.skip){const x=G[i]??={n:g.n,g:0,m:0};x.g+=g.got;x.m+=g.max}}));const P=Object.values(G).map(x=>({...x,v:x.g/x.m})).sort((a,b)=>b.v-a.v),tips={};A.forEach(a=>arr(a.r?.next).forEach((t,i)=>tips[t]=(tips[t]||0)+3-i));const plan=Object.entries(tips).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]),miss=A.filter(a=>!a.at);
  const sel=(i,k,v)=>`<select data-map="${i}" data-k="${k}" aria-label="${k?'Last page':'First page'}"><option value="">–</option>${Array.from({length:np},(_,p)=>`<option${v==p+1?' selected':''}>${p+1}</option>`).join('')}</select>`;
  o.innerHTML=`<section class="ckr"><div class="ckh"><div class="ckm"><b>${tot}</b><span>out of ${done}</span></div><div><h2>${pend?'Marking goes on':band(tot/Math.max(1,done)*100)}</h2><p><span>${A.length-miss.length} of ${A.length} questions attempted</span></p></div></div>
  ${!pend&&P.length?`<h2>The copy as a whole</h2><table class="ckg"><tbody>${P.map(x=>`<tr><th scope="row">${x.n}</th><td><b>${x.g}</b> / ${x.m}<i><u style="width:${x.v*100}%"></u></i></td><td></td></tr>`).join('')}</tbody></table>${plan.length?`<h3>What to work on first</h3><ol class="pts">${plan.map(x=>`<li>${say(x)}</li>`).join('')}</ol>`:''}`:''}
  <h2>Marks by question</h2><p>Check the pages of each answer. If a page number is wrong, change it and press the button below the table.</p><div class="scroll"><table class="ckq"><thead><tr><th>Question</th><th>Pages</th><th>Marks</th><th>Result</th></tr></thead><tbody>${A.map((a,i)=>`<tr><th scope="row"><button class="link" data-ck="goq" data-i="${i}">${say(a.no)||i+1}</button> <span>${say(a.q.slice(0,130))}${a.q.length>130?'…':''}</span></th><td class="mp">${sel(i,0,a.at?.[0][0])} ${sel(i,1,a.at?.[1][0])}</td><td>${a.r?`<b>${E1[i].tot}</b> / ${E1[i].out}`:`${a.m}`}</td><td>${a.r?band(E1[i].tot/E1[i].out*100):a.at?'Waiting':'Not attempted'}</td></tr>`).join('')}</tbody></table></div><div class="row"><button class="quiet" data-ck="remap">Mark again with these pages</button></div>
  <h2>Each answer</h2>${A.map((a,i)=>a.r?`<details class="cka" id="cka${i}" data-a="${i}"${op.includes(''+i)?' open':''}><summary><b>${say(a.no)}</b> <span>${E1[i].tot} / ${E1[i].out}</span></summary><p class="cq2">${say(a.q)}</p>${as(a,()=>report(a.r,cut(a),'q'+i+'-'))}</details>`:'').join('')}
  <div class="row">${pend?'':'<button data-ck="pdf">Download the checked copy</button>'}<button class="quiet" data-ck="copy">Copy the marking</button></div>${foot}</section>`}
const plain=()=>{const o=$('ck-out');o.querySelectorAll('details').forEach(d=>d.open=true);const t=o.innerText;return(st.all?'':st.q.trim()+'\n\n')+t};
// Corrected text goes back into the page it came from
function fix(box){box.querySelectorAll('[data-tr]').forEach(t=>{const p=+t.dataset.tr,L=t.value.split('\n').filter(x=>x.trim()),put=(b,o)=>L.map((x,i)=>({y:(b[i]||b.at(-1)||{y:5}).y,t:x,c:b[i]?.t==x?b[i].c:1}));
  if(st.all){const a=job.A[+box.dataset.i],J=job.B.find(x=>x.p==p),part=cut(a).find(x=>x.p==p).b,i=J.b.indexOf(part[0]),N=put(part);J.b.splice(i,part.length,...N);const d=N.length-part.length;for(const q of job.A)if(q.at)for(const e of q.at)if(e[0]==p&&e[1]>=i+part.length-1)e[1]+=d}else pages[p-1].r=put(pages[p-1].r)})}
async function click(e){
  const b=e.target.closest('[data-ck]');if(!b)return;const k=b.dataset.ck;
  if(k=='full')full();else if(k=='whole')whole();else if(k=='stop')halt();
  else if(k=='one'||k=='all'){if(busy)return;st.all=k=='all'?1:0;$('ck-out').innerHTML='';ask();go();if(st.all)board()}
  else if(k=='drop'){job=null;drop();pages.forEach(p=>delete p.r);$('ck-out').innerHTML='';go()}
  else if(k=='goq'){const d=$('cka'+b.dataset.i);if(d){d.open=true;d.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})}}
  else if(k=='del'){if(busy)return;pages.splice(+b.dataset.i,1);if(job){job=null;drop()}thumbs();go()}
  else if(k=='remap'){if(busy)return;document.querySelectorAll('[data-map]').forEach(s=>{if(s.dataset.k=='1')return;const a=job.A[+s.dataset.map],t=document.querySelector(`[data-map="${s.dataset.map}"][data-k="1"]`),x=+s.value,y=Math.max(x,+t.value||x);if(!x){a.at=null;delete a.r;return}if(a.at&&a.at[0][0]==x&&a.at[1][0]==y)return;a.at=[[x,0],[y,9999]];delete a.r});store();begin(each)}
  else if(k=='again'){if(busy)return;const box=b.closest('details');box.dataset.i=(b.dataset.i.match(/\d+/)||[''])[0];fix(box);if(st.all){delete job.A[+box.dataset.i].r;store();begin(each)}else begin(async say=>{say('Marking the answer.');res={r:await markOne(BL(),true,say),B:BL()};show()})}
  else if(k=='pick'){await pick(b.dataset.l,b.dataset.q);b.closest('details').open=false;ask()}
  else if(k=='pin'){e.preventDefault();const n=$('ckr'+b.dataset.i);n.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'});document.querySelectorAll('.ckn .on').forEach(x=>x.classList.remove('on'));n.classList.add('on')}
  else if(k=='pdf'){if(busy||b.disabled)return;b.disabled=true;const t=b.textContent;try{await checked(x=>b.textContent=x)}catch(e){console.warn(e);b.textContent='The file could not be made. Try again.';await new Promise(r=>setTimeout(r,2500))}b.disabled=false;b.textContent=t}
  else if(k=='copy')copy(plain(),t=>{b.textContent=t;setTimeout(()=>b.textContent='Copy the marking',2500)});
  else if(k=='new'){pages=[];res=null;st.text='';st.q='';st.s=0;st.ref=null;$('ck-out').innerHTML='';thumbs();ask();$('ck-q').focus()}
}
window.ckLang=()=>{recs=null;st.ref=null;const v=$('v-check');if(v.dataset.on){delete v.dataset.on;const n=v.cloneNode(false);v.replaceWith(n);if(!n.hidden){view();thumbs()}}};
window.checkView=view;window.checkOpen=open;
})();
