/* ROZSH category additions — one strong new tool per category:
   collage (images), PDF-to-images (PDF), barcode (generators),
   text diff (text), VAT calculator (business), sky-jump game (games),
   Hijri converter (daily). AI category additions live in rozsh-ai4.js.
   Everything runs in the browser; nothing uploads. */
(function(){
"use strict";
if(window.__rozshCatNewLoaded)return;
const panelsEl=document.getElementById("panels");if(!panelsEl)return;
window.__rozshCatNewLoaded=true;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const note=(ar,en)=>`<p class="rm-note">${L(ar,en)}</p>`;

const collageHTML=`
<div class="panel" id="panel-collage">
 ${note("اجمع حتى 9 صور في كولاج شبكي احترافي بمسافات ولون خلفية تختارهما، وحمّله PNG بجودة عالية. صورك تبقى على جهازك ولا تُرفع.",
        "Combine up to 9 images into a professional grid collage with spacing and background colour you choose, and download it as high-quality PNG. Your images stay on your device.")}
 ${drop("coFiles","image/*",true,"اختر حتى 9 صور للكولاج","Choose up to 9 images for the collage")}
 <div class="field"><label>${L("الأعمدة","Columns")}</label>
  <select id="coCols"><option value="0">${t("تلقائي","Auto")}</option><option value="2">2</option><option value="3">3</option><option value="4">4</option></select></div>
 <div class="field"><label>${L("المسافة بين الصور","Spacing between images")}</label>
  <input type="range" id="coGap" min="0" max="60" value="16"></div>
 <div class="field"><label>${L("لون الخلفية","Background colour")}</label>
  <input type="color" id="coBg" value="#0b0a14"></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="coBtn">${L("اصنع الكولاج","Make collage")}</button></div>
 <canvas id="coCanvas" class="nx-canvas" width="900" height="900"></canvas>
 <div class="rm-actions"><button class="btn" type="button" id="coDownload" disabled>${L("تنزيل الكولاج PNG","Download collage PNG")}</button></div>
 <div class="msg" id="coMsg"></div>
</div>`;

const pdfimgHTML=`
<div class="panel" id="panel-pdfimages">
 ${note("حوّل صفحات PDF إلى صور PNG واضحة داخل متصفحك، صفحة صفحة أو كلها دفعة واحدة. ملفك لا يُرفع لأي خادم. الملفات الكبيرة جدًا قد تبطؤ على الجوال.",
        "Turn PDF pages into clear PNG images in your browser, one by one or all at once. Your file is never uploaded. Very large files may be slow on phones.")}
 ${drop("piFile","application/pdf",false,"اختر ملف PDF لتحويل صفحاته إلى صور","Choose a PDF to turn its pages into images")}
 <div class="field"><label>${L("جودة الصورة","Image quality")}</label>
  <select id="piScale"><option value="1.5">${t("عادية","Normal")}</option><option value="2.5" selected>${t("عالية","High")}</option><option value="4">${t("فائقة","Ultra")}</option></select></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="piBtn">${L("حوّل الصفحات إلى صور","Convert pages to images")}</button></div>
 <div id="piResult" style="display:grid;gap:16px;margin-top:14px"></div>
 <div class="msg" id="piMsg"></div>
</div>`;

const barcodeHTML=`
<div class="panel" id="panel-barcode">
 ${note("أنشئ باركود احترافيًا بصيغ المتاجر العالمية CODE128 وEAN-13 وUPC وCODE39، وحمّله PNG أو SVG. يعمل داخل متصفحك دون رفع أي بيانات.",
        "Create a professional barcode in global retail formats CODE128, EAN-13, UPC and CODE39, and download it as PNG or SVG. It runs in your browser with no data uploaded.")}
 <div class="field"><label>${L("النص أو الرقم","Text or number")}</label>
  <input type="text" id="bcText" maxlength="60" dir="ltr" style="text-align:left" placeholder="123456789012"></div>
 <div class="field"><label>${L("الصيغة","Format")}</label>
  <select id="bcFormat"><option value="CODE128">CODE128</option><option value="EAN13">EAN-13</option><option value="UPC">UPC</option><option value="CODE39">CODE39</option></select></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="bcBtn">${L("أنشئ الباركود","Create barcode")}</button></div>
 <div style="text-align:center;background:#fff;border-radius:16px;padding:18px;margin-top:14px"><svg id="bcSvg" role="img" aria-label="barcode"></svg></div>
 <div class="rm-actions">
  <button class="btn" type="button" id="bcPng" disabled>${L("تنزيل PNG","Download PNG")}</button>
  <button class="btn" type="button" id="bcSvgBtn" disabled>${L("تنزيل SVG","Download SVG")}</button>
 </div>
 <div class="msg" id="bcMsg"></div>
</div>`;

const diffHTML=`
<div class="panel" id="panel-textdiff">
 ${note("قارن نصين سطرًا بسطر واكتشف الأسطر المضافة والمحذوفة والمعدّلة مظللة بالألوان، داخل متصفحك دون رفع نصيك. الأفضل حتى 500 سطر لكل نص.",
        "Compare two texts line by line and see added, removed and changed lines highlighted in colour, in your browser without uploading either text. Best up to 500 lines each.")}
 <div class="field"><label>${L("النص الأصلي","Original text")}</label>
  <textarea id="dfA" class="nx-out" rows="8" maxlength="30000" placeholder="${t("الصق النص الأصلي…","Paste the original text…")}"></textarea></div>
 <div class="field"><label>${L("النص الجديد","New text")}</label>
  <textarea id="dfB" class="nx-out" rows="8" maxlength="30000" placeholder="${t("الصق النص الجديد…","Paste the new text…")}"></textarea></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="dfBtn">${L("قارن النصين","Compare texts")}</button></div>
 <div id="dfResult" style="margin-top:14px"></div>
 <div class="msg" id="dfMsg"></div>
</div>`;

const vatHTML=`
<div class="panel" id="panel-vat">
 ${note("احسب ضريبة القيمة المضافة السعودية 15% أو أي نسبة: أضف الضريبة إلى السعر أو استخرجها من سعر شامل، مع الإجمالي مفصّلًا. حساب فوري داخل متصفحك.",
        "Calculate Saudi 15% VAT or any rate: add tax to a price or extract it from a tax-inclusive price, with a detailed total. Instant calculation in your browser.")}
 <div class="field"><label>${L("المبلغ","Amount")}</label>
  <input type="number" id="vtAmount" min="0" step="0.01" placeholder="1000"></div>
 <div class="field"><label>${L("نسبة الضريبة %","Tax rate %")}</label>
  <input type="number" id="vtRate" min="0" max="100" step="0.1" value="15"></div>
 <div class="field"><label>${L("طريقة الحساب","Calculation")}</label>
  <select id="vtMode"><option value="add">${t("أضف الضريبة إلى المبلغ","Add tax to the amount")}</option><option value="extract">${t("المبلغ شامل الضريبة — استخرجها","Amount includes tax — extract it")}</option></select></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="vtBtn">${L("احسب الضريبة","Calculate tax")}</button></div>
 <div id="vtResult" style="max-width:520px;margin:14px auto 0"></div>
 <div class="msg" id="vtMsg"></div>
</div>`;

const jumpHTML=`
<div class="panel" id="panel-skyjump">
 ${note("لعبة قفز سماوية: اقفز على المنصات واصعد أعلى ما تستطيع، واجمع النجوم وتجنّب السقوط. تحكم باللمس أو الأسهم أو إمالة المؤشر، مع مستويات سرعة وأفضل نتيجة محفوظة وصوت.",
        "Sky jump game: bounce on platforms and climb as high as you can, collect stars and don't fall. Touch, arrow or pointer control, speed levels, saved best score and sound.")}
 <canvas id="sjCanvas" class="nx-canvas" width="420" height="560" style="touch-action:none"></canvas>
 <div class="rm-actions">
  <button class="btn rm-wide" type="button" id="sjStart">${L("ابدأ اللعب","Start playing")}</button>
  <button class="btn" type="button" id="sjMute">${L("الصوت: يعمل","Sound: on")}</button>
 </div>
 <div class="msg" id="sjMsg"></div>
</div>`;

const hijriHTML=`
<div class="panel" id="panel-hijri">
 ${note("حوّل بين التاريخ الهجري والميلادي بدقة تقويم أم القرى داخل متصفحك، مع اسم اليوم والشهر. قد يختلف يوم واحد عن الإعلان الرسمي لبداية بعض الأشهر.",
        "Convert between Hijri and Gregorian dates using the Umm al-Qura calendar in your browser, with weekday and month names. It may differ by one day from official month-start announcements.")}
 <div class="field"><label>${L("التاريخ الميلادي","Gregorian date")}</label>
  <input type="date" id="hjGreg"></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="hjToHijri">${L("حوّل إلى هجري","Convert to Hijri")}</button></div>
 <div class="field"><label>${L("التاريخ الهجري (سنة / شهر / يوم)","Hijri date (year / month / day)")}</label>
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
   <input type="number" id="hjY" min="1300" max="1600" placeholder="1448">
   <input type="number" id="hjM" min="1" max="12" placeholder="1">
   <input type="number" id="hjD" min="1" max="30" placeholder="1">
  </div></div>
 <div class="rm-actions"><button class="btn rm-wide" type="button" id="hjToGreg">${L("حوّل إلى ميلادي","Convert to Gregorian")}</button></div>
 <div id="hjResult" style="max-width:520px;margin:14px auto 0"></div>
 <div class="msg" id="hjMsg"></div>
</div>`;

panelsEl.insertAdjacentHTML("beforeend",collageHTML+pdfimgHTML+barcodeHTML+diffHTML+vatHTML+jumpHTML+hijriHTML);
if(window.ROZSH_TOOL&&document.getElementById("panel-"+window.ROZSH_TOOL)&&typeof openTool==="function")openTool(window.ROZSH_TOOL);

const fail=(id,ar,en)=>showMsg(document.getElementById(id),t(ar,en),false);
function chosen(input){const ul=document.getElementById(input.id+"List");if(ul)ul.innerHTML=[...input.files].map(f=>`<li>${esc(f.name)} — ${fmtSize(f.size)}</li>`).join("")}
function loadImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>res(i);i.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("bad"))};i.src=u})}
const money=n=>n.toLocaleString(lang==="ar"?"ar-SA":"en-US",{minimumFractionDigits:2,maximumFractionDigits:2});

