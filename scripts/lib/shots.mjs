// dk shots <file|folder|url> [--out dir] [--pages a.html,b.html|'#/,#/queue'] [--dark] [--share] [--json]
//          [--stops 30,33,36] [--compare <before shots folder>] [--returning] [--cookie name=value]…
//          [--header 'Name: value']…
// Opens each page in a real browser: desktop 1440 × 900 and phone 390 × 844 (first screen, full page
// and screen-sized pieces, reached by scrolling step by step), reduced motion and JavaScript off (full
// page), plus squint views of the first screens, four pictures down every pinned stage that fills the
// screen, with --stops extra pictures at those points of the scroll and, with --share, a 1200 × 630
// share picture; a 360 × 780 phone is checked without pictures. Saves the pictures and runs checks
// R1–R27 from docs/checks.md. One browser per run, reused for every page, always closed.

import { existsSync, statSync, readdirSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { resolve, dirname, basename, join, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, c, findSystem } from './util.mjs';
import { launch } from './browser.mjs';
import { serve } from './serve.mjs';
import { installPageLib } from './pagelib.mjs';
// Returning visitors (R18, R19, assets.json) and secrets (redaction, --cookie, --header): their own modules.
import { assetChecks, loadBefore, returningVisit } from './assets.mjs';
import { makeRedactor, redactUrl, secretParamValues, withoutSecrets, argList, parseCookie, parseHeader } from './secrets.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844, mobile: true, deviceScaleFactor: 1 };
const FOLD = { width: 1280, height: 800 };

const TODO = {
  R1: 'find what is wider than the screen (a fixed width, a long word or link, 100vw, a wide table or image) and let it shrink; do not hide it with overflow-x: hidden',
  R2: 'tighten the hero (less space above, a shorter headline) so the headline and the main button are in the first screen',
  R3: 'darken the text or lighten the background (the other way round on dark sections) until each passes; check text over pictures by eye',
  R4: 'put the content in the HTML and let scripts only enhance it; with JavaScript off the page must still show everything',
  R5: 'under prefers-reduced-motion: reduce, show everything at once: no opacity 0 or visibility hidden starting states',
  R6: 'fix the script error or the missing file; a finished page has a clean console',
  R7: 'give each control at least 44 × 44 px on phones (padding counts; min-height helps)',
  R8: 'let the text wrap (min-width: 0, overflow-wrap: anywhere for long words) or give the box more room',
  R9: 'check the font file paths, the @font-face family names and the font <link>; text in a fallback face is not the look you chose',
  R10: 'fix the image path or remove the image',
  R11: 'compress images (AVIF or WebP), size them to their slot, and load what is below the first screen lazily',
  R12: 'show the first screen at once: never put an entrance reveal on the hero, and reveal a group as one when it starts on the first screen',
  R13: 'let the box sit fully inside the first screen or start clearly below it (end the hero sooner or later); a sliver of a card at the fold looks like a mistake',
  R14: 'fill the space or take it away: drop the fixed or minimum height, use fewer columns, or let a picture take the room',
  R15: 'line text up on fewer edges: one column edge, plus one per real second column; indent only on purpose (a quote, a list)',
  R16: 'shorten the headline (about 6–10 words) or size it down on phones with clamp()',
  R17: 'add scroll-padding-top to html (the header\'s height plus a little, e.g. 88px), or scroll-margin-top on the targets; it fixes links and keyboard focus at once',
};

// Text and pictures on the first screen that are still invisible two seconds after load: a reveal that
// waits for a scroll that never comes. Menus, dialogs and hidden parts are left out.
const FIRST_SCREEN_HIDDEN = `(() => {
  const out = []; const H = innerHeight;
  for (const el of document.querySelectorAll('h1, h2, h3, p, li, img, picture, pre, figure, a, button, blockquote, td')) {
    if (el.closest('nav, dialog, [role="menu"], [role="dialog"], [aria-hidden="true"], [hidden], details:not([open])')) continue;
    if (el.closest('.pin-spacer')) continue; // a pinned chapter's later steps wait for the scroll by design
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.top >= H || r.bottom <= 0) continue;
    if (el.tagName !== 'IMG' && !(el.innerText || '').trim()) continue;
    let o = 1;
    for (let a = el; a && a !== document.documentElement; a = a.parentElement) o *= parseFloat(getComputedStyle(a).opacity);
    if (o < 0.1) out.push(el.tagName.toLowerCase() + ' "' + ((el.innerText || el.getAttribute('alt') || '').trim().replace(/\\s+/g, ' ').slice(0, 40)) + '"');
  }
  return out;
})()`;

const isUrl = (s) => /^https?:\/\//i.test(s);
const kb = (n) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);
const short = (u, base) => {
  try {
    const url = new URL(u);
    if (base && url.origin === new URL(base).origin) return decodeURIComponent(url.pathname.replace(/^\//, '')) || '/';
    return u.length > 70 ? `${u.slice(0, 69)}…` : u;
  } catch { return u; }
};
const pageName = (s) => s.replace(/\.html?$/i, '').replace(/[\\/]+/g, '-').replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '') || 'index';

// Scrolls down a screen at a time so lazy pictures load and reveal-on-scroll content shows, then back up.
async function scrollThrough(page, { step = 0.75, pause = 140, cap = 15000 } = {}) {
  const start = Date.now();
  const vh = page.viewport.height;
  let y = 0;
  for (;;) {
    const h = await page.evaluate('__designkaro.pageHeight()');
    const bottom = Math.max(0, h - vh);
    y = Math.min(y + vh * step, bottom);
    await page.scrollTo(y);
    await sleep(pause);
    if (y >= bottom - 1 || Date.now() - start > cap) break;
  }
  await sleep(700);
  await page.waitForQuiet(400, 4000);
  await page.scrollTo(0);
  await sleep(400);
}

// R1 is measured once more after a pause; only an overflow that stays is a FAIL.
async function confirmOverflow(page) {
  if (!(await page.evaluate('!!__designkaro.overflowX()'))) return null;
  await sleep(600);
  return page.evaluate('__designkaro.overflowX()');
}

// A single-page app's #route in a folder name: '#/post/19' -> 'post-19', '#/' -> ''. Secret parameters
// in the route's own query are left out.
function routeName(hash) {
  const h = String(hash || '').replace(/^#!?\/?/, '');
  const q = h.indexOf('?');
  const route = q < 0 ? h : h.slice(0, q) + withoutSecrets(h.slice(q));
  return route.replace(/[^\w.]+/g, '-').replace(/^-+|-+$/g, '');
}
const withRoute = (name, hash) => [name, routeName(hash)].filter(Boolean).join('-');

// Two pages never share a folder: a second "index" becomes "index-2".
function uniqueNames(pages) {
  const seen = new Set();
  for (const p of pages) {
    let n = p.name;
    for (let i = 2; seen.has(n); i++) n = `${p.name}-${i}`;
    seen.add(n);
    p.name = n;
  }
  return pages;
}

function targetsFrom(input, pagesOpt) {
  if (/^file:\/\//i.test(input)) input = fileURLToPath(input);
  const pagesList = pagesOpt && pagesOpt !== true ? String(pagesOpt).split(',').map((s) => s.trim()).filter(Boolean) : null;
  if (isUrl(input)) {
    const list = pagesList ? pagesList.map((p) => new URL(p, input).href) : [input];
    return {
      serveRoot: null,
      project: process.cwd(),
      pages: uniqueNames(list.map((u) => {
        const url = new URL(u);
        const search = withoutSecrets(url.search);
        // named by path, like local files: / -> index, /menu -> menu, /#/queue -> index-queue
        // (existing-site.md § 6 pairs them by name); a key in the address never becomes part of a name
        return { label: redactUrl(u), name: withRoute(pageName(url.pathname === '/' ? `index${search}` : url.pathname + search), url.hash), url: u };
      })),
    };
  }
  const abs = resolve(input);
  if (!existsSync(abs)) throw new Error(`there is no file or folder at ${input}`);
  const st = statSync(abs);
  const root = st.isDirectory() ? abs : dirname(abs);
  let files;
  if (!st.isDirectory()) files = pagesList?.every((p) => p.startsWith('#')) ? pagesList.map((p) => basename(abs) + p) : [basename(abs)];
  else if (pagesList) files = pagesList;
  else files = readdirSync(abs).filter((f) => /\.html?$/i.test(f) && statSync(join(abs, f)).isFile()).sort();
  if (!files.length) throw new Error(`there are no .html files at the top of ${input}; name the pages with --pages a.html,b.html`);
  // 'app.html#/queue' is a route of a single-page app; '#/queue' alone is a route of the folder's index.html.
  const entries = files.map((f) => {
    const i = f.indexOf('#');
    return i < 0 ? { file: f, hash: '' } : { file: f.slice(0, i) || 'index.html', hash: f.slice(i) };
  });
  for (const e of entries) if (!existsSync(join(root, e.file))) throw new Error(`there is no ${e.file} in ${root}`);
  return {
    serveRoot: root,
    project: findSystem(root)?.root ?? root,
    pages: uniqueNames(entries.map((e) => ({
      label: redactUrl(e.file.split(/[\\/]/).join('/') + e.hash), name: withRoute(pageName(e.file), e.hash), file: e.file, ...(e.hash ? { hash: e.hash } : {}),
    }))),
  };
}

// --dark: every run asks for the dark colour scheme (prefers-color-scheme: dark).
let SCHEME = null;
const P = (opts) => (SCHEME ? { ...opts, colorScheme: SCHEME } : opts);

// Screen-sized pieces of a long page (name-1.png, name-2.png…), so each can be read at full size.
async function pieces(page, shot, prefix, height, notes, scene, max = 16) {
  const total = await page.evaluate('Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0)');
  const all = Math.ceil(total / height);
  const n = Math.min(max, all);
  if (n < 2) return;
  if (all > max) notes.push(`${prefix}: ${max} of ${all} screen-sized pieces saved; the rest of the page is only in ${prefix}-full.png`);
  // Scroll-driven sections (a scrubbed timeline, smoothing, a pinned scene) get there step by step
  // and need time to settle after each move.
  const settle = scene ? SCENE_SETTLE : 250;
  for (let i = 0; i < n; i++) {
    await stepTo(page, i * height);
    await sleep(settle);
    await shot(page, `${prefix}-${i + 1}.png`, false);
  }
  await page.scrollTo(0);
}

// Squint view: a first screen blurred (6px) and in greyscale, so the hierarchy can be judged without
// reading a word. The picture is drawn in a blank page of the same size, a little larger than the
// window so the blur does not fade its edges, and saved over the raw capture.
async function squint(browser, file) {
  const png = readFileSync(file);
  const w = png.readUInt32BE(16); const h = png.readUInt32BE(20);
  const page = await browser.newPage({ width: w, height: h });
  try {
    await page.evaluate(async (src, width, height) => {
      document.documentElement.style.cssText = 'margin:0;background:#fff;overflow:hidden';
      document.body.style.cssText = 'margin:0';
      const img = new Image();
      img.src = src;
      img.style.cssText = `position:fixed;left:-24px;top:-24px;width:${width + 48}px;height:${height + 48}px;filter:blur(6px) grayscale(1)`;
      document.body.appendChild(img);
      await img.decode();
      return true;
    }, `data:image/png;base64,${png.toString('base64')}`, w, h);
    return await page.screenshot(file);
  } finally { await page.close(); }
}

// Waits until the page stops scrolling (smooth scrolling after a click or a key), up to `cap` ms.
async function scrollSettled(page, cap = 2500) {
  const end = Date.now() + cap;
  let last = null; let still = 0;
  await sleep(100);
  while (Date.now() < end) {
    const y = await page.evaluate('scrollY');
    still = y === last ? still + 1 : 0;
    if (still >= 2) return;
    last = y;
    await sleep(100);
  }
}

// R17: with a header that stays at the top, do in-page links land under it, and does Shift+Tab put
// focus under it? Real clicks and key presses, so a site's own scroll offsets count.
async function stickyCheck(page) {
  const room = await page.evaluate('__designkaro.pageHeight() - innerHeight');
  if (room < 300) return null;
  await page.scrollTo(Math.min(1200, Math.round(room / 2)));
  await sleep(500);
  const header = await page.evaluate('__designkaro.stickyHeader()');
  if (!header) return null;
  const links = [];
  for (const l of await page.evaluate('__designkaro.anchorLinks()')) {
    const pt = await page.evaluate((i) => __designkaro.clickPoint(i), l.i); // eslint-disable-line no-undef
    if (!pt) continue;
    await sleep(150);
    await page.click(pt.x, pt.y);
    await scrollSettled(page);
    const st = await page.evaluate((id) => __designkaro.targetState(id), l.id); // eslint-disable-line no-undef
    if (st?.hidden) links.push(`the link "${l.text}" brings #${l.id} with "${st.text}" at ${st.top}px, under the header (it ends at ${st.headerBottom}px)`);
  }
  let focus = null;
  await page.send('Emulation.setFocusEmulationEnabled', { enabled: true }).catch(() => {});
  if (await page.evaluate('__designkaro.focusLast()')) {
    await sleep(200);
    for (let k = 0; k < 15 && !focus; k++) {
      await page.press('Tab', { shift: true });
      await scrollSettled(page, 1200);
      const f = await page.evaluate('__designkaro.focusState()');
      if (f?.hidden) focus = `Shift+Tab puts focus on ${f.where}${f.text ? ` "${f.text}"` : ''} at ${f.top}px, under the header (it ends at ${f.headerBottom}px)`;
    }
  }
  return { header, links, focus };
}

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// --share: a 1200 × 630 picture of the hero at 1440 (for og:image) and the meta tags still missing.
async function sharePicture(page, file, pageUrl, isLocal) {
  const fold = await page.evaluate('__designkaro.fold()').catch(() => null);
  const need = Math.max(fold?.h1?.bottom || 0, fold?.action?.bottom || 0) + 32;
  const y = Math.max(0, Math.min(900 - 756, need - 756));
  const shot = await page.screenshot(file, { clip: { x: 0, y, width: 1440, height: 756, scale: 1200 / 1440 } });
  const meta = await page.evaluate(() => {
    const m = (sel) => document.querySelector(sel)?.getAttribute('content') || '';
    return {
      title: document.title || '', description: m('meta[name="description"]'),
      og: { title: m('meta[property="og:title"]'), description: m('meta[property="og:description"]'), image: m('meta[property="og:image"]') },
      twitter: m('meta[name="twitter:card"]'),
      h1: (document.querySelector('h1')?.innerText || '').replace(/\s+/g, ' ').trim(),
    };
  });
  // A local dev server's address is never the public one: the domain stays a slot until the owner gives it.
  const devHost = !isLocal && /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(new URL(pageUrl).hostname);
  const imageUrl = isLocal || devHost ? 'https://YOUR-DOMAIN/share.png' : new URL('/share.png', pageUrl).href;
  const tags = [];
  if (!meta.og.title && meta.title) tags.push(`<meta property="og:title" content="${esc(meta.title)}">`);
  if (!meta.og.description && meta.description) tags.push(`<meta property="og:description" content="${esc(meta.description)}">`);
  if (!meta.og.image) {
    tags.push(`<meta property="og:image" content="${imageUrl}">`, '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">');
    if (meta.h1 || meta.title) tags.push(`<meta property="og:image:alt" content="${esc(meta.h1 || meta.title)}">`);
  }
  if (!meta.twitter) tags.push('<meta name="twitter:card" content="summary_large_image">');
  return { ...shot, tags, existing: meta.og.image || null };
}

// ---------------------------------------------------------------- layout checks R20–R22, 360px pass

// The small phone: checks only, no pictures (R1, R20, R22). DesignKaro's floor is no sideways scroll at 360px.
const PHONE_SMALL = { width: 360, height: 780, mobile: true, deviceScaleFactor: 1 };
Object.assign(TODO, {
  R20: 'make room instead of stacking: let the row wrap or scroll sideways, move the less important items into a menu on narrow screens, or give the text its own line; check the screenshot at that width',
  R21: 'give each sticky part a solid background, or let only one stick at a time (put each heading inside its own section so it leaves with it, or drop position: sticky); if they reuse another component\'s class, give them their own',
  R22: 'give the text room: let it take its own line above the buttons (flex-wrap, or stack the row on phones), shorten it, or size it down; never squeeze a title under about 6 characters wide',
});

// ---------------------------------------------------------------- scroll pages: R23–R27, --stops

Object.assign(TODO, {
  R23: 'a stage that never pins: something above it breaks position: sticky, almost always overflow: hidden, auto or scroll on an ancestor (use overflow-x: clip instead); a stage that stays the same picture: check its scene runs (a script error, frames or video that never loaded, a scene that only listens to the mouse wheel), and if it is meant to hold still, make the section shorter: scrolling with nothing changing reads as broken',
  R24: 'set the page\'s ground on html in the first CSS the page loads (html { background: … }), not only on a wrapper; on a site that is dark all over, add color-scheme: dark too',
  R25: 'export the video as H.264 MP4 (plus WebM if you like) with ffmpeg or dk footage encode, check its path; an autoplay video needs muted and playsinline (and a poster)',
  R26: 'save the pictures and video with the site\'s own files (or on its own CDN), so they cannot vanish, change or slow the page; if a host listed is the site\'s own CDN or an embed it chose, say so at hand-over',
  R27: 'find what holds the scroll and release it: a class like is-loading or menu-open left on html or body (overflow: hidden), a smooth-scroll library that was stopped, or a wheel listener that calls preventDefault',
});

const SCENE_SETTLE = 1100; // ms after each move on a page the scroll drives (smoothing, scrubbed timelines)
const SAME = 0.001; // two pictures with under 0.1% of their pixels changed show the same thing

// Scrolls to y half a screen at a time, two frames per step, so whatever the scroll drives (a film, a
// drawn line, a counter) passes through the positions in between, as on a real visit.
async function stepTo(page, y) {
  return page.evaluate(async (to) => {
    const from = scrollY;
    const steps = Math.max(1, Math.min(60, Math.ceil(Math.abs(to - from) / (innerHeight * 0.5))));
    const frame = () => new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(r)); setTimeout(r, 60); });
    for (let i = 1; i <= steps; i++) {
      window.scrollTo({ top: from + ((to - from) * i) / steps, left: 0, behavior: 'instant' });
      await frame();
    }
    return scrollY;
  }, y);
}

