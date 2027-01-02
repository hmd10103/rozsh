/* ROZSH AI tools 2 — free open models in the browser:
   Chrome Translator API first for ar<->en when supported, OPUS-MT
   (Apache-2.0) automatic fallback, YOLOS-tiny object detection
   (Apache-2.0), Whisper-tiny speech recognition (MIT). Models download
   once from Hugging Face, library from jsDelivr; content never uploads. */
(function(){
"use strict";
if(window.__rozshAi2Loaded)return;
const panelsEl=document.getElementById("panels");if(!panelsEl)return;
window.__rozshAi2Loaded=true;
const esc=s=>String(s==null?"":s).replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const note=(ar,en)=>`<p class="rm-note">${L(ar,en)}</p>`;
const prog=id=>`<div class="rm-progress" id="${id}" hidden><div class="rm-progress-bar"><i></i></div><span></span></div>`;
function setP(id,pct,text){const el=document.getElementById(id);if(!el)return;if(pct==null){el.hidden=true;return}el.hidden=false;el.querySelector("i").style.width=Math.max(0,Math.min(100,pct))+"%";el.querySelector("span").textContent=text||""}
function chosen(input){const ul=document.getElementById(input.id+"List");if(ul)ul.innerHTML=[...input.files].map(f=>`<li>${esc(f.name)} — ${fmtSize(f.size)}</li>`).join("")}
function loadImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>res(i);i.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("bad"))};i.src=u})}

const translateHTML=`
<div class="panel" id="panel-aitranslate">
 ${note("ترجمة حقيقية داخل متصفحك ونصك لا يُرفع. المسار الأول Translator API المدمج في Chrome على الأجهزة المدعومة للعربية، وقد ينزّل Chrome حزمة لغة أول مرة ويدير حجمها وتخزينها بنفسه. إن لم يدعمه جهازك أو متصفحك أو فشل، ينتقل تلقائيًا إلى نموذجي OPUS-MT المفتوحين: كل اتجاه نحو 105MB مضغوطًا إضافة إلى مكتبة التشغيل نحو 20MB أول مرة، ثم يُحفظان في ذاكرة المتصفح؛ فهذا البديل ثقيل ويفضّل Wi-Fi، والجوال أبطأ من الحاسوب. الترجمة آلية وقد تخطئ في المصطلحات والسياق، فراجعها قبل الاعتماد عليها رسميًا. الحد 1000 حرف في المرة.",
        "Real translation in your browser; your text is never uploaded. The first path is Chrome's built-in Translator API on devices that support Arabic; Chrome may download a language pack on first use and manages its size and storage itself. If your device or browser does not support it, or it fails, the tool automatically falls back to the open OPUS-MT models: each direction is ~105MB quantized plus ~20MB runtime library on first use, then cached — that fallback is heavy, Wi-Fi is recommended, and phones are slower than computers. Machine translation can err on terms and context, so review before official use. Limit: 1000 characters at a time.")}
 <div class="row"><div class="field"><label>${L("اتجاه الترجمة","Direction")}</label>
  <select id="trDir"><option value="ar-en">${t("العربية ← الإنجليزية","Arabic → English")}</option><option value="en-ar">${t("الإنجليزية ← العربية","English → Arabic")}</option></select></div>
  <div class="field"><label>&nbsp;</label><button class="btn ghost" type="button" id="trSwap">${L("بدّل الاتجاه ⇄","Swap direction ⇄")}</button></div></div>
 <div class="field"><label>${L("النص الأصلي","Original text")}</label>
 <textarea id="trIn" class="nx-out" rows="6" maxlength="1000" placeholder="${t("اكتب أو الصق النص هنا…","Type or paste text here…")}"></textarea></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="trBtn">${L("ترجم بالذكاء","Translate with AI")}</button></div>
 ${prog("trProgress")}
 <div class="field"><label>${L("الترجمة","Translation")}</label>
 <textarea id="trOut" class="nx-out" rows="6" readonly placeholder="${t("ستظهر الترجمة هنا…","Translation will appear here…")}"></textarea></div>
 <div class="rm-actions"><button class="btn" type="button" id="trCopy">${L("نسخ الترجمة","Copy translation")}</button></div>
 <div class="msg" id="trMsg"></div>
</div>`;

