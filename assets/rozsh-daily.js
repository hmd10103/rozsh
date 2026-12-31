"use strict";
/* ROZSH daily tools: unit converter, age calculator, color converter,
   JSON formatter, Base64, UUID generator. Loaded after rozsh.js;
   uses its globals: lang, $, $$, t, L, showMsg, copyText, downloadBlob.
   Everything runs locally in the browser — no servers, no uploads. */
(function(){
const panels=document.getElementById("panels");
if(!panels||document.getElementById("panel-unit"))return;

/* ---------- scoped styles (only what rozsh.css lacks) ---------- */
const style=document.createElement("style");
style.id="rd-daily-style";
style.textContent=`
.rd-mono{font-family:ui-monospace,SFMono-Regular,Consolas,monospace!important;direction:ltr;text-align:left;font-size:.95rem!important}
.field input[type="date"]{width:100%;min-height:52px;border-radius:14px;border:1px solid var(--line);background:var(--bg2);color:var(--text);padding:12px 15px;font-family:inherit;font-size:1rem;color-scheme:dark}
html[data-mode="light"] .field input[type="date"]{color-scheme:light}
.field input[type="date"]:focus{outline:2px solid var(--accent);border-color:transparent}
.rd-actions{display:flex;gap:10px;flex-wrap:wrap;margin:6px 0 4px}
.rd-actions .btn{flex:1 1 150px}
.rd-big-result{display:flex;align-items:center;gap:14px;flex-wrap:wrap;background:var(--bg2);border:1px solid var(--line);border-radius:18px;padding:18px;margin:14px 0}
.rd-big-result b{font-size:clamp(1.5rem,5vw,2.3rem);line-height:1.25;overflow-wrap:anywhere;direction:ltr}
.rd-big-result .rd-eq{color:var(--muted);font-weight:800;overflow-wrap:anywhere}
.rd-swap{align-self:end;min-height:52px;width:100%}
.rd-unit-grid{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.rd-unit-chip{border:1px solid var(--line);background:var(--bg2);color:var(--text);border-radius:13px;padding:10px 14px;font-family:inherit;font-weight:700;cursor:pointer;min-height:46px;direction:ltr}
.rd-unit-chip:hover{border-color:var(--accent)}
.rd-unit-chip small{color:var(--muted);font-weight:800;margin-inline-start:6px}
.rd-color-top{display:grid;grid-template-columns:150px 1fr;gap:16px;align-items:stretch;margin-bottom:16px}
.rd-color-preview{border-radius:20px;border:1px solid var(--line);min-height:130px;display:flex;align-items:flex-end;padding:12px}
.rd-color-preview span{background:rgba(0,0,0,.45);color:#fff;border-radius:10px;padding:4px 12px;font-weight:900;direction:ltr;font-family:ui-monospace,Consolas,monospace}
.rd-color-pick{width:100%;height:64px;border:1px solid var(--line);border-radius:14px;background:var(--bg2);padding:6px;cursor:pointer}
.rd-val-row{display:flex;align-items:center;gap:10px;background:var(--bg2);border:1px solid var(--line);border-radius:14px;padding:8px 8px 8px 16px;margin-bottom:9px}
[dir="rtl"] .rd-val-row{padding:8px 16px 8px 8px}
.rd-val-row .rd-val-name{font-weight:900;color:var(--muted);min-width:52px}
.rd-val-row code{flex:1;direction:ltr;text-align:left;font-size:1.02rem;overflow-wrap:anywhere}
.rd-val-row .btn{min-height:46px;padding:8px 18px}
.rd-swatches{display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr));gap:8px;margin:8px 0 18px}
.rd-swatch{border:1px solid var(--line);border-radius:14px;min-height:64px;cursor:pointer;padding:6px;display:flex;align-items:flex-end;justify-content:center;font-family:ui-monospace,Consolas,monospace;font-size:.72rem;font-weight:800;direction:ltr}
.rd-swatch:hover{transform:translateY(-2px)}
.rd-grad{height:84px;border-radius:18px;border:1px solid var(--line);margin:8px 0 12px}
.rd-h3{margin:20px 0 4px;font-size:1.05rem;font-weight:900}
.rd-seg{display:flex;gap:6px;background:var(--bg2);border:1px solid var(--line);border-radius:16px;padding:5px;margin-bottom:16px}
.rd-seg button{flex:1;min-height:50px;border:0;border-radius:12px;background:transparent;color:var(--muted);font-family:inherit;font-weight:900;font-size:1rem;cursor:pointer}
.rd-seg button.active{background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff}
.rd-hint{color:var(--muted);font-size:.92rem;margin:8px 0 0}
@media(max-width:560px){.rd-color-top{grid-template-columns:1fr}.rd-color-preview{min-height:110px}.rd-actions .btn{flex:1 1 100%}}
`;
document.head.appendChild(style);

/* ---------- helpers ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const numLocale=()=>lang==="ar"?"ar-EG-u-nu-latn":"en-US";
function fmtNum(n){
  if(!isFinite(n))return "—";
  if(n===0)return "0";
  const a=Math.abs(n);
  if(a>=1e15||a<1e-6)return n.toExponential(6).replace(/\.?0+e/,"e");
  return parseFloat(n.toPrecision(10)).toLocaleString(numLocale(),{maximumFractionDigits:10});
}
const opt=(v,ar,en,sel)=>`<option value="${v}" data-ar="${ar}" data-en="${en}"${sel?" selected":""}>${t(ar,en)}</option>`;

/* ---------- panels markup ---------- */
panels.insertAdjacentHTML("beforeend",`
<div class="panel" id="panel-unit">
 <div class="field"><label for="rdUnitCat">${L("نوع الوحدة","Unit type")}</label>
  <select id="rdUnitCat"></select></div>
 <div class="row">
  <div class="field"><label for="rdUnitVal">${L("القيمة","Value")}</label>
   <input type="number" id="rdUnitVal" dir="ltr" step="any" value="1"></div>
  <div class="field"><label for="rdUnitFrom">${L("من","From")}</label>
   <select id="rdUnitFrom"></select></div>
 </div>
 <div class="row">
  <div class="field"><button class="btn ghost rd-swap" type="button" id="rdUnitSwap">⇄ ${L("تبديل الاتجاه","Swap direction")}</button></div>
  <div class="field"><label for="rdUnitTo">${L("إلى","To")}</label>
   <select id="rdUnitTo"></select></div>
 </div>
 <div class="rd-big-result"><span class="rd-eq" id="rdUnitEq"></span><b id="rdUnitOut">—</b>
  <button class="btn" type="button" id="rdUnitCopy">${L("نسخ النتيجة","Copy result")}</button></div>
 <p class="rd-hint">${L("النتيجة بكل الوحدات — اضغط أي قيمة لنسخها:","The value in every unit — tap any value to copy it:")}</p>
 <div class="rd-unit-grid" id="rdUnitAll"></div>
 <div class="msg" id="rdUnitMsg"></div>
</div>

<div class="panel" id="panel-age">
 <div class="row">
  <div class="field"><label for="rdAgeBirth">${L("تاريخ الميلاد","Date of birth")}</label>
   <input type="date" id="rdAgeBirth"></div>
  <div class="field"><label for="rdAgeAsOf">${L("العمر في تاريخ","Age as of")}</label>
   <input type="date" id="rdAgeAsOf"></div>
 </div>
 <button class="btn" type="button" id="rdAgeBtn">${L("احسب العمر","Calculate age")}</button>
 <div class="stats" id="rdAgeStats"></div>
 <div class="stats" id="rdAgeExtra"></div>
 <div class="msg" id="rdAgeMsg"></div>
</div>

<div class="panel" id="panel-color">
 <div class="rd-color-top">
  <div class="rd-color-preview" id="rdColorPreview"><span id="rdColorHexTag">#8B5CF6</span></div>
  <div>
   <div class="field"><label for="rdColorPick">${L("اختر لونًا","Pick a color")}</label>
    <input type="color" class="rd-color-pick" id="rdColorPick" value="#8b5cf6"></div>
   <div class="field" style="margin-bottom:0"><label for="rdColorText">${L("أو اكتب أي صيغة: HEX أو RGB أو HSL","Or type any format: HEX, RGB or HSL")}</label>
    <input type="text" id="rdColorText" dir="ltr" spellcheck="false" placeholder="#8b5cf6 · rgb(139,92,246) · hsl(258,90%,66%)"></div>
  </div>
 </div>
 <div id="rdColorVals"></div>
 <h3 class="rd-h3">${L("درجات اللون","Shades & tints")}</h3>
 <div class="rd-swatches" id="rdColorShades"></div>
 <h3 class="rd-h3">${L("ألوان متناسقة","Harmonious colors")}</h3>
 <div class="rd-swatches" id="rdColorPalette"></div>
 <h3 class="rd-h3">${L("تدرّج جاهز","Ready gradient")}</h3>
 <div class="rd-grad" id="rdColorGrad"></div>
 <div class="rd-actions"><button class="btn ghost" type="button" id="rdColorGradCopy">${L("نسخ كود CSS للتدرّج","Copy gradient CSS")}</button></div>
 <p class="rd-hint">${L("اضغط أي عيّنة لنسخ رمزها.","Tap any swatch to copy its code.")}</p>
 <div class="msg" id="rdColorMsg"></div>
</div>

<div class="panel" id="panel-json">
 <div class="field"><label for="rdJsonIn">JSON</label>
  <textarea id="rdJsonIn" class="rd-mono" spellcheck="false" data-ph-ar="الصق JSON هنا…" data-ph-en="Paste JSON here…" placeholder="${t("الصق JSON هنا…","Paste JSON here…")}"></textarea></div>
 <div class="field"><label for="rdJsonIndent">${L("مسافة الإزاحة","Indent")}</label>
  <select id="rdJsonIndent">
   ${opt("2","مسافتان","2 spaces",true)}${opt("4","٤ مسافات","4 spaces")}${opt("tab","علامة جدولة","Tab")}
  </select></div>
 <div class="rd-actions">
  <button class="btn" type="button" id="rdJsonFormat">${L("تنسيق","Format")}</button>
  <button class="btn ghost" type="button" id="rdJsonMin">${L("تصغير","Minify")}</button>
  <button class="btn ghost" type="button" id="rdJsonValidate">${L("تحقق فقط","Validate only")}</button>
 </div>
 <div class="field" style="margin-top:14px"><label for="rdJsonOut">${L("النتيجة","Result")}</label>
  <textarea id="rdJsonOut" class="rd-mono" readonly spellcheck="false"></textarea></div>
 <div class="stats" id="rdJsonStats"></div>
 <div class="rd-actions">
  <button class="btn" type="button" id="rdJsonCopy">${L("نسخ النتيجة","Copy result")}</button>
  <button class="btn ghost" type="button" id="rdJsonDownload">${L("تنزيل ملف .json","Download .json file")}</button>
  <button class="btn ghost" type="button" id="rdJsonSample">${L("مثال جاهز","Load sample")}</button>
  <button class="btn ghost" type="button" id="rdJsonClear">${L("مسح","Clear")}</button>
 </div>
 <div class="msg" id="rdJsonMsg"></div>
</div>

<div class="panel" id="panel-base64">
 <div class="rd-seg" role="group" aria-label="Base64">
  <button type="button" id="rdB64EncBtn" class="active">${L("ترميز إلى Base64","Encode to Base64")}</button>
  <button type="button" id="rdB64DecBtn">${L("فك Base64","Decode Base64")}</button>
 </div>
 <div class="field"><label for="rdB64In" id="rdB64InLabel">${L("النص أو الملف","Text or file")}</label>
  <textarea id="rdB64In" spellcheck="false"></textarea></div>
 <label class="drop" tabindex="0"><b>${L("أو اختر ملفًا صغيرًا (حتى ٥ ميجابايت)","Or choose a small file (up to 5 MB)")}</b>
  <span data-ar="يُعالج على جهازك فقط — لن يُرفع لأي مكان" data-en="Processed on your device only — never uploaded">${t("يُعالج على جهازك فقط — لن يُرفع لأي مكان","Processed on your device only — never uploaded")}</span>
  <input type="file" id="rdB64File"></label>
 <ul class="file-list" id="rdB64FileList"></ul>
 <div class="checks field">
  <label><input type="checkbox" id="rdB64UrlSafe"> ${L("صيغة آمنة للروابط (URL-safe)","URL-safe variant")}</label>
 </div>
 <div class="rd-actions">
  <button class="btn" type="button" id="rdB64Run">${L("نفّذ","Run")}</button>
  <button class="btn ghost" type="button" id="rdB64Swap">${L("تبديل: النتيجة تصبح الإدخال","Swap: result becomes input")}</button>
 </div>
 <div class="field" style="margin-top:14px"><label for="rdB64Out">${L("النتيجة","Result")}</label>
  <textarea id="rdB64Out" class="rd-mono" readonly spellcheck="false"></textarea></div>
 <div class="stats" id="rdB64Info"></div>
 <div class="rd-actions">
  <button class="btn" type="button" id="rdB64Copy">${L("نسخ النتيجة","Copy result")}</button>
  <button class="btn ghost" type="button" id="rdB64Download">${L("تنزيل النتيجة نصيًا","Download result as text")}</button>
  <button class="btn ghost" type="button" id="rdB64DownloadFile" style="display:none">${L("تنزيل الملف المفكوك","Download decoded file")}</button>
 </div>
 <div class="msg" id="rdB64Msg"></div>
</div>

<div class="panel" id="panel-uuid">
 <div class="row">
  <div class="field"><label for="rdUuidCount">${L("عدد المعرفات (١–١٠٠٠)","How many (1–1000)")}</label>
   <input type="number" id="rdUuidCount" dir="ltr" min="1" max="1000" value="5"></div>
  <div class="checks field" style="align-content:end">
   <label><input type="checkbox" id="rdUuidUpper"> ${L("أحرف كبيرة","Uppercase")}</label>
   <label><input type="checkbox" id="rdUuidHyphen" checked> ${L("شرطات","Hyphens")}</label>
  </div>
 </div>
 <div class="rd-actions"><button class="btn" type="button" id="rdUuidGen">${L("توليد UUID v4","Generate UUID v4")}</button></div>
 <div class="field" style="margin-top:14px"><label for="rdUuidOut">${L("المعرفات","Identifiers")}</label>
  <textarea id="rdUuidOut" class="rd-mono" readonly spellcheck="false" rows="7"></textarea></div>
 <div class="rd-actions">
  <button class="btn" type="button" id="rdUuidCopy">${L("نسخ الكل","Copy all")}</button>
  <button class="btn ghost" type="button" id="rdUuidDownload">${L("تنزيل ملف نصي","Download text file")}</button>
 </div>
 <p class="rd-hint">${L("تُولّد عشوائيًا على جهازك بصيغة الإصدار الرابع القياسية.","Generated randomly on your device in the standard version-4 format.")}</p>
 <div class="msg" id="rdUuidMsg"></div>
</div>`);

/* ================= unit converter ================= */
const RD_UNITS={
 length:{ar:"الطول",en:"Length",units:[
  ["mm","مليمتر","Millimeter",0.001],["cm","سنتيمتر","Centimeter",0.01],
  ["m","متر","Meter",1],["km","كيلومتر","Kilometer",1000],
  ["in","بوصة","Inch",0.0254],["ft","قدم","Foot",0.3048],
  ["yd","ياردة","Yard",0.9144],["mi","ميل","Mile",1609.344],
  ["nmi","ميل بحري","Nautical mile",1852]]},
 weight:{ar:"الوزن",en:"Weight",units:[
  ["mg","مليغرام","Milligram",0.000001],["g","غرام","Gram",0.001],
  ["kg","كيلوغرام","Kilogram",1],["t","طن","Tonne",1000],
  ["oz","أوقية","Ounce",0.028349523125],["lb","رطل","Pound",0.45359237]]},
 temperature:{ar:"الحرارة",en:"Temperature",temp:true,units:[
  ["c","درجة مئوية °C","Celsius °C",null],["f","فهرنهايت °F","Fahrenheit °F",null],
  ["k","كلفن K","Kelvin K",null]]},
 area:{ar:"المساحة",en:"Area",units:[
  ["mm2","مم²","mm²",0.000001],["cm2","سم²","cm²",0.0001],
  ["m2","م²","m²",1],["km2","كم²","km²",1e6],
  ["ha","هكتار","Hectare",10000],["acre","فدان إنجليزي (أكر)","Acre",4046.8564224],
  ["ft2","قدم²","ft²",0.09290304],["in2","بوصة²","in²",0.00064516]]},
 volume:{ar:"الحجم",en:"Volume",units:[
  ["ml","مليلتر","Milliliter",0.001],["l","لتر","Liter",1],
  ["m3","متر مكعب","Cubic meter",1000],["gal","غالون أمريكي","US gallon",3.785411784],
  ["floz","أوقية سائلة","Fluid ounce",0.0295735295625],["cup","كوب","Cup",0.2365882365]]},
 speed:{ar:"السرعة",en:"Speed",units:[
  ["ms","متر/ثانية","m/s",1],["kmh","كم/ساعة","km/h",1/3.6],
  ["mph","ميل/ساعة","mph",0.44704],["kn","عقدة","Knot",1852/3600],
  ["fts","قدم/ثانية","ft/s",0.3048]]},
 data:{ar:"البيانات",en:"Data",units:[
  ["bit","بت","Bit",0.125],["B","بايت","Byte",1],
  ["KB","كيلوبايت","Kilobyte",1e3],["MB","ميجابايت","Megabyte",1e6],
  ["GB","جيجابايت","Gigabyte",1e9],["TB","تيرابايت","Terabyte",1e12],
  ["KiB","كيبي بايت","Kibibyte",1024],["MiB","ميبي بايت","Mebibyte",1048576],
  ["GiB","جيبي بايت","Gibibyte",1073741824],["TiB","تيبي بايت","Tebibyte",1099511627776]]}
};
const unitCat=$("#rdUnitCat"),unitFrom=$("#rdUnitFrom"),unitTo=$("#rdUnitTo"),unitVal=$("#rdUnitVal");
unitCat.innerHTML=Object.keys(RD_UNITS).map(k=>opt(k,RD_UNITS[k].ar,RD_UNITS[k].en)).join("");
unitCat.value="length";
function unitDef(cat,id){return RD_UNITS[cat].units.find(u=>u[0]===id)}
const unitSymbol=(cat,id)=>cat==="temperature"?({c:"°C",f:"°F",k:"K"})[id]:id;
function convertUnit(cat,val,from,to){
  if(RD_UNITS[cat].temp){
    const c=from==="c"?val:from==="f"?(val-32)*5/9:val-273.15;
    return to==="c"?c:to==="f"?c*9/5+32:c+273.15;
  }
  return val*unitDef(cat,from)[3]/unitDef(cat,to)[3];
}
function fillUnits(keepFrom,keepTo){
  const cat=unitCat.value,units=RD_UNITS[cat].units;
  const html=units.map(u=>opt(u[0],u[1]+" ("+u[0]+")",u[2]+" ("+u[0]+")")).join("");
  unitFrom.innerHTML=html;unitTo.innerHTML=html;
  unitFrom.value=keepFrom&&unitDef(cat,keepFrom)?keepFrom:units[Math.min(2,units.length-1)][0];
  unitTo.value=keepTo&&unitDef(cat,keepTo)?keepTo:units[Math.min(3,units.length-1)][0];
  if(unitFrom.value===unitTo.value)unitTo.value=units[0][0]===unitFrom.value?units[1][0]:units[0][0];
}
let unitResultText="";
function runUnit(){
  const cat=unitCat.value,val=parseFloat(unitVal.value);
  const from=unitFrom.value,to=unitTo.value;
  if(isNaN(val)){
    $("#rdUnitOut").textContent="—";$("#rdUnitEq").textContent="";
    $("#rdUnitAll").innerHTML="";unitResultText="";return;
  }
  const out=convertUnit(cat,val,from,to);
  unitResultText=fmtNum(out)+" "+unitSymbol(cat,to);
  $("#rdUnitEq").textContent=fmtNum(val)+" "+unitSymbol(cat,from)+" =";
  $("#rdUnitOut").textContent=unitResultText;
  $("#rdUnitAll").innerHTML=RD_UNITS[cat].units.map(u=>{
    const v=fmtNum(convertUnit(cat,val,from,u[0])),sym=unitSymbol(cat,u[0]);
    return `<button type="button" class="rd-unit-chip" data-copy="${esc(v+" "+sym)}">${esc(v)}<small>${esc(sym)}</small></button>`;
  }).join("");
}
unitCat.addEventListener("change",()=>{fillUnits();runUnit()});
[unitFrom,unitTo].forEach(el=>el.addEventListener("change",runUnit));
unitVal.addEventListener("input",runUnit);
$("#rdUnitSwap").addEventListener("click",()=>{
  const a=unitFrom.value;unitFrom.value=unitTo.value;unitTo.value=a;
  const out=parseFloat(unitVal.value);
  if(!isNaN(out))unitVal.value=parseFloat(convertUnit(unitCat.value,out,unitTo.value,unitFrom.value).toPrecision(10));
  runUnit();
});
$("#rdUnitCopy").addEventListener("click",()=>{
  if(unitResultText)copyText(unitResultText,$("#rdUnitMsg"));
});
$("#rdUnitAll").addEventListener("click",e=>{
  const chip=e.target.closest("[data-copy]");
  if(chip)copyText(chip.dataset.copy,$("#rdUnitMsg"));
});
fillUnits("m","ft");runUnit();

/* ================= age calculator ================= */
const ageBirth=$("#rdAgeBirth"),ageAsOf=$("#rdAgeAsOf");
const toISODate=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
ageAsOf.value=toISODate(new Date());
ageBirth.max=toISODate(new Date());
function parseDateInput(v){
  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||"");
  if(!m)return null;
  const d=new Date(+m[1],+m[2]-1,+m[3]);
  return d.getFullYear()===+m[1]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[3]?d:null;
}
function hijriDate(d){
  try{
    const f=new Intl.DateTimeFormat(
      lang==="ar"?"ar-SA-u-ca-islamic-umalqura-nu-latn":"en-US-u-ca-islamic-umalqura",
      {day:"numeric",month:"long",year:"numeric"});
    if(!/islamic/.test(f.resolvedOptions().calendar||""))return null;
    return f.format(d);
  }catch(e){return null}
}
const statBox=(v,ar,en)=>`<div class="stat"><b>${esc(v)}</b><span>${t(ar,en)}</span></div>`;
function runAge(){
  const msg=$("#rdAgeMsg"),birth=parseDateInput(ageBirth.value);
  const asOf=parseDateInput(ageAsOf.value)||new Date();
  if(!birth){
    $("#rdAgeStats").innerHTML="";$("#rdAgeExtra").innerHTML="";
    showMsg(msg,t("اختر تاريخ ميلادك أولًا.","Choose your date of birth first."),false);return;
  }
  if(birth>asOf){
    $("#rdAgeStats").innerHTML="";$("#rdAgeExtra").innerHTML="";
    showMsg(msg,t("تاريخ الميلاد بعد تاريخ الحساب — راجعهما.","Birth date is after the as-of date — check both."),false);return;
  }
  let years=asOf.getFullYear()-birth.getFullYear();
  let months=asOf.getMonth()-birth.getMonth();
  let days=asOf.getDate()-birth.getDate();
  if(days<0){months--;days+=new Date(asOf.getFullYear(),asOf.getMonth(),0).getDate()}
  if(months<0){years--;months+=12}
  const totalDays=Math.floor((Date.UTC(asOf.getFullYear(),asOf.getMonth(),asOf.getDate())
    -Date.UTC(birth.getFullYear(),birth.getMonth(),birth.getDate()))/86400000);
  let next=new Date(asOf.getFullYear(),birth.getMonth(),birth.getDate());
  const asOfDay=new Date(asOf.getFullYear(),asOf.getMonth(),asOf.getDate());
  if(next<asOfDay)next=new Date(asOf.getFullYear()+1,birth.getMonth(),birth.getDate());
  const daysToNext=Math.round((next-asOfDay)/86400000);
  const turning=next.getFullYear()-birth.getFullYear();
  const fmtDate=d=>d.toLocaleDateString(lang==="ar"?"ar-EG-u-nu-latn":"en-US",
    {weekday:"long",day:"numeric",month:"long",year:"numeric"});
  const nf=n=>n.toLocaleString(numLocale());
  $("#rdAgeStats").innerHTML=
    statBox(nf(years),"سنة","years")+statBox(nf(months),"شهر","months")+
    statBox(nf(days),"يوم","days")+statBox(nf(totalDays),"إجمالي الأيام","total days lived")+
    statBox(nf(years*12+months),"إجمالي الشهور","total months")+
    statBox(nf(Math.floor(totalDays/7)),"إجمالي الأسابيع","total weeks");
  let extra=
    statBox(daysToNext===0?t("اليوم 🎂","Today 🎂"):nf(daysToNext),
      "يوم حتى عيد ميلادك القادم","days to next birthday")+
    statBox(fmtDate(next),"عيد ميلادك القادم — تتم "+nf(turning),
      "Next birthday — turning "+nf(turning))+
    statBox(fmtDate(birth),"يوم ميلادك","Born on");
  const hBirth=hijriDate(birth),hToday=hijriDate(asOf);
  if(hBirth)extra+=statBox(hBirth,"ميلادك بالهجري (أم القرى)","Birth date in Hijri (Umm al-Qura)");
  if(hToday)extra+=statBox(hToday,"تاريخ اليوم بالهجري (أم القرى)","Today in Hijri (Umm al-Qura)");
  $("#rdAgeExtra").innerHTML=extra;
  showMsg(msg,t("حُسب على جهازك فقط ✓","Calculated on your device only ✓"),true);
}
$("#rdAgeBtn").addEventListener("click",runAge);
[ageBirth,ageAsOf].forEach(el=>el.addEventListener("change",()=>{if(ageBirth.value)runAge()}));

/* ================= color converter ================= */
let colorState={r:139,g:92,b:246,a:1};
const clamp255=n=>Math.max(0,Math.min(255,Math.round(n)));
function rgbToHsl(r,g,b){
  r/=255;g/=255;b/=255;
  const max=Math.max(r,g,b),min=Math.min(r,g,b),l=(max+min)/2;
  if(max===min)return{h:0,s:0,l:l*100};
  const d=max-min,s=l>0.5?d/(2-max-min):d/(max+min);
  let h=max===r?(g-b)/d+(g<b?6:0):max===g?(b-r)/d+2:(r-g)/d+4;
  return{h:h*60,s:s*100,l:l*100};
}
function hslToRgb(h,s,l){
  h=((h%360)+360)%360/360;s=Math.max(0,Math.min(100,s))/100;l=Math.max(0,Math.min(100,l))/100;
  if(s===0){const v=clamp255(l*255);return{r:v,g:v,b:v}}
  const q=l<0.5?l*(1+s):l+s-l*s,p=2*l-q;
  const f=x=>{x=((x%1)+1)%1;
    return clamp255(255*(x<1/6?p+(q-p)*6*x:x<1/2?q:x<2/3?p+(q-p)*(2/3-x)*6:p))};
  return{r:f(h+1/3),g:f(h),b:f(h-1/3)};
}
const hexOf=(r,g,b)=>"#"+[r,g,b].map(v=>v.toString(16).padStart(2,"0")).join("").toUpperCase();
function parseColor(str){
  str=String(str||"").trim().toLowerCase();
  let m=str.match(/^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if(m){
    let h=m[1];
    if(h.length<=4)h=[...h].map(c=>c+c).join("");
    return{r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),
      b:parseInt(h.slice(4,6),16),a:h.length===8?parseInt(h.slice(6,8),16)/255:1};
  }
  m=str.match(/^rgba?\(([^)]+)\)$/);
  if(m){
    const p=m[1].replace(/\//g," ").split(/[\s,]+/).filter(Boolean);
    if(p.length<3)return null;
    const ch=v=>v.endsWith("%")?clamp255(parseFloat(v)*2.55):clamp255(parseFloat(v));
    const a=p[3]===undefined?1:(p[3].endsWith("%")?parseFloat(p[3])/100:parseFloat(p[3]));
    if([p[0],p[1],p[2]].some(v=>isNaN(parseFloat(v)))||isNaN(a))return null;
    return{r:ch(p[0]),g:ch(p[1]),b:ch(p[2]),a:Math.max(0,Math.min(1,a))};
  }
  m=str.match(/^hsla?\(([^)]+)\)$/);
  if(m){
    const p=m[1].replace(/\//g," ").split(/[\s,]+/).filter(Boolean);
    if(p.length<3)return null;
    const h=parseFloat(p[0]),s=parseFloat(p[1]),l=parseFloat(p[2]);
    const a=p[3]===undefined?1:(p[3].endsWith("%")?parseFloat(p[3])/100:parseFloat(p[3]));
    if([h,s,l,a].some(isNaN))return null;
    return{...hslToRgb(h,s,l),a:Math.max(0,Math.min(1,a))};
  }
  return null;
}
function colorStrings(c){
  const hsl=rgbToHsl(c.r,c.g,c.b);
  const a=Math.round(c.a*100)/100;
  return{
    hex:c.a<1?hexOf(c.r,c.g,c.b)+clamp255(c.a*255).toString(16).padStart(2,"0").toUpperCase()
             :hexOf(c.r,c.g,c.b),
    rgb:c.a<1?`rgba(${c.r}, ${c.g}, ${c.b}, ${a})`:`rgb(${c.r}, ${c.g}, ${c.b})`,
    hsl:c.a<1?`hsla(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%, ${a})`
             :`hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%)`,
    hslObj:hsl
  };
}
const mix=(c,target,f)=>({r:clamp255(c.r+(target-c.r)*f),
  g:clamp255(c.g+(target-c.g)*f),b:clamp255(c.b+(target-c.b)*f),a:1});
const textOn=c=>(0.299*c.r+0.587*c.g+0.114*c.b)>150?"#111827":"#ffffff";
const swatchHTML=c=>{
  const hex=hexOf(c.r,c.g,c.b);
  return `<button type="button" class="rd-swatch" data-copy="${hex}" title="${hex}"
    style="background:${hex};color:${textOn(c)}">${hex}</button>`;
};
let gradientCSS="";
function renderColor(){
  const c=colorState,s=colorStrings(c);
  $("#rdColorPreview").style.background=s.rgb;
  $("#rdColorHexTag").textContent=s.hex;
  $("#rdColorPick").value=hexOf(c.r,c.g,c.b).toLowerCase();
  const row=(name,val)=>`<div class="rd-val-row"><span class="rd-val-name">${name}</span>
    <code>${esc(val)}</code>
    <button class="btn ghost" type="button" data-copy="${esc(val)}">${t("نسخ","Copy")}</button></div>`;
  $("#rdColorVals").innerHTML=row("HEX",s.hex)+row("RGB",s.rgb)+row("HSL",s.hsl);
  const shades=[];
  for(let i=4;i>=1;i--)shades.push(mix(c,255,i*0.18));
  shades.push({...c,a:1});
  for(let i=1;i<=4;i++)shades.push(mix(c,0,i*0.18));
  $("#rdColorShades").innerHTML=shades.map(swatchHTML).join("");
  const h=s.hslObj;
  const at=dh=>({...hslToRgb(h.h+dh,h.s,h.l),a:1});
  $("#rdColorPalette").innerHTML=[at(180),at(30),at(-30),at(120),at(-120),at(150),at(-150)]
    .map(swatchHTML).join("");
  const comp=hexOf(...Object.values(at(180)).slice(0,3));
  gradientCSS=`background: linear-gradient(135deg, ${s.hex}, ${comp});`;
  $("#rdColorGrad").style.background=`linear-gradient(135deg, ${s.hex}, ${comp})`;
}
$("#rdColorPick").addEventListener("input",e=>{
  const c=parseColor(e.target.value);
  if(c){colorState=c;$("#rdColorText").value=hexOf(c.r,c.g,c.b);renderColor()}
});
$("#rdColorText").addEventListener("input",e=>{
  const v=e.target.value.trim();
  if(!v)return;
  const c=parseColor(v);
  if(c){colorState=c;renderColor();
    showMsg($("#rdColorMsg"),t("تم التعرف على اللون ✓","Color recognized ✓"),true)}
  else showMsg($("#rdColorMsg"),
    t("صيغة غير مفهومة — جرّب #8b5cf6 أو rgb(139,92,246) أو hsl(258,90%,66%).",
      "Unrecognized format — try #8b5cf6, rgb(139,92,246) or hsl(258,90%,66%)."),false);
});
$("#panel-color").addEventListener("click",e=>{
  const el=e.target.closest("[data-copy]");
  if(el)copyText(el.dataset.copy,$("#rdColorMsg"));
});
$("#rdColorGradCopy").addEventListener("click",()=>copyText(gradientCSS,$("#rdColorMsg")));
renderColor();

/* ================= JSON formatter ================= */
const jsonIn=$("#rdJsonIn"),jsonOut=$("#rdJsonOut");
function jsonSample(){
  return JSON.stringify({app:"ROZSH",tool:t("منسق JSON","JSON formatter"),
    free:true,tools:["unit","age","color","json","base64","uuid"],
    privacy:{uploads:0,servers:0}});
}
/* Locate the first syntax error ourselves: modern browsers no longer
   include a position in JSON.parse error messages. */
function findJsonError(text){
  let i=0;const n=text.length;
  const fail=pos=>{throw{pos:pos===undefined?i:pos}};
  const ws=()=>{while(i<n&&" \t\n\r".includes(text[i]))i++};
  function parseString(){
    i++; /* opening quote */
    while(i<n){
      const c=text[i];
      if(c==='"'){i++;return}
      if(c==="\\"){
        const e=text[i+1];
        if(e==="u"){if(!/^[0-9a-fA-F]{4}$/.test(text.slice(i+2,i+6)))fail(i);i+=6}
        else if('"\\/bfnrt'.includes(e||""))i+=2;
        else fail(i);
      }
      else if(c<" ")fail(i);
      else i++;
    }
    fail(n);
  }
  function parseNumber(){
    const m=/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(i));
    if(!m)fail(i);
    i+=m[0].length;
    if(i<n&&/[0-9.eE+-]/.test(text[i]))fail(i);
  }
  function parseValue(){
    ws();if(i>=n)fail(n);
    const c=text[i];
    if(c==="{"){
      i++;ws();
      if(text[i]==="}"){i++;return}
      for(;;){
        ws();if(text[i]!=='"')fail(i);
        parseString();ws();
        if(text[i]!==":")fail(i);
        i++;parseValue();ws();
        if(text[i]===","){i++;continue}
        if(text[i]==="}"){i++;return}
        fail(i);
      }
    }
    if(c==="["){
      i++;ws();
      if(text[i]==="]"){i++;return}
      for(;;){
        parseValue();ws();
        if(text[i]===","){i++;continue}
        if(text[i]==="]"){i++;return}
        fail(i);
      }
    }
    if(c==='"'){parseString();return}
    if(c==="-"||(c>="0"&&c<="9")){parseNumber();return}
    for(const lit of["true","false","null"]){
      if(text.startsWith(lit,i)){i+=lit.length;return}
    }
    fail(i);
  }
  try{
    parseValue();ws();
    return i<n?i:-1;
  }catch(e){return typeof e.pos==="number"?e.pos:-1}
}
function jsonErrorInfo(err,text){
  const m=/position\s+(\d+)/i.exec(err.message||"");
  const found=m?+m[1]:findJsonError(text);
  if(found<0)return{detail:""};
  const pos=Math.min(found,text.length);
  const before=text.slice(0,pos);
  const line=before.split("\n").length;
  const col=pos-before.lastIndexOf("\n");
  const lineText=(text.split("\n")[line-1]||"").slice(0,80);
  return{detail:t(` — عند السطر ${line}، العمود ${col}: «${lineText}»`,
                  ` — at line ${line}, column ${col}: "${lineText}"`)};
}
function jsonStats(parsed,text){
  let keys=0,depth=0;
  (function walk(v,d){
    depth=Math.max(depth,d);
    if(v&&typeof v==="object"){
      if(!Array.isArray(v))keys+=Object.keys(v).length;
      Object.values(v).forEach(x=>walk(x,d+1));
    }
  })(parsed,1);
  const bytes=new Blob([text]).size;
  const type=Array.isArray(parsed)?t("مصفوفة","Array")
    :parsed===null?"null":typeof parsed==="object"?t("كائن","Object"):typeof parsed;
  $("#rdJsonStats").innerHTML=
    statBox(type,"النوع","Type")+
    statBox(keys.toLocaleString(numLocale()),"مفتاح","keys")+
    statBox(depth.toLocaleString(numLocale()),"مستوى عمق","levels deep")+
    statBox(text.split("\n").length.toLocaleString(numLocale()),"سطر","lines")+
    statBox(bytes<1024?bytes+" B":(bytes/1024).toFixed(1)+" KB","الحجم","size");
}
function runJson(mode){
  const msg=$("#rdJsonMsg"),text=jsonIn.value;
  if(!text.trim()){
    showMsg(msg,t("الصق JSON أولًا.","Paste some JSON first."),false);return;
  }
  let parsed;
  try{parsed=JSON.parse(text)}
  catch(e){
    showMsg(msg,t("JSON غير صالح","Invalid JSON")+jsonErrorInfo(e,text).detail,false);
    return;
  }
  if(mode==="validate"){
    jsonStats(parsed,text);
    showMsg(msg,t("JSON صالح ✓","Valid JSON ✓"),true);return;
  }
  const indent=$("#rdJsonIndent").value;
  jsonOut.value=mode==="min"
    ?JSON.stringify(parsed)
    :JSON.stringify(parsed,null,indent==="tab"?"\t":+indent);
  jsonStats(parsed,jsonOut.value);
  showMsg(msg,mode==="min"
    ?t("تم التصغير على جهازك ✓","Minified on your device ✓")
    :t("تم التنسيق على جهازك ✓","Formatted on your device ✓"),true);
}
$("#rdJsonFormat").addEventListener("click",()=>runJson("format"));
$("#rdJsonMin").addEventListener("click",()=>runJson("min"));
$("#rdJsonValidate").addEventListener("click",()=>runJson("validate"));
$("#rdJsonCopy").addEventListener("click",()=>{
  if(jsonOut.value)copyText(jsonOut.value,$("#rdJsonMsg"));
  else showMsg($("#rdJsonMsg"),t("لا نتيجة بعد — نسّق أو صغّر أولًا.","No result yet — format or minify first."),false);
});
$("#rdJsonDownload").addEventListener("click",()=>{
  if(!jsonOut.value){
    showMsg($("#rdJsonMsg"),t("لا نتيجة بعد — نسّق أو صغّر أولًا.","No result yet — format or minify first."),false);return;
  }
  downloadBlob(new Blob([jsonOut.value],{type:"application/json"}),"rozsh.json");
  showMsg($("#rdJsonMsg"),t("تم التنزيل ✓","Downloaded ✓"),true);
});
$("#rdJsonSample").addEventListener("click",()=>{jsonIn.value=jsonSample();runJson("format")});
$("#rdJsonClear").addEventListener("click",()=>{
  jsonIn.value="";jsonOut.value="";$("#rdJsonStats").innerHTML="";
});
jsonIn.value=jsonSample();runJson("format");

