// The reader of "Check my copy": finds the lines on a page, reads handwriting, and turns sentences into numbers that can be compared.
// It runs in the background on the student's own device. No page leaves the device.
importScripts('lib/reader/ort.wasm.min.js');
ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=new URL('lib/reader/',location.href).href;
const HF='https://huggingface.co/Xenova/',SRC={enc:HF+'trocr-small-handwritten/resolve/main/onnx/encoder_model_fp16.onnx',dec:HF+'trocr-small-handwritten/resolve/main/onnx/decoder_model_merged_quantized.onnx',mini:HF+'all-MiniLM-L6-v2/resolve/main/onnx/model_quantized.onnx'},SIZE=/*sizes*/{enc:43954313,dec:40527613,mini:22972370,find:1780590,fast:12171359,mid:31124739}/*end*/;
const VER={fast:2}; // raise the number when a file is replaced
// The large files are fetched once and then kept by the browser
async function file(k,on){
  const c=await caches.open('mimansa-reader-2').catch(()=>null),own=new URL('lib/reader/'+k+'.onnx'+(VER[k]?'?v='+VER[k]:''),location.href).href,hit=await c?.match(own);
  if(hit)return new Uint8Array(await hit.arrayBuffer());
  for(const u of[SRC[k],own])if(u)try{const r=await fetch(u);if(!r.ok||!r.body)continue;const o=new Uint8Array(SIZE[k]),rd=r.body.getReader();let n=0;for(;;){const{done,value}=await rd.read();if(done)break;if(n+value.length>o.length)throw Error('size');o.set(value,n);n+=value.length;on?.(value.length)}
    if(n!=o.length)throw Error('size');await c?.put(own,new Response(o)).catch(()=>{});return o}catch(e){if(u==own)throw e}throw Error('load')}
const opt={executionProviders:['wasm'],graphOptimizationLevel:'all'};
let R=null,M=null,Q=null,MID=null;const J=u=>fetch(u).then(r=>r.json());
const quick=on=>Q??=(async()=>{const[f,r,c,l,g]=await Promise.all([file('find',on),file('fast',on),J('lib/reader/letters.json'),J('lib/reader/lexicon.json'),J('lib/reader/pairs.json').catch(()=>null)]);lexicon(l,c);pairs(g);return{f:await ort.InferenceSession.create(f,opt),r:await ort.InferenceSession.create(r,opt),c}})().catch(e=>{Q=null;throw e});
const middle=on=>MID??=file('mid',on).then(a=>ort.InferenceSession.create(a,opt)).catch(e=>{MID=null;throw e});
const reader=on=>R??=(async()=>{const[a,b,p,w]=await Promise.all([file('enc',on),file('dec',on),J('lib/reader/pieces.json'),J('lib/reader/words.json')]);return{e:await ort.InferenceSession.create(a,opt),d:await ort.InferenceSession.create(b,opt),p}})().catch(e=>{R=null;throw e});
const mini=on=>M??=(async()=>{const[a,w]=await Promise.all([file('mini',on),J('lib/reader/words.json')]);return{s:await ort.InferenceSession.create(a,opt),v:new Map(w.map((x,i)=>[x,i]))}})().catch(e=>{M=null;throw e});