/* collage */
let coFiles=[];
$("#coFiles").addEventListener("change",e=>{chosen(e.target);coFiles=[...e.target.files].slice(0,9);$("#coDownload").disabled=true});
$("#coBtn").addEventListener("click",async()=>{
  if(coFiles.length<2)return fail("coMsg","اختر صورتين على الأقل.","Choose at least two images.");
  const btn=$("#coBtn");btn.disabled=true;
  try{
    const imgs=await Promise.all(coFiles.map(loadImg));
    let cols=Number($("#coCols").value)||Math.ceil(Math.sqrt(imgs.length));
    cols=Math.min(cols,imgs.length);
    const rows=Math.ceil(imgs.length/cols);
    const gap=Number($("#coGap").value);
    const cell=420;
    const cv=$("#coCanvas");
    cv.width=cols*cell+(cols+1)*gap;cv.height=rows*cell+(rows+1)*gap;
    const ctx=cv.getContext("2d");
    ctx.fillStyle=$("#coBg").value;ctx.fillRect(0,0,cv.width,cv.height);
    imgs.forEach((img,i)=>{
      const x=gap+(i%cols)*(cell+gap),y=gap+Math.floor(i/cols)*(cell+gap);
      const s=Math.max(cell/img.naturalWidth,cell/img.naturalHeight);
      const w=img.naturalWidth*s,h=img.naturalHeight*s;
      ctx.save();ctx.beginPath();ctx.rect(x,y,cell,cell);ctx.clip();
      ctx.drawImage(img,x+(cell-w)/2,y+(cell-h)/2,w,h);ctx.restore();
    });
    $("#coDownload").disabled=false;
    showMsg($("#coMsg"),t("اكتمل الكولاج ✓ حمّله PNG بجودة عالية.","Collage complete ✓ Download it as high-quality PNG."),true);
  }catch(e){fail("coMsg","تعذّرت قراءة بعض الصور. جرّب صورًا أخرى.","Could not read some images. Try other images.")}
  btn.disabled=false;
});
$("#coDownload").addEventListener("click",()=>$("#coCanvas").toBlob(b=>b&&downloadBlob(b,"rozsh-collage.png"),"image/png"));

