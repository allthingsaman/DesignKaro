// dk tokens <look | tokens.css> --format <format> [--out <file>] [--both] [--hex] [--prefix <p>] [--force]
// The same design in the notation a stack needs: CSS, Sass, Less, Tailwind 3 and 4, JSON, W3C design
// tokens (DTCG), Tokens Studio for Figma, Flutter, Jetpack Compose, SwiftUI and Android resources.
// The tokens are read once into a model (from a look, through tokensCss, or from a site's own
// tokens.css), and each format is one small writer over that model.
import { readFileSync, writeFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname, extname } from 'node:path';
import { parseArgs, c, fail } from './util.mjs';
import { loadLooks, findLook } from './looks.mjs';
import { tokensCss } from './init.mjs';
import { parseOklch, oklchToLinear } from './colour.mjs';

export const FORMATS = ['css', 'scss', 'less', 'tailwind3', 'tailwind4', 'json', 'dtcg', 'figma', 'flutter', 'compose', 'swiftui', 'android'];
const ALIASES = { sass: 'scss', tw3: 'tailwind3', 'tailwind-3': 'tailwind3', tw4: 'tailwind4', 'tailwind-4': 'tailwind4', tailwind: 'tailwind4', w3c: 'dtcg', 'design-tokens': 'dtcg', 'tokens-studio': 'figma', dart: 'flutter', kotlin: 'compose', swift: 'swiftui', xml: 'android' };
const DEFAULT_FILE = { css: 'tokens.css', scss: '_tokens.scss', less: 'tokens.less', tailwind3: 'designkaro.tailwind.cjs', tailwind4: 'designkaro.theme.css', json: 'tokens.json', dtcg: 'designkaro.tokens.json', figma: 'designkaro.tokens-studio.json', flutter: 'dk_tokens.dart', compose: 'DkTheme.kt', swiftui: 'DkTokens.swift' };

// ---------------------------------------------------------------- colours

const enc = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const NAMED = { white: [1, 1, 1, 1], black: [0, 0, 0, 1], transparent: [0, 0, 0, 0] };
const part = (x, scale) => (x.endsWith('%') ? parseFloat(x) / 100 : parseFloat(x) / scale);

function hslToRgb(h, s, l) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  return [0, 8, 4].map((n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)));
}

// A CSS colour -> { rgb: [r, g, b] (sRGB, 0..1), alpha, space: 'oklch' | 'srgb', oklch? } or null.
// Reads oklch(), #hex (3, 4, 6, 8 digits), rgb()/rgba(), hsl()/hsla() (both syntaxes), white, black,
// transparent, and bare HSL channels ("222.2 84% 4.9%", the shadcn/ui Tailwind 3 way).
export function parseColour(text) {
  const t = String(text).trim();
  if (NAMED[t.toLowerCase()]) { const [r, g, b, a] = NAMED[t.toLowerCase()]; return { rgb: [r, g, b], alpha: a, space: 'srgb' }; }
  let m = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(t);
  if (m) {
    const h = m[1].length <= 4 ? [...m[1]].map((x) => x + x).join('') : m[1];
    const v = [0, 2, 4, 6].map((i) => (i < h.length ? parseInt(h.slice(i, i + 2), 16) / 255 : 1));
    return { rgb: v.slice(0, 3), alpha: v[3], space: 'srgb' };
  }
  if (/^oklch\(/i.test(t)) {
    try { const o = parseOklch(t); return { rgb: oklchToLinear(o).map(enc), alpha: o.alpha, space: 'oklch', oklch: { l: o.l, c: o.c, h: o.h } }; } catch { return null; }
  }
  m = /^(rgba?|hsla?)\(\s*([^()]*)\)$/i.exec(t);
  if (m) {
    const bits = m[2].replace(/\s*\/\s*/, ' / ').split(/[\s,]+/).filter(Boolean);
    let alpha = 1, ch = bits;
    const slash = bits.indexOf('/');
    if (slash >= 0) { alpha = part(bits[slash + 1] || '1', 1); ch = bits.slice(0, slash); } else if (bits.length === 4) { alpha = part(bits[3], 1); ch = bits.slice(0, 3); }
    if (ch.length !== 3) return null;
    const rgb = m[1][0].toLowerCase() === 'r' ? ch.map((x) => part(x, 255)) : hslToRgb(parseFloat(ch[0]), parseFloat(ch[1]) / 100, parseFloat(ch[2]) / 100);
    if ([...rgb, alpha].some(Number.isNaN)) return null;
    return { rgb: rgb.map(clamp01), alpha: clamp01(alpha), space: 'srgb' };
  }
  m = /^(-?[\d.]+)(?:deg)?\s+([\d.]+)%\s+([\d.]+)%(?:\s*\/\s*([\d.]+%?))?$/.exec(t);
  if (m) return { rgb: hslToRgb(Number(m[1]), Number(m[2]) / 100, Number(m[3]) / 100).map(clamp01), alpha: m[4] ? clamp01(part(m[4], 1)) : 1, space: 'srgb' };
  return null;
}

const byte = (x) => Math.round(clamp01(x) * 255);
const hx = (x) => byte(x).toString(16).padStart(2, '0');
export const hexOf = (col) => '#' + col.rgb.map(hx).join('');                         // '#rrggbb' (alpha left out)
export const hex8Of = (col) => hexOf(col) + (col.alpha < 1 ? hx(col.alpha) : '');      // '#rrggbbaa' when see-through
export const argbOf = (col) => '0x' + [col.alpha, ...col.rgb].map(hx).join('').toUpperCase(); // Flutter, Compose
const androidColour = (col) => ('#' + (col.alpha < 1 ? hx(col.alpha) : '') + col.rgb.map(hx).join('')).toUpperCase();
const luminance = (col) => { const lin = col.rgb.map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]; };
const hexify = (value) => value.replace(/oklch\([^()]*\)/gi, (m) => { const col = parseColour(m); return col ? hex8Of(col) : m; });

// ---------------------------------------------------------------- lengths

// Splits at top-level commas (not inside brackets or quotes).
function splitTop(s) {
  const out = []; let depth = 0, cur = '', q = null;
  for (const ch of s) {
    if (q) { cur += ch; if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") q = ch;
    else if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (ch === ',' && depth === 0 && !q) { out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur.trim());
  return out.filter(Boolean);
}
const splitSpaces = (s) => { const out = []; let depth = 0, cur = ''; for (const ch of s) { if (ch === '(') depth++; if (ch === ')') depth--; if (/\s/.test(ch) && !depth) { if (cur) out.push(cur); cur = ''; } else cur += ch; } if (cur) out.push(cur); return out; };

function lex(s) {
  const out = []; let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    const prev = out[out.length - 1];
    const signOk = !prev || prev.t === 'op' || prev.t === '(' || prev.t === ',';
    const m = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)([a-z%]*)/i.exec(s.slice(i));
    if (m && (/[\d.]/.test(ch) || signOk)) { out.push({ t: 'num', n: parseFloat(m[1]), u: m[2].toLowerCase() }); i += m[0].length; continue; }
    if ('+-*/'.includes(ch)) { out.push({ t: 'op', v: ch }); i++; continue; }
    if ('(),'.includes(ch)) { out.push({ t: ch }); i++; continue; }
    const id = /^[a-z-]+(?=\()/i.exec(s.slice(i));
    if (id) { out.push({ t: 'fn', v: id[0].toLowerCase() }); i += id[0].length; continue; }
    throw new Error('not a length');
  }
  return out;
}

// A CSS length (px, rem, em, vw, vh, calc, clamp, min, max) in px at one viewport, or null.
export function lengthPx(text, { vw = 1440, vh = 900, root = 16, em = 16 } = {}) {
  try {
    const toks = lex(String(text).trim());
    let p = 0;
    const unit = (tk) => {
      const k = { '': null, px: 1, rem: root, em, vw: vw / 100, svw: vw / 100, dvw: vw / 100, lvw: vw / 100, vi: vw / 100, vh: vh / 100, svh: vh / 100, dvh: vh / 100, lvh: vh / 100 }[tk.u];
      if (k === undefined) throw new Error('unit');
      return k === null ? { v: tk.n, bare: true } : { v: tk.n * k };
    };
    const factor = () => {
      const tk = toks[p++];
      if (!tk) throw new Error('end');
      if (tk.t === 'num') return unit(tk);
      if (tk.t === 'op' && tk.v === '-') { const f = factor(); return { ...f, v: -f.v }; }
      if (tk.t === '(') { const e = expr(); if (toks[p++]?.t !== ')') throw new Error(')'); return e; }
      if (tk.t === 'fn') {
        if (toks[p++]?.t !== '(') throw new Error('(');
        const args = [expr()];
        while (toks[p]?.t === ',') { p++; args.push(expr()); }
        if (toks[p++]?.t !== ')') throw new Error(')');
        const vs = args.map((a) => a.v);
        if (tk.v === 'calc' && args.length === 1) return args[0];
        if (tk.v === 'min') return { v: Math.min(...vs) };
        if (tk.v === 'max') return { v: Math.max(...vs) };
        if (tk.v === 'clamp' && args.length === 3) {
          // The middle term is rounded when written, so at the two ends it lands a hair off its bound.
          const v = Math.max(vs[0], Math.min(vs[1], vs[2]));
          return { v: Math.abs(v - vs[0]) < 0.1 ? vs[0] : Math.abs(v - vs[2]) < 0.1 ? vs[2] : v };
        }
      }
      throw new Error('?');
    };
    const term = () => {
      let a = factor();
      while (toks[p]?.t === 'op' && '*/'.includes(toks[p].v)) {
        const op = toks[p++].v, b = factor();
        if (op === '*') a = { v: a.v * b.v, bare: a.bare && b.bare };
        else { if (!b.bare) throw new Error('/'); a = { v: a.v / b.v, bare: a.bare }; }
      }
      return a;
    };
    const expr = () => {
      let a = term();
      while (toks[p]?.t === 'op' && '+-'.includes(toks[p].v)) { const op = toks[p++].v, b = term(); a = { v: op === '+' ? a.v + b.v : a.v - b.v, bare: a.bare && b.bare }; }
      return a;
    };
    const r = expr();
    if (p !== toks.length || (r.bare && r.v !== 0) || !Number.isFinite(r.v)) return null;
    return r.v;
  } catch { return null; }
}

const PHONE = { vw: 360, vh: 800 }, DESKTOP = { vw: 1440, vh: 900 };
const BEZIER = { linear: [0, 0, 1, 1], ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1], 'ease-in-out': [0.42, 0, 0.58, 1] };
const GENERIC_FONTS = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong', '-apple-system', 'blinkmacsystemfont']);
const isFontStack = (v) => /['",]/.test(v) || GENERIC_FONTS.has(v.trim().toLowerCase());

function parseShadow(value) {
  if (/^\s*none\s*$/i.test(value)) return [];
  const out = [];
  for (const one of splitTop(value)) {
    let inset = false, colour = null; const lens = [];
    for (const it of splitSpaces(one)) {
      if (/^inset$/i.test(it)) { inset = true; continue; }
      const col = parseColour(it);
      if (col) { colour = col; continue; }
      const px = lengthPx(it);
      if (px === null) return null;
      lens.push(px);
    }
    if (lens.length < 2 || !colour) return null;
    out.push({ x: lens[0], y: lens[1], blur: lens[2] ?? 0, spread: lens[3] ?? 0, colour, inset });
  }
  return out;
}

// ---------------------------------------------------------------- reading a tokens.css

function cssBlocks(text) {
  const src = text.replace(/\/\*[\s\S]*?\*\//g, '');
  const out = [];
  const walkBlocks = (s, at) => {
    let i = 0;
    while (i < s.length) {
      const open = s.indexOf('{', i);
      if (open < 0) break;
      let depth = 1, j = open + 1;
      while (j < s.length && depth) { if (s[j] === '{') depth++; else if (s[j] === '}') depth--; j++; }
      const prelude = s.slice(i, open).split(/[;}]/).pop().trim();
      let body = s.slice(open + 1, depth ? s.length : j - 1);
      if (/^@(media|supports|layer|container|scope)\b/i.test(prelude)) walkBlocks(body, [...at, prelude]);
      else {
        while (/\{[^{}]*\}/.test(body)) body = body.replace(/[^;{}]*\{[^{}]*\}/g, ''); // nested rules out
        out.push({ selector: prelude, at, body });
      }
      i = j;
    }
  };
  walkBlocks(src, []);
  return out;
}

function declarations(body) {
  const out = [];
  for (const d of body.split(';')) {
    const k = d.indexOf(':');
    if (k < 0) continue;
    const name = d.slice(0, k).trim(), value = d.slice(k + 1).trim().replace(/\s+/g, ' ');
    if ((/^--[\w-]+$/.test(name) || name === 'color-scheme') && value) out.push([name, value]);
  }
  return out;
}

// light-dark(a, b) -> a (arm 0) or b (arm 1)
function pickLightDark(value, arm) {
  let v = value, k;
  while ((k = v.toLowerCase().indexOf('light-dark(')) >= 0) {
    let depth = 0, j = k + 10;
    for (; j < v.length; j++) { if (v[j] === '(') depth++; else if (v[j] === ')' && --depth === 0) break; }
    const args = splitTop(v.slice(k + 11, j));
    v = v.slice(0, k) + (args[arm] ?? args[0] ?? '') + v.slice(j + 1);
  }
  return v;
}

function resolveVars(value, scope, arm, depth = 0) {
  if (depth > 12) return value;
  const v = value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*((?:[^()]|\([^()]*\))*))?\)/g, (all, name, fb) =>
    scope.has(name) ? resolveVars(scope.get(name), scope, arm, depth + 1) : fb !== undefined ? resolveVars(fb.trim(), scope, arm, depth + 1) : all);
  return pickLightDark(v, arm);
}