const detectHTML=`
<div class="panel" id="panel-detect">
 ${note("يكتشف نموذج YOLOS-tiny المفتوح الأشخاص والأشياء في صورتك ويرسم مربعات حولها داخل متصفحك، وصورتك لا تُرفع. حجم النموذج نحو 9MB مضغوطًا إضافة إلى مكتبة التشغيل نحو 20MB أول مرة ثم يُحفظان. يعرف 80 صنفًا شائعًا فقط (أشخاص وسيارات وحيوانات وأثاث…) وقد يخطئ أو يفوّت أشياء صغيرة أو مزدحمة، فالنتيجة إرشادية لا مضمونة.",
        "The open YOLOS-tiny model detects people and objects in your image and draws boxes around them in your browser; your image is never uploaded. The model is ~9MB quantized plus ~20MB runtime library on first use, then cached. It knows only 80 common classes (people, cars, animals, furniture…) and can err or miss small or crowded objects, so results are indicative, not guaranteed.")}
 ${drop("dtFile","image/*",false,"اختر صورة للتعرف على أشيائها","Choose an image to detect objects in")}
 <div class="row"><div class="field"><label>${L("حد الثقة","Confidence threshold")}: <span id="dtThVal">55</span>%</label>
 <input type="range" id="dtTh" min="25" max="90" value="55"></div></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="dtBtn">${L("تعرّف على الأشياء","Detect objects")}</button></div>
 ${prog("dtProgress")}
 <canvas id="dtCanvas" class="nx-canvas" width="640" height="480"></canvas>
 <div class="nx-detect-list" id="dtList"></div>
 <div class="rm-actions"><button class="btn" type="button" id="dtDownload" disabled>${L("تنزيل الصورة بالمربعات PNG","Download image with boxes PNG")}</button></div>
 <div class="msg" id="dtMsg"></div>
</div>`;

const whisperHTML=`
<div class="panel" id="panel-whisper">
 ${note("يفرّغ نموذج Whisper-tiny المفتوح ملفك الصوتي إلى نص عربي أو إنجليزي داخل متصفحك، وملفك لا يُرفع. حجم النموذج نحو 39MB مضغوطًا إضافة إلى مكتبة التشغيل نحو 20MB أول مرة ثم يُحفظان. بصراحة: النسخة الصغيرة سريعة لكن دقتها أقل من النسخ الكبيرة، خصوصًا مع اللهجات والضوضاء وتداخل الأصوات، فراجع النص. الأفضل ملفات حتى 10 دقائق؛ الأطول أبطأ وقد يستهلك ذاكرة الجوال.",
        "The open Whisper-tiny model transcribes your audio file to Arabic or English text in your browser; your file is never uploaded. The model is ~39MB quantized plus ~20MB runtime library on first use, then cached. Honestly, the tiny version is fast but less accurate than larger ones, especially with dialects, noise and overlapping voices, so review the text. Files up to 10 minutes work best; longer ones are slower and may strain phone memory.")}
 ${drop("whFile","audio/*,video/mp4,video/webm",false,"اختر ملفًا صوتيًا لتفريغه","Choose an audio file to transcribe")}
 <div class="row"><div class="field"><label>${L("لغة الكلام","Speech language")}</label>
 <select id="whLang"><option value="arabic">${t("العربية","Arabic")}</option><option value="english">${t("الإنجليزية","English")}</option><option value="auto">${t("اكتشاف تلقائي","Auto-detect")}</option></select></div></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="whBtn">${L("فرّغ الصوت إلى نص","Transcribe audio to text")}</button></div>
 ${prog("whProgress")}
 <div class="field"><label>${L("النص المفرّغ — عدّله كما تشاء","Transcript — edit freely")}</label>
 <textarea id="whOut" class="nx-out" rows="10" placeholder="${t("سيظهر النص هنا…","Text will appear here…")}"></textarea></div>
 <div class="rm-actions"><button class="btn" type="button" id="whCopy">${L("نسخ النص","Copy text")}</button>
 <button class="btn ghost" type="button" id="whDownload">${L("تنزيل ملف نصي","Download text file")}</button></div>
 <div class="msg" id="whMsg"></div>
</div>`;

