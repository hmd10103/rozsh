/* ROZSH AI tools — free open models run in the browser.
   MODNet (Apache-2.0) for people, U2-Netp (Apache-2.0) general salient
   object, Swin2SR lightweight (Apache-2.0) x2. Models/libraries download
   once from jsDelivr/Hugging Face on first use; images never upload.
   Product copy is honest local templates, not a language model. */
(function(){
"use strict";
if(window.__rozshAiLoaded)return;
const panelsEl=document.getElementById("panels");if(!panelsEl)return;
window.__rozshAiLoaded=true;
const esc=s=>String(s==null?"":s).replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const note=(ar,en)=>`<p class="rm-note">${L(ar,en)}</p>`;
const prog=id=>`<div class="rm-progress" id="${id}" hidden><div class="rm-progress-bar"><i></i></div><span></span></div>`;
function setP(id,pct,text){const el=document.getElementById(id);if(!el)return;if(pct==null){el.hidden=true;return}el.hidden=false;el.querySelector("i").style.width=Math.max(0,Math.min(100,pct))+"%";el.querySelector("span").textContent=text||""}
function chosen(input){const ul=document.getElementById(input.id+"List");if(ul)ul.innerHTML=[...input.files].map(f=>`<li>${esc(f.name)} — ${fmtSize(f.size)}</li>`).join("")}
function loadImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>res(i);i.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("bad"))};i.src=u})}
const blobOf=(c,m,q)=>new Promise(r=>c.toBlob(r,m,q));
function canvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
function stat(v,ar,en){return `<div class="stat"><b>${esc(v)}</b><span>${t(ar,en)}</span></div>`}

const aibgHTML=`
<div class="panel" id="panel-aibg">
 ${note("نموذجان مجانيان مفتوحان يعملان داخل متصفحك وصورتك لا تُرفع. أول مرة فقط يُحمَّل النموذج من Hugging Face والمكتبة من jsDelivr ثم يُحفظان في ذاكرة المتصفح. وضع الأشخاص MODNet (نحو 7MB للنموذج، إضافة إلى مكتبة التشغيل أول مرة) الأفضل للبورتريه والشعر؛ الوضع العام U²-Netp (نحو 5MB) للمنتجات والأجسام البارزة في خلفيات معقدة، وحوافه قد تكون أقل دقة. النتيجة تعتمد على الصورة وليست مضمونة لكل مشهد. تنبيه: إذا تشابه لون الملابس أو الجسم مع لون الخلفية فقد تضعف الإزالة أو تختفي أجزاء من الحواف؛ جرّب صورة بخلفية مختلفة اللون بوضوح. وتنبيه التحميل: أول استخدام ثقيل، إذ قد يصل مجموع النموذج ومكتبة التشغيل إلى نحو 28MB ويأخذ وقتًا بحسب الاتصال، والمعالجة على الجوال أبطأ من الحاسوب؛ بعدها يُحفظان في ذاكرة المتصفح.",
        "Two free open models run in your browser; your image is never uploaded. On first use only, the model downloads from Hugging Face and the library from jsDelivr, then both are cached. People mode MODNet (~7MB model, plus the runtime library on first use) is best for portraits and hair; general U²-Netp (~5MB) is for products and salient objects in complex backgrounds, with possibly rougher edges. Results depend on the image and are not guaranteed for every scene. Warning: if clothing or the subject is a similar colour to the background, removal may be weaker or parts of the edges may disappear; try a photo with a clearly different background colour. Download warning: first use is heavy — the model and runtime library together may total about 28MB and take time depending on your connection, and processing on a phone is slower than on a computer; afterwards both are cached in your browser.")}
 ${drop("aibgFile","image/*",false,"اختر صورة شخص أو منتج","Choose a photo of a person or product")}
 <div class="row"><div class="field"><label>${L("وضع الإزالة","Removal mode")}</label>
  <select id="aibgMode">
   <option value="people">${t("أشخاص وبورتريه — MODNet","People & portraits — MODNet")}</option>
   <option value="general">${t("عام: منتجات وأجسام وخلفيات معقدة — U²-Netp","General: products, objects, complex backgrounds — U²-Netp")}</option>
  </select></div>
  <div class="field"><label>${L("قوة الحواف","Edge strength")}: <span id="aibgEdgeVal">0</span></label>
  <input type="range" id="aibgEdge" min="-40" max="40" value="0"></div></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="aibgBtn">${L("أزل الخلفية بالذكاء","Remove background with AI")}</button></div>
 ${prog("aibgProgress")}
 <div class="rm-bg-grid">
  <figure><figcaption>${L("الأصلية","Original")}</figcaption><canvas id="aibgSrc" width="640" height="420"></canvas></figure>
  <figure><figcaption>${L("النتيجة على رقعة شفافة","Result on transparency checkerboard")}</figcaption><canvas id="aibgOut" class="rm-checker" width="640" height="420"></canvas></figure>
 </div>
 <div class="stats" id="aibgStats"></div>
 <div class="rm-actions"><button class="btn" type="button" id="aibgDownload" disabled>${L("تنزيل PNG شفاف","Download transparent PNG")}</button>
 <a class="btn ghost" href="${lang==="ar"?"/tools/background-remover/":"/en/tools/background-remover/"}">${L("للخلفية الموحدة جرّب الأداة الخفيفة","For solid backgrounds try the light tool")}</a></div>
 <div class="msg" id="aibgMsg"></div>
</div>`;

