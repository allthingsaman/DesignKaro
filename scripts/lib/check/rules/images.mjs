// I · Images and loading
import { toPx } from '../values.mjs';
import { tw, classesOf } from '../context.mjs';
import { matchSelector, childEls, closest, textOf } from '../html.mjs';

export const group = 'I';

const FAKE = /(?:https?:)?\/\/(?:[\w-]+\.)*(pravatar\.cc|randomuser\.me|dicebear\.com|ui-avatars\.com|thispersondoesnotexist\.com|source\.unsplash\.com|picsum\.photos)\b[^\s"'`)<>]*/gi;
const STOCK = /(?:https?:)?\/\/(images\.unsplash\.com|plus\.unsplash\.com|images\.pexels\.com|(?:www\.)?pexels\.com\/photo)\b[^\s"'`)<>]*/gi;
const WEBGL = /(?:^|[/'"@])three(?:@[\w.]+)?(?:\/build\/three(?:\.module)?(?:\.min)?\.js|\.module\.js|\.min\.js|\/|\.js)|from\s*['"]three['"]|babylon(?:js)?(?:\.min)?\.js|from\s*['"]@?babylonjs|pixi(?:\.min)?\.js|pixi\.js@|from\s*['"]pixi\.js|@splinetool|spline-viewer|vanta/i;

const isLogoish = (el) => /logo|icon|avatar|badge|emoji|flag|sprite|favicon/i.test(`${el.attrs.class || ''} ${el.attrs.alt || ''} ${el.attrs.src || ''}`);

export function check(site, add) {
  checkMore(site, add);
  const allow3D = !!site.system && /(^|\n)\s*(3d|three-d)\s*:\s*(yes|true|allow|allowed|on)\b|allows?\s+3d/i.test(site.system.text || '');

  for (const f of site.docs) {
    const els = f.doc.elements;

    // I1 · the hero image loads first
    if (f.isDocument) {
      // the hero region: up to the first h2, and never past a list, table or form under the h1
      let stop = els.findIndex((e) => e.tag === 'h2');
      if (stop < 0) stop = els.length;
      const h1i = els.findIndex((e) => e.tag === 'h1');
      const cut = h1i < 0 ? -1 : els.findIndex((e, k) => k > h1i && /^(ul|ol|table|form)$/.test(e.tag));
      if (cut >= 0 && cut < stop) stop = cut;
      const before = els.slice(0, stop);
      const hero = before.find((e) => e.tag === 'img' && !isLogoish(e) && !closest(e, (x) => x.tag === 'li' || x.tag === 'td') && !((toPx(e.attrs.width) ?? 999) < 200 || (toPx(e.attrs.height) ?? 999) < 120));
      if (hero) {
        const lazy = (hero.attrs.loading || '').toLowerCase() === 'lazy';
        const high = (hero.attrs.fetchpriority || '').toLowerCase() === 'high';
        if (lazy || !high) add({ id: 'I1', level: 'WARN', file: f, line: hero.line, message: lazy ? 'the hero image is lazy-loaded' : 'the hero image has no fetchpriority="high"', fix: 'load the hero first: remove loading="lazy" and add fetchpriority="high"' });
      }
    }

    // I2 · images without a size
    const ratioRules = site.rules.filter((r) => r.decls.some((d) => d.prop === 'aspect-ratio' || (d.prop === 'height' && !/auto/.test(d.value))) && !r.inline);
    for (const el of els) {
      if (el.tag !== 'img') continue;
      const hasW = el.attrs.width !== undefined, hasH = el.attrs.height !== undefined;
      if ((hasW && hasH) || el.dynamic) continue;
      const style = el.attrs.style || '';
      if (/aspect-ratio/.test(style) || (/width/.test(style) && /height/.test(style))) continue;
      const tws = [...classesOf(el), ...(el.parent ? classesOf(el.parent) : [])].map((c) => tw(c).base);
      if (tws.some((c) => /^(aspect-|size-)/.test(c)) || (tws.some((c) => /^h-(?!auto)/.test(c)) && tws.some((c) => /^w-/.test(c)))) continue;
      const targets = [el, el.parent, el.parent?.parent].filter((x) => x && x.type === 'el');
      if (ratioRules.some((r) => r.selectors?.some((s) => targets.some((t) => matchSelector(t, s) !== false)))) continue;
      add({ id: 'I2', level: 'WARN', file: f, line: el.line, message: `<img> without width and height${el.attrs.src ? ` (${el.attrs.src.split('/').pop().slice(0, 40)})` : ''}`, fix: 'add width and height (the real pixel size) or an aspect-ratio, so the page does not jump while it loads' });
    }

    // I5 · render-blocking scripts in <head>
    for (const s of f.scripts) {
      if (!s.inHead) continue;
      const a = s.el.attrs;
      if (a.defer !== undefined || a.async !== undefined || /module|json|template/.test(s.type)) continue;
      add({ id: 'I5', level: 'WARN', file: f, line: s.line, message: `<script src="${s.src.length > 40 ? '…/' + s.src.split(/[?#]/)[0].split('/').pop() : s.src}"> blocks the first paint`, fix: 'add defer (or type="module"), or move it to the end of <body>' });
    }

    // I6 · decorative 3D or canvas
    const libRef = f.scripts.find((s) => WEBGL.test(s.src));
    const libCode = WEBGL.exec(f.js || '');
    const hasLib = !!(libRef || libCode);
    for (const el of els) {
      if (el.tag !== 'canvas' && el.tag !== 'spline-viewer') continue;
      const deco = el.tag === 'spline-viewer' || hasLib || el.attrs['aria-hidden'] === 'true' || /bg|background|hero|particle|scene|webgl|three|\bgl\b|stars|noise|wave|blob|orb/i.test(`${el.attrs.id || ''} ${el.attrs.class || ''}`);
      if (!deco) continue;
      const near = [...childEls(el), ...(el.parent ? childEls(el.parent) : [])];
      const fallback = near.some((e) => e.tag === 'img' || e.tag === 'picture' || (e.tag === 'video' && e.attrs.poster));
      if (!allow3D || !fallback) add({ id: 'I6', level: 'WARN', file: f, line: el.line, message: `decorative <${el.tag}>${fallback ? '' : ' with no still image'}`, fix: '3D only when the product is 3D (set it in the look); always show a still image first' });
    }
    if (hasLib && !els.some((e) => e.tag === 'canvas' || e.tag === 'spline-viewer') && !allow3D) {
      add({ id: 'I6', level: 'WARN', file: f, line: libRef ? libRef.line : f.lineOf(libCode.index), message: 'a WebGL / 3D library on the page', fix: '3D only when the product is 3D (set it in the look); always show a still image first' });
    }
  }

  // I3 · fake people and hotlinked stock
  for (const f of site.files) {
    const seen = new Set();
    for (const [re, level, what] of [[FAKE, 'FAIL', 'fake person / random stock'], [STOCK, 'WARN', 'hotlinked stock photo']]) {
      re.lastIndex = 0;
      let m;
      while ((m = re.exec(f.src))) {
        const line = f.lineOf(m.index);
        const key = `${line}|${m[1]}`;
        if (seen.has(key)) continue;
        seen.add(key);
        add({ id: 'I3', level, file: f, line, message: `${what} (${m[1]})`, fix: level === 'FAIL' ? "never fake faces: use the client's photos or a marked slot (data-slot=\"photo\")" : 'download, compress and host the image with the site (with its licence noted)' });
      }
    }
  }

  // I4 · heavy media files
  for (const m of site.media) {
    const kb = m.size / 1024;
    const video = /\.(mp4|webm|mov|m4v|ogv)$/i.test(m.path);
    if (video ? kb > 4096 : kb > 500) add({ id: 'I4', level: 'WARN', file: m.file, line: 0, message: `${video ? 'video' : 'image'} is ${kb >= 1024 ? (kb / 1024).toFixed(1) + ' MB' : Math.round(kb) + ' KB'}`, fix: video ? 'encode smaller (H.264/AV1 at the shown size), under 4 MB' : 'compress to AVIF or WebP at the size it is shown, under 500 KB' });
  }
  for (const r of site.pngRefs || []) {
    add({ id: 'I4', level: 'WARN', file: r.file, line: r.line, message: `PNG photo ${r.src} is ${Math.round(r.size / 1024)} KB`, fix: 'use AVIF or WebP for photos (PNG is for flat graphics)' });
  }
}

// ---------- I7 to I10 ----------

const WINDOW_CLASS = /(^|[\s_-])(traffic-?lights?|window-(dots|controls|buttons|chrome)|browser-(bar|dots|chrome|frame|header)|mac-(dots|buttons|window)|titlebar-(dots|buttons))([\s_-]|$)/i;
const DOT_CLASS = /(^|[\s_-])(dot|dots|circle|light|close|minimi[sz]e|maximi[sz]e|red|yellow|green)([\s_-]|$)/i;
const ICON_LIBS = [
  ['Font Awesome', /fontawesome|font-awesome|kit\.fontawesome|@fortawesome/i, /^fa[srlbdt]?$|^fa-/],
  ['Bootstrap Icons', /bootstrap-icons/i, /^bi-|^bi$/],
  ['Material Icons', /material-(icons|symbols)|fonts\.googleapis\.com\/icon/i, /^material-(icons|symbols)/],
  ['Remix Icon', /remixicon/i, /^ri-/],
  ['Boxicons', /boxicons/i, /^bx[sl]?-|^bx$/],
  ['Ionicons', /ionicons/i, null],
  ['Feather', /feather-icons|react-feather/i, null],
  ['Lucide', /lucide/i, null],
  ['Heroicons', /heroicons/i, null],
  ['Tabler Icons', /tabler-icons|@tabler\/icons/i, /^ti-/],
  ['Phosphor', /phosphor/i, /^ph-|^ph$/],
  ['Iconify', /iconify/i, null],
];

function checkMore(site, add) {
  for (const f of site.docs) {
    const els = f.doc.elements;
    // I7 · a drawn browser bar or window title bar (the three traffic-light dots)
    let chrome = els.find((e) => WINDOW_CLASS.test(e.attrs.class || ''));
    if (!chrome) {
      chrome = els.find((e) => {
        const kids = childEls(e);
        return kids.length >= 3 && kids.slice(0, 3).every((k) => !textOf(k) && !childEls(k).length && DOT_CLASS.test(k.attrs.class || '') && k.tag !== 'img')
          && /window|browser|chrome|titlebar|title-bar|toolbar|frame|mockup|mock|terminal|editor|bar/i.test(`${e.attrs.class || ''} ${e.parent?.attrs?.class || ''}`);
      });
    }
    if (chrome) add({ id: 'I7', level: 'WARN', file: f, line: chrome.line, message: 'a drawn browser or window bar (traffic-light dots)', fix: 'show a real screenshot in a <figure>, with no drawn window chrome' });

    for (const v of els.filter((e) => e.tag === 'video')) {
      // I8 · autoplay with sound (browsers block it; sound that starts by itself is an access failure)
      if (v.attrs.autoplay !== undefined && v.attrs.muted === undefined && !v.dyn.has('muted')) add({ id: 'I8', level: 'FAIL', file: f, line: v.line, message: '<video autoplay> without muted', fix: 'add muted and playsinline (autoplay muted loop playsinline), or let the visitor press play' });
      // I9 · no poster: nothing shows until the video loads
      if (v.attrs.poster === undefined && !v.dyn.has('poster') && (v.attrs.autoplay !== undefined || v.attrs.controls === undefined)) add({ id: 'I9', level: 'WARN', file: f, line: v.line, message: '<video> without a poster image', fix: 'add poster="…" with a still frame, so something shows before it plays (and with motion off)' });
    }
  }

  // I10 · two icon libraries
  const libs = new Map();
  for (const f of site.files) {
    const refs = [...f.scripts.map((s) => ({ t: s.src, line: s.line })), ...f.links.map((l) => ({ t: l.href, line: l.line })), ...f.imports.map((i) => ({ t: i.url, line: i.line }))];
    for (const m of (f.js || '').matchAll(/from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]/g)) refs.push({ t: m[1] || m[2], line: f.lineOf(m.index) });
    for (const r of refs) for (const [name, re] of ICON_LIBS) {
      if (!re.test(r.t)) continue;
      const key = name === 'Font Awesome' && /react-icons\/fa/.test(r.t) ? 'Font Awesome' : name;
      if (!libs.has(key)) libs.set(key, { file: f, line: r.line });
    }
    for (const m of (f.js || '').matchAll(/from\s*['"]react-icons\/(\w+)['"]/g)) {
      const key = `react-icons/${m[1]}`;
      if (!libs.has(key)) libs.set(key, { file: f, line: f.lineOf(m.index) });
    }
    if (f.doc) for (const el of f.doc.elements) {
      if (el.tag !== 'i' && el.tag !== 'span') continue;
      for (const c of classesOf(el)) for (const [name, , cls] of ICON_LIBS) {
        if (!cls || !cls.test(c) || libs.has(name)) continue;
        if (name === 'Font Awesome' && classesOf(el).includes('fa-brands') ) continue; // brand marks only
        libs.set(name, { file: f, line: el.line });
      }
    }
  }
  if (libs.size > 1) {
    const at = [...libs.values()][1];
    add({ id: 'I10', level: 'WARN', file: at.file, line: at.line, message: `${libs.size} icon libraries (${[...libs.keys()].join(', ')})`, fix: 'use one icon family for the whole site' });
  }
}