// How different each picture is from the one before it: both drawn 320px wide in a blank page, the
// share of pixels whose colour moved by more than 16 of 255 on any channel (0 = identical).
async function differences(browser, files) {
  const bufs = files.map((f) => readFileSync(f));
  if (bufs.every((b) => b.equals(bufs[0]))) return bufs.slice(1).map(() => 0);
  const page = await browser.newPage({ width: 400, height: 300 });
  try {
    return await page.evaluate(async (list) => {
      const load = (src) => new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error('a picture did not load')); i.src = src; });
      const data = (await Promise.all(list.map(load))).map((img) => {
        const w = 320; const h = Math.max(1, Math.round((img.naturalHeight * w) / img.naturalWidth));
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        const x = cv.getContext('2d', { willReadFrequently: true });
        x.drawImage(img, 0, 0, w, h);
        return x.getImageData(0, 0, w, h).data;
      });
      const out = [];
      for (let k = 1; k < data.length; k++) {
        const a = data[k - 1]; const b = data[k];
        if (a.length !== b.length) { out.push(1); continue; }
        let n = 0;
        for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 16) n++;
        out.push(n / (a.length / 4));
      }
      return out;
    }, bufs.map((b) => `data:image/png;base64,${b.toString('base64')}`));
  } finally { await page.close(); }
}