// Where text stands on a page. The finder gives a map of text; joined spots of it become pieces, pieces become lines
async function find(b){
  const{f}=await quick(),k=Math.min(1.6,1280/Math.max(b.width,b.height)),W=Math.max(32,Math.round(b.width*k/32)*32),H=Math.max(32,Math.round(b.height*k/32)*32),c=new OffscreenCanvas(W,H),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(b,0,0,W,H);
  const d=x.getImageData(0,0,W,H).data,N=W*H,t=new Float32Array(3*N);for(let i=0;i<N;i++){t[i]=(d[i*4+2]/255-.485)/.229;t[N+i]=(d[i*4+1]/255-.456)/.224;t[2*N+i]=(d[i*4]/255-.406)/.225}
  const o=await f.run({[f.inputNames[0]]:new ort.Tensor('float32',t,[1,3,H,W])}),p=o[f.outputNames[0]].data,L=new Int32Array(N),B=[],st=new Int32Array(N);let n=0;
  const kx=b.width/W,ky=b.height/H;
  for(let s=0;s<N;s++){if(p[s]<=.35||L[s])continue;n++;let q=0,c=0,sp=0,sx=0,sy=0;const X=[],Y=[];st[q++]=s;L[s]=n;while(q){const i=st[--q],u=i%W,v=(i-u)/W;c++;sp+=p[i];sx+=u;sy+=v;X.push(u);Y.push(v);if(u&&!L[i-1]&&p[i-1]>.35){L[i-1]=n;st[q++]=i-1}if(u<W-1&&!L[i+1]&&p[i+1]>.35){L[i+1]=n;st[q++]=i+1}if(v&&!L[i-W]&&p[i-W]>.35){L[i-W]=n;st[q++]=i-W}if(v<H-1&&!L[i+W]&&p[i+W]>.35){L[i+W]=n;st[q++]=i+W}}
    if(c<14||sp/c<.42)continue;const mx=sx/c,my=sy/c;let a=0,e=0,z=0,x0=1e9,x1=-1,y0=1e9,y1=-1;for(let i=0;i<c;i++){const u=X[i]-mx,v=Y[i]-my;a+=u*u;e+=v*v;z+=u*v;x0=Math.min(x0,X[i]);x1=Math.max(x1,X[i]+1);y0=Math.min(y0,Y[i]);y1=Math.max(y1,Y[i]+1)}
    let g=0;if(x1-x0>1.6*(y1-y0))g=Math.tan(Math.max(-.5,Math.min(.5,.5*Math.atan2(2*z,a-e))));let v0=1e9,v1=-1e9;for(let i=0;i<c;i++){const v=Y[i]-my-(X[i]-mx)*g;v0=Math.min(v0,v);v1=Math.max(v1,v)}
    const w=x1-x0,h=Math.min(v1-v0+1,c/w*1.25+1),r=h*w/(2*(h+w));B.push({x0:(x0-r)*kx,x1:(x1+r)*kx,y:my*ky,mx:mx*kx,t:g*ky/kx,h:(h+2*r)*ky})}
  const m=rule(b);return rows(m?B.filter(a=>(a.x0+a.x1)/2<m(a.y)):B)}
// The printed line at the right of an answer booklet. What stands beyond it is the notice of the margin and not the answer
function rule(b){const W=500,H=Math.round(b.height*W/b.width),c=new OffscreenCanvas(W,H),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(b,0,0,W,H);const d=x.getImageData(0,0,W,H).data,G=new Float32Array(W*H),D=new Uint8Array(W*H);for(let i=0;i<W*H;i++)G[i]=(d[i*4]+d[i*4+1]+d[i*4+2])/3;
  for(let y=0;y<H;y++)for(let i=4;i<W-4;i++){const k=y*W+i;D[k]=Math.min(G[k-4],G[k+4])-Math.min(G[k],G[k-1],G[k+1])>22?1:0}
  let best=0,bt=0,bx=0;const y0=Math.round(H*.16),y1=Math.round(H*.86);for(let t=-.05;t<=.0501;t+=.004)for(let u=Math.round(W*.72);u<W*.95;u++){let n=0;for(let y=y0;y<y1;y+=2){const i=Math.round(u+t*(y-H/2));if(i>3&&i<W-4&&D[y*W+i])n++}if(n>best){best=n;bt=t;bx=u}}
  if(best<(y1-y0)/2*.72)return null;const k=b.width/W;return y=>(bx+bt*(y/k-H/2))*k-2*k}
const med=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[b.length>>1]:0};
function rows(B){if(!B.length)return[];const m=med(B.map(b=>b.h)),T=med(B.filter(b=>b.x1-b.x0>3*b.h).map(b=>b.t)),at=(b,x)=>b.y+(x-b.mx)*(b.x1-b.x0>4*b.h?b.t:T),R=[];
  for(const b of B.filter(b=>b.h>m*.35).sort((a,c)=>a.y-a.mx*T-c.y+c.mx*T)){let best=null,bs=.42;for(const r of R.slice(-6))for(const a of r){const gap=Math.max(b.x0-a.x1,a.x0-b.x1);if(gap<-.5*Math.min(b.x1-b.x0,a.x1-a.x0)||gap>9*m)continue;const xm=b.x0>a.x0?(b.x0+a.x1)/2:(a.x0+b.x1)/2,ov=1-Math.abs(at(a,xm)-at(b,xm))/((a.h+b.h)/2)-Math.max(0,gap/m-2)*.03;if(ov>bs){bs=ov;best=r}}best?best.push(b):R.push([b])}
  return R.map(r=>r.sort((a,c)=>a.x0-c.x0))}
