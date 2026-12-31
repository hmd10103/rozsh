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
    var ic=document.querySelector("#modeBtn .mode-ic");
    if(ic)ic.textContent=mode==="dark"?"☀️":"🌙";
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
  var modeBtn=document.getElementById("modeBtn");
  if(modeBtn)modeBtn.addEventListener("click",function(){
    applyMode(document.documentElement.dataset.mode==="dark"?"light":"dark");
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
})();
