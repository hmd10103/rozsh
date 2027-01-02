/* ROZSH AI tools 3 — free open models in the browser:
   Depth Anything small (depth), SegFormer B0 ADE20K (segmentation),
   MobileNetV2 ImageNet (classification), multilingual MiniLM
   (text similarity), DistilBERT SST-2 (sentiment, English) and
   DistilBERT SQuAD (question answering, English). Models download
   once from Hugging Face, library from jsDelivr; content never uploads. */
(function(){
"use strict";
if(window.__rozshAi3Loaded)return;
const panelsEl=document.getElementById("panels");if(!panelsEl)return;
window.__rozshAi3Loaded=true;
const esc=s=>String(s==null?"":s).replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const note=(ar,en)=>`<p class="rm-note">${L(ar,en)}</p>`;
const prog=id=>`<div class="rm-progress" id="${id}" hidden><div class="rm-progress-bar"><i></i></div><span></span></div>`;
function setP(id,pct,text){const el=document.getElementById(id);if(!el)return;if(pct==null){el.hidden=true;return}el.hidden=false;el.querySelector("i").style.width=Math.max(0,Math.min(100,pct))+"%";el.querySelector("span").textContent=text||""}
function chosen(input){const ul=document.getElementById(input.id+"List");if(ul)ul.innerHTML=[...input.files].map(f=>`<li>${esc(f.name)} — ${fmtSize(f.size)}</li>`).join("")}
function loadImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>res(i);i.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("bad"))};i.src=u})}
const pct=(v,d)=>{const n=Math.max(0,Math.min(100,v*100));return (d?n.toFixed(d):Math.round(n))+"%"};
function bar(label,value,color){
  const w=Math.max(0,Math.min(100,value*100));
  return `<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;gap:10px;font-weight:800"><span>${esc(label)}</span><span>${pct(value,1)}</span></div>
  <div style="height:12px;border-radius:999px;background:var(--card2);border:1px solid var(--line);overflow:hidden;margin-top:5px"><i style="display:block;height:100%;width:${w}%;background:${color||"var(--accent)"};border-radius:999px"></i></div></div>`;
}
const hasArabic=s=>/[\u0600-\u06FF]/.test(s);

const depthHTML=`
<div class="panel" id="panel-depth">
 ${note("يرسم نموذج Depth Anything الصغير المفتوح خريطة عمق ملوّنة لصورتك داخل متصفحك، وصورتك لا تُرفع. حجم النموذج نحو 27.5MB مضغوطًا إضافة إلى مكتبة التشغيل نحو 20MB أول مرة ثم يُحفظان في ذاكرة المتصفح، فيفضّل Wi-Fi أول مرة. بصراحة: العمق نسبي تقديري (الأقرب والأبعد داخل الصورة) وليس قياسًا حقيقيًا بالأمتار، وقد يخطئ مع المرايا والزجاج والأسطح الشفافة.",
        "The open Depth Anything small model draws a coloured depth map of your image in your browser; your image is never uploaded. The model is ~27.5MB quantized plus ~20MB runtime library on first use, then cached, so Wi-Fi is recommended first time. Honestly, the depth is relative and estimated (nearer vs farther within the image), not a real measurement in metres, and it can err with mirrors, glass and transparent surfaces.")}
 ${drop("dpFile","image/*",false,"اختر صورة لرسم خريطة عمقها","Choose an image for its depth map")}
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="dpBtn">${L("ارسم خريطة العمق","Create depth map")}</button></div>
 ${prog("dpProgress")}
 <canvas id="dpCanvas" class="nx-canvas" width="640" height="480"></canvas>
 <div id="dpLegend" hidden style="max-width:520px;margin:10px auto 0">
  <div style="height:14px;border-radius:999px;background:linear-gradient(90deg,#30123b,#4662d7,#1ae4b6,#a4fc3c,#faba39,#e03c31,#7a0403)"></div>
  <div style="display:flex;justify-content:space-between;font-weight:800;margin-top:5px"><span>${L("أبعد","Farther")}</span><span>${L("أقرب","Nearer")}</span></div>
 </div>
 <div class="rm-actions"><button class="btn" type="button" id="dpDownload" disabled>${L("تنزيل خريطة العمق PNG","Download depth map PNG")}</button></div>
 <div class="msg" id="dpMsg"></div>
</div>`;

