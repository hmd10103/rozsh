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
  var android = /Android/.test(ua);
  var androidChrome = android && /Chrome\//.test(ua) &&
    !/EdgA|OPR\/|SamsungBrowser|YaBrowser/.test(ua);
  var samsung = /SamsungBrowser/.test(ua);
  /* Early capture: an inline <head> listener stores the event in
     window.__rozshBIP in case Chrome fires it before this deferred
     script runs, so the install button never misses the prompt. */
  var deferred = window.__rozshBIP || null, bar = null, prompting = false;
  function isEn() { return document.documentElement.lang === "en"; }
  function texts(ios) {
    if (isEn()) return ios
      ? { t: "Install the ROZSH app", s: "Share \u2192 Add to Home Screen", go: null, x: "Close" }
      : { t: "Install the ROZSH app", s: "On your home screen", go: "Install", x: "Close" };
    return ios
      ? { t: "\u062b\u0628\u0651\u062a \u062a\u0637\u0628\u064a\u0642 ROZSH", s: "\u0645\u0634\u0627\u0631\u0643\u0629 \u2190 \u0625\u0636\u0627\u0641\u0629 \u0644\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629", go: null, x: "\u0625\u063a\u0644\u0627\u0642" }
      : { t: "\u062b\u0628\u0651\u062a \u062a\u0637\u0628\u064a\u0642 ROZSH", s: "\u0639\u0644\u0649 \u0634\u0627\u0634\u062a\u0643 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629", go: "\u062a\u062b\u0628\u064a\u062a", x: "\u0625\u063a\u0644\u0627\u0642" };
  }

  /* Precise manual-install guidance for when Chrome has not offered
     beforeinstallprompt (common right after uninstalling the app or
     dismissing the prompt: Chrome delays offering it again). */
  function guideText() {
    if (iosSafari) return isEn()
      ? "Install manually:\n1. Tap the Share button in Safari.\n2. Choose \u201cAdd to Home Screen\u201d.\n3. Tap \u201cAdd\u201d."
      : "\u062b\u0628\u0651\u062a \u064a\u062f\u0648\u064a\u064b\u0627:\n\u0661. \u0627\u0636\u063a\u0637 \u0632\u0631 \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0641\u064a Safari.\n\u0662. \u0627\u062e\u062a\u0631 \u00ab\u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629\u00bb.\n\u0663. \u0627\u0636\u063a\u0637 \u00ab\u0625\u0636\u0627\u0641\u0629\u00bb.";
    if (androidChrome) return isEn()
      ? "Direct install is not ready in Chrome yet \u2014 install manually:\n1. Tap Chrome\u2019s \u22ee menu at the top.\n2. Choose \u201cInstall app\u201d or \u201cAdd to Home screen\u201d.\n3. Confirm \u201cInstall\u201d.\nNote: if you just uninstalled ROZSH or dismissed the install prompt, Chrome may delay this option \u2014 it can take a while to come back, so revisit later and check the \u22ee menu again."
      : "\u0627\u0644\u062a\u062b\u0628\u064a\u062a \u0627\u0644\u0645\u0628\u0627\u0634\u0631 \u063a\u064a\u0631 \u062c\u0627\u0647\u0632 \u0641\u064a Chrome \u0628\u0639\u062f \u2014 \u062b\u0628\u0651\u062a \u064a\u062f\u0648\u064a\u064b\u0627:\n\u0661. \u0627\u0636\u063a\u0637 \u0642\u0627\u0626\u0645\u0629 \u22ee \u0641\u064a \u0623\u0639\u0644\u0649 Chrome.\n\u0662. \u0627\u062e\u062a\u0631 \u00ab\u062a\u062b\u0628\u064a\u062a \u0627\u0644\u062a\u0637\u0628\u064a\u0642\u00bb \u0623\u0648 \u00ab\u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629\u00bb.\n\u0663. \u0623\u0643\u0651\u062f \u0628\u0627\u0644\u0636\u063a\u0637 \u0639\u0644\u0649 \u00ab\u062a\u062b\u0628\u064a\u062a\u00bb.\n\u0645\u0644\u0627\u062d\u0638\u0629: \u0625\u0646 \u062d\u0630\u0641\u062a ROZSH \u0644\u0644\u062a\u0648 \u0623\u0648 \u0631\u0641\u0636\u062a \u0646\u0627\u0641\u0630\u0629 \u0627\u0644\u062a\u062b\u0628\u064a\u062a\u060c \u0641\u0642\u062f \u064a\u0624\u062e\u0651\u0631 Chrome \u0638\u0647\u0648\u0631 \u0627\u0644\u062e\u064a\u0627\u0631 \u2014 \u0642\u062f \u064a\u062d\u062a\u0627\u062c \u0648\u0642\u062a\u064b\u0627 \u0644\u064a\u0639\u0648\u062f\u060c \u0641\u0627\u0631\u062c\u0639 \u0644\u0627\u062d\u0642\u064b\u0627 \u0648\u062a\u062d\u0642\u0642 \u0645\u0646 \u0642\u0627\u0626\u0645\u0629 \u22ee \u0645\u062c\u062f\u062f\u064b\u0627.";
    if (samsung) return isEn()
      ? "Install manually:\n1. Tap the \u2630 menu in Samsung Internet.\n2. Choose \u201cAdd page to\u201d, then \u201cHome screen\u201d.\n3. Confirm \u201cAdd\u201d.\nNote: if you just uninstalled ROZSH, the option may take a while to reappear."
      : "\u062b\u0628\u0651\u062a \u064a\u062f\u0648\u064a\u064b\u0627:\n\u0661. \u0627\u0636\u063a\u0637 \u0642\u0627\u0626\u0645\u0629 \u2630 \u0641\u064a \u0645\u062a\u0635\u0641\u062d \u0633\u0627\u0645\u0633\u0648\u0646\u062c.\n\u0662. \u0627\u062e\u062a\u0631 \u00ab\u0625\u0636\u0627\u0641\u0629 \u0627\u0644\u0635\u0641\u062d\u0629 \u0625\u0644\u0649\u00bb \u062b\u0645 \u00ab\u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629\u00bb.\n\u0663. \u0623\u0643\u0651\u062f \u0628\u0627\u0644\u0636\u063a\u0637 \u0639\u0644\u0649 \u00ab\u0625\u0636\u0627\u0641\u0629\u00bb.\n\u0645\u0644\u0627\u062d\u0638\u0629: \u0625\u0646 \u062d\u0630\u0641\u062a ROZSH \u0644\u0644\u062a\u0648 \u0641\u0642\u062f \u064a\u062a\u0623\u062e\u0631 \u0638\u0647\u0648\u0631 \u0627\u0644\u062e\u064a\u0627\u0631.";
    if (android) return isEn()
      ? "Install manually:\n1. Open your browser menu (\u22ee or \u2630).\n2. Choose \u201cInstall app\u201d or \u201cAdd to Home screen\u201d.\n3. Confirm.\nNote: if you just uninstalled ROZSH, the option may take a while to reappear \u2014 revisit later and check the menu again. For one-tap install, open rozsh.com in Chrome."
      : "\u062b\u0628\u0651\u062a \u064a\u062f\u0648\u064a\u064b\u0627:\n\u0661. \u0627\u0641\u062a\u062d \u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0645\u062a\u0635\u0641\u062d (\u22ee \u0623\u0648 \u2630).\n\u0662. \u0627\u062e\u062a\u0631 \u00ab\u062a\u062b\u0628\u064a\u062a \u0627\u0644\u062a\u0637\u0628\u064a\u0642\u00bb \u0623\u0648 \u00ab\u0625\u0636\u0627\u0641\u0629 \u0625\u0644\u0649 \u0627\u0644\u0634\u0627\u0634\u0629 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629\u00bb.\n\u0663. \u0623\u0643\u0651\u062f \u0627\u0644\u062a\u062b\u0628\u064a\u062a.\n\u0645\u0644\u0627\u062d\u0638\u0629: \u0625\u0646 \u062d\u0630\u0641\u062a ROZSH \u0644\u0644\u062a\u0648 \u0641\u0642\u062f \u064a\u062a\u0623\u062e\u0631 \u0638\u0647\u0648\u0631 \u0627\u0644\u062e\u064a\u0627\u0631 \u2014 \u0627\u0631\u062c\u0639 \u0644\u0627\u062d\u0642\u064b\u0627 \u0648\u062a\u062d\u0642\u0642 \u0645\u0646 \u0627\u0644\u0642\u0627\u0626\u0645\u0629 \u0645\u062c\u062f\u062f\u064b\u0627. \u0644\u0644\u062a\u062b\u0628\u064a\u062a \u0628\u0636\u063a\u0637\u0629 \u0648\u0627\u062d\u062f\u0629 \u0627\u0641\u062a\u062d rozsh.com \u0641\u064a Chrome.";
    return isEn()
      ? "Direct install is not ready yet \u2014 install manually:\n1. Click Chrome\u2019s \u22ee menu at the top (or the install icon in the address bar).\n2. Choose \u201cSave and share\u201d, then \u201cInstall ROZSH\u201d / \u201cInstall page as app\u201d.\n3. Confirm \u201cInstall\u201d.\nNote: if you just uninstalled ROZSH or dismissed the prompt, Chrome may delay this option \u2014 revisit later and check the \u22ee menu again."
      : "\u0627\u0644\u062a\u062b\u0628\u064a\u062a \u0627\u0644\u0645\u0628\u0627\u0634\u0631 \u063a\u064a\u0631 \u062c\u0627\u0647\u0632 \u0628\u0639\u062f \u2014 \u062b\u0628\u0651\u062a \u064a\u062f\u0648\u064a\u064b\u0627:\n\u0661. \u0627\u0636\u063a\u0637 \u0642\u0627\u0626\u0645\u0629 \u22ee \u0641\u064a \u0623\u0639\u0644\u0649 Chrome (\u0623\u0648 \u0623\u064a\u0642\u0648\u0646\u0629 \u0627\u0644\u062a\u062b\u0628\u064a\u062a \u0641\u064a \u0634\u0631\u064a\u0637 \u0627\u0644\u0639\u0646\u0648\u0627\u0646).\n\u0662. \u0627\u062e\u062a\u0631 \u00ab\u062d\u0641\u0638 \u0648\u0645\u0634\u0627\u0631\u0643\u0629\u00bb \u062b\u0645 \u00ab\u062a\u062b\u0628\u064a\u062a ROZSH\u00bb / \u00ab\u062a\u062b\u0628\u064a\u062a \u0627\u0644\u0635\u0641\u062d\u0629 \u0643\u062a\u0637\u0628\u064a\u0642\u00bb.\n\u0663. \u0623\u0643\u0651\u062f \u0628\u0627\u0644\u0636\u063a\u0637 \u0639\u0644\u0649 \u00ab\u062a\u062b\u0628\u064a\u062a\u00bb.\n\u0645\u0644\u0627\u062d\u0638\u0629: \u0625\u0646 \u062d\u0630\u0641\u062a ROZSH \u0644\u0644\u062a\u0648 \u0623\u0648 \u0631\u0641\u0636\u062a \u0646\u0627\u0641\u0630\u0629 \u0627\u0644\u062a\u062b\u0628\u064a\u062a\u060c \u0641\u0642\u062f \u064a\u0624\u062e\u0651\u0631 Chrome \u0638\u0647\u0648\u0631 \u0627\u0644\u062e\u064a\u0627\u0631 \u2014 \u0627\u0631\u062c\u0639 \u0644\u0627\u062d\u0642\u064b\u0627 \u0648\u062a\u062d\u0642\u0642 \u0645\u0646 \u0642\u0627\u0626\u0645\u0629 \u22ee \u0645\u062c\u062f\u062f\u064b\u0627.";
  }
  function hide(remember) {
    if (remember) { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} }
    if (bar) { bar.classList.remove("show"); setTimeout(function () { if (bar) bar.remove(); bar = null; }, 400); }
  }
  function promptInstall(onDone) {
    if (prompting) return true;
    function done(accepted) {
      prompting = false;
      if (accepted) { hide(false); if (card) card.remove(); }
      if (onDone) onDone(accepted);
    }
    if (!deferred) {
      /* Progressive enhancement only: when Chrome has not offered
         beforeinstallprompt, try the Web Install API if present.
         Any failure falls through to the existing manual guide
         (callers show it when this returns false or onDone(false)). */
      if (typeof navigator.install !== "function") return false;
      prompting = true;
      try {
        var result = navigator.install();
        if (result && typeof result.then === "function") {
          result.then(function () { done(true); })
            .catch(function () { done(false); });
        } else {
          done(true);
        }
      } catch (e) {
        prompting = false;
        return false;
      }
      return true;
    }
    prompting = true;
    var ev = deferred;
    deferred = null;
    window.__rozshBIP = null;
    try {
      var p = ev.prompt();
      if (p && p.catch) p.catch(function () {});
      ev.userChoice.then(function (choice) {
        done(!!(choice && choice.outcome === "accepted"));
      }).catch(function () { done(false); });
    } catch (e) { done(false); }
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
        if (!promptInstall(function (accepted) { if (!accepted) hide(true); })) {
          /* Prompt no longer available: expand the banner with the
             exact manual steps instead of silently dismissing. */
          bar.classList.add("guide");
          bar.querySelector("span").textContent = guideText();
          go.remove();
        }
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
    window.__rozshBIP = e;
    show(false);
    /* If the manual guide is open on the homepage card, tell the user
       one-tap install just became ready (needs their tap to fire). */
    if (card) {
      var h = card.querySelector(".pwa-card-hint");
      if (h && !h.hidden) h.textContent = isEn()
        ? "One-tap install is ready now \u2014 tap \u201cInstall the app\u201d."
        : "\u0635\u0627\u0631 \u0627\u0644\u062a\u062b\u0628\u064a\u062a \u0627\u0644\u0645\u0628\u0627\u0634\u0631 \u062c\u0627\u0647\u0632\u064b\u0627 \u0627\u0644\u0622\u0646 \u2014 \u0627\u0636\u063a\u0637 \u00ab\u062b\u0628\u0651\u062a \u0627\u0644\u062a\u0637\u0628\u064a\u0642\u00bb.";
    }
  });
  window.addEventListener("appinstalled", function () {
    deferred = null;
    window.__rozshBIP = null;
    hide(true);
    if (card) card.remove();
  });
  if (deferred) show(false);
  if (iosSafari) setTimeout(function () { show(true); }, 1500);

  /* Homepage install card: stays even if the top banner was dismissed. */
  if (card) {
    card.hidden = false;
    var btn = card.querySelector(".pwa-card-go");
    var hint = card.querySelector(".pwa-card-hint");
    function showCardGuide() {
      if (!hint) return;
      hint.setAttribute("aria-live", "polite");
      hint.textContent = guideText();
      hint.hidden = false;
    }
    if (btn) btn.addEventListener("click", function () {
      if (iosSafari) { showCardGuide(); return; }
      /* One tap opens Chrome's native install dialog when offered;
         otherwise show the exact manual steps, never a dead button. */
      if (!promptInstall(function (accepted) { if (!accepted) showCardGuide(); })) {
        showCardGuide();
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