// One line or one piece of it, turned level and cut out
function strip(b,r,H,pad=0){const x0=Math.min(...r.map(a=>a.x0)),x1=Math.max(...r.map(a=>a.x1));let W=0,sx=0,sy=0,h=0;const P=[];for(const a of r){const w=a.x1-a.x0;h+=a.h*w;for(const v of[a.x0,a.x1]){const y=a.y+(v-a.mx)*a.t;P.push([v,y,w]);W+=w;sx+=w*v;sy+=w*y}}h=Math.max(h/(W/2),med(r.map(a=>a.h)));sx/=W;sy/=W;
  let xx=0,xy=0;for(const[u,v,w]of P){xx+=w*(u-sx)**2;xy+=w*(u-sx)*(v-sy)}const s=x1-x0>1.5*h&&xx?xy/xx:0,dv=Math.max(...P.map(([u,v])=>Math.abs(v-sy-s*(u-sx)))),hh=h*(1+2*pad)+Math.min(dv,h*.35),l=x0-h*.1,w=x1-x0+h*.2,c=new OffscreenCanvas(Math.max(16,Math.min(2400,Math.round(w*H/hh))),H),x=c.getContext('2d',{willReadFrequently:true}),kx=c.width/w,ky=H/hh,top=sy-s*(sx-l)-hh/2;
  x.fillStyle='#fff';x.fillRect(0,0,c.width,H);x.imageSmoothingQuality='high';x.setTransform(kx,-s*ky,0,ky,-l*kx,(s*l-top)*ky);x.drawImage(b,0,0);x.setTransform(1,0,0,1,0,0);return{c,x,y:(sy+s*((x0+x1)/2-sx))/b.height*100}}
// The fast reader: letters straight from the picture
async function fast(b,r,mid){const{r:R0,c}=await quick(),R=mid?await middle():R0,s=strip(b,r,48),W=Math.max(24,Math.min(1600,Math.ceil(s.c.width/8)*8)),t=new OffscreenCanvas(W,48),x=t.getContext('2d',{willReadFrequently:true});x.drawImage(s.c,0,0,W,48);const d=x.getImageData(0,0,W,48).data,N=W*48,p=new Float32Array(3*N);for(let i=0;i<N;i++){p[i]=d[i*4+2]/127.5-1;p[N+i]=d[i*4+1]/127.5-1;p[2*N+i]=d[i*4]/127.5-1}
  const o=(await R.run({[R.inputNames[0]]:new ort.Tensor('float32',p,[1,3,48,W])}))[R.outputNames[0]];return{...spell(o.data,o.dims[1],o.dims[2],c),y:s.y}}
// ---- letters become words. For every stretch between two gaps the word is taken that explains the ink best and is likely in such an answer;
// the same test decides whether a gap parts two words or stands inside one
let Z=null;
function lexicon(d,c){const w=d.w.split(' '),ix=new Map(c.map((x,i)=>[x,i+1])),by=new Map();w.forEach((x,i)=>{if(!by.has(x.length))by.set(x.length,{i:[],m:[]});const b=by.get(x.length);b.i.push(i);for(const y of x)b.m.push(ix.get(y))});
  Z={w,p:Float32Array.from(d.p),b:new Float32Array(w.length),at:new Map(w.map((x,i)=>[x,i])),by:[...by].map(([L,b])=>({L,i:Int32Array.from(b.i),m:Uint8Array.from(b.m)})),up:[...'abcdefghijklmnopqrstuvwxyz'].map(x=>[ix.get(x.toUpperCase()),ix.get(x)]),sp:ix.get(' '),pun:c.map((x,i)=>/[\p{L}\p{N} -]/u.test(x)?0:i+1).filter(Boolean)}}
