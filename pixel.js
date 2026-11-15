/*
 * Meta pixel with a consent gate, for lucamundaca.com.
 * Nothing is sent to Meta until the visitor presses Accept.
 * Respects the browser's Global Privacy Control signal (treated as "No thanks").
 * Dataset (pixel) ID: Luca Mundaca ad account, Events Manager.
 */
(function () {
  var PIXEL_ID = '1720306901493149';
  var KEY = 'lm_consent'; // 'granted' or 'denied'

  function getChoice() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function setChoice(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }

  // Remember which ad brought the visitor (utm tags on the ad link), for this visit only.
  var tags = {};
  try {
    var q = new URLSearchParams(window.location.search);
    ['utm_campaign', 'utm_content', 'utm_source'].forEach(function (k) {
      var v = q.get(k);
      if (v) { sessionStorage.setItem('lm_' + k, v); }
      var s = sessionStorage.getItem('lm_' + k);
      if (s) { tags[k] = s; }
    });
  } catch (e) {}

  var loaded = false;
  function loadPixel() {
    if (loaded) { return; }
    loaded = true;
    /* Standard Meta pixel base code */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
  }

  // Called by pages: window.lmTrack('SpotifyClick', { song: 'Day by Day' })
  window.lmTrack = function (name, params) {
    if (getChoice() !== 'granted' || !window.fbq) { return; }
    var p = {};
    var k;
    for (k in tags) { if (tags.hasOwnProperty(k)) { p[k] = tags[k]; } }
    for (k in (params || {})) { if (params.hasOwnProperty(k)) { p[k] = params[k]; } }
    window.fbq('trackCustom', name, p);
  };

  function removeBanner() {
    var el = document.getElementById('lm-consent');
    if (el && el.parentNode) { el.parentNode.removeChild(el); }
  }

  function showBanner() {
    if (document.getElementById('lm-consent')) { return; }
    var bar = document.createElement('div');
    bar.id = 'lm-consent';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Privacy choice');
    bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#ffffff;' +
      'color:#1a1a1a;border-top:1px solid #e0e0e0;box-shadow:0 -2px 12px rgba(0,0,0,.08);' +
      'font:15px/1.45 Georgia,Garamond,serif;padding:14px 16px;display:flex;flex-wrap:wrap;' +
      'gap:10px 16px;align-items:center;justify-content:center;text-align:center';
    var msg = document.createElement('span');
    msg.style.maxWidth = '640px';
    msg.textContent = 'I use Meta’s pixel to learn which of my ads bring people to my music. ' +
      'It only runs if you say yes. / Uso o pixel da Meta para saber quais anúncios trazem ouvintes. ' +
      'Só funciona se você aceitar.';
    var yes = document.createElement('button');
    var no = document.createElement('button');
    yes.type = no.type = 'button';
    yes.textContent = 'Accept / Aceitar';
    no.textContent = 'No thanks / Agora não';
    var base = 'font:inherit;cursor:pointer;border-radius:4px;padding:8px 16px;border:1px solid #1a1a1a;';
    yes.style.cssText = base + 'background:#1a1a1a;color:#ffffff';
    no.style.cssText = base + 'background:#ffffff;color:#1a1a1a';
    yes.addEventListener('click', function () { setChoice('granted'); removeBanner(); loadPixel(); });
    no.addEventListener('click', function () { setChoice('denied'); removeBanner(); });
    bar.appendChild(msg); bar.appendChild(yes); bar.appendChild(no);
    document.body.appendChild(bar);
  }

  // Small link at the bottom of every page so a visitor can change their mind.
  function addChoicesLink() {
    var a = document.createElement('a');
    a.href = '#';
    a.textContent = 'Privacy choices';
    a.style.cssText = 'display:block;text-align:center;padding:14px;font:13px Georgia,serif;color:#666666';
    a.addEventListener('click', function (e) {
      e.preventDefault();
      try { localStorage.removeItem(KEY); } catch (err) {}
      showBanner();
    });
    document.body.appendChild(a);
  }

  function start() {
    var gpc = !!(navigator.globalPrivacyControl);
    var choice = getChoice();
    if (gpc && choice !== 'granted') { setChoice('denied'); choice = 'denied'; }
    if (choice === 'granted') { loadPixel(); }
    else if (choice !== 'denied') { showBanner(); }
    addChoicesLink();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
