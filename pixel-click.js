/*
 * Meta pixel for the store landing pages, lucamundaca.com (Luca 2026-11-27, her call: no consent bar on these pages).
 * NOTHING is loaded from Meta and nothing is sent when the page opens. The pixel wakes up only when a visitor taps a
 * store button or a link that leaves the site, and then reports that one tap (which store or link, which ad). Respects the browser's Global Privacy Control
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

  // Optional, switched on by attributes on this script's own tag (Luca 2026-11-27: no cookie bar on the official site either):
  //   data-outbound: every tap on a link that leaves the site is reported as OutboundClick (host and a short label); pages that report
  //                  their own taps (data-song, data-store) are left alone.
  //   data-notice:   a small quiet line at the very bottom of the page says what is counted (not fixed, never in the way).
  var me = document.currentScript;
  var wantOutbound = !!(me && me.hasAttribute('data-outbound'));
  var wantNotice = !!(me && (me.hasAttribute('data-notice') || me.hasAttribute('data-outbound')));
  if (wantOutbound) {
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (!a || a.hasAttribute('data-song') || a.hasAttribute('data-store')) { return; }
      var host = '';
      try { host = new URL(a.href, window.location.href).hostname; } catch (e) { return; }
      if (!host || host === window.location.hostname || /^(www\.)?lucamundaca\.com$/.test(host)) { return; }
      var label = (a.getAttribute('data-track') || (a.textContent || '').replace(/\s+/g, ' ').trim()).slice(0, 40);
      window.lmTapTrack('OutboundClick', { host: host, label: label });
    }, true);
  }
  function addNotice() {
    if (!wantNotice || !document.body || document.getElementById('lm-notice')) { return; }
    var p = document.createElement('p');
    p.id = 'lm-notice';
    p.style.cssText = 'margin:0;padding:16px 18px 24px;box-sizing:border-box;width:100%;text-align:center;font:italic .72rem/1.45 Georgia,serif;color:#6f6a66;background:rgba(250,248,247,.95)';
    p.innerHTML = 'When you tap a link that leaves this site, Meta counts that one tap so I know my ads work. Nothing is sent when you only look.<br>Ao tocar num link que sai deste site, a Meta conta esse toque para eu saber se meus an\u00fancios funcionam. Nada \u00e9 enviado se voc\u00ea s\u00f3 olhar.';
    document.body.appendChild(p);
  }
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', addNotice); } else { addNotice(); }
})();