function favour(a){if(!Z)return;Z.b.fill(0);for(const x of a||[]){const i=Z.at.get(x);if(i!==undefined)Z.b[i]=1.2}}
// Which word usually follows which: counted on the pages of Mimansa
let PR=null;function pairs(d){if(!d)return;PR=new Map();for(const l of d.b.split('\n')){const[a,n,s]=l.split(':'),m=new Map();let p=0;for(const x of s.split(' ')){const[k,c]=x.split('.');p+=+k;m.set(p,+(c||2))}PR.set(+a,{n:+n,m})}PR.N=d.n}
const LAM=.35,DROP=2.5,OOV=-9,BI=1,MIX=.35,TOP=5;
// Single letters that a hurried hand leaves of a short word
const ONE={g:['of'],y:['of','by'],d:['of'],s:['is'],t:['to']};
const after=(a,b)=>{if(!PR||a<0||b<0)return 0;const p=PR.get(a),u=(PR.get(b)?.n||1)/PR.N;return BI*Math.min(4.5,Math.log(MIX+(1-MIX)*(p?(p.m.get(b)||0)/(p.n+12):0)/u))};
function spell(q,T,V,c){
  const top=new Uint8Array(T),val=new Float32Array(T);for(let i=0;i<T;i++){let m=0,v=-1;for(let j=0;j<V;j++)if(q[i*V+j]>v){v=q[i*V+j];m=j}top[i]=m;val[i]=v}
  const plain=(a,b,skip)=>{let l=0,S='';for(let i=a;i<b;i++){const m=skip&&top[i]==Z.sp?0:top[i];if(m&&m!=l)S+=c[m-1];l=m}return S.trim()},any=(a,b)=>{for(let i=a;i<b;i++)if(top[i])return 1;return 0};
  const B=[];let s=0,i=0;for(;i<T;i++)if(top[i]==Z.sp||q[i*V+Z.sp]>.03){let e=i;while(e+1<T&&(top[e+1]==Z.sp||q[(e+1)*V+Z.sp]>.03))e++;if(i>s&&any(s,i))B.push([s,i]);s=e+1;i=e}
  if(s<T&&any(s,T))B.push([s,T]);if(!B.length)return{t:'',c:0};
  // letters without regard to capitals, signs counted as gaps
  const f=new Float32Array(T*V);for(let t=0;t<T;t++){const o=t*V;for(let j=0;j<V;j++)f[o+j]=q[o+j];for(const[u,l]of Z.up)f[o+l]+=f[o+u];let g=q[o]+q[o+Z.sp];for(const j of Z.pun)g+=q[o+j];f[o]=g;for(let j=0;j<V;j++)f[o+j]=Math.log(Math.max(1e-5,f[o+j]))}
  const part=(x,y)=>{const a=B[x][0],b=B[y][1],n=b-a,g=plain(a,b,y>x),core=g.replace(/[^A-Za-z]/g,'');let raw=0;for(let t=a;t<b;t++)raw+=Math.log(Math.max(1e-5,val[t]));const j=y>x;
    if(core.length<2||/\d/.test(g)){const o=[[raw+(!core||/\d/.test(g)?OOV*LAM:/^[ai]$/i.test(core)?-3.5*LAM:-2.2)-(j?3:0),g,Math.exp(raw/Math.max(1,n)),/^[ai]$/i.test(core)?Z.at.get(core.toLowerCase()):-1]];if(core.length==1&&!/\d/.test(g)&&!j)for(const x of ONE[core.toLowerCase()]||[]){const w=Z.at.get(x);if(w!==undefined)o.push([raw-1.9+Z.p[w]*LAM,g.replace(core,x),.6,w])}return o}
    const best=[];let worst=-1e9,gl=0;const rest=new Float32Array(n+1);
    // what every letter costs at the least in this stretch; a word that cannot win any more is not tried
    const ls=new Float32Array(V).fill(1e9);for(let t=a;t<b;t++){let m=-99;for(let k=0;k<V;k++)if(f[t*V+k]>m)m=f[t*V+k];gl+=m;rest[t-a]=m;for(let k=0;k<V;k++){const d=m-f[t*V+k];if(d<ls[k])ls[k]=d}}for(let t=n-1;t>=0;t--)rest[t]+=rest[t+1];
    for(const{L,i:I,m:M}of Z.by.filter(z=>!(z.L>n||z.L>core.length+5||z.L<core.length*.5-1)).sort((x,y)=>Math.abs(x.L-core.length)-Math.abs(y.L-core.length))){const S=2*L+1,A=new Float32Array(S);next:for(let k=0;k<I.length;k++){const w=I[k],pr=Z.p[w]*LAM+Z.b[w];const o=k*L;let ub=gl+pr+1e-3;for(let u=0;u<L;u++)ub-=ls[M[o+u]];if(ub<=worst)continue;A.fill(-1e9);A[0]=f[a*V];A[1]=f[a*V+M[o]];
        for(let t=1;t<n;t++){const F=(a+t)*V,z0=f[F],lo=Math.max(0,S-2*(n-t)-1),hi=Math.min(S-1,2*t+1);for(let u=hi;u>=lo;u--){let v=A[u];if(u&&A[u-1]>v)v=A[u-1];if(u&1){if(u>2&&M[o+(u>>1)]!=M[o+(u>>1)-1]&&A[u-2]>v)v=A[u-2];A[u]=v+f[F+M[o+(u>>1)]]}else A[u]=v+z0}if((t&3)==3){let m=-1e9;for(let u=lo;u<=hi;u++)if(A[u]>m)m=A[u];if(m+rest[t+1]+pr+1e-3<=worst)continue next}}
        const v=Math.max(A[S-1],A[S-2]);if(v+pr>worst){best.push([v+pr,w,v]);best.sort((x,y)=>y[0]-x[0]);if(best.length>TOP)best.pop();worst=best.length<TOP?-1e9:best.at(-1)[0]}}}
    const own=raw+OOV*LAM-DROP*Math.max(3,core.length)*.55-(j?2:0);const out=[[own,g,.25,-1]];if(!best.length)return out;
    const lead=/^[^A-Za-z]*/.exec(g)[0],tail=/[^A-Za-z]*$/.exec(g)[0];for(const[z,i,v]of best){const w=Z.w[i];if(z>best[0][0]-6)out.push([z,lead+(core[0]<='Z'?w[0].toUpperCase()+w.slice(1):w)+tail,Math.exp(-Math.max(0,gl-v)/Math.max(3,w.length)),i])}return out};
  const N=B.length,D=[[{v:0,w:-1}]];for(let e=1;e<=N;e++){const E=[];for(let st=Math.max(0,e-4);st<e;st++){if(st<e-1&&B[e-1][1]-B[st][0]>42)continue;let g=0;if(st){let m=1e-3;for(let t=B[st-1][1];t<=B[st][0]&&t<T;t++)m=Math.max(m,q[t*V+Z.sp]);g=Math.log(m)*.5}for(const r of part(st,e-1)){let b=null,bv=-1e18;for(const p of D[st]){const v=p.v+after(p.w,r[3]);if(v>bv){bv=v;b=p}}if(b)E.push({v:bv+r[0]+g,w:r[3],r,b})}}E.sort((x,y)=>y.v-x.v);D[e]=E.slice(0,14)}
  const o=[],w={};let k=0,n=0;for(let h=D[N][0];h?.r;h=h.b){o.unshift(h.r[1]);if(h.r[3]>=0)w[h.r[1].toLowerCase().replace(/[^a-z]/g,'')]=h.r[2];k+=h.r[2]*h.r[1].length;n+=h.r[1].length}return{t:o.join(' '),c:n?k/n:0,w}}
