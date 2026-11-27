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
        if (r.width >= 43.5 && r.height >= 43.5) continue;
        small.push({ where: name(el), text: snippet(el, 24), w: Math.round(r.width), h: Math.round(r.height) });
      }
      return { count: small.length, first: small.slice(0, 5) };
    },

    // R8: text cut off or spilling out of its box (scroll areas and ellipsis are on purpose).
    textOverflow() {
      const op = opacityChain();
      const out = [];
      for (const el of D.body.querySelectorAll('*')) {
        if (SKIP_TEXT.has(el.tagName) || ownText(el) === 0) continue;
        if (el.clientWidth <= 2 || el.clientHeight <= 2) continue; // inline elements report 0
        const extra = el.scrollWidth - el.clientWidth;
        if (extra <= 1) continue;
        const s = cs(el);
        if (/(auto|scroll)/.test(s.overflowX) || s.textOverflow === 'ellipsis') continue;
        if (s.visibility !== 'visible' || op(el) < 0.1) continue;
        if (clippedAway(el, el.getBoundingClientRect())) continue; // screen-reader-only text (1px, clipped)
        let scroller = false;
        for (let a = el.parentElement; a && a !== D.body; a = a.parentElement) if (/(auto|scroll)/.test(cs(a).overflowX)) { scroller = true; break; }
        if (scroller) continue;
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
  };
}
