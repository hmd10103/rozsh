/* ROZSH — big tools module. Loaded AFTER assets/rozsh.js and uses its
   globals: lang, $, $$, t(ar,en), L(ar,en), showMsg, copyText,
   downloadBlob, fmtSize, drop, imgResult.
   Optional CDN libraries, loaded by the page when needed:
     window.PDFLib    (pdf-lib)
     window.pdfjsLib  (pdf.js ES module; page must set workerSrc)
     window.Tesseract (tesseract.js)
   A missing library produces an honest message, never a crash. */
(function(){
"use strict";
if(window.__rozshMoreLoaded)return;
const panelsEl=document.getElementById("panels");
if(!panelsEl)return;
window.__rozshMoreLoaded=true;

/* ---------- small helpers ---------- */
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:0};
const note=(ar,en)=>`<p class="rm-note">${L(ar,en)}</p>`;
const prog=id=>`<div class="rm-progress" id="${id}" hidden><div class="rm-progress-bar"><i></i></div><span></span></div>`;
function setProgress(id,pct,text){
  const el=document.getElementById(id);if(!el)return;
  if(pct==null){el.hidden=true;return}
  el.hidden=false;
  el.querySelector("i").style.width=Math.max(0,Math.min(100,pct))+"%";
  el.querySelector("span").textContent=text||"";
}
function listChosen(input){
  const ul=document.getElementById(input.id+"List");
  if(ul)ul.innerHTML=[...input.files].map(f=>`<li>${esc(f.name)} — ${fmtSize(f.size)}</li>`).join("");
}
function loadImgFile(file){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file);const img=new Image();
    img.onload=()=>res(img);
    img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("bad image"))};
    img.src=url;
  });
}
const canvasBlob=(canvas,mime,q)=>new Promise(res=>canvas.toBlob(res,mime,q));
function printArea(id){
  const src=document.getElementById(id);if(!src)return;
  let root=document.getElementById("rmPrintRoot");
  if(!root){root=document.createElement("div");root.id="rmPrintRoot";document.body.appendChild(root)}
  root.innerHTML="";
  const clone=src.cloneNode(true);clone.removeAttribute("id");
  root.appendChild(clone);
  document.body.classList.add("rm-printing");
  const cleanup=()=>{document.body.classList.remove("rm-printing");root.innerHTML="";
    window.removeEventListener("afterprint",cleanup)};
  window.addEventListener("afterprint",cleanup);
  setTimeout(cleanup,60000);
  setTimeout(()=>window.print(),40);
}
function storeSave(key,data,msgEl){
  try{localStorage.setItem(key,JSON.stringify(data));
    showMsg(msgEl,t("تم الحفظ على هذا الجهاز فقط ✓","Saved on this device only ✓"),true);return true}
  catch(e){showMsg(msgEl,t("تعذّر الحفظ المحلي في هذا المتصفح.","Local saving is unavailable in this browser."),false);return false}
}
function storeLoad(key,msgEl){
  try{const raw=localStorage.getItem(key);
    if(!raw){showMsg(msgEl,t("لا توجد نسخة محفوظة بعد على هذا الجهاز.","No saved copy on this device yet."),false);return null}
    return JSON.parse(raw)}
  catch(e){showMsg(msgEl,t("تعذّرت قراءة النسخة المحفوظة.","Could not read the saved copy."),false);return null}
}

/* ---------- panels ---------- */
const pdfcompressHTML=`
<div class="panel" id="panel-pdfcompress">
 ${note("يعمل على جهازك: تُرسم كل صفحة صورة JPEG مضغوطة ثم يُعاد بناء PDF بنفس أبعاد الصفحات. تنبيه صادق: النص القابل للبحث والنسخ قد يتحول إلى صورة، فلا تستخدمه لملف تحتاج البحث في نصه.",
        "Runs on your device: each page is rendered as a compressed JPEG and the PDF is rebuilt at the same page sizes. Honest note: searchable, copyable text may become an image, so do not use this for a file whose text you need to search.")}
 ${drop("pcmpFile","application/pdf",false,"اختر ملف PDF لضغطه","Choose a PDF to compress")}
 <div class="field"><label>${L("الجودة","Quality")}</label>
  <select id="pcmpQuality">
   <option value="high" data-ar="عالية — وضوح أفضل وحجم أكبر" data-en="High — clearer, larger file">${t("عالية — وضوح أفضل وحجم أكبر","High — clearer, larger file")}</option>
   <option value="medium" selected data-ar="متوسطة — توازن بين الحجم والوضوح" data-en="Medium — balance of size and clarity">${t("متوسطة — توازن بين الحجم والوضوح","Medium — balance of size and clarity")}</option>
   <option value="small" data-ar="صغيرة — أصغر حجم ووضوح أقل" data-en="Small — smallest file, less clarity">${t("صغيرة — أصغر حجم ووضوح أقل","Small — smallest file, less clarity")}</option>
  </select></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="pcmpBtn">${L("اضغط ملف PDF","Compress PDF")}</button></div>
 ${prog("pcmpProgress")}
 <div class="result" id="pcmpResult"><div class="stats" id="pcmpStats"></div>
  <div class="rm-actions"><button class="btn" type="button" id="pcmpDownload">${L("تحميل الملف المضغوط","Download compressed file")}</button></div></div>
 <div class="msg" id="pcmpMsg"></div>
</div>`;

const invoiceHTML=`
<div class="panel" id="panel-invoice">
 ${note("أنشئ فاتورة احترافية واطبعها أو احفظها PDF من نافذة طباعة المتصفح. الحفظ محلي على جهازك فقط ولا يُرفع شيء لأي خادم.",
        "Create a professional invoice and print it or save it as PDF from the browser print dialog. Saving is local to your device; nothing is uploaded.")}
 <div class="row">
  <div class="field"><label>${L("اسم البائع / شركتك","Seller / your company")}</label>
   <input type="text" id="invSeller" data-ph-ar="اسمك أو اسم شركتك" data-ph-en="Your name or company" placeholder="${t("اسمك أو اسم شركتك","Your name or company")}"></div>
  <div class="field"><label>${L("اسم العميل","Client name")}</label>
   <input type="text" id="invClient" data-ph-ar="اسم العميل" data-ph-en="Client name" placeholder="${t("اسم العميل","Client name")}"></div>
 </div>
 <div class="row">
  <div class="field"><label>${L("بيانات البائع (اختياري)","Seller details (optional)")}</label>
   <input type="text" id="invSellerInfo" data-ph-ar="جوال، بريد، رقم ضريبي…" data-ph-en="Phone, email, tax number…" placeholder="${t("جوال، بريد، رقم ضريبي…","Phone, email, tax number…")}"></div>
  <div class="field"><label>${L("بيانات العميل (اختياري)","Client details (optional)")}</label>
   <input type="text" id="invClientInfo" data-ph-ar="جوال أو بريد العميل" data-ph-en="Client phone or email" placeholder="${t("جوال أو بريد العميل","Client phone or email")}"></div>
 </div>
 <div class="row3">
  <div class="field"><label>${L("رقم الفاتورة","Invoice number")}</label>
   <input type="text" id="invNumber" dir="ltr" value="INV-1001"></div>
  <div class="field"><label>${L("التاريخ","Date")}</label>
   <input type="date" id="invDate"></div>
  <div class="field"><label>${L("العملة","Currency")}</label>
   <select id="invCurrency">
    <option value="SAR" data-ar="ريال سعودي (ر.س)" data-en="Saudi riyal (SAR)">${t("ريال سعودي (ر.س)","Saudi riyal (SAR)")}</option>
    <option value="USD">USD $</option><option value="EUR">EUR €</option>
    <option value="AED" data-ar="درهم إماراتي" data-en="UAE dirham (AED)">${t("درهم إماراتي","UAE dirham (AED)")}</option>
    <option value="KWD" data-ar="دينار كويتي" data-en="Kuwaiti dinar (KWD)">${t("دينار كويتي","Kuwaiti dinar (KWD)")}</option>
    <option value="EGP" data-ar="جنيه مصري" data-en="Egyptian pound (EGP)">${t("جنيه مصري","Egyptian pound (EGP)")}</option>
   </select></div>
 </div>
 <h3 class="rm-subhead">${L("البنود","Items")}</h3>
 <div id="invItems"></div>
 <div class="rm-actions"><button class="btn ghost" type="button" id="invAddItem">${L("+ إضافة بند","+ Add item")}</button></div>
 <div class="row3" style="margin-top:16px">
  <div class="field"><label>${L("الضريبة %","Tax %")}</label>
   <input type="number" id="invTax" min="0" step="0.01" value="15"></div>
  <div class="field"><label>${L("نوع الخصم","Discount type")}</label>
   <select id="invDiscountType">
    <option value="percent" data-ar="نسبة %" data-en="Percent %">${t("نسبة %","Percent %")}</option>
    <option value="amount" data-ar="مبلغ ثابت" data-en="Fixed amount">${t("مبلغ ثابت","Fixed amount")}</option>
   </select></div>
  <div class="field"><label>${L("قيمة الخصم","Discount value")}</label>
   <input type="number" id="invDiscount" min="0" step="0.01" value="0"></div>
 </div>
 <div class="field"><label>${L("ملاحظات (اختياري)","Notes (optional)")}</label>
  <textarea id="invNotes" style="min-height:80px" data-ph-ar="شروط الدفع، تفاصيل الحساب…" data-ph-en="Payment terms, bank details…" placeholder="${t("شروط الدفع، تفاصيل الحساب…","Payment terms, bank details…")}"></textarea></div>
 <div class="rm-actions">
  <button class="btn" type="button" id="invPrint">${L("طباعة / حفظ PDF","Print / save PDF")}</button>
  <button class="btn ghost" type="button" id="invSave">${L("حفظ على الجهاز","Save on device")}</button>
  <button class="btn ghost" type="button" id="invLoad">${L("تحميل المحفوظة","Load saved")}</button>
  <button class="btn ghost" type="button" id="invClear">${L("مسح","Clear")}</button>
 </div>
 <div class="msg" id="invMsg"></div>
 <div class="print-area rm-doc" id="invPreview"></div>
</div>`;

