
"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let lang=window.ROZSH_LANG||localStorage.getItem("rozsh-lang")||"ar";
const ROZSH_SLUGS={compress:"image-compress",convert:"image-convert",resize:"image-resize",crop:"image-crop",pdfmerge:"pdf-merge",pdfsplit:"pdf-split",imgpdf:"images-to-pdf",qr:"qr-generator",password:"password-generator",whatsapp:"whatsapp-link",signature:"e-signature",wordcount:"word-counter",invoice:"invoice-generator",cv:"cv-builder",memory:"memory-game",game2048:"2048-game",snake:"snake-game",tictactoe:"tic-tac-toe",sudoku:"sudoku",reaction:"reaction-test",ocr:"ocr",summarize:"text-summarizer",speech:"speech-to-text",bgremove:"background-remover",unit:"unit-converter",age:"age-calculator",color:"color-converter",json:"json-formatter",base64:"base64-converter",uuid:"uuid-generator",pdfcompress:"pdf-compress",aibg:"ai-background-remover",enhance:"image-enhancer",product:"product-description",aitranslate:"ai-translate",detect:"object-detection",whisper:"audio-transcribe",breakout:"breakout-game",space:"space-battle",gems:"gem-match",depth:"depth-map",segment:"image-segmentation",classify:"image-classify",similarity:"text-similarity",sentiment:"sentiment-analysis",textqa:"text-qa",racing:"racing-game",platform:"platform-game",tower:"tower-defense",fruit:"fruit-slice",bubble:"bubble-shooter",tank:"tank-battle",caption:"image-caption",findobj:"find-in-image",clipclass:"clip-classify",imgsim:"image-similarity",handwrite:"handwriting-ocr",soundclass:"sound-recognition",aisummarize:"ai-summarize-english",textclassify:"text-classify",emotion:"emotion-analysis",ner:"entity-extraction",semsearch:"semantic-search",pose:"pose-detection",collage:"photo-collage",pdfimages:"pdf-to-images",barcode:"barcode-generator",textdiff:"text-diff",vat:"vat-calculator",skyjump:"sky-jump-game",hijri:"hijri-converter"};
const t=(ar,en)=>lang==="ar"?ar:en;
const ICONS={
 compress:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5"/></svg>',
 convert:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h13l-3-3M20 17H7l3 3"/></svg>',
 resize:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="13" height="13" rx="2"/><path d="M16 8h5v13H8v-5"/></svg>',
 crop:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14"/></svg>',
 pdf:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 15h6M9 11h2"/></svg>',
 merge:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="13" height="13" rx="2"/><path d="M16 8h5v13H8"/></svg>',
 split:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.5L20 19M8.5 16.5L20 5"/></svg>',
 imgpdf:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
 qr:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM21 14v.01M14 21v.01M18 18h3v3h-3z"/></svg>',
 key:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4.5"/><path d="M11.5 11.5L20 3M16 7l3 3M13 10l2 2"/></svg>',
 wa:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 0-16.6 4.6L3 21l4.5-1.3A9 9 0 0 0 21 12z"/><path d="M9 9.5c.5 2.5 3 5 5.5 5.5l1-1.5 2.5 1c-.3 1.5-1.5 2-3 1.8C10 15.5 8.5 14 7.7 9c-.2-1.5.3-2.7 1.8-3l1 2.5z" fill="#fff" stroke="none"/></svg>',
 sig:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17c3-7 5-10 6-10s-1 7 1 7 3-5 5-5 1 4 3 4h3"/><path d="M3 21h18"/></svg>',
 text:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M5 6V4h14v2M12 4v16M9 20h6"/></svg>',
 invoice:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M9 7h6M9 11h6M9 15h4"/></svg>',
 cv:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/></svg>',
 game:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v4M5 13h4"/><circle cx="16" cy="11" r=".5" fill="#fff"/><circle cx="18.5" cy="14" r=".5" fill="#fff"/></svg>',
 unit:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h13l-3-3M20 17H7l3 3"/></svg>',
 age:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
 color:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1" fill="#fff"/><circle cx="15.5" cy="9" r="1" fill="#fff"/><circle cx="10" cy="16" r="1" fill="#fff"/></svg>',
 code:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/></svg>',
 ai:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/></svg>'
};
const TOOLS=[
 {id:"compress",cat:"image",icon:"compress",c1:"#8b5cf6",c2:"#ec4899",ar:"ضغط صورة",en:"Compress image",dar:"قلّل حجم صورتك مع الحفاظ على جودة ممتازة.",den:"Shrink your image while keeping great quality.",kw:"ضغط تصغير حجم compress shrink"},
 {id:"convert",cat:"image",icon:"convert",c1:"#06b6d4",c2:"#3b82f6",ar:"تحويل صيغة صورة",en:"Convert image format",dar:"حوّل بين PNG وJPG وWebP فورًا.",den:"Convert between PNG, JPG and WebP instantly.",kw:"تحويل صيغة convert png jpg webp"},
 {id:"resize",cat:"image",icon:"resize",c1:"#f97316",c2:"#f5c451",ar:"تغيير أبعاد صورة",en:"Resize image",dar:"غيّر العرض والطول بالبكسل كما تريد.",den:"Change width and height in pixels.",kw:"ابعاد مقاس resize dimensions"},
 {id:"crop",cat:"image",icon:"crop",c1:"#ec4899",c2:"#f43f5e",ar:"قص صورة",en:"Crop image",dar:"قص مركزي بنسب جاهزة للمنصات.",den:"Center crop with ready-made ratios.",kw:"قص crop"},
 {id:"pdfmerge",cat:"pdf",icon:"merge",c1:"#ef4444",c2:"#f97316",ar:"دمج PDF",en:"Merge PDF",dar:"اجمع عدة ملفات PDF في ملف واحد.",den:"Combine several PDFs into one file.",kw:"دمج pdf merge combine"},
 {id:"pdfsplit",cat:"pdf",icon:"split",c1:"#f43f5e",c2:"#8b5cf6",ar:"تقسيم PDF",en:"Split PDF",dar:"استخرج صفحات محددة في ملف جديد.",den:"Extract chosen pages into a new file.",kw:"تقسيم استخراج صفحات pdf split extract"},
 {id:"imgpdf",cat:"pdf",icon:"imgpdf",c1:"#0ea5a4",c2:"#22d3ee",ar:"صور إلى PDF",en:"Images to PDF",dar:"حوّل صورك إلى ملف PDF مرتب.",den:"Turn your images into a tidy PDF.",kw:"صور pdf images convert"},
 {id:"pdfcompress",cat:"pdf",icon:"pdf",c1:"#dc2626",c2:"#7c3aed",ar:"ضغط PDF",en:"Compress PDF",dar:"قلّل حجم PDF بجودة تختارها، دون نتيجة أكبر من الأصل.",den:"Shrink PDFs at a quality you choose, never larger than the original.",kw:"ضغط pdf compress"},
 {id:"qr",cat:"gen",icon:"qr",c1:"#111827",c2:"#374151",ar:"مولد QR",en:"QR generator",dar:"أنشئ رمز QR لأي رابط أو نص وحمّله PNG.",den:"Create a QR code for any link or text, download as PNG.",kw:"qr رمز باركود"},
 {id:"password",cat:"gen",icon:"key",c1:"#7c3aed",c2:"#06b6d4",ar:"مولد كلمة سر",en:"Password generator",dar:"كلمات سر قوية عشوائية من جهازك.",den:"Strong random passwords generated on your device.",kw:"كلمة سر باسورد password"},
 {id:"whatsapp",cat:"gen",icon:"wa",c1:"#16a34a",c2:"#22c55e",ar:"رابط واتساب",en:"WhatsApp link",dar:"رابط محادثة مباشر برقم ورسالة جاهزة.",den:"Direct chat link with number and ready message.",kw:"واتساب whatsapp رابط"},
 {id:"signature",cat:"gen",icon:"sig",c1:"#b45309",c2:"#f5c451",ar:"توقيع إلكتروني",en:"E-signature",dar:"ارسم توقيعك وحمّله صورة PNG.",den:"Draw your signature and download it as PNG.",kw:"توقيع signature"},
 {id:"wordcount",cat:"text",icon:"text",c1:"#2563eb",c2:"#7c3aed",ar:"عدّاد كلمات وحروف",en:"Word & character counter",dar:"عدّ الكلمات والحروف والجمل ووقت القراءة.",den:"Count words, characters, sentences and reading time.",kw:"عداد كلمات حروف word count"},
 {id:"invoice",cat:"business",icon:"invoice",c1:"#0ea5a4",c2:"#2563eb",ar:"مولد فواتير",en:"Invoice generator",dar:"فواتير احترافية ببنود وضريبة وخصم وطباعة PDF.",den:"Professional invoices with items, tax, discount and PDF print.",kw:"فاتورة فواتير invoice bill"},
 {id:"cv",cat:"business",icon:"cv",c1:"#7c3aed",c2:"#ec4899",ar:"منشئ سيرة ذاتية",en:"CV builder",dar:"سيرة ذاتية احترافية بخبرات ومهارات وطباعة PDF.",den:"Professional CV with experience, skills and PDF print.",kw:"سيرة ذاتية cv resume"},
 {id:"memory",cat:"games",icon:"game",c1:"#ec4899",c2:"#f97316",ar:"لعبة الذاكرة",en:"Memory game",dar:"طابِق البطاقات واختبر ذاكرتك وسرعتك.",den:"Match the cards and test your memory and speed.",kw:"لعبة ذاكرة memory game"},
 {id:"game2048",cat:"games",icon:"game",c1:"#f59e0b",c2:"#ef4444",ar:"لعبة 2048",en:"2048 game",dar:"ادمج الأرقام واصنع بلاطة 2048.",den:"Merge numbers and build the 2048 tile.",kw:"2048 لعبة ارقام"},
 {id:"snake",cat:"games",icon:"game",c1:"#16a34a",c2:"#84cc16",ar:"لعبة الثعبان",en:"Snake game",dar:"كُل واكبر ولا تصطدم بنفسك أو الجدار.",den:"Eat, grow, and don't hit yourself or the wall.",kw:"ثعبان snake لعبة"},
 {id:"tictactoe",cat:"games",icon:"game",c1:"#2563eb",c2:"#06b6d4",ar:"إكس أو",en:"Tic-tac-toe",dar:"العب ضد الكمبيوتر وحاول الفوز عليه.",den:"Play against the computer and try to beat it.",kw:"اكس او tic tac toe xo"},
 {id:"sudoku",cat:"games",icon:"game",c1:"#7c3aed",c2:"#2563eb",ar:"سودوكو",en:"Sudoku",dar:"ألغاز سودوكو بمستويات وفحص وتلميح وحل.",den:"Sudoku puzzles with levels, check, hint and solve.",kw:"سودوكو sudoku"},
 {id:"reaction",cat:"games",icon:"game",c1:"#ef4444",c2:"#ec4899",ar:"سرعة رد الفعل",en:"Reaction test",dar:"اختبر سرعة رد فعلك بالملي ثانية.",den:"Test your reaction speed in milliseconds.",kw:"سرعة رد فعل reaction"},
 {id:"ocr",cat:"ai",icon:"ai",c1:"#f97316",c2:"#f5c451",ar:"استخراج نص من صورة OCR",en:"OCR text extraction",dar:"نص عربي وإنجليزي من الصور داخل متصفحك.",den:"Arabic and English text from images in your browser.",kw:"ocr استخراج نص صورة"},
 {id:"summarize",cat:"ai",icon:"ai",c1:"#0ea5a4",c2:"#22d3ee",ar:"تلخيص نص",en:"Text summarizer",dar:"خلاصة استخراجية فورية للنصوص الطويلة.",den:"Instant extractive summary of long texts.",kw:"تلخيص ملخص summarize summary"},
 {id:"speech",cat:"ai",icon:"ai",c1:"#8b5cf6",c2:"#06b6d4",ar:"تحويل كلام إلى نص",en:"Speech to text",dar:"حوّل صوتك إلى نص إن دعم متصفحك.",den:"Turn your voice into text if your browser supports it.",kw:"كلام صوت نص speech voice"},
 {id:"bgremove",cat:"ai",icon:"ai",c1:"#ec4899",c2:"#8b5cf6",ar:"إزالة خلفية موحدة",en:"Remove solid background",dar:"خلفية شفافة للصور ذات الخلفية الموحدة.",den:"Transparent background for solid-background images.",kw:"ازالة خلفية background remove"},
 {id:"unit",cat:"daily",icon:"unit",c1:"#0891b2",c2:"#22d3ee",ar:"محول وحدات",en:"Unit converter",dar:"طول ووزن وحرارة ومساحة وحجم وسرعة وبيانات.",den:"Length, weight, temperature, area, volume, speed and data.",kw:"وحدات تحويل unit convert"},
 {id:"age",cat:"daily",icon:"age",c1:"#db2777",c2:"#f97316",ar:"حاسبة العمر",en:"Age calculator",dar:"عمرك بالميلادي والهجري وعيد ميلادك القادم.",den:"Your age in Gregorian and Hijri, plus next birthday.",kw:"عمر هجري ميلادي age hijri"},
 {id:"color",cat:"daily",icon:"color",c1:"#e11d48",c2:"#7c3aed",ar:"محول ألوان",en:"Color converter",dar:"HEX وRGB وHSL مع درجات وتدرجات.",den:"HEX, RGB and HSL with shades and gradients.",kw:"الوان color hex rgb hsl"},
 {id:"json",cat:"daily",icon:"code",c1:"#334155",c2:"#0ea5a4",ar:"منسق JSON",en:"JSON formatter",dar:"تنسيق وتصغير والتحقق من JSON.",den:"Format, minify and validate JSON.",kw:"json منسق"},
 {id:"base64",cat:"daily",icon:"code",c1:"#475569",c2:"#8b5cf6",ar:"محول Base64",en:"Base64 converter",dar:"ترميز وفك Base64 للنصوص والملفات.",den:"Encode and decode Base64 for text and files.",kw:"base64 ترميز"},
 {id:"aibg",cat:"ai",icon:"ai",c1:"#8b5cf6",c2:"#ec4899",ar:"إزالة خلفية بالذكاء",en:"AI background removal",dar:"للأشخاص والمنتجات والخلفيات المعقدة بنماذج داخل متصفحك.",den:"For people, products and complex backgrounds with in-browser models.",kw:"ازالة خلفية ذكاء اشخاص منتجات background remove ai people"},
 {id:"enhance",cat:"ai",icon:"ai",c1:"#06b6d4",c2:"#3b82f6",ar:"تحسين جودة صورة",en:"Enhance image quality",dar:"تكبير ذكي ×2 للصور الصغيرة وتحسين فوري بكامل الحجم.",den:"AI ×2 upscale for small images plus instant full-size enhancement.",kw:"تحسين جودة تكبير صورة enhance upscale quality"},
 {id:"product",cat:"business",icon:"text",c1:"#ec4899",c2:"#f43f5e",ar:"مولد وصف منتج",en:"Product description generator",dar:"ثلاث نسخ وصف للمتجر والسوشيال من نقاط منتجك.",den:"Three store and social description versions from your product points.",kw:"وصف منتج تسويق متجر product description marketing"},
 {id:"aitranslate",cat:"ai",icon:"ai",c1:"#2563eb",c2:"#06b6d4",ar:"ترجمة ذكية عربي ⇄ إنجليزي",en:"AI Arabic ⇄ English translator",dar:"ترجمة فورية بنموذج مفتوح داخل متصفحك دون رفع نصك.",den:"Instant translation with an open in-browser model, no text uploaded.",kw:"ترجمة انجليزي عربي translate translation"},
 {id:"detect",cat:"ai",icon:"ai",c1:"#f59e0b",c2:"#ef4444",ar:"التعرف على الأشياء في الصورة",en:"Object detection in images",dar:"يكتشف الأشخاص والأشياء ويرسم مربعات حولها داخل متصفحك.",den:"Detects people and objects and draws boxes around them in your browser.",kw:"تعرف اشياء صورة كشف object detection recognize"},
 {id:"whisper",cat:"ai",icon:"ai",c1:"#7c3aed",c2:"#ec4899",ar:"تفريغ ملف صوتي إلى نص",en:"Transcribe audio file to text",dar:"حوّل تسجيلك الصوتي العربي أو الإنجليزي إلى نص داخل متصفحك.",den:"Turn your Arabic or English recording into text in your browser.",kw:"تفريغ صوت تسجيل نص whisper transcribe audio"},
 {id:"breakout",cat:"games",icon:"game",c1:"#ef4444",c2:"#f59e0b",ar:"كسر الطوب",en:"Breakout game",dar:"لعبة أركيد بمستويات وقوى خاصة وجسيمات وصوت وتحكم لمس.",den:"Arcade game with levels, power-ups, particles, sound and touch control.",kw:"كسر الطوب breakout لعبة اركيد"},
 {id:"space",cat:"games",icon:"game",c1:"#2563eb",c2:"#9333ea",ar:"معركة الفضاء",en:"Space battle game",dar:"قُد سفينتك ضد موجات الأعداء والزعماء بقوى خاصة وصوت.",den:"Pilot your ship against enemy waves and bosses with power-ups and sound.",kw:"فضاء سفينة معركة space shooter لعبة"},
 {id:"gems",cat:"games",icon:"game",c1:"#ec4899",c2:"#06b6d4",ar:"مطابقة الجواهر",en:"Gem match game",dar:"طابِق الجواهر وسلاسل الكومبو وحقق أهداف المستويات.",den:"Match gems, chain combos and reach level targets.",kw:"جواهر مطابقة match gems لعبة"},
 {id:"uuid",cat:"daily",icon:"key",c1:"#6d28d9",c2:"#db2777",ar:"مولد UUID",en:"UUID generator",dar:"معرّفات UUID v4 عشوائية آمنة.",den:"Secure random UUID v4 identifiers.",kw:"uuid معرّف"},
 {id:"depth",cat:"ai",icon:"ai",c1:"#0ea5a4",c2:"#2563eb",ar:"خريطة عمق الصورة",en:"Image depth map",dar:"حوّل صورتك إلى خريطة عمق ملونة بنموذج ذكاء داخل متصفحك.",den:"Turn your photo into a colour depth map with an in-browser AI model.",kw:"عمق صورة ثلاثي depth map 3d"},
 {id:"segment",cat:"ai",icon:"ai",c1:"#ec4899",c2:"#8b5cf6",ar:"تقسيم الصورة وتلوين عناصرها",en:"Image segmentation",dar:"يلوّن السماء والأرض والأشخاص والأشياء كلًا بلون داخل متصفحك.",den:"Colours sky, ground, people and objects each in its own colour, in your browser.",kw:"تقسيم صورة عناصر segmentation segment"},
 {id:"classify",cat:"ai",icon:"ai",c1:"#f59e0b",c2:"#ef4444",ar:"تصنيف الصورة",en:"Image classification",dar:"يتعرف على محتوى صورتك من ألف صنف ويعرض أقرب النتائج.",den:"Recognises your image content among a thousand classes with top matches.",kw:"تصنيف صورة تعرف classify recognition"},
 {id:"similarity",cat:"ai",icon:"ai",c1:"#2563eb",c2:"#06b6d4",ar:"تشابه نصين بالمعنى",en:"Text similarity by meaning",dar:"قارن نصين عربيًا أو إنجليزيًا واحسب تشابه معناهما بالذكاء.",den:"Compare two Arabic or English texts and score how close their meanings are.",kw:"تشابه نصوص معنى similarity semantic"},
 {id:"sentiment",cat:"ai",icon:"ai",c1:"#22c55e",c2:"#0ea5a4",ar:"تحليل مشاعر نص إنجليزي",en:"English sentiment analysis",dar:"إيجابي أم سلبي؟ حلّل مشاعر نص إنجليزي بنموذج داخل متصفحك.",den:"Positive or negative? Analyse English text sentiment with an in-browser model.",kw:"مشاعر ايجابي سلبي sentiment positive negative"},
 {id:"textqa",cat:"ai",icon:"ai",c1:"#7c3aed",c2:"#2563eb",ar:"اسأل النص الإنجليزي",en:"Ask the English text",dar:"الصق نصًا إنجليزيًا واسأله، فيستخرج الجواب منه بالذكاء.",den:"Paste English text and ask it; AI extracts the answer from it.",kw:"سؤال جواب نص question answering qa"},
 {id:"racing",cat:"games",icon:"game",c1:"#ef4444",c2:"#f97316",ar:"سباق السيارات",en:"Car racing game",dar:"سباق طريق سريع بالنايترو والعملات وتجاوز سيارات المرور.",den:"Fast road racing with nitro, coins and overtaking traffic.",kw:"سباق سيارات racing car لعبة"},
 {id:"platform",cat:"games",icon:"game",c1:"#22c55e",c2:"#06b6d4",ar:"مغامرة المنصات",en:"Platform adventure",dar:"اجرِ واقفز واجمع العملات وتجاوز الأعداء حتى علم النهاية.",den:"Run, jump, collect coins and pass enemies to the finish flag.",kw:"منصات قفز مغامرة platform jump لعبة"},
 {id:"tower",cat:"games",icon:"game",c1:"#8b5cf6",c2:"#ec4899",ar:"دفاع البرج",en:"Tower defense",dar:"ابنِ أبراجك واصدّ موجات الأعداء قبل وصولهم لقاعدتك.",den:"Build towers and stop enemy waves before they reach your base.",kw:"دفاع برج tower defense لعبة"},
 {id:"fruit",cat:"games",icon:"game",c1:"#f59e0b",c2:"#22c55e",ar:"تقطيع الفاكهة",en:"Fruit slice game",dar:"قطّع الفاكهة بالسحب واصنع الكومبو وتجنّب القنابل.",den:"Slice fruit by swiping, chain combos and avoid the bombs.",kw:"فاكهة تقطيع fruit slice لعبة"},
 {id:"bubble",cat:"games",icon:"game",c1:"#06b6d4",c2:"#8b5cf6",ar:"الفقاعات الملونة",en:"Bubble shooter",dar:"صوّب وأطلق الفقاعات وطابِق ثلاثًا من اللون نفسه لتفجيرها.",den:"Aim and shoot bubbles; match three of a colour to pop them.",kw:"فقاعات bubble shooter لعبة"},
 {id:"tank",cat:"games",icon:"game",c1:"#475569",c2:"#f59e0b",ar:"معركة الدبابات",en:"Tank battle",dar:"قُد دبابتك في الساحة ودمّر موجات الدبابات المعادية.",den:"Drive your tank in the arena and destroy enemy tank waves.",kw:"دبابات معركة tank battle لعبة"},
 {id:"caption",cat:"ai",icon:"ai",c1:"#8b5cf6",c2:"#ec4899",ar:"وصف الصورة بالذكاء",en:"AI image caption",dar:"يصِف صورتك بجملة إنجليزية بنموذج ViT-GPT2 داخل متصفحك.",den:"Describes your image in an English sentence with ViT-GPT2 in your browser.",kw:"وصف صورة شرح caption describe image"},
 {id:"findobj",cat:"ai",icon:"ai",c1:"#f59e0b",c2:"#ef4444",ar:"ابحث في الصورة بوصف",en:"Find in image by description",dar:"ابحث عن أي شيء تصفه بالإنجليزية داخل صورتك بنموذج OWL-ViT.",den:"Search for anything you describe in English inside your image with OWL-ViT.",kw:"بحث صورة وصف find object search owl"},
 {id:"clipclass",cat:"ai",icon:"ai",c1:"#06b6d4",c2:"#2563eb",ar:"صنّف الصورة بتصنيفاتك",en:"Classify image with your labels",dar:"قارن صورتك بتصنيفات إنجليزية تختارها بنموذج CLIP داخل متصفحك.",den:"Compare your image against English labels you choose with CLIP in your browser.",kw:"تصنيف صورة clip تصنيفات classify labels"},
 {id:"imgsim",cat:"ai",icon:"ai",c1:"#22c55e",c2:"#06b6d4",ar:"تشابه صورتين بالمعنى",en:"Image similarity by meaning",dar:"قارن صورتين بمعناهما البصري بنموذج CLIP داخل متصفحك.",den:"Compare two images by visual meaning with CLIP in your browser.",kw:"تشابه صورتين مقارنة similarity compare images"},
 {id:"handwrite",cat:"ai",icon:"ai",c1:"#ec4899",c2:"#f59e0b",ar:"قراءة خط اليد الإنجليزي",en:"English handwriting reader",dar:"يقرأ خط اليد الإنجليزي ويحوّله نصًا بنموذج TrOCR داخل متصفحك.",den:"Reads English handwriting into text with TrOCR in your browser.",kw:"خط يد قراءة handwriting trocr"},
 {id:"soundclass",cat:"ai",icon:"ai",c1:"#7c3aed",c2:"#06b6d4",ar:"التعرف على الأصوات",en:"Sound recognition",dar:"يتعرف على الأصوات في تسجيلك بنموذج AST داخل متصفحك.",den:"Recognises sounds in your recording with AST in your browser.",kw:"اصوات تعرف صوت sound audio recognition"},
 {id:"aisummarize",cat:"ai",icon:"ai",c1:"#0ea5a4",c2:"#22c55e",ar:"تلخيص إنجليزي بالذكاء",en:"AI English summarizer",dar:"تلخيص توليدي حقيقي لنص إنجليزي بنموذج DistilBART داخل متصفحك.",den:"Real generative summary of English text with DistilBART in your browser.",kw:"تلخيص انجليزي summarize summary bart"},
 {id:"textclassify",cat:"ai",icon:"ai",c1:"#2563eb",c2:"#8b5cf6",ar:"تصنيف نص بتصنيفاتك",en:"Classify text with your labels",dar:"صنّف نصًا إنجليزيًا بتصنيفات تختارها بنموذج MNLI داخل متصفحك.",den:"Classify English text with labels you choose using MNLI in your browser.",kw:"تصنيف نص text classify labels"},
 {id:"emotion",cat:"ai",icon:"ai",c1:"#ec4899",c2:"#8b5cf6",ar:"تحليل المشاعر التفصيلي",en:"Detailed emotion analysis",dar:"28 شعورًا في نص إنجليزي بنموذج GoEmotions داخل متصفحك.",den:"28 emotions in English text with GoEmotions in your browser.",kw:"مشاعر عاطفة emotion feelings"},
 {id:"ner",cat:"ai",icon:"ai",c1:"#f59e0b",c2:"#22c55e",ar:"استخراج الأسماء والجهات",en:"Name & entity extraction",dar:"يستخرج الأشخاص والجهات والأماكن من نص إنجليزي بنموذج BERT.",den:"Extracts people, organisations and places from English text with BERT.",kw:"اسماء جهات اماكن ner entities"},
 {id:"semsearch",cat:"ai",icon:"ai",c1:"#06b6d4",c2:"#8b5cf6",ar:"بحث دلالي في نص طويل",en:"Semantic search in long text",dar:"ابحث بمعنى سؤالك في نص عربي أو إنجليزي بنموذج MiniLM.",den:"Search by your question's meaning in Arabic or English text with MiniLM.",kw:"بحث دلالي معنى semantic search"},
 {id:"pose",cat:"ai",icon:"ai",c1:"#22c55e",c2:"#2563eb",ar:"رسم هيكل الجسم",en:"Body skeleton pose detection",dar:"يرسم هيكل جسم الشخص بـ33 نقطة بنموذج MediaPipe داخل متصفحك.",den:"Draws a person's body skeleton with 33 landmarks using MediaPipe in your browser.",kw:"هيكل جسم وضعية pose skeleton body"},
 {id:"collage",cat:"image",icon:"imgpdf",c1:"#ec4899",c2:"#8b5cf6",ar:"صانع كولاج الصور",en:"Photo collage maker",dar:"اجمع حتى 9 صور في كولاج شبكي احترافي وحمّله PNG.",den:"Combine up to 9 images into a professional grid collage and download PNG.",kw:"كولاج تجميع صور collage grid"},
 {id:"pdfimages",cat:"pdf",icon:"pdf",c1:"#ef4444",c2:"#f97316",ar:"تحويل PDF إلى صور",en:"PDF to images",dar:"حوّل صفحات PDF إلى صور PNG واضحة داخل متصفحك.",den:"Turn PDF pages into clear PNG images in your browser.",kw:"pdf صور تحويل pages images png"},
 {id:"barcode",cat:"gen",icon:"qr",c1:"#111827",c2:"#374151",ar:"مولد باركود",en:"Barcode generator",dar:"باركود CODE128 وEAN-13 وUPC وCODE39 بتنزيل PNG وSVG.",den:"CODE128, EAN-13, UPC and CODE39 barcodes with PNG and SVG download.",kw:"باركود barcode ean upc code128"},
 {id:"textdiff",cat:"text",icon:"text",c1:"#2563eb",c2:"#22c55e",ar:"مقارنة نصين",en:"Text diff checker",dar:"قارن نصين سطرًا بسطر مع تظليل المضاف والمحذوف بالألوان.",den:"Compare two texts line by line with added and removed lines highlighted.",kw:"مقارنة نصوص فرق diff compare"},
 {id:"vat",cat:"business",icon:"invoice",c1:"#0ea5a4",c2:"#2563eb",ar:"حاسبة ضريبة القيمة المضافة",en:"VAT calculator",dar:"احسب ضريبة 15% إضافة أو استخراجًا من سعر شامل مع الإجمالي.",den:"Calculate 15% VAT by adding it or extracting it from an inclusive price, with totals.",kw:"ضريبة قيمة مضافة vat tax حساب"},
 {id:"skyjump",cat:"games",icon:"game",c1:"#8b5cf6",c2:"#ec4899",ar:"لعبة القفز السماوية",en:"Sky jump game",dar:"اقفز على المنصات واصعد واجمع النجوم بمستويات سرعة وصوت.",den:"Bounce on platforms, climb and collect stars with speed levels and sound.",kw:"قفز لعبة jump platform game"},
 {id:"hijri",cat:"daily",icon:"age",c1:"#db2777",c2:"#f59e0b",ar:"محول التاريخ الهجري",en:"Hijri date converter",dar:"حوّل بين الهجري والميلادي بتقويم أم القرى داخل متصفحك.",den:"Convert between Hijri and Gregorian dates with the Umm al-Qura calendar in your browser.",kw:"هجري ميلادي تاريخ hijri calendar convert"}
];
const AI_TOOLS=[
 {id:"caption",ar:"وصف الصورة بالذكاء",en:"AI image caption",dar:"يصِف صورتك بجملة إنجليزية بنموذج ViT-GPT2 داخل متصفحك.",den:"Describes your image in an English sentence with ViT-GPT2 in your browser.",c1:"#8b5cf6",c2:"#ec4899"},
 {id:"findobj",ar:"ابحث في الصورة بوصف",en:"Find in image by description",dar:"ابحث عن أي شيء تصفه بالإنجليزية داخل صورتك بنموذج OWL-ViT.",den:"Search for anything you describe in English inside your image with OWL-ViT.",c1:"#f59e0b",c2:"#ef4444"},
 {id:"clipclass",ar:"صنّف الصورة بتصنيفاتك",en:"Classify image with your labels",dar:"قارن صورتك بتصنيفات إنجليزية تختارها بنموذج CLIP داخل متصفحك.",den:"Compare your image against English labels you choose with CLIP in your browser.",c1:"#06b6d4",c2:"#2563eb"},
 {id:"imgsim",ar:"تشابه صورتين بالمعنى",en:"Image similarity by meaning",dar:"قارن صورتين بمعناهما البصري بنموذج CLIP داخل متصفحك.",den:"Compare two images by visual meaning with CLIP in your browser.",c1:"#22c55e",c2:"#06b6d4"},
 {id:"handwrite",ar:"قراءة خط اليد الإنجليزي",en:"English handwriting reader",dar:"يقرأ خط اليد الإنجليزي ويحوّله نصًا بنموذج TrOCR داخل متصفحك.",den:"Reads English handwriting into text with TrOCR in your browser.",c1:"#ec4899",c2:"#f59e0b"},
 {id:"soundclass",ar:"التعرف على الأصوات",en:"Sound recognition",dar:"يتعرف على الأصوات في تسجيلك بنموذج AST داخل متصفحك.",den:"Recognises sounds in your recording with AST in your browser.",c1:"#7c3aed",c2:"#06b6d4"},
 {id:"aisummarize",ar:"تلخيص إنجليزي بالذكاء",en:"AI English summarizer",dar:"تلخيص توليدي حقيقي لنص إنجليزي بنموذج DistilBART داخل متصفحك.",den:"Real generative summary of English text with DistilBART in your browser.",c1:"#0ea5a4",c2:"#22c55e"},
 {id:"textclassify",ar:"تصنيف نص بتصنيفاتك",en:"Classify text with your labels",dar:"صنّف نصًا إنجليزيًا بتصنيفات تختارها بنموذج MNLI داخل متصفحك.",den:"Classify English text with labels you choose using MNLI in your browser.",c1:"#2563eb",c2:"#8b5cf6"},
 {id:"emotion",ar:"تحليل المشاعر التفصيلي",en:"Detailed emotion analysis",dar:"28 شعورًا في نص إنجليزي بنموذج GoEmotions داخل متصفحك.",den:"28 emotions in English text with GoEmotions in your browser.",c1:"#ec4899",c2:"#8b5cf6"},
 {id:"ner",ar:"استخراج الأسماء والجهات",en:"Name & entity extraction",dar:"يستخرج الأشخاص والجهات والأماكن من نص إنجليزي بنموذج BERT.",den:"Extracts people, organisations and places from English text with BERT.",c1:"#f59e0b",c2:"#22c55e"},
 {id:"semsearch",ar:"بحث دلالي في نص طويل",en:"Semantic search in long text",dar:"ابحث بمعنى سؤالك في نص عربي أو إنجليزي بنموذج MiniLM.",den:"Search by your question's meaning in Arabic or English text with MiniLM.",c1:"#06b6d4",c2:"#8b5cf6"},
 {id:"pose",ar:"رسم هيكل الجسم",en:"Body skeleton pose detection",dar:"يرسم هيكل جسم الشخص بـ33 نقطة بنموذج MediaPipe داخل متصفحك.",den:"Draws a person's body skeleton with 33 landmarks using MediaPipe in your browser.",c1:"#22c55e",c2:"#2563eb"},
 {id:"depth",ar:"خريطة عمق الصورة",en:"Image depth map",dar:"حوّل صورتك إلى خريطة عمق ملونة بنموذج ذكاء داخل متصفحك.",den:"Turn your photo into a colour depth map with an in-browser AI model.",c1:"#0ea5a4",c2:"#2563eb"},
 {id:"segment",ar:"تقسيم الصورة وتلوين عناصرها",en:"Image segmentation",dar:"يلوّن السماء والأرض والأشخاص والأشياء كلًا بلون داخل متصفحك.",den:"Colours sky, ground, people and objects each in its own colour, in your browser.",c1:"#ec4899",c2:"#8b5cf6"},
 {id:"classify",ar:"تصنيف الصورة",en:"Image classification",dar:"يتعرف على محتوى صورتك من ألف صنف ويعرض أقرب النتائج.",den:"Recognises your image content among a thousand classes with top matches.",c1:"#f59e0b",c2:"#ef4444"},
 {id:"similarity",ar:"تشابه نصين بالمعنى",en:"Text similarity by meaning",dar:"قارن نصين عربيًا أو إنجليزيًا واحسب تشابه معناهما بالذكاء.",den:"Compare two Arabic or English texts and score how close their meanings are.",c1:"#2563eb",c2:"#06b6d4"},
 {id:"sentiment",ar:"تحليل مشاعر نص إنجليزي",en:"English sentiment analysis",dar:"إيجابي أم سلبي؟ حلّل مشاعر نص إنجليزي بنموذج داخل متصفحك.",den:"Positive or negative? Analyse English text sentiment with an in-browser model.",c1:"#22c55e",c2:"#0ea5a4"},
 {id:"textqa",ar:"اسأل النص الإنجليزي",en:"Ask the English text",dar:"الصق نصًا إنجليزيًا واسأله، فيستخرج الجواب منه بالذكاء.",den:"Paste English text and ask it; AI extracts the answer from it.",c1:"#7c3aed",c2:"#2563eb"},
 {id:"aitranslate",ar:"ترجمة ذكية عربي ⇄ إنجليزي",en:"AI Arabic ⇄ English translator",dar:"ترجمة فورية بنموذج مفتوح داخل متصفحك.",den:"Instant translation with an open in-browser model.",c1:"#2563eb",c2:"#06b6d4"},
 {id:"detect",ar:"التعرف على الأشياء في الصورة",en:"Object detection in images",dar:"مربعات حول الأشخاص والأشياء داخل متصفحك.",den:"Boxes around people and objects in your browser.",c1:"#f59e0b",c2:"#ef4444"},
 {id:"whisper",ar:"تفريغ ملف صوتي إلى نص",en:"Transcribe audio file to text",dar:"تسجيلك العربي أو الإنجليزي يصبح نصًا داخل متصفحك.",den:"Your Arabic or English recording becomes text in your browser.",c1:"#7c3aed",c2:"#ec4899"},
 {id:"aibg",ar:"إزالة خلفية بالذكاء",en:"AI background removal",dar:"للأشخاص والمنتجات والخلفيات المعقدة بنماذج داخل متصفحك.",den:"For people, products and complex backgrounds with in-browser models.",c1:"#8b5cf6",c2:"#ec4899"},
 {id:"enhance",ar:"تحسين جودة صورة",en:"Enhance image quality",dar:"تكبير ذكي ×2 وتحسين فوري بكامل الحجم.",den:"AI ×2 upscale plus instant full-size enhancement.",c1:"#06b6d4",c2:"#3b82f6"},
 {id:"product",ar:"مولد وصف منتج",en:"Product description generator",dar:"ثلاث نسخ وصف من نقاط منتجك، دون اختراع مواصفات.",den:"Three description versions from your points, inventing no specs.",c1:"#ec4899",c2:"#f43f5e"}
];
/* Newest tools first: put each newly added tool id at the front of this list. */
const TOOL_ORDER=["hijri","skyjump","vat","textdiff","barcode","pdfimages","collage","pose","semsearch","ner","emotion","textclassify","aisummarize","soundclass","handwrite","imgsim","clipclass","findobj","caption","tank","bubble","fruit","tower","platform","racing","textqa","sentiment","similarity","classify","segment","depth","gems","space","breakout","whisper","detect","aitranslate","product","enhance","aibg","uuid","base64","json","color","age","unit","bgremove","speech","summarize","ocr","reaction","sudoku","tictactoe","snake","game2048","memory","cv","invoice","pdfcompress","wordcount","signature","whatsapp","password","qr","imgpdf","pdfsplit","pdfmerge","crop","resize","convert","compress"];
const BASE_ORDERED_TOOLS=[...TOOL_ORDER.map(id=>TOOLS.find(x=>x.id===id)).filter(Boolean),...TOOLS.filter(x=>!TOOL_ORDER.includes(x.id))];
function toolUses(){try{return JSON.parse(localStorage.getItem("rozsh-tool-uses")||"{}")}catch(e){return{}}}
function recordToolUse(id){try{const u=toolUses();u[id]=(u[id]||0)+1;localStorage.setItem("rozsh-tool-uses",JSON.stringify(u))}catch(e){}}
/* Most-used first: actual opens recorded on this device; ties keep newest-first order. */
const ORDERED_TOOLS=[...BASE_ORDERED_TOOLS].sort((a,b)=>(toolUses()[b.id]||0)-(toolUses()[a.id]||0));
const PAGE_SIZE=12;
let currentPage=1;
const fmtNum=n=>lang==="ar"?String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]):String(n);
const toolCountLabel=n=>lang==="ar"?(n===1?"أداة واحدة":n===2?"أداتان":fmtNum(n)+(n>=3&&n<=10?" أدوات":" أداة")):n+(n===1?" tool":" tools");