// Photos are grey and unevenly lit; the reader was taught on white paper. The paper becomes white, pale printed rules fade, ink stays
function white(x,W,H){const D=x.getImageData(0,0,W,H),d=D.data,S=40,cw=Math.ceil(W/S)+1,ch=Math.ceil(H/S)+1,B=new Float32Array(cw*ch),G=i=>.4*d[i]+.4*d[i+1]+.2*d[i+2];
  for(let r=0;r<ch;r++)for(let c=0;c<cw;c++){const h=new Uint16Array(256);let n=0;for(let y=Math.max(0,(r-1)*S);y<Math.min(H,(r+1)*S);y+=2)for(let i=Math.max(0,(c-1)*S);i<Math.min(W,(c+1)*S);i+=2){h[G((y*W+i)*4)|0]++;n++}let k=n*.3,v=255;for(;v>0&&k>0;v--)k-=h[v];B[r*cw+c]=Math.max(60,v)}
  for(let y=0;y<H;y++){const fy=y/S,r=fy|0,b=fy-r;for(let i=0;i<W;i++){const fx=i/S,c=fx|0,a=fx-c,bg=(B[r*cw+c]*(1-a)+B[r*cw+c+1]*a)*(1-b)+(B[(r+1)*cw+c]*(1-a)+B[(r+1)*cw+c+1]*a)*b,k=(y*W+i)*4,v=d[k]-d[k+1]>34&&d[k]-d[k+2]>18?255:Math.max(0,Math.min(255,(G(k)/bg-.2)/.62*255));d[k]=d[k+1]=d[k+2]=v}}
  x.putImageData(D,0,0)}
