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
const PROVE=/\b(prove|derive|solve|calculate|compute|determine|show that|obtain the|find (?:the|all|a|an)|evaluate the (?:integral|following|limit)|using (?:contour|laplace|simplex)|design a|draw the)\b/i;
const solv=()=>st.t=='opt'&&SOLVE.includes(st.o)&&(!!st.s||st.o=='mathematics'||PROVE.test(st.q)&&!/^\W*(critically|discuss|comment)\b/i.test(st.q));
const lim=()=>st.t=='essay'?1100:st.m<=10?Math.round(st.m*15/10)*10:st.m<=15?250:st.t=='opt'?400:250;
// Segments of the marking and their share. The Commission publishes no marking scheme, so these are Mimansa's own
const SG0=['demand','intro','body','value','form','close'],
 SN={std:['Demand of the question','Introduction','Content, concepts and key words','Evidence and value addition','Flow and structure','Conclusion'],
  sol:['Understanding of the problem','Given data and principle','Method and working','Accuracy, units and diagrams','Neatness and order','Final result'],
  essay:['Understanding of the topic','Introduction','Range and depth of ideas','Examples, quotations and evidence','Flow, order and language','Conclusion']},
 SH={std:{10:[2,1,4,1,1,1],15:[2.5,1.5,6.5,2,1,1.5],20:[3.5,2,8.5,2.5,2,1.5]},sol:{10:[1.5,1.5,4,1.5,.5,1],15:[2,2,6,3,.5,1.5],20:[2.5,2.5,8.5,4,1,1.5]},essay:{125:[20,10,40,20,25,10]}};