/* Language/size badges shown on the card BEFORE the click, so nobody is surprised inside. */
const AI_BADGES={
 caption:["إنجليزي فقط · تحميل أول ~235MB — Wi-Fi","English only · first download ~235MB — Wi-Fi"],
 findobj:["وصف إنجليزي · نموذج داخل المتصفح","English description · in-browser model"],
 clipclass:["تصنيفات إنجليزية · نموذج داخل المتصفح","English labels · in-browser model"],
 imgsim:["بلا لغة · نموذج داخل المتصفح","Language-free · in-browser model"],
 handwrite:["إنجليزي فقط · نموذج داخل المتصفح","English only · in-browser model"],
 soundclass:["بلا لغة · نموذج داخل المتصفح","Language-free · in-browser model"],
 aisummarize:["إنجليزي فقط · تحميل أول ثقيل — Wi-Fi","English only · heavy first download — Wi-Fi"],
 textclassify:["إنجليزي فقط · نموذج داخل المتصفح","English only · in-browser model"],
 emotion:["إنجليزي فقط · نموذج داخل المتصفح","English only · in-browser model"],
 ner:["إنجليزي فقط · نموذج داخل المتصفح","English only · in-browser model"],
 semsearch:["عربي وإنجليزي · تحميل أول ثقيل — Wi-Fi","Arabic & English · heavy first download — Wi-Fi"],
 pose:["بلا لغة · نموذج داخل المتصفح","Language-free · in-browser model"],
 depth:["بلا لغة · نموذج داخل المتصفح","Language-free · in-browser model"],
 segment:["بلا لغة · نموذج داخل المتصفح","Language-free · in-browser model"],
 classify:["أسماء إنجليزية · نموذج داخل المتصفح","English labels · in-browser model"],
 similarity:["عربي وإنجليزي · تحميل أول ~135MB — Wi-Fi","Arabic & English · first download ~135MB — Wi-Fi"],
 sentiment:["إنجليزي فقط · نموذج داخل المتصفح","English only · in-browser model"],
 textqa:["إنجليزي فقط · نموذج داخل المتصفح","English only · in-browser model"],
 aitranslate:["عربي ⇄ إنجليزي · مترجم Chrome أو بديل ~105MB","Arabic ⇄ English · Chrome translator or ~105MB fallback"],
 detect:["بلا لغة · نموذج ~9MB","Language-free · ~9MB model"],
 whisper:["عربي وإنجليزي · نموذج ~39MB","Arabic & English · ~39MB model"],
 aibg:["بلا لغة · احترافي ~56MB أول مرة","Language-free · pro mode ~56MB first time"],
 enhance:["بلا لغة · نموذج داخل المتصفح","Language-free · in-browser model"],
 product:["عربي وإنجليزي · دون تحميل نموذج","Arabic & English · no model download"]};