panelsEl.insertAdjacentHTML("beforeend",translateHTML+detectHTML+whisperHTML);
if(window.ROZSH_TOOL&&document.getElementById("panel-"+window.ROZSH_TOOL)&&typeof openTool==="function")openTool(window.ROZSH_TOOL);

/* shared loading */
let tfPromise=null;
function loadTransformers(){
  if(!tfPromise)tfPromise=import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/+esm").catch(e=>{tfPromise=null;throw e});
  return tfPromise;
}
const pipes={};
async function getPipe(task,model,progressId){
  const key=task+model;if(pipes[key])return pipes[key];
  const {pipeline,env}=await loadTransformers();
  if(env)env.allowLocalModels=false;
  const cb=p=>{if(p&&p.status==="progress"&&typeof p.progress==="number")setP(progressId,Math.round(p.progress),t("جارٍ تحميل النموذج أول مرة… ","Downloading model (first use)… ")+Math.round(p.progress)+"%")};
  let pipe=null,lastErr=null;
  for(const opt of [{device:"wasm",dtype:"q8"},{device:"wasm",dtype:"fp32"}]){
    try{pipe=await pipeline(task,model,{...opt,progress_callback:cb});break}catch(e){lastErr=e;pipe=null}
  }
  if(!pipe)throw lastErr||new Error("model");
  pipes[key]=pipe;return pipe;
}
const fail=(id,ar,en)=>showMsg(document.getElementById(id),t(ar,en),false);

/* translation */
$("#trSwap").addEventListener("click",()=>{
  const d=$("#trDir");d.value=d.value==="ar-en"?"en-ar":"ar-en";
  const a=$("#trIn").value;$("#trIn").value=$("#trOut").value;$("#trOut").value=a;
});
const nativeTranslators={};
const nativeAvailability={};
function nativeOptions(dir){return dir==="ar-en"?{sourceLanguage:"ar",targetLanguage:"en"}:{sourceLanguage:"en",targetLanguage:"ar"}}
function probeNative(dir){
  if(!("Translator" in self)||!self.Translator||typeof self.Translator.availability!=="function")return;
  self.Translator.availability(nativeOptions(dir)).then(a=>{nativeAvailability[dir]=a}).catch(()=>{});
}
/* Probe without a gesture so the click handler can call create()
   synchronously: Chrome only accepts a language-pack download while
   transient user activation from the click is still alive, and an
   awaited availability() check before create() can waste it. */