/* PDF to images via pdf.js CDN */
let piFile=null,pdfjsPromise=null;
$("#piFile").addEventListener("change",e=>{chosen(e.target);piFile=e.target.files[0]||null});
function loadPdfJs(){
  if(!pdfjsPromise)pdfjsPromise=import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.2.67/build/pdf.min.mjs").then(m=>{
    m.GlobalWorkerOptions.workerSrc="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.2.67/build/pdf.worker.min.mjs";
    return m;
  }).catch(e=>{pdfjsPromise=null;throw e});
  return pdfjsPromise;
}
$("#piBtn").addEventListener("click",async()=>{
  if(!piFile)return fail("piMsg","اختر ملف PDF أولًا.","Choose a PDF first.");
  const btn=$("#piBtn");btn.disabled=true;
  const box=$("#piResult");box.innerHTML="";
  try{
    showMsg($("#piMsg"),t("جارٍ تحويل الصفحات…","Converting pages…"),true);
    const pdfjs=await loadPdfJs();
    const data=new Uint8Array(await piFile.arrayBuffer());
    const doc=await pdfjs.getDocument({data}).promise;
    const scale=Number($("#piScale").value);
    for(let p=1;p<=doc.numPages;p++){
      const page=await doc.getPage(p);
      const vp=page.getViewport({scale});
      const cv=document.createElement("canvas");cv.width=vp.width;cv.height=vp.height;cv.className="nx-canvas";
      await page.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;
      const wrap=document.createElement("div");
      const label=document.createElement("p");label.style.fontWeight="800";
      label.textContent=t("صفحة ","Page ")+p+" / "+doc.numPages;
      const dl=document.createElement("button");dl.className="btn";dl.type="button";
      dl.textContent=t("تنزيل الصفحة PNG","Download page PNG");
      dl.addEventListener("click",()=>cv.toBlob(b=>b&&downloadBlob(b,"rozsh-pdf-page-"+p+".png"),"image/png"));
      wrap.append(label,cv,dl);box.appendChild(wrap);
    }
    showMsg($("#piMsg"),t("اكتمل التحويل ✓ ","Conversion complete ✓ ")+doc.numPages+t(" صفحة جاهزة للتنزيل."," pages ready to download."),true);
  }catch(e){fail("piMsg","تعذّر تحويل هذا الملف. تأكد أنه PDF سليم وحاول مجددًا.","Could not convert this file. Make sure it is a valid PDF and retry.")}
  btn.disabled=false;
});