const badgeHtml=id=>AI_BADGES[id]?`<span class="ai-badge">${lang==="ar"?AI_BADGES[id][0]:AI_BADGES[id][1]}</span>`:"";
/* Favorites, stored only on this device. */
function favs(){try{return JSON.parse(localStorage.getItem("rozsh-favs")||"[]")}catch(e){return[]}}
function isFav(id){return favs().includes(id)}
function toggleFav(id){let f=favs();f=f.includes(id)?f.filter(x=>x!==id):[...f,id];try{localStorage.setItem("rozsh-favs",JSON.stringify(f))}catch(e){}return f.includes(id)}
const favHtml=id=>`<span class="fav-star${isFav(id)?" on":""}" data-fav="${id}" role="button" tabindex="0" aria-label="${t("المفضلة","Favorite")}" title="${t("المفضلة","Favorite")}">${isFav(id)?"★":"☆"}</span>`;
document.addEventListener("click",e=>{
  const st=e.target.closest&&e.target.closest("[data-fav]");if(!st)return;
  e.preventDefault();e.stopPropagation();
  const on=toggleFav(st.dataset.fav);
  $$(`[data-fav="${st.dataset.fav}"]`).forEach(x=>{x.classList.toggle("on",on);x.textContent=on?"★":"☆"});
  if(activeFilter==="favs")applyFilter(true);
});
/* Dialect/synonym search: "شيل الخلفية" finds background removal. */
const SYNONYMS={"شيل":"خلفية","ازل":"خلفية","إزالة":"خلفية","صغر":"ضغط","تصغير":"ضغط","كبر":"تحسين تكبير","ترجم":"ترجمة","ترجمه":"ترجمة","فرغ":"تفريغ صوت","صوت":"تفريغ","لخص":"تلخيص","ملخص":"تلخيص","فاتورة":"فواتير","سيرة":"سيرة ذاتية","cv":"سيرة","باركود":"qr باركود","كلمة سر":"كلمة سر password","باسورد":"كلمة سر","واتس":"واتساب","توقيعي":"توقيع","هجري":"هجري تاريخ","ضريبة":"ضريبة vat","لعبة":"لعبة game","العاب":"لعبة","ألعاب":"لعبة"};
function expandQuery(q){let out=q;for(const k in SYNONYMS){if(q.includes(k))out+=" "+SYNONYMS[k]}return out}
function queryMatch(hay,q){if(!q)return true;const terms=expandQuery(q).split(/\s+/).filter(Boolean);return hay.includes(q)||terms.some(w=>w.length>2&&hay.includes(w))}
const AI_PAGE_SIZE=12;
let aiPage=1;
function renderAiCards(){
  const grid=$("#aiGrid");if(!grid)return;
  const aiQ=(($("#aiSearchInput")||{}).value||"").trim().toLowerCase();
  const aiMatched=AI_TOOLS.filter(x=>{
    if(!aiQ)return true;
    const base=TOOLS.find(y=>y.id===x.id)||{};
    return queryMatch((x.ar+" "+x.en+" "+x.dar+" "+x.den+" "+(base.kw||"")).toLowerCase(),aiQ);
  });
  const totalPages=Math.max(1,Math.ceil(aiMatched.length/AI_PAGE_SIZE));
  aiPage=Math.min(Math.max(1,aiPage),totalPages);
  const start=(aiPage-1)*AI_PAGE_SIZE;
  grid.innerHTML=aiMatched.length?aiMatched.slice(start,start+AI_PAGE_SIZE).map(x=>`
   <a class="ai-card" href="${lang==="ar"?"/tools/":"/en/tools/"}${ROZSH_SLUGS[x.id]}/" style="text-decoration:none;display:block;color:inherit"><span class="tool-ic" style="--c1:${x.c1};--c2:${x.c2};background:linear-gradient(135deg,${x.c1},${x.c2})">${ICONS.ai}</span>
   ${favHtml(x.id)}<h3>${lang==="ar"?x.ar:x.en}</h3><p>${lang==="ar"?x.dar:x.den}</p>${badgeHtml(x.id)}
   <span class="tag">${t("يعمل الآن \u2713","Works now \u2713")}</span></a>`).join("")
    :`<p class="empty-msg" style="display:block">${t("لا توجد أداة ذكاء مطابقة لبحثك. جرّب كلمة أخرى.","No AI tool matches your search. Try another word.")}</p>`;
  let nav=$("#aiPagination");
  if(!nav){
    nav=document.createElement("nav");nav.id="aiPagination";nav.className="pagination";
    grid.after(nav);
    nav.addEventListener("click",e=>{
      const b=e.target.closest("[data-ai-page]");if(!b||b.disabled)return;
      aiPage=Number(b.dataset.aiPage);renderAiCards();
      const sec=$("#ai");if(sec)sec.scrollIntoView({behavior:"smooth",block:"start"});
    });
  }
  nav.setAttribute("aria-label",t("صفحات أدوات الذكاء","AI tool pages"));
  const status=`<span class="page-status" role="status" aria-live="polite">${lang==="ar"?`الصفحة ${fmtNum(aiPage)} من ${fmtNum(totalPages)} — ${fmtNum(aiMatched.length)} أداة ذكاء`:`Page ${aiPage} of ${totalPages} — ${aiMatched.length} AI tools`}</span>`;
  if(totalPages<=1){nav.innerHTML=status;return}
  const nums=Array.from({length:totalPages},(_,i)=>i+1).map(pg=>
    `<button type="button" class="page-btn${pg===aiPage?" active":""}" data-ai-page="${pg}"${pg===aiPage?' aria-current="page"':""} aria-label="${t("صفحة","Page")} ${fmtNum(pg)}">${fmtNum(pg)}</button>`).join("");
  nav.innerHTML=`<button type="button" class="page-btn page-nav" data-ai-page="${aiPage-1}"${aiPage===1?" disabled":""} aria-label="${t("الصفحة السابقة","Previous page")}">${t("السابق","Previous")}</button>${nums}<button type="button" class="page-btn page-nav" data-ai-page="${aiPage+1}"${aiPage===totalPages?" disabled":""} aria-label="${t("الصفحة التالية","Next page")}">${t("التالي","Next")}</button>${status}`;
}
const aiSearchEl=$("#aiSearchInput");
if(aiSearchEl)aiSearchEl.addEventListener("input",()=>{aiPage=1;renderAiCards()});
function renderCards(){
  $("#toolGrid").innerHTML=ORDERED_TOOLS.map(x=>`
   <a class="tool-card" href="${lang==="ar"?"/tools/":"/en/tools/"}${ROZSH_SLUGS[x.id]}/" data-tool="${x.id}" data-cat="${x.cat}" data-kw="${(x.ar+" "+x.en+" "+x.kw).toLowerCase()}" style="--c1:${x.c1};--c2:${x.c2};text-decoration:none;display:block">
     <span class="tool-ic">${ICONS[x.icon]}</span>
     ${favHtml(x.id)}<h3>${lang==="ar"?x.ar:x.en}</h3><p>${lang==="ar"?x.dar:x.den}</p>${badgeHtml(x.id)}
     <span class="tag">${t("يعمل الآن ✓","Works now ✓")}</span>
   </a>`).join("");
  renderAiCards();
  applyFilter();
}
let activeFilter="popular";
function paginationNav(){
  if(window.ROZSH_TOOL)return null;
  let nav=$("#toolPagination");
  if(!nav){
    nav=document.createElement("nav");
    nav.id="toolPagination";nav.className="pagination";
    $("#toolGrid").after(nav);
    nav.addEventListener("click",e=>{
      const b=e.target.closest("[data-page]");if(!b||b.disabled)return;
      currentPage=Number(b.dataset.page);
      applyFilter();
      const reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      $("#tools").scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});
    });
  }
  nav.setAttribute("aria-label",t("صفحات الأدوات","Tool pages"));
  return nav;
}
function applyFilter(resetPage){
  if(resetPage)currentPage=1;
  const q=$("#searchInput").value.trim().toLowerCase();
  const matched=$$(".tool-card").filter(c=>{
    const catOk=activeFilter==="favs"?isFav(c.dataset.tool)
      :activeFilter==="popular"?(c.dataset.cat!=="games"||!!q)
      :activeFilter==="all"||c.dataset.cat===activeFilter;
    return catOk&&queryMatch(c.dataset.kw,q)});
  const totalPages=Math.max(1,Math.ceil(matched.length/PAGE_SIZE));
  currentPage=Math.min(Math.max(1,currentPage),totalPages);
  const start=(currentPage-1)*PAGE_SIZE;
  const pageCards=new Set(matched.slice(start,start+PAGE_SIZE));
  $$(".tool-card").forEach(c=>{c.style.display=pageCards.has(c)?"":"none"});
  $("#emptyMsg").style.display=matched.length?"none":"block";
  const nav=paginationNav();
  if(nav){
    nav.style.display="";
    const status=`<span class="page-status" role="status" aria-live="polite">${lang==="ar"?`الصفحة ${fmtNum(currentPage)} من ${fmtNum(totalPages)} — ${toolCountLabel(matched.length)}`:`Page ${currentPage} of ${totalPages} — ${toolCountLabel(matched.length)}`}</span>`;
    if(totalPages<=1){nav.innerHTML=status;}
    else{
      const nums=Array.from({length:totalPages},(_,i)=>i+1).map(p=>
        `<button type="button" class="page-btn${p===currentPage?" active":""}" data-page="${p}"${p===currentPage?' aria-current="page"':""} aria-label="${t("صفحة","Page")} ${fmtNum(p)}">${fmtNum(p)}</button>`).join("");
      nav.innerHTML=`<button type="button" class="page-btn page-nav" data-page="${currentPage-1}"${currentPage===1?" disabled":""} aria-label="${t("الصفحة السابقة","Previous page")}">${t("السابق","Previous")}</button>${nums}<button type="button" class="page-btn page-nav" data-page="${currentPage+1}"${currentPage===totalPages?" disabled":""} aria-label="${t("الصفحة التالية","Next page")}">${t("التالي","Next")}</button>${status}`;
    }
  }
}
$("#searchInput").addEventListener("input",()=>applyFilter(true));
(function(){const f=$("#filters");if(f&&!f.querySelector('[data-filter="favs"]')){const b=document.createElement("button");b.type="button";b.className="chip";b.dataset.filter="favs";b.setAttribute("aria-pressed","false");b.textContent="★ "+t("المفضلة","Favorites");f.appendChild(b)}})();
$("#filters").addEventListener("click",e=>{
  const b=e.target.closest("[data-filter]");if(!b)return;
  activeFilter=b.dataset.filter;
  $$("#filters .chip").forEach(c=>c.setAttribute("aria-pressed",c===b?"true":"false"));
  applyFilter(true);
  const grid=$("#toolGrid");
  if(grid){grid.style.scrollMarginTop="90px";const reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;grid.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"});}
});

/* "Choose this if…" for look-alike tools, instead of deleting indexed pages. */
const SIMILAR={
 bgremove:["لخلفية موحدة اللون اختر هذه؛ للأشخاص والمنتجات والخلفيات المعقدة جرّب إزالة الخلفية بالذكاء.","For a plain solid background choose this; for people, products and complex scenes try AI background removal.","aibg"],
 aibg:["للأشخاص والمنتجات والخلفيات المعقدة؛ لخلفية موحدة بسيطة الأداة العادية أسرع وأدق.","For people, products and complex scenes; for a simple solid background the plain tool is faster and sharper.","bgremove"],
 summarize:["تلخيص عربي وإنجليزي استخراجي سريع دون تحميل؛ للتلخيص التوليدي الإنجليزي جرّب النسخة بالذكاء.","Fast extractive Arabic/English summary with no download; for generative English summary try the AI version.","aisummarize"],
 aisummarize:["تلخيص توليدي إنجليزي فقط؛ للعربي أو دون تحميل جرّب التلخيص العادي.","Generative English only; for Arabic or no download try the plain summarizer.","summarize"],
 classify:["تصنيفات جاهزة من ألف صنف؛ بتصنيفات تختارها أنت جرّب CLIP.","Ready labels from a thousand classes; for your own labels try CLIP classify.","clipclass"],
 clipclass:["تصنيفات تختارها أنت؛ للتصنيف الجاهز السريع جرّب تصنيف الصورة.","Your own labels; for fast ready-made labels try image classification.","classify"],
 ocr:["نص مطبوع عربي وإنجليزي؛ لخط اليد الإنجليزي جرّب قارئ خط اليد.","Printed Arabic/English text; for English handwriting try the handwriting reader.","handwrite"],
 handwrite:["خط يد إنجليزي فقط؛ للنص المطبوع والعربي جرّب OCR.","English handwriting only; for printed and Arabic text try OCR.","ocr"]};
function injectSimilar(id){
  const old=$("#similarHint");if(old)old.remove();
  const s=SIMILAR[id];if(!s)return;
  const d=document.createElement("p");d.id="similarHint";d.className="similar-hint";
  d.innerHTML=`💡 ${lang==="ar"?s[0]:s[1]} <a href="${lang==="ar"?"/tools/":"/en/tools/"}${ROZSH_SLUGS[s[2]]}/">${t("افتح البديل ←","Open the alternative →")}</a>`;
  $("#wsDesc").after(d);
}
/* "Try with an example": feeds a generated sample image to the panel's file input. */
function injectExample(id){
  const panel=$("#panel-"+id);if(!panel||panel.querySelector(".example-btn"))return;
  const input=panel.querySelector('input[type="file"][accept*="image"]');if(!input)return;
  const b=document.createElement("button");b.type="button";b.className="btn small example-btn";
  b.textContent=t("جرّب بمثال جاهز","Try with a sample");
  b.addEventListener("click",()=>{
    const c=document.createElement("canvas");c.width=640;c.height=420;const x=c.getContext("2d");
    const g=x.createLinearGradient(0,0,640,420);g.addColorStop(0,"#38bdf8");g.addColorStop(1,"#fde68a");
    x.fillStyle=g;x.fillRect(0,0,640,420);
    x.fillStyle="#f59e0b";x.beginPath();x.arc(520,90,48,0,7);x.fill();
    x.fillStyle="#16a34a";x.beginPath();x.moveTo(0,420);x.lineTo(220,220);x.lineTo(430,420);x.fill();
    x.fillStyle="#15803d";x.beginPath();x.moveTo(260,420);x.lineTo(470,250);x.lineTo(640,420);x.fill();
    x.fillStyle="#fff";x.font="bold 44px sans-serif";x.textAlign="center";x.fillText("ROZSH",320,120);
    c.toBlob(blob=>{
      const f=new File([blob],"rozsh-sample.png",{type:"image/png"});
      try{const dt=new DataTransfer();dt.items.add(f);input.files=dt.files}catch(e){}
      input.dispatchEvent(new Event("change",{bubbles:true}));
    },"image/png");
  });
  input.closest(".field,div")?.appendChild(b);
}
function openTool(id){
  const tool=TOOLS.find(x=>x.id===id);if(!tool)return;
  if(window.ROZSH_TOOL===id&&!window.__rozshUseCounted){window.__rozshUseCounted=true;recordToolUse(id)}
  $("#wsTitle").textContent=lang==="ar"?tool.ar:tool.en;
  $("#wsDesc").textContent=lang==="ar"?tool.dar:tool.den;
  $$(".panel").forEach(p=>p.classList.toggle("active",p.id==="panel-"+id));
  $("#workspace").classList.add("open");
  injectSimilar(id);injectExample(id);
  if(!window.ROZSH_TOOL)$("#workspace").scrollIntoView({behavior:"smooth",block:"start"});
  if(id==="signature")initSignature();
}
$("#wsClose").addEventListener("click",()=>{if(window.ROZSH_TOOL){location.href=lang==="ar"?"/#tools":"/en/#tools";return}$("#workspace").classList.remove("open");$("#tools").scrollIntoView({behavior:"smooth"})});
function showMsg(el,text,ok){el.textContent=text;el.className="msg show "+(ok?"ok":"err")}
function fmtSize(n){if(n<1024)return n+" B";if(n<1048576)return (n/1024).toFixed(1)+" KB";return (n/1048576).toFixed(2)+" MB"}
async function copyText(txt,msgEl){
  try{await navigator.clipboard.writeText(txt);showMsg(msgEl,t("تم النسخ ✓","Copied ✓"),true)}
  catch(e){showMsg(msgEl,t("تعذّر النسخ التلقائي — انسخ يدويًا.","Auto-copy failed — copy manually."),false)}
}
function downloadBlob(blob,name){
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}

const L=(ar,en)=>`<span data-ar="${ar}" data-en="${en}">${lang==="ar"?ar:en}</span>`;
const drop=(id,accept,multiple,ar,en)=>`
 <label class="drop" tabindex="0"><b>${L(ar,en)}</b>
 <span data-ar="اضغط للاختيار من جهازك — لن يُرفع الملف لأي مكان" data-en="Tap to choose from your device — the file is never uploaded">${lang==="ar"?"اضغط للاختيار من جهازك — لن يُرفع الملف لأي مكان":"Tap to choose from your device — the file is never uploaded"}</span>
 <input type="file" id="${id}" accept="${accept}" ${multiple?"multiple":""}></label>
 <ul class="file-list" id="${id}List"></ul>`;
const imgResult=id=>`<div class="result" id="${id}Result"><img class="preview" id="${id}Preview" alt="">
 <div class="stats" id="${id}Stats"></div>
 <button class="btn" type="button" id="${id}Download">${L("تحميل النتيجة","Download result")}</button></div>
 <div class="msg" id="${id}Msg"></div>`;
$("#panels").innerHTML=`
<div class="panel" id="panel-compress">
 ${drop("cmpFile","image/*",false,"اختر صورة لضغطها","Choose an image to compress")}
 <div class="row">
  <div class="field"><label>${L("الجودة","Quality")}: <span id="cmpQVal">75</span>%</label>
   <input type="range" id="cmpQuality" min="10" max="95" value="75"></div>
  <div class="field"><label>${L("الصيغة الناتجة","Output format")}</label>
   <select id="cmpFormat"><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select></div>
 </div>
 <button class="btn" type="button" id="cmpBtn">${L("اضغط الصورة","Compress image")}</button>
 ${imgResult("cmp")}
</div>
<div class="panel" id="panel-convert">
 ${drop("cnvFile","image/*",false,"اختر صورة لتحويل صيغتها","Choose an image to convert")}
 <div class="field"><label>${L("حوّل إلى","Convert to")}</label>
  <select id="cnvFormat"><option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select></div>
 <button class="btn" type="button" id="cnvBtn">${L("حوّل الصورة","Convert image")}</button>
 ${imgResult("cnv")}
</div>
<div class="panel" id="panel-resize">
 ${drop("rszFile","image/*",false,"اختر صورة لتغيير أبعادها","Choose an image to resize")}
 <div class="row">
  <div class="field"><label>${L("العرض (بكسل)","Width (px)")}</label><input type="number" id="rszW" min="1"></div>
  <div class="field"><label>${L("الطول (بكسل)","Height (px)")}</label><input type="number" id="rszH" min="1"></div>
 </div>
 <div class="checks field"><label><input type="checkbox" id="rszLock" checked> ${L("الحفاظ على نسبة الأبعاد","Keep aspect ratio")}</label></div>
 <button class="btn" type="button" id="rszBtn">${L("غيّر الأبعاد","Resize")}</button>
 ${imgResult("rsz")}
</div>
<div class="panel" id="panel-crop">
 ${drop("crpFile","image/*",false,"اختر صورة لقصها","Choose an image to crop")}
 <div class="field"><label>${L("نسبة القص (من المنتصف)","Crop ratio (from center)")}</label>
  <select id="crpRatio">
   <option value="1" data-ar="مربع 1:1 — منشورات" data-en="Square 1:1 — posts">مربع 1:1 — منشورات</option>
   <option value="0.8">4:5</option><option value="1.7778">16:9</option>
   <option value="0.5625" data-ar="عمودي 9:16 — قصص" data-en="Vertical 9:16 — stories">عمودي 9:16 — قصص</option>
   <option value="1.91">1.91:1</option>
  </select></div>
 <button class="btn" type="button" id="crpBtn">${L("اقصص الصورة","Crop image")}</button>
 ${imgResult("crp")}
</div>
<div class="panel" id="panel-pdfmerge">
 ${drop("mrgFiles","application/pdf",true,"اختر ملفات PDF لدمجها بالترتيب","Choose PDF files to merge in order")}
 <button class="btn" type="button" id="mrgBtn">${L("ادمج وحمّل","Merge & download")}</button>
 <div class="msg" id="mrgMsg"></div>
</div>
<div class="panel" id="panel-pdfsplit">
 ${drop("splFile","application/pdf",false,"اختر ملف PDF لتقسيمه","Choose a PDF to split")}
 <div class="field"><label>${L("الصفحات المطلوبة — مثال: 1, 3-5, 8","Pages wanted — e.g. 1, 3-5, 8")}</label>
  <input type="text" id="splPages" dir="ltr" placeholder="1, 3-5"></div>
 <button class="btn" type="button" id="splBtn">${L("استخرج وحمّل","Extract & download")}</button>
 <div class="msg" id="splMsg"></div>
</div>
<div class="panel" id="panel-imgpdf">
 ${drop("ipdFiles","image/*",true,"اختر صورًا لتحويلها إلى PDF","Choose images to turn into PDF")}
 <div class="field"><label>${L("مقاس الصفحة","Page size")}</label>
  <select id="ipdSize">
   <option value="fit" data-ar="حسب مقاس كل صورة" data-en="Fit each image">حسب مقاس كل صورة</option>
   <option value="a4">A4</option></select></div>
 <button class="btn" type="button" id="ipdBtn">${L("أنشئ PDF وحمّله","Create & download PDF")}</button>
 <div class="msg" id="ipdMsg"></div>
</div>
<div class="panel" id="panel-pdfcompress">
 <p style="color:var(--muted)">${L("هذه الأداة قيد التجهيز. ضغط PDF بصدق دون إفساد الجودة أو تكبير الملف يحتاج معالجة أعمق، ولن نعرض زرًا يدّعي العمل قبل أن يعمل فعلًا. بقية أدوات PDF هنا تعمل الآن.","This tool is in preparation. Honest PDF compression without ruining quality or enlarging the file needs deeper processing, and we won't show a button pretending to work before it truly does. The other PDF tools here work now.")}</p>
</div>
<div class="panel" id="panel-qr">
 <div class="field"><label>${L("النص أو الرابط","Text or link")}</label>
  <input type="text" id="qrText" placeholder="https://example.com"></div>
 <div class="field"><label>${L("الحجم","Size")}: <span id="qrSizeVal">512</span>px</label>
  <input type="range" id="qrSize" min="256" max="1024" step="64" value="512"></div>
 <button class="btn" type="button" id="qrBtn">${L("أنشئ رمز QR","Generate QR code")}</button>
 <div class="result" id="qrResult"><div id="qrCanvasWrap"><canvas id="qrCanvas"></canvas></div>
  <div style="margin-top:14px"><button class="btn" type="button" id="qrDownload">${L("تحميل PNG","Download PNG")}</button></div></div>
 <div class="msg" id="qrMsg"></div>
</div>
<div class="panel" id="panel-password">
 <div class="field"><label>${L("الطول","Length")}: <span id="pwLenVal">16</span></label>
  <input type="range" id="pwLen" min="8" max="64" value="16"></div>
 <div class="checks field">
  <label><input type="checkbox" id="pwUpper" checked> A-Z</label>
  <label><input type="checkbox" id="pwLower" checked> a-z</label>
  <label><input type="checkbox" id="pwDigits" checked> 0-9</label>
  <label><input type="checkbox" id="pwSymbols" checked> !@#$%</label>
 </div>
 <div class="out-box"><input type="text" id="pwOut" readonly>
  <button class="btn" type="button" id="pwBtn">${L("توليد","Generate")}</button>
  <button class="btn ghost" type="button" id="pwCopy">${L("نسخ","Copy")}</button></div>
 <div class="stats" id="pwStats"></div>
 <div class="msg" id="pwMsg"></div>
</div>
<div class="panel" id="panel-whatsapp">
 <div class="row">
  <div class="field"><label>${L("رقم الجوال مع رمز الدولة","Phone with country code")}</label>
   <input type="tel" id="waPhone" dir="ltr" placeholder="+9665xxxxxxxx"></div>
  <div class="field"><label>${L("رسالة جاهزة (اختياري)","Ready message (optional)")}</label>
   <input type="text" id="waText" data-ph-ar="مرحبًا، أرغب بالاستفسار عن…" data-ph-en="Hello, I'd like to ask about…" placeholder=""></div>
 </div>
 <button class="btn" type="button" id="waBtn">${L("أنشئ الرابط","Create link")}</button>
 <div class="result" id="waResult"><div class="out-box"><input type="text" id="waOut" readonly>
  <button class="btn ghost" type="button" id="waCopy">${L("نسخ","Copy")}</button>
  <a class="btn" id="waOpen" href="#" target="_blank" rel="noopener">${L("فتح المحادثة","Open chat")}</a></div></div>
 <div class="msg" id="waMsg"></div>
</div>
<div class="panel" id="panel-signature">
 <div class="row">
  <div class="field"><label>${L("لون القلم","Pen color")}</label>
   <select id="sigColor"><option value="#111827" data-ar="أسود" data-en="Black">أسود</option>
   <option value="#1d4ed8" data-ar="أزرق" data-en="Blue">أزرق</option>
   <option value="#7c3aed" data-ar="بنفسجي" data-en="Purple">بنفسجي</option></select></div>
  <div class="field"><label>${L("سماكة القلم","Pen width")}</label>
   <input type="range" id="sigWidth" min="1" max="8" value="3"></div>
 </div>
 <canvas id="sigCanvas" width="1000" height="400"></canvas>
 <p style="color:var(--muted);font-size:.9rem">${L("ارسم بإصبعك أو الفأرة. الخلفية بيضاء عند التحميل لتناسب المستندات.","Draw with your finger or mouse. The downloaded background is white to suit documents.")}</p>
 <div style="display:flex;gap:10px;flex-wrap:wrap">
  <button class="btn" type="button" id="sigDownload">${L("تحميل التوقيع PNG","Download signature PNG")}</button>
  <button class="btn ghost" type="button" id="sigClear">${L("مسح","Clear")}</button>
 </div>
 <div class="msg" id="sigMsg"></div>
</div>
<div class="panel" id="panel-wordcount">
 <div class="field"><label>${L("الصق أو اكتب نصك","Paste or type your text")}</label>
  <textarea id="wcText" data-ph-ar="ابدأ الكتابة هنا…" data-ph-en="Start typing here…" placeholder=""></textarea></div>
 <div class="stats" id="wcStats"></div>
 <div style="display:flex;gap:10px;flex-wrap:wrap">
  <button class="btn ghost" type="button" id="wcCopy">${L("نسخ النص","Copy text")}</button>
  <button class="btn ghost" type="button" id="wcClear">${L("مسح","Clear")}</button>
 </div>
 <div class="msg" id="wcMsg"></div>
</div>`;
/* ---------- image tools ---------- */
const imgState={};
function listFiles(input,listId){
  const files=[...input.files];
  $("#"+listId).innerHTML=files.map(f=>`<li>${f.name.replace(/</g,"&lt;")} — ${fmtSize(f.size)}</li>`).join("");
  return files;
}
function loadImage(file){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file);const img=new Image();
    img.onload=()=>res(img);img.onerror=()=>rej(new Error("bad image"));img.src=url;
  });
}
async function pickImage(key,inputId){
  const input=$("#"+inputId);const files=listFiles(input,inputId+"List");
  if(!files.length){delete imgState[key];return}
  try{imgState[key]={file:files[0],img:await loadImage(files[0])}}
  catch(e){delete imgState[key]}
  if(key==="rsz"&&imgState.rsz){$("#rszW").value=imgState.rsz.img.naturalWidth;$("#rszH").value=imgState.rsz.img.naturalHeight}
}
[["cmp","cmpFile"],["cnv","cnvFile"],["rsz","rszFile"],["crp","crpFile"]].forEach(([k,id])=>{
  $("#"+id).addEventListener("change",()=>pickImage(k,id));
});
function canvasBlob(canvas,mime,q){
  return new Promise(res=>canvas.toBlob(res,mime,q));
}
async function runImageTool(key,draw,mime,quality,outName){
  const msg=$("#"+key+"Msg");const st=imgState[key];
  if(!st){showMsg(msg,t("اختر صورة أولًا.","Choose an image first."),false);return}
  try{
    const canvas=document.createElement("canvas");draw(canvas,st.img);
    const blob=await canvasBlob(canvas,mime,quality);
    if(!blob)throw new Error("encode");
    st.outBlob=blob;st.outName=outName;
    $("#"+key+"Preview").src=URL.createObjectURL(blob);
    const saving=st.file.size?Math.round((1-blob.size/st.file.size)*100):0;
    $("#"+key+"Stats").innerHTML=`
      <div class="stat"><b>${fmtSize(st.file.size)}</b><span>${t("الحجم الأصلي","Original size")}</span></div>
      <div class="stat"><b>${fmtSize(blob.size)}</b><span>${t("الحجم الجديد","New size")}</span></div>
      <div class="stat"><b>${canvas.width}×${canvas.height}</b><span>${t("الأبعاد","Dimensions")}</span></div>
      <div class="stat"><b>${saving>0?"−"+saving+"%":saving+"%"}</b><span>${t("التوفير","Saving")}</span></div>`;
    $("#"+key+"Result").classList.add("show");
    showMsg(msg,t("تمت المعالجة على جهازك ✓ راجع النتيجة ثم حمّلها.","Processed on your device ✓ Review, then download."),true);
  }catch(e){showMsg(msg,t("تعذّرت معالجة هذه الصورة. جرّب صورة أخرى.","Could not process this image. Try another."),false)}
}
function drawFull(canvas,img,w,h,whiteBg){
  canvas.width=w;canvas.height=h;const ctx=canvas.getContext("2d");
  if(whiteBg){ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h)}
  ctx.drawImage(img,0,0,w,h);
}
const extOf=m=>m==="image/png"?"png":m==="image/webp"?"webp":"jpg";
$("#cmpQuality").addEventListener("input",e=>$("#cmpQVal").textContent=e.target.value);
$("#cmpBtn").addEventListener("click",()=>{
  const mime=$("#cmpFormat").value;
  runImageTool("cmp",(c,img)=>drawFull(c,img,img.naturalWidth,img.naturalHeight,mime==="image/jpeg"),
    mime,$("#cmpQuality").value/100,"rozsh-compressed."+extOf(mime));
});
$("#cnvBtn").addEventListener("click",()=>{
  const mime=$("#cnvFormat").value;
  runImageTool("cnv",(c,img)=>drawFull(c,img,img.naturalWidth,img.naturalHeight,mime==="image/jpeg"),
    mime,0.92,"rozsh-converted."+extOf(mime));
});
let rszRatio=1;
$("#rszW").addEventListener("input",e=>{
  if($("#rszLock").checked&&imgState.rsz){const r=imgState.rsz.img.naturalHeight/imgState.rsz.img.naturalWidth;
    $("#rszH").value=Math.max(1,Math.round(e.target.value*r))}
});
$("#rszH").addEventListener("input",e=>{
  if($("#rszLock").checked&&imgState.rsz){const r=imgState.rsz.img.naturalWidth/imgState.rsz.img.naturalHeight;
    $("#rszW").value=Math.max(1,Math.round(e.target.value*r))}
});
$("#rszBtn").addEventListener("click",()=>{
  const w=parseInt($("#rszW").value),h=parseInt($("#rszH").value);
  if(!w||!h||w<1||h<1){showMsg($("#rszMsg"),t("أدخل أبعادًا صحيحة.","Enter valid dimensions."),false);return}
  runImageTool("rsz",(c,img)=>drawFull(c,img,w,h,false),"image/png",undefined,"rozsh-resized.png");
});
$("#crpBtn").addEventListener("click",()=>{
  const ratio=parseFloat($("#crpRatio").value);
  runImageTool("crp",(c,img)=>{
    const iw=img.naturalWidth,ih=img.naturalHeight;let sw=iw,sh=iw/ratio;
    if(sh>ih){sh=ih;sw=ih*ratio}
    c.width=Math.round(sw);c.height=Math.round(sh);
    c.getContext("2d").drawImage(img,(iw-sw)/2,(ih-sh)/2,sw,sh,0,0,c.width,c.height);
  },"image/png",undefined,"rozsh-cropped.png");
});
["cmp","cnv","rsz","crp"].forEach(k=>{
  $("#"+k+"Download").addEventListener("click",()=>{
    if(imgState[k]&&imgState[k].outBlob)downloadBlob(imgState[k].outBlob,imgState[k].outName);
  });
});