const enhanceHTML=`
<div class="panel" id="panel-enhance">
 ${note("وضعان حقيقيان: تكبير ذكي ×2 بنموذج Swin2SR الخفيف المفتوح (يُحمَّل النموذج ومكتبة التشغيل أول مرة من Hugging Face وjsDelivr) وهو الأنسب للصور الصغيرة أو القديمة؛ يُصغَّر الإدخال إلى 640px كحد أقصى لذاكرة الجوال ثم يُكبَّر ×2، فلا يعد باسترجاع تفاصيل غير موجودة. ووضع تحسين فوري بكامل الحجم دون نموذج: موازنة إضاءة ولون وحدة. صورتك لا تُرفع في الحالين. تنبيه: أول تحميل للوضع الذكي ثقيل، إذ قد يصل مجموع النموذج ومكتبة التشغيل إلى نحو 28MB ويأخذ وقتًا بحسب الاتصال، والجوال أبطأ من الحاسوب. وحتى بعد التحميل قد يأخذ تحسين الجودة الذكي دقيقة أو أكثر على الجوال بحسب الصورة وقوة الجهاز، فانتظر اكتمال شريط التقدم ولا تغلق الصفحة.",
        "Two real modes: AI ×2 upscale with the open lightweight Swin2SR model (model and runtime library download once from Hugging Face and jsDelivr), best for small or old images; input is capped at 640px for phone memory then upscaled ×2, and it cannot restore detail that is not there. Plus instant full-size enhancement without a model: light, colour and sharpness balancing. Your image is never uploaded in either mode. Warning: the AI mode's first download is heavy — the model and runtime library together may total about 28MB and take time depending on your connection, and phones are slower than computers. Even after downloading, AI enhancement may take a minute or more on a phone depending on the image and device power, so wait for the progress bar to finish and do not close the page.")}
 ${drop("enhFile","image/*",false,"اختر صورة لتحسينها","Choose an image to enhance")}
 <div class="row">
  <div class="field"><label>${L("الوضع","Mode")}</label><select id="enhMode">
   <option value="ai">${t("تكبير ذكي ×2 — Swin2SR","AI ×2 upscale — Swin2SR")}</option>
   <option value="instant">${t("تحسين فوري بكامل الحجم","Instant full-size enhancement")}</option></select></div>
  <div class="field"><label>${L("الحدة","Sharpness")}: <span id="enhSharpVal">45</span></label><input type="range" id="enhSharp" min="0" max="100" value="45"></div>
  <div class="field"><label>${L("تشبع اللون","Colour saturation")}: <span id="enhSatVal">112</span>%</label><input type="range" id="enhSat" min="70" max="150" value="112"></div>
 </div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="enhBtn">${L("حسّن الصورة","Enhance image")}</button></div>
 ${prog("enhProgress")}
 <div class="rm-bg-grid">
  <figure><figcaption>${L("قبل","Before")}</figcaption><canvas id="enhSrc" width="640" height="420"></canvas></figure>
  <figure><figcaption>${L("بعد","After")}</figcaption><canvas id="enhOut" width="640" height="420"></canvas></figure>
 </div>
 <div class="stats" id="enhStats"></div>
 <div class="rm-actions"><button class="btn" type="button" id="enhDownload" disabled>${L("تنزيل الصورة المحسّنة PNG","Download enhanced PNG")}</button></div>
 <div class="msg" id="enhMsg"></div>
</div>`;