/* barcode via JsBarcode CDN */
let bcPromise=null;
function loadBarcode(){
  if(!bcPromise)bcPromise=new Promise((res,rej)=>{
    if(window.JsBarcode)return res(window.JsBarcode);
    const s=document.createElement("script");
    s.src="https://cdn.jsdelivr.net/npm/jsbarcode@3.12.1/dist/JsBarcode.all.min.js";
    s.onload=()=>res(window.JsBarcode);s.onerror=rej;document.head.appendChild(s);
  }).catch(e=>{bcPromise=null;throw e});
  return bcPromise;
}
$("#bcBtn").addEventListener("click",async()=>{
  const text=$("#bcText").value.trim();
  if(!text)return fail("bcMsg","اكتب النص أو الرقم أولًا.","Write the text or number first.");
  try{
    const JsBarcode=await loadBarcode();
    JsBarcode("#bcSvg",text,{format:$("#bcFormat").value,width:2.4,height:110,displayValue:true,fontSize:18,margin:14,background:"#ffffff",lineColor:"#111111"});
    $("#bcPng").disabled=false;$("#bcSvgBtn").disabled=false;
    showMsg($("#bcMsg"),t("اكتمل الباركود ✓ حمّله PNG أو SVG.","Barcode complete ✓ Download it as PNG or SVG."),true);
  }catch(e){fail("bcMsg","هذا النص لا يناسب الصيغة المختارة. EAN-13 يحتاج 12 أو 13 رقمًا وUPC يحتاج 11 أو 12 رقمًا.","This text does not fit the chosen format. EAN-13 needs 12–13 digits and UPC needs 11–12 digits.")}
});
$("#bcSvgBtn").addEventListener("click",()=>{
  const svg=new XMLSerializer().serializeToString($("#bcSvg"));
  downloadBlob(new Blob([svg],{type:"image/svg+xml"}),"rozsh-barcode.svg");
});
$("#bcPng").addEventListener("click",()=>{
  const svg=new XMLSerializer().serializeToString($("#bcSvg"));
  const img=new Image();
  img.onload=()=>{
    const cv=document.createElement("canvas");cv.width=img.width*3;cv.height=img.height*3;
    const ctx=cv.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,cv.width,cv.height);
    ctx.drawImage(img,0,0,cv.width,cv.height);
    cv.toBlob(b=>b&&downloadBlob(b,"rozsh-barcode.png"),"image/png");
  };
  img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
});

