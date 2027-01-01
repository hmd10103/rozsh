/* PWA: service worker + compact top install banner below header + homepage install card.
   Adapted from NOVISTA's published code for ROZSH. */
(function () {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js").catch(function () {});
    });
  }
  var standalone = window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  var card = document.getElementById("pwa-card");
  if (standalone) { if (card) card.remove(); return; }
  var KEY = "rozsh-pwa-dismissed";
  function dismissedRecently() {
    try {
      var t = parseInt(localStorage.getItem(KEY) || "0", 10);
      return t && (Date.now() - t) < 14 * 24 * 60 * 60 * 1000;
    } catch (e) { return false; }
  }
  var ua = navigator.userAgent || "";
  var iosSafari = /iPhone|iPad|iPod/.test(ua) && /Safari/.test(ua) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  var deferred = null, bar = null;
  function isEn() { return document.documentElement.lang === "en"; }
  function texts(ios) {
    if (isEn()) return ios
      ? { t: "Install the ROZSH app", s: "Share \u2192 Add to Home Screen", go: null, x: "Close" }
      : { t: "Install the ROZSH app", s: "On your home screen", go: "Install", x: "Close" };
    return ios
      ? { t: "\u062b\u0628\u0651\u062a \u062a\u0637\u0628\u064a\u0642 ROZSH", s: "\u0645\u0634\u0627\u0631\u0643\u0629 \u2190 \u0625\u0636\u0627\u0641\u0629 \u0644\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629", go: null, x: "\u0625\u063a\u0644\u0627\u0642" }
      : { t: "\u062b\u0628\u0651\u062a \u062a\u0637\u0628\u064a\u0642 ROZSH", s: "\u0639\u0644\u0649 \u0634\u0627\u0634\u062a\u0643 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629", go: "\u062a\u062b\u0628\u064a\u062a", x: "\u0625\u063a\u0644\u0627\u0642" };
  }
  function hide(remember) {
    if (remember) { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} }
    if (bar) { bar.classList.remove("show"); setTimeout(function () { if (bar) bar.remove(); bar = null; }, 400); }
  }
  function promptInstall(onDone) {
    if (!deferred) return false;
    deferred.prompt();
    deferred.userChoice.then(function (choice) {
      var accepted = choice && choice.outcome === "accepted";
      deferred = null;
      if (accepted) { hide(false); if (card) card.remove(); }
      if (onDone) onDone(accepted);
    });
    return true;
  }
  function show(ios) {
    if (bar || dismissedRecently()) return;
    var tx = texts(ios);
    bar = document.createElement("div");
    bar.id = "pwa-install";
    bar.setAttribute("role", "dialog");
    bar.innerHTML = '<img src="/assets/icon-192.png" alt="" />' +
      '<div class="pwa-txt"><b></b><span></span></div>' +
      (tx.go ? '<button type="button" class="pwa-go"></button>' : "") +
      '<button type="button" class="pwa-x" aria-label="">\u2715</button>';
    bar.querySelector("b").textContent = tx.t;
    bar.querySelector("span").textContent = tx.s;
    var x = bar.querySelector(".pwa-x");
    x.setAttribute("aria-label", tx.x);
    x.addEventListener("click", function () { hide(true); });
    var go = bar.querySelector(".pwa-go");
    if (go) {
      go.textContent = tx.go;
      go.addEventListener("click", function () {
        if (!promptInstall(function (accepted) { if (!accepted) hide(true); })) hide(true);
      });
    }
    var hdr = document.querySelector("header");
    if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(bar, hdr.nextSibling);
    else document.body.insertBefore(bar, document.body.firstChild);
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (bar) bar.classList.add("show"); }); });
  }
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    show(false);
  });
  window.addEventListener("appinstalled", function () {
    hide(true);
    if (card) card.remove();
  });
  if (iosSafari) setTimeout(function () { show(true); }, 1500);

  /* Homepage install card: stays even if the top banner was dismissed. */
  if (card) {
    card.hidden = false;
    var btn = card.querySelector(".pwa-card-go");
    var hint = card.querySelector(".pwa-card-hint");
    if (btn) btn.addEventListener("click", function () {
      if (iosSafari) {
        if (hint) {
          hint.textContent = isEn()
            ? "Tap Share, then \u201cAdd to Home Screen\u201d"
            : "\u0627\u0636\u063a\u0637 \u0645\u0634\u0627\u0631\u0643\u0629 \u062b\u0645 \u00ab\u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629\u00bb";
          hint.hidden = false;
        }
        return;
      }
      if (!promptInstall(null) && hint) {
        hint.textContent = isEn()
          ? "From your browser menu choose \u201cInstall app\u201d / \u201cAdd to Home screen\u201d"
          : "\u0645\u0646 \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0645\u062a\u0635\u0641\u062d \u0627\u062e\u062a\u0631 \u00ab\u062a\u062b\u0628\u064a\u062a \u0627\u0644\u062a\u0637\u0628\u064a\u0642\u00bb";
        hint.hidden = false;
      }
    });
  }
})();

/* Scroll/read progress bar (from NOVISTA) — shared by every real page via this file. */
(function(){
  var bar = document.getElementById("scroll-progress");
  if (!bar) return;
  var ticking = false;
  function update(){
    ticking = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var y = window.scrollY || 0;
    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
  }
  window.addEventListener("scroll", function(){
    if (!ticking){ ticking = true; window.requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();
})();
