/* artkislov – Telegram Mini App layer. Does nothing in an ordinary browser. */
(function () {
  var C = window.ARTK || {}, W = null, busy = false, offerEl = null, inTg = false;
  var q = location.hash + location.search;
  try {
    inTg = /tgWebAppData|tgWebAppVersion/.test(q) || !!sessionStorage.getItem("__telegram__initParams") ||
           !!(window.Telegram && Telegram.WebApp && Telegram.WebApp.initData);
  } catch (e) {}

  var T = window.ArtkTG = {
    inTelegram: inTg,
    offer: function () {}, hideOffer: function () {}, buy: function (s, d) { d && d(false); }
  };

  function ru() {
    var l = "";
    try { l = (W.initDataUnsafe.user.language_code) || ""; } catch (e) {}
    return /^(ru|be|uk)/i.test(l || navigator.language || "");
  }
  function haptic(kind) { try { W.HapticFeedback.notificationOccurred(kind); } catch (e) {} }
  function payReady() { return !!(inTg && W && C.API && W.initData); }

  function buy(sku, done) {
    if (!payReady() || busy) { done && done(false); return; }
    busy = true;
    var fin = function (ok) { busy = false; done && done(ok); };
    fetch(C.API + "/invoice", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sku: sku, initData: W.initData })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.link) throw new Error("no link");
      W.openInvoice(j.link, function (st) {
        if (st === "paid") { haptic("success"); fin(true); } else fin(false);
      });
    }).catch(function () {
      try { W.showAlert(ru() ? "Не удалось открыть оплату. Попробуйте позже." : "Could not open the payment. Please try again later."); } catch (e) {}
      fin(false);
    });
  }

  function css() {
    if (document.getElementById("artk-css")) return;
    var s = document.createElement("style"); s.id = "artk-css";
    s.textContent =
      "#artk-offer{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 3vh);" +
      "z-index:2147483000;display:none;align-items:center;gap:8px;padding:13px 26px;border:0;border-radius:40px;" +
      "background:linear-gradient(#ffe27a,#f2a81f);color:#4a2c00;font:800 19px/1 Arial,Helvetica,sans-serif;" +
      "box-shadow:0 4px 0 #a86a00,0 8px 18px rgba(0,0,0,.35);cursor:pointer;-webkit-tap-highlight-color:transparent;white-space:nowrap}" +
      "#artk-offer:active{transform:translateX(-50%) translateY(2px);box-shadow:0 2px 0 #a86a00}" +
      "#artk-offer[data-on='1']{display:flex}#artk-offer small{font:700 13px Arial;opacity:.75}";
    document.head.appendChild(s);
  }

  T.hideOffer = function () { if (offerEl) offerEl.removeAttribute("data-on"); };
  T.offer = function (o) {
    if (!payReady() || !o || !C.PRODUCTS || !C.PRODUCTS[o.sku]) return;
    css();
    if (!offerEl) {
      offerEl = document.createElement("button"); offerEl.id = "artk-offer"; offerEl.type = "button";
      document.body.appendChild(offerEl);
    }
    var n = C.PRODUCTS[o.sku].stars;
    offerEl.innerHTML = "⭐ " + (o.label || (ru() ? "Продолжить" : "Continue")) + " · " + n;
    offerEl.onclick = function (ev) {
      ev.stopPropagation();
      buy(o.sku, function (ok) { if (ok) { T.hideOffer(); o.onGranted && o.onGranted(); } });
    };
    offerEl.setAttribute("data-on", "1");
  };
  T.buy = buy;

  // direct links for the website: <a data-tg="fruit">, <a data-tg-channel>
  T.link = function (k) { return "https://t.me/" + C.BOT + "/" + ((C.APPS || {})[k] || k); };
  function links() {
    if (!C.LIVE) return;
    var a = document.querySelectorAll("[data-tg]"), i;
    for (i = 0; i < a.length; i++) { a[i].href = T.link(a[i].getAttribute("data-tg")); a[i].hidden = false; }
    a = document.querySelectorAll("[data-tg-channel]");
    for (i = 0; i < a.length; i++) { a[i].href = "https://t.me/" + C.CHANNEL; a[i].hidden = false; }
  }

  function init() {
    W = window.Telegram && Telegram.WebApp;
    if (!W) return;
    T.ready = true;
    try { W.ready(); W.expand(); } catch (e) {}
    try { W.disableVerticalSwipes && W.disableVerticalSwipes(); } catch (e) {}
    document.documentElement.className += " in-tg";
    try {                      // back button when we arrived from the hub
      if (history.length > 1 && !/\/tg\/?(index\.html)?$/.test(location.pathname)) {
        W.BackButton.show(); W.BackButton.onClick(function () { history.back(); });
      }
    } catch (e) {}
    T.openLink = function (u) { try { W.openTelegramLink(u); } catch (e) { location.href = u; } };
    T.W = W;
    document.dispatchEvent(new Event("artk-tg-ready"));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", links); else links();

  if (!inTg) return;
  if (window.Telegram && Telegram.WebApp) { init(); return; }
  var s = document.createElement("script");
  s.src = "https://telegram.org/js/telegram-web-app.js";
  s.onload = init;
  document.head.appendChild(s);
})();
