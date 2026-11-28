// T · Colour and surfaces
import { findColours, rgbToHsl, isSaturated, parseShadows, luminance, colourKey, splitTop, toPx } from '../values.mjs';
import { resolveVars, tw, classesOf, isDarkRule, sameSelectorDecls, allDecls } from '../context.mjs';
import { closest, textOf, childEls } from '../html.mjs';

export const group = 'T';

const NOT_COLOUR_PROPS = /^(font|font-family|content|grid-template-areas|grid-area|animation(-name)?|transition(-property)?|will-change|counter-(reset|increment|set)|list-style(-type)?|quotes|src|unicode-range|font-feature-settings|font-variation-settings|view-transition-name|container(-name)?|anchor-name|position-anchor)$/;

export const where = (rule) => {
  if (rule.inline) return 'a style attribute';
  if (rule.keyframes) return `@keyframes ${rule.keyframes}`;
  const s = rule.selector;
  return s.length > 48 ? s.slice(0, 45) + '…' : s;
};
const quote = (xs, n = 3) => [...new Set(xs)].slice(0, n).join(', ') + (new Set(xs).size > n ? ', …' : '');

// Tailwind palette names -> rough hue, for gradient and accent checks
const TW_HUE = { red: 0, orange: 25, amber: 38, yellow: 48, lime: 84, green: 142, emerald: 160, teal: 173, cyan: 189,
  sky: 199, blue: 217, indigo: 239, violet: 258, purple: 271, fuchsia: 292, pink: 330, rose: 350 };
const TW_COLOUR = new RegExp(`^(?:text|bg|border|from|via|to|ring|fill|stroke|decoration|outline|shadow|accent|caret|divide|placeholder)-(${Object.keys(TW_HUE).join('|')})-(\\d{2,3})(?:\\/\\d+)?$`);

// ---- gradients ----