// R23: every pinned stage (up to three). Halfway through its scroll, is it really pinned? And when it
// fills the screen: four pictures at 12.5, 37.5, 62.5 and 87.5% of its scroll (saved as
// <prefix>-stage<n>-<1..4>.png), which must not all show the same thing.
async function stageChecks(browser, page, shot, outDir, prefix, notes) {
  let stages;
  try {
    await installPageLib(page);
    stages = (await page.evaluate('__designkaro.pinnedStages()')).slice(0, 3);
  } catch (e) { notes.push(`${prefix} pinned-stage check (R23): ${e.message}`); return []; }
  const found = [];
  for (const [k, st] of stages.entries()) {
    const len = st.end - st.start;
    if (!st.gsap) {
      await stepTo(page, Math.round(st.start + len / 2));
      await sleep(200);
      const ps = await page.evaluate((i) => __designkaro.pinState(i), st.i); // eslint-disable-line no-undef
      if (ps && !ps.pinned) { found.push({ ...st, kind: 'never', at: ps.at, want: ps.want }); continue; }
    }
    if (!st.fills) continue;
    const files = [];
    for (const [j, f] of [0.125, 0.375, 0.625, 0.875].entries()) {
      await stepTo(page, Math.round(st.start + len * f));
      await sleep(SCENE_SETTLE);
      const file = `${prefix}-stage${k + 1}-${j + 1}.png`;
      await shot(page, file, false);
      files.push(join(outDir, file));
    }
    const diffs = await differences(browser, files).catch((e) => { notes.push(`${prefix} stage pictures: ${e.message}`); return null; });
    if (diffs && diffs.every((d) => d < SAME)) found.push({ ...st, kind: 'stuck', files: [`${prefix}-stage${k + 1}-1.png to -4.png`] });
  }
  await page.evaluate('__designkaro.clearStageTags()').catch(() => {});
  await page.scrollTo(0);
  return found;
}

// --stops 30,33,36: a picture at each of these points of the scroll (% of how far the page scrolls).
async function stopShots(page, shot, prefix, stops, scene) {
  for (const s of stops) {
    const max = await page.evaluate('Math.max(0, (document.scrollingElement || document.documentElement).scrollHeight - innerHeight)');
    await stepTo(page, Math.round((max * s) / 100));
    await sleep(scene ? SCENE_SETTLE : 250);
    await shot(page, `${prefix}-at-${s}.png`, false);
  }
  await page.scrollTo(0);
}

// R27: can a visitor scroll the page? A real turn of the mouse wheel in the middle of the first
// screen and then Page Down, on a page taller than the window. If neither moves it, the scroll is
// held (programmatic scrolling still works under overflow: hidden, so only real input tells).
async function scrollHeld(page) {
  const room = await page.evaluate('Math.max(0, (document.scrollingElement || document.documentElement).scrollHeight - innerHeight)');
  if (room < 100) return null;
  await page.scrollTo(0);
  await page.wheel(Math.round(page.viewport.width / 2), Math.round(page.viewport.height / 2), 360);
  await sleep(700);
  let y = await page.evaluate('scrollY');
  if (y < 1) {
    await page.press('PageDown');
    await sleep(700);
    y = await page.evaluate('scrollY');
  }
  const lock = y < 1 ? await page.evaluate('__designkaro.scrollLock()') : null;
  await page.scrollTo(0);
  await sleep(200);
  return lock ? { room: Math.round(room), ...lock } : null;
}