const segmentHTML=`
<div class="panel" id="panel-segment">
 ${note("يقسّم نموذج SegFormer المفتوح صورتك إلى عناصرها (سماء، أشخاص، سيارات، جدران…) ويظلّل كل عنصر بلون داخل متصفحك، وصورتك لا تُرفع. حجم النموذج نحو 4.4MB مضغوطًا إضافة إلى مكتبة التشغيل نحو 20MB أول مرة ثم يُحفظان. يعرف 150 صنفًا من المشاهد العامة فقط، وقد يخطئ في الحدود أو يخلط بين عناصر متشابهة، فالنتيجة إرشادية لا مضمونة.",
        "The open SegFormer model splits your image into its elements (sky, people, cars, walls…) and shades each in its own colour in your browser; your image is never uploaded. The model is ~4.4MB quantized plus ~20MB runtime library on first use, then cached. It knows only 150 general scene classes and can err on boundaries or confuse similar elements, so results are indicative, not guaranteed.")}
 ${drop("sgFile","image/*",false,"اختر صورة لتقسيم عناصرها","Choose an image to segment")}
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="sgBtn">${L("قسّم الصورة","Segment image")}</button></div>
 ${prog("sgProgress")}
 <canvas id="sgCanvas" class="nx-canvas" width="640" height="480"></canvas>
 <div class="nx-detect-list" id="sgList"></div>
 <div class="rm-actions"><button class="btn" type="button" id="sgDownload" disabled>${L("تنزيل الصورة المظللة PNG","Download shaded image PNG")}</button></div>
 <div class="msg" id="sgMsg"></div>
</div>`;

const classifyHTML=`
<div class="panel" id="panel-classify">
 ${note("يصنّف نموذج MobileNetV2 المفتوح صورتك ويعرض أقرب خمسة احتمالات داخل متصفحك، وصورتك لا تُرفع. حجم النموذج نحو 14MB إضافة إلى مكتبة التشغيل نحو 20MB أول مرة ثم يُحفظان. إفصاح بصراحة: يعرف 1000 صنف من ImageNet (حيوانات وأطعمة وأشياء محددة) وأسماؤها إنجليزية كما هي من النموذج، فإذا لم يكن في صورتك شيء منها سيقترح أقرب شيء يعرفه وقد يكون بعيدًا تمامًا؛ ركّز على شيء واحد واضح في الصورة لنتيجة أفضل.",
        "The open MobileNetV2 model classifies your image and shows the five closest possibilities in your browser; your image is never uploaded. The model is ~14MB plus ~20MB runtime library on first use, then cached. Honest disclosure: it knows 1000 ImageNet classes (specific animals, foods and objects) with English names exactly as the model outputs them, so if your image contains none of them it will suggest the nearest thing it knows, which may be completely off; focus on one clear subject for a better result.")}
 ${drop("clFile","image/*",false,"اختر صورة لتصنيفها","Choose an image to classify")}
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="clBtn">${L("صنّف الصورة","Classify image")}</button></div>
 ${prog("clProgress")}
 <canvas id="clCanvas" class="nx-canvas" width="640" height="480"></canvas>
 <div id="clList" style="max-width:520px;margin:12px auto 0"></div>
 <div class="msg" id="clMsg"></div>
</div>`;

const similarityHTML=`
<div class="panel" id="panel-similarity">
 ${note("يقارن نموذج MiniLM متعدد اللغات المفتوح معنى نصين ويعطيك نسبة تشابه دلالي داخل متصفحك، ونصاك لا يُرفعان. يدعم العربية والإنجليزية ولغات كثيرة، وحجمه نحو 135MB إجمالًا أول مرة ثم يُحفظ في ذاكرة المتصفح، فهذا تحميل ثقيل يفضّل Wi-Fi والجوال أبطأ. النسبة تقدير لتشابه المعنى لا لتشابه الكلمات، وتتأثر بطول النص؛ الأفضل جمل أو فقرات قصيرة (حتى 1000 حرف لكل نص)، والنصوص الطويلة جدًا تُختصر داخليًا.",
        "The open multilingual MiniLM model compares the meaning of two texts and gives a semantic similarity score in your browser; your texts are never uploaded. It supports Arabic, English and many languages, and is ~135MB in total on first use, then cached — a heavy download, so Wi-Fi is recommended and phones are slower. The score estimates similarity of meaning, not of wording, and is affected by length; short sentences or paragraphs work best (up to 1000 characters each), and very long texts are truncated internally.")}
 <div class="field"><label>${L("النص الأول","First text")}</label>
 <textarea id="smIn1" class="nx-out" rows="5" maxlength="1000" placeholder="${t("اكتب أو الصق النص الأول…","Type or paste the first text…")}"></textarea></div>
 <div class="field"><label>${L("النص الثاني","Second text")}</label>
 <textarea id="smIn2" class="nx-out" rows="5" maxlength="1000" placeholder="${t("اكتب أو الصق النص الثاني…","Type or paste the second text…")}"></textarea></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="smBtn">${L("قارن المعنى","Compare meaning")}</button></div>
 ${prog("smProgress")}
 <div id="smResult" style="max-width:520px;margin:12px auto 0"></div>
 <div class="msg" id="smMsg"></div>
</div>`;