function gradientsIn(value) {
  const out = [];
  const re = /(?:repeating-)?(?:linear|radial|conic)-gradient\(/gi;
  let m;
  while ((m = re.exec(value))) {
    const open = m.index + m[0].length - 1;
    let depth = 0, close = value.length;
    for (let i = open; i < value.length; i++) {
      if (value[i] === '(') depth++;
      else if (value[i] === ')' && --depth === 0) { close = i; break; }
    }
    const inner = value.slice(open + 1, close);
    const stops = [];
    for (const arg of splitTop(inner)) for (const c of findColours(arg, 'background-image')) if (c.colour) stops.push(c);
    out.push({ stops, text: value.slice(m.index, close + 1) });
    re.lastIndex = close;
  }
  return out;
}

// Hue families of the AI gradient: purple/violet/indigo meeting blue/cyan or pink.
const isPurple = (h) => h >= 250 && h <= 330;
const isBlue = (h) => h >= 180 && h < 250;
const isPink = (h) => h >= 320 && h <= 350;
export function aiPairHues(hues) {
  for (let i = 0; i < hues.length; i++) {
    for (let j = 0; j < hues.length; j++) {
      if (i === j) continue;
      const a = hues[i], b = hues[j];
      if (isPurple(a) && (isBlue(b) || isPink(b)) && Math.abs(a - b) >= 15) return [i, j];
    }
  }
  return null;
}
function aiPairStops(stops) {
  const usable = stops.filter((s) => s.colour.a >= 0.2 && (() => { const { s: sat, l } = rgbToHsl(s.colour); return sat >= 0.25 && l >= 0.2 && l <= 0.85; })());
  const pair = aiPairHues(usable.map((s) => rgbToHsl(s.colour).h));
  if (!pair) return null;
  const [i, j] = pair.sort((x, y) => x - y);
  return [usable[i], usable[j]];
}

function twGradient(classes) {
  const hues = [];
  const names = [];
  let isGrad = false;
  for (const c of classes) {
    const { base } = tw(c);
    if (/^bg-(gradient-to-|linear-|radial|conic)/.test(base)) isGrad = true;
    const m = /^(from|via|to)-([a-z]+)-(\d{2,3})/.exec(base);
    if (m && TW_HUE[m[2]] !== undefined) { hues.push(TW_HUE[m[2]]); names.push(`${m[1]}-${m[2]}-${m[3]}`); }
  }
  if (!isGrad && names.length < 2) return null;
  const pair = aiPairHues(hues);
  return pair ? names : null;
}

// ---- page background ----

const PAGE_SEL = /^(html|body|:root)$/i;
function pageColours(site) {
  let bg = null, fg = null, bgLine = null;
  for (const rule of site.rules) {
    if (!rule.selectors?.some((s) => PAGE_SEL.test(s.trim())) || isDarkRule(rule)) continue;
    for (const d of rule.decls) {
      if (d.prop === 'background' || d.prop === 'background-color') {
        const c = findColours(resolveVars(site, d.value), 'background')[0];
        if (c?.colour) { bg = c.colour; bgLine = { file: rule.file, line: d.line, rule }; }
      } else if (d.prop === 'color') {
        const c = findColours(resolveVars(site, d.value), 'color')[0];
        if (c?.colour) fg = c.colour;
      } else if (d.prop === 'color-scheme' && /^dark$/i.test(d.value.trim()) && !bg) bg = { r: 0, g: 0, b: 0, a: 1, scheme: true };
    }
  }
  // Tailwind on <body>
  for (const f of site.docs) {
    const body = f.doc.elements.find((e) => e.tag === 'body' || e.tag === 'html');
    if (!body) continue;
    for (const c of classesOf(body)) {
      const { base, variants } = tw(c);
      if (variants.length) continue;
      if (/^bg-(black|(gray|slate|zinc|neutral|stone)-(9\d\d))$/.test(base)) { bg = base === 'bg-black' ? { r: 0, g: 0, b: 0, a: 1 } : { r: 15, g: 15, b: 20, a: 1 }; bgLine ||= { file: f, line: body.line }; }
      if (/^text-white$/.test(base)) fg = { r: 255, g: 255, b: 255, a: 1 };
    }
  }
  return { bg, fg, bgLine };
}

export function isDarkPage(site) {
  const { bg } = pageColours(site);
  return !!bg && luminance(bg) < 0.04;
}

const HEADERISH = /(^|[\s>+~.#[-])(header|nav|navbar|topbar|top-bar|appbar|app-bar|site-header|masthead|menu|toolbar|banner|navigation|dialog|modal|overlay|backdrop|drawer|sheet|popover|dropdown|tooltip|toast|cookie|lightbox)\b|::backdrop/i;

export function check(site, add) {
  const dark = isDarkPage(site);
  checkMore(site, add);

  // T1 · literal colours outside the tokens
  for (const rule of site.rules) {
    if (rule.token || rule.context.some((c) => /^@media\s+print|forced-colors/i.test(c))) continue;
    for (const d of rule.decls) {
      if (d.prop.startsWith('--') || d.prop.startsWith('$') || NOT_COLOUR_PROPS.test(d.prop)) continue;
      const cols = findColours(d.value, d.prop).filter((c) => !c.derived);
      if (!cols.length) continue;
      add({ id: 'T1', level: 'FAIL', file: rule.file, line: d.line, anchors: [rule.line],
        message: `literal colour ${quote(cols.map((c) => c.text))} in ${where(rule)}`,
        fix: 'use a colour token (var(--…)) from the look; set each colour once, in :root' });
    }
  }
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      for (const at of ['fill', 'stroke']) {
        const v = el.attrs[at];
        if (v === undefined || el.dyn.has(at)) continue;
        const cols = findColours(v, 'fill').filter((c) => !c.derived);
        if (cols.length) add({ id: 'T1', level: 'WARN', file: f, line: el.line, message: `SVG ${at}="${v}" is a literal colour`, fix: `use ${at}="currentColor" and colour the icon from a token` });
      }
      const arb = classesOf(el).filter((c) => /-\[(#[0-9a-f]{3,8}|rgba?\(|hsla?\(|oklch\()/i.test(tw(c).base));
      if (arb.length) add({ id: 'T1', level: 'FAIL', file: f, line: el.line, message: `literal colour class ${quote(arb, 2)}`, fix: 'add the colour to the theme tokens and use its name' });
    }
  }

  // T2 · the purple-to-blue gradient
  for (const { decl, rule, file } of allDecls(site)) {
    if (!/gradient\(/i.test(decl.value)) continue;
    for (const g of gradientsIn(resolveVars(site, decl.value))) {
      const pair = aiPairStops(g.stops);
      if (pair) add({ id: 'T2', level: 'FAIL', file, line: decl.line, anchors: [rule.line],
        message: `purple/indigo-to-blue gradient (${pair[0].text} → ${pair[1].text})`,
        fix: 'use one colour from the look; a gradient this shape is the loudest AI tell' });
    }
  }
  for (const rule of site.rules) {
    if (!rule.applies) continue;
    const names = twGradient(rule.applies);
    if (names) add({ id: 'T2', level: 'FAIL', file: rule.file, line: rule.line, message: `purple/indigo-to-blue gradient (@apply ${names.join(' ')})`, fix: 'use one colour from the look; a gradient this shape is the loudest AI tell' });
  }
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      const names = twGradient(classesOf(el));
      if (names) add({ id: 'T2', level: 'FAIL', file: f, line: el.line, message: `purple/indigo-to-blue gradient (${names.join(' ')})`, fix: 'use one colour from the look; a gradient this shape is the loudest AI tell' });
    }
  }

  // T3 · gradient text
  for (const rule of site.rules) {
    const clip = rule.decls.find((d) => /^(-webkit-)?background-clip$/.test(d.prop) && /\btext\b/.test(d.value));
    if (!clip) continue;
    const all = sameSelectorDecls(site, rule);
    const grad = all.some((d) => /^background(-image)?$/.test(d.prop) && /gradient\(/i.test(resolveVars(site, d.value)));
    if (grad) add({ id: 'T3', level: 'FAIL', file: rule.file, line: clip.line, anchors: [rule.line], message: `gradient text in ${where(rule)}`, fix: 'set the words in one ink colour; let size and weight carry the emphasis' });
  }
  const twGradText = (classes) => {
    const b = classes.map((c) => tw(c).base);
    return b.includes('bg-clip-text') && b.some((x) => /^(bg-(gradient-to-|linear-|radial|conic)|from-)/.test(x));
  };
  for (const rule of site.rules) if (rule.applies && twGradText(rule.applies)) add({ id: 'T3', level: 'FAIL', file: rule.file, line: rule.line, message: `gradient text (@apply bg-clip-text) in ${where(rule)}`, fix: 'set the words in one ink colour; let size and weight carry the emphasis' });
  for (const f of site.docs) for (const el of f.doc.elements) if (twGradText(classesOf(el))) add({ id: 'T3', level: 'FAIL', file: f, line: el.line, message: 'gradient text (bg-clip-text with a gradient)', fix: 'set the words in one ink colour; let size and weight carry the emphasis' });

  // T4 · coloured glow
  const glowLevel = dark ? 'FAIL' : 'WARN';
  for (const rule of site.rules) {
    if (rule.selectors?.some((s) => /:focus/.test(s))) continue;
    for (const d of rule.decls) {
      let layers = [];
      if (d.prop === 'box-shadow' || d.prop === 'text-shadow' || (d.prop.startsWith('--') && /shadow|glow/i.test(d.prop))) layers = parseShadows(resolveVars(site, d.value));
      else if (d.prop === 'filter' || d.prop === '-webkit-filter') {
        const re = /drop-shadow\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g;
        let m;
        const v = resolveVars(site, d.value);
        while ((m = re.exec(v))) layers.push(...parseShadows(m[1]));
      } else continue;
      const glow = layers.find((l) => l.blurPx >= 16 && l.colour && isSaturated(l.colour, 0.4) && l.colour.a >= 0.2);
      if (glow) add({ id: 'T4', level: glowLevel, file: rule.file, line: d.line, anchors: [rule.line],
        message: `coloured glow (${glow.text.trim()}) in ${where(rule)}`,
        fix: 'drop the glow; give depth with scale, spacing or one soft neutral shadow' });
    }
  }
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      const glow = classesOf(el).find((c) => /^shadow-(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}(\/\d+)?$/.test(tw(c).base));
      if (glow) add({ id: 'T4', level: glowLevel, file: f, line: el.line, message: `coloured shadow class ${glow}`, fix: 'drop the glow; give depth with scale, spacing or one soft neutral shadow' });
    }
  }

  // T5 · glass cards
  for (const rule of site.rules) {
    const d = rule.decls.find((x) => /^(-webkit-)?backdrop-filter$/.test(x.prop) && /blur\(\s*(?!0(px)?\s*\))/.test(x.value));
    if (!d || HEADERISH.test(rule.selector) || rule.inline && closest(rule.el, (e) => /^(header|nav|dialog)$/.test(e.tag))) continue;
    add({ id: 'T5', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `frosted glass (backdrop-filter: ${d.value}) on ${where(rule)}`,
      fix: 'use a solid surface from the tokens; keep blur for a sticky header at most' });
  }
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      const cls = classesOf(el).map((c) => tw(c).base);
      const blur = cls.find((c) => /^backdrop-blur(-(?!none)[\w[\]./-]+)?$/.test(c));
      if (!blur) continue;
      if (closest(el, (e) => /^(header|nav|dialog)$/.test(e.tag) || /^(banner|navigation|dialog)$/.test(e.attrs.role || ''))) continue;
      if ((cls.includes('fixed') || cls.includes('sticky')) && cls.some((c) => /^(top-0|inset-x-0|inset-0)$/.test(c))) continue;
      if (cls.some((c) => !/^backdrop-/.test(c) && /modal|overlay|backdrop|drawer|popover|dropdown|menu|tooltip|toast/.test(c))) continue;
      add({ id: 'T5', level: 'WARN', file: f, line: el.line, message: `frosted glass (${blur}) on <${el.tag}>`, fix: 'use a solid surface from the tokens; keep blur for a sticky header at most' });
    }
  }

  // T6 · decorative blobs
  const orbs = [];
  for (const rule of site.rules) {
    for (const d of rule.decls) {
      if (d.prop !== 'filter' && d.prop !== '-webkit-filter') continue;
      const m = /(?<![\w-])blur\(\s*([\d.]+(?:px|rem|em))\s*\)/.exec(resolveVars(site, d.value));
      const px = m ? toPx(m[1]) : null;
      if (px != null && px >= 40) add({ id: 'T6', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `blurred blob (filter: ${d.value}) on ${where(rule)}`, fix: 'remove the blurred colour shapes; let the type and real images do the work' });
    }
    const decls = rule.decls;
    if (decls.some((d) => /^background(-image)?$/.test(d.prop) && /radial-gradient\(/i.test(d.value))) {
      const all = sameSelectorDecls(site, rule);
      if (all.some((d) => d.prop === 'position' && /^(absolute|fixed)$/.test(d.value))) orbs.push(rule);
    }
  }
  if (orbs.length >= 2) for (const rule of orbs) add({ id: 'T6', level: 'WARN', file: rule.file, line: rule.line, message: `radial-gradient orb on ${where(rule)} (${orbs.length} on the site)`, fix: 'remove the glowing orbs; use one flat surface colour' });
  const BLOB = /^(blob|blobs|orb|orbs|aurora|glow|spotlight)$/;
  const seenBlob = new Set();
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      const cls = classesOf(el);
      const hit = cls.find((c) => tw(c).base.split(/[-_]+/).some((seg) => BLOB.test(seg)));
      if (hit && !textOf(el) && !childEls(el).some((c) => /^(img|picture|video|canvas|iframe)$/.test(c.tag))) {
        const key = `${f.rel}|${hit}`;
        if (!seenBlob.has(key)) { seenBlob.add(key); add({ id: 'T6', level: 'WARN', file: f, line: el.line, message: `decorative "${hit}" element`, fix: 'remove the blurred colour shapes; let the type and real images do the work' }); }
      }
      const tblur = cls.find((c) => /^blur-(2xl|3xl|\[(?:[4-9]\d|\d{3,})px\])$/.test(tw(c).base));
      if (tblur) add({ id: 'T6', level: 'WARN', file: f, line: el.line, message: `blurred blob (${tblur})`, fix: 'remove the blurred colour shapes; let the type and real images do the work' });
    }
  }

  // T7 · palette size
  const themes = { light: new Map(), dark: new Map() };
  const firstTokenLine = {};
  for (const rule of site.rules) {
    if (!rule.token) continue;
    const theme = isDarkRule(rule) ? 'dark' : 'light';
    for (const d of rule.decls) {
      if (!d.prop.startsWith('--') || /success|error|danger|warn|info|positive|negative|critical|caution|notice|alert|status/i.test(d.prop)) continue;
      for (const c of findColours(d.value, d.prop)) {
        if (!c.colour) continue;
        const k = colourKey(c.colour);
        if (!themes[theme].has(k)) themes[theme].set(k, { text: c.text, file: rule.file, line: d.line });
        firstTokenLine[theme] ||= { file: rule.file, line: rule.line };
      }
    }
  }
  // A designed palette has many roles (paper and its steps, inks, lines, accent, band, the text on
  // them) but few hues: tints of one neutral plus one or two signals. So count hue families among the
  // colourful tokens (neutrals and their steps are free), and only the total when it is very large.
  for (const theme of ['light', 'dark']) {
    const cols = [...themes[theme].values()];
    const which = themes.dark.size ? `the ${theme}-mode tokens` : 'the tokens';
    const families = [];
    for (const col of cols) {
      const parsed = findColours(col.text)[0]?.colour;
      if (!parsed || !isSaturated(parsed, 0.3)) continue;
      const { h } = rgbToHsl(parsed);
      if (!families.some((f) => Math.min(Math.abs(f.h - h), 360 - Math.abs(f.h - h)) < 30)) families.push({ h, ...col });
    }
    if (families.length > 3) {
      const at = families[3];
      add({ id: 'T7', level: 'WARN', file: at.file, line: at.line, message: `${families.length} colour families in ${which} (${quote(families.map((c) => c.text), 4)})`, fix: 'keep the palette small: tinted neutrals plus one or two signal colours' });
    } else if (cols.length > 16) {
      const at = cols[16];
      add({ id: 'T7', level: 'WARN', file: at.file, line: at.line, message: `${cols.length} colours in ${which} (${quote(cols.map((c) => c.text), 4)})`, fix: 'keep the palette small: paper and its steps, inks, lines, and one or two signals' });
    }
  }
  const hues = [];
  for (const rule of site.rules) {
    if (rule.token) continue;
    for (const d of rule.decls) {
      if (d.prop.startsWith('--') || NOT_COLOUR_PROPS.test(d.prop)) continue;
      for (const c of findColours(d.value, d.prop)) {
        if (!c.colour || !isSaturated(c.colour, 0.45)) continue;
        const h = rgbToHsl(c.colour).h;
        if (hues.some((x) => Math.min(Math.abs(x.h - h), 360 - Math.abs(x.h - h)) < 30)) continue;
        hues.push({ h, text: c.text, file: rule.file, line: d.line });
      }
    }
  }
  if (hues.length > 2) add({ id: 'T7', level: 'WARN', file: hues[2].file, line: hues[2].line, message: `${hues.length} accent colours in the rules (${quote(hues.map((x) => x.text), 4)})`, fix: 'use one accent (two at most) and take it from the tokens' });
  const families = [];
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      for (const c of classesOf(el)) {
        const m = TW_COLOUR.exec(tw(c).base);
        if (m && !families.some((x) => x.name === m[1])) families.push({ name: m[1], file: f, line: el.line });
      }
    }
  }
  if (families.length > 2) add({ id: 'T7', level: 'WARN', file: families[2].file, line: families[2].line, message: `${families.length} accent colour families in classes (${quote(families.map((x) => x.name), 5)})`, fix: 'use one accent (two at most), named in the theme tokens' });

  // T8 · pure black and pure white
  const pure = (c, v) => c && c.r === v && c.g === v && c.b === v && c.a === 1;
  const { bg, fg, bgLine } = pageColours(site);
  if (pure(bg, 0) && pure(fg, 255) && bgLine && !bg.scheme) add({ id: 'T8', level: 'WARN', file: bgLine.file, line: bgLine.line, message: 'pure white text on a pure black page', fix: 'pure black and white can be deliberate; if it is not, a near-black and an off-white are easier on the eyes' });
  else {
    for (const rule of site.rules) {
      if (!rule.token) continue;
      let blackBg = null, whiteFg = null;
      for (const d of rule.decls) {
        if (!d.prop.startsWith('--')) continue;
        const c = findColours(d.value, d.prop)[0]?.colour;
        if (pure(c, 0) && /bg|background|paper|surface|canvas|base|page/i.test(d.prop)) blackBg = d;
        if (pure(c, 255) && /text|ink|fg|foreground|body|content|copy/i.test(d.prop)) whiteFg = d;
      }
      if (blackBg && whiteFg) { add({ id: 'T8', level: 'WARN', file: rule.file, line: blackBg.line, message: `pure white on pure black in the tokens (${blackBg.prop}, ${whiteFg.prop})`, fix: 'pure black and white can be deliberate; if it is not, a near-black and an off-white are easier on the eyes' }); break; }
    }
  }
}