// R26: the site of a host, roughly: its last two labels (three for co.uk, com.au, co.in and the
// like). An IP address or a single-word host (localhost) is its own site.
function siteOf(host) {
  const h = String(host).toLowerCase().replace(/\.$/, '');
  if (/^[\d.]+$/.test(h) || h.includes(':') || !h.includes('.')) return h;
  const p = h.split('.');
  const n = p.length >= 3 && /^[a-z]{2}$/.test(p[p.length - 1]) && /^(co|com|org|net|gov|ac|edu|ne|or|go)$/.test(p[p.length - 2]) ? 3 : 2;
  return p.slice(-n).join('.');
}
// Hosts that serve a site's own files (CDNs, storage, CMS media), embeds a site chooses (video, maps,
// avatars) and analytics pixels. Image-search thumbnails are never the site's own.
const OWN_HOSTS = /(^|\.)(cloudinary\.com|imgix\.(net|com)|cloudfront\.net|amazonaws\.com|googleapis\.com|blob\.core\.windows\.net|vercel-storage\.com|supabase\.co|shopify\.com|shopifycdn\.(com|net)|wp\.com|sanity\.io|ctfassets\.net|storyblok\.com|prismic\.io|datocms-assets\.com|b-cdn\.net|r2\.dev|imagedelivery\.net|jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|githubusercontent\.com|ytimg\.com|youtube\.com|youtube-nocookie\.com|vimeocdn\.com|vimeo\.com|gstatic\.com|openstreetmap\.org|mapbox\.com|gravatar\.com|googletagmanager\.com|google-analytics\.com|doubleclick\.net|facebook\.com|bing\.com|linkedin\.com|clarity\.ms|hotjar\.com|stripe\.com|paypalobjects\.com)$/i;
const NEVER_OWN = /^encrypted-tbn\d*\.gstatic\.com$/i;

function otherSiteMedia(requests, pageUrl) {
  let site;
  try { site = siteOf(new URL(pageUrl).hostname); } catch { return []; }
  const hosts = new Map();
  for (const r of requests) {
    if (r.type !== 'Image' && r.type !== 'Media') continue;
    if (r.status >= 400 || r.status === 0) continue; // broken files are R6 and R10
    let u;
    try { u = new URL(r.url); } catch { continue; }
    if (!/^https?:$/.test(u.protocol) || siteOf(u.hostname) === site) continue;
    if (OWN_HOSTS.test(u.hostname) && !NEVER_OWN.test(u.hostname)) continue;
    const h = hosts.get(u.hostname) || { host: u.hostname, n: 0, example: u.pathname.split('/').pop().slice(0, 50) || '/' };
    h.n++;
    hosts.set(u.hostname, h);
  }
  return [...hosts.values()].sort((a, b) => b.n - a.n);
}

// "390px ×64, 1440px ×70": each width once, smallest first, with how often it came up.
function widthsText(list) {
  const n = new Map();
  for (const w of list) n.set(w, (n.get(w) || 0) + 1);
  return [...n].sort((a, b) => a[0] - b[0]).map(([w, k]) => `${w}px${k > 1 ? ` ×${k}` : ''}`).join(', ');
}

// R20 in each screen-sized view: scroll a window at a time and measure what overlaps; what is found is
// measured again after a pause, so an entrance animation still moving does not count.
async function overlapViews(page, max = 20) {
  const vh = page.viewport.height;
  const total = await page.evaluate('__designkaro.pageHeight()');
  const views = Math.min(max, Math.max(1, Math.ceil(total / vh)));
  const found = new Map();
  for (let i = 0; i < views; i++) {
    await page.scrollTo(Math.min(i * vh, Math.max(0, total - vh)));
    await sleep(150);
    let pairs = await page.evaluate('__designkaro.textOverlap()');
    if (pairs.length) {
      await sleep(900);
      const again = new Set((await page.evaluate('__designkaro.textOverlap()')).map((p) => p.key));
      pairs = pairs.filter((p) => again.has(p.key));
    }
    for (const p of pairs) if (!found.has(p.key)) found.set(p.key, p);
  }
  await page.scrollTo(0);
  return [...found.values()];
}

// R20, R21 and R22 on a page that has been scrolled through.
async function visualChecks(page, notes, label) {
  try {
    return {
      overlap: await overlapViews(page),
      stacks: await page.evaluate('__designkaro.stickyStacks()'),
      words: await page.evaluate('__designkaro.brokenWords()'),
    };
  } catch (e) { notes.push(`${label} layout checks (R20–R22): ${e.message}`); return null; }
}

// The 360 × 780 run: R1 (sideways scroll), R20 and R22.
async function smallPhone(browser, target, notes) {
  const page = await browser.newPage(P(PHONE_SMALL));
  try {
    await page.goto(target.url);
    await sleep(1200);
    await installPageLib(page);
    const overlap = await overlapViews(page); // a screen at a time, so lazy parts load too
    await page.waitForQuiet(400, 3000);
    await installPageLib(page);
    return {
      overflow: await page.evaluate('__designkaro.overflowX()'),
      overflowAgain: await confirmOverflow(page),
      overlap,
      words: await page.evaluate('__designkaro.brokenWords()'),
    };
  } catch (e) { notes.push(`360px run: ${e.message}`); return null; } finally { await page.close(); }
}

// The R20–R22 findings from the measurements at each width ({ 360: …, 390: …, 1440: … }).
function visualFindings(add, byWidth) {
  const merge = (pick, key) => {
    const m = new Map();
    for (const [w, v] of Object.entries(byWidth)) {
      for (const x of (v && v[pick]) || []) {
        const k = key(x);
        if (m.has(k)) m.get(k).widths.push(Number(w)); else m.set(k, { ...x, widths: [Number(w)] });
      }
    }
    return [...m.values()];
  };
  const at = (list) => widthsText(list.flatMap((x) => x.widths));
  const overlap = merge('overlap', (p) => p.key);
  if (overlap.length) {
    add('FAIL', 'R20', `${overlap.length} place${overlap.length > 1 ? 's' : ''} where text overlaps other text or a control, at ${at(overlap)}`,
      overlap.slice(0, 5).map((p) => `${p.a} overlaps ${p.b} by ${p.w} × ${p.h}px at ${widthsText(p.widths)}`));
  }
  const stacks = merge('stacks', (s) => s.key);
  if (stacks.length) {
    add('FAIL', 'R21', `${stacks.length} group${stacks.length > 1 ? 's' : ''} of sticky parts with no background pile up on each other while scrolling, at ${at(stacks)}`,
      stacks.slice(0, 5).map((s) => `${s.where}: ${s.n} sticky ${s.item}; "${s.a}" and "${s.b}" overlap by ${s.h}px when both are stuck, at ${widthsText(s.widths)}`));
  }
  const words = merge('words', (x) => `${x.where}|${x.text}`);
  if (words.length) {
    add('WARN', 'R22', `${words.length} title${words.length > 1 ? 's or words' : ' or word'} broken mid-word or squeezed under 6 characters wide, at ${at(words)}`,
      words.slice(0, 5).map((x) => {
        const parts = [];
        if (x.splits.length) parts.push(`breaks as ${x.splits.map((s) => `"${s}"`).join(', ')}`);
        if (x.w !== null) parts.push(`has room for about ${x.chars} character${x.chars > 1 ? 's' : ''} (${x.w}px)`);
        return `${x.where} "${x.text}" ${parts.join(' and ')} at ${widthsText(x.widths)}`;
      }));
  }
}

// ---------------------------------------------------------------- one page