const productHTML=`
<div class="panel" id="panel-product">
 ${note("مولّد وصف محلي بقوالب عربية وإنجليزية مصممة للمتاجر والسوشيال: يبني ثلاث نسخ من نقاطك أنت فقط ولا يخترع مواصفات أو ادعاءات. بصراحة: ليس نموذجًا لغويًا توليديًا، فجودته بقدر وضوح مدخلاتك، وراجع النص قبل النشر خصوصًا السعر والضمان والشحن.",
        "A local description generator with Arabic and English templates for stores and social media: it builds three versions only from your own points and invents no specs or claims. Honestly, it is not a generative language model, so quality depends on your inputs; review before publishing, especially price, warranty and shipping.")}
 <div class="row">
  <div class="field"><label>${L("اسم المنتج *","Product name *")}</label><input id="prdName" type="text" placeholder="${t("مثال: حقيبة ظهر جلدية","e.g. Leather backpack")}"></div>
  <div class="field"><label>${L("التصنيف","Category")}</label><input id="prdCat" type="text" placeholder="${t("مثال: حقائب سفر","e.g. Travel bags")}"></div>
  <div class="field"><label>${L("لمن المنتج؟","Who is it for?")}</label><input id="prdAudience" type="text" placeholder="${t("مثال: المسافرين والطلاب","e.g. travellers and students")}"></div>
 </div>
 <div class="field"><label>${L("المزايا — كل ميزة في سطر *","Features — one per line *")}</label>
 <textarea id="prdFeatures" rows="5" placeholder="${t("خامة مقاومة للماء\nجيب مبطن للابتوب 15 بوصة\nضمان سنة","Water-resistant material\nPadded 15-inch laptop pocket\nOne-year warranty")}"></textarea></div>
 <div class="row">
  <div class="field"><label>${L("مواصفات إضافية (اختياري)","Extra specs (optional)")}</label><input id="prdSpecs" type="text" placeholder="${t("الألوان، المقاسات، الوزن…","Colours, sizes, weight…")}"></div>
  <div class="field"><label>${L("السعر أو العرض (اختياري)","Price or offer (optional)")}</label><input id="prdOffer" type="text" placeholder="${t("مثال: 199 ر.س مع شحن مجاني","e.g. $49 with free shipping")}"></div>
 </div>
 <div class="row">
  <div class="field"><label>${L("النبرة","Tone")}</label><select id="prdTone">
   <option value="pro">${t("احترافية","Professional")}</option><option value="friendly">${t("ودودة","Friendly")}</option>
   <option value="luxury">${t("فاخرة","Luxury")}</option><option value="direct">${t("مباشرة للبيع","Direct sales")}</option></select></div>
  <div class="field"><label>${L("الطول","Length")}</label><select id="prdLen">
   <option value="medium">${t("متوسط","Medium")}</option><option value="short">${t("قصير","Short")}</option><option value="long">${t("مفصّل","Detailed")}</option></select></div>
  <div class="field"><label>${L("المنصة","Platform")}</label><select id="prdPlatform">
   <option value="store">${t("متجر إلكتروني","Online store")}</option><option value="social">${t("سوشيال ميديا","Social media")}</option>
   <option value="whatsapp">${t("واتساب","WhatsApp")}</option><option value="seo">${t("صفحة SEO","SEO page")}</option></select></div>
 </div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="prdBtn">${L("أنشئ ثلاث نسخ للوصف","Create three description versions")}</button></div>
 <div class="field"><label>${L("النسخ الجاهزة — عدّلها كما تشاء","Ready versions — edit freely")}</label>
 <textarea id="prdOut" class="rm-out" rows="16" placeholder="${t("ستظهر النسخ هنا…","Versions will appear here…")}"></textarea></div>
 <div class="stats" id="prdStats"></div>
 <div class="rm-actions"><button class="btn" type="button" id="prdCopy">${L("نسخ الوصف","Copy description")}</button>
 <button class="btn ghost" type="button" id="prdDownload">${L("تنزيل ملف نصي","Download text file")}</button></div>
 <div class="msg" id="prdMsg"></div>
</div>`;