/* ---------- PDF tools (pdf-lib via CDN) ---------- */

/* Lazy-load heavy CDN libraries only when a tool actually needs them. */
const ROZSH_LIB_URLS={pdf:"https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js",qr:"https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js"};
const rozshLibPromises={};
window.ROZSH_loadLib=function(key){
  if(key==="pdf"&&window.PDFLib)return Promise.resolve(true);
  if(key==="qr"&&window.QRCode)return Promise.resolve(true);
  if(rozshLibPromises[key])return rozshLibPromises[key];
  const p=new Promise(resolve=>{
    const s=document.createElement("script");
    s.src=ROZSH_LIB_URLS[key];s.async=true;
    s.onload=()=>resolve(key==="pdf"?!!window.PDFLib:!!window.QRCode);
    s.onerror=()=>{delete rozshLibPromises[key];s.remove();resolve(false)};
    document.head.appendChild(s);
  });
  rozshLibPromises[key]=p;
  p.then(ok=>{if(!ok&&rozshLibPromises[key]===p)delete rozshLibPromises[key]});
  return p;
};
async function pdfLibReady(msgEl){
  showMsg(msgEl,t("جارٍ تحميل مكتبة PDF…","Loading the PDF library…"),true);
  if(await window.ROZSH_loadLib("pdf"))return true;
  showMsg(msgEl,t("تعذّر تحميل مكتبة PDF. تحقق من اتصالك وحاول مجددًا.","Could not load the PDF library. Check your connection and try again."),false);
  return false;
}
$("#mrgFiles").addEventListener("change",e=>listFiles(e.target,"mrgFilesList"));
$("#splFile").addEventListener("change",e=>listFiles(e.target,"splFileList"));
$("#ipdFiles").addEventListener("change",e=>listFiles(e.target,"ipdFilesList"));
$("#mrgBtn").addEventListener("click",async()=>{
  const msg=$("#mrgMsg");if(!await pdfLibReady(msg))return;
  const files=[...$("#mrgFiles").files];
  if(files.length<2){showMsg(msg,t("اختر ملفين على الأقل للدمج.","Choose at least two files to merge."),false);return}
  try{
    const {PDFDocument}=window.PDFLib;const out=await PDFDocument.create();
    for(const f of files){
      const src=await PDFDocument.load(await f.arrayBuffer());
      (await out.copyPages(src,src.getPageIndices())).forEach(p=>out.addPage(p));
    }
    downloadBlob(new Blob([await out.save()],{type:"application/pdf"}),"rozsh-merged.pdf");
    showMsg(msg,t("تم الدمج والتحميل ✓","Merged and downloaded ✓"),true);
  }catch(e){showMsg(msg,t("تعذّر دمج أحد الملفات — قد يكون محميًا أو تالفًا.","Could not merge a file — it may be protected or damaged."),false)}
});
function parsePages(str,total){
  const set=new Set();
  for(const part of str.split(",")){
    const p=part.trim();if(!p)continue;
    const m=p.match(/^(\d+)\s*-\s*(\d+)$/);
    if(m){let a=+m[1],b=+m[2];if(a>b)[a,b]=[b,a];
      for(let i=a;i<=b;i++)if(i>=1&&i<=total)set.add(i-1);}
    else if(/^\d+$/.test(p)){const n=+p;if(n>=1&&n<=total)set.add(n-1)}
    else return null;
  }
  return [...set].sort((a,b)=>a-b);
}
$("#splBtn").addEventListener("click",async()=>{
  const msg=$("#splMsg");if(!await pdfLibReady(msg))return;
  const file=$("#splFile").files[0];
  if(!file){showMsg(msg,t("اختر ملف PDF أولًا.","Choose a PDF first."),false);return}
  try{
    const {PDFDocument}=window.PDFLib;
    const src=await PDFDocument.load(await file.arrayBuffer());
    const pages=parsePages($("#splPages").value,src.getPageCount());
    if(!pages||!pages.length){showMsg(msg,t("أدخل صفحات صحيحة ضمن نطاق الملف، مثال: 1, 3-5","Enter valid pages within the file, e.g. 1, 3-5"),false);return}
    const out=await PDFDocument.create();
    (await out.copyPages(src,pages)).forEach(p=>out.addPage(p));
    downloadBlob(new Blob([await out.save()],{type:"application/pdf"}),"rozsh-pages.pdf");
    showMsg(msg,t("تم استخراج الصفحات والتحميل ✓","Pages extracted and downloaded ✓"),true);
  }catch(e){showMsg(msg,t("تعذّرت قراءة الملف — قد يكون محميًا أو تالفًا.","Could not read the file — it may be protected or damaged."),false)}
});
$("#ipdBtn").addEventListener("click",async()=>{
  const msg=$("#ipdMsg");if(!await pdfLibReady(msg))return;
  const files=[...$("#ipdFiles").files];
  if(!files.length){showMsg(msg,t("اختر صورة واحدة على الأقل.","Choose at least one image."),false);return}
  try{
    const {PDFDocument}=window.PDFLib;const out=await PDFDocument.create();
    const a4=$("#ipdSize").value==="a4";
    for(const f of files){
      const img=await loadImage(f);
      const canvas=document.createElement("canvas");
      drawFull(canvas,img,img.naturalWidth,img.naturalHeight,true);
      const jpg=await canvasBlob(canvas,"image/jpeg",0.92);
      const embedded=await out.embedJpg(await jpg.arrayBuffer());
      if(a4){
        const page=out.addPage([595.28,841.89]);
        const scale=Math.min(595.28/img.naturalWidth,841.89/img.naturalHeight);
        const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
        page.drawImage(embedded,{x:(595.28-w)/2,y:(841.89-h)/2,width:w,height:h});
      }else{
        const page=out.addPage([img.naturalWidth,img.naturalHeight]);
        page.drawImage(embedded,{x:0,y:0,width:img.naturalWidth,height:img.naturalHeight});
      }
    }
    downloadBlob(new Blob([await out.save()],{type:"application/pdf"}),"rozsh-images.pdf");
    showMsg(msg,t("تم إنشاء PDF والتحميل ✓","PDF created and downloaded ✓"),true);
  }catch(e){showMsg(msg,t("تعذّر تحويل إحدى الصور. جرّب صور JPG أو PNG.","Could not convert an image. Try JPG or PNG images."),false)}
});
/* ---------- QR ---------- */
$("#qrSize").addEventListener("input",e=>$("#qrSizeVal").textContent=e.target.value);
$("#qrBtn").addEventListener("click",async()=>{
  const msg=$("#qrMsg");const text=$("#qrText").value.trim();
  if(!text){showMsg(msg,t("أدخل نصًا أو رابطًا أولًا.","Enter text or a link first."),false);return}
  showMsg(msg,t("جارٍ تحميل مكتبة QR…","Loading the QR library…"),true);
  if(!await window.ROZSH_loadLib("qr")){showMsg(msg,t("تعذّر تحميل مكتبة QR. تحقق من اتصالك وحاول مجددًا.","Could not load the QR library. Check your connection and try again."),false);return}
  try{
    await window.QRCode.toCanvas($("#qrCanvas"),text,{width:+$("#qrSize").value,margin:2});
    $("#qrResult").classList.add("show");
    showMsg(msg,t("تم إنشاء الرمز على جهازك ✓","Code created on your device ✓"),true);
  }catch(e){showMsg(msg,t("النص طويل جدًا على رمز QR واحد. قصّره وحاول مجددًا.","Text is too long for one QR code. Shorten it and retry."),false)}
});
$("#qrDownload").addEventListener("click",()=>{
  $("#qrCanvas").toBlob(b=>{if(b)downloadBlob(b,"rozsh-qr.png")},"image/png");
});
/* ---------- password ---------- */
$("#pwLen").addEventListener("input",e=>$("#pwLenVal").textContent=e.target.value);
function genPassword(){
  const msg=$("#pwMsg");let pool="";
  if($("#pwUpper").checked)pool+="ABCDEFGHJKLMNPQRSTUVWXYZ";
  if($("#pwLower").checked)pool+="abcdefghijkmnpqrstuvwxyz";
  if($("#pwDigits").checked)pool+="23456789";
  if($("#pwSymbols").checked)pool+="!@#$%^&*()-_=+";
  if(!pool){showMsg(msg,t("اختر نوعًا واحدًا على الأقل من الأحرف.","Select at least one character type."),false);return}
  const len=+$("#pwLen").value;const buf=new Uint32Array(len);
  crypto.getRandomValues(buf);
  const pw=[...buf].map(n=>pool[n%pool.length]).join("");
  $("#pwOut").value=pw;
  const bits=Math.round(len*Math.log2(pool.length));
  const strength=bits>=90?t("قوية جدًا","Very strong"):bits>=65?t("قوية","Strong"):bits>=45?t("متوسطة","Medium"):t("ضعيفة","Weak");
  $("#pwStats").innerHTML=`<div class="stat"><b>${strength}</b><span>${t("القوة التقديرية","Estimated strength")}</span></div>
   <div class="stat"><b>${bits}</b><span>${t("بت من العشوائية","bits of entropy")}</span></div>`;
  showMsg(msg,t("وُلّدت على جهازك ولم تُرسل لأي مكان ✓","Generated on your device, sent nowhere ✓"),true);
}
$("#pwBtn").addEventListener("click",genPassword);
$("#pwCopy").addEventListener("click",()=>{
  if($("#pwOut").value)copyText($("#pwOut").value,$("#pwMsg"));
});
/* ---------- WhatsApp link ---------- */
$("#waBtn").addEventListener("click",()=>{
  const msg=$("#waMsg");
  const phone=$("#waPhone").value.replace(/[^\d]/g,"");
  if(phone.length<8){showMsg(msg,t("أدخل رقمًا صحيحًا مع رمز الدولة، مثال: +9665xxxxxxxx","Enter a valid number with country code, e.g. +9665xxxxxxxx"),false);return}
  const text=$("#waText").value.trim();
  const url="https://wa.me/"+phone+(text?"?text="+encodeURIComponent(text):"");
  $("#waOut").value=url;$("#waOpen").href=url;
  $("#waResult").classList.add("show");
  showMsg(msg,t("تم إنشاء الرابط ✓","Link created ✓"),true);
});
$("#waCopy").addEventListener("click",()=>copyText($("#waOut").value,$("#waMsg")));
/* ---------- signature ---------- */
let sigReady=false,sigDrawing=false,sigLast=null;
function initSignature(){
  const canvas=$("#sigCanvas");const ctx=canvas.getContext("2d");
  if(!sigReady){
    ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.lineCap="round";ctx.lineJoin="round";sigReady=true;
  }
  if(canvas.dataset.bound)return;canvas.dataset.bound="1";
  const pos=e=>{
    const r=canvas.getBoundingClientRect();
    return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};
  };
  canvas.addEventListener("pointerdown",e=>{
    sigDrawing=true;sigLast=pos(e);canvas.setPointerCapture(e.pointerId);
    ctx.strokeStyle=$("#sigColor").value;ctx.lineWidth=$("#sigWidth").value*2.2;
    ctx.beginPath();ctx.moveTo(sigLast.x,sigLast.y);ctx.lineTo(sigLast.x+0.1,sigLast.y+0.1);ctx.stroke();
  });
  canvas.addEventListener("pointermove",e=>{
    if(!sigDrawing)return;const p=pos(e);
    ctx.strokeStyle=$("#sigColor").value;ctx.lineWidth=$("#sigWidth").value*2.2;
    ctx.beginPath();ctx.moveTo(sigLast.x,sigLast.y);ctx.lineTo(p.x,p.y);ctx.stroke();sigLast=p;
  });
  ["pointerup","pointercancel"].forEach(ev=>canvas.addEventListener(ev,()=>sigDrawing=false));
}
$("#sigClear").addEventListener("click",()=>{
  const canvas=$("#sigCanvas");const ctx=canvas.getContext("2d");
  ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
  showMsg($("#sigMsg"),t("تم المسح.","Cleared."),true);
});
$("#sigDownload").addEventListener("click",()=>{
  $("#sigCanvas").toBlob(b=>{
    if(b){downloadBlob(b,"rozsh-signature.png");
      showMsg($("#sigMsg"),t("تم تحميل التوقيع ✓","Signature downloaded ✓"),true)}
  },"image/png");
});
/* ---------- word counter ---------- */
function updateWordCount(){
  const text=$("#wcText").value;
  const words=(text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]).length;
  const chars=text.length;
  const noSpaces=text.replace(/\s/g,"").length;
  const sentences=(text.match(/[^.!؟?…]+[.!؟?…]+/g)||[]).length;
  const lines=text?text.split(/\n/).length:0;
  const mins=words?Math.max(1,Math.round(words/200)):0;
  const stat=(v,ar,en)=>`<div class="stat"><b>${v}</b><span>${t(ar,en)}</span></div>`;
  $("#wcStats").innerHTML=
    stat(words,"كلمة","words")+stat(chars,"حرف مع المسافات","characters")+
    stat(noSpaces,"حرف دون مسافات","chars, no spaces")+stat(sentences,"جملة","sentences")+
    stat(lines,"سطر","lines")+stat(mins,t("دقيقة قراءة","min read"),"min read");
}
$("#wcText").addEventListener("input",updateWordCount);
$("#wcClear").addEventListener("click",()=>{$("#wcText").value="";updateWordCount()});
$("#wcCopy").addEventListener("click",()=>{
  if($("#wcText").value)copyText($("#wcText").value,$("#wcMsg"));
});
/* ---------- contact ---------- */
(function(){const cc=$("#contactCopy");if(!cc)return;cc.addEventListener("click",()=>{
  const v=$("#contactText").value.trim();
  if(!v){showMsg($("#contactMsg"),t("اكتب رسالتك أولًا.","Write your message first."),false);return}
  location.href="mailto:info@rozsh.com?subject="+encodeURIComponent("ROZSH")+"&body="+encodeURIComponent(v);
})})();
/* ---------- language / theme / mode ---------- */
function applyLang(){
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==="ar"?"rtl":"ltr";
  document.title=window.ROZSH_TITLE||(lang==="ar"?"ROZSH — أدواتك الذكية بخصوصية كاملة":"ROZSH — Smart tools, fully private");
  $$("[data-ar]").forEach(el=>{el.textContent=lang==="ar"?el.dataset.ar:el.dataset.en});
  $$("[data-ph-ar]").forEach(el=>{el.placeholder=lang==="ar"?el.dataset.phAr:el.dataset.phEn});
  $$("[data-set-lang]").forEach(b=>b.classList.toggle("active",b.dataset.setLang===lang));
  renderCards();updateWordCount();
  const active=$(".panel.active");
  if(active&&$("#workspace").classList.contains("open")){
    const tool=TOOLS.find(x=>"panel-"+x.id===active.id);
    if(tool){$("#wsTitle").textContent=lang==="ar"?tool.ar:tool.en;
      $("#wsDesc").textContent=lang==="ar"?tool.dar:tool.den}
  }
}
$$("[data-set-lang]").forEach(b=>b.addEventListener("click",()=>{const target=b.dataset.setLang;if(target===lang)return;if(window.ROZSH_ALT_URL){localStorage.setItem("rozsh-lang",target);location.href=window.ROZSH_ALT_URL;return}lang=target;localStorage.setItem("rozsh-lang",lang);applyLang();}));
function applyTheme(name){
  document.documentElement.dataset.theme=name;
  localStorage.setItem("rozsh-theme",name);
  $$("[data-set-theme]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.setTheme===name?"true":"false"));
}
$$("[data-set-theme]").forEach(b=>b.addEventListener("click",()=>applyTheme(b.dataset.setTheme)));
function applyMode(mode){
  document.documentElement.dataset.mode=mode;
  document.documentElement.style.backgroundColor=mode==="light"?"#f5f4fb":"#0b0a14";
  document.documentElement.style.colorScheme=mode;
  const tc=document.querySelector('meta[name="theme-color"]');if(tc)tc.content=mode==="light"?"#f5f4fb":"#0b0a14";
  localStorage.setItem("rozsh-mode",mode);
  const mic=$("#modeBtn .mode-ic");if(mic)mic.textContent=mode==="dark"?"☀️":"🌙";
  const isEn=document.documentElement.lang==="en";
  const label=mode==="dark"?(isEn?"Switch to light mode":"التبديل إلى الوضع النهاري"):(isEn?"Switch to dark mode":"التبديل إلى الوضع الليلي");
  $$("[data-mode-toggle]").forEach(btn=>{
    btn.setAttribute("aria-label",label);
    btn.setAttribute("aria-pressed",mode==="dark"?"true":"false");
    if(btn.id==="modeToggleBtn")btn.title=label;
  });
}
$$("[data-mode-toggle]").forEach(btn=>btn.addEventListener("click",()=>{
  applyMode(document.documentElement.dataset.mode==="dark"?"light":"dark");
}));
applyTheme(localStorage.getItem("rozsh-theme")||"violet");
applyMode(localStorage.getItem("rozsh-mode")||"dark");
requestAnimationFrame(()=>document.documentElement.classList.add("mode-ready"));
$("#year").textContent=2027;
applyLang();
genPassword();
if(window.ROZSH_TOOL)openTool(window.ROZSH_TOOL);

const menuBtn=$("#menuBtn"),navLinks=$("#navLinks");
if(menuBtn&&navLinks){menuBtn.addEventListener("click",()=>{const open=navLinks.classList.toggle("open");menuBtn.setAttribute("aria-expanded",open);menuBtn.textContent=open?"✕":"☰"});
navLinks.addEventListener("click",e=>{if(e.target.closest("a")){navLinks.classList.remove("open");menuBtn.setAttribute("aria-expanded","false");menuBtn.textContent="☰"}})}

const paletteBtn=$("#paletteBtn"),palettePop=$("#palettePop");
if(paletteBtn&&palettePop){paletteBtn.addEventListener("click",e=>{e.stopPropagation();const open=palettePop.classList.toggle("open");paletteBtn.setAttribute("aria-expanded",open)});
palettePop.addEventListener("click",()=>{palettePop.classList.remove("open");paletteBtn.setAttribute("aria-expanded","false")});
document.addEventListener("click",e=>{if(!e.target.closest(".palette-wrap")){palettePop.classList.remove("open");paletteBtn.setAttribute("aria-expanded","false")}})}

/* ROZSH extras: image viewer, scroll reveal, language-aware footer links */
(function(){
 var lb=document.createElement('div');lb.className='lightbox';lb.setAttribute('role','dialog');lb.setAttribute('aria-label','Image viewer');
 lb.innerHTML='<button type="button" aria-label="Close">✕</button><img alt="">';document.body.appendChild(lb);
 var limg=lb.querySelector('img');
 function close(){lb.classList.remove('open');limg.removeAttribute('src')}
 lb.addEventListener('click',function(e){if(e.target===lb||e.target.tagName==='BUTTON')close()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
 document.addEventListener('click',function(e){var im=e.target.closest('img.preview,.hero-logo img');if(im&&im.src){limg.src=im.src;lb.classList.add('open')}});
 var els=document.querySelectorAll('section,.tool-card,.ai-card,.ad-slot');
 if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.08});
  els.forEach(function(el){el.classList.add('reveal');io.observe(el)})}
 function fixLinks(){var en=document.documentElement.lang==='en';
  document.querySelectorAll('[data-href-ar]').forEach(function(a){a.href=en?a.dataset.hrefEn:a.dataset.hrefAr})}
 fixLinks();new MutationObserver(fixLinks).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();

/* Back to top button (NOVISTA-style, all pages) */
(function(){
 if(document.querySelector('.to-top'))return;
 var b=document.createElement('button');b.type='button';b.className='to-top';b.textContent='↑';
 var en=document.documentElement.lang==='en';
 b.setAttribute('aria-label',en?'Back to top':'الصعود للأعلى');b.title=en?'Back to top':'الصعود للأعلى';
 document.body.appendChild(b);
 function onScroll(){b.classList.toggle('show',window.scrollY>420)}
 window.addEventListener('scroll',onScroll,{passive:true});onScroll();
 b.addEventListener('click',function(){
   var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});
 });
})();

