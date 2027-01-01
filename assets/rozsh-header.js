"use strict";
/* Shared ROZSH top bar behaviour for pages that do not load the full tools script
   (privacy / terms / contact / 404). Mirrors assets/rozsh.js header behaviour. */
(function(){
  var lang=window.ROZSH_LANG||document.documentElement.lang||"ar";
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==="ar"?"rtl":"ltr";
  function store(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function read(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function applyTheme(name){
    document.documentElement.dataset.theme=name;store("rozsh-theme",name);
    document.querySelectorAll("[data-set-theme]").forEach(function(b){
      b.setAttribute("aria-pressed",b.dataset.setTheme===name?"true":"false")});
  }
  function applyMode(mode){
    document.documentElement.dataset.mode=mode;store("rozsh-mode",mode);
    document.documentElement.style.backgroundColor=mode==="light"?"#f5f4fb":"#0b0a14";
    document.documentElement.style.colorScheme=mode;
    var tc=document.querySelector('meta[name="theme-color"]');if(tc)tc.content=mode==="light"?"#f5f4fb":"#0b0a14";
    var ic=document.querySelector("#modeBtn .mode-ic");
    if(ic)ic.textContent=mode==="dark"?"☀️":"🌙";
    var label=mode==="dark"?(lang==="en"?"Switch to light mode":"التبديل إلى الوضع النهاري"):(lang==="en"?"Switch to dark mode":"التبديل إلى الوضع الليلي");
    document.querySelectorAll("[data-mode-toggle]").forEach(function(btn){
      btn.setAttribute("aria-label",label);
      btn.setAttribute("aria-pressed",mode==="dark"?"true":"false");
      if(btn.id==="modeToggleBtn")btn.title=label;
    });
  }
  document.querySelectorAll("[data-set-lang]").forEach(function(b){
    b.classList.toggle("active",b.dataset.setLang===lang);
    b.addEventListener("click",function(){
      if(b.dataset.setLang===lang)return;
      store("rozsh-lang",b.dataset.setLang);
      if(window.ROZSH_ALT_URL)location.href=window.ROZSH_ALT_URL;
    });
  });
  document.querySelectorAll("[data-set-theme]").forEach(function(b){
    b.addEventListener("click",function(){applyTheme(b.dataset.setTheme)});
  });
  document.querySelectorAll("[data-mode-toggle]").forEach(function(btn){
    btn.addEventListener("click",function(){
      applyMode(document.documentElement.dataset.mode==="dark"?"light":"dark");
    });
  });
  var menuBtn=document.getElementById("menuBtn"),navLinks=document.getElementById("navLinks");
  if(menuBtn&&navLinks){
    menuBtn.addEventListener("click",function(){
      var open=navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded",open);
      menuBtn.textContent=open?"✕":"☰";
    });
    navLinks.addEventListener("click",function(e){
      if(e.target.closest("a")){
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded","false");
        menuBtn.textContent="☰";
      }
    });
  }
  var paletteBtn=document.getElementById("paletteBtn"),palettePop=document.getElementById("palettePop");
  if(paletteBtn&&palettePop){
    paletteBtn.addEventListener("click",function(e){
      e.stopPropagation();
      var open=palettePop.classList.toggle("open");
      paletteBtn.setAttribute("aria-expanded",open);
    });
    palettePop.addEventListener("click",function(){
      palettePop.classList.remove("open");
      paletteBtn.setAttribute("aria-expanded","false");
    });
    document.addEventListener("click",function(e){
      if(!e.target.closest(".palette-wrap")){
        palettePop.classList.remove("open");
        paletteBtn.setAttribute("aria-expanded","false");
      }
    });
  }
  var year=document.getElementById("year");
  if(year)year.textContent=2027;
  applyTheme(read("rozsh-theme")||"violet");
  applyMode(read("rozsh-mode")||"dark");
  requestAnimationFrame(function(){document.documentElement.classList.add("mode-ready")});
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