const cvHTML=`
<div class="panel" id="panel-cv">
 ${note("ابنِ سيرة ذاتية أنيقة ثم اطبعها أو احفظها PDF من نافذة طباعة المتصفح (اختر «حفظ كـ PDF»). الحفظ محلي على جهازك فقط.",
        "Build a clean CV, then print it or save it as PDF from the browser print dialog (choose Save as PDF). Saving is local to your device only.")}
 <div class="row">
  <div class="field"><label>${L("الاسم الكامل","Full name")}</label>
   <input type="text" id="cvName" data-ph-ar="اسمك الكامل" data-ph-en="Your full name" placeholder="${t("اسمك الكامل","Your full name")}"></div>
  <div class="field"><label>${L("المسمى الوظيفي","Job title")}</label>
   <input type="text" id="cvTitle" data-ph-ar="مثال: مصمم واجهات" data-ph-en="e.g. UI designer" placeholder="${t("مثال: مصمم واجهات","e.g. UI designer")}"></div>
 </div>
 <div class="row3">
  <div class="field"><label>${L("البريد الإلكتروني","Email")}</label>
   <input type="email" id="cvEmail" dir="ltr" placeholder="name@example.com"></div>
  <div class="field"><label>${L("الجوال","Phone")}</label>
   <input type="tel" id="cvPhone" dir="ltr" placeholder="+9665xxxxxxxx"></div>
  <div class="field"><label>${L("المدينة / الدولة","City / country")}</label>
   <input type="text" id="cvLocation"></div>
 </div>
 <div class="field"><label>${L("رابط (لينكدإن أو أعمالك) — اختياري","Link (LinkedIn or portfolio) — optional")}</label>
  <input type="text" id="cvLink" dir="ltr" placeholder="https://…"></div>
 <div class="field"><label>${L("الملخص المهني","Professional summary")}</label>
  <textarea id="cvSummary" style="min-height:110px" data-ph-ar="سطرين أو ثلاثة عن خبرتك وأقوى مهاراتك…" data-ph-en="Two or three lines about your experience and strongest skills…" placeholder="${t("سطرين أو ثلاثة عن خبرتك وأقوى مهاراتك…","Two or three lines about your experience and strongest skills…")}"></textarea></div>
 <h3 class="rm-subhead">${L("الخبرات","Experience")}</h3>
 <div id="cvExp"></div>
 <div class="rm-actions"><button class="btn ghost" type="button" id="cvAddExp">${L("+ إضافة خبرة","+ Add experience")}</button></div>
 <h3 class="rm-subhead">${L("التعليم","Education")}</h3>
 <div id="cvEdu"></div>
 <div class="rm-actions"><button class="btn ghost" type="button" id="cvAddEdu">${L("+ إضافة تعليم","+ Add education")}</button></div>
 <div class="field" style="margin-top:16px"><label>${L("المهارات — افصل بينها بفاصلة","Skills — separate with commas")}</label>
  <input type="text" id="cvSkills" data-ph-ar="إدارة مشاريع، إكسل، خدمة عملاء" data-ph-en="Project management, Excel, customer care" placeholder="${t("إدارة مشاريع، إكسل، خدمة عملاء","Project management, Excel, customer care")}"></div>
 <div class="rm-actions">
  <button class="btn" type="button" id="cvPrint">${L("طباعة / حفظ PDF","Print / save PDF")}</button>
  <button class="btn ghost" type="button" id="cvSave">${L("حفظ على الجهاز","Save on device")}</button>
  <button class="btn ghost" type="button" id="cvLoad">${L("تحميل المحفوظة","Load saved")}</button>
  <button class="btn ghost" type="button" id="cvClear">${L("مسح","Clear")}</button>
 </div>
 <div class="msg" id="cvMsg"></div>
 <div class="print-area rm-doc" id="cvPreview"></div>
</div>`;

const ocrHTML=`
<div class="panel" id="panel-ocr">
 ${note("استخراج النص يعمل داخل متصفحك بمكتبة Tesseract.js؛ صورتك لا تُرفع لأي خادم. أول مرة فقط سيحمّل المتصفح بيانات اللغة من شبكة CDN، وقد يستغرق ذلك بعض الوقت حسب اتصالك. الدقة تعتمد على وضوح الصورة، فراجع النص الناتج.",
        "Text extraction runs inside your browser with Tesseract.js; your image is never uploaded. The first time only, your browser downloads language data from a CDN, which may take a while depending on your connection. Accuracy depends on image clarity, so review the result.")}
 ${drop("ocrFile","image/*",false,"اختر صورة لاستخراج نصها","Choose an image to extract text from")}
 <img class="rm-thumb" id="ocrThumb" alt="">
 <div class="field"><label>${L("لغة النص في الصورة","Text language in the image")}</label>
  <select id="ocrLang">
   <option value="ara" data-ar="العربية" data-en="Arabic">${t("العربية","Arabic")}</option>
   <option value="eng" data-ar="الإنجليزية" data-en="English">${t("الإنجليزية","English")}</option>
   <option value="ara+eng" data-ar="العربية والإنجليزية معًا" data-en="Arabic and English together">${t("العربية والإنجليزية معًا","Arabic and English together")}</option>
  </select></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="ocrBtn">${L("استخرج النص","Extract text")}</button></div>
 ${prog("ocrProgress")}
 <div class="stats" id="ocrStats"></div>
 <div class="field"><label>${L("النص المستخرج — يمكنك تعديله","Extracted text — you can edit it")}</label>
  <textarea class="rm-out" id="ocrOut" data-ph-ar="سيظهر النص هنا…" data-ph-en="The text will appear here…" placeholder="${t("سيظهر النص هنا…","The text will appear here…")}"></textarea></div>
 <div class="rm-actions">
  <button class="btn" type="button" id="ocrCopy">${L("نسخ النص","Copy text")}</button>
  <button class="btn ghost" type="button" id="ocrDownload">${L("تنزيل ملف نصي","Download text file")}</button>
 </div>
 <div class="msg" id="ocrMsg"></div>
</div>`;