panelsEl.insertAdjacentHTML("beforeend",aibgHTML+enhanceHTML+productHTML);

/* ---------- shared model loading ---------- */
let tfPromise=null;
function loadTransformers(){
  if(!tfPromise)tfPromise=import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/+esm").catch(e=>{tfPromise=null;throw e});
  return tfPromise;
}
const pipes={};
async function getPipe(task,model,progressId){
  const key=task+model;if(pipes[key])return pipes[key];
  const {pipeline,env}=await loadTransformers();
  if(env){env.allowLocalModels=false}
  const cb=p=>{if(p&&p.status==="progress"&&typeof p.progress==="number")setP(progressId,Math.round(p.progress),t("جارٍ تحميل النموذج أول مرة… ","Downloading model (first use)… ")+Math.round(p.progress)+"%")};
  let pipe=null,lastErr=null;
  const attempts=[];
  /* MODNet is known to produce corrupted mattes on WebGPU; keep it on WASM q8 (~7MB). */
  if(!/modnet/i.test(model)&&navigator.gpu)attempts.push({device:"webgpu",dtype:"fp16"});
  attempts.push({device:"wasm",dtype:"q8"},{device:"wasm",dtype:"fp32"});
  for(const opt of attempts){
    try{pipe=await pipeline(task,model,{...opt,progress_callback:cb});break}catch(e){lastErr=e;pipe=null}
  }
  if(!pipe)throw lastErr||new Error("model");
  pipes[key]=pipe;return pipe;
}
function drawPreview(img,cv){const s=Math.min(cv.width/img.naturalWidth,cv.height/img.naturalHeight,1),w=Math.round(img.naturalWidth*s),h=Math.round(img.naturalHeight*s),x=cv.getContext("2d");x.clearRect(0,0,cv.width,cv.height);x.drawImage(img,(cv.width-w)/2,(cv.height-h)/2,w,h)}
function rawToCanvas(raw){
  const c=canvas(raw.width,raw.height),x=c.getContext("2d"),id=x.createImageData(raw.width,raw.height),d=raw.data,ch=raw.channels||(d.length/(raw.width*raw.height));
  for(let i=0,p=0;i<d.length;i+=ch,p+=4){id.data[p]=d[i];id.data[p+1]=ch>1?d[i+1]:d[i];id.data[p+2]=ch>2?d[i+2]:d[i];id.data[p+3]=ch>3?d[i+3]:255}
  x.putImageData(id,0,0);return c;
}

/* ---------- AI background removal ---------- */
let aibgImg=null,aibgBlob=null;
$("#aibgFile").addEventListener("change",async e=>{chosen(e.target);aibgBlob=null;$("#aibgDownload").disabled=true;
  const f=e.target.files[0];if(!f)return;
  try{aibgImg=await loadImg(f);drawPreview(aibgImg,$("#aibgSrc"))}catch(_){showMsg($("#aibgMsg"),t("تعذّرت قراءة الصورة.","Could not read the image."),false)}});
