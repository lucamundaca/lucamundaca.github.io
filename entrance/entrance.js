/* Luca's entrance (2026-12-16): her Há Dias cover, a wave, then the site. Home page only. Plays on arriving, typing the address or refreshing; not when coming back to Home from inside the site. */
(function () {
  var q = new URLSearchParams(location.search), force = q.has('entrada'), seen = false;
  try { seen = sessionStorage.getItem('lm-entrance') === '1'; } catch (e) {}
  var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}, type = nav.type || 'navigate', inside = false;
  try { inside = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
  if (!force && type !== 'reload' && (location.hash || (seen && (inside || type === 'back_forward')))) return;
  var base = document.currentScript.src.replace(/[^\/]*$/, ''), root = document.documentElement;
  root.classList.add('lm-entrance');

  var st = document.createElement('style');
  st.textContent =
    'html.lm-entrance,html.lm-entrance body{overflow:hidden}' +
    'html.lm-entrance .hero-portrait img{animation-play-state:paused}' +
    '#lm-pre,#lm-c{position:fixed;left:0;top:0;width:100%;height:100%;display:block;z-index:100000}' +
    '#lm-pre{background:#e8761e url(' + base + 'cover-wide.jpg) center/cover}' +
    '#lm-enter{position:fixed;z-index:100001;left:50%;bottom:17%;transform:translateX(-50%);color:#fff;background:none;border:0;border-bottom:1px solid rgba(255,255,255,.55);border-radius:0;font:italic 400 27px Georgia,serif;letter-spacing:.32em;padding:10px 6px 9px 14px;cursor:pointer;opacity:0;pointer-events:none;transition:opacity 1.2s,letter-spacing 1.2s}' +
    '#lm-enter.on{opacity:1;pointer-events:auto}#lm-enter:hover{letter-spacing:.42em}' +
    '#lm-snd{display:none;position:fixed;z-index:100001;top:calc(18px + env(safe-area-inset-top));right:20px;border:1px solid rgba(255,255,255,.6);border-radius:999px;padding:9px 17px;background:rgba(10,10,10,.28);color:#fff;font:italic 400 19px Georgia,serif;letter-spacing:.14em;cursor:pointer}' +
    '#lm-mute{display:none;position:fixed;z-index:100001;right:18px;bottom:calc(18px + env(safe-area-inset-bottom));width:38px;height:38px;border:0;border-radius:50%;background:rgba(10,10,10,.32);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;cursor:pointer;place-items:center;opacity:.7;padding:0}';
  document.head.appendChild(st);
  function el(tag, id) { var e = document.createElement(tag); e.id = id; document.body.appendChild(e); return e; }
  var pre = el('div', 'lm-pre'), c = el('canvas', 'lm-c'), enter = el('button', 'lm-enter'), snd = el('button', 'lm-snd'), mute = el('button', 'lm-mute');
  enter.type = snd.type = mute.type = 'button';
  enter.textContent = 'entrar'; snd.textContent = '\u266A ouvir';
  var g = c.getContext('2d'), song = new Audio(base + 'ha-dias-entrance.mp3');
  song.preload = 'auto'; song.setAttribute('playsinline', '');

  var quiet = false, over = false, done = false, clicked = null, t0 = 0, timer = null, ac = null, gain = null;
  var probe = new Audio(); probe.volume = 0.5; var ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var canVol = !ios && probe.volume === 0.5; /* iPhones ignore .volume, even when they say they took it */
  function vol(v) { if (gain) gain.gain.value = v; else if (canVol) song.volume = v; }
  function start() {
    if (quiet || over) return;
    if (!canVol && !ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        gain = ac.createGain(); ac.createMediaElementSource(song).connect(gain); gain.connect(ac.destination);
      } catch (e) { gain = null; }
    }
    if (ac && ac.state !== 'running') ac.resume();
    vol(0.9);
    song.play().then(function () { snd.style.display = 'none'; }).catch(function () { if (!done && !over) snd.style.display = 'block'; });
  }
  var spk = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor"/>';
  function icon() {
    mute.innerHTML = spk + (quiet ? '<path d="m16 9 6 6M22 9l-6 6"/>' : '<path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>') + '</svg>';
    var l = quiet ? 'Ligar a música' : 'Parar a música'; mute.title = l; mute.setAttribute('aria-label', l);
  }
  function musicOver() { over = true; song.pause(); clearInterval(timer); mute.style.display = 'none'; snd.style.display = 'none'; unlisten(); }
  song.addEventListener('playing', function () { mute.style.display = 'grid'; icon(); });
  song.addEventListener('ended', musicOver);
  mute.onclick = function () { quiet = !quiet; icon(); if (quiet) song.pause(); else start(); };
  snd.onclick = start;
  function touched(e) {
    if (quiet || over || !song.paused) return;
    if (e.target.closest && e.target.closest('#lm-mute')) return;
    if (!done && clicked === null || e.target === enter) start();
  }
  var evs = ['pointerdown', 'keydown', 'touchend', 'click'];
  evs.forEach(function (n) { addEventListener(n, touched, true); });
  function unlisten() { evs.forEach(function (n) { removeEventListener(n, touched, true); }); }
  /* her own player or anything else starts playing: the entrance music steps aside */
  document.addEventListener('play', function () { if (!over) musicOver(); }, true);

  var L = {}, ready = 0, src = { bg: 'cover-wide.jpg', face: 'face-smooth-nose.png', name: 'name-original.png' };
  var bail = setTimeout(function () { finish(); }, 8000); /* never keep a visitor outside */
  Object.keys(src).forEach(function (k) {
    L[k] = new Image();
    L[k].onload = function () { if (++ready === 3 && !done) { clearTimeout(bail); t0 = performance.now(); requestAnimationFrame(frame); if (!q.has('t')) start(); } };
    L[k].onerror = function () { finish(); };
    L[k].src = base + src[k];
  });
  var W, H, D, B = null, Bkey = '';
  function size() { D = Math.min(devicePixelRatio || 1, 2); W = c.width = innerWidth * D; H = c.height = innerHeight * D; }
  addEventListener('resize', size); size();
  function cl(x) { return Math.max(0, Math.min(1, x)); }
  function ease(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function seg(t, a, b) { return ease((t - a) / (b - a)); }
  function background(zoom) {
    var key = W + 'x' + H, p = L.bg;
    if (key !== Bkey) {
      Bkey = key; B = document.createElement('canvas'); B.width = W; B.height = H;
      var b = B.getContext('2d'), f = Math.max(W / p.width, H / p.height) * 1.14;
      b.imageSmoothingQuality = 'high'; b.drawImage(p, (W - p.width * f) / 2, (H - p.height * f) / 2, p.width * f, p.height * f);
    }
    var w = W * 1.03 * zoom, h = H * 1.03 * zoom; g.drawImage(B, (W - w) / 2, (H - h) / 2, w, h);
  }
  function art(face, name, rise, wipe) {
    var s = Math.min(W * 0.92, H * 0.74), x = (W - s) / 2, y = (H - s) / 2 - H * 0.065;
    g.globalAlpha = 0.82 * face; g.drawImage(L.face, x, y + rise * s, s * 1405 / 1400, s * 1405 / 1400);
    if (name > 0) {
      g.save(); g.beginPath(); g.rect(x, y + s * (216 + 910 * (1 - wipe)) / 1400, s, s * 910 * wipe / 1400); g.clip();
      g.globalAlpha = 0.95 * name; g.drawImage(L.name, x + s * 65 / 1400, y + s * 216 / 1400, s * 439 / 1400, s * 910 / 1400); g.restore();
    }
    g.globalAlpha = 1;
  }
  function sunrise(t) {
    t += 1.5;
    background(1.06 - 0.06 * seg(t, 0, 5));
    art(seg(t, 1.7, 3.1), seg(t, 2.8, 3.3), 0.03 * (1 - seg(t, 1.7, 3.3)), seg(t, 2.8, 4.1));
  }
  var off = document.createElement('canvas'), og = off.getContext('2d');
  function ripple(t, amt) {
    if (amt <= 0) return;
    if (off.width !== W || off.height !== H) { off.width = W; off.height = H; }
    og.clearRect(0, 0, W, H); og.drawImage(c, 0, 0);
    var A = amt * W * 0.007, m = A + 2, step = Math.max(1, Math.round(D));
    for (var y = 0; y < H; y += step) { var u = y / H, dx = A * (Math.sin(u * 16 + t * 2.6) + 0.35 * Math.sin(u * 31 - t * 3.4)) / 1.35; g.drawImage(off, 0, y, W, step, dx - m, y, W + 2 * m, step); }
  }
  function foam(b, t, amp, a) {
    g.beginPath(); g.moveTo(0, b);
    for (var x = 0; x <= W + 20; x += 12 * D) { var u = x / W; g.lineTo(x, b + amp * (Math.sin(u * 7.5 + t * 2.2) + 0.45 * Math.sin(u * 15 - t * 3.1))); }
    g.lineTo(W, H + amp * 3); g.lineTo(0, H + amp * 3); g.closePath();
    var k = g.createLinearGradient(0, b - amp, 0, b + H * 0.8); k.addColorStop(0, '#fffaf0'); k.addColorStop(0.25, '#ffe1a8'); k.addColorStop(1, '#f08a24');
    g.fillStyle = k; g.globalAlpha = a; g.fill(); g.globalAlpha = 1;
  }
  function open_() { root.classList.remove('lm-entrance'); }
  function finish() {
    if (done) return;
    done = true; clearTimeout(bail); open_();
    [pre, c, enter].forEach(function (e) { e.remove(); });
    snd.style.display = 'none';
    try { sessionStorage.setItem('lm-entrance', '1'); } catch (e) {}
    if (clicked === null) musicOver();
  }
  function frame(now) {
    if (done) return;
    requestAnimationFrame(frame);
    var t = q.has('t') ? +q.get('t') : (now - t0) / 1000, gray = 0;
    pre.style.display = 'none';
    g.clearRect(0, 0, W, H);
    if (clicked === null) { sunrise(t); if (t > 2.8) enter.classList.add('on'); }
    else {
      var u = t - clicked, amp = H * 0.055;
      if (u < 3.9) { sunrise(t); ripple(t, seg(u, 0.2, 1.8)); var up = seg(u, 1.8, 3.9); if (up > 0) foam(H + amp * 2 - (H + amp * 4) * up, t, amp, 1); }
      else {
        var p = seg(u, 4.1, 7); /* her photos wait in color until the wave is completely gone (finish opens them) */ foam(-amp * 2 + (H + amp * 4) * p, t, amp, 1 - 0.55 * p);
        if (u > 7.1) { finish(); return; }
      }
    }
    c.style.filter = gray ? 'grayscale(' + gray + ')' : 'none';
  }
  enter.onclick = function () {
    if (clicked !== null) return;
    clicked = (performance.now() - t0) / 1000; enter.classList.remove('on'); c.style.pointerEvents = 'none';
    start();
    var s = performance.now();
    timer = setInterval(function () {
      var e = (performance.now() - s) / 1000;
      if (e > 8) { var k = Math.cos(cl((e - 8) / 8) * Math.PI / 2); vol(0.9 * k * k); if (e > 16.2) musicOver(); }
    }, 100);
  };
  window.__lm = { song: song, enter: enter, mute: mute, snd: snd, state: function () { return { done: done, quiet: quiet, over: over }; } };
})();
