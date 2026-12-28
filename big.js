// The large reader of "Check my copy": GLM-OCR (Z.ai, MIT licence). It runs on the graphics chip of the student's own computer.
// Only the reader itself is fetched, once; no page leaves the device.
import {AutoProcessor,GlmOcrForConditionalGeneration as Model,RawImage,env} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';
const ID='onnx-community/GLM-OCR-ONNX',revision='aea46198f09e3aa2b63422dd234f1cc66afffe52';
env.backends.onnx.wasm.wasmPaths=new URL('lib/reader/',location.href).href;env.backends.onnx.wasm.numThreads=1;env.allowLocalModels=false;
let K=null;
const load=on=>K??=(async()=>{const a=await navigator.gpu?.requestAdapter({powerPreference:'high-performance'});if(!a)throw Error('gpu');const seen={};
  const progress_callback=p=>{if(p.status=='progress'&&p.loaded){const d=p.loaded-(seen[p.file]||0);seen[p.file]=p.loaded;if(d>0)on(d)}},o={revision,progress_callback};
  const[p,m]=await Promise.all([AutoProcessor.from_pretrained(ID,o),Model.from_pretrained(ID,{...o,device:'webgpu',use_external_data_format:true,dtype:'q4'})]);
  return{p,m,x:p.apply_chat_template([{role:'user',content:[{type:'image'},{type:'text',text:'Text Recognition:'}]}],{add_generation_prompt:true})}})().catch(e=>{K=null;throw e});
async function read(b,lines){const{p,m,x}=await load(()=>{});let im=await RawImage.fromBlob(b);im=im.rgb();const k=Math.min(1.5,Math.sqrt(13e5/(im.width*im.height)));im=await im.resize(Math.round(im.width*k),Math.round(im.height*k));
  const i=await p(x,im),o=await m.generate({...i,max_new_tokens:40+lines*24,do_sample:false});return p.batch_decode(o.slice(null,[i.input_ids.dims[1],null]),{skip_special_tokens:true})[0]}
onmessage=async({data:m})=>{try{postMessage({id:m.id,r:m.do=='ready'?await load(n=>postMessage({id:m.id,got:n})).then(()=>1):await read(m.b,m.n)})}catch(e){postMessage({id:m.id,e:String(e?.message||e)})}};