const sentimentHTML=`
<div class="panel" id="panel-sentiment">
 ${note("يحلّل نموذج DistilBERT المفتوح مشاعر نصك (إيجابي أم سلبي) داخل متصفحك، ونصك لا يُرفع. حجم النموذج نحو 67MB مضغوطًا إضافة إلى مكتبة التشغيل نحو 20MB أول مرة ثم يُحفظان، فيفضّل Wi-Fi أول مرة. إفصاح واضح: النموذج إنجليزي فقط ومدرب على مراجعات أفلام إنجليزية، فلا يفهم العربية ولا اللهجات، وقد يخطئ في السخرية والنفي والمشاعر المختلطة أو المحايدة؛ الحد 1000 حرف.",
        "The open DistilBERT model analyses the sentiment of your text (positive or negative) in your browser; your text is never uploaded. The model is ~67MB quantized plus ~20MB runtime library on first use, then cached, so Wi-Fi is recommended first time. Clear disclosure: the model is English-only, trained on English movie reviews, so it does not understand Arabic or dialects, and it can err on sarcasm, negation and mixed or neutral feelings; limit 1000 characters.")}
 <div class="field"><label>${L("النص الإنجليزي","English text")}</label>
 <textarea id="stIn" class="nx-out" rows="6" maxlength="1000" dir="ltr" style="text-align:left" placeholder="Type or paste English text…"></textarea></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="stBtn">${L("حلّل المشاعر","Analyse sentiment")}</button></div>
 ${prog("stProgress")}
 <div id="stResult" style="max-width:520px;margin:12px auto 0"></div>
 <div class="msg" id="stMsg"></div>
</div>`;

const textqaHTML=`
<div class="panel" id="panel-textqa">
 ${note("الصق نصًا إنجليزيًا واسأل عنه، فيستخرج نموذج DistilBERT المفتوح الجواب من النص نفسه داخل متصفحك، ونصك لا يُرفع. حجم النموذج نحو 66MB مضغوطًا إضافة إلى مكتبة التشغيل نحو 20MB أول مرة ثم يُحفظان، فيفضّل Wi-Fi أول مرة. إفصاح واضح: إنجليزي فقط، ويجيب فقط مما هو مكتوب في النص الذي تلصقه (لا يعرف معلومات خارجه)، فإذا لم يكن الجواب في النص قد يقترح مقطعًا غير صحيح؛ انتبه لنسبة الثقة. النص حتى 4000 حرف والسؤال حتى 300 حرف.",
        "Paste an English text and ask about it; the open DistilBERT model extracts the answer from the text itself in your browser, and your text is never uploaded. The model is ~66MB quantized plus ~20MB runtime library on first use, then cached, so Wi-Fi is recommended first time. Clear disclosure: English only, and it answers only from what is written in the text you paste (it knows nothing beyond it), so if the answer is not in the text it may suggest a wrong passage; watch the confidence score. Text up to 4000 characters, question up to 300.")}
 <div class="field"><label>${L("النص الإنجليزي","English text")}</label>
 <textarea id="qaCtx" class="nx-out" rows="8" maxlength="4000" dir="ltr" style="text-align:left" placeholder="Paste the English text here…"></textarea></div>
 <div class="field"><label>${L("سؤالك بالإنجليزية","Your question in English")}</label>
 <input type="text" id="qaQ" maxlength="300" dir="ltr" style="text-align:left" placeholder="What is the question?"></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="qaBtn">${L("اسأل النص","Ask the text")}</button></div>
 ${prog("qaProgress")}
 <div class="field"><label>${L("الجواب من النص","Answer from the text")}</label>
 <textarea id="qaOut" class="nx-out" rows="3" readonly dir="ltr" style="text-align:left" placeholder="${t("سيظهر الجواب هنا…","The answer will appear here…")}"></textarea></div>
 <div id="qaConf" style="max-width:520px;margin:0 auto"></div>
 <div class="rm-actions"><button class="btn" type="button" id="qaCopy">${L("نسخ الجواب","Copy answer")}</button></div>
 <div class="msg" id="qaMsg"></div>
</div>`;