probeNative("ar-en");probeNative("en-ar");
$("#trDir").addEventListener("change",e=>probeNative(e.target.value));
function startNative(dir){
  if(!("Translator" in self)||!self.Translator||typeof self.Translator.create!=="function"){
    const e=new Error("Translator API is not available in this browser");e.name="UnsupportedError";throw e;
  }
  if(nativeAvailability[dir]==="unavailable"){
    const e=new Error("Language pair unavailable on this device");e.name="NotSupportedError";throw e;
  }
  if(!nativeTranslators[dir]){
    const ready=nativeAvailability[dir]==="available";
    setP("trProgress",ready?100:0,t(ready?"جارٍ الترجمة بمترجم Chrome المدمج…":"جارٍ تنزيل حزمة لغة Chrome أول مرة…",ready?"Translating with Chrome's built-in translator…":"Downloading Chrome language pack (first use)…"));
    /* Called synchronously inside the click handler on purpose. */
    const creating=self.Translator.create({...nativeOptions(dir),monitor(m){
      m.addEventListener("downloadprogress",e=>{
        const pct=Math.round((Number(e.loaded)||0)*100);
        setP("trProgress",pct,t("جارٍ تنزيل حزمة لغة Chrome أول مرة… ","Downloading Chrome language pack (first use)… ")+pct+"%");
      });
    }});
    nativeTranslators[dir]=Promise.resolve(creating).then(tr=>{nativeAvailability[dir]="available";return tr})
      .catch(e=>{delete nativeTranslators[dir];throw e});
  }
  return nativeTranslators[dir];
}
async function translateNative(text,dir,started){
  const translator=await started;
  setP("trProgress",100,t("جارٍ الترجمة بمترجم Chrome المدمج…","Translating with Chrome's built-in translator…"));
  let out;
  try{out=await translator.translate(text)}
  catch(e){delete nativeTranslators[dir];throw e}
  if(!out||!String(out).trim()){delete nativeTranslators[dir];const e=new Error("Empty translation");e.name="EmptyResultError";throw e}
  return String(out);
}
async function translateOpus(text,dir){
  const model=dir==="ar-en"?"Xenova/opus-mt-ar-en":"Xenova/opus-mt-en-ar";
  const pipe=await getPipe("translation",model,"trProgress");
  setP("trProgress",100,t("جارٍ الترجمة بنموذج OPUS-MT البديل…","Translating with the OPUS-MT fallback…"));
  const parts=text.match(/[^.!؟?\n]+[.!؟?\n]*/g)||[text];
  const out=[];
  for(const part of parts){
    const p=part.trim();if(!p)continue;
    const r=await pipe(p,{max_new_tokens:256});
    out.push((r&&r[0]&&r[0].translation_text)||"");
  }
  const joined=out.join(" ").trim();
  if(!joined)throw new Error("empty");
  return joined;
}
$("#trBtn").addEventListener("click",async()=>{
  const text=$("#trIn").value.trim(),msg=$("#trMsg");
  if(!text)return fail("trMsg","اكتب نصًا أولًا.","Write some text first.");
  const btn=$("#trBtn"),dir=$("#trDir").value;
  /* Start Translator.create() synchronously in this click, before any
     await, so the download keeps the click's user activation. */
  let started;try{started=startNative(dir)}catch(e){started=Promise.reject(e)}
  btn.disabled=true;
  try{
    let out,path;
    try{
      out=await translateNative(text,dir,started);
      path=t("تمت الترجمة بمترجم Chrome المدمج ✓ راجعها قبل الاعتماد عليها.","Translated with Chrome's built-in translator ✓ Review before relying on it.");
    }catch(nativeError){
      const reason=(nativeError&&nativeError.name)||"Error";
      if(window.console&&console.warn)console.warn("ROZSH Translator API failed:",nativeError);
      setP("trProgress",0,t("مترجم Chrome غير متاح أو فشل ("+reason+")؛ جارٍ استخدام OPUS-MT البديل…","Chrome translator unavailable or failed ("+reason+"); using the OPUS-MT fallback…"));
      out=await translateOpus(text,dir);
      path=t("تمت الترجمة بنموذج OPUS-MT البديل ✓ مترجم Chrome لم يعمل على هذا الجهاز ("+reason+")؛ اضغط «ترجم» مرة أخرى في زيارة لاحقة لإعادة محاولته. راجع الترجمة قبل الاعتماد عليها.","Translated with the OPUS-MT fallback ✓ Chrome's translator did not work on this device ("+reason+"); press Translate again on a later visit to retry it. Review the translation before relying on it.");
    }
    $("#trOut").value=out;
    showMsg(msg,path,true);
  }catch(e){fail("trMsg","تعذّرت الترجمة بالمسارين. تحقق من الاتصال وحاول مجددًا.","Translation failed on both paths. Check your connection and retry.")}
  setP("trProgress",null);btn.disabled=false;
});
$("#trCopy").addEventListener("click",()=>copyText($("#trOut").value,$("#trMsg")));