async function shootPage(browser, target, outDir, { share = false, stops = [] } = {}) {
  const findings = [];
  const shots = [];
  const notes = [];
  const add = (level, id, message, details = [], todo = TODO[id]) => findings.push({ level, id, page: target.label, message, details, todo });
  const shot = async (page, file, fullPage) => { const s = await page.screenshot(join(outDir, file), { fullPage }); shots.push(s.clipped ? { ...s, note: 'cut at 16,384 px' } : s); };

  // ---- 1. Desktop, motion on: first screen, scroll through, full page and most checks.
  let base;
  let desk;
  const firstScreen = {};
  const squints = [];
  let shareInfo = null;
  let sticky = null;
  let held = null;
  const stages = {};
  const page = await browser.newPage(P(DESKTOP));
  try {
    try { await page.goto(target.url); } catch (e) {
      add('FAIL', 'R6', `the page did not load: ${e.message.replace(/^could not open \S+: /, '')}`, [],
        'check the address (or that the file opens in a browser) and run dk shots again');
      return { findings, shots, notes };
    }
    const firstLoad = page.requests.slice();
    await sleep(300);
    await installPageLib(page);
    await shot(page, 'desktop.png', false);
    await sleep(1700);
    const firstHidden = await page.evaluate(FIRST_SCREEN_HIDDEN).catch(() => []);
    if (firstHidden.length) add('WARN', 'R12', `${firstHidden.length} element(s) on the first screen are still invisible 2 s after load`, firstHidden.slice(0, 5));
    // The settled first screen: fold cuts, the headline's length, the squint view and the share picture.
    await installPageLib(page);
    firstScreen.desktop = { cut: await page.evaluate('__designkaro.foldCut()'), h1: await page.evaluate('__designkaro.headlineLines()') };
    firstScreen.ground = await page.evaluate('__designkaro.groundCheck()').catch(() => null); // R24
    await page.screenshot(join(outDir, 'desktop-1-squint.png'));
    squints.push(join(outDir, 'desktop-1-squint.png'));
    if (share) shareInfo = await sharePicture(page, join(outDir, 'share.png'), target.url, !!target.file);
    held = await scrollHeld(page).catch((e) => { notes.push(`scroll check (R27): ${e.message}`); return null; });
    await scrollThrough(page);
    await installPageLib(page);
    const scene = await page.evaluate('__designkaro.scrollScene()').catch(() => false);
    const failedUrls = page.failedRequests.map((r) => r.url);
    desk = {
      overflow: await page.evaluate('__designkaro.overflowX()'),
      overflowAgain: await confirmOverflow(page),
      contrast: await page.evaluate('__designkaro.contrast()'),
      visible: await page.evaluate('__designkaro.visibleElements()'),
      text: await page.evaluate('__designkaro.visibleText()'),
      textOverflow: await page.evaluate('__designkaro.textOverflow()'),
      broken: await page.evaluate((urls) => __designkaro.brokenImages(urls), failedUrls), // eslint-disable-line no-undef
      hero: await page.evaluate('__designkaro.heroImage()'),
      icons: await page.evaluate('[...document.querySelectorAll("link[rel~=icon]")].map(l => l.href)'),
      fonts: await fontCheck(page),
      empty: await page.evaluate('__designkaro.emptyAreas()'),
      edges: await page.evaluate('__designkaro.textEdges()'),
      videos: await page.evaluate('__designkaro.videos()').catch(() => []),
    };
    base = {
      url: await page.evaluate('location.href').catch(() => page.url), // after any redirect
      errors: page.consoleErrors.slice(),
      failed: page.failedRequests.slice(),
      requests: page.requests.slice(),
      transfer: firstLoad.reduce((n, r) => n + (r.bytes || 0), 0),
      timedOut: page.loadTimedOut,
    };
    target.assets = await page.assets().catch(() => null); // CSS and JS with hashes and cache headers: R18, R19 (assets.mjs)
    await shot(page, 'desktop-full.png', true);
    await pieces(page, shot, 'desktop', DESKTOP.height, notes, scene);
    if (stops.length) await stopShots(page, shot, 'desktop', stops, scene);
    stages[1440] = await stageChecks(browser, page, shot, outDir, 'desktop', notes); // R23
    desk.visual = await visualChecks(page, notes, 'desktop'); // R20–R22
    // Last, because it clicks links and moves focus around the page.
    sticky = await stickyCheck(page).catch((e) => { notes.push(`sticky-header check: ${e.message}`); return null; });
  } finally { await page.close(); }

  // ---- 2. 1280 × 800: is the headline and main action in the first screen?
  let fold = null;
  const foldPage = await browser.newPage(P(FOLD));
  try {
    await foldPage.goto(target.url);
    await sleep(800);
    await installPageLib(foldPage);
    fold = await foldPage.evaluate('__designkaro.fold()');
  } catch (e) { notes.push(`1280 × 800 run: ${e.message}`); } finally { await foldPage.close(); }

  // ---- 3. Phone 390 × 844.
  let phone = null;
  const phonePage = await browser.newPage(P(PHONE));
  try {
    await phonePage.goto(target.url);
    await sleep(300);
    await installPageLib(phonePage);
    await shot(phonePage, 'phone.png', false);
    await sleep(1200);
    await installPageLib(phonePage);
    firstScreen.phone = { cut: await phonePage.evaluate('__designkaro.foldCut()'), h1: await phonePage.evaluate('__designkaro.headlineLines()') };
    await phonePage.screenshot(join(outDir, 'phone-1-squint.png'));
    squints.push(join(outDir, 'phone-1-squint.png'));
    await scrollThrough(phonePage);
    await installPageLib(phonePage);
    const phoneScene = await phonePage.evaluate('__designkaro.scrollScene()').catch(() => false);
    phone = {
      overflow: await phonePage.evaluate('__designkaro.overflowX()'),
      overflowAgain: await confirmOverflow(phonePage),
      taps: await phonePage.evaluate('__designkaro.tapTargets()'),
      textOverflow: await phonePage.evaluate('__designkaro.textOverflow()'),
    };
    await shot(phonePage, 'phone-full.png', true);
    await pieces(phonePage, shot, 'phone', PHONE.height, notes, phoneScene);
    if (stops.length) await stopShots(phonePage, shot, 'phone', stops, phoneScene);
    stages[390] = await stageChecks(browser, phonePage, shot, outDir, 'phone', notes); // R23
    phone.visual = await visualChecks(phonePage, notes, 'phone'); // R20–R22
  } catch (e) { notes.push(`phone run: ${e.message}`); } finally { await phonePage.close(); }

  // ---- 3b. Phone 360 × 780: checks only (R1, R20, R22), no pictures.
  const small = await smallPhone(browser, target, notes);

  // ---- 4. Reduced motion: no scrolling, the page as it truly is.
  let hidden = null;
  const rmPage = await browser.newPage(P({ ...DESKTOP, reducedMotion: true }));
  try {
    await rmPage.goto(target.url);
    await sleep(700);
    await installPageLib(rmPage);
    hidden = await rmPage.evaluate((paths) => __designkaro.hiddenNow(paths), desk.visible); // eslint-disable-line no-undef
    await shot(rmPage, 'reduced-motion-full.png', true);
  } catch (e) { notes.push(`reduced-motion run: ${e.message}`); } finally { await rmPage.close(); }

  // ---- 5. JavaScript off: no scrolling.
  let noJs = null;
  const jsPage = await browser.newPage(P({ ...DESKTOP, javaScript: false }));
  try {
    await jsPage.goto(target.url);
    await sleep(300);
    await installPageLib(jsPage);
    noJs = await jsPage.evaluate('__designkaro.visibleText()');
    noJs.app = await jsPage.evaluate('__designkaro.appInfo()').catch(() => null); // R4 on app screens
    await shot(jsPage, 'no-js-full.png', true);
  } catch (e) { notes.push(`JavaScript-off run: ${e.message}`); } finally { await jsPage.close(); }

  // The squint views, made from the settled first screens once the page's own runs are done.
  for (const file of squints) {
    try { shots.push(await squint(browser, file)); } catch (e) { rmSync(file, { force: true }); notes.push(`squint view: ${e.message}`); }
  }
  if (shareInfo) shots.push({ path: shareInfo.path, width: shareInfo.width, height: shareInfo.height });

  // ---------------------------------------------------------------- the checks

  // R1 sideways scroll (measured twice, so something moving past the edge for a moment does not count).
  // The same element sticking out at 360px and 390px is one finding, named with the 390px numbers.
  const sideways = [];
  for (const [w, first, o] of [[360, small?.overflow, small?.overflowAgain], [390, phone?.overflow, phone?.overflowAgain], [1440, desk.overflow, desk.overflowAgain]]) {
    if (!first) continue;
    if (!o) { notes.push(`the page was briefly wider than the screen at ${w}px (${first.docW}px) while something moved, then settled`); continue; }
    const prev = w === 390 && sideways.find((s) => s.ws[0] === 360 && s.o.worst?.where === o.worst?.where);
    if (prev) { prev.ws.push(w); prev.o = o; } else sideways.push({ ws: [w], o });
  }
  for (const { ws, o } of sideways) {
    const who = o.worst ? `; ${o.worst.where}${o.worst.text ? ` "${o.worst.text}"` : ''} sticks out ${o.worst.out}px` : '';
    add('FAIL', 'R1', `scrolls sideways at ${widthsText(ws)}: the page is ${o.docW}px wide${who}`);
  }

  // R2 hero below the fold
  if (fold) {
    const late = [];
    if (fold.h1.bottom > fold.vh) late.push(`the headline "${fold.h1.text}" ends at ${fold.h1.bottom}px`);
    if (fold.action && fold.action.bottom > fold.vh) late.push(`the main action "${fold.action.text}" (${fold.action.where}) ends at ${fold.action.bottom}px`);
    if (late.length) add('WARN', 'R2', `at 1280 × 800 ${late.join(' and ')}; the first screen is ${fold.vh}px tall`);
  }

  // R3 contrast
  const ct = desk.contrast;
  if (ct.count) {
    const extra = ct.notMeasured ? `; ${ct.notMeasured} over pictures or gradients not measured` : '';
    add('FAIL', 'R3', `${ct.count} text block${ct.count > 1 ? 's' : ''} below WCAG AA contrast${ct.count > 5 ? ' (worst five)' : ''}${extra}`,
      ct.worst.map((f) => `"${f.text}" ${f.ratio.toFixed(2)}:1, needs ${f.need}:1 (${f.fg} on ${f.bg}, ${f.size}px${f.weight >= 700 ? ' bold' : ''}) ${f.where}`));
  } else if (ct.notMeasured) {
    notes.push(`contrast: ${ct.checked} text blocks pass; ${ct.notMeasured} over pictures or gradients not measured (check them by eye)`);
  }

  // R4 JavaScript off. An app screen (its HTML carries under 80 characters in main, and scripts fill it)
  // with a <noscript> line is a WARN, to explain at hand-over (references/dashboards.md).
  const appInfo = noJs?.app;
  const app = !!(appInfo && appInfo.chars < 80 && appInfo.scripts > 0 && desk.text.chars > noJs.chars);
  if (noJs) {
    const on = desk.text.chars; const off = noJs.chars;
    const empty = Object.entries(noJs.sections)
      .filter(([k, s]) => s.chars === 0 && !s.media && (desk.text.sections[k]?.chars || 0) >= 20)
      .map(([k]) => desk.text.sections[k]);
    const level = app && appInfo.noscript ? 'WARN' : 'FAIL';
    const why = !app ? '' : appInfo.noscript ? `; an app screen its script fills, with a <noscript> line ("${appInfo.noscript}")` : '; an app screen its script fills, with no <noscript> line';
    const todo = !app ? TODO.R4 : appInfo.noscript
      ? 'an app screen filled by its script: render the shell on the server where the stack allows; otherwise keep the <noscript> line and say in one line at hand-over that the app needs JavaScript'
      : 'an app screen filled by its script: render the shell on the server where the stack allows, or add a <noscript> line saying the app needs JavaScript (R4 then drops to WARN) and say so at hand-over';
    if (on > 0 && off < on * 0.85) {
      add(level, 'R4', `with JavaScript off the page shows ${Math.round((off / on) * 100)}% of its text (${off} of ${on} characters)${why}`,
        empty.slice(0, 5).map((s) => `empty: ${s.where} "${s.text}"`), todo);
    } else if (empty.length) {
      add(level, 'R4', `with JavaScript off ${empty.length} section${empty.length > 1 ? 's are' : ' is'} empty${why}`, empty.slice(0, 5).map((s) => `${s.where} "${s.text}"`), todo);
    }
  }

  // R5 reduced motion
  if (hidden?.count) {
    add('FAIL', 'R5', `with reduced motion ${hidden.count} element${hidden.count > 1 ? 's stay' : ' stays'} hidden that show${hidden.count > 1 ? '' : 's'} with motion on`,
      hidden.blocks.slice(0, 5).map((b) => `${b.where}${b.text ? ` "${b.text}"` : ''} (opacity ${b.opacity}${b.n > 1 ? `, ${b.n} elements` : ''})`));
  }

  // R6 console errors and failed requests for the page's own files
  const origin = (() => { try { return new URL(base.url).origin; } catch { return ''; } })();
  const own = base.failed.filter((r) => {
    try {
      const u = new URL(r.url);
      if (u.origin !== origin) return false;
      if (u.pathname === '/favicon.ico' && !desk.icons.includes(r.url)) return false; // the browser asks for it by itself
      return true;
    } catch { return false; }
  });
  const errs = [...new Map(base.errors.map((e) => [`${e.text}|${e.url}|${e.line}`, e])).values()];
  if (errs.length || own.length) {
    const parts = [];
    if (errs.length) parts.push(`${errs.length} console error${errs.length > 1 ? 's' : ''}`);
    if (own.length) parts.push(`${own.length} failed request${own.length > 1 ? 's' : ''}`);
    add('FAIL', 'R6', parts.join(' and '), [
      ...errs.slice(0, 5).map((e) => `${e.text}${e.url ? ` (${short(e.url, base.url)}${e.line > 0 ? `:${e.line}` : ''})` : ''}`),
      ...own.slice(0, 5).map((r) => `${r.status || r.reason} ${short(r.url, base.url)}`),
    ]);
  }

  // R7 tap targets
  if (phone?.taps.count) {
    add('WARN', 'R7', `${phone.taps.count} tap target${phone.taps.count > 1 ? 's' : ''} smaller than 44 × 44 px at 390px`,
      phone.taps.first.map((t) => `${t.where}${t.text ? ` "${t.text}"` : ''} ${t.w} × ${t.h}`));
  }

  // R8 text cut off or overflowing
  const overMap = new Map();
  for (const [w, list] of [[390, phone?.textOverflow || []], [1440, desk.textOverflow]]) {
    for (const o of list) {
      const key = `${o.where}|${o.text}`;
      const seen = overMap.get(key);
      if (seen) seen.widths.push(w); else overMap.set(key, { ...o, widths: [w] });
    }
  }
  const over = [...overMap.values()];
  if (over.length) {
    add('WARN', 'R8', `${over.length} text box${over.length > 1 ? 'es' : ''} with text cut off or spilling out`,
      over.slice(0, 5).map((o) => `${o.where} "${o.text}" ${o.cut ? 'cut off' : 'spills'} by ${o.extra}px at ${widthsText(o.widths)}`));
  }

  // R9 web fonts
  const fontFails = base.failed.filter((r) => r.type === 'Font' || /fonts\.googleapis\.com|use\.typekit\.net|fonts\.bunny\.net/.test(r.url));
  if (desk.fonts.failed.length || desk.fonts.fallback.length || fontFails.length) {
    const details = [
      ...desk.fonts.failed.slice(0, 5).map((f) => `did not load: ${f}`),
      ...fontFails.slice(0, 3).map((r) => `${r.status || r.reason} ${short(r.url, base.url)}`),
      ...desk.fonts.fallback.slice(0, 5).map((f) => `${f.where} "${f.text}" is drawn in ${f.drawnIn}, not ${f.family}`),
    ];
    add('WARN', 'R9', 'web fonts failed to load or text is drawn in a fallback face', details);
  }

  // R10 broken images
  if (desk.broken.length) {
    add('FAIL', 'R10', `${desk.broken.length} broken image${desk.broken.length > 1 ? 's' : ''}`, desk.broken.slice(0, 5).map((b) => `${b.where} ${short(b.src, base.url)}`));
  }

  // R11 page weight
  const heroBytes = desk.hero ? base.requests.filter((r) => r.url === desk.hero.src).reduce((n, r) => Math.max(n, r.bytes || 0), 0) : 0;
  const heavy = [];
  if (base.transfer > 3 * 1024 * 1024) heavy.push(`the first load transfers ${kb(base.transfer)} (budget 3 MB)`);
  if (heroBytes > 600 * 1024) heavy.push(`the hero image ${short(desk.hero.src, base.url)} is ${kb(heroBytes)} (budget 600 KB)`);
  if (heavy.length) add('WARN', 'R11', heavy.join('; '));

  // R13 a box cut by the bottom of the first screen
  for (const [label, fs] of [['1440 × 900', firstScreen.desktop], ['390 × 844', firstScreen.phone]]) {
    if (!fs?.cut?.length) continue;
    add('WARN', 'R13', `at ${label} ${fs.cut.length === 1 ? 'a box is' : `${fs.cut.length} boxes are`} cut by the bottom of the first screen, only a sliver showing`,
      fs.cut.slice(0, 5).map((b) => `${b.where}${b.text ? ` "${b.text}"` : ''}: ${b.showing}px of ${b.h}px showing`));
  }

  // R14 sections that are mostly empty (on an app screen, where emptiness follows the data, WARN at most)
  for (const e of desk.empty || []) {
    add(e.share > 50 && !app ? 'FAIL' : 'WARN', 'R14', `${e.where}${e.text ? ` "${e.text}"` : ''} is ${e.share}% empty at 1440px: one blank ${e.w} × ${e.h}px area ${e.place} of its ${e.secW} × ${e.secH}px box`);
  }

  // R15 too many left edges
  if ((desk.edges || []).length > 4) {
    add('WARN', 'R15', `text inside main starts at ${desk.edges.length} different left edges at 1440px`,
      desk.edges.slice(0, 8).map((e) => `x ${e.x}px: ${e.where} "${e.text}"${e.n > 1 ? ` and ${e.n - 1} more` : ''}`));
  }

  // R16 headline length
  const long = [];
  if (firstScreen.phone?.h1?.lines > 4) long.push(`${firstScreen.phone.h1.lines} lines at 390px`);
  if (firstScreen.desktop?.h1?.lines > 3) long.push(`${firstScreen.desktop.h1.lines} lines at 1440px`);
  if (long.length) add('WARN', 'R16', `the headline "${(firstScreen.phone?.h1 || firstScreen.desktop?.h1).text}" runs to ${long.join(' and ')} (at most 4 on phones, 3 on desktop)`);

  // R17 sticky header over link targets and focus
  if (sticky && (sticky.links.length || sticky.focus)) {
    add('WARN', 'R17', `the sticky header (${sticky.header.where}, ${sticky.header.bottom}px tall) covers what links and keyboard focus bring into view`,
      [...sticky.links, ...(sticky.focus ? [sticky.focus] : [])]);
  }

  // R20 text overlap, R21 sticky stacking, R22 words broken mid-word (at 360px, 390px and 1440px)
  visualFindings(add, { 360: small, 390: phone?.visual, 1440: desk.visual });

  // R23 pinned stages that never pin, or stay the same picture all the way through (1440px and 390px)
  const stageMap = new Map();
  for (const w of [1440, 390]) {
    for (const st of stages[w] || []) {
      const k = `${st.kind}|${st.where}|${st.text}`;
      const seen = stageMap.get(k);
      if (seen) { seen.widths.push(Number(w)); seen.files.push(...(st.files || [])); } else stageMap.set(k, { ...st, files: [...(st.files || [])], widths: [Number(w)] });
    }
  }
  for (const st of stageMap.values()) {
    const what = `the pinned section ${st.where}${st.text ? ` "${st.text}"` : ''}`;
    if (st.kind === 'never') {
      add('WARN', 'R23', `${what} never pins at ${widthsText(st.widths)}: it scrolls away instead of holding for its ${st.screens} screen${st.screens === 1 ? '' : 's'}`,
        [`halfway through, its top is at ${st.at}px instead of ${st.want}px (at ${st.widths[st.widths.length - 1]}px)`]);
    } else {
      add('WARN', 'R23', `${what} shows the same picture all the way through its ${st.screens} screen${st.screens === 1 ? '' : 's'} of scrolling at ${widthsText(st.widths)}`,
        [`four pictures down its scroll are alike: ${st.files.join(', ')}`]);
    }
  }

  // R24 a dark page on a light canvas: a light flash on every load and at the ends of the scroll. Either
  // the page's dark ground is on a wrapper while html or body is light, or html and body have no
  // colour at all and the first screen is mostly dark.
  const g = firstScreen.ground;
  if (g && g.groundLum > 0.5) {
    const onWrapper = g.wrapper && g.wrapper.lum < 0.1;
    const unset = !g.from && g.dark >= 17 && g.dark >= 3 * g.light;
    if (onWrapper || unset) {
      const why = g.from ? `${g.from} has the background ${g.ground}` : `html and body have no background colour, so it is ${g.ground}`;
      add('WARN', 'R24', `the page is dark, but the browser paints ${g.ground} before it (${why}): a light flash on every load, and light past the ends of the scroll on phones and trackpads`,
        [onWrapper ? `the dark ground (${g.wrapper.color}) is on ${g.wrapper.where}` : `the first screen is dark${g.carrier ? `, mostly from ${g.carrier}` : ''}`]);
    }
  }

  // R25 videos that cannot play, or autoplay that browsers will not start
  if (desk.videos?.length) {
    add('WARN', 'R25', `${desk.videos.length} video${desk.videos.length > 1 ? 's' : ''} that cannot play or will not start by itself`,
      desk.videos.slice(0, 5).map((v) => `${v.where} (${v.src}): ${v.problems.join('; ')}`));
  }

  // R26 pictures and video from other sites
  const foreign = otherSiteMedia(base.requests, base.url);
  if (foreign.length) {
    const n = foreign.reduce((t, h) => t + h.n, 0);
    add('WARN', 'R26', `${n} picture${n > 1 ? 's or videos' : ' or video'} load${n > 1 ? '' : 's'} from other sites (${foreign.length} host${foreign.length > 1 ? 's' : ''})`,
      foreign.slice(0, 5).map((h) => `${h.host}: ${h.n} file${h.n > 1 ? 's' : ''}, e.g. ${h.example}`));
  }

  // R27 the scroll is held
  if (held) {
    const details = [`html overflow-y: ${held.html}; body overflow-y: ${held.body}`];
    if (held.classes.length) details.push(`classes on html or body that may hold it: ${held.classes.join(', ')}`);
    add('WARN', 'R27', `the page is ${held.room}px taller than the window, but neither the mouse wheel nor Page Down scrolls it at 1440px`, details);
  }

  if (base.timedOut) notes.push('the page was still loading after 10 s; the pictures show it as it was then');
  return { findings, shots, notes, transfer: base.transfer, share: shareInfo ? { path: shareInfo.path, tags: shareInfo.tags, existing: shareInfo.existing } : null };
}

