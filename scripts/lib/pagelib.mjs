// Measurements that run inside the page, for the R checks (docs/checks.md, "R · Browser checks").
// `pageLib` is sent to the browser as text, so it must not use anything from this module.
// After `installPageLib(page)` the page has `globalThis.__designkaro` with the functions below.

export async function installPageLib(page) {
  await page.evaluate(`globalThis.__designkaro = (${pageLib.toString()})(); true`);
}

export function pageLib() {
  const D = document;
  const cs = (el) => getComputedStyle(el);
  const SKIP_TEXT = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'TEXTAREA', 'OPTION', 'TITLE', 'svg']);
  const INTERACTIVE = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="tab"], [role="switch"], [role="menuitem"], [tabindex]:not([tabindex="-1"])';

  function name(el) {
    let s = el.tagName.toLowerCase();
    if (el.id) s += `#${el.id}`;
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : [];
    if (cls.length) s += `.${cls.join('.')}`;
    return s;
  }

  function snippet(el, max = 44) {
    const t = (el.innerText || el.textContent || el.getAttribute('aria-label') || el.getAttribute('alt') || el.getAttribute('title') || '')
      .replace(/\s+/g, ' ').trim();
    return t.length > max ? `${t.slice(0, max - 1)}…` : t;
  }

  // Opacity of an element times the opacity of everything above it, remembered for one measurement.
  function opacityChain() {
    const memo = new Map();
    const f = (el) => {
      if (!el || el.nodeType !== 1) return 1;
      if (memo.has(el)) return memo.get(el);
      const v = parseFloat(cs(el).opacity) * f(el.parentElement);
      memo.set(el, v);
      return v;
    };
    return f;
  }

  const ownText = (el) => {
    let n = 0;
    for (const c of el.childNodes) if (c.nodeType === 3) n += c.data.replace(/\s+/g, ' ').trim().length;
    return n;
  };

  // True when the rect is cut away by an ancestor that clips (overflow other than visible, clip: rect(0…)).
  function clippedAway(el, r) {
    let x1 = r.left; let y1 = r.top; let x2 = r.right; let y2 = r.bottom;
    for (let a = el; a && a !== D.body && a !== D.documentElement; a = a.parentElement) {
      const s = cs(a);
      if (s.clip && /rect\(\s*0(px)?[\s,]+0(px)?[\s,]+0(px)?[\s,]+0(px)?\s*\)/.test(s.clip)) return true;
      if (s.overflowX !== 'visible' || s.overflowY !== 'visible') {
        const b = a.getBoundingClientRect();
        if (s.overflowX !== 'visible') { x1 = Math.max(x1, b.left); x2 = Math.min(x2, b.right); }
        if (s.overflowY !== 'visible') { y1 = Math.max(y1, b.top); y2 = Math.min(y2, b.bottom); }
        if (x2 - x1 < 2 || y2 - y1 < 2) return true;
      }
      if (s.position === 'fixed') break;
    }
    return false;
  }

  // Every text node a visitor can see, with its element and its on-screen box.
  function shownText(limit = 8000) {
    const op = opacityChain();
    const out = [];
    const range = D.createRange();
    const root = D.body || D.documentElement;
    const walker = D.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n && out.length < limit; n = walker.nextNode()) {
      const text = n.data.replace(/\s+/g, ' ').trim();
      if (!text) continue;
      const el = n.parentElement;
      if (!el || SKIP_TEXT.has(el.tagName) || el.closest('svg')) continue;
      const s = cs(el);
      if (s.visibility !== 'visible') continue;
      range.selectNodeContents(n);
      const r = range.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      if (r.right + scrollX <= 0 || r.bottom + scrollY <= 0) continue; // pushed off to the left or top
      if (op(el) < 0.1) continue;
      if (clippedAway(el, r)) continue;
      out.push({ node: n, el, text, rect: r });
    }
    return out;
  }

  function path(el) {
    const parts = [];
    for (let a = el; a && a !== D.body && a.parentElement; a = a.parentElement) {
      let i = 0;
      for (let s = a.previousElementSibling; s; s = s.previousElementSibling) if (s.tagName === a.tagName) i++;
      parts.push(`${a.tagName}:${i}`);
    }
    return parts.reverse().join('/');
  }

  function byPath(p) {
    let el = D.body;
    if (!p) return el;
    for (const part of p.split('/')) {
      const at = part.lastIndexOf(':');
      const tag = part.slice(0, at);
      let k = Number(part.slice(at + 1));
      let found = null;
      for (let c = el.firstElementChild; c; c = c.nextElementSibling) if (c.tagName === tag && k-- === 0) { found = c; break; }
      if (!found) return null;
      el = found;
    }
    return el;
  }

  // ---- colour
  const canvas = D.createElement('canvas');
  canvas.width = 1; canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  function parseColor(str) {
    if (!str || str === 'transparent') return [0, 0, 0, 0];
    const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i.exec(str);
    if (m) {
      const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
      return [+m[1], +m[2], +m[3], a];
    }
    // oklch(), color(), lab() …: let the canvas turn it into sRGB.
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#000';
    ctx.fillStyle = str;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  }
  const over = (top, under) => {
    const a = top[3];
    return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat(1);
  };
  const lum = (c) => {
    const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const hex = (c) => `#${c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
  const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

  // The colour drawn behind an element: its ancestors' backgrounds, composited, over the white canvas.
  function behind(el) {
    const layers = [];
    for (let a = el.parentElement; a; a = a.parentElement) {
      const bg = parseColor(cs(a).backgroundColor);
      if (bg[3] > 0) { layers.push(bg); if (bg[3] >= 0.99) break; }
    }
    let c = [255, 255, 255, 1];
    for (let i = layers.length - 1; i >= 0; i--) c = over(layers[i], c);
    return c;
  }

  // A box a visitor sees as a box: a fill that differs from what is behind it, a border on three or
  // more sides, a shadow, or a background picture or gradient.
  function painted(el) {
    const s = cs(el);
    if (s.backgroundImage && s.backgroundImage !== 'none') return true;
    if (s.boxShadow && s.boxShadow !== 'none') return true;
    const sides = ['Top', 'Right', 'Bottom', 'Left'].filter((k) => parseFloat(s[`border${k}Width`]) >= 1
      && !/none|hidden/.test(s[`border${k}Style`]) && parseColor(s[`border${k}Color`])[3] > 0.1).length;
    if (sides >= 3) return true;
    const fill = parseColor(s.backgroundColor);
    if (fill[3] <= 0.1) return false;
    const b = behind(el);
    const f = over(fill, b);
    return Math.abs(f[0] - b[0]) + Math.abs(f[1] - b[1]) + Math.abs(f[2] - b[2]) > 12;
  }

  const inFixed = (el) => { for (let a = el; a && a !== D.documentElement; a = a.parentElement) { const p = cs(a).position; if (p === 'fixed' || p === 'sticky') return true; } return false; };
  const firstHeading = (el) => { const h = el.querySelector('h1, h2, h3, h4'); return h ? snippet(h, 36) : snippet(el, 36); };

  // How many lines a block's text runs to (line fragments grouped by their height on screen).
  function lineCount(el) {
    const range = D.createRange();
    const rects = [];
    const walker = D.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.data.trim()) continue;
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) if (r.width > 1 && r.height > 1) rects.push(r);
    }
    rects.sort((a, b) => a.top - b.top);
    let lines = 0; let bottom = -Infinity;
    for (const r of rects) {
      const mid = (r.top + r.bottom) / 2;
      if (mid > bottom) { lines++; bottom = r.bottom; } else bottom = Math.max(bottom, r.bottom);
    }
    return lines;
  }

  // The largest all-empty rectangle in a grid of cells (1 = content), by the histogram method.
  function largestEmpty(grid, W, H) {
    const hts = new Int32Array(W);
    let best = { area: 0, x: 0, y: 0, w: 0, h: 0 };
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) hts[x] = grid[y * W + x] ? 0 : hts[x] + 1;
      const stack = [];
      for (let x = 0; x <= W; x++) {
        const h = x < W ? hts[x] : 0;
        let start = x;
        while (stack.length && stack[stack.length - 1][1] >= h) {
          const [sx, sh] = stack.pop();
          const area = sh * (x - sx);
          if (area > best.area) best = { area, x: sx, y: y - sh + 1, w: x - sx, h: sh };
          start = sx;
        }
        stack.push([start, h]);
      }
    }
    return best;
  }

  // The header that stays at the top of the window while the page scrolls (fixed or sticky).
  function stickyHeader() {
    const vw = innerWidth; const vh = innerHeight;
    const op = opacityChain();
    let best = null;
    for (const el of D.body.querySelectorAll('*')) {
      const p = cs(el).position;
      if (p !== 'fixed' && p !== 'sticky') continue;
      const r = el.getBoundingClientRect();
      if (r.top > 2 || r.bottom < 24 || r.bottom > Math.min(240, vh * 0.35) || r.width < vw * 0.5) continue;
      if (cs(el).visibility !== 'visible' || op(el) < 0.1) continue;
      if (!best || r.bottom > best.bottom) best = { el, top: r.top, bottom: r.bottom, where: name(el) };
    }
    return best;
  }

  // Where a link target's first visible words (or the target itself) sit on screen.
  function targetTop(t) {
    const range = D.createRange();
    const walker = D.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.data.trim() || !n.parentElement || cs(n.parentElement).visibility !== 'visible') continue;
      range.selectNodeContents(n);
      const r = range.getBoundingClientRect();
      if (r.width > 1 && r.height > 1) return { top: r.top, bottom: r.bottom, text: n.data.trim().replace(/\s+/g, ' ').slice(0, 36) };
    }
    const r = t.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, text: snippet(t, 36) };
  }

  // ---- repeated sets (R13–R15): a list or grid of like items, laid out by the data, not by hand.
  // A list or table, or a parent with 3+ children of the same tag and (first) class; plain text
  // (p, headings, spans) and page parts (section, header…) are never items.
  const NOT_ITEM = /^(P|H[1-6]|SPAN|BR|HR|IMG|SVG|PICTURE|SOURCE|VIDEO|INPUT|LABEL|EM|STRONG|B|I|U|SMALL|CODE|PRE|BLOCKQUOTE|SECTION|MAIN|HEADER|FOOTER|NAV|ASIDE|SCRIPT|STYLE|TEMPLATE|NOSCRIPT|LINK|META|OPTION|THEAD|TFOOT|CAPTION|COLGROUP)$/;
  let setMemo = new Map();
  function repeatedSet(el) {
    if (!el || el.nodeType !== 1 || el === D.body || el === D.documentElement || el.tagName === 'MAIN') return false;
    if (setMemo.has(el)) return setMemo.get(el);
    let yes = false;
    const role = el.getAttribute('role') || '';
    if (el.tagName === 'TABLE' || /^(list|grid|table|feed|listbox|rowgroup|tree|treegrid)$/.test(role)) yes = true;
    else if (/^(UL|OL|DL|MENU|TBODY)$/.test(el.tagName)) yes = el.children.length >= 2;
    else {
      // classless children count only when the parent lays them out as a grid or row (tiles), or are list-like
      const laidOut = /grid|flex/.test(cs(el).display);
      const counts = new Map();
      for (const c of el.children) {
        if (NOT_ITEM.test(c.tagName)) continue;
        const cls = c.classList[0] || '';
        if (!cls && !laidOut && !/^(LI|TR|ARTICLE|A|BUTTON|FIGURE|DT|DD)$/.test(c.tagName)) continue;
        const k = `${c.tagName}.${cls}`;
        const n = (counts.get(k) || 0) + 1;
        counts.set(k, n);
        if (n >= 3) { yes = true; break; }
      }
    }
    setMemo.set(el, yes);
    return yes;
  }
  // True when the element is a repeated set or one of its items (or a wrapper the same size as one).
  function inRepeated(el) {
    const r0 = el.getBoundingClientRect();
    for (let a = el; a && a !== D.body; a = a.parentElement) {
      if (a !== el) {
        const r = a.getBoundingClientRect();
        if (Math.abs(r.left - r0.left) > 4 || Math.abs(r.right - r0.right) > 4 || Math.abs(r.top - r0.top) > 4 || Math.abs(r.bottom - r0.bottom) > 4) break;
      }
      if (repeatedSet(a) || repeatedSet(a.parentElement)) return true;
    }
    return false;
  }

  // R7: an absolutely placed ::before or ::after larger than the control is its real hit area.
  function hitArea(el) {
    let best = null;
    for (const p of ['::before', '::after']) {
      const s = getComputedStyle(el, p);
      if (!s.content || s.content === 'none' || s.content === 'normal' || s.display === 'none') continue;
      if ((s.position !== 'absolute' && s.position !== 'fixed') || s.pointerEvents === 'none' || s.visibility === 'hidden') continue;
      const w = parseFloat(s.width); const h = parseFloat(s.height);
      if (w > 0 && h > 0 && (!best || w * h > best.width * best.height)) best = { width: w, height: h };
    }
    return best;
  }

  // R8: how far an element's text runs past its box, from the Range rects of the text itself, so a hit
  // area or decoration drawn by an empty ::before/::after (which also makes scrollWidth grow) never counts.
  // Same edge as scrollWidth: the padding box, or the content box of a box that clips or scrolls.
  function textSpill(el) {
    const s = cs(el); const r = el.getBoundingClientRect();
    const clips = s.overflowX !== 'visible';
    const rtl = s.direction === 'rtl';
    const range = D.createRange();
    let far = null;
    const walker = D.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.data.trim() || !n.parentElement || SKIP_TEXT.has(n.parentElement.tagName)) continue;
      range.selectNodeContents(n);
      for (const q of range.getClientRects()) {
        if (q.width < 0.5) continue;
        const x = rtl ? q.left : q.right;
        far = far === null ? x : rtl ? Math.min(far, x) : Math.max(far, x);
      }
    }
    if (far === null) return 0;
    if (rtl) return r.left + el.clientLeft + (clips ? parseFloat(s.paddingLeft) : 0) - far;
    return far - (r.left + el.clientLeft + el.clientWidth - (clips ? parseFloat(s.paddingRight) : 0));
  }
  const textPseudo = (el) => ['::before', '::after'].some((p) => { const c = getComputedStyle(el, p).content; return !!c && !/^(none|normal|""|'')$/.test(c); });

  // ---- R20–R22 helpers
  // Deliberate overlays and parts a visitor does not see as page content.
  const OVERLAY = 'dialog, [role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"], [role="tooltip"], [popover], [aria-modal="true"], [aria-hidden="true"], [inert]';
  // The fixed or sticky part an element rides in (the outermost one), or null for the page itself.
  function layerOf(el) {
    let layer = null;
    for (let a = el; a && a !== D.documentElement; a = a.parentElement) {
      const p = cs(a).position;
      if (p === 'fixed' || p === 'sticky') layer = a;
    }
    return layer;
  }
  // The window area an element's ancestors leave it (each that clips or scrolls cuts it down), remembered.
  function clipper() {
    const memo = new Map();
    const box = (el) => {
      if (!el || el === D.body || el === D.documentElement) return { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
      if (memo.has(el)) return memo.get(el);
      const s = cs(el);
      let b = s.position === 'fixed' ? { left: 0, top: 0, right: innerWidth, bottom: innerHeight } : { ...box(el.parentElement) };
      if (s.overflowX !== 'visible' || s.overflowY !== 'visible') {
        const r = el.getBoundingClientRect();
        if (s.overflowX !== 'visible') { b.left = Math.max(b.left, r.left); b.right = Math.min(b.right, r.right); }
        if (s.overflowY !== 'visible') { b.top = Math.max(b.top, r.top); b.bottom = Math.min(b.bottom, r.bottom); }
      }
      if (s.clip && /rect\(\s*0(px)?[\s,]+0(px)?[\s,]+0(px)?[\s,]+0(px)?\s*\)/.test(s.clip)) b = { left: 0, top: 0, right: 0, bottom: 0 };
      memo.set(el, b);
      return b;
    };
    // `from`: the first element whose own overflow cuts (the text's parent; a control's parent).
    return (from, r) => {
      const b = box(from);
      const c = { left: Math.max(r.left, b.left), top: Math.max(r.top, b.top), right: Math.min(r.right, b.right), bottom: Math.min(r.bottom, b.bottom) };
      return c.right - c.left >= 2 && c.bottom - c.top >= 2 ? c : null;
    };
  }
  const unionOf = (rects) => rects.reduce((u, q) => ({ left: Math.min(u.left, q.left), top: Math.min(u.top, q.top), right: Math.max(u.right, q.right), bottom: Math.max(u.bottom, q.bottom) }),
    { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity });
  // How many lines a set of rects sits on (grouped by their height on screen).
  function linesOf(rects) {
    const rs = [...rects].filter((q) => q.width > 0.5 && q.height > 0.5).sort((a, b) => a.top - b.top);
    let n = 0; let bottom = -Infinity;
    for (const q of rs) {
      if ((q.top + q.bottom) / 2 > bottom) { n++; bottom = q.bottom; } else bottom = Math.max(bottom, q.bottom);
    }
    return n;
  }

  // Pinned stages (R23; R14 leaves their sections out): an element with position: sticky (stuck to the
  // top) at least half a screen tall whose parent lets it stay pinned for at least half a screen of
  // scrolling, and GSAP's pinned elements (the child of a .pin-spacer). For each: the scroll range it
  // should hold for (document scrollY) and whether it fills the screen. Headers, navs and dialogs are
  // left out.
  function stageCandidates() {
    const vh = innerHeight; const vw = D.documentElement.clientWidth;
    const op = opacityChain();
    const out = [];
    const fills = (r) => r.width >= vw * 0.9 && r.height >= vh * 0.9;
    for (const el of D.body ? D.body.querySelectorAll('*') : []) {
      const s = cs(el);
      if (s.position !== 'sticky' || s.visibility !== 'visible' || op(el) < 0.1) continue;
      if (el.closest('header, nav, thead, dialog, [role="toolbar"], [role="banner"], [role="dialog"]')) continue;
      const top = parseFloat(s.top);
      if (Number.isNaN(top)) continue; // stuck to the bottom (top: auto): not a stage
      const now = el.getBoundingClientRect();
      if (now.height < vh * 0.5 || now.width < 2) continue;
      let p = el.parentElement;
      while (p && p !== D.body && cs(p).display === 'contents') p = p.parentElement;
      if (!p) continue;
      // Where it sits in the page when it is not stuck: position: relative lays it out the same way.
      const keep = el.style.getPropertyValue('position'); const prio = el.style.getPropertyPriority('position');
      el.style.setProperty('position', 'relative', 'important');
      const r = el.getBoundingClientRect();
      el.style.setProperty('position', keep, prio);
      const ps = cs(p); const pr = p.getBoundingClientRect();
      const travel = pr.bottom - parseFloat(ps.paddingBottom) - parseFloat(ps.borderBottomWidth) - r.bottom;
      if (travel < vh * 0.5) continue;
      const start = Math.max(0, r.top + scrollY - top);
      out.push({ el, parent: p, start, end: start + travel, fills: fills(now), gsap: false });
    }
    for (const sp of D.querySelectorAll('.pin-spacer')) {
      const el = sp.firstElementChild;
      if (!el) continue;
      const sr = sp.getBoundingClientRect(); const r = el.getBoundingClientRect();
      const travel = sr.height - r.height;
      if (travel < vh * 0.5 || r.height < vh * 0.5) continue;
      const start = Math.max(0, sr.top + scrollY);
      out.push({ el, parent: sp, start, end: start + travel, fills: fills(r), gsap: true });
    }
    return out;
  }

  return {
    // R1: is the document wider than the window, and which element sticks out furthest?
    overflowX() {
      const de = D.documentElement;
      const winW = de.clientWidth;
      const docW = Math.max(de.scrollWidth, D.body ? D.body.scrollWidth : 0);
      if (docW <= winW + 1) return null;
      let worst = null;
      for (const el of D.body.querySelectorAll('*')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        const out = r.right + scrollX - winW;
        if (out <= 1) continue;
        if (cs(el).position === 'fixed') continue;
        let held = false;
        for (let a = el.parentElement; a && a !== D.body && a !== de; a = a.parentElement) {
          const s = cs(a);
          if (s.overflowX !== 'visible' || s.position === 'fixed') { held = true; break; }
        }
        if (held) continue;
        if (!worst || out > worst.out) worst = { where: name(el), width: Math.round(r.width), out: Math.round(out), text: snippet(el, 30) };
      }
      if (!worst) {
        // No box sticks out, so content spills out of one (a long word, a ::before/::after): take the deepest.
        let deepest = null;
        for (const el of D.body.querySelectorAll('*')) {
          const r = el.getBoundingClientRect();
          if (r.left + scrollX + el.scrollWidth <= winW + 1 || cs(el).position === 'fixed') continue;
          let held = false;
          for (let a = el.parentElement; a && a !== D.body && a !== de; a = a.parentElement) if (cs(a).overflowX !== 'visible') { held = true; break; }
          if (held) continue;
          if (!deepest || deepest.contains(el)) deepest = el;
        }
        if (deepest) {
          const r = deepest.getBoundingClientRect();
          worst = { where: `content of ${name(deepest)}`, width: Math.round(r.width), out: Math.round(r.left + scrollX + deepest.scrollWidth - winW), text: snippet(deepest, 30) };
        }
      }
      return { docW, winW, worst };
    },

    // R2: where the headline and the main action sit when the page opens.
    fold() {
      const op = opacityChain();
      const seen = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && cs(el).visibility === 'visible' && op(el) >= 0.1; };
      const h1 = [...D.querySelectorAll('h1')].find(seen) || [...D.querySelectorAll('h1')][0];
      if (!h1) return null;
      const top = (el) => el.getBoundingClientRect().top + scrollY;
      const bottom = (el) => el.getBoundingClientRect().bottom + scrollY;
      let hero = h1.closest('header, section, [role="banner"], [class*="hero" i], [id*="hero" i]');
      const areas = hero ? [hero] : [h1.parentElement, h1.parentElement?.parentElement].filter(Boolean);
      const prominent = (el) => {
        if (el.tagName === 'BUTTON' || el.type === 'submit') return true;
        const s = cs(el);
        const bg = parseColor(s.backgroundColor);
        const border = parseFloat(s.borderTopWidth) >= 1 && s.borderTopStyle !== 'none' && parseColor(s.borderTopColor)[3] > 0.1;
        return bg[3] > 0.1 || border || /\b(btn|button|cta)/i.test(typeof el.className === 'string' ? el.className : '');
      };
      let action = null;
      for (const area of areas) {
        action = [...area.querySelectorAll('a[href], button, [role="button"], input[type="submit"], input[type="button"]')]
          .find((el) => !el.closest('nav') && seen(el) && prominent(el));
        if (action) { hero = area; break; }
      }
      return {
        vh: innerHeight,
        h1: { text: snippet(h1), top: Math.round(top(h1)), bottom: Math.round(bottom(h1)) },
        action: action ? { text: snippet(action), where: name(action), top: Math.round(top(action)), bottom: Math.round(bottom(action)) } : null,
      };
    },

    // R3: contrast of every visible text block on the colours it is actually drawn on.
    contrast() {
      const op = opacityChain();
      const media = [];
      for (const el of D.body.querySelectorAll('*')) {
        const tag = el.tagName.toUpperCase();
        const s = cs(el);
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        const isMedia = /^(IMG|VIDEO|CANVAS|IFRAME|OBJECT|EMBED)$/.test(tag) || (tag === 'SVG' && r.width * r.height >= 2500)
          || (s.backgroundImage && s.backgroundImage !== 'none');
        if (!isMedia || s.visibility !== 'visible' || op(el) < 0.1) continue;
        media.push({ el, r });
      }
      const groups = new Map();
      for (const t of shownText()) {
        const g = groups.get(t.el);
        if (g) { g.rect = { left: Math.min(g.rect.left, t.rect.left), top: Math.min(g.rect.top, t.rect.top), right: Math.max(g.rect.right, t.rect.right), bottom: Math.max(g.rect.bottom, t.rect.bottom) }; g.text += ` ${t.text}`; }
        else groups.set(t.el, { rect: { left: t.rect.left, top: t.rect.top, right: t.rect.right, bottom: t.rect.bottom }, text: t.text });
      }
      const failing = [];
      let checked = 0; let notMeasured = 0;
      for (const [el, g] of groups) {
        if (el.closest(':disabled, [aria-disabled="true"]')) continue;
        const layers = [];
        let base = null; let unsure = false;
        const cx = (g.rect.left + g.rect.right) / 2, cy = (g.rect.top + g.rect.bottom) / 2;
        for (let a = el; a; a = a.parentElement) {
          const s = cs(a);
          // An ancestor whose box does not cover the text (a 1px line the label hangs off, text
          // positioned outside its parent) is not what the text sits on: look further up.
          if (a !== D.documentElement && a !== D.body) {
            const r = a.getBoundingClientRect();
            if (!(r.left <= cx && cx <= r.right && r.top <= cy && cy <= r.bottom)) continue;
          }
          if (s.backgroundImage && s.backgroundImage !== 'none') { unsure = true; break; }
          const bg = parseColor(s.backgroundColor);
          if (bg[3] > 0) { layers.push(bg); if (bg[3] >= 0.99) { base = a; break; } }
        }
        if (!unsure) {
          const box = base || D.documentElement;
          unsure = media.some((m) => m.el !== el && !m.el.contains(el) && !el.contains(m.el) && box.contains(m.el) && overlaps(m.r, g.rect));
        }
        const s = cs(el);
        const fgRaw = parseColor(s.webkitTextFillColor || s.color);
        const between = base ? op(el) / Math.max(op(base), 0.001) : op(el);
        const alpha = fgRaw[3] * Math.min(1, between);
        if (unsure || alpha < 0.05) { notMeasured++; continue; }
        if (!base) layers.push([255, 255, 255, 1]); // nothing opaque behind: the white canvas
        let bg = layers[layers.length - 1];
        for (let i = layers.length - 2; i >= 0; i--) bg = over(layers[i], bg);
        const fg = over([fgRaw[0], fgRaw[1], fgRaw[2], alpha], bg);
        const l1 = lum(fg); const l2 = lum(bg);
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        const size = parseFloat(s.fontSize);
        const weight = parseInt(s.fontWeight, 10) || 400;
        const large = size >= 24 || (size >= 18.66 && weight >= 700);
        const need = large ? 3 : 4.5;
        checked++;
        if (ratio < need) {
          const text = g.text.length > 40 ? `${g.text.slice(0, 39)}…` : g.text;
          failing.push({ text, ratio: Math.floor(ratio * 100) / 100, need, fg: hex(fg), bg: hex(bg), size: Math.round(size), weight, where: name(el) });
        }
      }
      failing.sort((a, b) => a.ratio - b.ratio);
      return { checked, notMeasured, count: failing.length, worst: failing.slice(0, 5) };
    },

    // R4: how much text a visitor sees, in total and per section.
    visibleText() {
      const shown = shownText();
      const sections = new Set(D.querySelectorAll('main > *, section, article'));
      const per = new Map();
      for (const s of sections) per.set(s, 0);
      let chars = 0;
      for (const t of shown) {
        chars += t.text.length;
        for (let a = t.el; a; a = a.parentElement) if (per.has(a)) per.set(a, per.get(a) + t.text.length);
      }
      const out = {};
      for (const [el, n] of per) {
        const hasMedia = [...el.querySelectorAll('img, video, picture, svg, canvas')].some((m) => { const r = m.getBoundingClientRect(); return r.width > 20 && r.height > 20 && cs(m).visibility === 'visible'; });
        out[path(el)] = { chars: n, media: hasMedia, where: name(el), text: snippet(el, 36) };
      }
      return { chars, sections: out };
    },

    // R5 (motion on): the elements with content that are visible now.
    visibleElements(limit = 4000) {
      const op = opacityChain();
      const out = [];
      for (const el of D.body.querySelectorAll('*')) {
        if (out.length >= limit) break;
        const tag = el.tagName.toUpperCase();
        if (el.parentElement?.closest('svg')) continue;
        const content = /^(IMG|VIDEO|SVG|CANVAS|PICTURE|IFRAME|INPUT|BUTTON|SELECT|TEXTAREA)$/.test(tag) || (!SKIP_TEXT.has(el.tagName) && ownText(el) > 0);
        if (!content) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        if (cs(el).visibility !== 'visible' || op(el) < 0.1) continue;
        out.push(path(el));
      }
      return out;
    },

    // R5 (reduced motion): which of those elements are hidden now, grouped by the element that hides them.
    hiddenNow(paths) {
      const op = opacityChain();
      const groups = new Map();
      let count = 0;
      for (const p of paths) {
        const el = byPath(p);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        if (cs(el).visibility === 'visible' && op(el) >= 0.1) continue;
        count++;
        let culprit = el;
        for (let a = el; a && a !== D.body; a = a.parentElement) {
          const s = cs(a);
          const parentVisible = !a.parentElement || cs(a.parentElement).visibility === 'visible';
          if (parseFloat(s.opacity) < 0.1 || (s.visibility !== 'visible' && parentVisible)) culprit = a;
        }
        const g = groups.get(culprit) || { where: name(culprit), text: snippet(culprit), opacity: Math.round(parseFloat(cs(culprit).opacity) * 100) / 100, n: 0 };
        g.n++;
        groups.set(culprit, g);
      }
      return { count, blocks: [...groups.values()] };
    },

    // R7: controls smaller than 44 × 44 px (links inside a sentence are fine).
    tapTargets() {
      const op = opacityChain();
      const docW = D.documentElement.scrollWidth;
      const small = [];
      for (const el of D.querySelectorAll(INTERACTIVE)) {
        if (el.closest('[inert], [aria-hidden="true"]')) continue;
        if (el.parentElement?.closest(INTERACTIVE)) continue; // the outer control is the target
        let r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        if (r.right + scrollX <= 0 || r.left + scrollX >= docW) continue;
        if (cs(el).visibility !== 'visible' || op(el) < 0.1 || clippedAway(el, r)) continue;
        if (cs(el).display === 'inline' && el.parentElement && ownText(el.parentElement) > 5) continue;
        if ((el.type === 'checkbox' || el.type === 'radio') && el.labels?.length) {
          for (const l of el.labels) { const lr = l.getBoundingClientRect(); if (lr.width * lr.height > r.width * r.height) r = lr; }
        }
        const ha = hitArea(el); // an absolutely placed ::before/::after hit area (references/dashboards.md)
        if (ha && ha.width * ha.height > r.width * r.height) r = { width: Math.max(r.width, ha.width), height: Math.max(r.height, ha.height) };
        if (r.width >= 43.5 && r.height >= 43.5) continue;
        small.push({ where: name(el), text: snippet(el, 24), w: Math.round(r.width), h: Math.round(r.height) });
      }
      return { count: small.length, first: small.slice(0, 5) };
    },

    // R8: text cut off or spilling out of its box (scroll areas and ellipsis are on purpose). Overhang of
    // 2px or less (glyphs at line-height 1) and empty ::before/::after boxes (hit areas) do not count.
    textOverflow() {
      const op = opacityChain();
      const out = [];
      for (const el of D.body.querySelectorAll('*')) {
        if (SKIP_TEXT.has(el.tagName) || ownText(el) === 0) continue;
        if (el.clientWidth <= 2 || el.clientHeight <= 2) continue; // inline elements report 0
        let extra = el.scrollWidth - el.clientWidth;
        if (extra <= 2) continue;
        const s = cs(el);
        if (/(auto|scroll)/.test(s.overflowX) || s.textOverflow === 'ellipsis') continue;
        if (s.visibility !== 'visible' || op(el) < 0.1) continue;
        if (clippedAway(el, el.getBoundingClientRect())) continue; // screen-reader-only text (1px, clipped)
        let scroller = false;
        for (let a = el.parentElement; a && a !== D.body; a = a.parentElement) if (/(auto|scroll)/.test(cs(a).overflowX)) { scroller = true; break; }
        if (scroller) continue;
        if (!textPseudo(el)) extra = Math.min(extra, textSpill(el));
        if (extra <= 2) continue;
        out.push({ where: name(el), text: snippet(el, 36), extra: Math.round(extra), cut: s.overflowX !== 'visible' });
      }
      return out;
    },

    // R9: web fonts that failed, and one tagged element per web-font family to ask what it is drawn in.
    fontsInfo() {
      // Families whose @font-face rules only name local() fonts are metric fallbacks (Next.js and
      // others make them), not web fonts: their failing on a computer without that font is fine.
      const localFams = new Set(); const urlFams = new Set();
      const visit = (rules) => {
        for (const rule of rules) {
          if (rule.type === 5) { // CSSRule.FONT_FACE_RULE
            const fam = rule.style.getPropertyValue('font-family').replace(/^["']|["']$/g, '').trim().toLowerCase();
            (/url\(/i.test(rule.style.getPropertyValue('src')) ? urlFams : localFams).add(fam);
          } else if (rule.cssRules) visit(rule.cssRules);
        }
      };
      for (const sheet of D.styleSheets) { try { visit(sheet.cssRules); } catch { /* another site's stylesheet */ } }
      const web = new Map();
      const failed = [];
      if (D.fonts) {
        D.fonts.forEach((f) => {
          const fam = f.family.replace(/^["']|["']$/g, '').trim();
          if (localFams.has(fam.toLowerCase()) && !urlFams.has(fam.toLowerCase())) return;
          web.set(fam.toLowerCase(), fam);
          if (f.status === 'error') {
            const weight = f.weight === 'normal' || f.weight === '400' ? '' : ` ${f.weight}`;
            failed.push(`${fam}${weight}${f.style === 'normal' ? '' : ` ${f.style}`}`);
          }
        });
      }
      const reps = [];
      const keys = new Set();
      for (const t of shownText(3000)) {
        if (reps.length >= 12) break;
        const s = cs(t.el);
        const first = s.fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '');
        if (!web.has(first.toLowerCase())) continue;
        const key = `${first.toLowerCase()}|${s.fontWeight}|${s.fontStyle}`;
        if (keys.has(key)) continue;
        keys.add(key);
        t.el.setAttribute('data-dk-font', String(reps.length));
        reps.push({ i: reps.length, family: web.get(first.toLowerCase()), where: name(t.el), text: snippet(t.el, 30) });
      }
      return { failed: [...new Set(failed)], reps };
    },
    clearFontTags() { for (const el of D.querySelectorAll('[data-dk-font]')) el.removeAttribute('data-dk-font'); return true; },

    // R10: images that finished loading with nothing to show. SVGs only count when their request failed.
    brokenImages(failedUrls) {
      const failed = new Set(failedUrls || []);
      const out = [];
      for (const img of D.images) {
        const src = img.currentSrc || img.src || '';
        if (!img.complete || img.naturalWidth > 0) continue;
        if (!img.hasAttribute('src') && !img.hasAttribute('srcset')) continue;
        if (/\.svg(\?|#|$)|^data:image\/svg/i.test(src) && !failed.has(src)) continue;
        out.push({ src, where: name(img), alt: img.getAttribute('alt') || '' });
      }
      return out;
    },

    // R11: the biggest image in the first screen.
    heroImage() {
      const vw = innerWidth; const vh = innerHeight;
      let best = null;
      for (const img of D.images) {
        const r = img.getBoundingClientRect();
        const w = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0));
        const h = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
        const area = w * h;
        if (area < 0.15 * vw * vh) continue;
        if (!best || area > best.area) best = { src: img.currentSrc || img.src, area, where: name(img) };
      }
      return best;
    },

    pageHeight() { return Math.max(D.documentElement.scrollHeight, D.body ? D.body.scrollHeight : 0); },

    // R13: cards and boxes cut by the bottom of the first screen, with only 1–95px of them showing.
    // Full-bleed bands and photos, pictures, controls, small boxes and fixed/sticky parts are left out, and
    // so are lists and grids of like items and their items (a list crossing the fold is normal).
    foldCut() {
      const vw = innerWidth; const vh = innerHeight;
      const op = opacityChain();
      const cut = [];
      setMemo = new Map();
      for (const el of D.body.querySelectorAll('*')) {
        if (/^(IMG|VIDEO|PICTURE|CANVAS|SVG|IFRAME|INPUT|SELECT|TEXTAREA|BUTTON|OPTION)$/i.test(el.tagName) || el.closest('svg')) continue;
        const r = el.getBoundingClientRect();
        const showing = vh - r.top;
        if (r.top >= vh || r.bottom <= vh || showing < 1 || showing > 95) continue;
        if (r.height < 64 || r.width < 100) continue;
        if (r.left <= 1 && r.right >= vw - 1) continue; // a full-bleed band
        if (cs(el).visibility !== 'visible' || op(el) < 0.1 || inFixed(el)) continue;
        if (clippedAway(el, { left: r.left, right: r.right, top: r.top, bottom: vh })) continue;
        if (!painted(el) || inRepeated(el)) continue;
        cut.push({ el, showing: Math.round(showing), w: Math.round(r.width), h: Math.round(r.height) });
      }
      return cut.filter((c) => !cut.some((o) => o !== c && o.el.contains(c.el)))
        .map((c) => ({ where: name(c.el), text: snippet(c.el, 30), showing: c.showing, w: c.w, h: c.h }));
    },

    // R14: sections with a big blank area. The largest empty rectangle left by the section's visible
    // content (text blocks, pictures, controls and painted boxes, each grown by 8px) as a share of the
    // section's box. Spread-out whitespace (gutters, margins, line gaps) never makes one big rectangle;
    // a half-empty hero or an empty column does. Photo sections and sections under 200px are left out.
    // A list or grid of like items fills its whole box (rows and tiles are laid out by the data), and a
    // section that is itself one is left out.
    emptyAreas(min = 0.35) {
      const vw = innerWidth;
      const op = opacityChain();
      const out = [];
      const C = 8;
      setMemo = new Map();
      const stages = stageCandidates();
      for (const sec of new Set(D.querySelectorAll('main > *, section, article, header'))) {
        const R = sec.getBoundingClientRect();
        if (R.height < 200 || R.width < 200 || repeatedSet(sec)) continue;
        if (/^(IMG|VIDEO|CANVAS|SVG|PICTURE|IFRAME|OBJECT|EMBED|FIGURE)$/i.test(sec.tagName)) continue; // a picture placed straight in main is content, not a section
        const ss = cs(sec);
        if (ss.visibility !== 'visible' || op(sec) < 0.1 || /url\(/.test(ss.backgroundImage)) continue;
        if (R.right <= 0 || R.left >= vw || clippedAway(sec, R)) continue; // off to the side (a sideways track)
        // GSAP's pin spacer is scroll distance, not blank design: skip it and anything holding one.
        // The same for a section that pins a stage with position: sticky.
        if (sec.classList.contains('pin-spacer') || sec.querySelector('.pin-spacer')) continue;
        if (stages.some((st) => sec.contains(st.el))) continue;
        const boxes = [];
        let photo = false; let hiddenText = false;
        const contentful = (el) => [...el.querySelectorAll('*')].some((d) => ownText(d) > 0 || /^(IMG|VIDEO|SVG|CANVAS|PICTURE|IFRAME|INPUT|SELECT|TEXTAREA|BUTTON)$/i.test(d.tagName));
        for (const el of sec.querySelectorAll('*')) {
          if (el.parentElement?.closest('svg')) continue;
          const tag = el.tagName.toUpperCase();
          const r = el.getBoundingClientRect();
          if (r.width < 2 || r.height < 2) continue;
          const s = cs(el);
          const text = !SKIP_TEXT.has(el.tagName) && ownText(el) > 0;
          if (s.visibility !== 'visible' || op(el) < 0.1) { if (text) hiddenText = true; continue; }
          const media = /^(IMG|VIDEO|SVG|CANVAS|PICTURE|IFRAME|OBJECT|EMBED|INPUT|SELECT|TEXTAREA|BUTTON)$/.test(tag);
          // A painted box the size of the section that holds the content is the section's own
          // background; one with nothing inside (a picture slot, a colour block) is content itself.
          const full = r.left <= R.left + 1 && r.right >= R.right - 1 && r.top <= R.top + 1 && r.bottom >= R.bottom - 1;
          const box = painted(el) && (!full || !contentful(el));
          if ((media || /url\(/.test(s.backgroundImage)) && r.width * r.height >= 0.6 * R.width * R.height) photo = true;
          if (media || text || box || repeatedSet(el)) boxes.push(r);
          // Rules (a border on one side, an <hr>) are ink too: a ruled list is not an empty area.
          if (!box) {
            for (const k of ['Top', 'Bottom', 'Left', 'Right']) {
              const w = parseFloat(s[`border${k}Width`]);
              if (!(w >= 1) || /none|hidden/.test(s[`border${k}Style`]) || parseColor(s[`border${k}Color`])[3] <= 0.1) continue;
              boxes.push(k === 'Top' ? { left: r.left, right: r.right, top: r.top, bottom: r.top + w }
                : k === 'Bottom' ? { left: r.left, right: r.right, top: r.bottom - w, bottom: r.bottom }
                  : k === 'Left' ? { left: r.left, right: r.left + w, top: r.top, bottom: r.bottom }
                    : { left: r.right - w, right: r.right, top: r.top, bottom: r.bottom });
            }
          }
        }
        // Content hidden by an animation or a state (a carousel, stacked panels, a reveal still to
        // come) cannot be judged: leave the section out rather than guess.
        if (hiddenText) continue;
        if (photo) continue; // a deliberate full-bleed picture
        const W = Math.ceil(R.width / C); const H = Math.ceil(R.height / C);
        const grid = new Uint8Array(W * H);
        for (const r of boxes) {
          const x0 = Math.max(0, Math.floor((r.left - R.left - C) / C)); const x1 = Math.min(W, Math.ceil((r.right - R.left + C) / C));
          const y0 = Math.max(0, Math.floor((r.top - R.top - C) / C)); const y1 = Math.min(H, Math.ceil((r.bottom - R.top + C) / C));
          for (let y = y0; y < y1; y++) grid.fill(1, y * W + x0, y * W + Math.max(x0, x1));
        }
        const e = largestEmpty(grid, W, H);
        const share = e.area / (W * H);
        if (share <= min) continue;
        const cx = (e.x + e.w / 2) / W; const cy = (e.y + e.h / 2) / H;
        const where = [cy < 0.34 ? 'at the top' : cy > 0.66 ? 'at the bottom' : '', cx < 0.34 ? 'on the left' : cx > 0.66 ? 'on the right' : '']
          .filter(Boolean).join(', ') || 'in the middle';
        out.push({ el: sec, where: name(sec), text: firstHeading(sec), share: Math.round(share * 100), w: Math.round(e.w * C), h: Math.round(e.h * C), place: where, secW: Math.round(R.width), secH: Math.round(R.height) });
      }
      // A flagged section that holds another flagged one: report the inner one only.
      return out.filter((o) => !out.some((i) => i !== o && o.el.contains(i.el))).map(({ el, ...rest }) => rest);
    },

    // R15: distinct left edges of text blocks inside main (x positions within 8px are one edge).
    // Centred and right-aligned text, code, tables, forms, figures, nav and controls are left out, and
    // so are one-line blocks under 40 characters (labels, dates, prices, captions). A list or grid of like
    // items counts once, at its leftmost text edge: its columns repeat the same alignment.
    textEdges() {
      const main = D.querySelector('main') || D.body;
      const op = opacityChain();
      setMemo = new Map();
      const outerSet = (b) => { let set = null; for (let a = b; a && a !== main && a.parentElement; a = a.parentElement) if (repeatedSet(a.parentElement)) set = a.parentElement; return set; };
      const sets = new Map();
      const SKIP = 'pre, code, table, svg, figure, form, nav, button, select, label, summary, [role="button"], [aria-hidden="true"], dialog';
      const blocks = new Set();
      const walker = D.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.data.trim()) continue;
        let b = n.parentElement;
        while (b && b !== main && /^inline|^contents$/.test(cs(b).display)) b = b.parentElement;
        if (b) blocks.add(b);
      }
      const items = [];
      for (const b of blocks) {
        if (b.closest(SKIP) || SKIP_TEXT.has(b.tagName)) continue;
        const s = cs(b);
        if (s.direction === 'rtl' || /center|right|end/.test(s.textAlign)) continue;
        const r = b.getBoundingClientRect();
        if (r.width < 2 || r.height < 2 || s.visibility !== 'visible' || op(b) < 0.1 || clippedAway(b, r)) continue;
        const text = (b.innerText || '').replace(/\s+/g, ' ').trim();
        if (!text || (text.length < 40 && lineCount(b) <= 1)) continue;
        const it = { x: r.left + scrollX + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft) + (parseFloat(s.textIndent) || 0), where: name(b), text: snippet(b, 30) };
        const set = main.contains(b) ? outerSet(b) : null;
        if (!set) { items.push(it); continue; }
        const prev = sets.get(set);
        if (!prev || it.x < prev.x) sets.set(set, it);
      }
      items.push(...sets.values());
      items.sort((a, b) => a.x - b.x);
      const edges = [];
      for (const it of items) {
        const e = edges[edges.length - 1];
        if (e && it.x - e.x <= 8) e.n++;
        else edges.push({ x: it.x, n: 1, where: it.where, text: it.text });
      }
      return edges.map((e) => ({ ...e, x: Math.round(e.x) }));
    },

    // R16: how many lines the headline runs to.
    headlineLines() {
      const op = opacityChain();
      const h1 = [...D.querySelectorAll('h1')].find((h) => { const r = h.getBoundingClientRect(); return r.width > 0 && r.height > 0 && op(h) >= 0.1; });
      return h1 ? { lines: lineCount(h1), text: snippet(h1, 48) } : null;
    },

    // R17: the sticky header, and in-page links (tagged data-dk-anchor) to check against it.
    stickyHeader() { const h = stickyHeader(); return h ? { where: h.where, bottom: Math.round(h.bottom) } : null; },
    anchorLinks(max = 3) {
      const h = stickyHeader();
      const op = opacityChain();
      const seen = new Set();
      const links = [];
      for (const a of D.querySelectorAll('a[href*="#"]')) {
        if (a.origin !== location.origin || a.pathname !== location.pathname || a.hash.length < 2) continue;
        let id; try { id = decodeURIComponent(a.hash.slice(1)); } catch { continue; }
        const t = D.getElementById(id) || D.getElementsByName(id)[0];
        if (!t || seen.has(t)) continue;
        const tr = t.getBoundingClientRect();
        if (tr.width < 1 || tr.height < 1 || tr.top + scrollY < 300) continue; // near the top a header covers nothing
        const r = a.getBoundingClientRect();
        if (r.width < 4 || r.height < 4 || cs(a).visibility !== 'visible' || op(a) < 0.1 || clippedAway(a, r)) continue;
        seen.add(t);
        links.push({ a, id, inHeader: !!(h && h.el.contains(a)) });
      }
      links.sort((x, y) => Number(y.inHeader) - Number(x.inHeader));
      return links.slice(0, max).map((l, i) => { l.a.setAttribute('data-dk-anchor', String(i)); return { i, id: l.id, inHeader: l.inHeader, text: snippet(l.a, 24) }; });
    },
    // Brings a tagged link into view and gives the middle of its box, for a real mouse click.
    clickPoint(i) {
      const a = D.querySelector(`[data-dk-anchor="${i}"]`);
      if (!a) return null;
      const h = stickyHeader();
      if (!(h && h.el.contains(a))) a.scrollIntoView({ block: 'center', behavior: 'instant' });
      const r = a.getBoundingClientRect();
      return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
    },
    // After the click: is the target's first line under the header?
    targetState(id) {
      const t = D.getElementById(id) || D.getElementsByName(id)[0];
      const h = stickyHeader();
      if (!t || !h) return null;
      const f = targetTop(t);
      return { hidden: f.top < h.bottom - 4 && f.bottom > h.top, top: Math.round(f.top), headerBottom: Math.round(h.bottom), header: h.where, text: f.text };
    },
    // Focus the last control on the page (without scrolling) and go to the bottom, ready for Shift+Tab.
    focusLast() {
      const all = [...D.querySelectorAll(INTERACTIVE)].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && cs(el).visibility !== 'hidden' && !el.disabled; });
      const last = all[all.length - 1];
      window.scrollTo({ top: D.documentElement.scrollHeight, left: 0, behavior: 'instant' });
      if (last) last.focus({ preventScroll: true });
      return !!last;
    },
    // Is the focused element (mostly) under the sticky header?
    focusState() {
      const el = D.activeElement;
      const h = stickyHeader();
      if (!el || el === D.body || !h || h.el.contains(el)) return null;
      const r = el.getBoundingClientRect();
      const covered = Math.min(r.bottom, h.bottom) - Math.max(r.top, h.top);
      return { hidden: r.height > 0 && covered >= r.height * 0.5, where: name(el), text: snippet(el, 24), top: Math.round(r.top), headerBottom: Math.round(h.bottom), header: h.where };
    },

    // R20: text that runs into other text or into a control, in the window as it is now. Text boxes are
    // the Range rects of each element's own words (trimmed by 15% top and bottom, towards the ink), not
    // the element's box. Left out: hidden and fully transparent parts, aria-hidden, dialogs, menus and
    // tooltips, a fixed or sticky part over the page that scrolls under it (both sides must ride in the
    // same layer, so text inside one header still counts), a label over its own field, overlaps of 2px
    // or less. Each side is named by the control it sits in, if any.
    textOverlap() {
      const op = opacityChain();
      const clip = clipper();
      const vw = innerWidth; const vh = innerHeight;
      const CONTROL = 'button, a, input:not([type="hidden"]), select, textarea, label, [role="button"], [role="tab"], [role="link"]';
      const off = (q) => q.bottom <= 0 || q.top >= vh || q.right <= 0 || q.left >= vw;
      const shown = (el) => cs(el).visibility === 'visible' && op(el) >= 0.05 && !el.closest(OVERLAY);
      const texts = new Map();
      const range = D.createRange();
      const walker = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.data.trim()) continue;
        const el = n.parentElement;
        if (!el || SKIP_TEXT.has(el.tagName) || el.closest('svg')) continue;
        range.selectNodeContents(n);
        const all = range.getBoundingClientRect();
        if (all.width < 2 || all.height < 2 || off(all) || !shown(el)) continue;
        let t = texts.get(el);
        for (const q of range.getClientRects()) {
          if (q.width < 2 || q.height < 2) continue;
          const inset = q.height * 0.15;
          const c = clip(el, { left: q.left, right: q.right, top: q.top + inset, bottom: q.bottom - inset });
          if (!c) continue;
          if (!t) { t = { el, rects: [], layer: layerOf(el), shownAs: el.closest(CONTROL) || el }; texts.set(el, t); }
          t.rects.push(c);
        }
      }
      const controls = [];
      for (const el of D.querySelectorAll(CONTROL)) {
        const all = el.getBoundingClientRect();
        if (all.width < 2 || all.height < 2 || off(all) || !shown(el)) continue;
        const rects = [...el.getClientRects()].map((q) => clip(el.parentElement || el, q)).filter(Boolean);
        if (rects.length) controls.push({ el, rects, layer: layerOf(el), shownAs: el });
      }
      const items = [...texts.values()];
      for (const it of [...items, ...controls]) it.u = unionOf(it.rects);
      // Is the lower of the two painted over at (x, y) by something solid on top of it (a card with a fill,
      // a picture)? Then the two never show together there: a before/after divider, a panel over a panel.
      const solid = (e) => {
        const s = cs(e);
        return op(e) >= 0.95 && (parseColor(s.backgroundColor)[3] >= 0.95 || s.backgroundImage !== 'none' || /^(IMG|VIDEO|CANVAS|PICTURE)$/.test(e.tagName));
      };
      const covered = (A, B, x, y) => {
        const stack = D.elementsFromPoint(x, y);
        const at = (el) => stack.findIndex((e) => e === el || el.contains(e));
        const ia = at(A.el); const ib = at(B.el);
        // one of them is not there to hit: clipped away at this point (clip-path, a divider) unless it only
        // ignores the pointer (pointer-events: none), in which case it still shows
        if (ia < 0 || ib < 0) return cs(ia < 0 ? A.el : B.el).pointerEvents !== 'none';
        // A control covered by anything is the bug itself (a tab under a row of badges): never excused.
        if (A.shownAs !== A.el || B.shownAs !== B.el || A.el.matches(CONTROL) || B.el.matches(CONTROL)) return false;
        const [top, low, upEl, lowEl] = ia < ib ? [ia, ib, A.el, B.el] : [ib, ia, B.el, A.el];
        for (let k = top + 1; k < low; k++) {
          const e = stack[k];
          // only the upper text's own panel (a card with a fill around it), stacked over another panel
          if (e.contains(upEl) && !e.contains(lowEl) && solid(e)) return true;
        }
        return false;
      };
      const hit = (A, B) => {
        if (A.layer !== B.layer || A.shownAs === B.shownAs || !overlaps(A.u, B.u) || A.el.contains(B.el) || B.el.contains(A.el)) return null;
        for (const a of A.rects) {
          for (const b of B.rects) {
            const l = Math.max(a.left, b.left); const t = Math.max(a.top, b.top);
            const w = Math.min(a.right, b.right) - l;
            const h = Math.min(a.bottom, b.bottom) - t;
            if (w > 2 && h > 2 && !covered(A, B, l + w / 2, t + h / 2)) return { w: Math.round(w), h: Math.round(h) };
          }
        }
        return null;
      };
      const out = new Map();
      const label = (el) => { const t = snippet(el, 28); return `${name(el)}${t ? ` "${t}"` : ''}`; };
      const note = (A, B, o) => {
        const a = label(A.shownAs); const b = label(B.shownAs);
        const key = [a, b].sort().join(' | ');
        if (!out.has(key)) out.set(key, { key, a, b, ...o });
      };
      for (let i = 0; i < items.length; i++) {
        const A = items[i];
        for (let j = i + 1; j < items.length; j++) { const o = hit(A, items[j]); if (o) note(A, items[j], o); }
        for (const C of controls) {
          if (C.el.labels && [...C.el.labels].some((l) => l.contains(A.el))) continue; // a floating label over its own field
          const o = hit(A, C);
          if (o) note(A, C, o);
        }
      }
      return [...out.values()].slice(0, 40);
    },

    // R21: sibling parts (or parts of one list) that stay put while scrolling (position: sticky) with
    // nothing behind them (no fill, no picture, no frosted glass), outside the header, nav, table heads
    // and toolbars. Each group is confirmed: scrolled until two of them are stuck at once, then measured
    // for overlap. The scroll position is put back.
    stickyStacks() {
      const op = opacityChain();
      const groups = new Map();
      for (const el of D.body.querySelectorAll('*')) {
        const s = cs(el);
        if (s.position !== 'sticky' || el.closest('header, nav, thead, [role="toolbar"], [role="banner"]')) continue;
        if (parseColor(s.backgroundColor)[3] > 0 || s.backgroundImage !== 'none' || (s.backdropFilter && s.backdropFilter !== 'none')) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2 || s.visibility !== 'visible' || op(el) < 0.1 || !(el.innerText || '').trim()) continue;
        let p = el.parentElement;
        while (p && p !== D.body && cs(p).display === 'contents') p = p.parentElement;
        const key = el.parentElement?.closest('ul, ol, [role="list"], [role="listbox"], [role="feed"]') || p;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(el);
      }
      const scrollerOf = (el) => {
        for (let a = el.parentElement; a && a !== D.body && a !== D.documentElement; a = a.parentElement) {
          if (/(auto|scroll|overlay)/.test(cs(a).overflowY) && a.scrollHeight > a.clientHeight + 1) return a;
        }
        return null;
      };
      const out = [];
      for (const [key, els] of groups) {
        if (els.length < 2) continue;
        const sc = scrollerOf(els[0]);
        if (els.some((e) => scrollerOf(e) !== sc)) continue;
        const get = () => (sc ? sc.scrollTop : scrollY);
        const set = (y) => (sc ? sc.scrollTo({ top: y, behavior: 'instant' }) : window.scrollTo({ top: y, left: scrollX, behavior: 'instant' }));
        const start = get();
        set(0);
        const viewTop = sc ? sc.getBoundingClientRect().top + sc.clientTop : 0;
        const nat = els.map((e) => e.getBoundingClientRect().top - viewTop + get());
        let found = null;
        for (let i = 1; i < Math.min(els.length, 12) && !found; i++) {
          const top = parseFloat(cs(els[i]).top);
          if (Number.isNaN(top)) continue; // stuck to the bottom instead (top: auto): not measured
          for (const extra of [4, 40]) {
            set(nat[i] - top + extra);
            const b = els[i].getBoundingClientRect();
            for (let j = 0; j < i && !found; j++) {
              const a = els[j].getBoundingClientRect();
              const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
              const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
              if (w > 2 && h > 2) found = { a: els[j], b: els[i], h };
            }
            if (found) break;
          }
        }
        set(start);
        if (found) {
          out.push({ key: `${name(key)}|${name(found.a)}`, where: name(key), n: els.length, item: name(found.a),
            a: firstHeading(found.a).slice(0, 28), b: firstHeading(found.b).slice(0, 28), h: Math.round(found.h) });
        }
      }
      return out;
    },

    // R22: words broken in the middle (their letters on two lines), and headings, links and buttons in
    // a box narrower than about 6 characters of their own font ("0" × 6) whose text wraps or spills.
    // Left out: hyphenation (hyphens: auto; a word is split at hyphens and soft hyphens anyway), code,
    // addresses and paths, and scripts written without spaces.
    brokenWords() {
      const op = opacityChain();
      const TITLES = 'h1, h2, h3, h4, h5, h6, a, button, [role="button"], [role="tab"], [role="link"]';
      const shown = (el) => cs(el).visibility === 'visible' && op(el) >= 0.1 && !el.closest(OVERLAY);
      const found = new Map();
      const entry = (el) => { let e = found.get(el); if (!e) { e = { el, splits: [], w: null, chars: null }; found.set(el, e); } return e; };
      const range = D.createRange();
      const walker = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT);
      let words = 0;
      for (let n = walker.nextNode(); n && words < 20000; n = walker.nextNode()) {
        const el = n.parentElement;
        if (!el || !n.data.trim() || SKIP_TEXT.has(el.tagName) || el.closest('svg, pre, code, kbd, samp')) continue;
        range.selectNodeContents(n);
        if (linesOf(range.getClientRects()) < 2) continue;
        const s = cs(el);
        if (s.hyphens === 'auto' || !/^horizontal/.test(s.writingMode) || !shown(el) || clippedAway(el, range.getBoundingClientRect())) continue;
        for (const tok of n.data.matchAll(/\S+/g)) {
          if (/[/@_=:\\]|\.\w|[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\u0e00-\u0e7f]/.test(tok[0])) continue; // addresses, code, scripts without spaces
          for (const m of tok[0].matchAll(/[\p{L}\p{N}\p{M}'’]+/gu)) {
            const word = m[0];
            if (word.length < 2 || word.length > 30) continue;
            const at = tok.index + m.index;
            words++;
            range.setStart(n, at); range.setEnd(n, at + word.length);
            if (linesOf(range.getClientRects()) < 2) continue;
            // where the line changes, letter by letter: "Da / y"
            const parts = []; let cur = ''; let bottom = -Infinity; const hs = [];
            for (let k = 0; k < word.length; k++) {
              range.setStart(n, at + k); range.setEnd(n, at + k + 1);
              const q = range.getBoundingClientRect();
              hs.push(q.height);
              if (q.height > 0) {
                if (k === 0) bottom = q.bottom;
                else if ((q.top + q.bottom) / 2 > bottom) { parts.push(cur); cur = ''; bottom = q.bottom; }
              }
              cur += word[k];
            }
            parts.push(cur);
            if (parts.length < 2) continue;
            // a drop cap (::first-letter floated, raised with initial-letter, or larger) is not a broken word
            if (parts[0].length <= 2) {
              if (hs[0] > 1.4 * (hs[parts[0].length] || Infinity)) continue;
              let block = el;
              while (block.parentElement && /^(inline|contents)$/.test(cs(block).display)) block = block.parentElement;
              const fl = getComputedStyle(block, '::first-letter');
              const first = (block.textContent || '').replace(/^[\s"'“‘(]+/, '').startsWith(word);
              if (first && (fl.float !== 'none' || (fl.initialLetter && fl.initialLetter !== 'normal') || parseFloat(fl.fontSize) > parseFloat(cs(block).fontSize) * 1.2)) continue;
            }
            const e = entry(el);
            if (e.splits.length < 2) e.splits.push(parts.join(' / '));
          }
        }
      }
      for (const el of D.querySelectorAll(TITLES)) {
        const r0 = el.getBoundingClientRect();
        if (r0.width < 1 || r0.height < 1 || !shown(el)) continue;
        const rects = [];
        const tw = D.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = tw.nextNode(); n; n = tw.nextNode()) {
          const pe = n.parentElement;
          if (!n.data.trim() || !pe || SKIP_TEXT.has(pe.tagName) || cs(pe).visibility !== 'visible' || op(pe) < 0.1) continue;
          range.selectNodeContents(n);
          const b = range.getBoundingClientRect();
          if (b.width < 2 || b.height < 2 || clippedAway(pe, b)) continue; // screen-reader-only words
          for (const q of range.getClientRects()) if (q.width >= 1) rects.push(q);
        }
        if (!rects.length) continue;
        const s = cs(el);
        let box = el;
        if (/^(inline|contents)$/.test(s.display)) {
          box = el.parentElement;
          while (box && /^(inline|contents)$/.test(cs(box).display)) box = box.parentElement;
          if (!box || (box.innerText || '').trim() !== (el.innerText || '').trim()) continue; // a link inside a sentence
        }
        const bs = cs(box);
        const width = box.clientWidth - parseFloat(bs.paddingLeft) - parseFloat(bs.paddingRight);
        if (!(width > 0)) continue;
        ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
        const zero = ctx.measureText('0').width + (parseFloat(s.letterSpacing) || 0);
        if (!(zero > 0) || width >= zero * 6 - 0.5) continue;
        const u = unionOf(rects);
        if (linesOf(rects) < 2 && u.right - u.left <= width + 1) continue; // it fits on one line
        const e = entry(el); e.w = Math.round(width); e.chars = Math.max(1, Math.floor(width / zero));
      }
      // One line per title: the outermost flagged element takes what was found inside it.
      const all = [...found.values()];
      const keep = all.filter((e) => !all.some((o) => o !== e && o.el.contains(e.el)));
      for (const e of all) {
        if (keep.includes(e)) continue;
        const top = keep.find((k) => k.el.contains(e.el));
        for (const sp of e.splits) if (top.splits.length < 2 && !top.splits.includes(sp)) top.splits.push(sp);
        if (top.w === null && e.w !== null) { top.w = e.w; top.chars = e.chars; }
      }
      return keep.slice(0, 40).map((e) => ({ where: name(e.el), text: snippet(e.el, 30), splits: e.splits, w: e.w, chars: e.chars }));
    },

    // R4 on app screens (run with JavaScript off): how much text the HTML itself carries in main (or the
    // body), how many scripts would fill it, and the <noscript> line if there is one.
    appInfo() {
      const root = D.querySelector('main') || D.body;
      let chars = 0;
      if (root) {
        const w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) if (!n.parentElement?.closest('script, style, noscript, template')) chars += n.data.replace(/\s+/g, ' ').trim().length;
      }
      const ns = [...D.querySelectorAll('noscript')].map((x) => x.textContent.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()).find(Boolean) || '';
      return { chars, scripts: D.scripts.length, noscript: ns.length > 60 ? `${ns.slice(0, 59)}…` : ns };
    },

    // Is anything on this page driven by the scroll (a scroll library, the footage engine, a pinned
    // stage, a canvas filling half the screen)? Then screenshots wait longer after each move.
    scrollScene() {
      const de = D.documentElement;
      const fs = globalThis.FootageScroll;
      const canvas = [...D.querySelectorAll('canvas')].some((c) => { const r = c.getBoundingClientRect(); return r.width * r.height >= innerWidth * innerHeight * 0.5; });
      return !!(globalThis.ScrollTrigger || globalThis.Lenis || globalThis.lenis || de.classList.contains('lenis')
        || (fs && fs.instances && fs.instances.length) || canvas || stageCandidates().length);
    },

    // R23: the pinned stages (stageCandidates), tagged with data-dk-stage so pinState() finds them again.
    pinnedStages() {
      return stageCandidates().slice(0, 6).map((c, i) => {
        c.el.setAttribute('data-dk-stage', String(i));
        const label = c.parent.getAttribute('aria-label') || c.el.getAttribute('aria-label') || firstHeading(c.el);
        return {
          i, where: name(c.gsap ? c.el : c.parent), text: String(label || '').replace(/\s+/g, ' ').trim().slice(0, 36),
          start: Math.round(c.start), end: Math.round(c.end), screens: Math.round(((c.end - c.start) / innerHeight) * 10) / 10,
          fills: c.fills, gsap: c.gsap,
        };
      });
    },

    // R23: is stage i stuck in its place now (its top where its CSS `top` puts it)?
    pinState(i) {
      const el = D.querySelector(`[data-dk-stage="${i}"]`);
      if (!el) return null;
      const want = parseFloat(cs(el).top) || 0;
      const at = el.getBoundingClientRect().top;
      return { pinned: Math.abs(at - want) <= 2, at: Math.round(at), want: Math.round(want) };
    },
    clearStageTags() { for (const el of D.querySelectorAll('[data-dk-stage]')) el.removeAttribute('data-dk-stage'); return true; },

    // R24: the colour the browser paints before the page draws, and past the ends of the scroll (the
    // canvas: html's background, else body's, else white, or dark under color-scheme: dark), against
    // the page's own ground: a filled element covering 90% of the whole document (a wrapper), and what
    // the first screen shows: at 25 points, the first fill (at least half opaque) found from the
    // element there upwards. Points over pictures, video, canvas or gradients are left out.
    groundCheck() {
      const de = D.documentElement;
      let fill = null; let from = '';
      for (const el of [de, D.body].filter(Boolean)) {
        const c = parseColor(cs(el).backgroundColor);
        if (c[3] > 0) { fill = c; from = el.tagName.toLowerCase(); break; }
      }
      const scheme = cs(de).colorScheme || 'normal';
      const darkDefault = /\bdark\b/.test(scheme) && (!/\blight\b/.test(scheme) || matchMedia('(prefers-color-scheme: dark)').matches);
      const base = darkDefault ? [18, 18, 18, 1] : [255, 255, 255, 1];
      const ground = fill ? over(fill, base) : base;
      let dark = 0; let light = 0;
      const carriers = new Map();
      for (let y = 0.1; y < 1; y += 0.2) {
        for (let x = 0.1; x < 1; x += 0.2) {
          const at = D.elementFromPoint(innerWidth * x, innerHeight * y);
          let c = null; let pic = false; let who = null;
          for (let a = at; a; a = a.parentElement) {
            if (/^(IMG|VIDEO|CANVAS|PICTURE|SVG|IFRAME)$/i.test(a.tagName)) { pic = true; break; }
            const s = cs(a);
            if (/url\(|gradient/.test(s.backgroundImage)) { pic = true; break; }
            const bg = parseColor(s.backgroundColor);
            if (bg[3] >= 0.5) { c = over(bg, ground); who = a; break; }
          }
          if (pic) continue;
          const L = lum(c || ground);
          if (L < 0.1) {
            dark++;
            if (who && who !== de && who !== D.body) carriers.set(who, (carriers.get(who) || 0) + 1);
          } else if (L > 0.4) light++;
        }
      }
      const top = [...carriers].sort((a, b) => b[1] - a[1])[0];
      // A wrapper that carries the page's ground: the outermost filled element covering 90% of the document.
      const docW = Math.max(de.scrollWidth, innerWidth); const docH = Math.max(de.scrollHeight, D.body ? D.body.scrollHeight : 0, innerHeight);
      let wrapper = null;
      for (const el of D.body ? D.body.querySelectorAll('*') : []) {
        const r = el.getBoundingClientRect();
        if (r.width < docW * 0.9 || r.height < docH * 0.9) continue;
        const bg = parseColor(cs(el).backgroundColor);
        if (bg[3] < 0.5) continue;
        wrapper = { where: name(el), lum: lum(over(bg, ground)), color: hex(over(bg, ground)) };
        break;
      }
      return { ground: hex(ground), from, groundLum: lum(ground), dark, light, carrier: top ? name(top[0]) : null, wrapper };
    },

    // R25: videos that cannot play, and autoplay videos that browsers will not start.
    videos() {
      const why = { 1: 'loading was stopped', 2: 'a network error', 3: 'the file could not be decoded', 4: 'the file or its format is not supported' };
      const out = [];
      for (const v of D.querySelectorAll('video')) {
        const src = v.currentSrc || v.getAttribute('src') || v.querySelector('source[src]')?.getAttribute('src') || '';
        if (!src) continue; // nothing asked for yet (a script loads it later)
        const problems = [];
        if (v.error) problems.push(`cannot play: ${why[v.error.code] || `error ${v.error.code}`}`);
        else if (v.networkState === 3) problems.push('none of its sources can be played');
        else if (v.autoplay && v.readyState < 2) problems.push(`set to autoplay but still not ready to play (readyState ${v.readyState})`);
        if (v.autoplay && !v.muted) problems.push('autoplay without muted: browsers block it');
        if (v.autoplay && !v.playsInline) problems.push('autoplay without playsinline: iPhones will not play it in the page');
        if (problems.length) out.push({ where: name(v), src: src.split(/[?#]/)[0].split('/').pop().slice(0, 60), problems });
      }
      return out;
    },

    // R27: what may hold the scroll (the details of the finding).
    scrollLock() {
      const de = D.documentElement;
      return {
        html: cs(de).overflowY, body: D.body ? cs(D.body).overflowY : '',
        classes: [...de.classList, ...(D.body ? D.body.classList : [])].filter((k) => /load|lock|open|menu|modal|no-?scroll|stopped|freeze/i.test(k)).slice(0, 4),
      };
    },
  };
}