$("#aibgEdge").addEventListener("input",e=>$("#aibgEdgeVal").textContent=e.target.value);
async function modnetCut(file,progressId){
  const pipe=await getPipe("background-removal","Xenova/modnet",progressId);
  const url=URL.createObjectURL(file);
  try{const out=await pipe(url);const raw=Array.isArray(out)?out[0]:out;return rawToCanvas(raw)}
  finally{URL.revokeObjectURL(url)}
}
let ortPromise=null,u2Session=null;
async function u2netCut(img,progressId){
  if(!ortPromise)ortPromise=new Promise((res,rej)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/ort.min.js";s.onload=res;s.onerror=()=>{ortPromise=null;s.remove();rej(new Error("ort-load"))};document.head.appendChild(s)});
  await ortPromise;
  const ort=window.ort;if(!ort)throw new Error("ort");
  ort.env.wasm.wasmPaths="https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/";
  ort.env.wasm.numThreads=1;
  if(!u2Session){setP(progressId,15,t("جارٍ تحميل نموذج U²-Netp أول مرة…","Downloading U²-Netp model (first use)…"));
    u2Session=await ort.InferenceSession.create("https://huggingface.co/Heliosoph/u2net-onnx/resolve/main/u2netp.onnx",{executionProviders:["wasm"]});}
  const S=320,c=canvas(S,S),x=c.getContext("2d");x.drawImage(img,0,0,S,S);
  const px=x.getImageData(0,0,S,S).data,mean=[.485,.456,.406],std=[.229,.224,.225],input=new Float32Array(3*S*S);
  for(let i=0;i<S*S;i++)for(let ch=0;ch<3;ch++)input[ch*S*S+i]=((px[i*4+ch]/255)-mean[ch])/std[ch];
  setP(progressId,70,t("جارٍ فصل الجسم عن الخلفية…","Separating subject from background…"));
  const feeds={};feeds[u2Session.inputNames[0]]=new ort.Tensor("float32",input,[1,3,S,S]);
  const out=await u2Session.run(feeds),mask=out[u2Session.outputNames[0]].data;
  let mn=Infinity,mx=-Infinity;for(const v of mask){if(v<mn)mn=v;if(v>mx)mx=v}
  const mc=canvas(S,S),mx2=mc.getContext("2d"),id=mx2.createImageData(S,S);
  for(let i=0;i<S*S;i++){const a=Math.round(255*(mask[i]-mn)/Math.max(1e-6,mx-mn));id.data[i*4]=id.data[i*4+1]=id.data[i*4+2]=255;id.data[i*4+3]=a}
  mx2.putImageData(id,0,0);
  const full=canvas(img.naturalWidth,img.naturalHeight),fx=full.getContext("2d");
  fx.drawImage(img,0,0);fx.globalCompositeOperation="destination-in";fx.imageSmoothingEnabled=true;fx.drawImage(mc,0,0,full.width,full.height);
  return full;
}
function adjustAlpha(c,edge){
  if(!edge)return c;const x=c.getContext("2d"),id=x.getImageData(0,0,c.width,c.height);
  for(let i=3;i<id.data.length;i+=4)id.data[i]=Math.max(0,Math.min(255,id.data[i]+edge*2));
  x.putImageData(id,0,0);return c;
}
$("#aibgBtn").addEventListener("click",async()=>{
  const msg=$("#aibgMsg"),btn=$("#aibgBtn"),file=$("#aibgFile").files[0];
  if(!file||!aibgImg){showMsg(msg,t("اختر صورة أولًا.","Choose an image first."),false);return}
  btn.disabled=true;setP("aibgProgress",5,t("جارٍ تجهيز النموذج…","Preparing the model…"));
  try{
    const mode=$("#aibgMode").value;
    let cut=mode==="people"?await modnetCut(file,"aibgProgress"):await u2netCut(aibgImg,"aibgProgress");
    cut=adjustAlpha(cut,Number($("#aibgEdge").value));
    const out=$("#aibgOut"),x=out.getContext("2d");x.clearRect(0,0,out.width,out.height);
    const s=Math.min(out.width/cut.width,out.height/cut.height,1),w=cut.width*s,h=cut.height*s;
    x.drawImage(cut,(out.width-w)/2,(out.height-h)/2,w,h);
    aibgBlob=await blobOf(cut,"image/png");
    $("#aibgDownload").disabled=!aibgBlob;
    $("#aibgStats").innerHTML=stat(cut.width+"×"+cut.height,"أبعاد النتيجة","Result size")+stat(aibgBlob?fmtSize(aibgBlob.size):"—","حجم PNG","PNG size")+stat(mode==="people"?"MODNet":"U²-Netp","النموذج","Model");
    setP("aibgProgress",100,t("اكتملت الإزالة ✓","Background removed ✓"));
    showMsg(msg,t("تمت الإزالة داخل متصفحك. إن كانت الحواف ضعيفة جرّب الوضع الآخر أو قوة الحواف.","Done in your browser. If edges look weak, try the other mode or edge strength."),true);
  }catch(e){setP("aibgProgress",null);
    showMsg(msg,t("تعذّر تشغيل النموذج على هذا الجهاز أو الاتصال. جرّب الوضع الآخر، أو أداة الخلفية الموحدة، أو متصفحًا أحدث.","The model could not run on this device or connection. Try the other mode, the solid-background tool, or a newer browser."),false);}
  btn.disabled=false;
});
$("#aibgDownload").addEventListener("click",()=>{if(aibgBlob)downloadBlob(aibgBlob,"rozsh-ai-transparent.png")});

/* ---------- image enhance ---------- */
let enhImg=null,enhBlob=null;
$("#enhFile").addEventListener("change",async e=>{chosen(e.target);enhBlob=null;$("#enhDownload").disabled=true;
  const f=e.target.files[0];if(!f)return;
  try{enhImg=await loadImg(f);drawPreview(enhImg,$("#enhSrc"))}catch(_){showMsg($("#enhMsg"),t("تعذّرت قراءة الصورة.","Could not read the image."),false)}});
$("#enhSharp").addEventListener("input",e=>$("#enhSharpVal").textContent=e.target.value);
$("#enhSat").addEventListener("input",e=>$("#enhSatVal").textContent=e.target.value);
function polish(c,sharp,sat){
  const x=c.getContext("2d"),w=c.width,h=c.height,id=x.getImageData(0,0,w,h),d=id.data;
  const hist=[new Uint32Array(256),new Uint32Array(256),new Uint32Array(256)];
  for(let i=0;i<d.length;i+=4)for(let ch=0;ch<3;ch++)hist[ch][d[i+ch]]++;
  const total=w*h,lo=[0,0,0],hi=[255,255,255];
  for(let ch=0;ch<3;ch++){let a=0,b=0;for(let v=0;v<256;v++){a+=hist[ch][v];if(a>total*.005){lo[ch]=v;break}}for(let v=255;v>=0;v--){b+=hist[ch][v];if(b>total*.005){hi[ch]=v;break}}}
  const s=sat/100;
  for(let i=0;i<d.length;i+=4){
    let r=d[i],g=d[i+1],b=d[i+2];
    r=(r-lo[0])*255/Math.max(1,hi[0]-lo[0]);g=(g-lo[1])*255/Math.max(1,hi[1]-lo[1]);b=(b-lo[2])*255/Math.max(1,hi[2]-lo[2]);
    const lum=.299*r+.587*g+.114*b;
    d[i]=Math.max(0,Math.min(255,lum+(r-lum)*s));d[i+1]=Math.max(0,Math.min(255,lum+(g-lum)*s));d[i+2]=Math.max(0,Math.min(255,lum+(b-lum)*s));
  }
  x.putImageData(id,0,0);
  const k=sharp/100;if(k<=0)return c;
  const src=x.getImageData(0,0,w,h),sd=src.data,out=x.createImageData(w,h),od=out.data;
  for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){const i=(y*w+xx)*4;
    for(let ch=0;ch<3;ch++){const c0=sd[i+ch],l=sd[i-4+ch]??c0,r=sd[i+4+ch]??c0,u=sd[i-w*4+ch]??c0,dn=sd[i+w*4+ch]??c0;
      od[i+ch]=Math.max(0,Math.min(255,c0+k*(4*c0-l-r-u-dn)/2))}
    od[i+3]=sd[i+3];}
  x.putImageData(out,0,0);return c;
}
$("#enhBtn").addEventListener("click",async()=>{
  const msg=$("#enhMsg"),btn=$("#enhBtn"),file=$("#enhFile").files[0];
  if(!file||!enhImg){showMsg(msg,t("اختر صورة أولًا.","Choose an image first."),false);return}
  btn.disabled=true;
  try{
    let result,mode=$("#enhMode").value;
    if(mode==="ai"){
      setP("enhProgress",5,t("جارٍ تجهيز نموذج Swin2SR…","Preparing Swin2SR model…"));
      const scale=Math.min(1,640/Math.max(enhImg.naturalWidth,enhImg.naturalHeight));
      const iw=Math.max(16,Math.round(enhImg.naturalWidth*scale)),ih=Math.max(16,Math.round(enhImg.naturalHeight*scale));
      const inp=canvas(iw,ih);inp.getContext("2d").drawImage(enhImg,0,0,iw,ih);
      const inBlob=await blobOf(inp,"image/png"),url=URL.createObjectURL(inBlob);
      try{const pipe=await getPipe("image-to-image","Xenova/swin2SR-lightweight-x2-64","enhProgress");
        setP("enhProgress",75,t("جارٍ التكبير الذكي ×2… قد يستغرق وقتًا على الجوال","AI ×2 upscaling… may take a while on phones"));
        const out=await pipe(url);result=rawToCanvas(Array.isArray(out)?out[0]:out);}
      finally{URL.revokeObjectURL(url)}
    }else{
      setP("enhProgress",40,t("جارٍ التحسين الفوري…","Instant enhancement…"));
      result=canvas(enhImg.naturalWidth,enhImg.naturalHeight);result.getContext("2d").drawImage(enhImg,0,0);
    }
    result=polish(result,Number($("#enhSharp").value),Number($("#enhSat").value));
    const out=$("#enhOut"),x=out.getContext("2d");x.clearRect(0,0,out.width,out.height);
    const s=Math.min(out.width/result.width,out.height/result.height,1),w=result.width*s,h=result.height*s;
    x.drawImage(result,(out.width-w)/2,(out.height-h)/2,w,h);
    enhBlob=await blobOf(result,"image/png");$("#enhDownload").disabled=!enhBlob;
    $("#enhStats").innerHTML=stat(enhImg.naturalWidth+"×"+enhImg.naturalHeight,"قبل","Before")+stat(result.width+"×"+result.height,"بعد","After")+stat(enhBlob?fmtSize(enhBlob.size):"—","حجم PNG","PNG size");
    setP("enhProgress",100,t("اكتمل التحسين ✓","Enhancement complete ✓"));
    showMsg(msg,mode==="ai"?t("تم التكبير الذكي داخل متصفحك. التفاصيل المتوقعة تقريبية وليست استرجاعًا حقيقيًا للأصل.","AI upscale done in your browser. Predicted detail is approximate, not true recovery of the original.")
      :t("تم التحسين الفوري بكامل الحجم داخل متصفحك.","Instant full-size enhancement done in your browser."),true);
  }catch(e){setP("enhProgress",null);
    showMsg(msg,t("تعذّر وضع التكبير الذكي على هذا الجهاز أو الاتصال. جرّب التحسين الفوري بكامل الحجم فهو يعمل دون نموذج.","AI upscale could not run on this device or connection. Try instant full-size enhancement, which needs no model."),false);}
  btn.disabled=false;
});
$("#enhDownload").addEventListener("click",()=>{if(enhBlob)downloadBlob(enhBlob,"rozsh-enhanced.png")});