// R9: ask the browser which font actually draws each web-font text (CSS.getPlatformFontsForNode).
async function fontCheck(page) {
  const info = await page.evaluate('__designkaro.fontsInfo()');
  const fallback = [];
  if (info.reps.length) {
    try {
      await page.send('DOM.enable');
      await page.send('CSS.enable');
      const { root } = await page.send('DOM.getDocument', { depth: 0 });
      for (const rep of info.reps) {
        const { nodeId } = await page.send('DOM.querySelector', { nodeId: root.nodeId, selector: `[data-dk-font="${rep.i}"]` });
        if (!nodeId) continue;
        const { fonts } = await page.send('CSS.getPlatformFontsForNode', { nodeId });
        if (fonts.length && !fonts.some((f) => f.isCustomFont)) {
          fallback.push({ ...rep, drawnIn: [...new Set(fonts.map((f) => f.familyName))].join(', ') });
        }
      }
    } catch { /* the font check is a bonus; never fail the run over it */ } finally {
      await page.send('CSS.disable').catch(() => {});
      await page.send('DOM.disable').catch(() => {});
      await page.evaluate('__designkaro.clearFontTags()').catch(() => {});
    }
  }
  return { failed: info.failed, fallback };
}

// ---------------------------------------------------------------- the command

// A path relative to where the command was run, unless that would climb out of it.
export function shown(p) {
  const rel = relative(process.cwd(), p);
  return rel && !rel.startsWith('..') && !isAbsolute(rel) ? rel : p;
}