const summarizeHTML=`
<div class="panel" id="panel-summarize">
 ${note("تلخيص استخراجي حقيقي يعمل محليًا على جهازك: يحلّل تكرار الكلمات ودرجات الجمل ثم يختار أهم الجمل بنصها الأصلي مرتبة كما وردت. ليس إعادة صياغة بالذكاء الاصطناعي، ولا يُرسل نصك لأي مكان.",
        "A real extractive summary that runs locally on your device: it analyses word frequency and sentence scores, then picks the most important sentences in their original wording and order. It is not AI rewriting, and your text is sent nowhere.")}
 <div class="field"><label>${L("النص المراد تلخيصه","Text to summarize")}</label>
  <textarea class="rm-out" id="sumText" data-ph-ar="الصق مقالًا أو نصًا طويلًا هنا…" data-ph-en="Paste an article or long text here…" placeholder="${t("الصق مقالًا أو نصًا طويلًا هنا…","Paste an article or long text here…")}"></textarea></div>
 <div class="row">
  <div class="field"><label>${L("طريقة اختيار طول الملخص","Summary length by")}</label>
   <select id="sumMode">
    <option value="sentences" data-ar="عدد الجمل" data-en="Number of sentences">${t("عدد الجمل","Number of sentences")}</option>
    <option value="percent" data-ar="نسبة من النص" data-en="Percent of the text">${t("نسبة من النص","Percent of the text")}</option>
   </select></div>
  <div class="field"><label>${L("الطول","Length")}: <span id="sumAmountVal">5</span></label>
   <input type="range" id="sumAmount" min="1" max="20" value="5"></div>
 </div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="sumBtn">${L("لخّص النص","Summarize")}</button></div>
 <div class="stats" id="sumStats"></div>
 <div class="field"><label>${L("الملخص","Summary")}</label>
  <textarea class="rm-out" id="sumOut" data-ph-ar="سيظهر الملخص هنا…" data-ph-en="The summary will appear here…" placeholder="${t("سيظهر الملخص هنا…","The summary will appear here…")}"></textarea></div>
 <div class="rm-actions">
  <button class="btn" type="button" id="sumCopy">${L("نسخ الملخص","Copy summary")}</button>
  <button class="btn ghost" type="button" id="sumDownload">${L("تنزيل ملف نصي","Download text file")}</button>
 </div>
 <div class="msg" id="sumMsg"></div>
</div>`;

const speechHTML=`
<div class="panel" id="panel-speech">
 ${note("يحوّل كلامك إلى نص بواجهة Web Speech API في متصفحك، ويحتاج إذن الميكروفون. إفصاح صادق: بعض المتصفحات (مثل كروم) قد تعالج الصوت عبر خدمتها الخاصة، فلا نضمن أن المعالجة محلية بالكامل.",
        "Turns your speech into text with your browser Web Speech API and needs microphone permission. Honest disclosure: some browsers (such as Chrome) may process audio through their own service, so fully local processing is not guaranteed.")}
 <div class="field"><label>${L("لغة الكلام","Speech language")}</label>
  <select id="spcLang">
   <option value="ar-SA" data-ar="العربية" data-en="Arabic">${t("العربية","Arabic")}</option>
   <option value="en-US" data-ar="الإنجليزية" data-en="English">${t("الإنجليزية","English")}</option>
  </select></div>
 <div class="rm-actions">
  <button class="btn" type="button" id="spcStart">${L("بدء الاستماع","Start listening")}</button>
  <button class="btn ghost" type="button" id="spcStop" disabled>${L("إيقاف","Stop")}</button>
 </div>
 <h3 class="rm-subhead">${L("النص المرحلي أثناء الكلام","Live interim text")}</h3>
 <div class="rm-interim" id="spcInterim">…</div>
 <div class="field"><label>${L("النص النهائي — يمكنك تعديله","Final text — you can edit it")}</label>
  <textarea class="rm-out" id="spcOut" data-ph-ar="سيظهر كلامك مكتوبًا هنا…" data-ph-en="Your speech will appear here…" placeholder="${t("سيظهر كلامك مكتوبًا هنا…","Your speech will appear here…")}"></textarea></div>
 <div class="rm-actions">
  <button class="btn" type="button" id="spcCopy">${L("نسخ النص","Copy text")}</button>
  <button class="btn ghost" type="button" id="spcDownload">${L("تنزيل ملف نصي","Download text file")}</button>
  <button class="btn ghost" type="button" id="spcClear">${L("مسح","Clear")}</button>
 </div>
 <div class="msg" id="spcMsg"></div>
</div>`;

const bgremoveHTML=`
<div class="panel" id="panel-bgremove">
 ${note("إزالة خلفية حقيقية داخل متصفحك للخلفيات الموحدة أو البسيطة (لون واحد واضح حول العنصر). إفصاح صادق: هذه ليست نموذج ذكاء؛ للأشخاص والخلفيات المعقدة استخدم أداة «إزالة خلفية بالذكاء». وقد لا تنجح هنا مع الشعر والتفاصيل الدقيقة والخلفيات المزدحمة.",
        "Real background removal inside your browser for solid or simple backgrounds (one clear colour around the subject). Honest disclosure: this is not an AI model; for people and complex backgrounds use the AI background removal tool. This tool may struggle with hair, fine detail and busy backgrounds.")}
 ${drop("bgFile","image/*",false,"اختر صورة بخلفية موحدة اللون","Choose an image with a solid background")}
 <div class="rm-actions">
  <button class="btn" type="button" id="bgAuto">${L("اكتشاف لون الخلفية من الزوايا","Detect background colour from corners")}</button>
 </div>
 <p style="color:var(--muted)">${L("أو انقر على الخلفية في الصورة الأصلية لاختيار لونها بنفسك.","Or tap the background in the original image to pick its colour yourself.")}</p>
 <div class="rm-swatch-row">
  <span class="rm-swatch" id="bgSwatch"></span>
  <span id="bgColorText">${L("لم يُختر لون الخلفية بعد","No background colour chosen yet")}</span>
 </div>
 <div class="row">
  <div class="field"><label>${L("حساسية الإزالة","Removal sensitivity")}: <span id="bgTolVal">32</span></label>
   <input type="range" id="bgTolerance" min="0" max="140" value="32"></div>
  <div class="field"><label>${L("تنعيم الحواف","Edge feathering")}: <span id="bgFeatherVal">14</span></label>
   <input type="range" id="bgFeather" min="0" max="80" value="14"></div>
 </div>
 <div class="rm-bg-grid">
  <figure><figcaption>${L("الأصلية — انقر الخلفية لاختيار لونها","Original — tap the background to pick its colour")}</figcaption>
   <canvas id="bgSrcCanvas" width="640" height="420"></canvas></figure>
  <figure><figcaption>${L("النتيجة على رقعة شفافة","Result on a transparency checkerboard")}</figcaption>
   <canvas id="bgOutCanvas" class="rm-checker" width="640" height="420"></canvas></figure>
 </div>
 <div class="stats" id="bgStats"></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="bgDownload" disabled>${L("تنزيل PNG بخلفية شفافة","Download transparent PNG")}</button></div>
 <div class="msg" id="bgMsg"></div>
</div>`;

/* Replace the honest placeholder panel from rozsh.js (keeping its
   active state if it was already open) and append the new panels. */
const oldPdf=document.getElementById("panel-pdfcompress");
const pdfWasActive=!!(oldPdf&&oldPdf.classList.contains("active"));
if(oldPdf)oldPdf.remove();
panelsEl.insertAdjacentHTML("beforeend",
  pdfcompressHTML+invoiceHTML+cvHTML+ocrHTML+summarizeHTML+speechHTML+bgremoveHTML);
if(pdfWasActive)document.getElementById("panel-pdfcompress").classList.add("active");

/* ---------- 1) PDF compress (pdf.js render + pdf-lib rebuild) ---------- */
let pcmpOut=null;
$("#pcmpFile").addEventListener("change",e=>{listChosen(e.target);pcmpOut=null;
  $("#pcmpResult").classList.remove("show")});
