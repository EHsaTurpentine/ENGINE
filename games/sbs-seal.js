/*! sbs-seal.js — the "APPROVED · STONEY BROS STUDIOS" seal of approval for ENGINE² games.
 *  One shared file: update it here and every game that includes it updates with it.
 *  Safe to include anywhere: if the logo fails to load or ?nostamp is in the URL, every call is a silent no-op.
 *
 *  Canvas games (diegetic, scales with the game's own pixels):
 *    SBSSeal.cover(ctx, t, {id,x,y,w,scale,rot,ink,hard})   slam-stamps the seal; t = frames since the screen appeared (60/s)
 *    SBSSeal.still(ctx, {id,x,y,w,scale,rot,ink,hard})      the seal at rest, no animation/sound (later screens)
 *  Low-res canvas games (logo would be mush at 1x): SBSSeal.attach({el:'#stage'}); then SBSSeal.show(onTitleScreen) each frame
 *  Plain pages (hub, wrappers):
 *    SBSSeal.badge({corner:'br', size:72, href})            fixed corner stamp
 */
(function (root) {
  'use strict';
  var SRC = 'data:image/png;base64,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';
  var AR = 404 / 300;                       // height / width of the logo
  var off = /[?&]nostamp\b/.test(root.location ? root.location.search : '');
  var reduce = false; try { reduce = root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var img = new Image(), ready = false;
  img.onload = function () { ready = true; };
  img.src = SRC;

  // ---- sprite builder: crisp downscale (stepwise halving), optional rotation, optional single-colour "ink" version ----
  var cache = {};
  function sprite(wpx, rot, ink, hard) {
    var key = wpx + '|' + rot + '|' + ink + '|' + hard;
    if (cache[key]) return cache[key];
    var cw = img.naturalWidth, ch = img.naturalHeight, src = img, c;
    while (cw / 2 > wpx) {                       // halve until within 2x of the target
      cw = Math.round(cw / 2); ch = Math.round(ch / 2);
      c = document.createElement('canvas'); c.width = cw; c.height = ch;
      var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, cw, ch); src = c;
    }
    var hpx = Math.round(wpx * AR), rad = (rot || 0) * Math.PI / 180;
    var W = Math.ceil(Math.abs(Math.cos(rad)) * wpx + Math.abs(Math.sin(rad)) * hpx) + 2;
    var H = Math.ceil(Math.abs(Math.sin(rad)) * wpx + Math.abs(Math.cos(rad)) * hpx) + 2;
    c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    g.translate(W / 2, H / 2); g.rotate(rad); g.drawImage(src, -wpx / 2, -hpx / 2, wpx, hpx);
    if (ink || hard) {
      var d = g.getImageData(0, 0, W, H), p = d.data, r = 0, gg = 0, b = 0;
      if (ink) { var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(ink); r = parseInt(m[1], 16); gg = parseInt(m[2], 16); b = parseInt(m[3], 16); }
      for (var i = 0; i < p.length; i += 4) {
        var a = p[i + 3];
        if (ink) { a = a * (1 - p[i] / 255); p[i] = r; p[i + 1] = gg; p[i + 2] = b; }   // dark = ink, light = see-through
        if (hard) { a = a > 127 ? 255 : 0; if (!ink) { var v = p[i] > 127 ? 255 : 0; p[i] = p[i + 1] = p[i + 2] = v; } }
        p[i + 3] = a;
      }
      g.putImageData(d, 0, 0);
    }
    return (cache[key] = { c: c, w: W, h: H, hpx: hpx });
  }

  // ---- little effects ----
  var ac = null;
  function thunk() {
    try {
      ac = ac || new (root.AudioContext || root.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
      g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .2);
      var n = ac.createBufferSource(), len = Math.floor(ac.sampleRate * .05), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400; var g2 = ac.createGain(); g2.gain.value = .12;
      n.buffer = buf; n.connect(f); f.connect(g2); g2.connect(ac.destination); n.start(t);
    } catch (e) {}
  }
  function shake(el) {
    try {
      el = el || document.querySelector('#stg') || document.querySelector('#stage') || document.querySelector('canvas');
      if (el && el.animate && !reduce) el.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-3px,2px)' }, { transform: 'translate(3px,-2px)' },
        { transform: 'translate(-2px,-1px)' }, { transform: 'translate(1px,1px)' }, { transform: 'translate(0,0)' }], { duration: 200, easing: 'linear' });
    } catch (e) {}
  }

  // ---- canvas API ----
  var state = {};
  function place(ctx, o, k, s, a, extra) {
    var sp = sprite(Math.max(8, Math.round(o.w * (o.scale || 1))), o.rot == null ? -8 : o.rot, o.ink || null, !!o.hard);
    var uw = sp.w / (o.scale || 1), uh = sp.h / (o.scale || 1);          // sprite size in the caller's units
    var cx = o.x + o.w / 2, cy = o.y + (o.w * AR) / 2;
    ctx.save();
    ctx.globalAlpha = (ctx.globalAlpha || 1) * a;
    if (o.hard) ctx.imageSmoothingEnabled = false;
    var dw = uw * s, dh = uh * s, dx = cx - dw / 2, dy = cy - dh / 2;
    if (o.hard) { dx = Math.round(dx); dy = Math.round(dy); dw = Math.round(dw); dh = Math.round(dh); }
    ctx.drawImage(sp.c, dx, dy, dw, dh);
    ctx.restore();
  }
  function still(ctx, o) { if (off || !ready) return; place(ctx, o, 0, 1, 1); }
  function cover(ctx, t, o) {
    if (off || !ready) return;
    var id = o.id || 'cover', st = state[id] || (state[id] = { fired: false, last: -1 });
    if (t < st.last - 5) st.fired = false;                                // screen restarted
    st.last = t;
    var delay = o.delay == null ? 40 : o.delay, D = 7, p = reduce ? 999 : t - delay;
    if (p < 0) return;
    if (p < D) {                                                          // coming down: big & faint -> actual size
      var k = p / D, e = k * k;
      place(ctx, o, 0, 1 + 1.1 * (1 - e), Math.min(1, k * 1.6)); return;
    }
    if (!st.fired) { st.fired = true; if (!reduce && o.sound !== false) thunk(); if (!reduce && o.shake !== false) shake(o.shakeEl); }
    var q = p - D, s = q < 8 ? 1 - .05 * Math.sin(q / 8 * Math.PI) : 1;     // little squash on impact
    place(ctx, o, 0, s, 1);
    if (q < 9 && o.burst !== false) {                                     // ink burst: a rectangle ring flashing outward
      var sp = sprite(Math.max(8, Math.round(o.w * (o.scale || 1))), o.rot == null ? -8 : o.rot, null, !!o.hard);
      var f = q / 9, grow = 1.04 + .22 * f;
      ctx.save(); ctx.globalAlpha = (1 - f) * .55; if (o.hard) ctx.imageSmoothingEnabled = false;
      var uw = sp.w / (o.scale || 1) * grow, uh = sp.h / (o.scale || 1) * grow, cx = o.x + o.w / 2, cy = o.y + o.w * AR / 2;
      var tmp = sprite(Math.max(8, Math.round(o.w * (o.scale || 1))), o.rot == null ? -8 : o.rot, o.burstColor || '#ffffff', !!o.hard);
      ctx.drawImage(tmp.c, cx - uw / 2, cy - uh / 2, uw, uh); ctx.restore();
    }
  }

  // ---- DOM versions (crisp at screen resolution) ----
  function css(rot) {
    if (document.getElementById('sbs-seal-css')) return;
    var st = document.createElement('style'); st.id = 'sbs-seal-css';
    st.textContent = '@keyframes sbsSlam{0%{transform:scale(2.2) rotate(' + rot + 'deg);opacity:0}70%{transform:scale(.94) rotate(' + rot + 'deg);opacity:1}100%{transform:scale(1) rotate(' + rot + 'deg)}}' +
      '.sbs-seal{position:fixed;z-index:99999;display:block;image-rendering:auto;filter:drop-shadow(0 2px 0 rgba(0,0,0,.6));opacity:.94;animation:sbsSlam .38s .5s cubic-bezier(.3,.7,.4,1) both}' +
      '@media (prefers-reduced-motion:reduce){.sbs-seal{animation:none}}';
    document.head.appendChild(st);
  }
  // attach(): for games whose own canvas is too low-res to hold the logo. Sits in the black gutter beside the game when there is
  // room, otherwise tucks into the canvas at fractional position (fx,fy,fw). show(true/false) toggles it; first show slams + thunks.
  var dom = null;
  function attach(o) {
    if (off || dom) return;
    var host = typeof o.el === 'string' ? document.querySelector(o.el) : o.el; if (!host) return;
    var rot = o.rot == null ? -8 : o.rot; css(rot);
    var im = new Image(); im.src = SRC; im.alt = ''; im.className = 'sbs-seal'; im.style.visibility = 'hidden'; im.style.pointerEvents = 'none';
    document.body.appendChild(im); dom = { im: im, host: host, o: o, rot: rot, vis: false, timer: 0 };
    (function loop() { if (dom.vis) layout(); requestAnimationFrame(loop); })();
  }
  function layout() {
    var d = dom, r = d.host.getBoundingClientRect(), o = d.o, spaceR = root.innerWidth - r.right, w, l, t;
    var gw = Math.min(o.maxGutter || 190, spaceR - 24);
    if (gw >= (o.minGutter || 96)) { w = gw; l = r.right + (spaceR - w) / 2; t = r.top + r.height * (o.gy == null ? .42 : o.gy) - w * AR / 2; }
    else { w = r.width * (o.fw || .24); l = r.left + r.width * (o.fx || .74); t = r.top + r.height * (o.fy || .15); }
    var s = d.im.style; s.width = w + 'px'; s.height = w * AR + 'px'; s.left = l + 'px'; s.top = t + 'px'; s.right = 'auto'; s.bottom = 'auto';
  }
  function show(v) {
    if (!dom || v === dom.vis) return; var d = dom; d.vis = v;
    if (!v) { d.im.style.visibility = 'hidden'; clearTimeout(d.timer); return; }
    layout(); d.im.style.visibility = 'visible'; d.im.style.animation = 'none'; void d.im.offsetWidth; d.im.style.animation = '';
    if (!reduce) d.timer = setTimeout(function () { thunk(); shake(d.o.shakeEl); }, 770);   // lands at the animation's impact
  }

  // ---- fixed corner badge for plain pages ----
  function badge(o) {
    if (off) return null; o = o || {};
    var size = o.size || 72, corner = o.corner || 'br', rot = o.rot == null ? -7 : o.rot;
    css(rot);
    var a = document.createElement(o.href ? 'a' : 'div');
    if (o.href) { a.href = o.href; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'Approved by Stoney Bros Studios'); }
    var im = document.createElement('img'); im.src = SRC; im.alt = o.href ? '' : 'Approved by Stoney Bros Studios'; im.width = size; im.height = Math.round(size * AR); im.className = 'sbs-seal';
    im.style.transform = 'rotate(' + rot + 'deg)'; var m = (o.margin == null ? 14 : o.margin) + 'px';
    im.style[corner[0] === 't' ? 'top' : 'bottom'] = m; im.style[corner[1] === 'l' ? 'left' : 'right'] = m;
    if (!o.href) im.style.pointerEvents = 'none';
    a.appendChild(im); (document.body || document.documentElement).appendChild(a); return a;
  }

  root.SBSSeal = { cover: cover, still: still, attach: attach, show: show, badge: badge, thunk: thunk, shake: shake, src: SRC, aspect: AR, isReady: function () { return ready; } };
})(window);