/* text diff (LCS lines) */
$("#dfBtn").addEventListener("click",()=>{
  const a=$("#dfA").value.split("\n").slice(0,500),b=$("#dfB").value.split("\n").slice(0,500);
  if(!$("#dfA").value.trim()||!$("#dfB").value.trim())return fail("dfMsg","الصق النصين أولًا.","Paste both texts first.");
  const n=a.length,m=b.length;
  const dp=Array.from({length:n+1},()=>new Uint16Array(m+1));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=a[i]===b[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
  let i=0,j=0,added=0,removed=0,same=0;const rows=[];
  const row=(sign,text,color)=>rows.push(`<div style="padding:6px 12px;border-radius:10px;margin:4px 0;background:${color};font-family:monospace;white-space:pre-wrap;word-break:break-word"><b>${sign}</b> ${esc(text)||" "}</div>`);
  while(i<n&&j<m){
    if(a[i]===b[j]){row("=",a[i],"var(--card2)");same++;i++;j++}
    else if(dp[i+1][j]>=dp[i][j+1]){row("−",a[i],"rgba(239,68,68,.18)");removed++;i++}
    else{row("+",b[j],"rgba(34,197,94,.18)");added++;j++}
  }
  while(i<n){row("−",a[i++],"rgba(239,68,68,.18)");removed++}
  while(j<m){row("+",b[j++],"rgba(34,197,94,.18)");added++}
  $("#dfResult").innerHTML=`<p style="font-weight:800">${t("المضافة","Added")}: ${added} · ${t("المحذوفة","Removed")}: ${removed} · ${t("المطابقة","Unchanged")}: ${same}</p>`+rows.join("");
  showMsg($("#dfMsg"),t("اكتملت المقارنة ✓ الأخضر مضاف والأحمر محذوف.","Comparison complete ✓ Green is added, red is removed."),true);
});

/* VAT */
$("#vtBtn").addEventListener("click",()=>{
  const amount=Number($("#vtAmount").value),rate=Number($("#vtRate").value);
  if(!amount||amount<0||rate<0)return fail("vtMsg","أدخل مبلغًا صحيحًا ونسبة ضريبة.","Enter a valid amount and tax rate.");
  let base,tax,total;
  if($("#vtMode").value==="add"){base=amount;tax=amount*rate/100;total=base+tax}
  else{total=amount;base=amount/(1+rate/100);tax=total-base}
  const line=(label,val,strong)=>`<div style="display:flex;justify-content:space-between;padding:12px 16px;border:1px solid var(--line);border-radius:14px;margin:8px 0;background:var(--card);${strong?"font-weight:900;font-size:1.1rem":""}"><span>${label}</span><b>${money(val)}</b></div>`;
  $("#vtResult").innerHTML=line(t("المبلغ قبل الضريبة","Amount before tax"),base)+line(t("الضريبة","Tax")+" "+rate+"%",tax)+line(t("الإجمالي شامل الضريبة","Total including tax"),total,true);
  showMsg($("#vtMsg"),t("اكتمل الحساب ✓","Calculation complete ✓"),true);
});

/* sky jump game */
(function(){
  const cv=$("#sjCanvas");if(!cv)return;
  const ctx=cv.getContext("2d"),W=cv.width,H=cv.height;
  let playing=false,muted=false,raf=null,keys={},pointerX=null;
  let player,platforms,stars,cameraY,score,best=Number(localStorage.getItem("rozsh-skyjump-best")||0),level;
  let audioCtx=null;
  function beep(freq,dur){
    if(muted)return;
    try{
      audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
      const o=audioCtx.createOscillator(),g=audioCtx.createGain();
      o.frequency.value=freq;o.type="sine";g.gain.setValueAtTime(.12,audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+(dur||.12));
      o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+(dur||.12));
    }catch(e){}
  }
  function reset(){
    player={x:W/2,y:H-90,vx:0,vy:-13,r:16};
    platforms=[];stars=[];cameraY=0;score=0;level=1;
    platforms.push({x:W/2-45,y:H-40,w:90});
    for(let i=1;i<9;i++)addPlatform(H-40-i*78);
  }
  function addPlatform(y){
    const w=Math.max(52,92-level*4);
    const p={x:Math.random()*(W-w),y,w};
    platforms.push(p);
    if(Math.random()<.35)stars.push({x:p.x+w/2,y:y-26,taken:false});
  }
  function draw(){
    const grad=ctx.createLinearGradient(0,0,0,H);
    grad.addColorStop(0,"#1e1b4b");grad.addColorStop(.6,"#4c1d95");grad.addColorStop(1,"#0b0a14");
    ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
    ctx.fillStyle="rgba(255,255,255,.7)";
    for(let i=0;i<40;i++){const sx=(i*97)%W,sy=((i*173+cameraY*.3)%H+H)%H;ctx.fillRect(sx,sy,2,2)}
    platforms.forEach(p=>{
      const y=p.y-cameraY;
      const g=ctx.createLinearGradient(p.x,y,p.x+p.w,y);
      g.addColorStop(0,"#22d3ee");g.addColorStop(1,"#8b5cf6");
      ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(p.x,y,p.w,13,7);ctx.fill();
    });
    ctx.fillStyle="#f5c451";ctx.font="20px sans-serif";ctx.textAlign="center";
    stars.forEach(s=>{if(!s.taken)ctx.fillText("★",s.x,s.y-cameraY)});
    const py=player.y-cameraY;
    const pg=ctx.createRadialGradient(player.x-5,py-5,3,player.x,py,player.r+4);
    pg.addColorStop(0,"#fbcfe8");pg.addColorStop(1,"#ec4899");
    ctx.fillStyle=pg;ctx.beginPath();ctx.arc(player.x,py,player.r,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#111";ctx.beginPath();ctx.arc(player.x-5,py-3,2.6,0,Math.PI*2);ctx.arc(player.x+5,py-3,2.6,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#111";ctx.lineWidth=2;ctx.beginPath();ctx.arc(player.x,py+3,6,.15*Math.PI,.85*Math.PI);ctx.stroke();
    ctx.fillStyle="#fff";ctx.font="bold 18px sans-serif";ctx.textAlign="start";
    ctx.fillText(t("النقاط","Score")+": "+score,14,28);
    ctx.textAlign="end";ctx.fillText(t("الأفضل","Best")+": "+best,W-14,28);
    ctx.textAlign="center";ctx.font="bold 15px sans-serif";
    ctx.fillText(t("المستوى","Level")+" "+level,W/2,28);
  }
  function step(){
    if(!playing)return;
    const speed=4.6+level*.35;
    if(keys.ArrowLeft)player.vx=-speed;
    else if(keys.ArrowRight)player.vx=speed;
    else if(pointerX!=null)player.vx=Math.max(-speed,Math.min(speed,(pointerX-player.x)*.18));
    else player.vx*=.82;
    player.x+=player.vx;
    if(player.x<-player.r)player.x=W+player.r;
    if(player.x>W+player.r)player.x=-player.r;
    player.vy+=.42;player.y+=player.vy;
    if(player.vy>0){
      for(const p of platforms){
        if(player.x>p.x-8&&player.x<p.x+p.w+8&&player.y+player.r>=p.y&&player.y+player.r<=p.y+18){
          player.vy=-(12.4+level*.25);beep(520,.09);break;
        }
      }
    }
    stars.forEach(s=>{
      if(!s.taken&&Math.abs(s.x-player.x)<26&&Math.abs(s.y-player.y)<30){s.taken=true;score+=25;beep(880,.14)}
    });
    const target=player.y-H*.42;
    if(target<cameraY){
      score+=Math.round((cameraY-target)/10);
      cameraY=target;
      level=1+Math.floor(Math.max(0,-cameraY)/1400);
    }
    platforms=platforms.filter(p=>p.y-cameraY<H+40);
    stars=stars.filter(s=>s.y-cameraY<H+40);
    let topY=Math.min(...platforms.map(p=>p.y));
    while(topY>cameraY-60){topY-=72+Math.random()*26;addPlatform(topY)}
    draw();
    if(player.y-cameraY>H+40){
      playing=false;cancelAnimationFrame(raf);
      if(score>best){best=score;localStorage.setItem("rozsh-skyjump-best",String(best))}
      draw();
      showMsg($("#sjMsg"),t("انتهت اللعبة! نقاطك ","Game over! Your score ")+score+t(" وأفضل نتيجة "," and best ")+best+".",true);
      $("#sjStart").textContent=t("العب مجددًا","Play again");
      beep(220,.3);return;
    }
    raf=requestAnimationFrame(step);
  }
  reset();draw();
  $("#sjStart").addEventListener("click",()=>{
    reset();playing=true;
    showMsg($("#sjMsg"),t("اصعد على المنصات واجمع النجوم!","Climb the platforms and collect stars!"),true);
    cancelAnimationFrame(raf);raf=requestAnimationFrame(step);
  });
  $("#sjMute").addEventListener("click",e=>{
    muted=!muted;
    e.currentTarget.textContent=muted?t("الصوت: صامت","Sound: off"):t("الصوت: يعمل","Sound: on");
  });
  cv.addEventListener("pointermove",e=>{
    const r=cv.getBoundingClientRect();
    pointerX=(e.clientX-r.left)*W/r.width;
  });
  cv.addEventListener("pointerleave",()=>pointerX=null);
  document.addEventListener("keydown",e=>{
    if(!playing)return;
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){keys[e.key]=true;e.preventDefault()}
  });
  document.addEventListener("keyup",e=>{keys[e.key]=false});
})();