async function careful(b,r){const s=strip(b,r,112,.2);white(s.x,s.c.width,112);const c=new OffscreenCanvas(384,384),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(s.c,0,0,384,384);const d=x.getImageData(0,0,384,384).data,o=new Float32Array(3*147456);for(let i=0;i<147456;i++)for(let j=0;j<3;j++)o[j*147456+i]=d[i*4+j]/127.5-1;return read(o)}
async function read(px){
  const{e,d,p}=await reader(),h=(await e.run({pixel_values:new ort.Tensor('float32',px,[1,3,384,384])})).last_hidden_state,T=(t,v,s)=>new ort.Tensor(t,v,s);
  let f={input_ids:T('int64',[2n],[1,1]),encoder_hidden_states:h,use_cache_branch:T('bool',[false],[1])},ids=[],pr=0;
  for(let i=0;i<6;i++)for(const a of['decoder','encoder'])for(const b of['key','value'])f[`past_key_values.${i}.${a}.${b}`]=T('float32',new Float32Array(0),[1,8,0,32]);
  for(let s=0;s<70;s++){const r=await d.run(f),l=r.logits.data,V=r.logits.dims[2],o=l.length-V;let m=0,mv=-1e9;for(let i=0;i<V;i++)if(l[o+i]>mv){mv=l[o+i];m=i}
    let z=0;for(let i=0;i<V;i++)z+=Math.exp(l[o+i]-mv);pr-=Math.log(z);if(m==2)break;ids.push(m);
    const g={input_ids:T('int64',[BigInt(m)],[1,1]),encoder_hidden_states:h,use_cache_branch:T('bool',[true],[1])};for(let i=0;i<6;i++)for(const b of['key','value']){g[`past_key_values.${i}.decoder.${b}`]=r[`present.${i}.decoder.${b}`];g[`past_key_values.${i}.encoder.${b}`]=s?f[`past_key_values.${i}.encoder.${b}`]:r[`present.${i}.encoder.${b}`]}f=g;
    if(ids.length>12&&ids.slice(-4).join()==ids.slice(-8,-4).join())break}
  return{t:ids.map(i=>p[i]||'').join('').replace(/▁/g,' ').trim(),c:Math.exp(pr/Math.max(1,ids.length))}}
// Two readings of one line are joined word by word. Words that exist, and sure readings, win
let LX=null;const low=t=>t.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),ed=(a,b)=>{let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));p=c}return p[b.length]};
const lex=w=>{const k=low(w);if(!k)return .3;if(/^\d+$/.test(k))return .7;if(LX.has(k))return 1;for(const s of['s','ed','ing','ly','es'])if(k.endsWith(s)&&LX.has(k.slice(0,-s.length)))return .85;return 0},sc=p=>{const w=p.split(' ').filter(Boolean);return w.length?w.reduce((a,x)=>a+lex(x),0)/w.length:0};
function join(t,ct,p,cp){if(!p)return t;if(!t)return p;const A=t.split(/\s+/),B=p.split(/\s+/),n=A.length,m=B.length,c=(x,y)=>{x=low(x)||x;y=low(y)||y;return ed(x,y)/Math.max(1,x.length,y.length)},D=[],F=[];
  for(let i=0;i<=n;i++){D.push([]);F.push([]);for(let j=0;j<=m;j++){if(!i&&!j){D[0][0]=0;continue}let b=1e9,f='';const g=(v,k)=>{if(v<b){b=v;f=k}};if(i&&j)g(D[i-1][j-1]+c(A[i-1],B[j-1])*1.2,'s');if(i)g(D[i-1][j]+.7,'d');if(j)g(D[i][j-1]+.7,'i');if(i>1&&j)g(D[i-2][j-1]+c(A[i-2]+A[i-1],B[j-1])*1.2+.1,'2');if(i&&j>1)g(D[i-1][j-2]+c(A[i-1],B[j-2]+B[j-1])*1.2+.1,'1');D[i][j]=b;F[i][j]=f}}
  if(D[n][m]/Math.max(n,m)>.5&&ct<.9)return p;const R=[];let i=n,j=m;while(i||j){const f=F[i][j];if(f=='s')R.push([A[--i],B[--j]]);else if(f=='d')R.push([A[--i],'']);else if(f=='i')R.push(['',B[--j]]);else if(f=='2'){R.push([A[i-2]+' '+A[i-1],B[j-1]]);i-=2;j--}else{R.push([A[i-1],B[j-2]+' '+B[j-1]]);i--;j-=2}}
  const o=[];for(const[x,y]of R.reverse()){if(low(x)==low(y)){o.push(/[A-Z]/.test(y)?y:x||y);continue}if(!x){if(sc(y)>.6&&cp>.7)o.push(y);continue}if(!y){if(low(x)&&ct>.75&&sc(x)>.8)o.push(x);continue}o.push(sc(x)*.8+ct*.5>=sc(y)*.8+cp*.5+.12?x:y)}
  return o.join(' ')}