/* ================= Base64 ================= */
let b64Mode="encode",b64DecodedBytes=null,b64FileName="";
const b64In=$("#rdB64In"),b64Out=$("#rdB64Out"),B64_MAX=5*1024*1024;
function bytesToB64(bytes){
  let bin="";
  for(let i=0;i<bytes.length;i+=0x8000)
    bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));
  return btoa(bin);
}
function b64ToBytes(str){
  const clean=str.replace(/\s/g,"").replace(/-/g,"+").replace(/_/g,"/");
  if(!/^[A-Za-z0-9+/]*={0,2}$/.test(clean)||clean.length%4===1)
    throw new Error("invalid base64");
  const padded=clean+"=".repeat((4-clean.length%4)%4);
  const bin=atob(padded),bytes=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  return bytes;
}
const toUrlSafe=s=>s.replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
function b64Info(ar,en){$("#rdB64Info").innerHTML=statBox(t(ar,en),"الحالة","Status")}
function setB64Mode(mode){
  b64Mode=mode;
  $("#rdB64EncBtn").classList.toggle("active",mode==="encode");
  $("#rdB64DecBtn").classList.toggle("active",mode==="decode");
  b64In.classList.toggle("rd-mono",mode==="decode");
  $("#rdB64InLabel").textContent=mode==="encode"
    ?t("النص أو الملف","Text or file"):t("نص Base64","Base64 text");
  $("#rdB64DownloadFile").style.display="none";
  b64DecodedBytes=null;
}
$("#rdB64EncBtn").addEventListener("click",()=>setB64Mode("encode"));
$("#rdB64DecBtn").addEventListener("click",()=>setB64Mode("decode"));
function encodeBytes(bytes,label){
  let out=bytesToB64(bytes);
  if($("#rdB64UrlSafe").checked)out=toUrlSafe(out);
  b64Out.value=out;b64DecodedBytes=null;
  $("#rdB64DownloadFile").style.display="none";
  b64Info(label+" — "+bytes.length.toLocaleString(numLocale())+" B → "+
          out.length.toLocaleString(numLocale())+" B",
          label+" — "+bytes.length.toLocaleString(numLocale())+" B → "+
          out.length.toLocaleString(numLocale())+" B");
  showMsg($("#rdB64Msg"),t("تم الترميز على جهازك ✓","Encoded on your device ✓"),true);
}
function runB64(){
  const msg=$("#rdB64Msg");
  if(b64Mode==="encode"){
    if(!b64In.value){
      showMsg(msg,t("اكتب نصًا أو اختر ملفًا أولًا.","Type text or choose a file first."),false);return;
    }
    encodeBytes(new TextEncoder().encode(b64In.value),t("نص UTF-8","UTF-8 text"));
    return;
  }
  if(!b64In.value.trim()){
    showMsg(msg,t("الصق نص Base64 أولًا.","Paste Base64 text first."),false);return;
  }
  let bytes;
  try{bytes=b64ToBytes(b64In.value)}
  catch(e){
    showMsg(msg,t("هذا ليس Base64 صالحًا — تحقق من النص المنسوخ.",
      "This is not valid Base64 — check the pasted text."),false);return;
  }
  b64DecodedBytes=bytes;
  $("#rdB64DownloadFile").style.display="";
  try{
    b64Out.value=new TextDecoder("utf-8",{fatal:true}).decode(bytes);
    b64Info("UTF-8 — "+bytes.length.toLocaleString(numLocale())+" B",
            "UTF-8 — "+bytes.length.toLocaleString(numLocale())+" B");
    showMsg(msg,t("تم الفك على جهازك ✓","Decoded on your device ✓"),true);
  }catch(e){
    b64Out.value="";
    b64Info(t("بيانات ثنائية — نزّلها كملف","Binary data — download as file"),
            "Binary data — download as file");
    showMsg(msg,t("النتيجة ليست نصًا — استخدم زر تنزيل الملف المفكوك.",
      "The result is not text — use the decoded-file download button."),true);
  }
}
$("#rdB64Run").addEventListener("click",runB64);
$("#rdB64File").addEventListener("change",async e=>{
  const file=e.target.files[0],msg=$("#rdB64Msg");
  $("#rdB64FileList").innerHTML=file
    ?`<li>${esc(file.name)} — ${(file.size/1024).toFixed(1)} KB</li>`:"";
  if(!file)return;
  if(file.size>B64_MAX){
    showMsg(msg,t("الملف أكبر من ٥ ميجابايت — هذه الأداة للملفات الصغيرة.",
      "File is larger than 5 MB — this tool is for small files."),false);return;
  }
  b64FileName=file.name;
  try{
    const bytes=new Uint8Array(await file.arrayBuffer());
    if(b64Mode==="encode")encodeBytes(bytes,file.name);
    else{
      b64In.value=new TextDecoder().decode(bytes);
      showMsg(msg,t("حُمّل محتوى الملف — اضغط نفّذ للفك.","File content loaded — press Run to decode."),true);
    }
  }catch(err){
    showMsg(msg,t("تعذّرت قراءة الملف.","Could not read the file."),false);
  }
});
$("#rdB64Swap").addEventListener("click",()=>{
  if(!b64Out.value)return;
  b64In.value=b64Out.value;b64Out.value="";
  setB64Mode(b64Mode==="encode"?"decode":"encode");
});
$("#rdB64Copy").addEventListener("click",()=>{
  if(b64Out.value)copyText(b64Out.value,$("#rdB64Msg"));
  else showMsg($("#rdB64Msg"),t("لا نتيجة بعد.","No result yet."),false);
});
$("#rdB64Download").addEventListener("click",()=>{
  if(!b64Out.value){
    showMsg($("#rdB64Msg"),t("لا نتيجة بعد.","No result yet."),false);return;
  }
  downloadBlob(new Blob([b64Out.value],{type:"text/plain;charset=utf-8"}),
    b64Mode==="encode"?"rozsh-base64.txt":"rozsh-decoded.txt");
});
$("#rdB64DownloadFile").addEventListener("click",()=>{
  if(!b64DecodedBytes)return;
  downloadBlob(new Blob([b64DecodedBytes],{type:"application/octet-stream"}),
    b64FileName?b64FileName.replace(/\.(txt|b64)$/i,"")+".bin":"rozsh-decoded.bin");
});
b64In.value=t("مرحبًا بالعالم! هذه أداة روزش.","Hello, world! This is a ROZSH tool.");
setB64Mode("encode");runB64();