/* object detection */
const COCO_AR={person:"شخص",bicycle:"دراجة",car:"سيارة",motorcycle:"دراجة نارية",airplane:"طائرة",bus:"حافلة",train:"قطار",truck:"شاحنة",boat:"قارب","traffic light":"إشارة مرور","fire hydrant":"صنبور إطفاء","stop sign":"علامة توقف","parking meter":"عداد مواقف",bench:"مقعد",bird:"طائر",cat:"قطة",dog:"كلب",horse:"حصان",sheep:"خروف",cow:"بقرة",elephant:"فيل",bear:"دب",zebra:"حمار وحشي",giraffe:"زرافة",backpack:"حقيبة ظهر",umbrella:"مظلة",handbag:"حقيبة يد",tie:"ربطة عنق",suitcase:"حقيبة سفر",frisbee:"قرص طائر",skis:"زلاجات",snowboard:"لوح ثلج","sports ball":"كرة رياضية",kite:"طائرة ورقية","baseball bat":"مضرب بيسبول","baseball glove":"قفاز بيسبول",skateboard:"لوح تزلج",surfboard:"لوح ركوب أمواج","tennis racket":"مضرب تنس",bottle:"قارورة","wine glass":"كأس",cup:"كوب",fork:"شوكة",knife:"سكين",spoon:"ملعقة",bowl:"وعاء",banana:"موز",apple:"تفاح",sandwich:"ساندويتش",orange:"برتقال",broccoli:"بروكلي",carrot:"جزر","hot dog":"هوت دوغ",pizza:"بيتزا",donut:"دونات",cake:"كيك",chair:"كرسي",couch:"أريكة","potted plant":"نبتة",bed:"سرير","dining table":"طاولة طعام",toilet:"مرحاض",tv:"تلفاز",laptop:"لابتوب",mouse:"فأرة",remote:"ريموت",keyboard:"لوحة مفاتيح","cell phone":"جوال",microwave:"ميكروويف",oven:"فرن",toaster:"محمصة",sink:"مغسلة",refrigerator:"ثلاجة",book:"كتاب",clock:"ساعة",vase:"مزهرية",scissors:"مقص","teddy bear":"دمية دب","hair drier":"مجفف شعر",toothbrush:"فرشاة أسنان"};
let dtImg=null,dtURL=null;
$("#dtTh").addEventListener("input",e=>$("#dtThVal").textContent=e.target.value);
$("#dtFile").addEventListener("change",async e=>{
  chosen(e.target);$("#dtDownload").disabled=true;$("#dtList").innerHTML="";
  const f=e.target.files[0];if(!f)return;
  try{
    dtImg=await loadImg(f);
    if(dtURL)URL.revokeObjectURL(dtURL);dtURL=URL.createObjectURL(f);
    const cv=$("#dtCanvas"),s=Math.min(640/dtImg.naturalWidth,640/dtImg.naturalHeight,1);
    cv.width=Math.max(1,Math.round(dtImg.naturalWidth*s));cv.height=Math.max(1,Math.round(dtImg.naturalHeight*s));
    cv.getContext("2d").drawImage(dtImg,0,0,cv.width,cv.height);
  }catch(_){fail("dtMsg","تعذّرت قراءة الصورة.","Could not read the image.")}
});
$("#dtBtn").addEventListener("click",async()=>{
  if(!dtImg||!dtURL)return fail("dtMsg","اختر صورة أولًا.","Choose an image first.");
  const btn=$("#dtBtn");btn.disabled=true;
  try{
    const pipe=await getPipe("object-detection","Xenova/yolos-tiny","dtProgress");
    setP("dtProgress",100,t("جارٍ التعرف…","Detecting…"));
    const th=Number($("#dtTh").value)/100;
    const res=await pipe(dtURL,{threshold:th,percentage:true});
    const cv=$("#dtCanvas"),x=cv.getContext("2d");
    x.drawImage(dtImg,0,0,cv.width,cv.height);
    const colors=["#8b5cf6","#ec4899","#06b6d4","#f59e0b","#22c55e","#ef4444","#3b82f6","#f97316"];
    res.forEach((r,i)=>{
      const bx=r.box.xmin*cv.width,by=r.box.ymin*cv.height,bw=(r.box.xmax-r.box.xmin)*cv.width,bh=(r.box.ymax-r.box.ymin)*cv.height;
      const c=colors[i%colors.length];
      x.strokeStyle=c;x.lineWidth=Math.max(2,cv.width/220);x.strokeRect(bx,by,bw,bh);
      const label=(lang==="ar"?(COCO_AR[r.label]||r.label):r.label)+" "+Math.round(r.score*100)+"%";
      x.font="bold "+Math.max(13,cv.width/34)+"px sans-serif";
      const tw=x.measureText(label).width+12,thh=Math.max(20,cv.width/26);
      x.fillStyle=c;x.fillRect(bx,Math.max(0,by-thh),tw,thh);
      x.fillStyle="#fff";x.fillText(label,bx+6,Math.max(0,by-thh)+thh-6);
    });
    $("#dtList").innerHTML=res.length?res.map(r=>`<span>${esc(lang==="ar"?(COCO_AR[r.label]||r.label):r.label)} — ${Math.round(r.score*100)}%</span>`).join("")
      :`<span>${t("لم يُكتشف شيء فوق حد الثقة — جرّب خفضه.","Nothing above the threshold — try lowering it.")}</span>`;
    $("#dtDownload").disabled=!res.length;
    showMsg($("#dtMsg"),t("اكتمل التعرف ✓","Detection complete ✓"),true);
  }catch(e){fail("dtMsg","تعذّر تحميل النموذج أو التعرف. تحقق من الاتصال وحاول مجددًا.","Could not load the model or detect. Check your connection and retry.")}
  setP("dtProgress",null);btn.disabled=false;
});
$("#dtDownload").addEventListener("click",()=>$("#dtCanvas").toBlob(b=>b&&downloadBlob(b,"rozsh-detection.png"),"image/png"));

