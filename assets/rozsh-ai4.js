/* ROZSH AI tools 4 — strong free open models in the browser:
   ViT-GPT2 captioning, OWL-ViT zero-shot object search, CLIP zero-shot
   classification + image similarity, TrOCR handwriting, AST sound
   classification, DistilBART summarization, MobileBERT-MNLI zero-shot
   text classification, GoEmotions, BERT NER, multilingual MiniLM
   semantic search, MediaPipe pose landmarks. Nothing uploads. */
(function(){
"use strict";
if(window.__rozshAi4Loaded)return;
const panelsEl=document.getElementById("panels");if(!panelsEl)return;
window.__rozshAi4Loaded=true;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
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
const imgPanel=(id,prefix,noteAr,noteEn,dropAr,dropEn,btnAr,btnEn,extra)=>`
<div class="panel" id="panel-${id}">
 ${note(noteAr,noteEn)}
 ${drop(prefix+"File","image/*",false,dropAr,dropEn)}
 ${extra||""}
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="${prefix}Btn">${L(btnAr,btnEn)}</button></div>
 ${prog(prefix+"Progress")}
 <canvas id="${prefix}Canvas" class="nx-canvas" width="640" height="480"></canvas>
 <div id="${prefix}Result" style="max-width:560px;margin:12px auto 0"></div>
 <div class="msg" id="${prefix}Msg"></div>
</div>`;
const textPanel=(id,prefix,noteAr,noteEn,fields,btnAr,btnEn)=>`
<div class="panel" id="panel-${id}">
 ${note(noteAr,noteEn)}
 ${fields}
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="${prefix}Btn">${L(btnAr,btnEn)}</button></div>
 ${prog(prefix+"Progress")}
 <div id="${prefix}Result" style="max-width:560px;margin:12px auto 0"></div>
 <div class="msg" id="${prefix}Msg"></div>
</div>`;
const ta=(id,labelAr,labelEn,max,rows,ph,dir)=>`<div class="field"><label>${L(labelAr,labelEn)}</label>
 <textarea id="${id}" class="nx-out" rows="${rows}" maxlength="${max}" ${dir?`dir="${dir}" style="text-align:left"`:""} placeholder="${esc(ph)}"></textarea></div>`;
const inp=(id,labelAr,labelEn,max,ph,dir)=>`<div class="field"><label>${L(labelAr,labelEn)}</label>
 <input type="text" id="${id}" maxlength="${max}" ${dir?`dir="${dir}" style="text-align:left"`:""} placeholder="${esc(ph)}"></div>`;

const captionHTML=imgPanel("caption","cp",
 "يصف نموذج ViT-GPT2 المفتوح صورتك بجملة إنجليزية داخل متصفحك، وصورتك لا تُرفع. تحميل أول ثقيل بصراحة: النموذج نحو 235MB إضافة إلى مكتبة التشغيل نحو 20MB ثم يُحفظ في متصفحك، فيفضّل Wi-Fi وجهازًا بذاكرة جيدة، والجوال قد يبطؤ أو يفشل. الوصف إنجليزي وقد يخطئ في التفاصيل الدقيقة أو يعمّم، فهو وصف آلي لا حقيقة مضمونة.",
 "The open ViT-GPT2 model describes your image in an English sentence in your browser; your image is never uploaded. Honestly, the first download is heavy: the model is ~235MB plus ~20MB runtime library, then cached, so Wi-Fi and a device with good memory are recommended and phones may be slow or fail. The caption is in English and can err on fine details or over-generalise; it is an automated description, not guaranteed truth.",
 "اختر صورة لوصفها","Choose an image to describe","صِف الصورة","Describe image");
const findHTML=imgPanel("findobj","fo",
 "ابحث داخل صورتك عن أي شيء تصفه بالإنجليزية (مثل: red car أو a person wearing a hat) بنموذج OWL-ViT المفتوح داخل متصفحك، وصورتك لا تُرفع. التحميل الأول نحو 75MB مضغوطًا إضافة إلى مكتبة التشغيل نحو 20MB ثم يُحفظ، فيفضّل Wi-Fi. الوصف بالإنجليزية فقط، وقد يرسم مربعات خاطئة أو يفوّت أشياء صغيرة؛ نسبة الثقة إرشادية.",
 "Search inside your image for anything you describe in English (e.g. red car, or a person wearing a hat) with the open OWL-ViT model in your browser; your image is never uploaded. First download is ~75MB compressed plus ~20MB runtime library, then cached, so Wi-Fi is recommended. Descriptions must be in English, and it can draw wrong boxes or miss small things; confidence is indicative.",
 "اختر صورة للبحث داخلها","Choose an image to search in","ابحث في الصورة","Search image",
 inp("foQuery","ماذا تبحث عنه؟ (بالإنجليزية)","What are you looking for? (in English)",120,"a red car, a dog, a person wearing a hat","ltr"));
const clipHTML=imgPanel("clipclass","cc",
 "صنّف صورتك بتصنيفات تختارها أنت بنموذج CLIP المفتوح داخل متصفحك، وصورتك لا تُرفع. اكتب تصنيفات إنجليزية مفصولة بفواصل وسيقارن الصورة بها كلها. التحميل الأول نحو 75MB مضغوطًا إضافة إلى مكتبة التشغيل نحو 20MB ثم يُحفظ. التصنيفات بالإنجليزية فقط، والنسب مقارنة بين تصنيفاتك فقط لا حكمًا مطلقًا؛ إن لم يكن الشيء بينها سيختار الأقرب.",
 "Classify your image with labels you choose, using the open CLIP model in your browser; your image is never uploaded. Write English labels separated by commas and it compares the image against all of them. First download is ~75MB compressed plus ~20MB runtime library, then cached. Labels must be in English, and scores are relative among your labels only, not an absolute judgement; if the thing is not among them it picks the closest.",
 "اختر صورة لتصنيفها بتصنيفاتك","Choose an image to classify with your labels","صنّف بتصنيفاتي","Classify with my labels",
 inp("ccLabels","تصنيفاتك بالإنجليزية مفصولة بفواصل","Your English labels, comma-separated",300,"a beach, a city street, a forest, a kitchen","ltr"));
const imgsimHTML=`
<div class="panel" id="panel-imgsim">
 ${note("قارن صورتين بمعناهما البصري بنموذج CLIP المفتوح داخل متصفحك، وصورتاك لا تُرفعان. التحميل الأول نحو 75MB مضغوطًا إضافة إلى مكتبة التشغيل نحو 20MB ثم يُحفظ. النسبة تشابه دلالي (نفس النوع والمشهد) لا تطابق بكسلات، فصورتان مختلفتان لشاطئ قد تتشابهان عاليًا.",
        "Compare two images by their visual meaning with the open CLIP model in your browser; neither image is uploaded. First download is ~75MB compressed plus ~20MB runtime library, then cached. The score is semantic similarity (same kind of scene), not pixel matching, so two different beach photos can score high.")}
 ${drop("is1File","image/*",false,"اختر الصورة الأولى","Choose the first image")}
 ${drop("is2File","image/*",false,"اختر الصورة الثانية","Choose the second image")}
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="isBtn">${L("قارن الصورتين","Compare images")}</button></div>
 ${prog("isProgress")}
 <div id="isResult" style="max-width:560px;margin:12px auto 0"></div>
 <div class="msg" id="isMsg"></div>
</div>`;
const handHTML=imgPanel("handwrite","hw",
 "يقرأ نموذج TrOCR المفتوح خط اليد الإنجليزي في صورتك ويحوّله نصًا داخل متصفحك، وصورتك لا تُرفع. التحميل الأول نحو 61MB إضافة إلى مكتبة التشغيل نحو 20MB ثم يُحفظ. إفصاح واضح: إنجليزي فقط، والأفضل سطر واحد واضح مقصوص بإحكام؛ الخطوط الصعبة أو الصور المائلة أو أسطر كثيرة في صورة واحدة تخفض الدقة كثيرًا.",
 "The open TrOCR model reads English handwriting in your image and turns it into text in your browser; your image is never uploaded. First download is ~61MB plus ~20MB runtime library, then cached. Clear disclosure: English only, and a single clear tightly-cropped line works best; difficult handwriting, tilted images or many lines in one image lower accuracy a lot.",
 "اختر صورة خط يد إنجليزي","Choose an English handwriting image","اقرأ خط اليد","Read handwriting");
const soundHTML=`
<div class="panel" id="panel-soundclass">
 ${note("يتعرف نموذج AST المفتوح على الأصوات في تسجيلك (كلام، موسيقى، مطر، نباح، محرك…) داخل متصفحك، وملفك لا يُرفع. التحميل الأول نحو 45MB مضغوطًا إضافة إلى مكتبة التشغيل نحو 20MB ثم يُحفظ. يعرف 527 صنفًا من AudioSet وأسماؤها إنجليزية، ويحلّل أول 10 ثوانٍ تقريبًا؛ الأصوات المتداخلة أو النادرة قد تُخطأ.",
        "The open AST model recognises sounds in your recording (speech, music, rain, barking, engines…) in your browser; your file is never uploaded. First download is ~45MB compressed plus ~20MB runtime library, then cached. It knows 527 AudioSet classes with English names and analyses roughly the first 10 seconds; overlapping or rare sounds can be mistaken.")}
 ${drop("scFile","audio/*",false,"اختر ملفًا صوتيًا للتعرف على أصواته","Choose an audio file to recognise its sounds")}
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="scBtn">${L("تعرّف على الأصوات","Recognise sounds")}</button></div>
 ${prog("scProgress")}
 <div id="scResult" style="max-width:560px;margin:12px auto 0"></div>
 <div class="msg" id="scMsg"></div>
</div>`;
const aisumHTML=textPanel("aisummarize","as",
 "يلخّص نموذج DistilBART المفتوح نصك الإنجليزي تلخيصًا توليديًا حقيقيًا (يعيد الصياغة لا يقتطع الجمل) داخل متصفحك، ونصك لا يُرفع. تحميل أول ثقيل: نحو 140MB مضغوطًا إضافة إلى مكتبة التشغيل نحو 20MB ثم يُحفظ، فيفضّل Wi-Fi. إنجليزي فقط، والأفضل مقال من 200 إلى 4000 حرف؛ قد يخطئ في الأسماء والأرقام، فراجع الملخص قبل اعتماده.",
 "The open DistilBART model summarises your English text with real generative summarisation (rewriting, not extracting sentences) in your browser; your text is never uploaded. Heavy first download: ~140MB compressed plus ~20MB runtime library, then cached, so Wi-Fi is recommended. English only, best with an article of 200–4000 characters; it can err on names and numbers, so review the summary before relying on it.",
 ta("asIn","النص الإنجليزي","English text",4000,8,"Paste an English article here…","ltr"),
 "لخّص بالذكاء","Summarise with AI");
const textclassHTML=textPanel("textclassify","tc",
 "صنّف أي نص إنجليزي بتصنيفات تختارها أنت بنموذج MobileBERT-MNLI المفتوح داخل متصفحك، ونصك لا يُرفع. التحميل الأول نحو 26MB إضافة إلى مكتبة التشغيل نحو 20MB ثم يُحفظ. النص والتصنيفات بالإنجليزية فقط، والنسب مقارنة بين تصنيفاتك؛ صِف التصنيف بجملة واضحة لنتيجة أفضل.",
 "Classify any English text with labels you choose, using the open MobileBERT-MNLI model in your browser; your text is never uploaded. First download is ~26MB plus ~20MB runtime library, then cached. Text and labels must be in English, and scores are relative among your labels; describe each label clearly for a better result.",
 ta("tcIn","النص الإنجليزي","English text",1500,6,"Type or paste English text…","ltr")+
 inp("tcLabels","تصنيفاتك بالإنجليزية مفصولة بفواصل","Your English labels, comma-separated",300,"sports, politics, technology, cooking","ltr"),
 "صنّف النص","Classify text");
const emotionHTML=textPanel("emotion","em",
 "يحلّل نموذج GoEmotions المفتوح مشاعر نصك الإنجليزي تفصيليًا (فرح، غضب، حزن، إعجاب، فضول… 28 شعورًا) داخل متصفحك، ونصك لا يُرفع. التحميل الأول نحو 120MB إضافة إلى مكتبة التشغيل نحو 20MB ثم يُحفظ، فيفضّل Wi-Fi. إنجليزي فقط ومدرب على تعليقات إنجليزية، وقد يخطئ في السخرية والمشاعر المختلطة؛ الحد 1000 حرف.",
 "The open GoEmotions model analyses your English text in detail (joy, anger, sadness, admiration, curiosity… 28 emotions) in your browser; your text is never uploaded. First download is ~120MB plus ~20MB runtime library, then cached, so Wi-Fi is recommended. English only, trained on English comments, and it can err on sarcasm and mixed feelings; limit 1000 characters.",
 ta("emIn","النص الإنجليزي","English text",1000,6,"Type or paste English text…","ltr"),
 "حلّل المشاعر تفصيليًا","Analyse emotions in detail");
const nerHTML=textPanel("ner","nr",
 "يستخرج نموذج BERT المفتوح الأسماء والجهات والأماكن والتواريخ من نصك الإنجليزي داخل متصفحك، ونصك لا يُرفع. التحميل الأول نحو 55MB مضغوطًا إضافة إلى مكتبة التشغيل نحو 20MB ثم يُحفظ. إنجليزي فقط، وقد يفوّت كيانات أو يصنّف بعضها خطأ؛ الحد 3000 حرف.",
 "The open BERT model extracts names, organisations, places and dates from your English text in your browser; your text is never uploaded. First download is ~55MB compressed plus ~20MB runtime library, then cached. English only, and it can miss entities or misclassify some; limit 3000 characters.",
 ta("nrIn","النص الإنجليزي","English text",3000,8,"Paste English text with names, places and organisations…","ltr"),
 "استخرج الكيانات","Extract entities");
const semsearchHTML=textPanel("semsearch","ss",
 "الصق نصًا طويلًا عربيًا أو إنجليزيًا واسأل عنه بمعناه، فيرتّب نموذج MiniLM متعدد اللغات المفتوح المقاطع الأقرب لمعنى سؤالك داخل متصفحك، ونصك لا يُرفع. التحميل الأول نحو 135MB إجمالًا ثم يُحفظ، فيفضّل Wi-Fi. يبحث بالمعنى لا بالكلمات نفسها، ويعرض المقاطع الأقرب لا جوابًا مختصرًا؛ النص حتى 12000 حرف.",
 "Paste a long Arabic or English text and ask about it by meaning; the open multilingual MiniLM model ranks the passages closest to your question's meaning in your browser, and your text is never uploaded. First download is ~135MB in total, then cached, so Wi-Fi is recommended. It searches by meaning, not exact words, and shows the closest passages rather than a short answer; text up to 12000 characters.",
 ta("ssDoc","النص الطويل","Long text",12000,9,t("الصق النص الطويل هنا…","Paste the long text here…"))+
 inp("ssQ","سؤالك أو ما تبحث عنه بالمعنى","Your question or what you seek by meaning",300,t("مثال: ما شروط الإرجاع؟","e.g. What are the return conditions?")),
 "ابحث بالمعنى","Search by meaning");
const poseHTML=imgPanel("pose","ps",
 "يرسم نموذج MediaPipe Pose المفتوح هيكل جسم الشخص في صورتك (33 نقطة مفصلية) داخل متصفحك، وصورتك لا تُرفع. التحميل الأول بضعة ميغابايتات للنموذج ومكتبة التشغيل ثم يُحفظان. الأفضل شخص واحد ظاهر كاملًا؛ الأشخاص المتداخلون أو الأجزاء المخفية تخفض الدقة، وهو تقدير وضعية لا قياس طبي.",
 "The open MediaPipe Pose model draws the body skeleton of the person in your image (33 joint landmarks) in your browser; your image is never uploaded. First download is a few megabytes for the model and runtime, then cached. One fully visible person works best; overlapping people or hidden parts lower accuracy, and it is a pose estimate, not a medical measurement.",
 "اختر صورة شخص لرسم هيكله","Choose a photo of a person to draw the skeleton","ارسم هيكل الجسم","Draw body skeleton");

panelsEl.insertAdjacentHTML("beforeend",captionHTML+findHTML+clipHTML+imgsimHTML+handHTML+soundHTML+aisumHTML+textclassHTML+emotionHTML+nerHTML+semsearchHTML+poseHTML);
if(window.ROZSH_TOOL&&document.getElementById("panel-"+window.ROZSH_TOOL)&&typeof openTool==="function")openTool(window.ROZSH_TOOL);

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
function imageTool(prefix,onClear){
  const state={img:null,url:null};
  const input=$("#"+prefix+"File");if(!input)return state;
  input.addEventListener("change",async e=>{
    chosen(e.target);if(onClear)onClear();
    const f=e.target.files[0];state.img=null;
    if(state.url){URL.revokeObjectURL(state.url);state.url=null}
    if(!f)return;
    try{
      state.img=await loadImg(f);
      state.url=URL.createObjectURL(f);
      const cv=$("#"+prefix+"Canvas");
      if(cv){const s=Math.min(640/state.img.naturalWidth,640/state.img.naturalHeight,1);
      cv.width=Math.max(1,Math.round(state.img.naturalWidth*s));cv.height=Math.max(1,Math.round(state.img.naturalHeight*s));
      cv.getContext("2d").drawImage(state.img,0,0,cv.width,cv.height);}
    }catch(_){fail(prefix+"Msg","تعذّرت قراءة الصورة. جرّب صورة أخرى.","Could not read the image. Try another one.")}
  });
  return state;
}
async function runBtn(prefix,fn){
  const btn=$("#"+prefix+"Btn");btn.disabled=true;
  try{await fn()}
  catch(e){fail(prefix+"Msg","تعذّر تحميل النموذج أو إتمام المعالجة. تحقق من الاتصال والذاكرة وحاول مجددًا.","Could not load the model or finish processing. Check your connection and memory, then retry.")}
  setP(prefix+"Progress",null);btn.disabled=false;
}
const outText=(prefix,text)=>{$("#"+prefix+"Result").innerHTML=`<div class="field"><textarea class="nx-out" rows="4" readonly dir="ltr" style="text-align:left">${esc(text)}</textarea></div>
 <div class="rm-actions"><button class="btn" type="button" id="${prefix}Copy">${L("نسخ النتيجة","Copy result")}</button></div>`;
 $("#"+prefix+"Copy").addEventListener("click",()=>copyText(text,$("#"+prefix+"Msg")));};

/* caption */
const cp=imageTool("cp");
$("#cpBtn").addEventListener("click",()=>runBtn("cp",async()=>{
  if(!cp.url)return fail("cpMsg","اختر صورة أولًا.","Choose an image first.");
  const pipe=await getPipe("image-to-text","Xenova/vit-gpt2-image-captioning","cpProgress","q8");
  setP("cpProgress",100,t("جارٍ وصف الصورة…","Describing image…"));
  const r=await pipe(cp.url);
  const text=(Array.isArray(r)?r[0]:r).generated_text;
  outText("cp",text);
  showMsg($("#cpMsg"),t("اكتمل الوصف ✓ الوصف إنجليزي آلي وقد يخطئ في التفاصيل.","Caption complete ✓ It is an automated English caption and can err on details."),true);
}));
/* find object OWL-ViT */
const fo=imageTool("fo");
$("#foBtn").addEventListener("click",()=>runBtn("fo",async()=>{
  if(!fo.url)return fail("foMsg","اختر صورة أولًا.","Choose an image first.");
  const labels=$("#foQuery").value.split(",").map(s=>s.trim()).filter(Boolean).slice(0,8);
  if(!labels.length)return fail("foMsg","اكتب بالإنجليزية ما تبحث عنه.","Write in English what you are looking for.");
  if(hasArabic(labels.join(" ")))return fail("foMsg","الوصف يجب أن يكون بالإنجليزية.","The description must be in English.");
  const pipe=await getPipe("zero-shot-object-detection","Xenova/owlvit-base-patch32","foProgress","q4");
  setP("foProgress",100,t("جارٍ البحث في الصورة…","Searching image…"));
  const r=await pipe(fo.url,labels);
  const cv=$("#foCanvas"),ctx=cv.getContext("2d");
  ctx.drawImage(fo.img,0,0,cv.width,cv.height);
  const sx=cv.width/fo.img.naturalWidth,sy=cv.height/fo.img.naturalHeight;
  const hits=(r||[]).filter(x=>x.score>=0.1).slice(0,12);
  hits.forEach((x,i)=>{
    const b=x.box;ctx.strokeStyle=["#ec4899","#22d3ee","#f5c451","#22c55e"][i%4];ctx.lineWidth=3;
    ctx.strokeRect(b.xmin*sx,b.ymin*sy,(b.xmax-b.xmin)*sx,(b.ymax-b.ymin)*sy);
    ctx.fillStyle=ctx.strokeStyle;ctx.font="bold 14px sans-serif";
    ctx.fillText(x.label+" "+pct(x.score),b.xmin*sx+4,Math.max(14,b.ymin*sy-4));
  });
  $("#foResult").innerHTML=hits.length?hits.map(x=>bar(x.label,x.score)).join("")
    :`<p class="rm-note">${t("لم يجد النموذج ما وصفته بثقة كافية. جرّب وصفًا أبسط بالإنجليزية.","The model did not find what you described with enough confidence. Try a simpler English description.")}</p>`;
  showMsg($("#foMsg"),t("اكتمل البحث ✓ المربعات تقديرية وقد تخطئ.","Search complete ✓ Boxes are estimates and can be wrong."),true);
}));
/* CLIP zero-shot classification */
const cc=imageTool("cc");
$("#ccBtn").addEventListener("click",()=>runBtn("cc",async()=>{
  if(!cc.url)return fail("ccMsg","اختر صورة أولًا.","Choose an image first.");
  const labels=$("#ccLabels").value.split(",").map(s=>s.trim()).filter(Boolean).slice(0,20);
  if(labels.length<2)return fail("ccMsg","اكتب تصنيفين إنجليزيين على الأقل مفصولين بفاصلة.","Write at least two English labels separated by a comma.");
  if(hasArabic(labels.join(" ")))return fail("ccMsg","التصنيفات يجب أن تكون بالإنجليزية.","Labels must be in English.");
  const pipe=await getPipe("zero-shot-image-classification","Xenova/clip-vit-base-patch32","ccProgress","q4");
  setP("ccProgress",100,t("جارٍ التصنيف…","Classifying…"));
  const r=await pipe(cc.url,labels);
  $("#ccResult").innerHTML=(r||[]).map(x=>bar(x.label,x.score)).join("");
  showMsg($("#ccMsg"),t("اكتمل التصنيف ✓ النسب مقارنة بين تصنيفاتك فقط.","Classification complete ✓ Scores are relative among your labels only."),true);
}));
/* image similarity CLIP embeddings */
const is1=imageTool("is1"),is2=imageTool("is2");
$("#isBtn")&&document.getElementById("isBtn").addEventListener("click",()=>runBtn("is",async()=>{
  if(!is1.url||!is2.url)return fail("isMsg","اختر الصورتين أولًا.","Choose both images first.");
  const pipe=await getPipe("image-feature-extraction","Xenova/clip-vit-base-patch32","isProgress","q4");
  setP("isProgress",100,t("جارٍ مقارنة الصورتين…","Comparing images…"));
  const vec=async url=>{
    const out=await pipe(url);
    const d=out.data||out.tolist&&out.tolist()[0];
    const arr=Array.from(d);
    const dim=out.dims?out.dims[out.dims.length-1]:arr.length;
    const v=new Array(dim).fill(0);
    for(let i=0;i<arr.length;i++)v[i%dim]+=arr[i];
    const n=Math.sqrt(v.reduce((a,b)=>a+b*b,0))||1;
    return v.map(x=>x/n);
  };
  const a=await vec(is1.url),b=await vec(is2.url);
  let cos=0;for(let i=0;i<Math.min(a.length,b.length);i++)cos+=a[i]*b[i];
  const score=Math.max(0,Math.min(1,(cos+1)/2));
  $("#isResult").innerHTML=bar(t("تشابه المعنى البصري","Visual meaning similarity"),score,"var(--accent3,#22d3ee)")+
   `<p class="rm-note">${t("تشابه دلالي لا تطابق بكسلات؛ الصور من النوع والمشهد نفسه ترتفع نسبتها حتى لو اختلفت تمامًا.","Semantic similarity, not pixel matching; images of the same kind and scene score high even if completely different.")}</p>`;
  showMsg($("#isMsg"),t("اكتملت المقارنة ✓","Comparison complete ✓"),true);
}));
/* handwriting TrOCR */
const hw=imageTool("hw");
$("#hwBtn").addEventListener("click",()=>runBtn("hw",async()=>{
  if(!hw.url)return fail("hwMsg","اختر صورة خط يد أولًا.","Choose a handwriting image first.");
  const pipe=await getPipe("image-to-text","Xenova/trocr-small-handwritten","hwProgress","q8");
  setP("hwProgress",100,t("جارٍ قراءة خط اليد…","Reading handwriting…"));
  const r=await pipe(hw.url);
  outText("hw",(Array.isArray(r)?r[0]:r).generated_text);
  showMsg($("#hwMsg"),t("اكتملت القراءة ✓ راجع النص، فالخط الصعب يخفض الدقة.","Reading complete ✓ Review the text; difficult handwriting lowers accuracy."),true);
}));
/* sound classification AST */
let scFile=null;
$("#scFile").addEventListener("change",e=>{chosen(e.target);scFile=e.target.files[0]||null});
$("#scBtn").addEventListener("click",()=>runBtn("sc",async()=>{
  if(!scFile)return fail("scMsg","اختر ملفًا صوتيًا أولًا.","Choose an audio file first.");
  const pipe=await getPipe("audio-classification","Xenova/ast-finetuned-audioset-10-10-0.4593","scProgress","q4");
  setP("scProgress",100,t("جارٍ تحليل الأصوات…","Analysing sounds…"));
  const buf=await scFile.arrayBuffer();
  const AC=window.AudioContext||window.webkitAudioContext;
  const ctx=new AC();
  const decoded=await ctx.decodeAudioData(buf);
  const len=Math.min(decoded.duration,10);
  const off=new OfflineAudioContext(1,Math.ceil(len*16000),16000);
  const src=off.createBufferSource();src.buffer=decoded;src.connect(off.destination);src.start();
  const rendered=await off.startRendering();
  const samples=rendered.getChannelData(0);
  const r=await pipe(samples,{top_k:6});
  $("#scResult").innerHTML=(r||[]).map(x=>bar(x.label,x.score)).join("");
  showMsg($("#scMsg"),t("اكتمل التحليل ✓ الأسماء إنجليزية من AudioSet وقد تخطئ الأصوات المتداخلة.","Analysis complete ✓ Names are English AudioSet labels; overlapping sounds can be mistaken."),true);
}));
/* AI summarization */
$("#asBtn").addEventListener("click",()=>runBtn("as",async()=>{
  const text=$("#asIn").value.trim();
  if(text.length<200)return fail("asMsg","الصق نصًا إنجليزيًا أطول (200 حرف على الأقل).","Paste a longer English text (at least 200 characters).");
  if(hasArabic(text))return fail("asMsg","هذا النموذج إنجليزي فقط. للعربية استخدم أداة تلخيص نص.","This model is English only. For Arabic use the text summarizer tool.");
  const pipe=await getPipe("summarization","Xenova/distilbart-cnn-6-6","asProgress","q4");
  setP("asProgress",100,t("جارٍ التلخيص…","Summarising…"));
  const r=await pipe(text,{max_new_tokens:160,min_new_tokens:40});
  outText("as",(Array.isArray(r)?r[0]:r).summary_text);
  showMsg($("#asMsg"),t("اكتمل الملخص ✓ راجعه، فقد يخطئ في الأسماء والأرقام.","Summary complete ✓ Review it; it can err on names and numbers."),true);
}));
/* zero-shot text classification */
$("#tcBtn").addEventListener("click",()=>runBtn("tc",async()=>{
  const text=$("#tcIn").value.trim();
  const labels=$("#tcLabels").value.split(",").map(s=>s.trim()).filter(Boolean).slice(0,20);
  if(!text)return fail("tcMsg","اكتب النص الإنجليزي أولًا.","Write the English text first.");
  if(labels.length<2)return fail("tcMsg","اكتب تصنيفين إنجليزيين على الأقل مفصولين بفاصلة.","Write at least two English labels separated by a comma.");
  if(hasArabic(text+labels.join(" ")))return fail("tcMsg","النص والتصنيفات يجب أن تكون بالإنجليزية.","Text and labels must be in English.");
  const pipe=await getPipe("zero-shot-classification","Xenova/mobilebert-uncased-mnli","tcProgress","q8");
  setP("tcProgress",100,t("جارٍ تصنيف النص…","Classifying text…"));
  const r=await pipe(text,labels);
  $("#tcResult").innerHTML=r.labels.map((l,i)=>bar(l,r.scores[i])).join("");
  showMsg($("#tcMsg"),t("اكتمل التصنيف ✓ النسب مقارنة بين تصنيفاتك فقط.","Classification complete ✓ Scores are relative among your labels only."),true);
}));
/* emotions */
const EMO_AR={admiration:"إعجاب",amusement:"تسلية",anger:"غضب",annoyance:"انزعاج",approval:"استحسان",caring:"اهتمام",confusion:"حيرة",curiosity:"فضول",desire:"رغبة",disappointment:"خيبة",disapproval:"استهجان",disgust:"اشمئزاز",embarrassment:"إحراج",excitement:"حماس",fear:"خوف",gratitude:"امتنان",grief:"حزن شديد",joy:"فرح",love:"حب",nervousness:"توتر",optimism:"تفاؤل",pride:"فخر",realization:"إدراك",relief:"ارتياح",remorse:"ندم",sadness:"حزن",surprise:"دهشة",neutral:"محايد"};
$("#emBtn").addEventListener("click",()=>runBtn("em",async()=>{
  const text=$("#emIn").value.trim();
  if(!text)return fail("emMsg","اكتب النص الإنجليزي أولًا.","Write the English text first.");
  if(hasArabic(text))return fail("emMsg","هذا النموذج إنجليزي فقط.","This model is English only.");
  const pipe=await getPipe("text-classification","SamLowe/roberta-base-go_emotions-onnx","emProgress","q8");
  setP("emProgress",100,t("جارٍ تحليل المشاعر…","Analysing emotions…"));
  let r=await pipe(text,{top_k:6});
  if(!Array.isArray(r))r=[r];
  $("#emResult").innerHTML=r.map(x=>bar((lang==="ar"&&EMO_AR[x.label]?EMO_AR[x.label]+" ("+x.label+")":x.label),x.score)).join("");
  showMsg($("#emMsg"),t("اكتمل التحليل ✓ قد يخطئ في السخرية والمشاعر المختلطة.","Analysis complete ✓ It can err on sarcasm and mixed feelings."),true);
}));
/* NER */
const NER_AR={PER:"شخص",ORG:"جهة/منظمة",LOC:"مكان",MISC:"أخرى",DATE:"تاريخ"};
$("#nrBtn").addEventListener("click",()=>runBtn("nr",async()=>{
  const text=$("#nrIn").value.trim();
  if(!text)return fail("nrMsg","الصق النص الإنجليزي أولًا.","Paste the English text first.");
  if(hasArabic(text))return fail("nrMsg","هذا النموذج إنجليزي فقط.","This model is English only.");
  const pipe=await getPipe("token-classification","Xenova/bert-base-NER","nrProgress","q4");
  setP("nrProgress",100,t("جارٍ استخراج الكيانات…","Extracting entities…"));
  const r=await pipe(text,{aggregation_strategy:"simple"});
  const rows=(r||[]).filter(x=>x.word);
  $("#nrResult").innerHTML=rows.length?rows.map(x=>{
    const type=String(x.entity_group||x.entity||"").replace(/^[BI]-/,"");
    return bar((lang==="ar"&&NER_AR[type]?NER_AR[type]+" · ":"")+type+" — "+x.word,x.score);
  }).join(""):`<p class="rm-note">${t("لم يجد النموذج كيانات واضحة في هذا النص.","The model found no clear entities in this text.")}</p>`;
  showMsg($("#nrMsg"),t("اكتمل الاستخراج ✓ قد يفوّت كيانات أو يصنّف بعضها خطأ.","Extraction complete ✓ It can miss entities or misclassify some."),true);
}));
/* semantic search */
$("#ssBtn").addEventListener("click",()=>runBtn("ss",async()=>{
  const doc=$("#ssDoc").value.trim(),q=$("#ssQ").value.trim();
  if(doc.length<100)return fail("ssMsg","الصق نصًا أطول أولًا.","Paste a longer text first.");
  if(!q)return fail("ssMsg","اكتب سؤالك أو ما تبحث عنه.","Write your question or what you seek.");
  let chunks=doc.split(/\n\s*\n/).map(s=>s.trim()).filter(s=>s.length>20);
  if(chunks.length<2)chunks=doc.match(/[^.!؟?。\n]+[.!؟?。]?/g).map(s=>s.trim()).filter(s=>s.length>20);
  const merged=[];let cur="";
  for(const c of chunks){if((cur+" "+c).length>600){if(cur)merged.push(cur);cur=c}else cur=cur?cur+" "+c:c}
  if(cur)merged.push(cur);
  const parts=merged.slice(0,60);
  const pipe=await getPipe("feature-extraction","Xenova/paraphrase-multilingual-MiniLM-L12-v2","ssProgress","q8");
  setP("ssProgress",100,t("جارٍ البحث بالمعنى…","Searching by meaning…"));
  const out=await pipe([q,...parts],{pooling:"mean",normalize:true});
  const dims=out.dims,dim=dims[dims.length-1],data=out.data;
  const vec=i=>Array.from(data.slice(i*dim,(i+1)*dim));
  const qv=vec(0);
  const scored=parts.map((p,i)=>{const v=vec(i+1);let s=0;for(let k=0;k<dim;k++)s+=qv[k]*v[k];return{p,s}}).sort((a,b)=>b.s-a.s).slice(0,5);
  $("#ssResult").innerHTML=scored.map(x=>bar(x.p.slice(0,140)+(x.p.length>140?"…":""),Math.max(0,Math.min(1,x.s)))).join("");
  showMsg($("#ssMsg"),t("اكتمل البحث ✓ هذه المقاطع الأقرب لمعنى سؤالك لا جواب مختصر.","Search complete ✓ These are the passages closest to your question's meaning, not a short answer."),true);
}));
/* pose MediaPipe */
const ps=imageTool("ps");
const POSE_LINKS=[[0,1],[1,2],[2,3],[3,7],[0,4],[4,5],[5,6],[6,8],[9,10],[11,12],[11,13],[13,15],[15,17],[15,19],[15,21],[17,19],[12,14],[14,16],[16,18],[16,20],[16,22],[18,20],[11,23],[12,24],[23,24],[23,25],[24,26],[25,27],[26,28],[27,29],[28,30],[29,31],[30,32],[27,31],[28,32]];
let poseLandmarker=null;
$("#psBtn").addEventListener("click",()=>runBtn("ps",async()=>{
  if(!ps.img)return fail("psMsg","اختر صورة شخص أولًا.","Choose a photo of a person first.");
  setP("psProgress",30,t("جارٍ تحميل نموذج الوضعية…","Loading pose model…"));
  if(!poseLandmarker){
    const vision=await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm");
    const fileset=await vision.FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
    poseLandmarker=await vision.PoseLandmarker.createFromOptions(fileset,{
      baseOptions:{modelAssetPath:"https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",delegate:"CPU"},
      runningMode:"IMAGE",numPoses:1
    });
  }
  setP("psProgress",100,t("جارٍ رسم الهيكل…","Drawing skeleton…"));
  const result=poseLandmarker.detect(ps.img);
  const lm=result&&result.landmarks&&result.landmarks[0];
  const cv=$("#psCanvas"),ctx=cv.getContext("2d");
  ctx.drawImage(ps.img,0,0,cv.width,cv.height);
  if(!lm){
    $("#psResult").innerHTML=`<p class="rm-note">${t("لم يجد النموذج شخصًا واضحًا. جرّب صورة شخص ظاهر كاملًا.","The model found no clear person. Try a photo with a fully visible person.")}</p>`;
    return;
  }
  ctx.strokeStyle="#22d3ee";ctx.lineWidth=Math.max(2,cv.width/220);ctx.lineCap="round";
  POSE_LINKS.forEach(([a,b])=>{
    if(!lm[a]||!lm[b])return;
    ctx.beginPath();ctx.moveTo(lm[a].x*cv.width,lm[a].y*cv.height);ctx.lineTo(lm[b].x*cv.width,lm[b].y*cv.height);ctx.stroke();
  });
  ctx.fillStyle="#ec4899";
  lm.forEach(p=>{ctx.beginPath();ctx.arc(p.x*cv.width,p.y*cv.height,Math.max(2.5,cv.width/180),0,Math.PI*2);ctx.fill()});
  $("#psResult").innerHTML=`<p class="rm-note">${t("رُسم هيكل الجسم بـ33 نقطة مفصلية. تقدير وضعية لا قياس طبي.","Body skeleton drawn with 33 joint landmarks. A pose estimate, not a medical measurement.")}</p>`;
  showMsg($("#psMsg"),t("اكتمل رسم الهيكل ✓","Skeleton complete ✓"),true);
}));
})();