/* ================= UUID v4 ================= */
function uuidV4(){
  if(crypto.randomUUID)return crypto.randomUUID();
  const b=new Uint8Array(16);crypto.getRandomValues(b);
  b[6]=(b[6]&0x0f)|0x40;b[8]=(b[8]&0x3f)|0x80;
  const h=[...b].map(x=>x.toString(16).padStart(2,"0")).join("");
  return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20);
}
function runUuid(){
  let count=parseInt($("#rdUuidCount").value,10);
  if(isNaN(count))count=1;
  count=Math.max(1,Math.min(1000,count));
  $("#rdUuidCount").value=count;
  const upper=$("#rdUuidUpper").checked,hyphens=$("#rdUuidHyphen").checked;
  const list=[];
  for(let i=0;i<count;i++){
    let u=uuidV4();
    if(!hyphens)u=u.replace(/-/g,"");
    if(upper)u=u.toUpperCase();
    list.push(u);
  }
  $("#rdUuidOut").value=list.join("\n");
  showMsg($("#rdUuidMsg"),
    t("وُلّد "+count.toLocaleString(numLocale())+" معرفًا على جهازك ✓",
      "Generated "+count.toLocaleString(numLocale())+" identifiers on your device ✓"),true);
}
$("#rdUuidGen").addEventListener("click",runUuid);
["rdUuidUpper","rdUuidHyphen"].forEach(id=>
  $("#"+id).addEventListener("change",()=>{if($("#rdUuidOut").value)runUuid()}));
$("#rdUuidCopy").addEventListener("click",()=>{
  if($("#rdUuidOut").value)copyText($("#rdUuidOut").value,$("#rdUuidMsg"));
});
$("#rdUuidDownload").addEventListener("click",()=>{
  if(!$("#rdUuidOut").value)return;
  downloadBlob(new Blob([$("#rdUuidOut").value+"\n"],{type:"text/plain"}),"rozsh-uuids.txt");
  showMsg($("#rdUuidMsg"),t("تم التنزيل ✓","Downloaded ✓"),true);
});
runUuid();

/* ---------- refresh dynamic text if language toggles in place ---------- */
new MutationObserver(()=>{
  fillUnits(unitFrom.value,unitTo.value);runUnit();renderColor();
  if(ageBirth.value)runAge();
}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();

/* Open this page's tool after its panel is registered */
if(window.ROZSH_TOOL&&document.getElementById('panel-'+window.ROZSH_TOOL)&&typeof openTool==='function')openTool(window.ROZSH_TOOL);