const MAXP=120;
const mode=()=>st.t=='essay'?'essay':solv()?'sol':'std',shares=()=>{const T=SH[mode()];if(T[st.m])return T[st.m];const b=mode()=='essay'?125:15,a=T[b].map(v=>Math.max(.5,Math.round(v*st.m/b*2)/2));a[2]=Math.max(.5,st.m-a.reduce((x,y,i)=>i==2?x:x+y,0));return a},names=()=>SN[mode()];
const ES=[['Essay topic','Find the question hidden in the topic, take a clear line on it, and carry that line through the whole essay.',['An opening scene, story or idea that leads to the topic','What the topic means, and your central line','Several sides: person, society, history, economy, polity, nature, technology, ethics','The strongest opposite view, and your reply','An end that returns to the opening']]],SO=[['Solve or derive','Write what is given, name the principle, show each step, and state the result with its unit.',['Given data and what is to be found','Principle or formula, with symbols explained','Steps in order','Result with unit and a quick check']]];
let st={q:'',m:15,t:'gs2',o:'psir',s:0,ref:null,text:'',all:1,au:1},job=null,pages=[],busy=0,stopped=0,res=null,recs=null;
const words=s=>(s.trim().match(/\S+/g)||[]).length;
const dir=q=>{if(st.t=='essay')return ES.map(x=>[0,...x]);if(solv())return SO.map(x=>[0,...x]);const P=parts(q),all=DW.filter(d=>P.some(p=>one(p).includes(d)));return all.slice(0,4)};
const one=q=>{let a=DW.filter(d=>d[0].test(q));if(/critically|आलोचनात्मक|समालोचनात्मक/i.test(q))a=a.filter(d=>!/^(Examine|Analyse|Evaluate or assess|Discuss|Comment)$/.test(d[1]));const w=a.filter(d=>d[1]!='Direct question');return(w.length?w:a).slice(0,2)};
const parts=q=>{const p=q.split(/(?=\([a-e]\)\s)/).map(s=>s.trim()).filter(s=>/^\([a-e]\)/.test(s));if(p.length>1)return p;const s=q.replace(/\s+/g,' ').match(/[^.?!।]+[.?!।]+["”]?/g)||[q];return s.map(x=>x.trim()).filter(x=>x.length>8)};
function view(){
  const v=$('v-check');if(v.dataset.on){ask();return}v.dataset.on=1;
  v.innerHTML=`<h1>Check my copy</h1><p>Put in the PDF of your copy. The questions are read from the copy itself, each answer is found and marked with the notes, model answers, judgments and figures of Mimansa, and you get the checked copy back. Everything happens on your own device. Nothing is sent anywhere.</p>
  <ol class="ck">
  <li><h2>Your copy</h2>
    <label class="ckf" for="ck-f"><b>Choose the PDF of your copy</b><span>One answer or a full test, with the questions written or printed on it. Photos of the pages work too.</span><input id="ck-f" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" multiple></label><p id="ck-fm" role="status"></p><div id="ck-pg" class="ckpg"></div>
    <div class="tools two ckt"><label for="ck-t">Paper<select id="ck-t"><option value="auto">Find it from the copy</option>${TYP.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label><label for="ck-o" id="ck-ol">Optional subject<select id="ck-o"></select></label></div>
    <label class="ckx1" for="ck-n" id="ck-nl"><input type="checkbox" id="ck-n"> This is a numerical, proof or derivation</label>
    <div class="tools ckt"><label for="ck-r">Reading of the handwriting<select id="ck-r"><option value="best">Best: for difficult handwriting</option><option value="careful">Careful</option><option value="quick">Quick, with more mistakes</option></select></label></div></li>
  <li><h2>The check</h2><div id="ck-go"></div><div id="ck-bar" hidden><i></i></div><p id="ck-msg" role="status"></p></li></ol>
  <details class="ckp" id="ck-ty"><summary>No PDF? Type an answer instead</summary>
    <label for="ck-q">The question<textarea id="ck-q" rows="3" maxlength="6000"></textarea></label>
    <details class="ckp" id="ck-pk"><summary>Or choose one from Mimansa</summary><label for="ck-s">Search the questions<input id="ck-s" type="search" autocomplete="off"></label><ul id="ck-l"></ul></details>
    <label for="ck-m" id="ck-ml">Marks<select id="ck-m"></select></label><div id="ck-d" role="status"></div>
    <label for="ck-a" id="ck-al">Your answer<textarea id="ck-a" rows="9" maxlength="20000"></textarea></label><p id="ck-w"></p><div class="row"><button data-ck="full">Mark the typed answer</button></div><p id="ck-tm" role="status"></p></details><div id="ck-out" tabindex="-1"></div>`;
  $('ck-q').addEventListener('input',()=>{st.q=$('ck-q').value;st.ref=null;ask()});
  const O=MM.opts(),og=l=>O.filter(o=>!!o.lit==l).map(o=>`<option value="${E(o.id)}">${E(o.name)}</option>`).join('');$('ck-o').innerHTML=`<optgroup label="Subjects">${og(false)}</optgroup><optgroup label="Literature">${og(true)}</optgroup>`;
  const other=()=>{st.ref=null;if(job?.ok===0&&!busy)keep();if(job&&!busy&&!st.au){job.t=st.t;job.o=st.o;job.A.forEach(a=>delete a.r);store();board()}ask()};$('ck-t').addEventListener('change',()=>{const v=$('ck-t').value;st.au=v=='auto'?1:0;if(!st.au)st.t=v;other()});$('ck-o').addEventListener('change',()=>{st.o=$('ck-o').value;other()});$('ck-n').addEventListener('change',()=>{st.s=$('ck-n').checked?1:0;other()});$('ck-m').addEventListener('change',()=>{st.m=+$('ck-m').value;ask()});
  $('ck-a').addEventListener('input',()=>{st.text=$('ck-a').value;ask()});
  $('ck-f').addEventListener('change',e=>add([...e.target.files]));if(!strong)$('ck-r').querySelector('[value=best]').remove();$('ck-r').value=strong?'best':'careful';$('ck-r').addEventListener('change',go);if(strong)navigator.gpu.requestAdapter().catch(()=>null).then(a=>{if(!a){strong=false;$('ck-r').querySelector('[value=best]')?.remove();$('ck-r').value='careful';go()}});
  $('ck-s').addEventListener('input',seek);
  v.addEventListener('click',click);try{const o=JSON.parse(localStorage.getItem('aj-copy')||'null');if(o?.B&&!job){job=o;job.old=1;st.t=o.t;st.o=o.o}}catch{}ask();ready();if(job)board();
}
function ready(){go()}
function go(){
  const e=$('ck-go');if(!e)return;const left=job&&job.A.some(a=>a.at&&!a.r);
  const wait_=job&&job.A.some(a=>words(a.q)<3);
  e.innerHTML=`<div class="row"><button data-ck="whole"${busy?' disabled':''}>${job?.ok===0?'The questions are right. Mark my copy':left&&!wait_||pages.some(p=>p.r)&&!job?'Continue the marking':'Check my copy'}</button>${busy?'<button class="quiet" data-ck="stop">Stop</button>':''}${job&&!busy?'<button class="quiet" data-ck="drop">Remove this copy</button>':''}</div>${AWAY?`<p class="warn"><span>Photos are read on the main website. A typed answer can be marked here.</span> <a href="${MAIN}" target="_blank" rel="noopener">Open the main website</a></p>`:''}<p><span>Photos, text and marks stay on this device.</span> <span>${{best:'The first time, the best reader is downloaded (about 790 MB, on Wi-Fi only). It needs a computer with a good graphics chip. After that it is kept on the device.',quick:'The first time, the reader is downloaded (about 40 MB). After that it is kept on the device.'}[$('ck-r')?.value]||'The first time, the reader is downloaded (about 150 MB, better on Wi-Fi). After that it is kept on the device.'}</span></p>${pages.length>8?'<p>A long copy takes about 10 to 40 minutes, depending on the device. Keep this page open. You can stop and continue.</p>':''}`;
}
function ask(){
  const M=st.t=='essay'?[125]:st.t=='case'?[20]:[10,15,20];if(!M.includes(st.m))st.m=M.length>1?15:M[0];const q=st.q.trim(),d=dir(q),L=lim(),w=words(st.text),P=parts(q),two=st.t!='essay'&&st.t!='case'&&P.length>1;go();
  $('ck-m').innerHTML=M.map(m=>`<option>${m}</option>`).join('');$('ck-ol').hidden=st.au||st.t!='opt';$('ck-nl').hidden=st.au||st.t!='opt'||!SOLVE.includes(st.o);$('ck-o').value=st.o;$('ck-n').checked=!!st.s;
  if($('ck-q').value!=st.q)$('ck-q').value=st.q;$('ck-m').value=st.m;$('ck-t').value=st.au?'auto':st.t;if($('ck-a').value!=st.text)$('ck-a').value=st.text;
  $('ck-d').innerHTML=q.length<8?'':`<div class="ans"><h3>What this question asks</h3>${two?`<ol>${P.map(p=>{const o=solv()?[]:one(p);return`<li>${E(p)}${o.length?`<br><strong>${o.map(x=>`<span>${x[1]}</span>`).join(', ')}:</strong> <span>${o[0][2]}</span>`:''}</li>`}).join('')}</ol>`:d.length?d.map(x=>`<p><strong><span>${x[1]}</span>:</strong> <span>${x[2]}</span></p>`).join(''):'<p>No direction word was found. Check that the question is complete.</p>'}${d.length?`<p><strong>A frame that fits:</strong></p><ul>${d[two&&!solv()?d.length-1:0][3].map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${solv()?'':`<p><strong>Length:</strong> <span>about ${L} words for ${st.m} marks</span></p>`}${st.ref?'<p>Your copy will also be compared with the model answer on Mimansa.</p>':''}</div>`;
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
  if(!c)return;st.m=[10,15,20,125].includes(+c.marks)?+c.marks:15;st.ref=c;st.link=link;st.au=0;
}
async function open(link,q){view();await pick(link,q);$('ck-ty').open=true;ask();$('ck-q').focus({preventScroll:true})}
// ---- photos and PDF pages, made smaller on the device
const script=u=>new Promise((y,n)=>{const s=document.createElement('script');s.src=u;s.onload=y;s.onerror=n;document.head.append(s)});
// Text that stands in the PDF itself, line by line with its height on the page. A page without a picture is a typed page
async function layer(p,b){const L=[];for(const t of(await p.getTextContent()).items){if(!t.str.trim())continue;const[,y]=b.convertToViewportPoint(t.transform[4],t.transform[5]),v=y/b.height*100-1,l=L.find(l=>Math.abs(l.y-v)<.8);l?l.t+=(/\s$/.test(l.t)?'':' ')+t.str:L.push({y:v,t:t.str})}
  L.sort((a,b)=>a.y-b.y);const n=L.reduce((a,l)=>a+words(l.t),0);if(n<4)return null;const O=pdfjsLib.OPS,f=(await p.getOperatorList()).fnArray,img=f.includes(O.paintImageXObject)||f.includes(O.paintJpegXObject)||f.includes(O.paintInlineImageXObject);return{L:L.map(l=>({y:l.y,t:l.t.replace(/\s+/g,' ').trim(),c:1})),typed:!img&&n>25}}
async function pdf(f,cb){
  if(!window.pdfjsLib){await script('lib/pdf.min.js');await script('lib/pdf.worker.min.js')}
  const d=await pdfjsLib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise;let n=0;
  for(let i=1;i<=Math.min(d.numPages,MAXP);i++){const p=await d.getPage(i),b=p.getViewport({scale:1}),v=p.getViewport({scale:1600/Math.max(b.width,1)}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise;const x=await layer(p,b).catch(()=>null);p.cleanup();await cb(c,x);n++}d.destroy();return n}
async function pic(f,cb){const b=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,1600/b.width,2600/b.height),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close();await cb(c)}
const blob=c=>new Promise(r=>c.toBlob(r,'image/jpeg',.88));
const load=(f,cb)=>f.type=='application/pdf'||/\.pdf$/i.test(f.name)?pdf(f,cb):pic(f,cb);
async function add(fs){
  const m=$('ck-fm');let bad=0,over=0;job=null;drop();
  for(const f of fs){if(f.size>3e8){bad++;continue}
    try{await load(f,async(c,x)=>{if(pages.length>=MAXP){over=1;return}const t=document.createElement('canvas'),k=220/c.width;t.width=220;t.height=c.height*k;t.getContext('2d').drawImage(c,0,0,t.width,t.height);
      pages.push({b:await blob(c),u:c.toDataURL('image/jpeg',.7),t:t.toDataURL('image/jpeg',.6),land:c.height<c.width,flat:c.height<c.width*.5,x:x?.L,r:x?.typed?x.L:undefined});c.width=c.height=1;m.textContent=`${T('Reading the pages.')} ${pages.length}`})}catch(e){console.warn(e);bad++}}
  $('ck-f').value='';m.textContent=bad?'One or more files could not be opened. Use clear JPG or PNG photos, or a PDF without a password.':over?`Only the first ${MAXP} pages were taken.`:pages.length?`${pages.length} pages added`:'';$('ck-out').innerHTML='';thumbs();go()}
const thumbs=()=>{$('ck-pg').innerHTML=pages.map((p,i)=>`<figure><img src="${p.t}" alt="Page ${i+1} of your answer" loading="lazy"><figcaption><span>Page ${i+1}</span> <button class="link" data-ck="del" data-i="${i}">Remove</button></figcaption></figure>`).join('')};
const drop=()=>{try{localStorage.removeItem('aj-copy')}catch{}},store=()=>{if(job)try{localStorage.setItem('aj-copy',JSON.stringify({...job,old:undefined}))}catch{}};
// The copy of the site on Claude cannot carry the reader's large files, so photos are read on the main website
const MAIN='https://arpit3371-hub.github.io/upsc-repository/#check',AWAY=/(^|\.)(claude\.(ai|com)|claudeusercontent\.com)$/.test(location.hostname);
// ---- the readers in the background. One on a phone, up to three on a computer
const phone=/Mobi|Android|iPhone|iPad/.test(navigator.userAgent),MAXW=phone?1:Math.max(1,Math.min(3,Math.floor((navigator.hardwareConcurrency||2)/2),(navigator.deviceMemory||8)>=8?3:(navigator.deviceMemory||8)>=4?2:1));
let strong=!phone&&!AWAY&&!!navigator.gpu&&(navigator.deviceMemory||8)>=8&&!navigator.connection?.saveData;
let W=[],BW=null,seq=0;const wait=new Map();
const born=w=>{w.onmessage=({data:m})=>{const f=wait.get(m.id);if(!f)return;if(m.got)f.got?.(m.got);else if(m.line)f.line?.(m.line,m.of);else{wait.delete(m.id);m.e?f.n(Error(m.e)):f.y(m.r)}};w.onerror=e=>{for(const[k,f]of wait)if(f.w==w){wait.delete(k);f.n(Error('worker'))}};return w},worker=i=>i=='big'?BW??=born(new Worker('big.js',{type:'module'})):W[i]??=born(new Worker('read.js'));
const run=(i,msg,f={})=>new Promise((y,n)=>{const w=worker(i),id=++seq;wait.set(id,{...f,y,n,w});w.postMessage({...msg,id})});
const halt=()=>{stopped=1;W.forEach(w=>w?.terminate());W=[];BW?.terminate();BW=null;got={};for(const[k,f]of wait){wait.delete(k);f.n(Error('stop'))}};
const BIG={fast:14,mid:31,careful:85,mini:23,big:742};let got={};
async function load1(what,say){if(got[what])return;let n=0;const mb=BIG[what];await run(what=='big'?what:0,{do:'ready',what},{got:v=>{n+=v;say(`${T('Getting the reader ready. This is needed only once.')} ${Math.min(mb,Math.round(n/1e6))} / ${mb} MB`)}});got[what]=1}
let data=null,dlang='';
// The site's knowledge in the language of the answer
async function know(h){const l=h?'hi':'en';if(data&&dlang==l)return data;const g=p=>fetch('content/'+(h?'hi/':'')+p).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>fetch('content/'+p).then(r=>r.json()));const[a,f,k]=await Promise.all([g('search.json'),fetch('content/facts.json').then(r=>r.json()),g('figures.json')]);MK.init(a.recs,f,k);dlang=l;return data={g,n:{}}}
const isH=t=>(t.match(/[\u0900-\u097f]/g)||[]).length>t.length*.3;
async function refer(q,h,txt){const d=await know(h),note=async l=>d.n[l]??=await d.g('static/'+l.slice(2)+'.json').catch(()=>null);
  const{A,C}=MK.nearest(q,st.t,st.o,1);if(!A.length&&!C.length&&txt&&words(txt)>40)C.push(...MK.around(q,txt,st.t,st.o));let a=st.ref&&!h&&q==st.ref.q?MK.fromAnswer(st.ref,st.link,st.ref.q):null;
  if(!a)for(const{r}of A){if(r.link[0]=='s'){const n=await note(r.link),c=(n?.qa||[]).find(x=>x.q==r.ti);if(c){a=MK.fromAnswer(c,r.link,r.ti);break}}else{const c=find(r.link);if(c&&(c.parts||c.paras)){a=MK.fromAnswer(c,r.link,r.ti);break}}}
  const L=[];for(const{r,s}of C)if(r.link[0]=='s'){const n=await note(r.link),c=/^cx/.test(r.j)?n?.concepts?.[+r.j.slice(2)]:null,p=c?c.paras:(n?.concepts||[]).flatMap(c=>c.paras.slice(0,2));if(p?.length)L.push({paras:p,link:r.link,ti:r.ti,w:s})}else if(r.link[0]=='i'){const i=find(r.link);if(i)L.push({paras:[...(i.facts||[]),i.thesis,i.antithesis,i.synthesis,...(i.analysis||[]).flatMap(a=>a.points.map(p=>'**'+p.b+'** '+p.t))].filter(Boolean),link:r.link,ti:r.ti,w:s*.9})}
  const n=L.length?MK.fromNotes(q,L):null;return a?MK.widen(a,n):n}
async function markOne(B,hand,say){
  const txt=B.map(p=>p.b.map(b=>b.t).join(' ')).join(' '),h=isH(txt),ref=solv()?null:await refer(st.q,h,txt);let em=null;
  if(!h&&ref){try{await Promise.race([load1('mini',say),new Promise((_,n)=>setTimeout(()=>n(Error('slow')),90000))]);em=a=>run(0,{do:'embed',a})}catch(e){if(stopped)throw e;console.warn(e)}}
  const go_=async ref=>MK.mark({q:st.q,m:st.m,t:st.t,o:st.o,solve:solv(),B,hand,ref,embed:em,dirs:dir(st.q).map(d=>d[1]),parts:st.t=='essay'||solv()?[]:parts(st.q),shares:shares(),lim:lim(),fam:/^(anthropology|psychology)$/.test(st.o)&&!/\b(genetic|blood|fossil|primate|chromosome|skeletal|brain|neuro\w*|statistic\w*)\b/i.test(st.q)?'hum':fam(),subj:h||st.t=='essay'?null:await terms(txt,st.q).catch(()=>null)});let r=await go_(ref);
  // an optional without notes of its own: a chapter of another subject counts only if the answer truly meets it
  if(ref&&st.t=='opt'&&!own_(st.o)){const z=await go_(null),g=x=>x.segments[2].got;if(r.cov<2.5||g(z)>=g(r))r=z}
  const L=B.flatMap(p=>p.b).filter(b=>b.c!==undefined);r.sure=L.length?L.reduce((a,b)=>a+b.c,0)/L.length:1;return r}
const why=e=>{const m=String(e?.message||e);return m=='stop'?'Stopped.':'The reader could not start or a page could not be read. Check your connection, close other tabs and try again. A typed answer always works.'};
const bar=(a,b)=>{$('ck-bar').hidden=!b;if(b)$('ck-bar').firstChild.style.width=100*a/b+'%'};
// When the large reader cannot run here, the careful one takes over
const noBig=()=>{strong=false;$('ck-r').querySelector('[value=best]')?.remove();$('ck-r').value='careful';go()};
// Every page once; finished pages are kept
async function favs(Q){const o=new Set();try{await know(false);for(const q of Q.slice(0,25)){for(const w of(q.match(/[A-Za-z]{3,}/g)||[]))o.add(w.toLowerCase());const f=st.au?await guess([q],1):await refer(q,false);for(const p of f?.P||[])for(const w of(p.b+' '+p.t).match(/[A-Za-z]{4,}/g)||[])o.add(w.toLowerCase())}}catch(e){console.warn(e)}return[...o].slice(0,3000)}
async function readAll(say){await know(false).catch(()=>{});let fav=await favs(st.q.trim().length>7?[st.q]:[]);
  const Q=pages.map((p,i)=>i).filter(i=>!pages[i].r),n=pages.length,t0=Date.now();let lines=0,done=n-Q.length;if(!Q.length)return;
  await load1('fast',say);let deep={best:2,careful:1,quick:0}[$('ck-r').value]??1;if(deep)try{await load1('mid',say);if(deep==2)try{navigator.storage?.persist?.().catch(()=>{});await load1('big',say)}catch(e){if(stopped)throw e;console.warn(e);noBig();deep=1}if(deep==1)await load1('careful',say)}catch(e){if(stopped)throw e;console.warn(e);deep=0}
  const tell=()=>{const s=(Date.now()-t0)/1000,k=done-(n-Q0),left=k>0?s/k*(n-done):0;say(`${T('Reading the pages.')} ${done} / ${n}. ${lines} ${T('lines')}. ${left>90?`${T('Minutes left:')} ${Math.ceil(left/60)}.`:''}`);bar(done+.02,n)},Q0=Q.length;tell();
  let warm=0,weak=0;const large=async k=>{const L=pages[k].r;if(!L.bands)return;let O=[...L];for(const g of L.bands){const t0=Date.now(),t=await Promise.race([run('big',{do:'read',b:g.b,n:g.q-g.p}),new Promise((_,n)=>setTimeout(()=>n(Error('slow')),warm?18e4:36e4))]),R=await run(0,{do:'settle',L:L.slice(g.p,g.q),t});O.splice(g.p,g.q-g.p,...R);lines+=g.q-g.p;tell();if(warm&&Date.now()-t0>12e4)throw Error('slow');warm=1}if(L.length>6&&!O.some(x=>x.c==.93)&&++weak>1)throw Error('weak');pages[k].r=O};
  const one=async i=>{if(i)await run(i,{do:'ready',what:'fast'}).then(()=>deep&&run(i,{do:'ready',what:'mid'})).then(()=>deep==1&&run(i,{do:'ready',what:'careful'}));for(let k;(k=Q.shift())!==undefined;){let l0=0;const r=await run(i,{do:'page',b:pages[k].b,deep,fav},{line:a=>{lines+=a-l0;l0=a;tell()}});pages[k].r=r;if(deep==2)try{lines-=r.length;await large(k)}catch(e){if(stopped)throw e;console.warn(e);noBig();BW?.terminate();BW=null;got.big=0;await load1('careful',say);deep=1;pages[k].r=await run(i,{do:'page',b:pages[k].b,deep,fav})}done++;tell();const f=asked(BL().filter(p=>p.p==k+1)).A;if(f.length&&!pages[k].flat&&n<=12&&deep==1){const w=await favs(f.map(a=>a.q));if(w.length>40)pages[k].r=await run(i,{do:'page',b:pages[k].b,deep,fav:w}).catch(e=>{if(stopped)throw e;return r});fav=[...new Set([...w,...fav])].slice(0,4000)}else if(f.length)fav=[...new Set([...await favs(f.map(a=>a.q)),...fav])].slice(0,4000)}};
  await Promise.all(Array.from({length:deep==2?1:Math.min(MAXW,Q.length)},(_,i)=>one(i)))}
const BL=()=>pages.map((p,i)=>({p:i+1,b:p.r||[],x:p.x,flat:p.flat})),typed=()=>[{p:1,b:st.text.trim().split(/\n+/).filter(x=>x.trim()).map((t,i)=>({y:i,t}))}];
async function begin(f,out='ck-msg'){if(busy)return;const m=$(out),say=t=>m.textContent=t;busy=1;stopped=0;go();const lock=await navigator.wakeLock?.request('screen').catch(()=>null);try{await f(say);say('')}catch(e){console.warn(e);say(T(why(e))+(pages.some(p=>p.r)?' '+T('The work done so far is kept. Press the button to continue.'):''))}lock?.release?.();bar(0,0);busy=0;go()}
async function full(){
  if(st.q.trim().length<8){$('ck-tm').textContent='Write or choose the question first.';return $('ck-q').focus()}
  if(words(st.text)<20){$('ck-tm').textContent='Type at least 20 words of your answer.';return}
  $('ck-tm').textContent='';st.all=0;await begin(async say=>{say('Marking the answer.');if(st.au){await know(isH(st.text));await guess([st.q])}ask();res={r:await markOne(typed(),false,say),B:null};show()},'ck-tm')}
// ---- the questions are read from the copy itself
const ASK=/\b(critically|examine|evaluate|assess|analy[sz]e|discuss|comment|explain|elucidate|illustrate|justify|substantiate|compare|contrast|distinguish|differentiate|describe|trace|enumerate|highlight|bring out|account for|give reasons|suggest|identify|clarify|write (?:a |an |short )?(?:note|essay)|to what extent|how far|do you (?:agree|think)|what (?:is|are|do|does|was|were|role)|how (?:is|are|do|does|did|has|have|can)|why (?:is|are|do|does|did|has|have|was|were))\b|(?:कीजिए|कीजिये|करें|बताइए|लिखिए|समझाइए|दीजिए)/i;
const MKS=/[\[({]?\s*1?(\d{1,3})\s*[-–]?\s*(?:m[aeo][a-z]{0,2}ks?|mks?|अंक|m\b)\s*[\])}]?|[\[(]\s*1?(10|12|15|20|25|50|125)\s*[\])]?\s*$|\b1?(10|12|15|20|125)\s*[\])]\s*$/i,WDS=/(\d{2,4})\s*(?:words?|शब्द)/i,HEAD=/\bU\W{0,3}P\W{0,3}S\W{0,3}C\b|question no|write any ?thing|in this part|general studies|^\W*page\b|^\W*\d{1,3}\W*$|candidate|roll no|do not write|इस भाग|प्रश्न संख्या/i;
const mval=t=>{const w=WDS.exec(t),m=MKS.exec(t.replace(WDS,' '));let v=0;if(m){const r=(m[1]||m[2]||m[3]||'');for(const x of[m[0].replace(/\D/g,''),r,r.slice(1)])if([5,10,12,15,20,25,50,125].includes(+x)){v=+x;break}}if(!v&&w){const n=+w[1];v=n>=900?125:n>=350?20:n>=200?15:n>=100?10:0}return v},open_=t=>MKS.test(t)||WDS.test(t);
const share_=t=>{const w=(t.match(/[A-Za-z]{3,}/g)||[]);return w.length?w.filter(x=>MK.has(x)||MK.has(x.replace(/(s|ed|ing|ly)$/i,''))).length/w.length:0};
// Finds every question on the pages. A question is known by its number or its Q, its direction word, its marks and its place on the page
// "(10 marks)" is often misread: clo marks), Lo Marks, l5 mark. What stands before the word marks is taken as a number
const marked=t=>t.replace(/(^|\s)([[({]?\s?[^\s.,;]{1,4})\s*(m[aoe]r?[kh]l?s?|m[ao][nr]?(?:ks|bs|les|ls|es)|marks?)\W{0,3}$/i,(x,a,n)=>{const d=n.replace(/^[[({cCtT]+(?=.)/,'').replace(/[lLIi|!]/g,'1').replace(/[oOQD]/g,'0').replace(/[sS]/g,'5').replace(/[zZ]/g,'2').replace(/\D/g,'');return[5,10,12,15,20,25,50].includes(+d)?`${a}(${+d} marks)`:x}).replace(/(^|\s)[[({]?\s?([1lIL][oO05sS]|2[oO0])\s?(?!mon|mil|men|min|met|mor[ea] )m[a-z]{1,5}\W{0,3}$/i,(x,a,n)=>`${a}(${n[0]=='2'?20:/[5s]/i.test(n[1])?15:10} marks)`);
function asked(B){
  const U=[];for(const p of B){const L=p.b.map((b,i)=>({p:p.p,i,y:b.y,t:b.t,f:marked(b.f||b.t).replace(/(^|[\s([{])[1lIi][oO0](?=\W*m)/gi,'$110').replace(/(^|[\s([{])[lIi][5sS](?=\W*m)/gi,'$115').replace(/([\[({]|^\W*|\s)(1?(?:5|10|12|15|20|25|50))\s*m[a-z]{2,6}\W{0,3}$/i,'$1$2 marks)').replace(/[([](?:[1lIiC][oO0])\s*m[aeo][a-z]{0,4}\W{0,2}$/i,'(10 marks)').replace(/([\[({]?\s*1?(?:5|10|12|15|20|25|50))\s*m[ao][nrvm][a-z]{1,2}\W{0,3}$/i,'$1 marks)'),c:b.c??1,h:b.h,flat:p.flat}));
    // printed text that stands in the PDF is surer than any reading
    for(const x of p.x||[])if(words(x.t)>2&&(isH(x.t)||share_(x.t)>=.8)){const n=L.filter(l=>Math.abs(l.y-x.y)<1.6).sort((a,b)=>Math.abs(a.y-x.y)-Math.abs(b.y-x.y))[0];if(n){n.t=n.f=x.t;n.c=1}else L.push({p:p.p,i:-1,y:x.y,t:x.t,f:x.t,c:1,flat:p.flat})}
    L.sort((a,b)=>a.y-b.y);let k=0;for(const l of L){l.head=HEAD.test(l.t)&&words(l.t)<9&&!ASK.test(l.t);l.n=l.head||words(l.t)<3?k:k++;U.push(l)}}
  const Q=[];let last=-1;
  const half_=x=>/^\W*(\w{1,3}\s?)?m[a-z]{2,5}\s?[)\]]\W*$/i.test(x.f)||/^\W*(\w{1,3}\s?)?m[a-z]{2,5}\s?[)\]]\W*$/i.test(x.t); // marks that could not be read
  // the marks of a question may stand up to four lines below a full stop inside it
  const soon=(j,p)=>{for(const y of U.slice(j+1,j+5)){if(y.p!=p||ansr.test(y.t)||qno.test(y.t)&&!lone.test(y.t))return false;if(MKS.test(y.f)&&mval(y.f)||half_(y))return true}return false};
  const lone=/^\W*1?(10|12|15|20|25|50|125)\W*$/,ansr={test:t=>!/^\W*answer\s*(in|the|all|any|not|each)\b/i.test(t)&&(/^\W*(ans(wer)?|उत्तर|introduction|intro)\b/i.test(t)||/^\W*(Ans?|Am|Any|Ars|Ane)\W{0,3}\s*[A-Z][a-z]/.test(t)||/^\W*A\s+[A-Z][a-z]{3,}/.test(t))},qno=/^\W*(q(ue|uestion)?(?![a-z])|\(?\d{1,3}\s*[.)\]:]\s*\S)/i;
  for(let k=0;k<U.length;k++){const u=U[k];if(k<=last||u.head)continue;const s=u.t.replace(/^[^\p{L}\p{N}("“'‘]+/u,'');
    let m=/^(?:q(?:ue|ues|uestion)?(?![a-z])|प्रश्न)\s*(?:no\.?)?\s*[.:\-–]*\s*\(?(\d{1,3})?\s*[.):\-–]*\s*(?:\(?([a-e])\s*[).:])?[.):\-–\s]*/i.exec(s),v=m?3:0;
    if(!m&&(m=/^\(?(\d{1,3})\s*[.)\]:\-–]+\s*(?:\(?([a-e])\s*[).])?\s*/.exec(s)))v=1.5;else if(!m&&(m=/^\(([a-e])\)\s*/i.exec(s))){v=1.5;m=[m[0],'',m[1]]}
    if(!m&&u.n<2&&(m=/^[ao09g@&]\s*[-–:.]\s+/i.exec(s)))v=1.5;
    const top=u.n<3,front=top&&u.p==B[0]?.p;if(!v&&!top)continue;
    // the end of the question: its marks, or the end of the sentence that asks
    let e=-1,acc='',hard=0;const bare=t=>t.replace(MKS,' '),text=x=>{const t=x.c!=.93&&x.f!=x.t&&(mval(x.f)&&!mval(x.t)&&share_(bare(x.f))>.7||share_(bare(x.f))>=share_(bare(x.t))&&words(x.f)>=words(bare(x.t))-1)?x.f:x.t;const g=x.c==.93&&t==x.t&&mval(x.f)?t.replace(/\s*[([][^)\]]{0,24}[)\]]?\W*$/,''):t;return x.c<.86?MK.mend(g):g};for(let j=k;j<Math.min(U.length,k+9);j++){const x=U[j];if(x.p>u.p+1||x.p>u.p&&U[j-1]&&(U[j+3]?.p==u.p))break;if(j>k){if(x.head&&!lone.test(x.t))continue;if(ansr.test(x.t)){if(ASK.test(acc)&&words(acc)>3){hard=1;e=j-1}break}if(qno.test(x.t)&&!lone.test(x.t))break}
      acc+=(acc?' ':'')+(j==k?text({...x,t:s,f:x.f.replace(/^[^\p{L}\p{N}("“'‘]+/u,'')}).slice(m?m[0].length:0):text(x));const nx=U.slice(j+1,j+4).find(y=>!y.head||lone.test(y.t)),nt=nx?(mval(nx.f)&&!mval(nx.t)?nx.f:nx.t):'',till=U.slice(j+1,j+6).find(y=>ansr.test(y.t)||qno.test(y.t)&&!lone.test(y.t)),more=till&&ansr.test(till.t)&&till.p==x.p&&till!=nx,part_=/\((b|c|d|ii|iii)\)/i.test(nt.slice(0,40))||/^\W*(b|c|d)\)/i.test(nt);
      if(j>k&&ASK.test(acc)&&half_(x)){hard=1;e=j;acc=acc.slice(0,-text(x).length).trim();break}
      if(open_(x.t)||open_(x.f)||open_(acc.slice(-60))||e>=0&&lone.test(x.t)){hard=1;e=j;if(nx&&(lone.test(nt)||/^\W*(marks?|words?)\W*$/i.test(nt)))continue;break}
      const on=/^[a-zऀ-ॿ]/.test(nt.trim())||part_||/\([b-e]\)\W*$/i.test(x.t)||!!nx&&open_(nt)&&words(nt)<14;
      if(ASK.test(acc)||/\?/.test(acc)){const stop=/[.?।!:]["”’')]*\s*$/.test(x.t);
        if(stop){e=j;if(more||part_||u.n<3&&soon(j,x.p)||nx&&(open_(nt)||lone.test(nt))&&!qno.test(nt)||x.c>.95&&nx?.c>.95&&ASK.test(nt)&&!qno.test(nt))continue;break}
        if(!on&&!more&&!(u.n<3&&soon(j,x.p))&&!/[.?](\s|$)/.test(nt.slice(0,70))&&!/\b(of|the|and|in|to|a|an|with|for|on|by|or|as|its|between|from|that|is|how|what|why|when)\W*$/i.test(x.t)&&!/\([b-e]\)\W*$/i.test(x.t)&&words(acc)>4){e=j;break}}
      if(e>=0&&!on&&!open_(nt)&&!(u.n<3&&soon(j,x.p)))break}
    if(e<0){if(ASK.test(acc)&&v>=3&&words(acc)>4)e=k;else continue}
    const d=ASK.test(acc),q=/\?/.test(acc),lead=/\?["”’)]*\s*$/.test(acc.trim())||acc.split(/(?<=[.?!।]["”’]?)\s+|\([a-e]\)\s*/).some(x=>{const i=x.search(ASK);return i>=0&&(i<14||/(कीजिए|कीजिये|करें|बताइए|लिखिए|समझाइए|दीजिए)/.test(x))}),A0=Q.at(-1),next=m?.[1]&&A0&&+m[1]>(parseInt(A0.no)||0)&&+m[1]<(parseInt(A0.no)||0)+4&&k-A0.e>7&&lead;
    const sc=v+(hard?2.5:0)+(d?1.5:0)+(q?.7:0)+(v&&top||front?.8:0)+(front?.7:0)+(u.flat?1:0)+(next?.8:0);
    if(sc<3.5||!v&&!hard&&!(front&&lead)||v<3&&!hard&&!lead||!d&&!q&&!hard||words(acc)<4)continue;
    let sub=(m?.[2]||'').toLowerCase();if(sub=='a'&&/\(b\)/i.test(acc)){acc='(a) '+acc;sub=''}
    const mk=mval(U[e].t)||mval(U[e].f)||mval(acc)||(lone.exec(U[e].t)||[])[1]||0;
    let t=acc.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/\s+([,.;:?!)])/g,'$1').replace(/#/g,'').replace(/\(?\s*(?:answer|write)?\s*(?:in|about)?\s*(?:about)?\s*\d{2,4}\s*words?\s*\)?/ig,' ').replace(/[\[({]?\s*\b1?\d{1,3}\s*[-–]?\s*(?:m[aeo][a-z]{0,2}ks?|mks?|अंक)(?![a-z])\s*[\])}]?/ig,' ').replace(/\s+/g,' ').trim();
    if(hard)t=t.replace(/[\s([{:\-]*(\b1?(10|12|15|20|25|50|125)\b)?[\s)\]:]*$/,'').replace(/[\s([{:\-]+$/,'').trim();
    t=t.replace(/\s*[([]\s?(?:[1lIL][oO05sS]|2[oO0])\s*m\w{1,5}\W*$/i,'').replace(/([.,?!a-z]["”])[\s.]*\([^)]{0,40}\)?(?:\s*\(?\w{0,8}\W*)?$/,'$1').replace(/(["”’'])[\s.]*\([^)]{0,40}\)?\s*$/,'$1').replace(/(?<=[a-z,] )o(?= [a-z])/g,'a');t=t[0].toUpperCase()+t.slice(1);Q.push({k,e,no:m?.[1]?m[1]+sub:sub?'('+sub+')':'',q:/[?।!.]["”’')]*$/.test(t)?t:t+'.',m:+mk||0});last=e}
  // one question printed again on the next page is one question
  const A=[];for(const q of Q){const w=new Set(MK.qtok(q.q)),b=A.find(a=>a.no==q.no&&MK.qtok(a.q).filter(x=>w.has(x)).length>=Math.max(2,w.size*.6));if(b)(b.more??=[]).push([q.k,q.e]);else A.push(q)}
  let no=0;for(const a of A){if(!a.no)a.no=String(no+1);else if(a.no[0]=='('&&no)a.no=no+a.no;no=parseInt(a.no)||no}
  const off=new Set();for(const a of A)for(const[x,y]of[[a.k,a.e],...(a.more||[])]){for(let k=x;k<=y;k++)off.add(k);const p=U[x].p;if(U[x].flat)U.forEach((u,k)=>{if(u.p==p)off.add(k)});else if(U[x].c>.95){const up=U.map((u,k)=>k).filter(k=>U[k].p==p&&k<x&&!off.has(k));if(up.length<6)for(const k of up)if(U[k].head||U[k].c<.9&&share_(U[k].t)<.5)off.add(k)}}
  U.forEach((u,k)=>{if(u.i<0||u.h||u.head&&u.n<2)off.add(k)});
  return{A,U,off}}
// Where each answer stands: from its question to the next one. A list of questions at the front is taken as the question paper
async function place(B){
  const{A,U,off}=asked(B);if(!A.length)return[];const len=(x,y)=>{let n=0;for(let k=x;k<y;k++)if(!off.has(k))n+=words(U[k].t);return n},end=i=>i+1<A.length?A[i+1].k:U.length;
  let L=0;while(L<A.length&&len(A[L].e+1,end(L))<12)L++;
  if(L>2&&A.length-L<L*.5){const N=A.slice(0,Math.max(L,1)).concat(A.slice(L).filter(a=>!A.slice(0,L).some(b=>b.no==a.no))),from=A[L-1].e+1,C=B.map(p=>({p:p.p,b:p.b.map((b,i)=>({...b,i}))}));const R=C.map(p=>({p:p.p,b:p.b.filter(b=>{const k=U.findIndex(u=>u.p==p.p&&u.i==b.i);return k>=from&&!off.has(k)})})).filter(p=>p.b.length);
    const Z=N.map(a=>({no:a.no,q:a.q,m:a.m||0,w:[U[a.k].p,U[a.k].y,U[a.e].p==U[a.k].p?U[a.e].y:U[a.k].y+4]}));await share(Z,R);for(const a of Z)if(a.at)a.at=a.at.map(([p,i])=>[p,R.find(x=>x.p==p).b[i].i]);return Z.map(a=>size(a,a.at?300:0))}
  A.forEach(a=>{const f=U[a.k],l=U.slice(a.k,a.e+1).filter(u=>u.p==f.p).at(-1);a.w=[f.p,f.y,l.y]});return A.map((a,i)=>{const K=[];for(let k=a.e+1;k<end(i);k++)if(!off.has(k))K.push(k);const n=K.reduce((x,k)=>x+words(U[k].t),0),f=U[K[0]],g=U[K.at(-1)];return size({no:a.no,q:a.q,m:a.m,w:a.w,at:n>7?[[f.p,f.i],[g.p,g.i]]:null},n)})}
// Marks that are not written on the copy are judged from the length of the answer
const size=(a,n)=>a.m?a:{...a,m:n>700?125:n>450&&st.t=='opt'?20:n>195?15:10,g:1};
const KEEP=[['gs1'],['gs2'],['gs3'],['eth'],['opt','psir'],['opt','sociology'],['opt','public-administration']];
// The paper is found by the questions themselves: where on Mimansa do they belong?
async function guess(Q,one){const V=KEEP.map(()=>0);for(const q of Q){const g=MK.nearest(q,'gs',''),add=(x,w)=>{const n=/GS ?([1-4])/.exec(x?.r.sub||'');if(n)V[+n[1]-1]+=x.s*w};add(g.A[0],1.9);g.C.slice(0,3).forEach((x,i)=>add(x,i?.4:1));
    for(let i=4;i<7;i++){const r=MK.nearest(q,'opt',KEEP[i][1]);V[i]+=(r.A[0]?.s||0)*1.9+(r.C[0]?.s||0)+(r.C[1]?.s||0)*.4+(r.C[2]?.s||0)*.4}}
  const i=V.indexOf(Math.max(...V));if(V[i]>0||one){const[t,o]=KEEP[i];if(one){const k={t:st.t,o:st.o};st.t=t;if(o)st.o=o;const p=refer(Q[0],false);Object.assign(st,k);return p}st.t=t;if(o)st.o=o}return V}
// Every optional has words of its own (content/papers.json, made from the official syllabus). The questions count fully, the answers a little
const PSTOP=new Set('the and for with from that this these those are was were has have had not but its their they him his her which who whom what when where why how into upon also than then there such each other others more most many some any all both between under over about after before during while can may must should would could will shall being been discuss explain examine critically comment describe analyse evaluate evaluation elucidate suitable example examples illustrate role significance importance context view light question answer marks words write note state give reasons brief detail main various different general basic introduction nature scope meaning features types concept concepts theory theories approach approaches paper section part following them however support made even way take makes'.split(' '));
const pstem=w=>(w.length>5?w.replace(/(ations|ation|isms|ism|ists|ist|ities|ity|ments|ment|ness|ings|ing|ies|ied|ers|er|ed|es|s|al|ic|ical|ly|y|e)$/,''):w.replace(/s$/,'')).slice(0,9);
const ptok=t=>new Set((t.toLowerCase().replace(/['’]s/g,'').match(/[a-z]{3,}/g)||[]).filter(w=>!PSTOP.has(w)).map(pstem));
let PW=null;async function subjects(Q,text){PW??=await fetch('content/papers.json').then(r=>r.json());const s=PW.k.map(()=>0),add=(T,x)=>{for(const w of T){const v=PW.w[w];if(v)for(let i=0;i<s.length;i++){const c=v.charCodeAt(i+1);s[i]+=x*(c-50-(c>92?1:0))}}},q=ptok(Q.join(' '));add(q,1);if(text)add([...ptok(text)].filter(w=>!q.has(w)&&PW.w[w]&&PW.w[w][0]=='1'),.3);return s.map((v,i)=>[v,PW.k[i]]).sort((a,b)=>b[0]-a[0])}
// The terms of the subject that an answer uses, without the words of the question
async function terms(text,q){await subjects([],'');const i=PW.k.indexOf(st.t=='opt'?st.o.replace(/.*-literature$/,'english-literature'):st.t=='case'?'eth':st.t),Q=ptok(q),L=new Map();if(i<0)return null;for(const m of text.toLowerCase().replace(/['’]s/g,'').matchAll(/[a-z]{4,}/g)){const w=m[0];if(PSTOP.has(w))continue;const s=pstem(w),c=PW.w[s]?.charCodeAt(i+1);if(!c||PW.w[s][0]!='1'||Q.has(s)||L.has(s))continue;const v=c-50-(c>92?1:0);if(v>=9)L.set(s,[v,w])}return{n:L.size,list:[...L.values()].sort((a,b)=>b[0]-a[0]).slice(0,10).map(x=>x[1])}}
const own_=k=>KEEP.some(x=>(x[1]||x[0])==k);
// or by the name on the cover or at the head of a page
async function paperOf(B,A){const H=[];B.forEach((p,n)=>{(p.x||[]).slice(0,n?3:40).forEach(x=>H.push(x.t));p.b.forEach((b,i)=>{if(b.h||i<(n?2:8))H.push(b.t)})});const T_=H.filter(t=>words(t)<14&&!ASK.test(t)).join('\n');
  let m=/(?:general\s*studies|\bG\.?\s?S\.?)\W{0,3}(?:paper)?\W{0,3}(IV|I{1,3}|[1-4])\b/i.exec(T_);if(m){const n={I:1,II:2,III:3,IV:4}[m[1].toUpperCase()]||+m[1];st.t=['gs1','gs2','gs3','eth'][n-1];return}
  if(/\bethics\b.*\b(integrity|aptitude)\b/i.test(T_)){st.t='eth';return}
  if(/\bP\.?S\.?I\.?R\b|political science/i.test(T_)){st.t='opt';st.o='psir';return}if(/pub(lic)?\W{0,2}ad(ministratio)?n?/i.test(T_)){st.t='opt';st.o='public-administration';return}
  const o=MM.opts().find(o=>{const n=o.name.replace(/\s*\(.*/,'');return n.length>5&&T_.split('\n').some(t=>t.length<n.length*1.7+8&&t.toLowerCase().includes(n.toLowerCase()))});if(o){st.t='opt';st.o=o.id;return}
  if(T_.split('\n').some(t=>/\bessay\b/i.test(t)&&words(t)<6)||A.length&&A.every(a=>a.m==125)){st.t='essay';return}
  if(A.length&&A.length<3&&A.every(a=>!ASK.test(a.q)&&!/\?/.test(a.q))&&B.reduce((n,p)=>n+p.b.reduce((x,b)=>x+words(b.t),0),0)>=700*A.length){st.t='essay';return}
  const Q=A.map(a=>a.q),R=await subjects(Q,B.map(p=>p.b.map(b=>b.t).join(' ')).join(' ')).catch(()=>[]),best=R.find(x=>own_(x[1]));if(R[0]&&!own_(R[0][1])&&R[0][0]>20&&R[0][0]-best[0]>(/^(history|geography)$/.test(R[0][1])?25:12)){st.t='opt';st.o=R[0][1];return}
  // GS or one of the three optionals with notes: both signs together
  const V=await guess(Q),mv=Math.max(...V,.001),ms=Math.max(1,best?.[0]||1),C=KEEP.map((k,i)=>2.2*V[i]/mv+Math.max(0,(R.find(x=>x[1]==(k[1]||k[0]))||[0])[0])/ms),i=C.indexOf(Math.max(...C));if(best){st.t=KEEP[i][0];if(KEEP[i][1])st.o=KEEP[i][1]}}
// The topic of an essay carries no direction word: it is what stands at the top, before the long text
const HE=/\bessay\b|निबंध/i;
function topic(B){const all=B.flatMap(p=>p.b.map((b,i)=>({p:p.p,i,y:b.y,t:b.t,h:b.h}))),N=all.reduce((n,b)=>n+words(b.t),0),head=all.slice(0,8).some(b=>HE.test(b.t)&&words(b.t)<7);if(N<900&&!(head&&N>250))return[];
  const k=all.findIndex(b=>!b.h&&words(b.t)>2&&!HE.test(b.t)&&!HEAD.test(b.t));if(k<0)return[];let e=k,q='';for(let j=k;j<k+4&&j<all.length;j++){if(j>k&&/^\W*(ans|intro|उत्तर|प्रस्तावना)/i.test(all[j].t))break;q+=' '+all[j].t;e=j;if(/[.?!।"”’)]\W*$/.test(all[j].t)&&words(q)>3)break}
  q=q.replace(MKS,' ').replace(/^\W*(?:(?:q\w*|topic|\d{1,2})\W+)*/i,'').replace(/\s+/g,' ').trim();const f=all[e+1],l=all.at(-1);if(words(q)<3||words(q)>45||!f)return[];return[{no:'1',q:q[0].toUpperCase()+q.slice(1),m:125,w:[all[k].p,all[k].y,all[e].p==all[k].p?all[e].y:all[k].y+4],at:[[f.p,f.i],[l.p,l.i]]}]}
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
  if(!job&&!pages.length){$('ck-msg').textContent='Choose the PDF of your copy first.';return}
  st.all=1;const own=st.q.trim();
  await begin(async say=>{if(!job){await readAll(say);say('Finding the questions and answers.');const B=BL();await know(isH(B.slice(0,4).map(p=>p.b.map(b=>b.t).join(' ')).join(' ')));
      if(words(B.map(p=>p.b.map(b=>b.t).join(' ')).join(' '))<8)throw Error('empty');
      let A=await place(B);if(!A.length&&(st.au||st.t=='essay'))A=topic(B);if(!A.length){const E_=B.filter(p=>p.b.some(b=>!b.h)),f=E_[0]||B[0],l=E_.at(-1)||B.at(-1);A=[{no:'1',q:own.length>7?own:'',m:own.length>7?st.m:0,at:[[f.p,Math.max(0,f.b.findIndex(b=>!b.h))],[l.p,l.b.length-1]]}].map(a=>size(a,words(B.map(p=>p.b.map(b=>b.t).join(' ')).join(' '))))}
      if(st.au&&A[0].q)await paperOf(B,A);if(st.t=='essay')A.forEach(a=>{a.m=125;delete a.g});if(st.t=='opt')A=A.map(a=>a.g&&a.at?size({...a,m:0},words(cut2(a,B).map(p=>p.b.map(b=>b.t).join(' ')).join(' '))):a);
      job={B:B.map(p=>({p:p.p,b:p.b.map(b=>({y:b.y,t:b.t,c:b.c}))})),t:st.t,o:st.o,au:st.au,n:pages.length,A,ok:0};store();ask();board();$('ck-out').focus({preventScroll:true});$('ck-out').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'});return}
    st.t=job.t;st.o=job.o;if(job.ok===0){keep();job.ok=1;store()}
    await each(say);const n=job.A.filter(a=>a.r);if(n.length==1){const d=$('ck-out').querySelector('details.cka');if(d)d.open=true}
    if(n.length){$('ck-out').focus({preventScroll:true});$('ck-out').scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})}})}
async function each(say){const n=job.A.filter(a=>a.at).length;board();for(const a of job.A)if(a.at&&!a.r&&words(a.q)>2){if(stopped)throw Error('stop');say(`${T('Marking the answers.')} ${job.A.filter(x=>x.r).length} / ${n}.`);bar(job.A.filter(x=>x.r).length,n);a.r=await as(a,()=>markOne(cut(a),true,say));store();board()}board()}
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
const cut2=(a,B)=>B.filter(p=>p.p>=a.at[0][0]&&p.p<=a.at[1][0]).map(p=>({p:p.p,b:p.b.filter((_,i)=>(p.p>a.at[0][0]||i>=a.at[0][1])&&(p.p<a.at[1][0]||i<=a.at[1][1]))})),cut=a=>cut2(a,job.B);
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
// Before anything is marked the student compares every question with the picture of the copy
function confirm_(){
  const o=$('ck-out'),A=job.A,none=A.some(a=>words(a.q)<3);
  const sel=(i,k,v)=>`<select data-map="${i}" data-k="${k}" aria-label="${k?'Last page':'First page'}"><option value="">–</option>${Array.from({length:job.n},(_,p)=>`<option${v==p+1?' selected':''}>${p+1}</option>`).join('')}</select>`;
  o.innerHTML=`<section class="ckr"><h2>${none?'Write the question':'Are these your questions?'}</h2>${none?'<p class="warn">No question is written on this copy, or it could not be read. Write it in the box and set the marks.</p>':''}<p>Compare each question with the picture of your copy and correct any wrong word. The marking starts only when you press the button below.</p><div class="tools ckt"><label>Paper<select id="ck-p">${TYP.filter(x=>x[0]!='opt'&&x[0]!='case').map(([k,n])=>`<option value="${k}"${(st.t=='case'?'eth':st.t)==k?' selected':''}>${n}</option>`).join('')}<optgroup label="Optional subject">${MM.opts().map(o=>`<option value="o:${E(o.id)}"${st.t=='opt'&&st.o==o.id?' selected':''}>${E(o.name)}</option>`).join('')}</optgroup></select></label></div>
  ${A.map((a,i)=>`<div class="cqc"><h3><span>Question</span> ${E(a.no)||i+1}</h3><canvas data-cq="${i}" role="img" aria-label="This part of your copy" hidden></canvas><textarea data-q="${i}" rows="${Math.min(7,Math.max(2,Math.ceil(a.q.length/44)))}" aria-label="Question ${i+1}" data-en>${E(a.q)}</textarea><div class="tools two"><label>Marks<select data-m="${i}">${[...new Set([5,10,12,15,20,25,50,125,+a.m||15])].sort((x,y)=>x-y).map(m=>`<option${m==a.m?' selected':''}>${m}</option>`).join('')}</select></label><span class="mp"><span>Pages</span> ${sel(i,0,a.at?.[0][0])} ${sel(i,1,a.at?.[1][0])}</span></div>${a.g?'<small>Marks not found on the copy</small>':''}</div>`).join('')}
  <div class="row"><button data-ck="remap">The questions are right. Mark my copy</button><button class="quiet" data-ck="addq">Add a question that was missed</button></div></section>`;
  $('ck-p').addEventListener('change',e=>{const v=e.target.value;keep();const was=st.t;if(v[1]==':'){st.t='opt';st.o=v.slice(2)}else st.t=v;job.t=st.t;job.o=st.o;job.au=0;for(const a of job.A)if(st.t=='essay')a.m=125;else if(was=='essay'&&a.m==125){a.m=15;a.g=1}store();board()});
  A.forEach((a,i)=>{const w=a.w||(words(a.q)<3&&a.at?[a.at[0][0],2,20]:null),u=w&&pages[w[0]-1]?.u;if(!u)return;const m=new Image();m.onload=()=>{const c=o.querySelector(`[data-cq="${i}"]`);if(!c)return;const y=Math.max(0,w[1]-3.5)/100*m.height,h=Math.min(m.height-y,(w[2]-w[1]+8)/100*m.height);c.width=m.width;c.height=h;c.getContext('2d').drawImage(m,0,y,m.width,h,0,0,m.width,h);c.hidden=false};m.src=u})}
function board(){
  if(!job?.A)return;if(job.ok===0)return confirm_();const o=$('ck-out'),op=[...o.querySelectorAll('details[data-a][open]')].map(d=>d.dataset.a),A=job.A,E1=A.map(a=>a.r?as(a,()=>{const e=score(a.r);return{...e,out:OUT(e)}}):null),done=A.reduce((x,a,i)=>x+(a.r?E1[i].out:a.at?0:+a.m||0),0),tot=E1.reduce((x,e)=>x+(e?.tot||0),0),did=E1.reduce((x,e)=>x+(e?.out||0),0),ask_=a=>words(a.q)<3,pend=A.some(a=>a.at&&!a.r&&!ask_(a)),none=A.some(a=>a.at&&ask_(a)),np=job.n,pn=st.t=='opt'?(MM.opts().find(o=>o.id==st.o)||{}).name:(TYP.find(x=>x[0]==st.t)||[])[1];
  // the pattern of the whole copy: which segment earns and which loses, over all answers
  const G={};E1.forEach(e=>e?.seg.forEach((g,i)=>{if(!g.skip){const x=G[i]??={n:g.n,g:0,m:0};x.g+=g.got;x.m+=g.max}}));const P=Object.values(G).map(x=>({...x,v:x.g/x.m})).sort((a,b)=>b.v-a.v),tips={};A.forEach(a=>arr(a.r?.next).forEach((t,i)=>tips[t]=(tips[t]||0)+3-i));const plan=Object.entries(tips).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]),miss=A.filter(a=>!a.at);
  const sel=(i,k,v)=>`<select data-map="${i}" data-k="${k}" aria-label="${k?'Last page':'First page'}"><option value="">–</option>${Array.from({length:np},(_,p)=>`<option${v==p+1?' selected':''}>${p+1}</option>`).join('')}</select>`;
  o.innerHTML=`<section class="ckr"><div class="ckh"><div class="ckm">${done?`<b>${tot}</b><span>out of ${done}</span>`:'<b>?</b>'}</div><div><h2>${none&&!tot?'Write the question':pend?'Marking goes on':band(tot/Math.max(1,did)*100)}</h2><p><span>${A.length-miss.length} of ${A.length} questions attempted</span>${miss.length&&did?`. <span>In the attempted answers: ${tot} of ${did}</span>`:''}</p></div></div>
  ${!pend&&P.length?`<h2>The copy as a whole</h2><table class="ckg"><tbody>${P.map(x=>`<tr><th scope="row">${x.n}</th><td><b>${x.g}</b> / ${x.m}<i><u style="width:${x.v*100}%"></u></i></td><td></td></tr>`).join('')}</tbody></table>${plan.length?`<h3>What to work on first</h3><ol class="pts">${plan.map(x=>`<li>${say(x)}</li>`).join('')}</ol>`:''}`:''}
  <h2>Questions read from your copy</h2>${none?'<p class="warn">The question could not be found on this copy. Write it in the box, set the marks and press the button below the table.</p>':''}<p><span>Paper</span>: <b>${E(pn||'')}</b>. <span>${job.au?'If the paper is wrong, choose the right one above.':''}</span></p><p>Compare each question with your copy. You can correct the words, the marks and the pages. Then press the button below the table.</p><div class="scroll"><table class="ckq"><thead><tr><th>Question</th><th>Pages</th><th>Marks</th><th>Result</th></tr></thead><tbody>${A.map((a,i)=>`<tr><th scope="row"><button class="link" data-ck="goq" data-i="${i}">${E(a.no)||i+1}</button><textarea data-q="${i}" rows="${Math.min(6,Math.max(2,Math.ceil(a.q.length/46)))}" aria-label="Question ${i+1}" data-en>${E(a.q)}</textarea></th><td class="mp">${sel(i,0,a.at?.[0][0])} ${sel(i,1,a.at?.[1][0])}</td><td>${a.r?`<b>${E1[i].tot}</b> / `:''}<select data-m="${i}" aria-label="Marks">${[...new Set([5,10,12,15,20,25,50,125,+a.m||15])].sort((x,y)=>x-y).map(m=>`<option${m==a.m?' selected':''}>${m}</option>`).join('')}</select>${a.g?'<small>Marks not found on the copy</small>':''}</td><td>${a.r?band(E1[i].tot/E1[i].out*100):a.at?ask_(a)?'Question missing':'Waiting':'Not attempted'}</td></tr>`).join('')}</tbody></table></div><div class="row"><button class="quiet" data-ck="remap">Mark again with these corrections</button><button class="quiet" data-ck="addq">Add a question that was missed</button></div>
  <h2>Each answer</h2>${A.map((a,i)=>a.r?`<details class="cka" id="cka${i}" data-a="${i}"${op.includes(''+i)?' open':''}><summary><b>${say(a.no)}</b> <span>${E1[i].tot} / ${E1[i].out}</span></summary><p class="cq2">${say(a.q)}</p>${as(a,()=>report(a.r,cut(a),'q'+i+'-'))}</details>`:'').join('')}
  <div class="row">${pend?'':'<button data-ck="pdf">Download the checked copy</button>'}<button class="quiet" data-ck="copy">Copy the marking</button></div>${foot}</section>`}
const plain=()=>{const o=$('ck-out');o.querySelectorAll('details').forEach(d=>d.open=true);const t=o.innerText;return(st.all?'':st.q.trim()+'\n\n')+t};
// Corrected text goes back into the page it came from
function fix(box){box.querySelectorAll('[data-tr]').forEach(t=>{const p=+t.dataset.tr,L=t.value.split('\n').filter(x=>x.trim()),put=(b,o)=>L.map((x,i)=>({y:(b[i]||b.at(-1)||{y:5}).y,t:x,c:b[i]?.t==x?b[i].c:1}));
  if(st.all){const a=job.A[+box.dataset.i],J=job.B.find(x=>x.p==p),part=cut(a).find(x=>x.p==p).b,i=J.b.indexOf(part[0]),N=put(part);J.b.splice(i,part.length,...N);const d=N.length-part.length;for(const q of job.A)if(q.at)for(const e of q.at)if(e[0]==p&&e[1]>=i+part.length-1)e[1]+=d}else pages[p-1].r=put(pages[p-1].r)})}
// What the student corrected in the table: words, marks and pages of each question. Changed answers are marked again
function keep(){const D=x=>document.querySelector('#ck-out '+x),out=[];job.A.forEach((a,i)=>{const q=D(`[data-q="${i}"]`)?.value.replace(/\s+/g,' ').trim()??a.q,m=+D(`[data-m="${i}"]`)?.value||a.m,x=+D(`[data-map="${i}"][data-k="0"]`)?.value||0,y=Math.max(x,+D(`[data-map="${i}"][data-k="1"]`)?.value||x);
  if(!q&&!x)return;if(q!=a.q||m!=a.m){a.q=q;a.m=m;delete a.g;delete a.r}if(!x){a.at=null;delete a.r}else if(!a.at||a.at[0][0]!=x||a.at[1][0]!=y){a.at=[[x,0],[y,9999]];delete a.r}out.push(a)});job.A=out}
async function click(e){
  const b=e.target.closest('[data-ck]');if(!b)return;const k=b.dataset.ck;
  if(k=='full')full();else if(k=='whole')whole();else if(k=='stop')halt();
  else if(k=='addq'){if(busy)return;keep();job.A.push({no:String(job.A.length+1),q:'',m:10,at:[[1,0],[1,9999]]});store();board();$('ck-out').querySelector(`[data-q="${job.A.length-1}"]`)?.focus()}
  else if(k=='drop'){job=null;drop();pages.forEach(p=>delete p.r);$('ck-out').innerHTML='';go()}
  else if(k=='goq'){const d=$('cka'+b.dataset.i);if(d){d.open=true;d.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'})}}
  else if(k=='del'){if(busy)return;pages.splice(+b.dataset.i,1);if(job){job=null;drop()}thumbs();go()}
  else if(k=='remap'){if(busy)return;keep();job.ok=1;store();begin(each)}
  else if(k=='again'){if(busy)return;const box=b.closest('details');box.dataset.i=(b.dataset.i.match(/\d+/)||[''])[0];fix(box);if(st.all){delete job.A[+box.dataset.i].r;store();begin(each)}else begin(async say=>{say('Marking the answer.');res={r:await markOne(BL(),true,say),B:BL()};show()})}
  else if(k=='pick'){await pick(b.dataset.l,b.dataset.q);b.closest('details').open=false;ask()}
  else if(k=='pin'){e.preventDefault();const n=$('ckr'+b.dataset.i);n.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'});document.querySelectorAll('.ckn .on').forEach(x=>x.classList.remove('on'));n.classList.add('on')}
  else if(k=='pdf'){if(busy||b.disabled)return;b.disabled=true;const t=b.textContent;try{await checked(x=>b.textContent=x)}catch(e){console.warn(e);b.textContent='The file could not be made. Try again.';await new Promise(r=>setTimeout(r,2500))}b.disabled=false;b.textContent=t}
  else if(k=='copy')copy(plain(),t=>{b.textContent=t;setTimeout(()=>b.textContent='Copy the marking',2500)});
  else if(k=='new'){res=null;st.text='';st.q='';st.s=0;st.ref=null;$('ck-out').innerHTML='';ask();$('ck-q').focus()}
}
window.ckLang=()=>{recs=null;st.ref=null;const v=$('v-check');if(v.dataset.on){delete v.dataset.on;const n=v.cloneNode(false);v.replaceWith(n);if(!n.hidden){view();thumbs()}}};
window.checkView=view;window.checkOpen=open;
})();
