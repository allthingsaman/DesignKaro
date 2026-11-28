// dk shots <file|folder|url> [--out dir] [--pages a.html,b.html] [--dark] [--share] [--json]
// Opens each page in a real browser: desktop 1440 × 900 and phone 390 × 844 (first screen and full
// page), reduced motion and JavaScript off (full page), plus squint views of the first screens and,
// with --share, a 1200 × 630 share picture. Saves the pictures and runs checks R1–R17 from
// docs/checks.md. One browser per run, reused for every page, always closed.

import { existsSync, statSync, readdirSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { resolve, dirname, basename, join, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, c, findSystem } from './util.mjs';
import { launch } from './browser.mjs';
import { serve } from './serve.mjs';
import { installPageLib } from './pagelib.mjs';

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

function targetsFrom(input, pagesOpt) {
  if (/^file:\/\//i.test(input)) input = fileURLToPath(input);
  const pagesList = pagesOpt && pagesOpt !== true ? String(pagesOpt).split(',').map((s) => s.trim()).filter(Boolean) : null;
  if (isUrl(input)) {
    const list = pagesList ? pagesList.map((p) => new URL(p, input).href) : [input];
    return {
      serveRoot: null,
      project: process.cwd(),
      pages: list.map((u) => {
        const url = new URL(u);
        // named by path, like local files: / -> index, /menu -> menu (existing-site.md § 6 pairs them by name)
        return { label: u, name: pageName(url.pathname === '/' ? 'index' : url.pathname + url.search), url: u };
      }),
    };
  }
  const abs = resolve(input);
  if (!existsSync(abs)) throw new Error(`there is no file or folder at ${input}`);
  const st = statSync(abs);
  const root = st.isDirectory() ? abs : dirname(abs);
  let files;
  if (!st.isDirectory()) files = [basename(abs)];
  else if (pagesList) files = pagesList;
  else files = readdirSync(abs).filter((f) => /\.html?$/i.test(f) && statSync(join(abs, f)).isFile()).sort();
  if (!files.length) throw new Error(`there are no .html files at the top of ${input}; name the pages with --pages a.html,b.html`);
  for (const f of files) if (!existsSync(join(root, f))) throw new Error(`there is no ${f} in ${root}`);
  return {
    serveRoot: root,
    project: findSystem(root)?.root ?? root,
    pages: files.map((f) => ({ label: f.split(/[\\/]/).join('/'), name: pageName(f), file: f })),
  };
}

// --dark: every run asks for the dark colour scheme (prefers-color-scheme: dark).
let SCHEME = null;
const P = (opts) => (SCHEME ? { ...opts, colorScheme: SCHEME } : opts);

// Screen-sized pieces of a long page (name-1.png, name-2.png…), so each can be read at full size.
async function pieces(page, shot, prefix, height, notes, max = 16) {
  const total = await page.evaluate('Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0)');
  const all = Math.ceil(total / height);
  const n = Math.min(max, all);
  if (n < 2) return;
  if (all > max) notes.push(`${prefix}: ${max} of ${all} screen-sized pieces saved; the rest of the page is only in ${prefix}-full.png`);
  // Scroll-driven sections (GSAP ScrollTrigger scrub and snap) need time to settle after each jump.
  const settle = (await page.evaluate('typeof window.ScrollTrigger !== "undefined"').catch(() => false)) ? 1100 : 250;
  for (let i = 0; i < n; i++) {
    await page.scrollTo(i * height);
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

// ---------------------------------------------------------------- one page

async function shootPage(browser, target, outDir, { share = false } = {}) {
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
    await page.screenshot(join(outDir, 'desktop-1-squint.png'));
    squints.push(join(outDir, 'desktop-1-squint.png'));
    if (share) shareInfo = await sharePicture(page, join(outDir, 'share.png'), target.url, !!target.file);
    await scrollThrough(page);
    await installPageLib(page);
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
    };
    base = {
      url: await page.evaluate('location.href').catch(() => page.url), // after any redirect
      errors: page.consoleErrors.slice(),
      failed: page.failedRequests.slice(),
      requests: page.requests.slice(),
      transfer: firstLoad.reduce((n, r) => n + (r.bytes || 0), 0),
      timedOut: page.loadTimedOut,
    };
    await shot(page, 'desktop-full.png', true);
    await pieces(page, shot, 'desktop', DESKTOP.height, notes);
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
    phone = {
      overflow: await phonePage.evaluate('__designkaro.overflowX()'),
      overflowAgain: await confirmOverflow(phonePage),
      taps: await phonePage.evaluate('__designkaro.tapTargets()'),
      textOverflow: await phonePage.evaluate('__designkaro.textOverflow()'),
    };
    await shot(phonePage, 'phone-full.png', true);
    await pieces(phonePage, shot, 'phone', PHONE.height, notes);
  } catch (e) { notes.push(`phone run: ${e.message}`); } finally { await phonePage.close(); }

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
    await shot(jsPage, 'no-js-full.png', true);
  } catch (e) { notes.push(`JavaScript-off run: ${e.message}`); } finally { await jsPage.close(); }

  // The squint views, made from the settled first screens once the page's own runs are done.
  for (const file of squints) {
    try { shots.push(await squint(browser, file)); } catch (e) { rmSync(file, { force: true }); notes.push(`squint view: ${e.message}`); }
  }
  if (shareInfo) shots.push({ path: shareInfo.path, width: shareInfo.width, height: shareInfo.height });

  // ---------------------------------------------------------------- the checks

  // R1 sideways scroll (measured twice, so something moving past the edge for a moment does not count)
  for (const [w, first, o] of [[390, phone?.overflow, phone?.overflowAgain], [1440, desk.overflow, desk.overflowAgain]]) {
    if (!first) continue;
    if (!o) { notes.push(`the page was briefly wider than the screen at ${w}px (${first.docW}px) while something moved, then settled`); continue; }
    const who = o.worst ? `; ${o.worst.where}${o.worst.text ? ` "${o.worst.text}"` : ''} sticks out ${o.worst.out}px` : '';
    add('FAIL', 'R1', `scrolls sideways at ${w}px: the page is ${o.docW}px wide${who}`);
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

  // R4 JavaScript off
  if (noJs) {
    const on = desk.text.chars; const off = noJs.chars;
    const empty = Object.entries(noJs.sections)
      .filter(([k, s]) => s.chars === 0 && !s.media && (desk.text.sections[k]?.chars || 0) >= 20)
      .map(([k]) => desk.text.sections[k]);
    if (on > 0 && off < on * 0.85) {
      add('FAIL', 'R4', `with JavaScript off the page shows ${Math.round((off / on) * 100)}% of its text (${off} of ${on} characters)`,
        empty.slice(0, 5).map((s) => `empty: ${s.where} "${s.text}"`));
    } else if (empty.length) {
      add('FAIL', 'R4', `with JavaScript off ${empty.length} section${empty.length > 1 ? 's are' : ' is'} empty`, empty.slice(0, 5).map((s) => `${s.where} "${s.text}"`));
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
      if (seen) seen.widths.push(`${w}px`); else overMap.set(key, { ...o, widths: [`${w}px`] });
    }
  }
  const over = [...overMap.values()];
  if (over.length) {
    add('WARN', 'R8', `${over.length} text box${over.length > 1 ? 'es' : ''} with text cut off or spilling out`,
      over.slice(0, 5).map((o) => `${o.where} "${o.text}" ${o.cut ? 'cut off' : 'spills'} by ${o.extra}px at ${o.widths.join(' and ')}`));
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

  // R14 sections that are mostly empty
  for (const e of desk.empty || []) {
    add(e.share > 50 ? 'FAIL' : 'WARN', 'R14', `${e.where}${e.text ? ` "${e.text}"` : ''} is ${e.share}% empty at 1440px: one blank ${e.w} × ${e.h}px area ${e.place} of its ${e.secW} × ${e.secH}px box`);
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

export async function run(argv) {
  const args = parseArgs(argv, ['json', 'dark', 'share']);
  SCHEME = args.dark ? 'dark' : null;
  const input = args._[0];
  if (!input) {
    console.error('usage: dk shots <file|folder|url> [--out <dir>] [--pages a.html,b.html] [--dark] [--share] [--json]');
    return 2;
  }
  let plan;
  try { plan = targetsFrom(input, args.pages); } catch (e) { console.error(c.red('dk shots: ') + e.message); return 2; }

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
    try { browser = await launch(); } catch (e) { console.error(c.red('dk shots: ') + e.message); return 1; }
    if (plan.serveRoot) server = await serve(plan.serveRoot);
    for (const t of plan.pages) {
      if (t.file) t.url = new URL(t.file.split(/[\\/]/).map(encodeURIComponent).join('/'), server.url).href;
      if (progress) process.stderr.write(c.dim(`  ${t.label}: desktop, 1280 × 800, phone, reduced motion, JavaScript off…\n`));
      try {
        const r = await shootPage(browser, t, join(outRoot, SCHEME ? `${t.name}-dark` : t.name), { share: !!args.share });
        results.push({ target: t, ...r });
      } catch (e) {
        results.push({ target: t, findings: [], shots: [], notes: [`could not finish this page: ${e.message}`], error: true });
      }
    }
  } catch (e) {
    console.error(c.red('dk shots: ') + e.message);
    return 1;
  } finally {
    if (browser) await browser.close();
    if (server) await server.close();
  }

  const all = results.flatMap((r) => r.findings);
  const total = { fail: all.filter((f) => f.level === 'FAIL').length, warn: all.filter((f) => f.level === 'WARN').length };
  const browserName = browserLabel(browser);
  if (args.json) {
    console.log(JSON.stringify({
      browser: browserName,
      pages: results.map((r) => ({
        page: r.target.label, url: r.target.url, transfer: r.transfer ?? null, notes: r.notes, share: r.share || null,
        shots: r.shots.map((s) => ({ ...s, path: s.path })), findings: r.findings,
      })),
      ...total,
    }, null, 2));
  } else print(results, total, browserName);
  return total.fail || results.some((r) => r.error) ? 1 : 0;
}

export { scrollThrough, targetsFrom };
