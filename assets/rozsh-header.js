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