$("#pcmpDownload").addEventListener("click",()=>{
  if(pcmpOut)downloadBlob(pcmpOut.blob,pcmpOut.name);
});
$("#pcmpBtn").addEventListener("click",async()=>{
  const msg=$("#pcmpMsg"),btn=$("#pcmpBtn");
  const file=$("#pcmpFile").files[0];
  if(!file){showMsg(msg,t("اختر ملف PDF أولًا.","Choose a PDF first."),false);return}
  if(window.ROZSH_loadLib)await window.ROZSH_loadLib("pdf");
  if(!window.pdfjsLib||!window.PDFLib){
    showMsg(msg,t("تعذّر تحميل مكتبات معالجة PDF (pdf.js وpdf-lib). تحقق من اتصالك وحاول مجددًا.",
                  "Could not load the PDF libraries (pdf.js and pdf-lib). Check your connection and try again."),false);
    return;
  }
  const presets={high:{scale:2,jpeg:0.82},medium:{scale:1.5,jpeg:0.68},small:{scale:1,jpeg:0.5}};
  const preset=presets[$("#pcmpQuality").value]||presets.medium;
  btn.disabled=true;pcmpOut=null;$("#pcmpResult").classList.remove("show");
  let pdf=null;
  try{
    setProgress("pcmpProgress",2,t("جارٍ قراءة الملف…","Reading the file…"));
    const data=new Uint8Array(await file.arrayBuffer());
    pdf=await window.pdfjsLib.getDocument({data}).promise;
    const total=pdf.numPages;
    const {PDFDocument}=window.PDFLib;
    const out=await PDFDocument.create();
    for(let i=1;i<=total;i++){
      setProgress("pcmpProgress",Math.round((i-1)/total*100),
        t(`جارٍ ضغط الصفحة ${i} من ${total}…`,`Compressing page ${i} of ${total}…`));
      const page=await pdf.getPage(i);
      const base=page.getViewport({scale:1});
      const scale=Math.min(preset.scale,2600/Math.max(base.width,base.height));
      const viewport=page.getViewport({scale:Math.max(scale,0.2)});
      const canvas=document.createElement("canvas");
      canvas.width=Math.max(1,Math.round(viewport.width));
      canvas.height=Math.max(1,Math.round(viewport.height));
      const ctx=canvas.getContext("2d");
      ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
      await page.render({canvas,canvasContext:ctx,viewport}).promise;
      const jpg=await canvasBlob(canvas,"image/jpeg",preset.jpeg);
      if(!jpg)throw new Error("jpeg encode failed");
      const embedded=await out.embedJpg(await jpg.arrayBuffer());
      const newPage=out.addPage([base.width,base.height]);
      newPage.drawImage(embedded,{x:0,y:0,width:base.width,height:base.height});
      page.cleanup();
    }
    setProgress("pcmpProgress",98,t("جارٍ تجهيز الملف النهائي…","Preparing the final file…"));
    const bytes=await out.save();
    const blob=new Blob([bytes],{type:"application/pdf"});
    const baseName=file.name.replace(/\.pdf$/i,"")||"rozsh";
    const saving=file.size?Math.round((1-blob.size/file.size)*100):0;
    const stat=(v,ar,en)=>`<div class="stat"><b>${v}</b><span>${t(ar,en)}</span></div>`;
    $("#pcmpStats").innerHTML=
      stat(fmtSize(file.size),"الحجم الأصلي","Original size")+
      stat(fmtSize(blob.size),"الحجم بعد الضغط","Compressed size")+
      stat((saving>0?"−":"+")+Math.abs(saving)+"%","التوفير","Saving")+
      stat(total,"صفحة","pages");
    $("#pcmpResult").classList.add("show");
    if(blob.size>=file.size){
      pcmpOut={blob:file,name:file.name};
      $("#pcmpDownload").innerHTML=L("تحميل الملف الأصلي","Download the original file");
      showMsg(msg,t("بصراحة: الناتج أكبر من الأصل أو مساوٍ له، فلم نعتبره ضغطًا ناجحًا. احتفظنا لك بالأصل للتنزيل؛ جرّب جودة «صغيرة» إن أردت محاولة أخرى.",
                    "Honestly: the result is larger than or equal to the original, so we do not call it a successful compression. We kept the original for download; try the Small quality for another attempt."),false);
    }else{
      pcmpOut={blob,name:baseName+"-compressed.pdf"};
      $("#pcmpDownload").innerHTML=L("تحميل الملف المضغوط","Download compressed file");
      showMsg(msg,t("تم الضغط على جهازك ✓ راجع الحجمين ثم حمّل الملف.","Compressed on your device ✓ Compare the sizes, then download."),true);
    }
  }catch(e){
    showMsg(msg,t("تعذّرت معالجة هذا الملف — قد يكون محميًا بكلمة سر أو تالفًا أو كبيرًا جدًا على ذاكرة المتصفح.",
                  "Could not process this file — it may be password-protected, damaged, or too large for browser memory."),false);
  }finally{
    setProgress("pcmpProgress",null);
    btn.disabled=false;
    if(pdf&&pdf.destroy)pdf.destroy().catch(()=>{});
  }
});