panelsEl.insertAdjacentHTML("beforeend",depthHTML+segmentHTML+classifyHTML+similarityHTML+sentimentHTML+textqaHTML);
if(window.ROZSH_TOOL&&document.getElementById("panel-"+window.ROZSH_TOOL)&&typeof openTool==="function")openTool(window.ROZSH_TOOL);

/* shared loading */
let tfPromise=null;
function loadTransformers(){
  if(!tfPromise)tfPromise=import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/+esm").catch(e=>{tfPromise=null;throw e});
  return tfPromise;
}
const pipes={};
async function getPipe(task,model,progressId,dtype){
  const key=task+model+dtype;if(pipes[key])return pipes[key];
  const {pipeline,env}=await loadTransformers();
  if(env)env.allowLocalModels=false;
  const cb=p=>{if(p&&p.status==="progress"&&typeof p.progress==="number")setP(progressId,Math.round(p.progress),t("جارٍ تحميل النموذج أول مرة… ","Downloading model (first use)… ")+Math.round(p.progress)+"%")};
  const pipe=await pipeline(task,model,{device:"wasm",dtype:dtype||"q8",progress_callback:cb});
  pipes[key]=pipe;return pipe;
}
const fail=(id,ar,en)=>showMsg(document.getElementById(id),t(ar,en),false);

/* shared image input */
function imageTool(prefix,onClear){
  const state={img:null,url:null};
  $("#"+prefix+"File").addEventListener("change",async e=>{
    chosen(e.target);if(onClear)onClear();
    const f=e.target.files[0];state.img=null;
    if(state.url){URL.revokeObjectURL(state.url);state.url=null}
    if(!f)return;
    try{
      state.img=await loadImg(f);
      state.url=URL.createObjectURL(f);
      const cv=$("#"+prefix+"Canvas"),s=Math.min(640/state.img.naturalWidth,640/state.img.naturalHeight,1);
      cv.width=Math.max(1,Math.round(state.img.naturalWidth*s));cv.height=Math.max(1,Math.round(state.img.naturalHeight*s));
      cv.getContext("2d").drawImage(state.img,0,0,cv.width,cv.height);
    }catch(_){fail(prefix+"Msg","تعذّرت قراءة الصورة. جرّب صورة أخرى.","Could not read the image. Try another one.")}
  });
  return state;
}