export function browserLabel(browser) {
  const ver = /\/([\d.]+)/.exec(browser.version || '')?.[1];
  const name = browser.name === 'CHROME_PATH' || browser.name === 'browser' ? basename(browser.executable) : browser.name;
  return ver ? `${name} ${ver.split('.')[0]}` : name;
}

function print(results, total, browserName) {
  const pad = Math.max(18, ...results.map((r) => r.target.label.length + 2));
  const out = [];
  out.push(c.bold('DesignKaro shots') + c.dim(` · ${results.length} page${results.length > 1 ? 's' : ''} · ${browserName}`));
  out.push('');
  for (const r of results) {
    for (const f of r.findings) {
      const level = f.level === 'FAIL' ? c.red('FAIL'.padEnd(6)) : c.yellow('WARN'.padEnd(6));
      out.push(`${level}${f.id.padEnd(4)}${f.page.padEnd(pad)}${f.message}`);
      for (const d of f.details) out.push(`${' '.repeat(10)}${c.dim(d)}`);
      out.push(`${' '.repeat(10)}${c.cyan('→')} ${f.todo}`);
    }
    for (const n of r.notes) out.push(`${c.dim('note'.padEnd(10))}${c.dim(`${r.target.label}: ${n}`)}`);
  }
  if (out.length > 2) out.push('');
  out.push(c.bold('Screenshots'));
  for (const r of results) {
    out.push(`  ${r.target.label}`);
    for (const s of r.shots) out.push(`    ${shown(s.path)}  ${c.dim(`${s.width} × ${s.height}${s.note ? `, ${s.note}` : ''}`)}`);
    if (r.assets) out.push(`    ${shown(r.assets)}  ${c.dim('its CSS and JS: addresses, hashes, cache headers (what --compare reads)')}`);
  }
  const shared = results.filter((r) => r.share);
  if (shared.length) {
    out.push('', c.bold('Share picture') + c.dim(' (1200 × 630, for links shared in chats and social posts)'));
    for (const r of shared) {
      out.push(`  ${r.target.label}: ${shown(r.share.path)}`);
      if (r.share.existing) out.push(c.dim(`    the page already has og:image (${r.share.existing}); use share.png only to replace it`));
      if (r.share.tags.length) {
        out.push(c.dim(`    copy share.png to where the site serves its files (next to the page on a static site; static/ in Flask and Django, public/ in Rails and Laravel), use its address on the real domain, and add to <head>:`));
        for (const t of r.share.tags) out.push(`    ${t}`);
      } else out.push(c.dim('    the page has every share tag already'));
    }
  }
  out.push('');
  const summary = `${total.fail} FAIL · ${total.warn} WARN`;
  out.push(total.fail ? c.red(summary) : total.warn ? c.yellow(summary) : c.green(summary));
  console.log(out.join('\n'));
}