/* Hijri converter (Umm al-Qura via Intl) */
const hijriFmt=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{day:"numeric",month:"numeric",year:"numeric"});
function gregToHijri(date){
  const parts={};
  hijriFmt.formatToParts(date).forEach(p=>parts[p.type]=p.value);
  return{y:Number(parts.year),m:Number(parts.month),d:Number(parts.day)};
}
$("#hjToHijri").addEventListener("click",()=>{
  const v=$("#hjGreg").value;
  if(!v)return fail("hjMsg","اختر التاريخ الميلادي أولًا.","Choose the Gregorian date first.");
  const date=new Date(v+"T12:00:00");
  const h=gregToHijri(date);
  const long=new Intl.DateTimeFormat(lang==="ar"?"ar-SA-u-ca-islamic-umalqura":"en-u-ca-islamic-umalqura",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(date);
  $("#hjResult").innerHTML=`<div style="padding:16px;border:1px solid var(--line);border-radius:16px;background:var(--card);font-weight:900;font-size:1.15rem;text-align:center">${esc(long)}<br><span style="color:var(--muted)">${h.y}/${h.m}/${h.d} ${t("هـ","AH")}</span></div>`;
  showMsg($("#hjMsg"),t("اكتمل التحويل ✓ بتقويم أم القرى.","Conversion complete ✓ Umm al-Qura calendar."),true);
});
$("#hjToGreg").addEventListener("click",()=>{
  const y=Number($("#hjY").value),m=Number($("#hjM").value),d=Number($("#hjD").value);
  if(!y||m<1||m>12||d<1||d>30)return fail("hjMsg","أدخل سنة وشهرًا ويومًا هجريًا صحيحًا.","Enter a valid Hijri year, month and day.");
  // binary search Gregorian date whose Umm al-Qura date matches
  let lo=new Date(Date.UTC(y+579,0,1)),hi=new Date(Date.UTC(y+582,0,1)),found=null;
  const key=h=>h.y*10000+h.m*100+d0(h);
  function d0(h){return h.d}
  const target=y*10000+m*100+d;
  for(let i=0;i<40;i++){
    const mid=new Date((lo.getTime()+hi.getTime())/2);
    const h=gregToHijri(mid),k=key(h);
    if(k===target){found=mid;break}
    if(k<target)lo=mid;else hi=mid;
  }
  if(!found)return fail("hjMsg","هذا التاريخ الهجري غير موجود في هذا الشهر. جرّب يومًا آخر.","This Hijri date does not exist in that month. Try another day.");
  const long=new Intl.DateTimeFormat(lang==="ar"?"ar-SA":"en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(found);
  $("#hjResult").innerHTML=`<div style="padding:16px;border:1px solid var(--line);border-radius:16px;background:var(--card);font-weight:900;font-size:1.15rem;text-align:center">${esc(long)}</div>`;
  showMsg($("#hjMsg"),t("اكتمل التحويل ✓ بتقويم أم القرى.","Conversion complete ✓ Umm al-Qura calendar."),true);
});
})();