/* depth map */
const dp=imageTool("dp",()=>{$("#dpDownload").disabled=true;$("#dpLegend").hidden=true});
const TURBO=[[48,18,59],[70,98,215],[26,228,182],[164,252,60],[250,186,57],[224,60,49],[122,4,3]];
function turbo(v){
  const x=Math.max(0,Math.min(0.9999,v))*(TURBO.length-1),i=Math.floor(x),f=x-i,a=TURBO[i],b=TURBO[i+1];
  return [0,1,2].map(k=>Math.round(a[k]+(b[k]-a[k])*f));
}
$("#dpBtn").addEventListener("click",async()=>{
  if(!dp.img||!dp.url)return fail("dpMsg","اختر صورة أولًا.","Choose an image first.");
  const btn=$("#dpBtn");btn.disabled=true;
  try{
    const pipe=await getPipe("depth-estimation","Xenova/depth-anything-small-hf","dpProgress","q8");
    setP("dpProgress",100,t("جارٍ تقدير العمق…","Estimating depth…"));
    const r=await pipe(dp.url);
    const tensor=r&&r.predicted_depth;
    if(!tensor||!tensor.data)throw new Error("depth");
    const dims=tensor.dims||[],h=dims[dims.length-2],w=dims[dims.length-1];
    if(!w||!h)throw new Error("depth");
    const data=tensor.data;
    let mn=Infinity,mx=-Infinity;
    for(let i=0;i<w*h;i++){const v=data[i];if(v<mn)mn=v;if(v>mx)mx=v}
    const range=(mx-mn)||1;
    const cv=$("#dpCanvas");cv.width=w;cv.height=h;
    const ctx=cv.getContext("2d"),out=ctx.createImageData(w,h);
    for(let i=0;i<w*h;i++){
      const c=turbo((data[i]-mn)/range),o=i*4;
      out.data[o]=c[0];out.data[o+1]=c[1];out.data[o+2]=c[2];out.data[o+3]=255;
    }
    ctx.putImageData(out,0,0);
    $("#dpLegend").hidden=false;
    $("#dpDownload").disabled=false;
    showMsg($("#dpMsg"),t("اكتملت خريطة العمق ✓ الألوان الحارة أقرب والباردة أبعد، والعمق نسبي لا بالأمتار.","Depth map complete ✓ Warm colours are nearer, cool colours farther; depth is relative, not in metres."),true);
  }catch(e){fail("dpMsg","تعذّر تحميل النموذج أو تقدير العمق. تحقق من الاتصال وحاول مجددًا.","Could not load the model or estimate depth. Check your connection and retry.")}
  setP("dpProgress",null);btn.disabled=false;
});
$("#dpDownload").addEventListener("click",()=>$("#dpCanvas").toBlob(b=>b&&downloadBlob(b,"rozsh-depth.png"),"image/png"));

