/*
 * Meta pixel for the store landing pages, lucamundaca.com (Luca 2026-11-27, her call: no consent bar on these pages).
 * NOTHING is loaded from Meta and nothing is sent when the page opens. The pixel wakes up only when a visitor taps a
 * store button, and then reports that one tap (which store, which ad). Respects the browser's Global Privacy Control
 * signal: if it is on, nothing is ever sent. Dataset (pixel) ID: Luca Mundaca ad account, Events Manager.
 */
(function () {
  var PIXEL_ID = '1720306901493149';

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
  }

  // Called by the page when a store button is tapped: window.lmTapTrack('StoreClick', { store: 'Deezer' })
  window.lmTapTrack = function (name, params) {
    if (navigator.globalPrivacyControl === true) { return; }
    loadPixel();
    var p = {};
    var k;
    for (k in tags) { if (tags.hasOwnProperty(k)) { p[k] = tags[k]; } }
    for (k in (params || {})) { if (params.hasOwnProperty(k)) { p[k] = params[k]; } }
    window.fbq('trackCustom', name, p);
  };
})();