const USAGE = `usage: dk shots <file|folder|url> [--out <dir>] [--pages a.html,b.html | '#/,#/queue'] [--dark] [--share] [--json]
                [--stops 30,33,36] [--compare <before shots folder>] [--returning] [--cookie name=value]…
                [--header 'Name: value']…`;

export async function run(argv) {
  const args = parseArgs(argv, ['json', 'dark', 'share', 'returning']);
  SCHEME = args.dark ? 'dark' : null;
  const input = args._[0];
  if (!input) {
    console.error(USAGE);
    return 2;
  }
  // --cookie and --header may be given more than once. Their values, and keys in addresses (?k=…), are
  // secrets: one redactor hides them in everything printed and saved.
  let cookies;
  let headers;
  try {
    cookies = argList(argv, 'cookie').map(parseCookie);
    headers = Object.fromEntries(argList(argv, 'header').map(parseHeader));
  } catch (e) { console.error(c.red('dk shots: ') + e.message); return 2; }
  const redactor = makeRedactor([...secretParamValues(input), ...secretParamValues(typeof args.pages === 'string' ? args.pages : ''),
    ...cookies.map((k) => k.value), ...Object.values(headers)]);
  const say = (msg) => console.error(c.red('dk shots: ') + redactor.text(msg));
  let stops = [];
  if (args.stops != null) {
    stops = String(args.stops === true ? '' : args.stops).split(',').map((v) => v.trim()).filter(Boolean).map(Number);
    if (!stops.length || stops.some((v) => !(v >= 0 && v <= 100))) { say('--stops needs points of the scroll from 0 to 100, e.g. --stops 30,33,36'); return 2; }
    stops = [...new Set(stops)].slice(0, 12);
  }
  let plan;
  try { plan = targetsFrom(input, args.pages); } catch (e) { say(e.message); return 2; }
  let before = null;
  if (args.compare) {
    if (args.compare === true) { say('--compare needs the folder of the before shots, e.g. --compare .designkaro/shots/before'); return 2; }
    try { before = loadBefore(resolve(args.compare)); } catch (e) { say(e.message); return 2; }
  }

  const outRoot = args.out && args.out !== true ? resolve(args.out) : join(plan.project, '.designkaro', 'shots');
  if (!(args.out && args.out !== true) || /(^|[\\/])\.designkaro([\\/]|$)/.test(outRoot)) {
    // Screenshots are working files: keep them out of the site's git history (also for --out inside .designkaro/).
    try { mkdirSync(outRoot, { recursive: true }); if (!existsSync(join(outRoot, '.gitignore'))) writeFileSync(join(outRoot, '.gitignore'), '*\n'); } catch { /* not important */ }
  }
  const progress = process.stderr.isTTY && !args.json;
  let server = null;
  let browser = null;
  const results = [];
  try {
    try { browser = await launch(); } catch (e) { say(e.message); return 1; }
    browser.recordAssets = true;
    browser.cookies = cookies;
    if (Object.keys(headers).length) browser.headers = headers;
    if (plan.serveRoot) server = await serve(plan.serveRoot);
    for (const t of plan.pages) {
      if (t.file) t.url = new URL(t.file.split(/[\\/]/).map(encodeURIComponent).join('/'), server.url).href + (t.hash || '');
      if (progress) process.stderr.write(c.dim(`  ${t.label}: desktop, 1280 × 800, phone, 360px phone, reduced motion, JavaScript off…\n`));
      const outDir = join(outRoot, SCHEME ? `${t.name}-dark` : t.name);
      try {
        const r = await shootPage(browser, t, outDir, { share: !!args.share, stops });
        // Returning visitors: assets.json, R19 and, with --compare, R18 (assets.mjs).
        const cache = assetChecks({ target: t, outDir, before, redact: redactor.text, onlyPage: plan.pages.length === 1, shown });
        if (args.returning && t.assets) {
          cache.notes.push(await returningVisit(browser, t.url, P(DESKTOP), redactor.text).catch((e) => `returning visit: ${e.message}`));
        }
        results.push({ target: t, ...r, findings: [...r.findings, ...cache.findings], notes: [...r.notes, ...cache.notes], assets: cache.file });
      } catch (e) {
        results.push({ target: t, findings: [], shots: [], notes: [`could not finish this page: ${e.message}`], error: true });
      }
      delete t.assets;
    }
  } catch (e) {
    say(e.message);
    return 1;
  } finally {
    if (browser) await browser.close();
    if (server) await server.close();
  }

  // Secrets (keys in addresses, cookie and header values) never reach the screen.
  const safe = results.map((r) => redactor.deep(r));
  const all = safe.flatMap((r) => r.findings);
  const total = { fail: all.filter((f) => f.level === 'FAIL').length, warn: all.filter((f) => f.level === 'WARN').length };
  const browserName = browserLabel(browser);
  if (args.json) {
    console.log(JSON.stringify({
      browser: browserName,
      pages: safe.map((r) => ({
        page: r.target.label, url: r.target.url, transfer: r.transfer ?? null, notes: r.notes, share: r.share || null,
        shots: r.shots.map((s) => ({ ...s, path: s.path })), assets: r.assets ?? null, findings: r.findings,
      })),
      ...total,
    }, null, 2));
  } else print(safe, total, browserName);
  return total.fail || safe.some((r) => r.error) ? 1 : 0;
}

export { scrollThrough, targetsFrom };