/* segmentation */
const ADE_AR={wall:"جدار",building:"مبنى",sky:"سماء",floor:"أرضية",tree:"شجرة",ceiling:"سقف",road:"طريق",bed:"سرير",windowpane:"نافذة",grass:"عشب",cabinet:"خزانة",sidewalk:"رصيف",person:"شخص",earth:"أرض",door:"باب",table:"طاولة",mountain:"جبل",plant:"نبتة",curtain:"ستارة",chair:"كرسي",car:"سيارة",water:"ماء",painting:"لوحة",sofa:"أريكة",shelf:"رف",house:"منزل",sea:"بحر",mirror:"مرآة",rug:"سجادة",field:"حقل",armchair:"كرسي بذراعين",seat:"مقعد",fence:"سياج",desk:"مكتب",rock:"صخرة",wardrobe:"خزانة ملابس",lamp:"مصباح",bathtub:"حوض استحمام",railing:"درابزين",cushion:"وسادة",base:"قاعدة",box:"صندوق",column:"عمود",signboard:"لوحة إشارة","chest of drawers":"أدراج",counter:"منضدة",sand:"رمل",sink:"مغسلة",skyscraper:"ناطحة سحاب",fireplace:"مدفأة",refrigerator:"ثلاجة",path:"ممر",stairs:"درج",runway:"مدرج طيران",case:"خزانة عرض","pool table":"طاولة بلياردو",pillow:"وسادة",stairway:"درج",river:"نهر",bridge:"جسر",bookcase:"مكتبة",blind:"ستارة","coffee table":"طاولة قهوة",toilet:"مرحاض",flower:"زهرة",book:"كتاب",hill:"تل",bench:"مقعد",countertop:"سطح منضدة",stove:"موقد",palm:"نخلة","kitchen island":"جزيرة مطبخ",computer:"كمبيوتر","swivel chair":"كرسي دوار",boat:"قارب",bar:"بار","arcade machine":"آلة ألعاب",hovel:"كوخ",bus:"حافلة",towel:"منشفة",light:"مصباح",truck:"شاحنة",tower:"برج",chandelier:"ثريا",awning:"مظلة",streetlight:"مصباح شارع",booth:"كشك","television receiver":"تلفاز",airplane:"طائرة","dirt track":"طريق ترابي",apparel:"ملابس",pole:"عمود",land:"أرض",bannister:"درابزين",escalator:"سلم متحرك",ottoman:"مسند",bottle:"زجاجة",buffet:"بوفيه",poster:"ملصق",stage:"مسرح",van:"شاحنة صغيرة",ship:"سفينة",fountain:"نافورة","conveyer belt":"حزام ناقل",canopy:"مظلة",washer:"غسالة",plaything:"لعبة","swimming pool":"مسبح",stool:"كرسي صغير",barrel:"برميل",basket:"سلة",waterfall:"شلال",tent:"خيمة",bag:"حقيبة",minibike:"دراجة صغيرة",cradle:"مهد",oven:"فرن",ball:"كرة",food:"طعام",step:"درجة",tank:"خزان","trade name":"اسم تجاري",microwave:"ميكروويف",pot:"قدر",animal:"حيوان",bicycle:"دراجة",lake:"بحيرة",dishwasher:"غسالة أطباق",screen:"شاشة",blanket:"بطانية",sculpture:"منحوتة",hood:"غطاء",sconce:"مصباح جداري",vase:"مزهرية","traffic light":"إشارة مرور",tray:"صينية",ashcan:"سلة مهملات",fan:"مروحة",pier:"رصيف بحري","crt screen":"شاشة",plate:"طبق",monitor:"شاشة","bulletin board":"لوحة إعلانات",shower:"دش",radiator:"مدفأة",glass:"زجاج",clock:"ساعة",flag:"علم"};
const SG_COLORS=[[139,92,246],[236,72,153],[6,182,212],[245,158,11],[34,197,94],[239,68,68],[59,130,246],[249,115,22],[20,184,166],[168,85,247],[234,179,8],[100,116,139]];
const sg=imageTool("sg",()=>{$("#sgDownload").disabled=true;$("#sgList").innerHTML=""});
$("#sgBtn").addEventListener("click",async()=>{
  if(!sg.img||!sg.url)return fail("sgMsg","اختر صورة أولًا.","Choose an image first.");
  const btn=$("#sgBtn");btn.disabled=true;
  try{
    const pipe=await getPipe("image-segmentation","Xenova/segformer-b0-finetuned-ade-512-512","sgProgress","q8");
    setP("sgProgress",100,t("جارٍ تقسيم الصورة…","Segmenting image…"));
    const res=await pipe(sg.url);
    if(!Array.isArray(res)||!res.length)throw new Error("segment");
    const items=res.map((r,i)=>{
      const m=r.mask,ch=m.channels||1;let count=0;
      for(let p=0;p<m.width*m.height;p++)if(m.data[p*ch]>0)count++;
      return {label:r.label,mask:m,share:count/(m.width*m.height),color:SG_COLORS[i%SG_COLORS.length]};
    }).sort((a,b)=>b.share-a.share);
    const cv=$("#sgCanvas"),ctx=cv.getContext("2d");
    ctx.drawImage(sg.img,0,0,cv.width,cv.height);
    items.forEach(it=>{
      const m=it.mask,ch=m.channels||1;
      const off=document.createElement("canvas");off.width=m.width;off.height=m.height;
      const octx=off.getContext("2d"),out=octx.createImageData(m.width,m.height);
      for(let p=0;p<m.width*m.height;p++){
        if(m.data[p*ch]>0){const o=p*4;out.data[o]=it.color[0];out.data[o+1]=it.color[1];out.data[o+2]=it.color[2];out.data[o+3]=150}
      }
      octx.putImageData(out,0,0);
      ctx.drawImage(off,0,0,cv.width,cv.height);
    });
    $("#sgList").innerHTML=items.filter(it=>it.share>=0.001).map(it=>
      `<span><i style="display:inline-block;width:12px;height:12px;border-radius:4px;margin-inline-end:6px;background:rgb(${it.color.join(",")})"></i>${esc(lang==="ar"?(ADE_AR[it.label]||it.label):it.label)} — ${pct(it.share,1)}</span>`).join("");
    $("#sgDownload").disabled=false;
    showMsg($("#sgMsg"),t("اكتمل التقسيم ✓ النسب من مساحة الصورة، والحدود تقريبية.","Segmentation complete ✓ Percentages are of image area; boundaries are approximate."),true);
  }catch(e){fail("sgMsg","تعذّر تحميل النموذج أو تقسيم الصورة. تحقق من الاتصال وحاول مجددًا.","Could not load the model or segment the image. Check your connection and retry.")}
  setP("sgProgress",null);btn.disabled=false;
});
$("#sgDownload").addEventListener("click",()=>$("#sgCanvas").toBlob(b=>b&&downloadBlob(b,"rozsh-segmentation.png"),"image/png"));