// The text of the large reader is laid on the lines of the page, letter by letter against what the small reader saw there.
// A line that the large reader left out keeps the small reading; a word that does not exist gives way to a real word that the ink shows
const key=s=>s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]/gu,'');
function lay(L,text){const W=[];for(const l of text.split('\n'))for(const w of l.split(/\s+/))if(w)W.push({w,k:key(w)});let a='',b='';const al=[],bw=[];L.forEach((l,i)=>{for(const c of key(l.t)){a+=c;al.push(i)}});W.forEach((w,i)=>{for(const c of w.k){b+=c;bw.push(i)}});
  const n=a.length,m=b.length,S=m+1;if(!n||!m||n*m>2.5e7)return null;const D=new Uint16Array((n+1)*S);for(let j=0;j<=m;j++)D[j]=j;for(let i=1;i<=n;i++){D[i*S]=i;for(let j=1;j<=m;j++)D[i*S+j]=Math.min(D[(i-1)*S+j-1]+(a[i-1]!=b[j-1]),D[(i-1)*S+j]+1,D[i*S+j-1]+1)}
  const V=W.map(()=>new Map());let i=n,j=m,hit=0;while(i&&j){const v=D[i*S+j],g=a[i-1]==b[j-1];if(v==D[(i-1)*S+j-1]+!g){hit+=g;const M=V[bw[j-1]];M.set(al[i-1],(M.get(al[i-1])||0)+(g?1:.3));i--;j--}else if(v==D[i*S+j-1]+1)j--;else i--}
  let last=0;const O=L.map(()=>[]);W.forEach((w,k)=>{let b=-1,s=0;for(const[x,v]of V[k])if(v>s){s=v;b=x}if(b<last)b=last;last=b;O[b].push(w.w)});return{L:O.map(x=>x.join(' ')),ok:hit/Math.max(n,m)}}