/* Google readiness: skip link, labelled direct advertisement, privacy/ad information.
   The direct NOVISTA advertisement is a static link; no analytics or advertising cookies are loaded by this code. */
(function(){
 if(window.__rozshGoogleReady)return;window.__rozshGoogleReady=true;
 var en=document.documentElement.lang==='en';
 var main=document.querySelector('main');
 if(main){
   if(!main.id)main.id='main-content';
   if(!main.hasAttribute('tabindex'))main.setAttribute('tabindex','-1');
   var skip=document.createElement('a');skip.className='skip-link';skip.href='#'+main.id;
   skip.textContent=en?'Skip to main content':'تخطَّ إلى المحتوى الرئيسي';
   document.body.insertBefore(skip,document.body.firstChild);
 }
 document.querySelectorAll('.ad-slot').forEach(function(slot){
   slot.setAttribute('role','complementary');
   slot.setAttribute('aria-label',en?'Advertisement: NOVISTA App Studio':'إعلان: NOVISTA App Studio');
   slot.dataset.adStatus='sponsored-direct';
 });
 var footer=document.querySelector('footer .wrap')||document.querySelector('footer');
 if(!footer||document.querySelector('.privacy-settings-btn'))return;
 var p=document.createElement('p');
 var btn=document.createElement('button');btn.type='button';btn.className='privacy-settings-btn';
 btn.textContent=en?'Privacy & ad information':'معلومات الخصوصية والإعلانات';
 btn.setAttribute('aria-haspopup','dialog');
 var about=document.createElement('a');about.href=en?'/en/about/':'/about/';
 about.textContent=en?'About ROZSH':'من نحن';about.style.fontWeight='800';about.style.marginInlineEnd='14px';
 p.appendChild(about);p.appendChild(btn);footer.appendChild(p);
 var dlg=document.createElement('dialog');dlg.className='privacy-dialog';
 dlg.setAttribute('aria-labelledby','rozshPrivacyDialogTitle');
 dlg.innerHTML=en
  ?'<h2 id="rozshPrivacyDialogTitle">Privacy &amp; ad information</h2><p>ROZSH shows a clearly labelled direct advertisement for NOVISTA App Studio. It is a static link: ROZSH does not use it to set advertising cookies or track you, and Google AdSense advertising is not active yet.</p><p>The site stores preferences such as language, theme and light/dark mode, and some tools may store drafts or scores, in your browser’s local storage on your device. You can delete this site data in your browser settings.</p><p>If Google AdSense is enabled in the future, Google and its partners may use cookies and identifiers as described in our <a href="/en/privacy/">Privacy Policy</a>. You will be able to control ad personalisation in <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>. Visitors in the EEA, UK and Switzerland will be asked through a Google-certified consent platform before personalised ads are served there.</p><button type="button" class="privacy-close">Close</button>'
  :'<h2 id="rozshPrivacyDialogTitle">معلومات الخصوصية والإعلانات</h2><p>يعرض ROZSH إعلانًا مباشرًا موسومًا بوضوح لـNOVISTA App Studio. وهو رابط ثابت لا يستخدمه ROZSH لوضع ملفات تعريف ارتباط إعلانية أو تتبعك، وإعلانات Google AdSense غير مفعّلة بعد.</p><p>يحفظ الموقع تفضيلات مثل اللغة والثيم والوضع الليلي/النهاري، وقد تحفظ بعض الأدوات مسودات أو نتائج، في التخزين المحلي لمتصفحك على جهازك. يمكنك حذف بيانات هذا الموقع من إعدادات متصفحك.</p><p>إذا فُعّلت إعلانات Google AdSense مستقبلًا، فقد تستخدم Google وشركاؤها ملفات تعريف ارتباط ومعرّفات كما هو موضح في <a href="/privacy/">سياسة الخصوصية</a>، وستتمكن من التحكم في تخصيص الإعلانات من <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">إعدادات إعلانات Google</a>. وسيُطلب اختيار زوار المنطقة الاقتصادية الأوروبية والمملكة المتحدة وسويسرا عبر منصة موافقة معتمدة من Google قبل عرض إعلانات مخصصة هناك.</p><button type="button" class="privacy-close">إغلاق</button>';
 document.body.appendChild(dlg);
 var close=dlg.querySelector('.privacy-close');
 btn.addEventListener('click',function(){
   if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');
   close.focus();
 });
 close.addEventListener('click',function(){dlg.close();btn.focus()});
 dlg.addEventListener('click',function(e){if(e.target===dlg){dlg.close();btn.focus()}});
})();