/* classification (fp32 only: q8 corrupts this model's results) */
const cl=imageTool("cl",()=>{$("#clList").innerHTML=""});
$("#clBtn").addEventListener("click",async()=>{
  if(!cl.img||!cl.url)return fail("clMsg","اختر صورة أولًا.","Choose an image first.");
  const btn=$("#clBtn");btn.disabled=true;
  try{
    const pipe=await getPipe("image-classification","onnx-community/mobilenet_v2_1.0_224","clProgress","fp32");
    setP("clProgress",100,t("جارٍ تصنيف الصورة…","Classifying image…"));
    const res=await pipe(cl.url,{top_k:5});
    if(!Array.isArray(res)||!res.length)throw new Error("classify");
    $("#clList").innerHTML=res.map((r,i)=>bar((i+1)+". "+r.label,r.score,i===0?"var(--accent)":"var(--accent3)")).join("");
    const top=res[0];
    showMsg($("#clMsg"),top.score>=0.5
      ?t("اكتمل التصنيف ✓ الأسماء إنجليزية من ImageNet كما هي.","Classification complete ✓ Names are English ImageNet labels as-is.")
      :t("اكتمل التصنيف، لكن الثقة منخفضة — قد لا يكون في الصورة شيء مما يعرفه النموذج.","Classification complete, but confidence is low — the image may contain nothing the model knows."),top.score>=0.5);
  }catch(e){fail("clMsg","تعذّر تحميل النموذج أو تصنيف الصورة. تحقق من الاتصال وحاول مجددًا.","Could not load the model or classify the image. Check your connection and retry.")}
  setP("clProgress",null);btn.disabled=false;
});

/* text similarity */
$("#smBtn").addEventListener("click",async()=>{
  const a=$("#smIn1").value.trim(),b=$("#smIn2").value.trim();
  if(!a||!b)return fail("smMsg","اكتب النصين أولًا.","Write both texts first.");
  const btn=$("#smBtn");btn.disabled=true;
  try{
    const pipe=await getPipe("feature-extraction","Xenova/paraphrase-multilingual-MiniLM-L12-v2","smProgress","q8");
    setP("smProgress",100,t("جارٍ مقارنة المعنى…","Comparing meaning…"));
    const r=await pipe([a,b],{pooling:"mean",normalize:true});
    const dims=r&&r.dims,data=r&&r.data;
    if(!dims||dims.length!==2||dims[0]!==2||!data)throw new Error("similarity");
    const n=dims[1];let dot=0,na=0,nb=0;
    for(let i=0;i<n;i++){dot+=data[i]*data[n+i];na+=data[i]*data[i];nb+=data[n+i]*data[n+i]}
    const cos=dot/((Math.sqrt(na)*Math.sqrt(nb))||1);
    const shown=Math.round(cos*100);
    const verdict=cos>=0.75?t("تشابه عالٍ جدًا — المعنى شبه واحد.","Very high similarity — nearly the same meaning.")
      :cos>=0.55?t("تشابه عالٍ — المعنيان متقاربان بوضوح.","High similarity — the meanings are clearly close.")
      :cos>=0.35?t("تشابه متوسط — يوجد تقارب في المعنى مع اختلاف واضح.","Moderate similarity — some shared meaning with clear differences.")
      :cos>=0.15?t("تشابه ضعيف — تقارب بسيط فقط.","Weak similarity — only slight overlap.")
      :t("تشابه شبه معدوم — المعنيان مختلفان.","Almost no similarity — the meanings differ.");
    $("#smResult").innerHTML=
      `<div style="text-align:center;font-size:2.4rem;font-weight:900;line-height:1.2">${shown}%</div>`+
      bar(t("تشابه المعنى","Meaning similarity"),Math.max(0,cos))+
      `<p style="text-align:center;font-weight:800;margin:8px 0 0">${esc(verdict)}</p>`;
    showMsg($("#smMsg"),t("اكتملت المقارنة ✓ النسبة لتشابه المعنى لا الكلمات.","Comparison complete ✓ The score is for meaning, not wording."),true);
  }catch(e){fail("smMsg","تعذّر تحميل النموذج أو المقارنة. تحقق من الاتصال وحاول مجددًا.","Could not load the model or compare. Check your connection and retry.")}
  setP("smProgress",null);btn.disabled=false;
});