/* ---------- 2) invoice ---------- */
const CUR_SYMBOL={SAR:["ر.س","SAR"],USD:["$","$"],EUR:["€","€"],AED:["د.إ","AED"],KWD:["د.ك","KWD"],EGP:["ج.م","EGP"]};
const money=(n,cur)=>{
  const sym=(CUR_SYMBOL[cur]||[cur,cur])[lang==="ar"?0:1];
  return n.toLocaleString(lang==="ar"?"ar-SA-u-nu-latn":"en-US",
    {minimumFractionDigits:2,maximumFractionDigits:2})+" "+sym;
};
function invRowHTML(item){
  item=item||{};
  return `<div class="rm-row-card"><div class="rm-item-grid">
   <div class="field rm-desc"><label>${L("الوصف","Description")}</label>
    <input type="text" data-k="desc" value="${esc(item.desc||"")}"
     data-ph-ar="وصف المنتج أو الخدمة" data-ph-en="Product or service description"
     placeholder="${t("وصف المنتج أو الخدمة","Product or service description")}"></div>
   <div class="field"><label>${L("الكمية","Qty")}</label>
    <input type="number" data-k="qty" min="0" step="any" value="${esc(item.qty==null?1:item.qty)}"></div>
   <div class="field"><label>${L("سعر الوحدة","Unit price")}</label>
    <input type="number" data-k="price" min="0" step="any" value="${esc(item.price==null?"":item.price)}"></div>
   <button class="btn ghost small rm-remove" type="button" data-remove>${L("حذف","Remove")}</button>
  </div><div class="rm-line-total" data-line-total>—</div></div>`;
}
function invCollect(){
  const items=$$("#invItems .rm-row-card").map(row=>({
    desc:row.querySelector('[data-k="desc"]').value,
    qty:row.querySelector('[data-k="qty"]').value,
    price:row.querySelector('[data-k="price"]').value
  }));
  return{seller:$("#invSeller").value,sellerInfo:$("#invSellerInfo").value,
    client:$("#invClient").value,clientInfo:$("#invClientInfo").value,
    number:$("#invNumber").value,date:$("#invDate").value,
    currency:$("#invCurrency").value,items,
    tax:$("#invTax").value,discountType:$("#invDiscountType").value,
    discount:$("#invDiscount").value,notes:$("#invNotes").value};
}
function invApply(d){
  $("#invSeller").value=d.seller||"";$("#invSellerInfo").value=d.sellerInfo||"";
  $("#invClient").value=d.client||"";$("#invClientInfo").value=d.clientInfo||"";
  $("#invNumber").value=d.number||"INV-1001";$("#invDate").value=d.date||"";
  $("#invCurrency").value=d.currency||"SAR";
  $("#invItems").innerHTML=(d.items&&d.items.length?d.items:[{}]).map(invRowHTML).join("");
  $("#invTax").value=d.tax==null?15:d.tax;
  $("#invDiscountType").value=d.discountType||"percent";
  $("#invDiscount").value=d.discount==null?0:d.discount;
  $("#invNotes").value=d.notes||"";
  renderInvoice();
}
function renderInvoice(){
  const d=invCollect(),cur=d.currency;
  let subtotal=0;
  const rows=$$("#invItems .rm-row-card");
  const lines=d.items.map((it,i)=>{
    const line=Math.max(0,num(it.qty))*Math.max(0,num(it.price));subtotal+=line;
    const lt=rows[i]&&rows[i].querySelector("[data-line-total]");
    if(lt)lt.textContent=money(line,cur);
    return `<tr><td>${esc(it.desc)||'<span class="rm-muted">—</span>'}</td>
      <td class="rm-num">${esc(it.qty||0)}</td>
      <td class="rm-num">${money(num(it.price),cur)}</td>
      <td class="rm-num">${money(line,cur)}</td></tr>`;
  }).join("");
  let discount=d.discountType==="percent"?subtotal*num(d.discount)/100:num(d.discount);
  discount=Math.max(0,Math.min(discount,subtotal));
  const taxable=subtotal-discount;
  const tax=taxable*Math.max(0,num(d.tax))/100;
  const grand=taxable+tax;
  $("#invPreview").innerHTML=`
   <div class="rm-doc-head">
    <div><div class="rm-brand">ROZSH</div><h2>${t("فاتورة","Invoice")}</h2></div>
    <div class="rm-doc-meta">
     <div>${t("رقم الفاتورة","Invoice no.")}: <b>${esc(d.number)||"—"}</b></div>
     <div>${t("التاريخ","Date")}: <b>${esc(d.date)||"—"}</b></div>
    </div>
   </div>
   <div class="rm-doc-parties">
    <div><b>${t("من","From")}</b>${esc(d.seller)||'<span class="rm-muted">—</span>'}
     ${d.sellerInfo?`<div class="rm-muted">${esc(d.sellerInfo)}</div>`:""}</div>
    <div><b>${t("إلى","Bill to")}</b>${esc(d.client)||'<span class="rm-muted">—</span>'}
     ${d.clientInfo?`<div class="rm-muted">${esc(d.clientInfo)}</div>`:""}</div>
   </div>
   <table><thead><tr>
    <th>${t("الوصف","Description")}</th><th class="rm-num">${t("الكمية","Qty")}</th>
    <th class="rm-num">${t("سعر الوحدة","Unit price")}</th><th class="rm-num">${t("الإجمالي","Amount")}</th>
   </tr></thead><tbody>${lines}</tbody></table>
   <div class="rm-totals">
    <div><span>${t("المجموع الفرعي","Subtotal")}</span><b>${money(subtotal,cur)}</b></div>
    ${discount>0?`<div><span>${t("الخصم","Discount")}</span><b>− ${money(discount,cur)}</b></div>`:""}
    <div><span>${t("الضريبة","Tax")} ${esc(d.tax||0)}%</span><b>${money(tax,cur)}</b></div>
    <div class="rm-grand"><span>${t("الإجمالي المستحق","Total due")}</span><span>${money(grand,cur)}</span></div>
   </div>
   ${d.notes?`<h3>${t("ملاحظات","Notes")}</h3><p>${esc(d.notes).replace(/\n/g,"<br>")}</p>`:""}
   <div class="rm-doc-foot">${t("شكرًا لتعاملكم معنا","Thank you for your business")} · ROZSH</div>`;
}
$("#panel-invoice").addEventListener("input",renderInvoice);
$("#panel-invoice").addEventListener("change",renderInvoice);
$("#invAddItem").addEventListener("click",()=>{
  $("#invItems").insertAdjacentHTML("beforeend",invRowHTML({}));renderInvoice();
});
$("#invItems").addEventListener("click",e=>{
  const b=e.target.closest("[data-remove]");if(!b)return;
  if($$("#invItems .rm-row-card").length<=1){
    showMsg($("#invMsg"),t("اترك بندًا واحدًا على الأقل في الفاتورة.","Keep at least one item on the invoice."),false);return;
  }
  b.closest(".rm-row-card").remove();renderInvoice();
});
$("#invPrint").addEventListener("click",()=>{renderInvoice();printArea("invPreview")});
$("#invSave").addEventListener("click",()=>storeSave("rozsh-invoice-v1",invCollect(),$("#invMsg")));
$("#invLoad").addEventListener("click",()=>{
  const d=storeLoad("rozsh-invoice-v1",$("#invMsg"));
  if(d){invApply(d);showMsg($("#invMsg"),t("تم تحميل الفاتورة المحفوظة ✓","Saved invoice loaded ✓"),true)}
});
$("#invClear").addEventListener("click",()=>{
  try{localStorage.removeItem("rozsh-invoice-v1")}catch(e){}
  const now=new Date();
  invApply({items:[{}],tax:15,discount:0,
    date:now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0")});
  showMsg($("#invMsg"),t("تم مسح الفاتورة والنسخة المحفوظة.","Invoice and saved copy cleared."),true);
});

/* ---------- 3) CV builder ---------- */
function cvExpHTML(x){
  x=x||{};
  return `<div class="rm-row-card">
   <div class="row">
    <div class="field"><label>${L("المسمى الوظيفي","Job title")}</label>
     <input type="text" data-k="role" value="${esc(x.role||"")}"></div>
    <div class="field"><label>${L("الشركة / الجهة","Company")}</label>
     <input type="text" data-k="company" value="${esc(x.company||"")}"></div>
   </div>
   <div class="field"><label>${L("الفترة","Period")}</label>
    <input type="text" data-k="period" value="${esc(x.period||"")}"
     data-ph-ar="مثال: 2022 — حتى الآن" data-ph-en="e.g. 2022 — Present"
     placeholder="${t("مثال: 2022 — حتى الآن","e.g. 2022 — Present")}"></div>
   <div class="field"><label>${L("أهم المهام والإنجازات","Key duties and achievements")}</label>
    <textarea data-k="desc" style="min-height:90px">${esc(x.desc||"")}</textarea></div>
   <div class="rm-actions" style="margin:0 0 12px">
    <button class="btn ghost small" type="button" data-remove>${L("حذف هذه الخبرة","Remove this experience")}</button></div>
  </div>`;
}
function cvEduHTML(x){
  x=x||{};
  return `<div class="rm-row-card">
   <div class="row">
    <div class="field"><label>${L("المؤهل / الشهادة","Degree / certificate")}</label>
     <input type="text" data-k="degree" value="${esc(x.degree||"")}"></div>
    <div class="field"><label>${L("الجامعة / المعهد","School / university")}</label>
     <input type="text" data-k="school" value="${esc(x.school||"")}"></div>
   </div>
   <div class="field"><label>${L("الفترة / سنة التخرج","Period / graduation year")}</label>
    <input type="text" data-k="period" value="${esc(x.period||"")}"></div>
   <div class="rm-actions" style="margin:0 0 12px">
    <button class="btn ghost small" type="button" data-remove>${L("حذف هذا المؤهل","Remove this education")}</button></div>
  </div>`;
}
function cvRows(containerId,keys){
  return $$("#"+containerId+" .rm-row-card").map(row=>{
    const o={};keys.forEach(k=>{o[k]=row.querySelector(`[data-k="${k}"]`).value});return o;
  });
}
function cvCollect(){
  return{name:$("#cvName").value,title:$("#cvTitle").value,email:$("#cvEmail").value,
    phone:$("#cvPhone").value,location:$("#cvLocation").value,link:$("#cvLink").value,
    summary:$("#cvSummary").value,skills:$("#cvSkills").value,
    exp:cvRows("cvExp",["role","company","period","desc"]),
    edu:cvRows("cvEdu",["degree","school","period"])};
}
function cvApply(d){
  $("#cvName").value=d.name||"";$("#cvTitle").value=d.title||"";
  $("#cvEmail").value=d.email||"";$("#cvPhone").value=d.phone||"";
  $("#cvLocation").value=d.location||"";$("#cvLink").value=d.link||"";
  $("#cvSummary").value=d.summary||"";$("#cvSkills").value=d.skills||"";
  $("#cvExp").innerHTML=(d.exp&&d.exp.length?d.exp:[{}]).map(cvExpHTML).join("");
  $("#cvEdu").innerHTML=(d.edu&&d.edu.length?d.edu:[{}]).map(cvEduHTML).join("");
  renderCv();
}
function renderCv(){
  const d=cvCollect();
  const contact=[d.email,d.phone,d.location,d.link].filter(Boolean).map(esc).join(" · ");
  const exp=d.exp.filter(x=>x.role||x.company||x.desc).map(x=>`
    <div class="rm-cv-entry">
     <div class="rm-cv-role">${esc(x.role)}${x.company?` — ${esc(x.company)}`:""}</div>
     ${x.period?`<div class="rm-cv-period">${esc(x.period)}</div>`:""}
     ${x.desc?`<p>${esc(x.desc)}</p>`:""}
    </div>`).join("");
  const edu=d.edu.filter(x=>x.degree||x.school).map(x=>`
    <div class="rm-cv-entry">
     <div class="rm-cv-role">${esc(x.degree)}${x.school?` — ${esc(x.school)}`:""}</div>
     ${x.period?`<div class="rm-cv-period">${esc(x.period)}</div>`:""}
    </div>`).join("");
  const skills=d.skills.split(/[,،\n]/).map(s=>s.trim()).filter(Boolean);
  $("#cvPreview").innerHTML=`
   <div class="rm-doc-head"><div>
    <h2 class="rm-cv-name">${esc(d.name)||t("اسمك هنا","Your name")}</h2>
    ${d.title?`<div class="rm-cv-title">${esc(d.title)}</div>`:""}
    ${contact?`<div class="rm-cv-contact">${contact}</div>`:""}
   </div><div class="rm-brand">ROZSH</div></div>
   ${d.summary?`<h3>${t("الملخص المهني","Professional summary")}</h3><p>${esc(d.summary).replace(/\n/g,"<br>")}</p>`:""}
   ${exp?`<h3>${t("الخبرات","Experience")}</h3>${exp}`:""}
   ${edu?`<h3>${t("التعليم","Education")}</h3>${edu}`:""}
   ${skills.length?`<h3>${t("المهارات","Skills")}</h3>
     <div class="rm-chips">${skills.map(s=>`<span>${esc(s)}</span>`).join("")}</div>`:""}
   ${!d.summary&&!exp&&!edu&&!skills.length
     ?`<p class="rm-muted">${t("املأ الحقول وستظهر سيرتك هنا مباشرة.","Fill in the fields and your CV will appear here live.")}</p>`:""}`;
}
$("#panel-cv").addEventListener("input",renderCv);
$("#cvAddExp").addEventListener("click",()=>{
  $("#cvExp").insertAdjacentHTML("beforeend",cvExpHTML({}));renderCv();
});
$("#cvAddEdu").addEventListener("click",()=>{
  $("#cvEdu").insertAdjacentHTML("beforeend",cvEduHTML({}));renderCv();
});
["cvExp","cvEdu"].forEach(id=>{
  document.getElementById(id).addEventListener("click",e=>{
    const b=e.target.closest("[data-remove]");if(!b)return;
    b.closest(".rm-row-card").remove();renderCv();
  });
});
$("#cvPrint").addEventListener("click",()=>{renderCv();printArea("cvPreview")});
$("#cvSave").addEventListener("click",()=>storeSave("rozsh-cv-v1",cvCollect(),$("#cvMsg")));
$("#cvLoad").addEventListener("click",()=>{
  const d=storeLoad("rozsh-cv-v1",$("#cvMsg"));
  if(d){cvApply(d);showMsg($("#cvMsg"),t("تم تحميل السيرة المحفوظة ✓","Saved CV loaded ✓"),true)}
});
$("#cvClear").addEventListener("click",()=>{
  try{localStorage.removeItem("rozsh-cv-v1")}catch(e){}
  cvApply({});
  showMsg($("#cvMsg"),t("تم مسح السيرة والنسخة المحفوظة.","CV and saved copy cleared."),true);
});

/* ---------- 4) OCR (Tesseract.js, in-browser) ---------- */
let ocrThumbUrl=null;
$("#ocrFile").addEventListener("change",e=>{
  listChosen(e.target);
  const f=e.target.files[0],thumb=$("#ocrThumb");
  if(ocrThumbUrl)URL.revokeObjectURL(ocrThumbUrl);
  if(f){ocrThumbUrl=URL.createObjectURL(f);thumb.src=ocrThumbUrl;thumb.classList.add("show")}
  else thumb.classList.remove("show");
});
$("#ocrBtn").addEventListener("click",async()=>{
  const msg=$("#ocrMsg"),btn=$("#ocrBtn");
  const file=$("#ocrFile").files[0];
  if(!file){showMsg(msg,t("اختر صورة أولًا.","Choose an image first."),false);return}
  if(!window.Tesseract||typeof window.Tesseract.recognize!=="function"){
    showMsg(msg,t("تعذّر تحميل مكتبة استخراج النص (Tesseract.js). تحقق من اتصالك ثم أعد تحميل الصفحة وحاول مجددًا.",
                  "Could not load the OCR library (Tesseract.js). Check your connection, reload the page and try again."),false);
    return;
  }
  const statusText=s=>{
    if(/loading tesseract core/i.test(s))return t("جارٍ تحميل محرك الاستخراج…","Loading the OCR engine…");
    if(/initializing tesseract/i.test(s))return t("جارٍ تجهيز المحرك…","Preparing the engine…");
    if(/loading language/i.test(s))return t("جارٍ تحميل بيانات اللغة (أول مرة فقط)…","Downloading language data (first time only)…");
    if(/initializing api/i.test(s))return t("جارٍ التهيئة…","Initializing…");
    if(/recognizing/i.test(s))return t("جارٍ قراءة النص من الصورة…","Reading text from the image…");
    return t("جارٍ العمل…","Working…");
  };
  btn.disabled=true;
  setProgress("ocrProgress",2,t("جارٍ البدء…","Starting…"));
  try{
    const {data}=await window.Tesseract.recognize(file,$("#ocrLang").value,{
      logger:m=>{
        if(m&&typeof m.progress==="number")
          setProgress("ocrProgress",Math.round(m.progress*100),statusText(m.status||""));
      }
    });
    const text=(data&&data.text||"").trim();
    $("#ocrOut").value=text;
    const words=text?(text.match(/[\p{L}\p{N}]+/gu)||[]).length:0;
    const stat=(v,ar,en)=>`<div class="stat"><b>${v}</b><span>${t(ar,en)}</span></div>`;
    $("#ocrStats").innerHTML=
      stat(words,"كلمة مستخرجة","words extracted")+
      stat(text.length,"حرف","characters")+
      (data&&typeof data.confidence==="number"
        ?stat(Math.round(data.confidence)+"%","ثقة المحرك التقديرية","estimated engine confidence"):"");
    if(text)showMsg(msg,t("تم الاستخراج على جهازك ✓ راجع النص قبل استخدامه.","Extracted on your device ✓ Review the text before using it."),true);
    else showMsg(msg,t("لم يجد المحرك نصًا واضحًا في هذه الصورة. جرّب صورة أوضح أو لغة مختلفة.",
                       "The engine found no clear text in this image. Try a clearer image or a different language."),false);
  }catch(e){
    showMsg(msg,t("تعذّر الاستخراج — قد يكون الاتصال انقطع أثناء تحميل بيانات اللغة، أو الصورة غير مدعومة. حاول مجددًا.",
                  "Extraction failed — the connection may have dropped while downloading language data, or the image is unsupported. Try again."),false);
  }finally{
    setProgress("ocrProgress",null);btn.disabled=false;
  }
});
$("#ocrCopy").addEventListener("click",()=>{
  if($("#ocrOut").value.trim())copyText($("#ocrOut").value,$("#ocrMsg"));
  else showMsg($("#ocrMsg"),t("لا يوجد نص لنسخه بعد.","There is no text to copy yet."),false);
});
$("#ocrDownload").addEventListener("click",()=>{
  const v=$("#ocrOut").value;
  if(!v.trim()){showMsg($("#ocrMsg"),t("لا يوجد نص لتنزيله بعد.","There is no text to download yet."),false);return}
  downloadBlob(new Blob([v],{type:"text/plain;charset=utf-8"}),"rozsh-ocr.txt");
});

/* ---------- 5) extractive summarizer (local, word frequency) ---------- */
function sumNormalize(w){
  return w.toLowerCase()
    .replace(/[ً-ٰٟ]/g,"")          /* Arabic diacritics */
    .replace(/ـ/g,"")                        /* tatweel */
    .replace(/[إأآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه");
}
const SUM_STOP=new Set(("في من إلى على أن إن ما لا لم لن هو هي كان كانت يكون تكون هذا هذه ذلك تلك الذي التي مع عن بعد قبل عند لدى بين غير كل أي أيضا كما لقد قد ثم أو أم بل لكن حتى إذا إذ لو لولا كي لكي لأن حيث حين منذ خلال نحو ضد دون لدى لديه لديها فيه فيها منه منها عليه عليها به بها له لها وهو وهي فهو فهي وقد وما ولا فلا إنما أما أنا نحن أنت أنتم هم هن يا ذو ذات أولئك هؤلاء هناك هنا كيف متى أين لماذا ماذا هل سوف لقد تم يتم أصبح بات ظل ليس ليست").split(/\s+/).map(sumNormalize)
  .concat("the a an and or but if then else of to in on at for with by from as is are was were be been being it its this that these those i you he she we they them his her our their my your me him us not no yes do does did have has had will would can could should may might must than so such into over under after before between about through during each other more most many much own same too very just also".split(/\s+/)));
function sumWords(text){
  return (text.match(/[\p{L}\p{N}]+/gu)||[]).map(sumNormalize)
    .filter(w=>w.length>2&&!SUM_STOP.has(w));
}
function sumSentences(text){
  const out=[];
  text.split(/\n+/).forEach(line=>{
    const parts=line.replace(/\s+/g," ").trim()
      .match(/[^.!؟?…]+[.!؟?…]+["»”']?|[^.!؟?…]+$/g)||[];
    parts.forEach(p=>{const s=p.trim();if(s.length>1)out.push(s)});
  });
  return out;
}
function updateSumLabel(){
  const mode=$("#sumMode").value,v=$("#sumAmount").value;
  $("#sumAmountVal").textContent=mode==="percent"?v+"%":v+" "+t("جمل","sentences");
}
$("#sumMode").addEventListener("change",()=>{
  const r=$("#sumAmount");
  if($("#sumMode").value==="percent"){r.min=5;r.max=80;r.value=30}
  else{r.min=1;r.max=20;r.value=5}
  updateSumLabel();
});
$("#sumAmount").addEventListener("input",updateSumLabel);
$("#sumBtn").addEventListener("click",()=>{
  const msg=$("#sumMsg");
  const text=$("#sumText").value.trim();
  if(!text){showMsg(msg,t("الصق نصًا أولًا.","Paste some text first."),false);return}
  const sentences=sumSentences(text);
  if(sentences.length<2){
    showMsg(msg,t("النص قصير جدًا للتلخيص — يحتاج جملتين على الأقل.","The text is too short to summarize — it needs at least two sentences."),false);
    return;
  }
  const freq={};let maxFreq=0;
  sumWords(text).forEach(w=>{freq[w]=(freq[w]||0)+1;if(freq[w]>maxFreq)maxFreq=freq[w]});
  const scored=sentences.map((s,i)=>{
    const words=sumWords(s);
    let score=0;
    words.forEach(w=>{score+=(freq[w]||0)/maxFreq});
    score=words.length?score/Math.sqrt(words.length):0;
    score*=1+((sentences.length-i)/sentences.length)*0.15; /* earlier sentences weigh a bit more */
    if(i===0)score*=1.1;
    return{s,i,score};
  });
  let wanted=$("#sumMode").value==="percent"
    ?Math.max(1,Math.ceil(sentences.length*num($("#sumAmount").value)/100))
    :Math.max(1,Math.round(num($("#sumAmount").value)));
  const alreadyShort=wanted>=sentences.length;
  wanted=Math.min(wanted,sentences.length);
  const picked=scored.slice().sort((a,b)=>b.score-a.score).slice(0,wanted)
    .sort((a,b)=>a.i-b.i).map(x=>x.s);
  const summary=picked.join(" ");
  $("#sumOut").value=summary;
  const countWords=s=>(s.match(/[\p{L}\p{N}]+/gu)||[]).length;
  const origWords=countWords(text),sumW=countWords(summary);
  const reduction=origWords?Math.round((1-sumW/origWords)*100):0;
  const stat=(v,ar,en)=>`<div class="stat"><b>${v}</b><span>${t(ar,en)}</span></div>`;
  $("#sumStats").innerHTML=
    stat(origWords,"كلمة في الأصل","original words")+
    stat(sentences.length,"جملة في الأصل","original sentences")+
    stat(sumW,"كلمة في الملخص","summary words")+
    stat(picked.length,"جملة مختارة","sentences picked")+
    stat(reduction+"%","نسبة الاختصار","reduction");
  showMsg(msg,alreadyShort
    ?t("النص أصلًا بعدد الجمل المطلوب أو أقل، فالملخص هو النص كاملًا بترتيبه.",
       "The text already has the requested number of sentences or fewer, so the summary is the full text in order.")
    :t("تم التلخيص محليًا على جهازك ✓ الجمل مختارة بنصها الأصلي.","Summarized locally on your device ✓ Sentences keep their original wording."),true);
});
$("#sumCopy").addEventListener("click",()=>{
  if($("#sumOut").value.trim())copyText($("#sumOut").value,$("#sumMsg"));
  else showMsg($("#sumMsg"),t("لا يوجد ملخص لنسخه بعد.","There is no summary to copy yet."),false);
});
$("#sumDownload").addEventListener("click",()=>{
  const v=$("#sumOut").value;
  if(!v.trim()){showMsg($("#sumMsg"),t("لا يوجد ملخص لتنزيله بعد.","There is no summary to download yet."),false);return}
  downloadBlob(new Blob([v],{type:"text/plain;charset=utf-8"}),"rozsh-summary.txt");
});

/* ---------- 6) speech to text (Web Speech API) ---------- */
const SpeechRec=window.SpeechRecognition||window.webkitSpeechRecognition;
let spcRec=null,spcListening=false,spcBase="";
function spcUnsupported(){
  $("#spcStart").disabled=true;$("#spcStop").disabled=true;
  showMsg($("#spcMsg"),t("متصفحك الحالي لا يدعم تحويل الكلام إلى نص. جرّب متصفح كروم أو إيدج على جهازك.",
                         "Your current browser does not support speech-to-text. Try Chrome or Edge on your device."),false);
}
function spcSetListening(on){
  spcListening=on;
  $("#spcStart").disabled=on||!SpeechRec;
  $("#spcStop").disabled=!on;
  if(!on)$("#spcInterim").textContent="…";
}
$("#spcStart").addEventListener("click",()=>{
  const msg=$("#spcMsg");
  if(!SpeechRec){spcUnsupported();return}
  if(spcListening)return;
  try{
    spcRec=new SpeechRec();
    spcRec.lang=$("#spcLang").value;
    spcRec.continuous=true;
    spcRec.interimResults=true;
    spcBase=$("#spcOut").value.trim();
    spcRec.onresult=e=>{
      let interim="",finalText="";
      for(let i=e.resultIndex;i<e.results.length;i++){
        const r=e.results[i];
        if(r.isFinal)finalText+=r[0].transcript;
        else interim+=r[0].transcript;
      }
      if(finalText.trim()){
        spcBase=(spcBase?spcBase+" ":"")+finalText.trim();
        $("#spcOut").value=spcBase;
      }
      $("#spcInterim").innerHTML=interim.trim()
        ?`<span class="rm-rec-dot"></span>${esc(interim.trim())}`:"…";
    };
    spcRec.onerror=e=>{
      const err=e&&e.error;
      const texts={
        "not-allowed":t("رُفض إذن الميكروفون. اسمح للمتصفح باستخدام الميكروفون ثم حاول مجددًا.",
                        "Microphone permission was denied. Allow microphone access, then try again."),
        "service-not-allowed":t("خدمة التعرف على الكلام غير متاحة في هذا المتصفح أو السياق.",
                                "The speech recognition service is unavailable in this browser or context."),
        "no-speech":t("لم يُسمع كلام واضح. قرّب الميكروفون وتحدث بوضوح ثم حاول مجددًا.",
                      "No clear speech was heard. Move closer to the microphone and try again."),
        "audio-capture":t("تعذّر الوصول إلى ميكروفون. تأكد من توصيله وعدم استخدامه في تطبيق آخر.",
                          "No microphone could be reached. Check it is connected and not busy in another app."),
        "network":t("حدث خطأ في الشبكة أثناء معالجة الصوت في خدمة المتصفح. تحقق من اتصالك وحاول مجددًا.",
                    "A network error occurred while the browser service processed audio. Check your connection and retry."),
        "aborted":t("توقف الاستماع.","Listening stopped.")
      };
      showMsg(msg,texts[err]||t("تعذّر تحويل الكلام إلى نص في هذا المتصفح الآن.",
                                "Speech-to-text is unavailable in this browser right now."),err==="aborted");
    };
    spcRec.onend=()=>{spcSetListening(false)};
    spcRec.start();
    spcSetListening(true);
    $("#spcInterim").innerHTML=`<span class="rm-rec-dot"></span>${esc(t("أستمع الآن… تحدث","Listening now… speak"))}`;
    showMsg(msg,t("بدأ الاستماع. اضغط «إيقاف» عند الانتهاء.","Listening started. Press Stop when you finish."),true);
  }catch(e){
    spcSetListening(false);
    showMsg(msg,t("تعذّر بدء الاستماع في هذا المتصفح.","Could not start listening in this browser."),false);
  }
});
$("#spcStop").addEventListener("click",()=>{
  if(spcRec&&spcListening){try{spcRec.stop()}catch(e){}}
  spcSetListening(false);
  showMsg($("#spcMsg"),t("توقف الاستماع. راجع النص النهائي ثم انسخه أو نزّله.",
                         "Listening stopped. Review the final text, then copy or download it."),true);
});
$("#spcCopy").addEventListener("click",()=>{
  if($("#spcOut").value.trim())copyText($("#spcOut").value,$("#spcMsg"));
  else showMsg($("#spcMsg"),t("لا يوجد نص لنسخه بعد.","There is no text to copy yet."),false);
});
$("#spcDownload").addEventListener("click",()=>{
  const v=$("#spcOut").value;
  if(!v.trim()){showMsg($("#spcMsg"),t("لا يوجد نص لتنزيله بعد.","There is no text to download yet."),false);return}
  downloadBlob(new Blob([v],{type:"text/plain;charset=utf-8"}),"rozsh-speech.txt");
});
$("#spcClear").addEventListener("click",()=>{
  $("#spcOut").value="";spcBase="";$("#spcInterim").textContent="…";
});

/* ---------- 7) solid-background removal (in-browser chroma key) ---------- */
const bg={data:null,w:0,h:0,color:null,scaled:false};
function bgColorLabel(){
  if(!bg.color){
    $("#bgColorText").innerHTML=L("لم يُختر لون الخلفية بعد","No background colour chosen yet");
    $("#bgSwatch").style.background="transparent";return;
  }
  const hex="#"+[bg.color.r,bg.color.g,bg.color.b]
    .map(v=>Math.round(v).toString(16).padStart(2,"0")).join("");
  $("#bgSwatch").style.background=hex;
  $("#bgColorText").textContent=t("لون الخلفية المختار","Chosen background colour")+": "+hex.toUpperCase();
}
function bgApply(){
  if(!bg.data||!bg.color)return;
  const tol=num($("#bgTolerance").value),feather=num($("#bgFeather").value);
  const src=bg.data.data;
  const out=new ImageData(new Uint8ClampedArray(src),bg.w,bg.h);
  const d=out.data,{r:br,g:bgc,b:bb}=bg.color;
  let removed=0;
  for(let i=0;i<d.length;i+=4){
    const dr=d[i]-br,dg=d[i+1]-bgc,db=d[i+2]-bb;
    const dist=Math.sqrt(0.299*dr*dr+0.587*dg*dg+0.114*db*db)*1.6;
    let alpha;
    if(feather<=0)alpha=dist<=tol?0:255;
    else alpha=Math.round(255*Math.max(0,Math.min(1,(dist-tol)/feather)));
    if(alpha<255){
      removed++;
      if(alpha>12){ /* un-mix background colour from semi-transparent edges */
        const a=alpha/255;
        d[i]=Math.max(0,Math.min(255,(d[i]-(1-a)*br)/a));
        d[i+1]=Math.max(0,Math.min(255,(d[i+1]-(1-a)*bgc)/a));
        d[i+2]=Math.max(0,Math.min(255,(d[i+2]-(1-a)*bb)/a));
      }
      d[i+3]=alpha;
    }
  }
  const canvas=$("#bgOutCanvas");
  canvas.width=bg.w;canvas.height=bg.h;
  canvas.getContext("2d").putImageData(out,0,0);
  $("#bgDownload").disabled=false;
  const pct=Math.round(removed/(bg.w*bg.h)*100);
  const stat=(v,ar,en)=>`<div class="stat"><b>${v}</b><span>${t(ar,en)}</span></div>`;
  $("#bgStats").innerHTML=
    stat(bg.w+"×"+bg.h,"أبعاد النتيجة","Result size")+
    stat(pct+"%","نسبة ما صار شفافًا","made transparent")+
    (bg.scaled?stat("3000px","صُغّرت الصورة الكبيرة لهذا الحد كحد أقصى","large image capped at this size"):"");
}
let bgTimer=null;
function bgSchedule(){
  $("#bgTolVal").textContent=$("#bgTolerance").value;
  $("#bgFeatherVal").textContent=$("#bgFeather").value;
  clearTimeout(bgTimer);bgTimer=setTimeout(bgApply,120);
}
$("#bgTolerance").addEventListener("input",bgSchedule);
$("#bgFeather").addEventListener("input",bgSchedule);
function bgSample(cx,cy,radius){
  const d=bg.data.data;let r=0,g=0,b=0,n=0;
  for(let y=Math.max(0,cy-radius);y<=Math.min(bg.h-1,cy+radius);y++)
    for(let x=Math.max(0,bg.w?cx-radius:0);x<=Math.min(bg.w-1,cx+radius);x++){
      const i=(y*bg.w+x)*4;r+=d[i];g+=d[i+1];b+=d[i+2];n++;
    }
  return n?{r:r/n,g:g/n,b:b/n}:null;
}
$("#bgFile").addEventListener("change",async e=>{
  listChosen(e.target);
  const msg=$("#bgMsg"),file=e.target.files[0];
  if(!file)return;
  try{
    const img=await loadImgFile(file);
    const maxSide=3000;
    const scale=Math.min(1,maxSide/Math.max(img.naturalWidth,img.naturalHeight));
    bg.scaled=scale<1;
    bg.w=Math.max(1,Math.round(img.naturalWidth*scale));
    bg.h=Math.max(1,Math.round(img.naturalHeight*scale));
    const src=$("#bgSrcCanvas");src.width=bg.w;src.height=bg.h;
    const ctx=src.getContext("2d",{willReadFrequently:true});
    ctx.drawImage(img,0,0,bg.w,bg.h);
    bg.data=ctx.getImageData(0,0,bg.w,bg.h);
    bg.color=null;bgColorLabel();
    const out=$("#bgOutCanvas");out.width=bg.w;out.height=bg.h;
    out.getContext("2d").clearRect(0,0,bg.w,bg.h);
    $("#bgDownload").disabled=true;$("#bgStats").innerHTML="";
    showMsg(msg,t("حُمّلت الصورة على جهازك ✓ انقر خلفيتها لاختيار لونها، أو استخدم اكتشاف الزوايا.",
                  "Image loaded on your device ✓ Tap its background to pick the colour, or use corner detection."),true);
  }catch(err){
    bg.data=null;
    showMsg(msg,t("تعذّرت قراءة هذه الصورة. جرّب صورة JPG أو PNG.","Could not read this image. Try a JPG or PNG image."),false);
  }
});
$("#bgSrcCanvas").addEventListener("click",e=>{
  const msg=$("#bgMsg");
  if(!bg.data){showMsg(msg,t("اختر صورة أولًا.","Choose an image first."),false);return}
  const rect=e.currentTarget.getBoundingClientRect();
  const x=Math.floor((e.clientX-rect.left)/rect.width*bg.w);
  const y=Math.floor((e.clientY-rect.top)/rect.height*bg.h);
  bg.color=bgSample(x,y,2);
  bgColorLabel();bgApply();
  showMsg(msg,t("اختير لون الخلفية من نقرتك ✓ عدّل الحساسية والتنعيم حتى ترضى عن الحواف.",
                "Background colour picked from your tap ✓ Adjust sensitivity and feathering until the edges look right."),true);
});
$("#bgAuto").addEventListener("click",()=>{
  const msg=$("#bgMsg");
  if(!bg.data){showMsg(msg,t("اختر صورة أولًا.","Choose an image first."),false);return}
  const r=Math.max(2,Math.round(Math.min(bg.w,bg.h)*0.02));
  const corners=[
    bgSample(r,r,r),bgSample(bg.w-1-r,r,r),
    bgSample(r,bg.h-1-r,r),bgSample(bg.w-1-r,bg.h-1-r,r)
  ].filter(Boolean);
  const avg={r:0,g:0,b:0};
  corners.forEach(c=>{avg.r+=c.r/corners.length;avg.g+=c.g/corners.length;avg.b+=c.b/corners.length});
  let spread=0;
  corners.forEach(c=>{
    spread=Math.max(spread,Math.hypot(c.r-avg.r,c.g-avg.g,c.b-avg.b));
  });
  /* pick the corner closest to the average: robust if one corner has subject */
  bg.color=corners.slice().sort((a,b)=>
    Math.hypot(a.r-avg.r,a.g-avg.g,a.b-avg.b)-Math.hypot(b.r-avg.r,b.g-avg.g,b.b-avg.b))[0];
  bgColorLabel();bgApply();
  if(spread>55)
    showMsg(msg,t("تنبيه صادق: ألوان الزوايا مختلفة كثيرًا، فالخلفية قد لا تكون موحدة والنتيجة قد تكون ناقصة. جرّب النقر على الخلفية بنفسك أو صورة بخلفية أبسط.",
                  "Honest warning: the corner colours differ a lot, so the background may not be solid and the result may be imperfect. Try tapping the background yourself or a simpler image."),false);
  else
    showMsg(msg,t("اكتُشف لون الخلفية من الزوايا ✓ عدّل الحساسية والتنعيم حتى ترضى عن الحواف.",
                  "Background colour detected from the corners ✓ Adjust sensitivity and feathering until the edges look right."),true);
});
$("#bgDownload").addEventListener("click",async()=>{
  const blob=await canvasBlob($("#bgOutCanvas"),"image/png");
  if(blob){downloadBlob(blob,"rozsh-transparent.png");
    showMsg($("#bgMsg"),t("تم تنزيل PNG بخلفية شفافة ✓","Transparent PNG downloaded ✓"),true)}
  else showMsg($("#bgMsg"),t("تعذّر إنشاء ملف PNG من هذه الصورة.","Could not create a PNG from this image."),false);
});

/* ---------- init ---------- */
(function init(){
  const today=new Date();
  const iso=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0")+"-"+
    String(today.getDate()).padStart(2,"0");
  $("#invItems").innerHTML=invRowHTML({});
  $("#invDate").value=iso;
  renderInvoice();
  $("#cvExp").innerHTML=cvExpHTML({});
  $("#cvEdu").innerHTML=cvEduHTML({});
  renderCv();
  updateSumLabel();
  if(!SpeechRec)spcUnsupported();
  /* previews are generated with t(): re-render if language flips in-page */
  new MutationObserver(()=>{
    renderInvoice();renderCv();updateSumLabel();bgColorLabel();
    if(!SpeechRec)spcUnsupported();
  }).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();
})();

/* Open this page's tool after its panel is registered */
if(window.ROZSH_TOOL&&document.getElementById('panel-'+window.ROZSH_TOOL)&&typeof openTool==='function')openTool(window.ROZSH_TOOL);