const SURE=.65,GAP=1.5,usual=w=>{const i=Z?.at.get(low(w));return i===undefined?-14:Z.p[i]},real=w=>{const k=low(w);return k.length>3&&/^[a-z]+$/.test(k)&&LX.has(k)};
function settle(L,text){
  const T=text.split('\n').map(x=>x.replace(/[*_#`]+|<[^>]*>|\\[a-z]+/g,' ').trim()).filter(Boolean),C={};for(const l of T){const k=key(l);if(k.length>9&&(C[k]=(C[k]||0)+1)>2)return L}
  const y=lay(L,T.join('\n'));if(!y||y.ok<.35)return L;
  return L.map((l,i)=>{const g=y.L[i],w=l.t.split(/\s+/).filter(Boolean);if(key(g).length<key(l.t).length*.3)return l;
    const O=pair(g.split(' '),w).map(([a,b])=>!a?'':!b||low(a)==low(b)?a:real(b)&&(lex(a)<.8||(l.w?.[low(b)]||0)>=SURE||(l.w?.[low(b)]||0)>=.3&&usual(b)-usual(a)>GAP)?(/^[A-Z]/.test(a)?b[0].toUpperCase()+b.slice(1):b):a).filter(Boolean).join(' ');return{...l,t:O,c:.93,s:l.t}})}
function pair(A,B){const n=A.length,m=B.length,c=(x,y)=>{x=low(x)||x;y=low(y)||y;return ed(x,y)/Math.max(1,x.length,y.length)},D=[],F=[];for(let i=0;i<=n;i++){D.push([]);F.push([]);for(let j=0;j<=m;j++){if(!i&&!j){D[0][0]=0;continue}let b=1e9,f='';const g=(v,k)=>{if(v<b){b=v;f=k}};if(i&&j)g(D[i-1][j-1]+c(A[i-1],B[j-1])*1.2,'s');if(i)g(D[i-1][j]+.7,'d');if(j)g(D[i][j-1]+.7,'i');D[i][j]=b;F[i][j]=f}}
  const R=[];let i=n,j=m;while(i||j){const f=F[i][j];R.push(f=='s'?[A[--i],B[--j]]:f=='d'?[A[--i],'']:['',B[--j]])}return R.reverse()}
// The written part of the page without margins and printed head, for the large reader. A very long page goes in two parts
async function bands(b,I){const N=[];if(!I.length)return N;const h=med(I.map(x=>x.h)),x0=Math.max(0,Math.min(...I.map(x=>x.x0))-h*.7),x1=Math.min(b.width,Math.max(...I.map(x=>x.x1))+h*.7),n=Math.ceil(I.length/34),C=Array.from({length:n+1},(_,i)=>Math.round(I.length*i/n));
  for(let k=0;k<n;k++){const p=C[k],q=C[k+1],y0=p?(I[p-1].y+I[p].y)/2:I[0].y-h*1.1,y1=q<I.length?(I[q-1].y+I[q].y)/2:I.at(-1).y+h*1.1,t=Math.max(0,y0),w=x1-x0,g=Math.min(b.height,y1)-t;if(q<=p||g<8)continue;const c=new OffscreenCanvas(w,g);c.getContext('2d').drawImage(b,x0,t,w,g,0,0,w,g);N.push({p,q,b:await c.convertToBlob({type:'image/png'})})}return N}
async function page(B,deep,tell,fav){await quick();favour(fav);const b=await createImageBitmap(B,{imageOrientation:'from-image'}),L=await find(b),o=[],I=[];if(!LX){const[a,f]=await Promise.all([J('lib/reader/words.json'),J('content/facts.json')]);LX=new Set([...a.filter(w=>/^[a-z]{2,}$/.test(w)),...f.words.toLowerCase().split(' '),'a','i'])}
  for(const r of L){const P=[];for(const a of r.reduce((o,q)=>{const l=o.at(-1);l&&q.x0-l.at(-1).x1<q.h*.8?l.push(q):o.push([q]);return o},[]))P.push(await fast(b,a,deep));const p={t:P.map(x=>x.t).filter(Boolean).join(' '),c:P.length?P.reduce((a,x)=>a+x.c*x.t.length,0)/Math.max(1,P.reduce((a,x)=>a+x.t.length,0)):0};p.t=p.t.replace(/(?<=[a-z]{2,} )[gy](?= [a-z])/g,'of');let t=p.t,c=p.c;
    if(deep==1&&t.length>1&&!(c>.95&&sc(t)>.9)){const q=await careful(b,r);t=join(q.t,q.c,p.t,p.c);}
    const s=strip(b,r,8).y;if(t&&!/^\W*[A-Z0-9]{1,3}(\W+[A-Z0-9]{1,6}){2,}\W*$/.test(t)||t&&s<88&&s>6){o.push({y:s,t,c,f:p.t});if(deep==2)o.at(-1).w=Object.assign({},...P.map(x=>x.w));I.push({y:s*b.height/100,h:med(r.map(a=>a.h)),x0:r[0].x0,x1:Math.max(...r.map(a=>a.x1))})}tell(o.length,L.length)}
  const head=Math.max(-1,...o.filter(x=>x.y<22&&/\bU\W{0,3}P\W{0,3}S\W{0,3}C\b|question no|write any ?thing|in this part/i.test(x.t)).map(x=>x.y));const O=o.map(x=>x.y<=head+.4?{...x,h:1}:x);if(deep==2){const k=O.findIndex(x=>!x.h);if(k>=0)O.bands=(await bands(b,I.slice(k))).map(x=>({...x,p:x.p+k,q:x.q+k}))}b.close();return O}
// Sentences as numbers (English)
function pieces(v,s){const o=[101];for(const w of s.toLowerCase().normalize('NFD').replace(/\p{Mn}/gu,'').match(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu)||[]){let a=0,t=[],ok=1;while(a<w.length){let z=w.length,h=null;for(;z>a;z--){const q=(a?'##':'')+w.slice(a,z);if(v.has(q)){h=v.get(q);break}}if(h===null){ok=0;break}t.push(h);a=z}o.push(...(ok?t:[100]));if(o.length>90)break}o.push(102);return o}
async function embed(A){const{s,v}=await mini(),out=[];for(const t of A){const i=pieces(v,t),n=i.length,b=a=>new ort.Tensor('int64',BigInt64Array.from(a.map(BigInt)),[1,n]),h=(await s.run({input_ids:b(i),attention_mask:b(i.map(()=>1)),token_type_ids:b(i.map(()=>0))})).last_hidden_state.data,e=new Float32Array(384);for(let k=0;k<n;k++)for(let j=0;j<384;j++)e[j]+=h[k*384+j];let l=0;for(const x of e)l+=x*x;l=Math.sqrt(l)||1;out.push(e.map(x=>x/l))}return out}
onmessage=async({data:m})=>{try{
  const on=n=>postMessage({id:m.id,got:n});let r;
  if(m.do=='ready')r=await(m.what=='mini'?mini(on):m.what=='fast'?quick(on):m.what=='mid'?middle(on):reader(on)).then(()=>1);
  else if(m.do=='embed')r=await embed(m.a);
  else if(m.do=='settle')r=settle(m.L,m.t);
  else if(m.do=='page')r=await page(m.b,m.deep,(a,b)=>postMessage({id:m.id,line:a,of:b}),m.fav);
  postMessage({id:m.id,r})}catch(e){postMessage({id:m.id,e:String(e?.message||e)})}};