/* sentiment (English only) */
$("#stBtn").addEventListener("click",async()=>{
  const text=$("#stIn").value.trim();
  if(!text)return fail("stMsg","اكتب نصًا إنجليزيًا أولًا.","Write some English text first.");
  if(hasArabic(text))return fail("stMsg","هذا النموذج إنجليزي فقط ولا يفهم العربية، فالنتيجة على نص عربي ستكون بلا معنى. جرّب نصًا إنجليزيًا.","This model is English-only and does not understand Arabic, so a result on Arabic text would be meaningless. Try English text.");
  const btn=$("#stBtn");btn.disabled=true;
  try{
    const pipe=await getPipe("text-classification","Xenova/distilbert-base-uncased-finetuned-sst-2-english","stProgress","q8");
    setP("stProgress",100,t("جارٍ تحليل المشاعر…","Analysing sentiment…"));
    const r=await pipe(text);
    const top=Array.isArray(r)?r[0]:r;
    if(!top||typeof top.score!=="number")throw new Error("sentiment");
    const pos=/pos/i.test(top.label)?top.score:1-top.score,neg=1-pos;
    const verdict=pos>=0.5?t("المشاعر إيجابية في الغالب","Mostly positive sentiment"):t("المشاعر سلبية في الغالب","Mostly negative sentiment");
    $("#stResult").innerHTML=
      `<p style="text-align:center;font-size:1.35rem;font-weight:900;margin:4px 0 8px">${esc(verdict)}</p>`+
      bar(t("إيجابي","Positive"),pos,"#22c55e")+
      bar(t("سلبي","Negative"),neg,"#ef4444");
    showMsg($("#stMsg"),t("اكتمل التحليل ✓ تذكّر أنه إنجليزي فقط وقد يخطئ في السخرية والمشاعر المختلطة.","Analysis complete ✓ Remember it is English-only and can err on sarcasm and mixed feelings."),true);
  }catch(e){fail("stMsg","تعذّر تحميل النموذج أو التحليل. تحقق من الاتصال وحاول مجددًا.","Could not load the model or analyse. Check your connection and retry.")}
  setP("stProgress",null);btn.disabled=false;
});

/* question answering over pasted text (English only) */
$("#qaBtn").addEventListener("click",async()=>{
  const ctxText=$("#qaCtx").value.trim(),q=$("#qaQ").value.trim();
  if(!ctxText||!q)return fail("qaMsg","الصق النص واكتب السؤال أولًا.","Paste the text and write the question first.");
  if(hasArabic(ctxText)||hasArabic(q))return fail("qaMsg","هذا النموذج إنجليزي فقط ولا يفهم العربية. الصق نصًا إنجليزيًا واسأل بالإنجليزية.","This model is English-only and does not understand Arabic. Paste English text and ask in English.");
  const btn=$("#qaBtn");btn.disabled=true;
  try{
    const pipe=await getPipe("question-answering","Xenova/distilbert-base-cased-distilled-squad","qaProgress","q8");
    setP("qaProgress",100,t("جارٍ البحث عن الجواب في النص…","Searching the text for the answer…"));
    const r=await pipe(q,ctxText);
    if(!r||typeof r.answer!=="string")throw new Error("qa");
    $("#qaOut").value=r.answer.trim();
    const conf=typeof r.score==="number"?r.score:0;
    $("#qaConf").innerHTML=bar(t("ثقة النموذج","Model confidence"),conf,conf>=0.5?"#22c55e":conf>=0.2?"#f59e0b":"#ef4444");
    if(!r.answer.trim())showMsg($("#qaMsg"),t("لم يجد النموذج جوابًا واضحًا في النص.","The model found no clear answer in the text."),false);
    else if(conf<0.2)showMsg($("#qaMsg"),t("الثقة منخفضة جدًا — غالبًا الجواب غير موجود في النص، فلا تعتمد على هذا المقطع.","Very low confidence — the answer is probably not in the text, so do not rely on this passage."),false);
    else showMsg($("#qaMsg"),t("وجد النموذج جوابًا من النص ✓ راجعه في سياقه قبل الاعتماد عليه.","The model found an answer in the text ✓ Check it in context before relying on it."),true);
  }catch(e){fail("qaMsg","تعذّر تحميل النموذج أو الإجابة. تحقق من الاتصال وحاول مجددًا.","Could not load the model or answer. Check your connection and retry.")}
  setP("qaProgress",null);btn.disabled=false;
});
$("#qaCopy").addEventListener("click",()=>copyText($("#qaOut").value,$("#qaMsg")));
})();