/* ---------- product description (honest local templates) ---------- */
function lines(v){return v.split(/\n|،|,/).map(s=>s.trim()).filter(Boolean)}
$("#prdBtn").addEventListener("click",()=>{
  const msg=$("#prdMsg"),name=$("#prdName").value.trim(),cat=$("#prdCat").value.trim(),aud=$("#prdAudience").value.trim(),
        feats=lines($("#prdFeatures").value),specs=$("#prdSpecs").value.trim(),offer=$("#prdOffer").value.trim(),
        tone=$("#prdTone").value,len=$("#prdLen").value,plat=$("#prdPlatform").value;
  if(!name||!feats.length){showMsg(msg,t("أدخل اسم المنتج وميزة واحدة على الأقل.","Enter the product name and at least one feature."),false);return}
  const ar=lang==="ar",arFor=a=>a.startsWith("ال")?"لل"+a.slice(2):"لـ"+a,bullets=feats.map(f=>"• "+f).join("\n");
  const tags=[name,cat,...feats.slice(0,3)].filter(Boolean).map(s=>"#"+s.replace(/[^\p{L}\p{N}]+/gu,"_")).join(" ");
  let v1,v2,v3;
  if(ar){
    const open={pro:`${name}${cat?" من "+cat:""} خيار عملي${aud?" مصمم "+arFor(aud):""} يجمع بين الجودة وسهولة الاستخدام.`,
      friendly:`تعرّف على ${name}! ${cat?"من "+cat+"، ":""}${aud?"صُنع خصيصًا "+arFor(aud)+"، ":""}ليجعل يومك أسهل.`,
      luxury:`${name}… قطعة راقية${cat?" من "+cat:""}${aud?" تليق "+arFor(aud):""}، بتفاصيل مدروسة وحضور يلفت النظر.`,
      direct:`${name} متوفر الآن${aud?" "+arFor(aud):""} — مزايا واضحة وسعر يستحق التجربة.`}[tone];
    v1=open+"\n\nأبرز المزايا:\n"+bullets+(specs?"\n\nالمواصفات: "+specs:"")+(offer?"\n\n"+offer:"")+(len==="long"?"\n\nاطلبه اليوم واستمتع بتجربة استخدام مريحة من أول مرة، مع اهتمام بالتفاصيل في كل خطوة.":"");
    v2=`لماذا تختار ${name}؟\n`+feats.map(f=>"✓ "+f).join("\n")+(aud?`\nمثالي ${arFor(aud)}.`:"")+(offer?"\n"+offer:"")+(plat==="social"?"\n\n"+tags:"");
    v3=len==="short"?`${name} — ${feats[0]}${offer?" | "+offer:""}`
      :`${name}${cat?" | "+cat:""}\n${feats.join("، ")}.${specs?" "+specs+".":""}${offer?" "+offer+".":""}${plat==="whatsapp"?"\nللطلب راسلنا هنا مباشرة.":plat==="seo"?"\nاشترِ "+name+" أونلاين مع وصف واضح ومواصفات كاملة قبل الطلب.":""}`;
  }else{
    const open={pro:`${name}${cat?" from "+cat:""} is a practical choice${aud?" designed for "+aud:""}, combining quality with ease of use.`,
      friendly:`Meet ${name}! ${cat?"From "+cat+", ":""}${aud?"made for "+aud+", ":""}to make your day easier.`,
      luxury:`${name} — a refined piece${cat?" from "+cat:""}${aud?" for "+aud:""}, with considered details and standout presence.`,
      direct:`${name} is available now${aud?" for "+aud:""} — clear benefits at a price worth trying.`}[tone];
    v1=open+"\n\nKey features:\n"+bullets+(specs?"\n\nSpecifications: "+specs:"")+(offer?"\n\n"+offer:"")+(len==="long"?"\n\nOrder today and enjoy a comfortable experience from the first use, with attention to detail at every step.":"");
    v2=`Why choose ${name}?\n`+feats.map(f=>"✓ "+f).join("\n")+(aud?`\nIdeal for ${aud}.`:"")+(offer?"\n"+offer:"")+(plat==="social"?"\n\n"+tags:"");
    v3=len==="short"?`${name} — ${feats[0]}${offer?" | "+offer:""}`
      :`${name}${cat?" | "+cat:""}\n${feats.join(", ")}.${specs?" "+specs+".":""}${offer?" "+offer+".":""}${plat==="whatsapp"?"\nMessage us here to order.":plat==="seo"?"\nBuy "+name+" online with clear details and full specifications before you order.":""}`;
  }
  const head=ar?["النسخة 1 — وصف كامل","النسخة 2 — نقاط بيع سريعة","النسخة 3 — مختصرة"]:["Version 1 — Full description","Version 2 — Quick selling points","Version 3 — Short"];
  const out=head.map((h,i)=>"【"+h+"】\n"+[v1,v2,v3][i]).join("\n\n————————\n\n");
  $("#prdOut").value=out;
  const words=(out.match(/[\p{L}\p{N}]+/gu)||[]).length;
  $("#prdStats").innerHTML=stat(3,"نسخ","Versions")+stat(words,"كلمة","Words")+stat(feats.length,"ميزة مستخدمة","Features used");
  showMsg(msg,t("تم إنشاء النسخ من نقاطك فقط. راجعها وعدّلها قبل النشر.","Versions created from your points only. Review and edit before publishing."),true);
});
$("#prdCopy").addEventListener("click",()=>{const v=$("#prdOut").value.trim();
  if(v)copyText(v,$("#prdMsg"));else showMsg($("#prdMsg"),t("أنشئ الوصف أولًا.","Create the description first."),false)});
$("#prdDownload").addEventListener("click",()=>{const v=$("#prdOut").value.trim();
  if(v)downloadBlob(new Blob([v],{type:"text/plain;charset=utf-8"}),"rozsh-product-description.txt");
  else showMsg($("#prdMsg"),t("أنشئ الوصف أولًا.","Create the description first."),false)});

if(window.ROZSH_TOOL&&typeof openTool==="function")openTool(window.ROZSH_TOOL);
})();