function classify(name, value) {
  const n = name.toLowerCase();
  const len = () => lengthPx(value) !== null;
  if (n === 'scheme' || /stretch|^z-|z-index/.test(n)) return 'other';
  if (!/shadow|elevation/.test(n) && parseColour(value)) return 'colour';
  if (/(^|-)weight($|-)/.test(n) && /^\d{3}$/.test(value)) return 'weight';
  if (/^(font|family|ff)(-|$)/.test(n) && !/size|weight|leading|height|style|feature|variation/.test(n) && isFontStack(value)) return 'font';
  if (/(^|-)(leading|line-height|lh)(-|$)/.test(n) && /^[\d.]+$/.test(value)) return 'leading';
  if (/(^|-)(tracking|letter-spacing)(-|$)/.test(n)) return 'tracking';
  if (/^-?[\d.]+m?s$/.test(value)) return 'duration';
  if (/^(ease|easing|timing)(-|$)/.test(n) || /^cubic-bezier\(/.test(value)) return 'easing';
  if (/shadow|elevation/.test(n)) return 'shadow';
  if (/radius|rounded|corner/.test(n) && len()) return 'radius';
  if (/^(step|text|font-size|fs|type|heading|h\d)(-|$)/.test(n) && len()) return 'type';
  if (/^(space|spacing|size|gap|gutter|section|container|measure|pad|padding|margin|inset|layout|content-width|max-width)(-|$)/.test(n) && len()) return 'space';
  return 'other';
}

const unquote = (s) => s.trim().replace(/^(['"])(.*)\1$/, '$2');
function fontParts(value) {
  const families = splitTop(value).filter((f) => !/^var\(/i.test(f)).map(unquote);
  const named = families.filter((f) => !GENERIC_FONTS.has(f.toLowerCase()));
  const generic = families.find((f) => GENERIC_FONTS.has(f.toLowerCase()))?.toLowerCase() || 'sans-serif';
  return { families, primary: named[0] || null, fallbacks: named.slice(1), generic: /mono/.test(generic) ? 'monospace' : /^(ui-)?serif$/.test(generic) ? 'serif' : 'sans-serif' };
}

// tokens.css text -> the model every writer reads.
export function readTokensCss(text, source = 'tokens.css') {
  const main = new Map(), theme = new Map(), alts = { dark: new Map(), light: new Map() }, altBlocks = { dark: [], light: [] };
  let colorScheme = null;
  const rootish = (s) => /^(:root|html|:host)(:not\([^)]*\))?$/i.test(s);
  for (const b of cssBlocks(text)) {
    const decls = declarations(b.body);
    if (!decls.length) continue;
    const media = b.at.filter((a) => /^@media/i.test(a)).join(' and ');
    const mq = /prefers-color-scheme\s*:\s*(dark|light)/i.exec(media)?.[1]?.toLowerCase();
    const parts = b.selector.split(',').map((s) => s.trim());
    // .dark, .theme-dark, .dark-mode, [data-theme="dark"], [data-scheme=dark] (not .highlight or .lightbox)
    const word = /(?:^|[^a-z0-9])(dark|light)(?![a-z0-9])/i.exec(b.selector)?.[1]?.toLowerCase();
    let target = null;
    if (/^@theme\b/i.test(b.selector) && !media) target = theme;
    else if (mq && parts.some(rootish)) target = alts[mq];
    else if (!media && word) target = alts[word];
    else if (!media && parts.some(rootish)) target = main;
    if (!target) continue;
    const scheme = target === alts.dark ? 'dark' : target === alts.light ? 'light' : null;
    if (scheme) altBlocks[scheme].push({ selector: b.selector, media, decls: decls.filter(([k]) => k !== 'color-scheme').map(([k, v]) => ({ name: k.slice(2), raw: v })) });
    for (const [k, v] of decls) { if (k === 'color-scheme') { if (target === main) colorScheme = v; continue; } target.set(k, v); }
  }
  for (const [k, v] of theme) if (!main.has(k)) main.set(k, v);
  const usesLightDark = [...main.values()].some((v) => /light-dark\(/i.test(v));

  let scheme = /^(dark|light)$/i.exec(main.get('--scheme') || '')?.[1]?.toLowerCase() || (/^\s*(dark|light)\s*$/i.exec(colorScheme || '')?.[1]?.toLowerCase()) || null;
  if (!scheme) {
    const bgName = ['--bg', '--background', '--color-bg', '--color-background', '--surface', '--base-100', '--color-base-100'].find((n) => main.has(n));
    const col = bgName && !usesLightDark && parseColour(resolveVars(main.get(bgName), main, 0));
    scheme = col && luminance(col) < 0.2 ? 'dark' : 'light';
  }
  const arm = scheme === 'dark' ? 1 : 0;
  const altScheme = scheme === 'light' ? 'dark' : 'light';
  const altDecls = alts[altScheme];
  const hasAlt = altDecls.size > 0 || usesLightDark;

  const tokens = [];
  for (const [prop, raw] of main) {
    const name = prop.slice(2), value = resolveVars(raw, main, arm);
    tokens.push({ name, raw, value, kind: classify(name, value) });
  }
  const colourNames = new Set(tokens.filter((t) => t.kind === 'colour').map((t) => t.name));
  const aliasOf = (raw) => { const m = /^var\(\s*--([\w-]+)\s*\)$/.exec(raw.trim()); return m && colourNames.has(m[1]) ? m[1] : null; };
  const bodyPx = (ctx) => { const s0 = tokens.find((t) => t.name === 'step-0'); return (s0 && lengthPx(s0.value, ctx)) || 16; };
  for (const t of tokens) {
    if (t.kind === 'colour') { t.col = parseColour(t.value); t.alias = aliasOf(t.raw); }
    else if (t.kind === 'font') Object.assign(t, fontParts(t.value));
    else if (t.kind === 'weight') t.n = Number(t.value);
    else if (t.kind === 'leading') t.n = Number(t.value);
    else if (t.kind === 'tracking') { const m = /^(-?[\d.]+)(em|px)?$/.exec(t.value); t.em = m && m[2] !== 'px' ? Number(m[1]) : null; t.px = m && m[2] === 'px' ? Number(m[1]) : null; }
    else if (t.kind === 'type' || t.kind === 'space' || t.kind === 'radius') {
      t.phone = lengthPx(t.value, { ...PHONE, em: bodyPx(PHONE) });
      t.desktop = lengthPx(t.value, { ...DESKTOP, em: bodyPx(DESKTOP) });
      t.fluid = Math.abs(t.phone - t.desktop) > 0.01;
    } else if (t.kind === 'duration') { const m = /^(-?[\d.]+)(m?s)$/.exec(t.value); t.ms = Number(m[1]) * (m[2] === 's' ? 1000 : 1); }
    else if (t.kind === 'easing') { const m = /^cubic-bezier\(([^)]*)\)$/.exec(t.value); t.bezier = m ? m[1].split(',').map(Number) : BEZIER[t.value] || null; }
    else if (t.kind === 'shadow') t.shadows = parseShadow(t.value);
    else if (t.kind === 'other') { t.n = /^-?[\d.]+$/.test(t.value) ? Number(t.value) : null; t.px = t.n === null ? lengthPx(t.value) : null; }
  }

  let alt = null;
  if (hasAlt) {
    const scope = new Map([...main, ...altDecls]);
    const names = [...new Set([...colourNames, ...[...altDecls.keys()].map((k) => k.slice(2))])];
    const colours = [];
    for (const name of names) {
      const raw = scope.get('--' + name);
      if (raw === undefined) continue;
      const value = resolveVars(raw, scope, 1 - arm);
      const col = parseColour(value);
      if (!col) continue;
      colours.push({ name, raw, value, col, alias: aliasOf(raw), kind: 'colour' });
    }
    alt = { scheme: altScheme, decls: [...altDecls].map(([k, v]) => ({ name: k.slice(2), raw: v })), blocks: altBlocks[altScheme], colours };
  }
  return { source, look: null, scheme, alt, tokens, fonts: {} };
}

// ---------------------------------------------------------------- reading a look

const STANDARD = new Set(['bg', 'bg2', 'bg3', 'text', 'text2', 'text3', 'line', 'line2', 'accent', 'onAccent', 'band', 'onBand']);
const kebab = (k) => String(k).replace(/([a-z])([A-Z])/g, '$1-$2').replace(/([a-zA-Z])(\d)/g, '$1-$2').replace(/_/g, '-').toLowerCase();
const isColourText = (v) => typeof v === 'string' && !!parseColour(v);

// Extra colour tokens a look may carry beyond the twelve roles, in any of these shapes:
// look.extra = { name: colour } | { name: { light, dark } } | { light: { name: colour }, dark: { … } },
// or more keys in look.light / look.dark themselves.
export function lookExtras(look) {
  const main = new Map(), alt = new Map();
  const ex = look.extra;
  if (ex && typeof ex === 'object') {
    const bySchemeFirst = ['light', 'dark', 'lightAlt'].some((k) => ex[k] && typeof ex[k] === 'object');
    if (bySchemeFirst) {
      for (const [k, v] of Object.entries(ex.light || {})) if (isColourText(v)) main.set(k, v);
      for (const [k, v] of Object.entries(ex.dark || ex.lightAlt || {})) if (isColourText(v)) alt.set(k, v);
    } else {
      for (const [k, v] of Object.entries(ex)) {
        if (isColourText(v)) main.set(k, v);
        else if (v && typeof v === 'object') {
          const mv = v.light ?? v.main ?? v.value, av = v.dark ?? v.lightAlt ?? v.alt;
          if (isColourText(mv)) main.set(k, mv);
          if (isColourText(av)) alt.set(k, av);
        }
      }
    }
  }
  const altPalette = look.dark || look.lightAlt;
  for (const [p, target] of [[look.light, main], [altPalette, alt]]) {
    if (!p) continue;
    for (const [k, v] of Object.entries(p)) {
      if (STANDARD.has(k)) continue;
      if (isColourText(v)) target.set(k, v);
      else if (k === 'extra' && v && typeof v === 'object') for (const [k2, v2] of Object.entries(v)) if (isColourText(v2)) target.set(k2, v2);
    }
  }
  return { main, alt };
}

export function modelFromLook(look) {
  const m = readTokensCss(tokensCss(look, { both: true }), `look ${look.slug} (${look.name})`);
  m.look = look;
  // Extra colours that tokensCss did not write: added after the last colour, once.
  const ex = lookExtras(look);
  const have = new Set(m.tokens.map((t) => t.name));
  const added = [];
  const lastColour = m.tokens.map((t) => t.kind).lastIndexOf('colour');
  for (const [k, v] of ex.main) {
    const name = kebab(k);
    if (have.has(name) || have.has(k)) continue;
    added.push({ name, raw: v, value: v, kind: 'colour', col: parseColour(v), alias: null, alt: ex.alt.get(k) });
  }
  m.tokens.splice(lastColour + 1, 0, ...added);
  if (m.alt) {
    for (const t of added) m.alt.colours.push({ ...t, raw: t.alt || t.raw, value: t.alt || t.value, col: parseColour(t.alt || t.value) });
  }
  m.extraAdded = added.map((t) => ({ name: t.name, main: t.raw, alt: t.alt || null }));
  for (const [key, f] of Object.entries(look.fonts)) m.fonts[key] = { family: f.family, source: f.source || (f.google ? 'google' : f.google === '' ? 'google' : ''), weight: f.weight };
  return m;
}

// ---------------------------------------------------------------- helpers for the writers

const fmt = (n, d = 2) => String(+Number(n).toFixed(d));
const kinds = (m, kind) => m.tokens.filter((t) => t.kind === kind);
const byName = (m, names) => { for (const n of names) { const t = m.tokens.find((x) => x.name === n); if (t) return t; } return null; };
const ROLE = {
  bg: ['bg', 'background', 'color-bg', 'color-background', 'surface', 'base-100', 'color-base-100'],
  bg2: ['bg-2', 'color-bg-2', 'surface-2', 'base-200', 'color-base-200', 'muted'],
  bg3: ['bg-3', 'color-bg-3', 'surface-3', 'base-300', 'color-base-300'],
  text: ['text', 'color-text', 'foreground', 'fg', 'base-content', 'color-base-content', 'on-surface'],
  text2: ['text-2', 'color-text-2', 'muted-foreground', 'fg-2'],
  text3: ['text-3', 'color-text-3'],
  line: ['line', 'border', 'color-border'],
  line2: ['line-2', 'input', 'border-strong'],
  // shadcn/ui's --accent is a hover surface, so a --primary comes first.
  accent: ['primary', 'color-primary', 'brand', 'accent', 'color-accent'],
  onAccent: ['on-accent', 'primary-foreground', 'on-primary', 'primary-content', 'color-primary-content', 'brand-foreground'],
  band: ['band', 'neutral', 'color-neutral'],
  onBand: ['on-band', 'neutral-content', 'color-neutral-content'],
};
const roleIn = (list, key) => { for (const n of ROLE[key]) { const t = list.find((x) => x.name === n); if (t) return t; } return null; };
const FONT_ROLE = { display: ['font-display', 'font-heading', 'font-headings'], body: ['font-body', 'font-text', 'font-sans', 'font-base'], ui: ['font-ui', 'font-body', 'font-sans'], mono: ['font-mono', 'font-code'] };
const WEIGHT_ROLE = { display: ['weight-display', 'font-weight-display', 'font-weight-heading'], body: ['weight-body', 'font-weight-body', 'font-weight-normal'], strong: ['weight-strong', 'font-weight-strong', 'font-weight-bold'] };
const LEADING_ROLE = { body: ['leading-body', 'line-height-body', 'leading-normal'], display: ['leading-display', 'line-height-heading', 'leading-tight'] };
// A font the look names (not a system stack such as ui-monospace, Menlo…). Any font counts for a tokens.css.
const ownFont = (m, t) => !m.look || Object.values(m.fonts).some((f) => f.family === t.primary);
const steps = (m) => { const out = {}; for (const t of kinds(m, 'type')) { const k = /^step-(-?\d+)$/.exec(t.name); if (k) out[Number(k[1])] = t; } return out; };

// 'step--1' -> ['step', 'minus', '1'];  '2xl' -> 'xxl' (identifiers cannot start with a digit)
const words = (name) => name.replace(/--(\d)/g, '-minus-$1').replace(/^-+/, 'minus-').split(/[^a-zA-Z0-9]+/).filter(Boolean)
  .map((w) => (/^\d(x[sl])$/i.test(w) ? 'x'.repeat(Number(w[0]) - 1) + w.slice(1) : w));
const RESERVED = new Set('in is as do if for new var val let fun case else enum null true false self super this class final const static switch default return object struct import package where while when void with try throw break continue extension protocol interface operator typealias init get set late required dynamic external factory repeat type'.split(' '));
function ident(name, { strip = null, pascal = false } = {}) {
  let ws = words(name);
  if (strip && ws.length > 1 && ws[0].toLowerCase() === strip && /^[a-z]/i.test(ws[1])) ws = ws.slice(1);
  let s = ws.map((w, i) => (i === 0 && !pascal ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase())).join('') || 'token';
  if (/^\d/.test(s)) s = (pascal ? 'N' : 'n') + s;
  return RESERVED.has(s) ? s + '_' : s;
}
const snake = (name) => words(name).join('_').toLowerCase();
function uniqueNames() { const seen = new Map(); return (s) => { const n = seen.get(s) || 0; seen.set(s, n + 1); return n ? `${s}${n + 1}` : s; }; }

function headerLines(m, format) {
  const what = m.look ? `look: ${m.look.slug} (${m.look.name})` : `from ${m.source}`;
  return [`DesignKaro tokens · ${what} · ${format} · ${new Date().toISOString().slice(0, 10)}`,
    'Exported by dk tokens. To change the design, change the look or tokens.css and export again.'];
}
const fontSourceNote = (m) => {
  const fams = Object.values(m.fonts);
  if (!fams.length) return null;
  const by = {};
  for (const f of fams) { const where = f.source === 'fontshare' ? 'Fontshare (fontshare.com)' : f.source === 'google' ? 'Google Fonts (fonts.google.com)' : f.source || 'the font\'s maker'; (by[where] ||= new Set()).add(f.family); }
  return 'Fonts: ' + Object.entries(by).map(([w, s]) => `${[...s].join(', ')} from ${w}`).join('; ') + '.';
};

// ---------------------------------------------------------------- CSS, Sass, Less

function cssFromLook(m, o) {
  let text = tokensCss(m.look, { both: o.both });
  if (m.extraAdded.length) {
    // After each "--focus: var(--accent);" line: the first is the main block, the others the other scheme.
    let k = 0;
    text = text.replace(/^(\s*)--focus: var\(--accent\);$/gm, (line, ind) => {
      const first = k++ === 0;
      return line + '\n' + m.extraAdded.map((e) => `${ind}--${e.name}: ${first ? e.main : e.alt || e.main};`).join('\n');
    });
    if (k === 0) text = text.replace(/\n}/, '\n' + m.extraAdded.map((e) => `  --${e.name}: ${e.main};`).join('\n') + '\n}');
  }
  return text;
}

function cssGeneric(m, o) {
  const L = ['/* ' + headerLines(m, 'css').join('\n   ') + ' */', '', ':root {'];
  for (const t of m.tokens) L.push(`  --${t.name}: ${t.raw};`);
  L.push('}');
  // The other scheme's blocks as the file had them (.dark, [data-theme], a media query), so its switch still works.
  if (o.both && m.alt?.blocks?.length) {
    L.push('', `/* The ${m.alt.scheme} version. */`);
    for (const b of m.alt.blocks) {
      const ind = b.media ? '    ' : '  ';
      if (b.media) L.push(`${b.media.replace(/ and @media /g, ' and ')} {`);
      L.push(`${b.media ? '  ' : ''}${b.selector} {`, ...b.decls.map((d) => `${ind}--${d.name}: ${d.raw};`), `${b.media ? '  ' : ''}}`);
      if (b.media) L.push('}');
    }
  }
  return L.join('\n') + '\n';
}

function writeCss(m, o) {
  let text = m.look ? cssFromLook(m, o) : cssGeneric(m, o);
  if (o.hex) text = hexify(text);
  if (o.prefix) text = text.replace(/(^|[^\w-])--(?=[a-zA-Z])/g, `$1--${o.prefix}`);
  return text;
}

const GROUPS = [['colour', 'Colours'], ['font', 'Fonts'], ['weight', 'Font weights'], ['type', 'Type sizes (fluid between a 360px phone and a 1440px desktop)'], ['leading', 'Line heights'], ['tracking', 'Letter spacing'], ['space', 'Spacing and layout'], ['radius', 'Corner radii'], ['shadow', 'Shadows'], ['duration', 'Durations'], ['easing', 'Easing curves'], ['other', 'Other']];

function writeSassLike(m, o, less) {
  const sig = less ? '@' : '$';
  const known = new Set(m.tokens.map((t) => t.name));
  const value = (t, suffix = '', scopeNames = known) => {
    let v = t.raw;
    if (/var\(/.test(v)) {
      const refs = [...v.matchAll(/var\(\s*--([\w-]+)\s*\)/g)].map((x) => x[1]);
      const swapped = v.replace(/var\(\s*--([\w-]+)\s*\)/g, (all, n) => (scopeNames.has(n) ? `${sig}${n}${suffix}` : all));
      v = refs.every((n) => scopeNames.has(n)) && !/var\(/.test(swapped) && !(less && /\(/.test(swapped)) ? swapped : t.value;
    }
    if (o.hex) v = hexify(v);
    if (less && /[()/]/.test(v) && !/^@[\w-]+$/.test(v)) v = `~"${v.replace(/"/g, "'")}"`;
    return v;
  };
  const note = (t) => {
    if (t.kind === 'colour' && !o.hex && t.col && !/^#/.test(t.value)) return ` // ${hex8Of(t.col)}`;
    if ((t.kind === 'type' || t.kind === 'space') && t.fluid) return ` // ${fmt(t.phone)}px on a phone, ${fmt(t.desktop)}px on a desktop`;
    return '';
  };
  const L = headerLines(m, less ? 'less' : 'scss').map((l) => '// ' + l);
  L.push(less ? '// Values with brackets are escaped (~"…") so Less leaves them alone; --hex writes colours Less can do maths on.'
    : '// oklch() colours need Dart Sass 1.79 or newer for colour maths; --hex writes hex for older Sass and Bootstrap\'s colour functions.');
  for (const [kind, title] of GROUPS) {
    const ts = kinds(m, kind);
    if (!ts.length) continue;
    L.push('', `// ${title}`);
    for (const t of ts) L.push(`${sig}${t.name}: ${value(t)};${note(t)}`);
  }
  if (o.both && m.alt) {
    const sfx = '-' + m.alt.scheme, altNames = new Set(m.alt.colours.map((t) => t.name));
    L.push('', `// The ${m.alt.scheme} scheme: the same names ending in ${sfx}`);
    for (const t of m.alt.colours) L.push(`${sig}${t.name}${sfx}: ${t.alias && altNames.has(t.alias) ? `${sig}${t.alias}${sfx}` : value({ ...t, raw: t.value })};${note(t)}`);
  }
  if (!less) {
    const map = (list, sfx = '') => `(\n${list.map((t) => `  "${t.name}": $${t.name}${sfx},`).join('\n')}\n)`;
    L.push('', '// For loops: @each $name, $value in $colors { --#{$name}: #{$value}; }', `$colors: ${map(kinds(m, 'colour'))};`);
    if (o.both && m.alt) L.push(`$colors-${m.alt.scheme}: ${map(m.alt.colours, '-' + m.alt.scheme)};`);
  }
  return L.join('\n') + '\n';
}

// ---------------------------------------------------------------- Tailwind

const strip = (name, re) => name.replace(re, '') || name;
const twColour = (n) => strip(n, /^colou?r-/);
const twFont = (n) => strip(n, /^font-(family-)?/);
const twText = (n) => (/^step-/.test(n) ? n : strip(n, /^(text|font-size|fs)-/));
// DesignKaro's radius-1..3 become Tailwind's sm, md, lg; a lone --radius is Tailwind 3's DEFAULT (rounded).
const twRadius = (m, t) => { const dk = { 'radius-1': 'sm', 'radius-2': 'md', 'radius-3': 'lg' }; return kinds(m, 'radius').every((r) => dk[r.name]) ? dk[t.name] : t.name.replace(/^radius-?/, '') || 'DEFAULT'; };
const twSpace = (t) => ({ section: ['spacing', 'section'], gutter: ['spacing', 'gutter'], container: ['container', 'page'], measure: ['container', 'measure'] }[t.name] || ['spacing', t.name]);
// A DesignKaro space step that Tailwind's own number scale already has (1 = 4px): no mapping needed.
const twNumber = (t) => (/^space-/.test(t.name) && !t.fluid && t.desktop > 0 && (t.desktop / 4) * 2 === Math.round((t.desktop / 4) * 2) ? fmt(t.desktop / 4) : null);

function writeTailwind4(m, o) {
  const v = (n) => `var(--${o.prefix}${n})`;
  const colours = kinds(m, 'colour');
  // Examples from this file's own names: bg-bg text-text, bg-accent text-on-accent, font-display…
  const ex = [];
  const bg = roleIn(colours, 'bg'), ink = roleIn(colours, 'text'), acc = roleIn(colours, 'accent'), on = roleIn(colours, 'onAccent');
  if (bg && ink) ex.push(`bg-${twColour(bg.name)} text-${twColour(ink.name)}`);
  if (acc && on) ex.push(`bg-${twColour(acc.name)} text-${twColour(on.name)}`);
  const f0 = byName(m, FONT_ROLE.display) || kinds(m, 'font')[0], t0 = steps(m)[3] || kinds(m, 'type')[0];
  if (f0) ex.push(`font-${twFont(f0.name)}`);
  if (t0) ex.push(`text-${twText(t0.name)}`);
  const L = ['/* ' + headerLines(m, 'tailwind4').join('\n   '),
    `   In your main CSS file: @import "tailwindcss"; then @import "./${m.look ? 'tokens.css' : m.source.split(/[\\/]/).pop()}"; then this block.`,
    m.look ? '   Utilities read the CSS variables in tokens.css, so its other colour scheme (dk init --both) follows by itself.'
      : '   Utilities read the CSS variables, so a dark block in that file switches them by itself.',
    ex.length ? `   Use ${ex.join(', ')}.` : null,
    '   Never Tailwind\'s default palette (indigo-500, purple-600…). To remove it, add @theme { --color-*: initial; } above. */',
    '@theme inline {'].filter((x) => x !== null);
  for (const t of colours) L.push(`  --color-${twColour(t.name)}: ${v(t.name)};`);
  for (const t of kinds(m, 'font')) L.push(`  --font-${twFont(t.name)}: ${v(t.name)};`);
  for (const t of kinds(m, 'type')) L.push(`  --text-${twText(t.name)}: ${v(t.name)};`);
  for (const t of kinds(m, 'leading')) L.push(`  --leading-${strip(t.name, /^(leading|line-height)-/)}: ${v(t.name)};`);
  for (const t of kinds(m, 'tracking')) L.push(`  --tracking-${strip(t.name, /^(tracking|letter-spacing)-/)}: ${v(t.name)};`);
  const numbered = [];
  for (const t of kinds(m, 'space')) {
    const n = twNumber(t);
    if (n) { numbered.push(`${n} = --${t.name}`); continue; }
    const [ns, key] = twSpace(t);
    L.push(`  --${ns}-${key}: ${v(t.name)};`);
  }
  for (const t of kinds(m, 'radius')) { const k = twRadius(m, t); if (k && k !== 'DEFAULT') L.push(`  --radius-${k}: ${v(t.name)};`); }
  for (const t of kinds(m, 'easing')) L.push(`  --ease-${strip(t.name, /^ease-/)}: ${v(t.name)};`);
  L.push('}');
  const notes = [];
  if (numbered.length) notes.push(`Spacing: Tailwind's own numbers already match (${numbered.join(', ')}).`);
  const loose = [];
  const dur = kinds(m, 'duration')[1] || kinds(m, 'duration')[0];
  if (dur) loose.push(`duration-(--${o.prefix}${dur.name})`);
  const wt = kinds(m, 'weight')[0];
  if (wt) loose.push(`font-(--${o.prefix}${wt.name})`);
  const sh = kinds(m, 'shadow').find((t) => t.shadows?.length);
  if (sh) loose.push(`shadow-(--${o.prefix}${sh.name})`);
  if (loose.length) notes.push(`No Tailwind theme key for these; use the variable: ${loose.join(', ')}.`);
  return L.join('\n') + (notes.length ? '\n/* ' + notes.join('\n   ') + ' */\n' : '\n');
}

const jsKey = (k) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : `'${k}'`);
const jsStr = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const fontArray = (t) => '[' + t.families.map((f) => (GENERIC_FONTS.has(f.toLowerCase()) || /^[A-Za-z-]+$/.test(f) ? jsStr(f) : jsStr(`"${f}"`))).join(', ') + ']';

function writeTailwind3(m, o) {
  const vars = o.both && !!m.alt;
  const groups = { colors: [], fontFamily: [], fontSize: [], lineHeight: [], letterSpacing: [], spacing: [], maxWidth: [], borderRadius: [], transitionDuration: [], transitionTimingFunction: [] };
  for (const t of kinds(m, 'colour')) groups.colors.push([twColour(t.name), jsStr(vars ? `var(--${o.prefix}${t.name})` : hex8Of(t.col))]);
  for (const t of kinds(m, 'font')) groups.fontFamily.push([twFont(t.name), fontArray(t)]);
  for (const t of kinds(m, 'type')) groups.fontSize.push([twText(t.name), jsStr(t.value)]);
  for (const t of kinds(m, 'leading')) groups.lineHeight.push([strip(t.name, /^(leading|line-height)-/), jsStr(t.value)]);
  for (const t of kinds(m, 'tracking')) groups.letterSpacing.push([strip(t.name, /^(tracking|letter-spacing)-/), jsStr(t.value)]);
  const numbered = [];
  for (const t of kinds(m, 'space')) {
    const n = twNumber(t);
    if (n) { numbered.push(`${n} = --${t.name}`); continue; }
    const [ns, key] = twSpace(t);
    groups[ns === 'container' ? 'maxWidth' : 'spacing'].push([key, jsStr(t.value)]);
  }
  for (const t of kinds(m, 'radius')) { const k = twRadius(m, t); if (k) groups.borderRadius.push([k, jsStr(t.value)]); }
  for (const t of kinds(m, 'duration')) groups.transitionDuration.push([strip(t.name, /^(dur|duration)-/), jsStr(t.value)]);
  for (const t of kinds(m, 'easing')) groups.transitionTimingFunction.push([strip(t.name, /^ease-/), jsStr(t.value)]);
  const esm = /\.(mjs|mts|ts)$/i.test(o.out || '');
  const L = ['/* ' + headerLines(m, 'tailwind3').join('\n   '),
    '   Tailwind CSS v3: this is the theme.extend object. In tailwind.config.js:',
    esm ? "     import designkaro from './designkaro.tailwind.mjs';  theme: { extend: designkaro }" : "     theme: { extend: require('./designkaro.tailwind.cjs') }",
    vars ? '   Colours point at the CSS variables, so load tokens.css (with its other scheme) on every page; opacity modifiers (bg-accent/50) need hex, so they do not work here.'
      : '   Colours are hex so opacity modifiers (bg-accent/50) work. Never use Tailwind\'s default palette (indigo-500, purple-600…).',
    numbered.length ? `   Spacing: Tailwind's own numbers already match (${numbered.join(', ')}).` : null, ' */',
    esm ? 'export default {' : 'module.exports = {'].filter((x) => x !== null);
  for (const [g, entries] of Object.entries(groups)) {
    if (!entries.length) continue;
    L.push(`  ${g}: {`, ...entries.map(([k, val]) => `    ${jsKey(k)}: ${val},`), '  },');
  }
  L.push('};');
  return L.join('\n') + '\n';
}

// ---------------------------------------------------------------- JSON, DTCG, Tokens Studio

function writeJson(m, o) {
  const out = { source: m.look ? `look:${m.look.slug}` : m.source, scheme: m.scheme };
  const colours = (list) => Object.fromEntries(list.map((t) => [t.name, { css: t.value, hex: hex8Of(t.col) }]));
  out.color = colours(kinds(m, 'colour'));
  if (o.both && m.alt) out[`color-${m.alt.scheme}`] = colours(m.alt.colours);
  const put = (key, list, f) => { if (list.length) out[key] = Object.fromEntries(list.map((t) => [t.name, f(t)])); };
  put('font', kinds(m, 'font'), (t) => ({ css: t.value, family: t.primary, fallbacks: t.fallbacks, generic: t.generic }));
  put('font-weight', kinds(m, 'weight'), (t) => t.n);
  put('font-size', kinds(m, 'type'), (t) => ({ css: t.value, phone: +fmt(t.phone), desktop: +fmt(t.desktop) }));
  put('line-height', kinds(m, 'leading'), (t) => t.n);
  put('letter-spacing', kinds(m, 'tracking'), (t) => (t.em !== null ? { css: t.value, em: t.em } : { css: t.value, px: t.px }));
  put('space', kinds(m, 'space'), (t) => (t.fluid ? { css: t.value, phone: +fmt(t.phone), desktop: +fmt(t.desktop) } : { css: t.value, px: +fmt(t.desktop) }));
  put('radius', kinds(m, 'radius'), (t) => ({ css: t.value, px: +fmt(t.desktop) }));
  put('shadow', kinds(m, 'shadow'), (t) => t.value);
  put('duration', kinds(m, 'duration'), (t) => ({ css: t.value, ms: t.ms }));
  put('easing', kinds(m, 'easing'), (t) => ({ css: t.value, cubicBezier: t.bezier }));
  put('other', kinds(m, 'other'), (t) => t.value);
  return JSON.stringify(out, null, 2) + '\n';
}

const r4 = (n) => +Number(n).toFixed(4);
const dim = (px) => ({ value: +fmt(px), unit: 'px' });
function dtcgColour(col) {
  const v = col.space === 'oklch'
    ? { colorSpace: 'oklch', components: [r4(col.oklch.l), r4(col.oklch.c), r4(col.oklch.h % 360)] }
    : { colorSpace: 'srgb', components: col.rgb.map(r4) };
  if (col.alpha < 1) v.alpha = r4(col.alpha);
  v.hex = hexOf(col);
  return v;
}

function writeDtcg(m, o) {
  const out = { $description: `DesignKaro tokens · ${m.look ? `look ${m.look.slug} (${m.look.name})` : m.source} · W3C Design Tokens Format Module 2025.10 · sizes in px, fluid ones at a 1440px desktop` };
  const colourGroup = (list, group) => {
    const g = { $type: 'color' };
    for (const t of list) g[t.name] = { $value: t.alias && list.some((x) => x.name === t.alias) ? `{${group}.${t.alias}}` : dtcgColour(t.col) };
    return g;
  };
  out.color = colourGroup(kinds(m, 'colour'), 'color');
  if (o.both && m.alt) out[`color-${m.alt.scheme}`] = { $description: `The ${m.alt.scheme} scheme: the same names as color.`, ...colourGroup(m.alt.colours, `color-${m.alt.scheme}`) };
  const group = (key, type, list, f, extra = {}) => { if (!list.length) return; const g = { $type: type, ...extra }; for (const t of list) g[t.name] = f(t); out[key] = g; };
  const fluidExt = (t) => (t.fluid ? { $extensions: { designkaro: { css: t.value, phone: dim(t.phone) } } } : {});
  group('font-family', 'fontFamily', kinds(m, 'font'), (t) => ({ $value: t.families }));
  group('font-weight', 'fontWeight', kinds(m, 'weight'), (t) => ({ $value: t.n }));
  group('font-size', 'dimension', kinds(m, 'type'), (t) => ({ $value: dim(t.desktop), ...fluidExt(t) }), { $description: 'Desktop sizes; font-size-phone has the phone ones.' });
  group('font-size-phone', 'dimension', kinds(m, 'type'), (t) => ({ $value: dim(t.phone) }));
  group('line-height', 'number', kinds(m, 'leading'), (t) => ({ $value: t.n }));
  const em = kinds(m, 'tracking').filter((t) => t.em !== null);
  group('letter-spacing', 'number', em, (t) => ({ $value: t.em }), { $description: 'In em: multiply by the font size.' });
  group('space', 'dimension', kinds(m, 'space'), (t) => ({ $value: dim(t.desktop), ...fluidExt(t) }));
  group('space-phone', 'dimension', kinds(m, 'space').filter((t) => t.fluid), (t) => ({ $value: dim(t.phone) }));
  group('radius', 'dimension', kinds(m, 'radius'), (t) => ({ $value: dim(t.desktop) }));
  const shadows = kinds(m, 'shadow').filter((t) => t.shadows?.length);
  group('shadow', 'shadow', shadows, (t) => {
    const one = (s) => ({ color: dtcgColour(s.colour), offsetX: dim(s.x), offsetY: dim(s.y), blur: dim(s.blur), spread: dim(s.spread), ...(s.inset ? { inset: true } : {}) });
    return { $value: t.shadows.length === 1 ? one(t.shadows[0]) : t.shadows.map(one) };
  });
  group('duration', 'duration', kinds(m, 'duration'), (t) => ({ $value: { value: t.ms, unit: 'ms' } }));
  group('easing', 'cubicBezier', kinds(m, 'easing').filter((t) => t.bezier), (t) => ({ $value: t.bezier }));
  const others = kinds(m, 'other').filter((t) => t.n !== null || t.px !== null);
  if (others.length) out.other = Object.fromEntries(others.map((t) => [t.name, t.n !== null ? { $type: 'number', $value: t.n } : { $type: 'dimension', $value: dim(t.px) }]));
  return JSON.stringify(out, null, 2) + '\n';
}

// Tokens Studio for Figma: one file, token sets as top-level keys, string values Figma understands
// (hex colours, px numbers, % line heights). Its "W3C DTCG" setting reads the $value / $type keys.
function writeFigma(m, o) {
  const set = m.look ? m.look.slug : 'tokens';
  const base = {};
  const group = (key, type, list, f) => { if (!list.length) return; base[key] = Object.fromEntries(list.map((t) => [t.name, { $type: type, $value: f(t) }])); };
  group('font-family', 'fontFamilies', kinds(m, 'font').filter((t) => t.primary && ownFont(m, t)), (t) => t.primary);
  group('font-weight', 'fontWeights', kinds(m, 'weight'), (t) => String(t.n));
  group('font-size', 'fontSizes', kinds(m, 'type'), (t) => fmt(t.desktop));
  group('font-size-phone', 'fontSizes', kinds(m, 'type'), (t) => fmt(t.phone));
  group('line-height', 'lineHeights', kinds(m, 'leading'), (t) => `${fmt(t.n * 100, 1)}%`);
  group('letter-spacing', 'letterSpacing', kinds(m, 'tracking').filter((t) => t.em !== null || t.px !== null), (t) => (t.em !== null ? `${fmt(t.em * 100, 2)}%` : fmt(t.px)));
  group('space', 'spacing', kinds(m, 'space'), (t) => fmt(t.desktop));
  group('space-phone', 'spacing', kinds(m, 'space').filter((t) => t.fluid), (t) => fmt(t.phone));
  group('radius', 'borderRadius', kinds(m, 'radius'), (t) => fmt(t.desktop));
  const shadowValue = (s) => ({ x: fmt(s.x), y: fmt(s.y), blur: fmt(s.blur), spread: fmt(s.spread), color: hex8Of(s.colour), type: s.inset ? 'innerShadow' : 'dropShadow' });
  group('shadow', 'boxShadow', kinds(m, 'shadow').filter((t) => t.shadows?.length), (t) => (t.shadows.length === 1 ? shadowValue(t.shadows[0]) : t.shadows.map(shadowValue)));
  const colours = (list) => ({ color: Object.fromEntries(list.map((t) => [t.name, { $type: 'color', $value: t.alias && list.some((x) => x.name === t.alias) ? `{color.${t.alias}}` : hex8Of(t.col) }])) });
  const out = { [`${set}/base`]: base, [`${set}/${m.scheme}`]: colours(kinds(m, 'colour')) };
  if (o.both && m.alt) out[`${set}/${m.alt.scheme}`] = colours(m.alt.colours);
  out.$themes = [];
  out.$metadata = { tokenSetOrder: Object.keys(out).filter((k) => !k.startsWith('$')) };
  return JSON.stringify(out, null, 2) + '\n';
}

// ---------------------------------------------------------------- Flutter

const dartNum = (n) => fmt(n);
const flutterWeight = (n) => `FontWeight.w${Math.min(900, Math.max(100, Math.round(n / 100) * 100))}`;
const dartStr = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\$/g, '\\$')}'`;

function writeFlutter(m, o) {
  const both = o.both && !!m.alt;
  const altClass = both ? `DkColors${m.alt.scheme[0].toUpperCase()}${m.alt.scheme.slice(1)}` : null;
  const L = headerLines(m, 'flutter').map((l) => '// ' + l);
  L.push('// Sizes are logical pixels (1 CSS px = 1 logical pixel). Type sizes come twice: desktop and phone (…Phone).');
  const fonts = fontSourceNote(m);
  if (fonts) L.push(`// ${fonts} Add the files under flutter: fonts: in pubspec.yaml${Object.values(m.fonts).some((f) => f.source === 'google') ? ' (Google Fonts ones can also come from the google_fonts package)' : ''}.`);
  L.push('// ignore_for_file: constant_identifier_names', '', "import 'package:flutter/material.dart';", '');
  const colourClass = (name, list) => {
    const u = uniqueNames();
    L.push(`abstract final class ${name} {`);
    for (const t of list) L.push(`  static const Color ${u(ident(t.name))} = Color(${argbOf(t.col)}); // ${t.name}`);
    L.push('}', '');
  };
  colourClass('DkColors', kinds(m, 'colour'));
  if (both) colourClass(altClass, m.alt.colours);
  const fontsT = kinds(m, 'font'), weights = kinds(m, 'weight');
  if (fontsT.length || weights.length) {
    L.push('abstract final class DkFonts {');
    for (const t of fontsT) {
      const id = ident(t.name, { strip: 'font' });
      L.push(`  static const String ${id} = ${dartStr(t.primary || t.generic)};`);
      L.push(`  static const List<String> ${id}Fallback = [${[...t.fallbacks, t.generic].map(dartStr).join(', ')}];`);
    }
    for (const t of weights) L.push(`  static const FontWeight ${ident(t.name)} = ${flutterWeight(t.n)};`);
    L.push('}', '');
  }
  const typeT = kinds(m, 'type'), lead = kinds(m, 'leading'), track = kinds(m, 'tracking').filter((t) => t.em !== null);
  if (typeT.length || lead.length || track.length) {
    L.push('abstract final class DkType {');
    for (const t of typeT) L.push(`  static const double ${ident(t.name)} = ${dartNum(t.desktop)};`, `  static const double ${ident(t.name)}Phone = ${dartNum(t.phone)};`);
    for (const t of lead) L.push(`  static const double ${ident(t.name)} = ${dartNum(t.n)}; // a multiple of the font size (TextStyle.height)`);
    for (const t of track) L.push(`  static const double ${ident(t.name)} = ${t.em}; // em: multiply by the font size for letterSpacing`);
    L.push('}', '');
  }
  const space = kinds(m, 'space');
  if (space.length) {
    L.push('abstract final class DkSpace {');
    for (const t of space) { L.push(`  static const double ${ident(t.name, { strip: 'space' })} = ${dartNum(t.desktop)};`); if (t.fluid) L.push(`  static const double ${ident(t.name, { strip: 'space' })}Phone = ${dartNum(t.phone)};`); }
    L.push('}', '');
  }
  if (kinds(m, 'radius').length) {
    L.push('abstract final class DkRadius {');
    for (const t of kinds(m, 'radius')) L.push(`  static const double ${ident(t.name, { strip: 'radius' })} = ${dartNum(t.desktop)};`);
    L.push('}', '');
  }
  const shadows = kinds(m, 'shadow').filter((t) => t.shadows?.length);
  const dur = kinds(m, 'duration'), ease = kinds(m, 'easing').filter((t) => t.bezier);
  if (dur.length || ease.length) {
    L.push('abstract final class DkMotion {');
    for (const t of dur) L.push(`  static const Duration ${ident(t.name)} = Duration(milliseconds: ${Math.round(t.ms)});`);
    for (const t of ease) L.push(`  static const Cubic ${ident(t.name)} = Cubic(${t.bezier.join(', ')});`);
    L.push('}', '');
  }
  if (shadows.length) {
    L.push('abstract final class DkShadows {');
    for (const t of shadows) L.push(`  static const List<BoxShadow> ${ident(t.name)} = [${t.shadows.filter((s) => !s.inset).map((s) => `BoxShadow(color: Color(${argbOf(s.colour)}), offset: Offset(${dartNum(s.x)}, ${dartNum(s.y)}), blurRadius: ${dartNum(s.blur)}, spreadRadius: ${dartNum(s.spread)})`).join(', ')}];`);
    L.push('}', '');
  }
  // A Material 3 theme from the roles, when the tokens have them.
  const scheme = (cls, list, brightness) => {
    const r = (k) => { const t = roleIn(list, k); return t ? `${cls}.${ident(t.name)}` : null; };
    if (!r('accent')) return null;
    const pairs = [['primary', 'accent'], ['onPrimary', 'onAccent'], ['secondary', 'band'], ['onSecondary', 'onBand'], ['surface', 'bg'], ['onSurface', 'text'], ['onSurfaceVariant', 'text2'],
      ['surfaceContainerLowest', 'bg'], ['surfaceContainerLow', 'bg2'], ['surfaceContainer', 'bg2'], ['surfaceContainerHigh', 'bg3'], ['surfaceContainerHighest', 'bg3'], ['outline', 'line2'], ['outlineVariant', 'line']]
      .map(([p, k]) => [p, r(k)]).filter(([, v]) => v);
    return `ColorScheme.fromSeed(seedColor: ${r('accent')}, brightness: Brightness.${brightness}).copyWith(\n${pairs.map(([p, v]) => `      ${p}: ${v},`).join('\n')}\n    )`;
  };
  const mainScheme = scheme('DkColors', kinds(m, 'colour'), m.scheme);
  if (!mainScheme) { L.push('// No accent or primary colour was found, so there is no ThemeData: use DkColors in your own theme.'); return L.join('\n') + '\n'; }
  const st = steps(m), f = (k) => byName(m, FONT_ROLE[k]), w = (k) => byName(m, WEIGHT_ROLE[k]);
  const ld = (k) => byName(m, LEADING_ROLE[k]), tr = byName(m, ['tracking-display', 'letter-spacing-heading']);
  const style = (n, kind) => {
    const t = st[n]; if (!t) return null;
    const fam = kind === 'display' ? f('display') || f('body') : kind === 'label' ? f('ui') || f('body') : f('body');
    const wt = kind === 'display' ? w('display') : kind === 'label' ? w('strong') || w('body') : w('body');
    const lh = kind === 'display' ? ld('display') : ld('body');
    const size = `(phone ? DkType.${ident(t.name)}Phone : DkType.${ident(t.name)})`;
    const bits = [];
    if (fam) bits.push(`fontFamily: DkFonts.${ident(fam.name, { strip: 'font' })}`, `fontFamilyFallback: DkFonts.${ident(fam.name, { strip: 'font' })}Fallback`);
    bits.push(`fontSize: ${size}`);
    if (wt) bits.push(`fontWeight: DkFonts.${ident(wt.name)}`);
    if (lh) bits.push(`height: DkType.${ident(lh.name)}`);
    if (kind === 'display' && tr && tr.em !== null) bits.push(`letterSpacing: DkType.${ident(tr.name)} * ${size}`);
    return `TextStyle(${bits.join(', ')})`;
  };
  const roles = [['displayLarge', 6, 'display'], ['displayMedium', 5, 'display'], ['displaySmall', 4, 'display'], ['headlineLarge', 4, 'display'], ['headlineMedium', 3, 'display'], ['headlineSmall', 2, 'display'],
    ['titleLarge', 2, 'body'], ['titleMedium', 1, 'body'], ['titleSmall', 0, 'label'], ['bodyLarge', 1, 'body'], ['bodyMedium', 0, 'body'], ['bodySmall', -1, 'body'], ['labelLarge', 0, 'label'], ['labelMedium', -1, 'label'], ['labelSmall', -1, 'label']];
  const text = roles.map(([role, n, kind]) => [role, style(n, kind)]).filter(([, s]) => s);
  L.push('ColorScheme _dkScheme() => ' + mainScheme + ';', '');
  if (both) L.push(`ColorScheme _dkScheme${m.alt.scheme[0].toUpperCase() + m.alt.scheme.slice(1)}() => ${scheme(altClass, m.alt.colours, m.alt.scheme) || '_dkScheme()'};`, '');
  if (text.length) L.push('TextTheme _dkText(bool phone) => TextTheme(', ...text.map(([role, s]) => `  ${role}: ${s},`), ');', '');
  L.push('/// The look as a Material 3 theme. phone: true uses the phone type sizes (false for tablets, desktop and web).');
  if (both) L.push(`ThemeData dkTheme({Brightness brightness = Brightness.${m.scheme}, bool phone = true}) {`, `  final scheme = brightness == Brightness.${m.scheme} ? _dkScheme() : _dkScheme${m.alt.scheme[0].toUpperCase() + m.alt.scheme.slice(1)}();`);
  else L.push('ThemeData dkTheme({bool phone = true}) {', '  final scheme = _dkScheme();');
  L.push('  return ThemeData(', '    useMaterial3: true,', '    colorScheme: scheme,', '    scaffoldBackgroundColor: scheme.surface,', '    dividerColor: scheme.outlineVariant,');
  if (text.length) L.push('    textTheme: _dkText(phone).apply(bodyColor: scheme.onSurface, displayColor: scheme.onSurface),');
  L.push('  );', '}');
  return L.join('\n') + '\n';
}

// ---------------------------------------------------------------- Jetpack Compose

const kt = (n) => { const s = fmt(n); return s.startsWith('-') ? `(${s})` : s; };
const ktStr = (s) => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\$/g, '\\$')}"`;

function writeCompose(m, o) {
  const both = o.both && !!m.alt;
  const altObj = both ? `DkColors${m.alt.scheme[0].toUpperCase()}${m.alt.scheme.slice(1)}` : null;
  const L = headerLines(m, 'compose').map((l) => '// ' + l);
  L.push('// Sizes: dp for space and radii, sp for type (1 CSS px = 1 dp). Type sizes come twice: desktop and phone (…Phone).');
  const fonts = fontSourceNote(m);
  if (fonts) L.push(`// ${fonts} Add them under res/font (or the Google Fonts provider) and set them in DkFonts.`);
  L.push('package com.example.designkaro // change to your app\'s package', '',
    'import androidx.compose.animation.core.CubicBezierEasing', 'import androidx.compose.foundation.isSystemInDarkTheme', 'import androidx.compose.material3.ColorScheme',
    'import androidx.compose.material3.MaterialTheme', 'import androidx.compose.material3.Typography', 'import androidx.compose.material3.darkColorScheme', 'import androidx.compose.material3.lightColorScheme',
    'import androidx.compose.runtime.Composable', 'import androidx.compose.ui.graphics.Color', 'import androidx.compose.ui.text.TextStyle', 'import androidx.compose.ui.text.font.FontFamily',
    'import androidx.compose.ui.text.font.FontWeight', 'import androidx.compose.ui.unit.dp', 'import androidx.compose.ui.unit.em', 'import androidx.compose.ui.unit.sp', '');
  const colourObj = (name, list) => {
    const u = uniqueNames();
    L.push(`object ${name} {`);
    for (const t of list) L.push(`    val ${u(ident(t.name, { pascal: true }))} = Color(${argbOf(t.col)}) // ${t.name}`);
    L.push('}', '');
  };
  colourObj('DkColors', kinds(m, 'colour'));
  if (both) colourObj(altObj, m.alt.colours);
  const fontsT = kinds(m, 'font'), weights = kinds(m, 'weight');
  L.push('object DkFonts {');
  for (const t of fontsT) {
    const id = ident(t.name, { strip: 'font', pascal: true });
    const generic = t.generic === 'serif' ? 'FontFamily.Serif' : t.generic === 'monospace' ? 'FontFamily.Monospace' : 'FontFamily.SansSerif';
    L.push(`    const val ${id}Name = ${ktStr(t.primary || t.generic)}`, `    val ${id}: FontFamily = ${generic} // replace with FontFamily(Font(R.font.…)) once the font is added`);
  }
  for (const t of weights) L.push(`    val ${ident(t.name, { pascal: true })} = FontWeight(${t.n})`);
  L.push('}', '');
  const typeT = kinds(m, 'type'), lead = kinds(m, 'leading'), track = kinds(m, 'tracking').filter((t) => t.em !== null);
  L.push('object DkType {');
  for (const t of typeT) L.push(`    val ${ident(t.name, { pascal: true })} = ${kt(t.desktop)}.sp`, `    val ${ident(t.name, { pascal: true })}Phone = ${kt(t.phone)}.sp`);
  for (const t of lead) L.push(`    val ${ident(t.name, { pascal: true })} = ${kt(t.n)}.em // line height as a multiple of the font size`);
  for (const t of track) L.push(`    val ${ident(t.name, { pascal: true })} = ${kt(t.em)}.em`);
  L.push('}', '');
  if (kinds(m, 'space').length) {
    L.push('object DkSpace {');
    for (const t of kinds(m, 'space')) { const id = ident(t.name, { strip: 'space', pascal: true }); L.push(`    val ${id} = ${kt(t.desktop)}.dp`); if (t.fluid) L.push(`    val ${id}Phone = ${kt(t.phone)}.dp`); }
    L.push('}', '');
  }
  if (kinds(m, 'radius').length) {
    L.push('object DkRadius {');
    for (const t of kinds(m, 'radius')) L.push(`    val ${ident(t.name, { strip: 'radius', pascal: true })} = ${kt(t.desktop)}.dp`);
    L.push('}', '');
  }
  const dur = kinds(m, 'duration'), ease = kinds(m, 'easing').filter((t) => t.bezier);
  if (dur.length || ease.length) {
    L.push('object DkMotion {');
    for (const t of dur) L.push(`    const val ${ident(t.name, { pascal: true })} = ${Math.round(t.ms)} // ms`);
    for (const t of ease) L.push(`    val ${ident(t.name, { pascal: true })} = CubicBezierEasing(${t.bezier.map((x) => `${fmt(x, 3)}f`).join(', ')})`);
    L.push('}', '');
  }
  const scheme = (obj, list, dark) => {
    const r = (k) => { const t = roleIn(list, k); return t ? `${obj}.${ident(t.name, { pascal: true })}` : null; };
    if (!r('accent')) return null;
    const pairs = [['primary', 'accent'], ['onPrimary', 'onAccent'], ['secondary', 'band'], ['onSecondary', 'onBand'], ['background', 'bg'], ['onBackground', 'text'], ['surface', 'bg'], ['onSurface', 'text'],
      ['surfaceVariant', 'bg2'], ['onSurfaceVariant', 'text2'], ['surfaceContainerLowest', 'bg'], ['surfaceContainerLow', 'bg2'], ['surfaceContainer', 'bg2'], ['surfaceContainerHigh', 'bg3'], ['surfaceContainerHighest', 'bg3'],
      ['outline', 'line2'], ['outlineVariant', 'line']].map(([p, k]) => [p, r(k)]).filter(([, v]) => v);
    return `${dark ? 'darkColorScheme' : 'lightColorScheme'}(\n${pairs.map(([p, v]) => `    ${p} = ${v},`).join('\n')}\n)`;
  };
  const main = scheme('DkColors', kinds(m, 'colour'), m.scheme === 'dark');
  if (!main) { L.push('// No accent or primary colour was found, so there is no colour scheme: use DkColors in your own theme.'); return L.join('\n') + '\n'; }
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  L.push(`val Dk${cap(m.scheme)}Colors: ColorScheme = ${main}`, '');
  if (both) L.push(`val Dk${cap(m.alt.scheme)}Colors: ColorScheme = ${scheme(altObj, m.alt.colours, m.alt.scheme === 'dark')}`, '');
  const st = steps(m), f = (k) => byName(m, FONT_ROLE[k]), w = (k) => byName(m, WEIGHT_ROLE[k]), ld = (k) => byName(m, LEADING_ROLE[k]);
  const tr = byName(m, ['tracking-display', 'letter-spacing-heading']);
  const style = (n, kind) => {
    const t = st[n]; if (!t) return null;
    const fam = kind === 'display' ? f('display') || f('body') : kind === 'label' ? f('ui') || f('body') : f('body');
    const wt = kind === 'display' ? w('display') : kind === 'label' ? w('strong') || w('body') : w('body');
    const lh = kind === 'display' ? ld('display') : ld('body');
    const bits = [];
    if (fam) bits.push(`fontFamily = DkFonts.${ident(fam.name, { strip: 'font', pascal: true })}`);
    if (wt) bits.push(`fontWeight = DkFonts.${ident(wt.name, { pascal: true })}`);
    bits.push(`fontSize = if (phone) DkType.${ident(t.name, { pascal: true })}Phone else DkType.${ident(t.name, { pascal: true })}`);
    if (lh) bits.push(`lineHeight = DkType.${ident(lh.name, { pascal: true })}`);
    if (kind === 'display' && tr && tr.em !== null) bits.push(`letterSpacing = DkType.${ident(tr.name, { pascal: true })}`);
    return `TextStyle(${bits.join(', ')})`;
  };
  const roles = [['displayLarge', 6, 'display'], ['displayMedium', 5, 'display'], ['displaySmall', 4, 'display'], ['headlineLarge', 4, 'display'], ['headlineMedium', 3, 'display'], ['headlineSmall', 2, 'display'],
    ['titleLarge', 2, 'body'], ['titleMedium', 1, 'body'], ['titleSmall', 0, 'label'], ['bodyLarge', 1, 'body'], ['bodyMedium', 0, 'body'], ['bodySmall', -1, 'body'], ['labelLarge', 0, 'label'], ['labelMedium', -1, 'label'], ['labelSmall', -1, 'label']];
  const text = roles.map(([role, n, kind]) => [role, style(n, kind)]).filter(([, s]) => s);
  L.push('/** phone = true uses the phone type sizes (false for tablets and large screens). */', 'fun dkTypography(phone: Boolean = true): Typography = Typography(', ...text.map(([role, s]) => `    ${role} = ${s},`), ')', '');
  if (both) {
    L.push('@Composable', 'fun DkTheme(darkTheme: Boolean = isSystemInDarkTheme(), phone: Boolean = true, content: @Composable () -> Unit) {',
      '    MaterialTheme(colorScheme = if (darkTheme) DkDarkColors else DkLightColors, typography = dkTypography(phone), content = content)', '}');
  } else {
    L.push('@Composable', 'fun DkTheme(phone: Boolean = true, content: @Composable () -> Unit) {',
      `    MaterialTheme(colorScheme = Dk${cap(m.scheme)}Colors, typography = dkTypography(phone), content = content)`, '}');
  }
  return L.join('\n') + '\n';
}

// ---------------------------------------------------------------- SwiftUI

const SWIFT_WEIGHT = { 100: 'ultraLight', 200: 'thin', 300: 'light', 400: 'regular', 500: 'medium', 600: 'semibold', 700: 'bold', 800: 'heavy', 900: 'black' };
const swiftColour = (col) => `Color(red: ${fmt(byte(col.rgb[0]) / 255, 4)}, green: ${fmt(byte(col.rgb[1]) / 255, 4)}, blue: ${fmt(byte(col.rgb[2]) / 255, 4)}${col.alpha < 1 ? `, opacity: ${fmt(col.alpha, 3)}` : ''})`;

function writeSwiftUI(m, o) {
  const both = o.both && !!m.alt;
  const L = headerLines(m, 'swiftui').map((l) => '// ' + l);
  L.push('// Sizes are points (1 CSS px = 1 pt). Type sizes come twice: desktop and phone (…Phone).');
  const fonts = fontSourceNote(m);
  if (fonts) L.push(`// ${fonts} Add the font files to the app (UIAppFonts in Info.plist); Font.custom falls back to the system font if one is missing.`);
  L.push('', 'import SwiftUI', '');
  if (both) {
    L.push('#if canImport(UIKit)', 'import UIKit', 'private func dkAdaptive(light: Color, dark: Color) -> Color {',
      '    Color(uiColor: UIColor { $0.userInterfaceStyle == .dark ? UIColor(dark) : UIColor(light) })', '}',
      '#elseif canImport(AppKit)', 'import AppKit', 'private func dkAdaptive(light: Color, dark: Color) -> Color {',
      '    Color(nsColor: NSColor(name: nil) { $0.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua ? NSColor(dark) : NSColor(light) })', '}', '#endif', '');
  }
  const u = uniqueNames();
  L.push('enum DkColor {');
  const altBy = new Map((m.alt?.colours || []).map((t) => [t.name, t]));
  for (const t of kinds(m, 'colour')) {
    const id = u(ident(t.name));
    const other = both && altBy.get(t.name);
    if (other) {
      const light = m.scheme === 'light' ? t : other, dark = m.scheme === 'light' ? other : t;
      L.push(`    static let ${id} = dkAdaptive(light: ${swiftColour(light.col)}, dark: ${swiftColour(dark.col)}) // ${t.name}`);
    } else L.push(`    static let ${id} = ${swiftColour(t.col)} // ${t.name}`);
  }
  L.push('}', '');
  const st = steps(m);
  const typeT = kinds(m, 'type'), lead = kinds(m, 'leading'), track = kinds(m, 'tracking').filter((t) => t.em !== null);
  if (typeT.length || lead.length || track.length) {
    L.push('enum DkType {');
    for (const t of typeT) L.push(`    static let ${ident(t.name)}: CGFloat = ${fmt(t.desktop)}`, `    static let ${ident(t.name)}Phone: CGFloat = ${fmt(t.phone)}`);
    for (const t of lead) L.push(`    static let ${ident(t.name)}: CGFloat = ${fmt(t.n)} // line height as a multiple of the size: .lineSpacing((this - 1) * size)`);
    for (const t of track) L.push(`    static let ${ident(t.name)}: CGFloat = ${t.em} // em: .tracking(this * size)`);
    L.push('}', '');
  }
  const fontsT = kinds(m, 'font');
  if (fontsT.length) {
    const relative = { display: '.largeTitle', body: '.body', ui: '.body', mono: '.body' };
    L.push('enum DkFont {');
    for (const t of fontsT) {
      const id = ident(t.name, { strip: 'font' });
      const role = Object.entries(FONT_ROLE).find(([, names]) => names[0] === t.name)?.[0];
      const wt = role === 'display' ? byName(m, WEIGHT_ROLE.display) : role === 'ui' ? byName(m, WEIGHT_ROLE.strong) : byName(m, WEIGHT_ROLE.body);
      const weight = wt ? `.weight(.${SWIFT_WEIGHT[Math.min(900, Math.max(100, Math.round(wt.n / 100) * 100))]})` : '';
      if (!ownFont(m, t) || !t.primary) {
        // A system stack: the platform's own face in the same spirit.
        const design = t.generic === 'monospace' ? '.monospaced' : t.generic === 'serif' ? '.serif' : '.default';
        L.push(`    static func ${id}(_ size: CGFloat) -> Font { .system(size: size, design: ${design})${weight} } // the system face`);
        continue;
      }
      L.push(`    static let ${id}Name = "${String(t.primary).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`,
        `    static func ${id}(_ size: CGFloat, relativeTo style: Font.TextStyle = ${relative[role] || '.body'}) -> Font {`,
        `        .custom(${id}Name, size: size, relativeTo: style)${weight}`, '    }');
    }
    L.push('}', '');
  }
  if (kinds(m, 'space').length) {
    L.push('enum DkSpace {');
    for (const t of kinds(m, 'space')) { const id = ident(t.name, { strip: 'space' }); L.push(`    static let ${id}: CGFloat = ${fmt(t.desktop)}`); if (t.fluid) L.push(`    static let ${id}Phone: CGFloat = ${fmt(t.phone)}`); }
    L.push('}', '');
  }
  if (kinds(m, 'radius').length) {
    L.push('enum DkRadius {');
    for (const t of kinds(m, 'radius')) L.push(`    static let ${ident(t.name, { strip: 'radius' })}: CGFloat = ${fmt(t.desktop)}`);
    L.push('}', '');
  }
  const dur = kinds(m, 'duration'), ease = kinds(m, 'easing').filter((t) => t.bezier);
  if (dur.length || ease.length) {
    L.push('enum DkMotion {');
    for (const t of dur) L.push(`    static let ${ident(t.name)}: Double = ${fmt(t.ms / 1000, 3)} // seconds`);
    const d = dur[1] || dur[0];
    for (const t of ease) L.push(`    static func ${ident(t.name)}(_ duration: Double${d ? ` = ${fmt(d.ms / 1000, 3)}` : ''}) -> Animation { .timingCurve(${t.bezier.join(', ')}, duration: duration) }`);
    L.push('}', '');
  }
  if (st[0]) L.push('// Example: Text("Menu").font(DkFont.display(DkType.step4Phone)).foregroundStyle(DkColor.text)');
  return L.join('\n') + '\n';
}

// ---------------------------------------------------------------- Android resources

const xmlSafe = (s) => String(s).replace(/--/g, '- -').replace(/&/g, '&amp;').replace(/</g, '&lt;');
function writeAndroid(m, o) {
  const both = o.both && !!m.alt;
  const head = (extra = []) => ['<?xml version="1.0" encoding="utf-8"?>', `<!-- ${xmlSafe(headerLines(m, 'android').join(' '))} -->`, ...extra.map((x) => `<!-- ${xmlSafe(x)} -->`), '<resources>'];
  const colourFile = (list, note) => [...head(note ? [note] : []), ...list.map((t) => `    <color name="dk_${snake(t.name)}">${androidColour(t.col)}</color>`), '</resources>', ''].join('\n');
  const files = [];
  const mainColours = kinds(m, 'colour');
  if (both) {
    const light = m.scheme === 'light' ? mainColours : m.alt.colours, dark = m.scheme === 'light' ? m.alt.colours : mainColours;
    files.push({ path: 'values/dk_colors.xml', text: colourFile(light, 'Light scheme; values-night holds the dark one.') });
    files.push({ path: 'values-night/dk_colors.xml', text: colourFile(dark, 'Dark scheme, used when the phone is in dark mode.') });
  } else files.push({ path: 'values/dk_colors.xml', text: colourFile(mainColours) });
  const fonts = fontSourceNote(m);
  const dimens = (desktop) => {
    const L = head(desktop ? ['Tablets and large screens (600dp and wider): the desktop sizes.'] : ['Phone sizes; values-sw600dp has the larger ones.', ...(fonts ? [fonts + ' Add them under res/font.'] : [])]);
    for (const t of kinds(m, 'type')) if (!desktop || t.fluid) L.push(`    <dimen name="dk_${snake(t.name)}">${fmt(desktop ? t.desktop : t.phone)}sp</dimen>`);
    for (const t of kinds(m, 'space')) if (!desktop || t.fluid) L.push(`    <dimen name="dk_${snake(t.name)}">${fmt(desktop ? t.desktop : t.phone)}dp</dimen>`);
    if (!desktop) {
      for (const t of kinds(m, 'radius')) L.push(`    <dimen name="dk_${snake(t.name)}">${fmt(t.desktop)}dp</dimen>`);
      for (const t of kinds(m, 'leading')) L.push(`    <item name="dk_${snake(t.name)}" format="float" type="dimen">${t.n}</item> <!-- line height = font size x this -->`);
      for (const t of kinds(m, 'tracking').filter((x) => x.em !== null)) L.push(`    <item name="dk_${snake(t.name)}" format="float" type="dimen">${t.em}</item> <!-- android:letterSpacing (em) -->`);
      for (const t of kinds(m, 'duration')) L.push(`    <integer name="dk_${snake(t.name)}">${Math.round(t.ms)}</integer>`);
    }
    L.push('</resources>', '');
    return L.join('\n');
  };
  files.push({ path: 'values/dk_dimens.xml', text: dimens(false) });
  if (kinds(m, 'type').some((t) => t.fluid) || kinds(m, 'space').some((t) => t.fluid)) files.push({ path: 'values-sw600dp/dk_dimens.xml', text: dimens(true) });
  return files;
}

// ---------------------------------------------------------------- render and run

// model + format -> [{ path, text }] (one file for every format but android).
export function render(m, format, opts = {}) {
  const o = { both: !!opts.both, hex: !!opts.hex, prefix: opts.prefix || '', out: opts.out || '' };
  const one = (text) => [{ path: DEFAULT_FILE[format], text }];
  switch (format) {
    case 'css': return one(writeCss(m, o));
    case 'scss': return one(writeSassLike(m, o, false));
    case 'less': return one(writeSassLike(m, o, true));
    case 'tailwind3': return one(writeTailwind3(m, o));
    case 'tailwind4': return one(writeTailwind4(m, o));
    case 'json': return one(writeJson(m, o));
    case 'dtcg': return one(writeDtcg(m, o));
    case 'figma': return one(writeFigma(m, o));
    case 'flutter': return one(writeFlutter(m, o));
    case 'compose': return one(writeCompose(m, o));
    case 'swiftui': return one(writeSwiftUI(m, o));
    case 'android': return writeAndroid(m, o);
    default: throw new Error(`unknown format: ${format}`);
  }
}

const USAGE = `dk tokens <look | tokens.css> --format <format> [--out <file>] [--both] [--hex] [--prefix <p>] [--force]

  The same design in the notation a stack needs. Reads a look (dk looks list) or a site's own
  tokens.css (its :root custom properties; oklch, hex, rgb and hsl colours; a dark or light block in
  @media (prefers-color-scheme), [data-scheme], [data-theme] or .dark is read as the other scheme).

  --format   css        CSS custom properties: every stack a browser renders (the default)
             scss       Sass variables and a $colors map (Bootstrap and other Sass themes: add --hex)
             less       Less variables
             tailwind3  a theme.extend object for tailwind.config.js (Tailwind v3)
             tailwind4  an @theme inline block that maps Tailwind v4 onto the CSS variables
             json       plain JSON: every colour's CSS value and hex, sizes in px for phone and desktop
             dtcg       W3C Design Tokens (DTCG 2025.10, $value / $type): Style Dictionary and design tools
             figma      Tokens Studio for Figma: one file, a token set per colour scheme
             flutter    Dart: colours, fonts, sizes, motion and a Material 3 ThemeData
             compose    Kotlin: colours, sizes, motion, a ColorScheme, Typography and DkTheme
             swiftui    Swift: colours, fonts, sizes and motion
             android    res/values XML: dk_colors.xml and dk_dimens.xml (+ values-night, values-sw600dp)
  --out <f>  write a file instead of printing (android: your res folder; a folder: a default file name)
  --both     include the other colour scheme (dark or light) where the format can hold it
  --hex      css, scss, less: colours as hex instead of oklch()
  --prefix   css, tailwind: put this before every variable name (--dk-bg), for sites that already use
             names like --accent (shadcn/ui does)
  --force    replace a file that exists

  Examples:
    dk tokens clay --format scss --hex --out src/styles/_tokens.scss
    dk tokens css/tokens.css --format tailwind4
    dk tokens ivory --format flutter --both --out lib/theme/dk_tokens.dart
    dk tokens graphite --format android --both --out app/src/main/res`;

export async function run(argv) {
  const args = parseArgs(argv, ['help', 'both', 'hex', 'force']);
  if (args.help || args._[0] === 'help') { console.log(USAGE); return 0; }
  const input = args._[0];
  if (!input) return fail('say what to export: dk tokens <look | path/to/tokens.css> --format <format>   (dk tokens --help)');
  const asked = String(args.format || 'css').toLowerCase();
  const format = ALIASES[asked] || asked;
  if (!FORMATS.includes(format)) return fail(`no format called "${asked}". These exist: ${FORMATS.join(', ')}`);
  if (args.out === true) return fail('--out needs a file name (android: a folder)');
  if (args.prefix === true) return fail('--prefix needs a word, e.g. --prefix dk-');

  let model;
  let path = resolve(input);
  if (existsSync(path) && statSync(path).isDirectory() && existsSync(join(path, 'tokens.css'))) path = join(path, 'tokens.css');
  if (existsSync(path) && statSync(path).isFile()) {
    model = readTokensCss(readFileSync(path, 'utf8'), input);
    if (!model.tokens.length) return fail(`no CSS custom properties in a :root (or html) block of ${input}`);
  } else {
    const looks = loadLooks();
    const look = findLook(looks, input);
    if (!look) return fail(`no look and no file called "${input}". Looks: ${looks.map((l) => l.slug).join(', ')}`);
    model = modelFromLook(look);
  }
  let prefix = args.prefix ? String(args.prefix).replace(/^-+/, '') : '';
  if (prefix && !/[-_]$/.test(prefix)) prefix += '-';
  if (args.both && !model.alt) console.error(c.yellow(`${model.look ? `The look ${model.look.slug}` : input} has one colour scheme, so --both adds nothing.`));
  if (prefix && !['css', 'tailwind3', 'tailwind4'].includes(format)) console.error(c.yellow('--prefix only changes css and tailwind output.'));
  if (args.hex && !['css', 'scss', 'less'].includes(format)) console.error(c.dim('--hex only changes css, scss and less (the other formats already write hex where they need it).'));

  let out = args.out ? resolve(String(args.out)) : null;
  if (out && format !== 'android' && existsSync(out) && statSync(out).isDirectory()) out = join(out, DEFAULT_FILE[format]);
  const files = render(model, format, { both: !!args.both, hex: !!args.hex, prefix, out: out || '' });

  if (!out) {
    if (files.length === 1) process.stdout.write(files[0].text);
    else for (const f of files) process.stdout.write(`<!-- ===== res/${f.path} ===== -->\n${f.text}\n`);
    return 0;
  }
  if (format === 'android' && extname(out)) return fail('for android, --out is your res folder (e.g. app/src/main/res)');
  for (const f of files) {
    const target = format === 'android' ? join(out, f.path) : out;
    if (existsSync(target) && !args.force) { console.log(c.yellow(`kept ${target} (it exists; --force replaces it)`)); continue; }
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, f.text);
    console.log(c.green('wrote ') + target);
  }
  return 0;
}