/* whisper transcription */
let whFile=null;
$("#whFile").addEventListener("change",e=>{chosen(e.target);whFile=e.target.files[0]||null});
async function decode16k(file){
  const buf=await file.arrayBuffer();
  const AC=window.AudioContext||window.webkitAudioContext;
  const ctx=new AC();
  const audio=await ctx.decodeAudioData(buf);
  ctx.close&&ctx.close();
  const len=Math.ceil(audio.duration*16000);
  const off=new OfflineAudioContext(1,len,16000);
  const src=off.createBufferSource();src.buffer=audio;src.connect(off.destination);src.start();
  const rendered=await off.startRendering();
  return {data:rendered.getChannelData(0),duration:audio.duration};
}
$("#whBtn").addEventListener("click",async()=>{
  if(!whFile)return fail("whMsg","اختر ملفًا صوتيًا أولًا.","Choose an audio file first.");
  const btn=$("#whBtn");btn.disabled=true;
  try{
    setP("whProgress",5,t("جارٍ قراءة الصوت…","Reading audio…"));
    const {data,duration}=await decode16k(whFile);
    const pipe=await getPipe("automatic-speech-recognition","Xenova/whisper-tiny","whProgress");
    setP("whProgress",100,t("جارٍ التفريغ… قد يأخذ وقتًا بحسب طول الملف والجهاز.","Transcribing… may take a while depending on length and device."));
    const opts={chunk_length_s:30,stride_length_s:5,task:"transcribe"};
    const lg=$("#whLang").value;if(lg!=="auto")opts.language=lg;
    const r=await pipe(data,opts);
    $("#whOut").value=(r&&r.text?r.text:"").trim();
    showMsg($("#whMsg"),t("اكتمل التفريغ ✓ راجع النص، فالدقة ليست كاملة.","Transcription complete ✓ Review the text; accuracy is not perfect."),true);
  }catch(e){fail("whMsg","تعذّر التفريغ. جرّب ملفًا صوتيًا أقصر أو صيغة أخرى وتحقق من الاتصال.","Transcription failed. Try a shorter file or another format and check your connection.")}
  setP("whProgress",null);btn.disabled=false;
});
$("#whCopy").addEventListener("click",()=>copyText($("#whOut").value,$("#whMsg")));
$("#whDownload").addEventListener("click",()=>{
  const v=$("#whOut").value.trim();
  if(v)downloadBlob(new Blob([v],{type:"text/plain;charset=utf-8"}),"rozsh-transcript.txt");
});
})();