// ---------- T9 to T14 (from the 2026 tell lists) ----------

// Tailwind's default palette used as the brand colour
const STOCK = new Map([['#10b981', 'emerald-500'], ['#059669', 'emerald-600'], ['#3b82f6', 'blue-500'], ['#2563eb', 'blue-600'],
  ['#6366f1', 'indigo-500'], ['#4f46e5', 'indigo-600'], ['#8b5cf6', 'violet-500'], ['#7c3aed', 'violet-600'], ['#a855f7', 'purple-500'], ['#9333ea', 'purple-600']]);
const STOCK_CLASS = /^(bg|text|border|from|to|via|ring|fill|stroke|decoration|outline|accent)-(emerald|blue|indigo|violet|purple)-(500|600)(\/\d+)?$/;
const BTN = /(^|[\s>.#_-])(button|btn|cta)(?![\w-]*(group|row|list|bar|wrap))|^button|\[type=["']?(submit|button)/i;

function contrast(a, b) {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
const opaque = (col) => col && col.a >= 0.95;

function checkMore(site, add) {
  const texture = site.system && /texture\s*:\s*(?!none|no\b)\S|grain|paper texture|noise/i.test(site.system.text || '');
  const brutal = site.system && /brutal|poster|neo-?brut|zine|riso|retro|comic/i.test(`${site.system.look || ''} ${site.system.text || ''}`);

  // T9 · the stock swatch
  const stockSeen = new Set();
  for (const rule of site.rules) {
    if (!rule.token) continue;
    for (const d of rule.decls) {
      if (!d.prop.startsWith('--') || /success|error|danger|warn|info|positive|negative|status/i.test(d.prop)) continue;
      for (const c of findColours(d.value, d.prop)) {
        const name = c.colour && STOCK.get(`#${[c.colour.r, c.colour.g, c.colour.b].map((v) => v.toString(16).padStart(2, '0')).join('')}`);
        if (name && !stockSeen.has(name)) { stockSeen.add(name); add({ id: 'T9', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `${d.prop} is Tailwind's stock ${name} (${c.text})`, fix: 'mix a colour for this brand (in OKLCH), not a framework default' }); }
      }
    }
  }
  for (const f of site.docs) {
    for (const el of f.doc.elements) {
      for (const c of classesOf(el)) {
        const m = STOCK_CLASS.exec(tw(c).base);
        if (!m || stockSeen.has(`${m[2]}-${m[3]}`)) continue;
        stockSeen.add(`${m[2]}-${m[3]}`);
        add({ id: 'T9', level: 'WARN', file: f, line: el.line, message: `Tailwind's stock ${m[2]}-${m[3]} as a brand colour (${c})`, fix: 'add the brand colour to the theme and use its name' });
      }
    }
  }

  for (const rule of site.rules) {
    if (rule.token || rule.keyframes || !rule.selectors) continue;
    const decls = sameSelectorDecls(site, rule);
    const own = rule.decls;

    // T10 · button text against its fill
    if (rule.selectors.some((s) => BTN.test(s)) && !rule.selectors.some((s) => /:(disabled|hover|focus|active)|\[disabled\]|\[aria-disabled/.test(s))) {
      const colD = own.find((d) => d.prop === 'color');
      const bgD = own.find((d) => d.prop === 'background-color' || (d.prop === 'background' && !/gradient|url\(/i.test(d.value)));
      if (colD && bgD) {
        const fg = findColours(resolveVars(site, colD.value), 'color')[0]?.colour;
        const bg = findColours(resolveVars(site, bgD.value), 'background')[0]?.colour;
        if (opaque(fg) && opaque(bg)) {
          const r = contrast(fg, bg);
          if (r < 3) add({ id: 'T10', level: 'FAIL', file: rule.file, line: colD.line, anchors: [rule.line], message: `button text at ${r.toFixed(1)}:1 on its fill in ${where(rule)}`, fix: 'pair the fill with its ink token so the label reads at 4.5:1 (3:1 at the very least)' });
        }
      }
    }

    // T11 · the ghost card: a hairline border under a wide soft shadow, or border + shadow + tinted fill
    const border = decls.find((d) => /^border(-width)?$/.test(d.prop) && /\b(0?\.\d+|1|1\.5|2)px\b/.test(d.value) && !/\b(none|transparent)\b/.test(d.value));
    const shD = own.find((d) => d.prop === 'box-shadow' && !/^none$/i.test(d.value.trim()));
    if (border && shD && !rule.selectors.some((s) => /:focus/.test(s))) {
      const layers = parseShadows(resolveVars(site, shD.value)).filter((l) => !l.inset && l.blurPx > 0);
      const wide = layers.find((l) => l.blurPx >= 24);
      const fill = decls.find((d) => /^background(-color)?$/.test(d.prop));
      const tint = fill && findColours(resolveVars(site, fill.value), 'background').some((c) => c.colour && c.colour.a < 0.95 && c.colour.a > 0);
      if (wide || (layers.length && tint)) add({ id: 'T11', level: 'WARN', file: rule.file, line: shD.line, anchors: [rule.line], message: `ghost card: ${wide ? `a hairline border under a ${wide.blurPx}px soft shadow` : 'border, shadow and a see-through fill together'} on ${where(rule)}`, fix: 'one edge per surface: a hairline, or a soft shadow, or a tinted fill' });
    }

    // T12 · the hard offset shadow (4px 4px 0) on a look that is not brutal or poster
    if (!brutal) {
      for (const d of own) {
        if (d.prop !== 'box-shadow' && d.prop !== 'text-shadow') continue;
        const hard = splitTop(resolveVars(site, d.value)).find((layer) => {
          if (/\binset\b/.test(layer)) return false;
          const nums = layer.replace(/(rgba?|hsla?|oklch|color-mix|var)\([^)]*\)/g, ' ').match(/-?[\d.]+(px|rem|em)?/g) || [];
          const [x, y, blur = '0'] = nums.map((n) => toPx(n) ?? parseFloat(n));
          return Math.abs(x) >= 3 && Math.abs(y) >= 3 && +blur === 0;
        });
        if (hard) add({ id: 'T12', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `hard offset shadow (${hard.trim()}) on ${where(rule)}`, fix: 'keep the hard offset for a brutal or poster look (say so in system.md); otherwise a soft shadow, or none' });
      }
    }

    // T13 · gradient or rotating conic borders
    for (const d of own) {
      const v = d.value;
      const gradBorder = (/^border-image(-source)?$/.test(d.prop) && /gradient\(/i.test(v))
        || (/^background(-image)?$/.test(d.prop) && /gradient\(/i.test(v) && /\bborder-box\b/.test(v) && /\bpadding-box\b/.test(v))
        || /conic-gradient\(\s*from\s+var\(/i.test(v);
      if (gradBorder) add({ id: 'T13', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `gradient border (${d.prop}) on ${where(rule)}`, fix: 'use a plain hairline in a token colour; let the content carry the eye' });
    }

    // T14 · stripes, grids and grain as decoration
    if (!texture) {
      for (const d of own) {
        if (!/^(background(-image)?|mask(-image)?)$/.test(d.prop)) continue;
        const v = d.value;
        const grid = /repeating-(linear|radial)-gradient\(/i.test(v) || (/linear-gradient\([^)]*\b1px\b[^)]*\)\s*,\s*linear-gradient\([^)]*\b1px\b/i.test(v.replace(/\s+/g, ' ')));
        const grain = /feTurbulence/i.test(v);
        const thin = rule.decls.some((x) => /^(height|block-size)$/.test(x.prop) && (toPx(resolveVars(site, x.value)) ?? 99) <= 32); // a tick strip or rule, not a field
        if ((grid || grain) && !thin && !rule.selectors.some((s) => /progress|meter|skeleton|chart|graph|ruler|map|scale|tick/i.test(s))) add({ id: 'T14', level: 'WARN', file: rule.file, line: d.line, anchors: [rule.line], message: `${grain ? 'noise grain' : 'stripes or a grid'} as decoration on ${where(rule)}`, fix: 'use a flat surface; declare a texture in .designkaro/system.md if the look is built on one' });
      }
    }
  }
  if (!texture) {
    for (const f of site.docs) {
      const el = f.doc.elements.find((e) => e.tag === 'feturbulence');
      if (el) add({ id: 'T14', level: 'WARN', file: f, line: el.line, message: 'SVG noise grain (feTurbulence) as decoration', fix: 'use a flat surface; declare a texture in .designkaro/system.md if the look is built on one' });
    }
  }
}
