/*
  footage-scroll.js · DesignKaro's scrubbed-footage engine. Plain script, no dependencies.

  What it does
  A <section data-footage> holds parts (.footage__part) and, between them, optional join clips
  (<div data-join>). Every part already has its heading, text and poster picture in the HTML, so the
  page is complete without JavaScript. This script turns the section into a scroll story: a sticky
  stage shows the site's own footage, and the scroll position picks the frame, part by part.

  Two kinds of footage, per part or join
  - A video (data-src, data-src-phone): small files; the playhead seeks the video.
  - Still frames (data-frames="media/01/%04d.webp", data-frames-phone, data-count, data-fps, and
    data-count-phone if the phone set has a different count): every
    frame is a picture drawn on a canvas, so scrubbing never waits on a video seek (smoother on
    phones, iPhones above all). Frames load coarse to fine (every 32nd first, then the gaps), so a
    fast scroll always has a frame close by. `dk footage frames` makes them.

  How it keeps the footage smooth and honest
  - Scrolling moves a "playhead" that eases towards the scroll position over time (not per frame),
    so it feels the same on 60 Hz and 120 Hz screens. Which clip shows AND which frame it shows both
    come from that playhead, so a fast flick never shows one clip at another clip's moment.
  - The clip after a handover fades in over the one before it, across a short band of scroll.
  - A join plays at the same seconds of video per pixel of scroll as the parts on either side,
    so the speed never jumps at a handover.
  - A new seek is only asked for once the last one has finished; phones use a coarser step.
  - Clips load within 1.5 screens of the view and unload past 3 screens (blob copies are freed).
  - The animation loop stops as soon as nothing moves, and starts again on scroll or resize.
  - Under prefers-reduced-motion no video loads at all; if the setting changes while the page is
    open, the section goes back to its plain HTML (text and still pictures).

  Use
    <script src="footage-scroll.js" defer></script>     every [data-footage] mounts by itself
    FootageScroll.mount(element, options)  -> { seams(), state(), destroy() }
    FootageScroll.instances                -> the mounted instances
  Options (or data-fade, data-seam, data-linger, data-hold on the section): see DEFAULTS below.
  Per part: data-scroll, data-linger, data-hold (the footage stops while the text is up: viewport
  heights of scroll), data-focus / data-focus-phone (the point of the picture kept in view, as in
  object-position: "50% 30%").
*/
(function (root) {
  'use strict';

  var DEFAULTS = {
    partScroll: 1.5, // scroll length of a part, in viewport heights (data-scroll on the part)
    joinScroll: 0.6, // a join's length when its neighbours' speed is unknown (data-scroll on the join)
    linger: 0.3,     // 0..1: how much a part slows down in its middle, where its text sits
    hold: 0,         // viewport heights of scroll in a part's middle where the footage stands still
    fps: 24,         // frames a second of a still-frame part (data-fps), for its length in seconds
    fade: 0.3,       // the cross-dissolve between two parts with no join, in viewport heights
    seam: 0.05,      // the short blend at a join, in viewport heights
    ease: 0.09,      // seconds for the playhead to close about two thirds of its gap to the scroll
    jump: 2.5,       // a jump bigger than this (viewport heights: Home, End, a link) snaps at once
    ahead: 1.5,      // load clips this many viewport heights around the view
    keep: 3          // unload clips farther away than this
  };
  var PHONE = '(max-width: 40rem), (orientation: portrait) and (pointer: coarse)';
  var REDUCE = '(prefers-reduced-motion: reduce)';
  var END = 0.001;   // seek this far before the end to show the clip's very last frame
  var FINE = 0.0005; // seek precision once the playhead rests
  var FOCUSABLE = 'a[href], button, input, select, textarea, summary, iframe, [tabindex]';

  /* ---------- The math (pure functions, exported as FootageScroll._math for tests) ---------- */

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function smooth(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }

  // Dwell: the footage slows in the middle of a part, where the text is easiest to read.
  // Monotone, linger(0) = 0, linger(1) = 1; its slope is 1 + 2L at both ends and 1 - L in the middle.
  function linger(x, L) {
    x = clamp(x, 0, 1); L = clamp(L || 0, 0, 1);
    var c = x - 0.5;
    return (1 - L) * x + L * (4 * c * c * c + 0.5);
  }
  // A hold: the footage stands still for a share H (0..0.8) of the part's scroll, centred on its middle,
  // where the text is fully shown, and travels faster before and after, easing into and out of the
  // stop. Monotone, hold(0) = 0, hold(1) = 1, flat at 0.5 across the middle; its slope is 2 / (1 - H)
  // at both ends and 0 where the stop begins and ends.
  function hold(x, H) {
    x = clamp(x, 0, 1); H = clamp(H || 0, 0, 0.8);
    var a = (1 - H) / 2, t;
    if (x <= a) { t = x / a; return 0.5 * t * (2 - t); }
    if (x >= 1 - a) { t = (1 - x) / a; return 1 - 0.5 * t * (2 - t); }
    return 0.5;
  }
  // The speed at a part's two ends (clip progress per unit of part progress): what its joins match.
  function edgeSlope(L, H) { return H > 0 ? 2 / (1 - clamp(H, 0, 0.8)) : 1 + 2 * clamp(L || 0, 0, 1); }

  // A join's progress -> its video progress, so the speed (seconds per pixel) changes evenly from
  // ra, the speed at the end of the part before, to rb, the speed at the start of the part after.
  function ramp(x, ra, rb) {
    x = clamp(x, 0, 1);
    var s = ra + rb;
    return s > 0 ? (ra * x + (rb - ra) * x * x / 2) * 2 / s : x;
  }

  // Lay the segments out along the scroll. segs: [{ join, scroll (vh), duration (s), linger, hold (vh) }].
  // A join without its own data-scroll gets the length that keeps the speed continuous.
  function plan(segs, vh, o) {
    var out = segs.map(function (s) {
      var L = s.join ? 0 : isFinite(s.linger) ? s.linger : o.linger;
      var sc = s.scroll > 0 ? s.scroll : o.partScroll;
      var hv = s.join ? 0 : isFinite(s.hold) ? s.hold : o.hold || 0;
      return { join: !!s.join, dur: s.duration > 0 ? s.duration : 0, L: L, H: hv > 0 ? clamp(hv / sc, 0, 0.8) : 0,
        ra: 0, rb: 0, len: s.join ? 0 : sc * vh };
    });
    var rate = function (p) { return p && !p.join && p.dur ? p.dur * edgeSlope(p.L, p.H) / p.len : 0; };
    out.forEach(function (p, i) {
      if (!p.join) return;
      var ra = rate(out[i - 1]) || rate(out[i + 1]), rb = rate(out[i + 1]) || ra;
      if (segs[i].scroll > 0 || !ra || !p.dur) p.len = (segs[i].scroll > 0 ? segs[i].scroll : o.joinScroll) * vh;
      else { p.ra = ra; p.rb = rb; p.len = clamp(2 * p.dur / (ra + rb), 0.2 * vh, 4 * vh); }
    });
    var pos = 0;
    out.forEach(function (p, i) {
      p.a = pos; pos += p.len; p.b = pos;
      var seam = p.join || (i && out[i - 1].join);
      p.band = i ? Math.min((seam ? o.seam : o.fade) * vh, p.len / 2) : 0;
    });
    return { segs: out, total: pos };
  }

  // How far through its clip a segment is (0..1 of the clip's length) at local progress x.
  function shape(p, x) {
    return p.join ? (p.ra ? ramp(x, p.ra, p.rb) : clamp(x, 0, 1)) : p.H > 0 ? hold(x, p.H) : linger(x, p.L);
  }

  // What the stage shows at playhead P: the current segment, its progress, and how far it has
  // faded in over the segment before it (1 = fully in).
  function frameAt(pl, P) {
    var s = pl.segs, c = 0;
    while (c < s.length - 1 && P >= s[c + 1].a) c++;
    var p = s[c];
    return { segment: c, x: clamp((P - p.a) / p.len, 0, 1), fade: p.band ? smooth((P - p.a) / p.band) : 1 };
  }

  // Time-based easing: the same feel at any frame rate (two 1/120 s steps = one 1/60 s step).
  function ease(P, T, dt, tau) { return T + (P - T) * Math.exp(-dt / tau); }

  // A part's text is fully visible while its centre is in the middle half of the screen and fades
  // to nothing as the centre reaches the edge. x is the part's own progress, lenVh its length.
  function textOpacity(x, lenVh) {
    var d = Math.abs(0.5 - x) * lenVh * 2;
    return 1 - smooth((d - 0.5) / 0.5);
  }

  // "50% 30%" (as in object-position) -> [0.5, 0.3]; anything else -> null.
  function parseFocus(v) {
    var m = /^\s*(-?[\d.]+)%?\s+(-?[\d.]+)%?\s*$/.exec(v || '');
    return m ? [clamp(+m[1] / 100, 0, 1), clamp(+m[2] / 100, 0, 1)] : null;
  }

  // Frame i (from 0) of a pattern like "media/01/%04d.webp" (files numbered from 1, as ffmpeg writes them).
  function frameUrl(pattern, i) {
    return pattern.replace(/%(0?)(\d*)d/, function (m, z, w) { var n = String(i + 1); return z ? n.padStart(+w || 1, '0') : n; });
  }

  // The order to load frames in: the ones asked for first, then every 32nd, 16th … down to every one.
  function loadOrder(n, first) {
    var seen = new Uint8Array(n), out = [];
    var push = function (i) { if (i >= 0 && i < n && !seen[i]) { seen[i] = 1; out.push(i); } };
    first.forEach(push);
    for (var st = 32; st >= 1; st /= 2) for (var i = 0; i < n; i += st) push(i);
    push(n - 1);
    return out;
  }

  // The nearest loaded frame to k, or -1.
  function nearest(imgs, k) {
    for (var d = 0; d < imgs.length; d++) {
      if (k - d >= 0 && imgs[k - d]) return k - d;
      if (k + d < imgs.length && imgs[k + d]) return k + d;
      if (k - d < 0 && k + d >= imgs.length) break;
    }
    return -1;
  }

  // object-fit: cover with object-position fx, fy (0..1) on a canvas of w × h: where to draw.
  function cover(iw, ih, w, h, fx, fy) {
    var k = Math.max(w / iw, h / ih), dw = iw * k, dh = ih * k;
    return { x: (w - dw) * fx, y: (h - dh) * fy, w: dw, h: dh };
  }

  /* ---------- The engine ---------- */

  var instances = [], uid = 0;

  function el(tag, cls) { var n = document.createElement(tag); if (cls) n.className = cls; return n; }

  // Make the part's text focusable only while it can be seen; remember each element's tabindex.
  function tabbable(part, on) {
    part.querySelectorAll(FOCUSABLE).forEach(function (n) {
      var had = n.hasAttribute('data-footage-tab');
      if (on && had) {
        var t = n.getAttribute('data-footage-tab');
        if (t) n.setAttribute('tabindex', t); else n.removeAttribute('tabindex');
        n.removeAttribute('data-footage-tab');
      } else if (!on && !had) {
        n.setAttribute('data-footage-tab', n.getAttribute('tabindex') || '');
        n.setAttribute('tabindex', '-1');
      }
    });
  }

  // Parts written without a .footage__text wrapper get one (the poster stays outside it).
  function wrapText(part) {
    var w = el('div', 'footage__text');
    [].slice.call(part.childNodes).forEach(function (n) {
      if (!(n.nodeType === 1 && n.classList.contains('footage__poster'))) w.appendChild(n);
    });
    part.appendChild(w);
  }

  function mount(section, options) {
    if (section.__footage) return section.__footage;
    var o = Object.assign({}, DEFAULTS, options);
    ['fade', 'seam', 'linger', 'hold'].forEach(function (k) {
      var v = parseFloat(section.dataset[k]);
      if (v >= 0) o[k] = v;
    });
    var mqReduce = matchMedia(REDUCE), mqPhone = matchMedia(PHONE);
    var coarse = matchMedia('(pointer: coarse)').matches;
    var stage = section.querySelector('.footage__stage');
    if (!stage) { stage = el('div', 'footage__stage'); section.insertBefore(stage, section.firstChild); }
    stage.setAttribute('aria-hidden', 'true');

    var segs = [].map.call(section.querySelectorAll(':scope > .footage__part, :scope > [data-join]'), function (n) {
      var join = n.hasAttribute('data-join'), d = n.dataset;
      if (!join && !n.querySelector('.footage__text')) wrapText(n);
      return { el: n, join: join, scroll: parseFloat(d.scroll), duration: parseFloat(d.duration),
        linger: parseFloat(d.linger), hold: parseFloat(d.hold), img: n.querySelector('.footage__poster img, img.footage__poster') };
    });

    // A skip link past the footage, unless the HTML already has one.
    var made = [];
    if (!section.querySelector('.footage__skip')) {
      var end = el('span', 'footage__end'), skip = el('a', 'footage__skip');
      end.id = 'footage-end-' + ++uid; end.tabIndex = -1;
      skip.href = '#' + end.id; skip.textContent = section.dataset.skipLabel || 'Skip past the video';
      section.after(end); section.insertBefore(skip, section.firstChild);
      made = [skip, end];
    }

    var live = false, raf = 0, last = 0, P = 0, T = 0, vh = 0, wide = 0, pl = null, f = null;
    var phone = false, primed = false, frame = null, offs = [], focusDefault = [0.5, 0.5], anyFocus = false;

    function on(target, type, fn) {
      target.addEventListener(type, fn, { passive: true });
      offs.push(function () { target.removeEventListener(type, fn, { passive: true }); });
    }
    function wake() { if (live && !raf) raf = requestAnimationFrame(tick); }

    function posterOf(s) {
      var d = s.el.dataset;
      return (phone && d.posterPhone) || d.poster || (s.img && (s.img.currentSrc || s.img.getAttribute('src'))) || '';
    }
    function showable(s) { return s.ready || (s.still.complete && s.still.naturalWidth > 0); }

    // Which footage a segment uses on this screen (frames or video), its length and its focus point.
    function source(s) {
      var d = s.el.dataset;
      s.pattern = (phone && d.framesPhone) || d.frames || '';
      s.count = parseInt((phone && d.countPhone) || d.count, 10) || 0;
      if (s.count < 2) s.pattern = '';
      s.fps = parseFloat(d.fps) || o.fps;
      s.dur = s.pattern && !(s.duration > 0) ? s.count / s.fps : 0; // a video's comes from its metadata
      s.focus = parseFocus((phone && d.focusPhone) || d.focus);
      if (s.focus) anyFocus = true;
    }

    // The focus point of segment j at its own progress x: its own, or for a join, a glide from the
    // part before to the part after.
    function focusAt(j, x) {
      var s = segs[j];
      if (!s.join) return s.focus || focusDefault;
      var a = (segs[j - 1] && segs[j - 1].focus) || focusDefault, b = (segs[j + 1] && segs[j + 1].focus) || focusDefault;
      return [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x];
    }

    function setAspect() {
      var s = segs[0], v = s.video, i = s.img;
      var r = v && v.videoWidth ? v.videoWidth / v.videoHeight
        : i && i.getAttribute('height') ? i.getAttribute('width') / i.getAttribute('height') : 0;
      if (r > 0) section.style.setProperty('--footage-aspect', r.toFixed(4));
    }

    function relayout() {
      vh = stage.getBoundingClientRect().height || innerHeight;
      wide = innerWidth;
      pl = plan(segs.map(function (s) {
        return { join: s.join, scroll: s.scroll, duration: s.duration || s.dur, linger: s.linger, hold: s.hold };
      }), vh, o);
      segs.forEach(function (s, i) { s.el.style.height = pl.segs[i].len + 'px'; if (s.canvas) sizeCanvas(s); });
      setAspect();
      wake();
    }
    function onResize() { if (!(coarse && innerWidth === wide)) relayout(); } // phones: ignore the address bar

    function load(s) {
      if (!s.still.getAttribute('src') && s.poster) s.still.src = s.poster;
      if (s.pattern) { loadFrames(s); return; }
      var d = s.el.dataset, url = (phone && d.srcPhone) || d.src;
      if (s.video || s.failed || !url) return;
      var v = el('video');
      v.muted = v.defaultMuted = true; v.playsInline = true; v.preload = 'auto'; v.tabIndex = -1;
      ['muted', 'playsinline', 'webkit-playsinline', 'disablepictureinpicture', 'disableremoteplayback']
        .forEach(function (a) { v.setAttribute(a, ''); });
      v.onloadedmetadata = function () {
        if (s.video !== v) return;
        if (!(s.duration > 0) && s.dur !== v.duration) {
          s.dur = v.duration;
          if (segs.some(function (j) { return j.join && !(j.scroll > 0); })) relayout();
        }
        if (s === segs[0]) setAspect();
        // A server without HTTP Range support gives a clip that cannot seek (no seekable range, or
        // Chrome's [0, 0]): if that lasts, fetch the clip whole and play it from memory instead.
        var seekable = function () { var r = v.seekable; return r.length && r.end(r.length - 1) >= v.duration - 0.05; };
        if (!s.blob && !seekable()) {
          s.timer = setTimeout(function () { if (s.video === v && !seekable()) toBlob(s, v); }, 500);
        }
        wake();
      };
      v.onseeked = function () {
        if (s.video !== v) return;
        if (!s.ready) { s.ready = true; s.layer.classList.add('is-ready'); } // poster stays until now
        wake();
      };
      v.onerror = function () { if (s.video === v) { unload(s); s.failed = true; wake(); } };
      s.video = v; s.want = -1; s.url = url; v.src = url;
      s.layer.appendChild(v);
      if (primed) prime(s);
    }

    function toBlob(s, v) {
      var ac = new AbortController();
      s.abort = ac;
      fetch(s.url, { signal: ac.signal })
        .then(function (r) { return r.ok ? r.blob() : Promise.reject(r.status); })
        .then(function (b) {
          if (s.video !== v) return;
          s.ready = false; s.layer.classList.remove('is-ready'); // the poster again until it paints
          s.blob = URL.createObjectURL(b); s.want = -1; v.src = s.blob;
        })
        .catch(function () {});
    }

    /* Still frames: HTMLImageElements (not ImageBitmaps: a browser may drop an image's decoded pixels
       under memory pressure and decode it again, a bitmap holds them), four loading at a time. */
    function loadFrames(s) {
      if (s.imgs || s.failed) return;
      var n = s.count, imgs = new Array(n), order = loadOrder(n, [s.want >= 0 ? s.want : 0, 0, n - 1]);
      var next = 0, bad = 0, gone = false;
      s.imgs = imgs; s.loaded = 0; s.painted = -1; s.pf = '';
      s.canvas = el('canvas'); s.ctx = s.canvas.getContext('2d');
      s.layer.appendChild(s.canvas);
      sizeCanvas(s);
      function work() {
        if (gone || next >= order.length) return;
        var i = order[next++], img = new Image();
        img.decoding = 'async';
        img.src = frameUrl(s.pattern, i);
        img.decode().then(function () { done(i, img, true); }, function () { done(i, img, img.complete && img.naturalWidth > 0); });
      }
      function done(i, img, ok) {
        if (gone) return;
        if (ok) {
          imgs[i] = img; s.loaded++;
          // Repaint when this frame is closer to the one wanted than the frame on screen.
          if (s.want >= 0 && (s.painted < 0 || Math.abs(i - s.want) < Math.abs(s.painted - s.want))) wake();
        } else if (++bad > Math.max(8, n / 5)) {
          // Too many frames missing: play the part's video instead if it has one, else keep the poster.
          unload(s);
          if ((phone && s.el.dataset.srcPhone) || s.el.dataset.src) s.pattern = ''; else s.failed = true;
          wake(); return;
        }
        work();
      }
      for (var k = 0; k < 4; k++) work();
      s.stopFrames = function () { gone = true; };
    }

    function sizeCanvas(s) {
      var r = s.layer.getBoundingClientRect(), dpr = Math.min(root.devicePixelRatio || 1, 2);
      s.canvas.width = Math.max(1, Math.round(r.width * dpr));
      s.canvas.height = Math.max(1, Math.round(r.height * dpr));
      s.painted = -1; // a resized canvas is blank
    }

    // Draw frame k (or the nearest one loaded) with the segment's focus point, if anything changed.
    function paintFrame(s, k, fc) {
      var m = nearest(s.imgs, k), key = fc[0].toFixed(3) + ' ' + fc[1].toFixed(3);
      if (m < 0 || (m === s.painted && key === s.pf)) return;
      var img = s.imgs[m], cv = s.canvas, b = cover(img.naturalWidth, img.naturalHeight, cv.width, cv.height, fc[0], fc[1]);
      s.ctx.drawImage(img, b.x, b.y, b.w, b.h);
      s.painted = m; s.pf = key;
      if (!s.ready) { s.ready = true; s.layer.classList.add('is-ready'); }
    }

    function unload(s) {
      if (s.imgs) {
        s.stopFrames(); s.imgs = null; s.ready = false; s.layer.classList.remove('is-ready');
        s.canvas.remove(); s.canvas = s.ctx = null; s.painted = -1;
        return;
      }
      var v = s.video;
      if (!v) return;
      s.video = null; s.ready = false; s.layer.classList.remove('is-ready');
      clearTimeout(s.timer);
      if (s.abort) { s.abort.abort(); s.abort = null; }
      v.onloadedmetadata = v.onseeked = v.onerror = null;
      v.removeAttribute('src'); v.load(); v.remove(); // frees the decoder
      if (s.blob) { URL.revokeObjectURL(s.blob); s.blob = null; }
    }

    // iOS paints a seeked frame reliably only after a play: on the first touch, play muted and pause.
    function prime(s) {
      var v = s.video, p;
      try { p = v.play(); } catch (e) { return; }
      if (p && p.then) p.then(function () { v.pause(); s.want = -1; wake(); }, function () {});
    }
    function onGesture() {
      if (primed) return;
      primed = true;
      segs.forEach(function (s) { if (s.video) prime(s); });
    }

    function tick(now) {
      raf = 0;
      if (!live) return;
      var dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
      last = now;
      var y = vh / 2 - segs[0].el.getBoundingClientRect().top; // where the scroll asks the playhead to be
      T = clamp(y, 0, pl.total);
      P = !f || Math.abs(T - P) > o.jump * vh ? T : ease(P, T, dt, o.ease);
      if (Math.abs(T - P) < 0.5) P = T;
      render(y);
      if (P !== T) raf = requestAnimationFrame(tick); else last = 0; // idle: the loop stops here
    }

    function render(y) {
      f = frameAt(pl, P);
      var c = f.segment, moving = P !== T, lo = Math.min(y, P), hi = Math.max(y, P);
      var under = f.fade < 1 || !showable(segs[c]);
      var focus = document.activeElement;
      segs.forEach(function (s, j) {
        var p = pl.segs[j];
        // 1. Load what is near the view, unload what is far from it.
        if (p.b > lo - o.ahead * vh && p.a < hi + o.ahead * vh) load(s);
        else if ((s.video || s.imgs) && (p.b < lo - o.keep * vh || p.a > hi + o.keep * vh)) unload(s);
        // 2. The current layer fades in over the one before it (later layers sit on top).
        var op = j === c ? f.fade : j === c - 1 && under ? 1 : 0;
        if (op !== s.op) { s.op = op; s.layer.style.opacity = op; s.layer.style.visibility = op ? '' : 'hidden'; }
        // 3. Each loaded clip waits on its frame: earlier clips on their last, later ones on their first.
        var v = s.video, x = j < c ? 1 : j > c ? 0 : f.x;
        if (s.imgs) {
          s.want = Math.round(shape(p, x) * (s.count - 1));
          paintFrame(s, s.want, focusAt(j, x));
        } else if (anyFocus) {
          var fc = focusAt(j, x), pos = (fc[0] * 100).toFixed(1) + '% ' + (fc[1] * 100).toFixed(1) + '%';
          if (pos !== s.pos) { s.pos = pos; s.still.style.objectPosition = pos; if (v) v.style.objectPosition = pos; }
        }
        if (v && v.readyState > 0 && v.duration && !v.seeking) {
          var t = Math.min(v.duration * shape(p, j < c ? 1 : j > c ? 0 : f.x), v.duration - END);
          var step = moving && j === c ? (phone ? 0.02 : 0.008) : FINE;
          if (Math.abs(t - s.want) > step) { s.want = t; v.currentTime = t; }
        }
        // 4. Text: opacity from the part's own progress; focusable only while it can be seen.
        if (s.join) return;
        var held = s.el.contains(focus);
        var to = held ? 1 : Math.round(textOpacity((y - p.a) / p.len, p.len / vh) * 100) / 100;
        if (to !== s.to) { s.to = to; s.el.style.opacity = to; }
        var see = held || to > 0.05;
        if (see !== s.tab) { s.tab = see; tabbable(s.el, see); }
      });
    }

    function enable() {
      if (live || !segs.length) return;
      live = true; phone = mqPhone.matches; f = null; anyFocus = false;
      focusDefault = parseFocus(getComputedStyle(section).getPropertyValue('--footage-position')) || [0.5, 0.5];
      section.classList.add('is-live');
      frame = el('div', 'footage__frame');
      stage.appendChild(frame);
      segs.forEach(function (s) {
        s.layer = el('div', 'footage__layer');
        s.still = el('img'); s.still.alt = ''; s.still.decoding = 'async';
        s.layer.appendChild(s.still); frame.appendChild(s.layer);
        s.op = s.to = -1; s.tab = true; s.failed = s.ready = false; s.poster = posterOf(s); s.want = -1; s.pos = '';
        source(s);
      });
      on(window, 'scroll', wake);
      on(window, 'resize', onResize);
      on(window, 'orientationchange', relayout);
      on(window, 'pointerdown', onGesture);
      on(window, 'touchstart', onGesture);
      on(section, 'focusin', wake);
      on(section, 'focusout', wake);
      relayout();
    }

    function disable() {
      if (!live) return;
      live = false; cancelAnimationFrame(raf); raf = last = 0; f = null;
      offs.forEach(function (off) { off(); }); offs = [];
      segs.forEach(function (s) {
        unload(s);
        s.el.style.height = s.el.style.opacity = '';
        if (!s.tab) tabbable(s.el, true);
        s.layer = s.still = null;
      });
      frame.remove();
      section.classList.remove('is-live');
      section.style.removeProperty('--footage-aspect');
    }

    function onReduce() { if (mqReduce.matches) disable(); else enable(); }
    function onPhone() {
      if (!live || phone === mqPhone.matches) return;
      phone = mqPhone.matches; anyFocus = false;
      segs.forEach(function (s) {
        unload(s); s.failed = false; s.still.removeAttribute('src'); s.poster = posterOf(s); s.want = -1; s.pos = '';
        s.still.style.objectPosition = '';
        source(s);
      });
      relayout();
    }
    mqReduce.addEventListener('change', onReduce);
    mqPhone.addEventListener('change', onPhone);

    var inst = {
      element: section,
      // The scroll positions (document scrollY) where one clip hands over to the next. At scrollY the
      // outgoing clip shows its last frame; by fadeEnd the incoming clip has fully faded in.
      seams: function () {
        if (!live) return [];
        var base = scrollY + segs[0].el.getBoundingClientRect().top - vh / 2;
        return pl.segs.slice(1).map(function (p, i) {
          return { index: i, from: i, to: i + 1, scrollY: Math.ceil(base + p.a),
            fadeEnd: Math.ceil(base + p.a + p.band), kind: p.join || pl.segs[i].join ? 'join' : 'cut' };
        });
      },
      state: function () {
        var s = f && segs[f.segment], v = s && s.video;
        return {
          segment: f ? f.segment : 0,
          time: v ? v.currentTime : s && s.imgs && s.painted >= 0 ? s.painted / s.fps : 0,
          frame: s && s.imgs ? s.painted : null, want: s && s.imgs ? s.want : null,
          frames: segs.map(function (r) { return r.imgs ? r.loaded + '/' + r.count : null; }),
          ready: segs.map(function (r) { return !!r.ready; }),
          loaded: segs.map(function (r) { return r.video ? r.video.currentSrc || r.url : r.imgs ? r.pattern : null; }),
          opacity: segs.map(function (r) { return live ? r.op : 0; }),
          reducedMotion: mqReduce.matches, phone: live ? phone : mqPhone.matches, live: live,
          running: !!raf, playhead: P, target: T, fade: f ? f.fade : 1,
          settled: !raf && segs.every(function (r) {
            return r.op <= 0 || (r.imgs ? r.painted === r.want : !r.video || (r.ready && !r.video.seeking));
          })
        };
      },
      destroy: function () {
        disable();
        mqReduce.removeEventListener('change', onReduce);
        mqPhone.removeEventListener('change', onPhone);
        made.forEach(function (n) { n.remove(); });
        instances.splice(instances.indexOf(inst), 1);
        delete section.__footage;
      }
    };
    section.__footage = inst;
    instances.push(inst);
    if (!mqReduce.matches) enable();
    return inst;
  }

  var api = {
    mount: mount,
    instances: instances,
    _math: { linger: linger, hold: hold, edgeSlope: edgeSlope, ramp: ramp, plan: plan, shape: shape,
      frameAt: frameAt, ease: ease, textOpacity: textOpacity, parseFocus: parseFocus, frameUrl: frameUrl,
      loadOrder: loadOrder, nearest: nearest, cover: cover, DEFAULTS: DEFAULTS }
  };
  root.FootageScroll = api;

  if (typeof document !== 'undefined') {
    var auto = function () {
      document.querySelectorAll('[data-footage]').forEach(function (n) { mount(n); });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto);
    else auto();
  }
})(typeof window !== 'undefined' ? window : globalThis);
