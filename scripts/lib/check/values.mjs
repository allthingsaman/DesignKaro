// Reading CSS values: colours, lengths, font stacks, shadows. No dependencies.
import { matchBracket, skipString } from './text.mjs';

const NAMED_SRC = `aliceblue f0f8ff antiquewhite faebd7 aqua 00ffff aquamarine 7fffd4 azure f0ffff beige f5f5dc
bisque ffe4c4 black 000000 blanchedalmond ffebcd blue 0000ff blueviolet 8a2be2 brown a52a2a burlywood deb887
cadetblue 5f9ea0 chartreuse 7fff00 chocolate d2691e coral ff7f50 cornflowerblue 6495ed cornsilk fff8dc
crimson dc143c cyan 00ffff darkblue 00008b darkcyan 008b8b darkgoldenrod b8860b darkgray a9a9a9
darkgreen 006400 darkgrey a9a9a9 darkkhaki bdb76b darkmagenta 8b008b darkolivegreen 556b2f darkorange ff8c00
darkorchid 9932cc darkred 8b0000 darksalmon e9967a darkseagreen 8fbc8f darkslateblue 483d8b
darkslategray 2f4f4f darkslategrey 2f4f4f darkturquoise 00ced1 darkviolet 9400d3 deeppink ff1493
deepskyblue 00bfff dimgray 696969 dimgrey 696969 dodgerblue 1e90ff firebrick b22222 floralwhite fffaf0
forestgreen 228b22 fuchsia ff00ff gainsboro dcdcdc ghostwhite f8f8ff gold ffd700 goldenrod daa520
gray 808080 green 008000 greenyellow adff2f grey 808080 honeydew f0fff0 hotpink ff69b4 indianred cd5c5c
indigo 4b0082 ivory fffff0 khaki f0e68c lavender e6e6fa lavenderblush fff0f5 lawngreen 7cfc00
lemonchiffon fffacd lightblue add8e6 lightcoral f08080 lightcyan e0ffff lightgoldenrodyellow fafad2
lightgray d3d3d3 lightgreen 90ee90 lightgrey d3d3d3 lightpink ffb6c1 lightsalmon ffa07a
lightseagreen 20b2aa lightskyblue 87cefa lightslategray 778899 lightslategrey 778899 lightsteelblue b0c4de
lightyellow ffffe0 lime 00ff00 limegreen 32cd32 linen faf0e6 magenta ff00ff maroon 800000
mediumaquamarine 66cdaa mediumblue 0000cd mediumorchid ba55d3 mediumpurple 9370db mediumseagreen 3cb371
mediumslateblue 7b68ee mediumspringgreen 00fa9a mediumturquoise 48d1cc mediumvioletred c71585
midnightblue 191970 mintcream f5fffa mistyrose ffe4e1 moccasin ffe4b5 navajowhite ffdead navy 000080
oldlace fdf5e6 olive 808000 olivedrab 6b8e23 orange ffa500 orangered ff4500 orchid da70d6
palegoldenrod eee8aa palegreen 98fb98 paleturquoise afeeee palevioletred db7093 papayawhip ffefd5
peachpuff ffdab9 peru cd853f pink ffc0cb plum dda0dd powderblue b0e0e6 purple 800080 rebeccapurple 663399
red ff0000 rosybrown bc8f8f royalblue 4169e1 saddlebrown 8b4513 salmon fa8072 sandybrown f4a460
seagreen 2e8b57 seashell fff5ee sienna a0522d silver c0c0c0 skyblue 87ceeb slateblue 6a5acd
slategray 708090 slategrey 708090 snow fffafa springgreen 00ff7f steelblue 4682b4 tan d2b48c teal 008080
thistle d8bfd8 tomato ff6347 turquoise 40e0d0 violet ee82ee wheat f5deb3 white ffffff whitesmoke f5f5f5
yellow ffff00 yellowgreen 9acd32`;

export const NAMED = new Map();
{
  const parts = NAMED_SRC.split(/\s+/).filter(Boolean);
  for (let i = 0; i < parts.length; i += 2) NAMED.set(parts[i], parts[i + 1]);
}
const NAMED_RE = new RegExp(`(?<![\\w-])(${[...NAMED.keys()].sort((a, b) => b.length - a.length).join('|')})(?![\\w-])`, 'gi');

// Properties where a bare word can be a colour name.
export const COLOUR_PROPS = /^(color|background(-color)?|border(-(top|right|bottom|left|block|inline)(-(start|end))?)?(-color)?|outline(-color)?|box-shadow|text-shadow|fill|stroke|caret-color|accent-color|text-decoration(-color)?|text-emphasis(-color)?|column-rule(-color)?|stop-color|flood-color|lighting-color|scrollbar-color|filter|-webkit-text-fill-color|-webkit-text-stroke(-color)?|text-stroke(-color)?)$/i;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const num = (s, scale = 1) => {
  s = s.trim();
  if (s === 'none') return 0;
  if (s.endsWith('%')) return (parseFloat(s) / 100) * scale;
  return parseFloat(s);
};
const angle = (s) => {
  s = s.trim();
  const v = parseFloat(s);
  if (s.endsWith('turn')) return v * 360;
  if (s.endsWith('grad')) return v * 0.9;
  if (s.endsWith('rad')) return (v * 180) / Math.PI;
  return v;
};

function hexToRgba(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
  if (h.length !== 6 && h.length !== 8) return null;
  const n = (k) => parseInt(h.slice(k, k + 2), 16);
  return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255) };
}

function oklabToRgb(L, A, B) {
  const l_ = L + 0.3963377774 * A + 0.2158037573 * B;
  const m_ = L - 0.1055613458 * A - 0.0638541728 * B;
  const s_ = L - 0.0894841775 * A - 1.291485548 * B;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const gam = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
  const [r, g, b] = lin.map((x) => Math.round(clamp01(gam(x)) * 255));
  return { r, g, b };
}

// Parse one colour token -> {r,g,b,a} or null (unknown or computed from variables).
export function parseColour(str) {
  if (!str) return null;
  const s = str.trim().toLowerCase();
  if (s.startsWith('#')) return hexToRgba(s);
  if (NAMED.has(s)) return hexToRgba(NAMED.get(s));
  const m = /^([a-z]+)\((.*)\)$/s.exec(s);
  if (!m || /var\(|calc\(|from\s/.test(m[2])) return null;
  const fn = m[1];
  let [main, alpha] = m[2].split('/');
  let parts = main.includes(',') ? main.split(',') : main.trim().split(/\s+/);
  if (main.includes(',') && parts.length === 4 && alpha === undefined) { alpha = parts[3]; parts = parts.slice(0, 3); }
  const a = alpha === undefined ? 1 : clamp01(num(alpha, 1));
  if (parts.length < 3) return null;
  try {
    if (fn === 'rgb' || fn === 'rgba') {
      const [r, g, b] = parts.map((p) => Math.round(p.trim().endsWith('%') ? num(p, 255) : parseFloat(p)));
      if ([r, g, b].some(Number.isNaN)) return null;
      return { r, g, b, a };
    }
    if (fn === 'hsl' || fn === 'hsla') {
      const h = angle(parts[0]);
      const sat = clamp01(parseFloat(parts[1]) / 100);
      const lig = clamp01(parseFloat(parts[2]) / 100);
      if ([h, sat, lig].some(Number.isNaN)) return null;
      return { ...hslToRgb(h, sat, lig), a };
    }
    if (fn === 'oklch') {
      const L = parts[0].trim().endsWith('%') ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]);
      const C = parts[1].trim().endsWith('%') ? (parseFloat(parts[1]) / 100) * 0.4 : parseFloat(parts[1]);
      const H = (angle(parts[2]) * Math.PI) / 180;
      if ([L, C, H].some(Number.isNaN)) return null;
      return { ...oklabToRgb(L, C * Math.cos(H), C * Math.sin(H)), a };
    }
    if (fn === 'oklab') {
      const L = parts[0].trim().endsWith('%') ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]);
      const A = parseFloat(parts[1]), B = parseFloat(parts[2]);
      if ([L, A, B].some(Number.isNaN)) return null;
      return { ...oklabToRgb(L, A, B), a };
    }
  } catch { return null; }
  return null;
}

export function rgbToHsl({ r, g, b }) {
  const R = r / 255, G = g / 255, B = b / 255;
  const max = Math.max(R, G, B), min = Math.min(R, G, B);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h;
  if (max === R) h = 60 * (((G - B) / d) % 6);
  else if (max === G) h = 60 * ((B - R) / d + 2);
  else h = 60 * ((R - G) / d + 4);
  return { h: (h + 360) % 360, s, l };
}

export function luminance({ r, g, b }) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

// A colour with real hue (not grey, not near-black or near-white).
export function isSaturated(col, minS = 0.35) {
  if (!col || col.a < 0.15) return false;
  const { s, l } = rgbToHsl(col);
  return s >= minS && l >= 0.18 && l <= 0.88;
}

export const colourKey = (col) => (col ? `${col.r},${col.g},${col.b}` : null);
export const toHex = (col) => '#' + [col.r, col.g, col.b].map((v) => v.toString(16).padStart(2, '0')).join('');

// Replace strings and url(...) in a CSS value with spaces (same length), so words inside them
// (font names, data URIs) are never read as colours.
export function maskValue(v) {
  let out = '';
  let i = 0;
  while (i < v.length) {
    const ch = v[i];
    if (ch === '"' || ch === "'") { const j = skipString(v, i); out += ' '.repeat(j - i); i = j; continue; }
    if (/^url\(/i.test(v.slice(i, i + 4)) && !/[\w-]/.test(v[i - 1] || '')) { const j = matchBracket(v, i + 3); out += ' '.repeat(j - i); i = j; continue; }
    out += ch; i++;
  }
  return out;
}

const FN_RE = /(?<![\w-])(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(/gi;

// Every literal colour in a CSS value: [{ text, index, colour, derived }]. `derived` is true for a
// colour function built from variables (rgb(var(--x) / .5)), which is a token use, not a literal.
export function findColours(value, prop = '') {
  const v = maskValue(value);
  const found = [];
  const taken = [];
  let m;
  const fnRe = new RegExp(FN_RE.source, 'gi');
  while ((m = fnRe.exec(v))) {
    const open = m.index + m[0].length - 1;
    const close = matchBracket(v, open);
    fnRe.lastIndex = close;
    const text = v.slice(m.index, close);
    const fn = m[1].toLowerCase();
    taken.push([m.index, close]);
    if (fn === 'color-mix' || fn === 'light-dark') {
      // a mix that uses a token is derived; literal colours inside a light-dark() pair are literals
      if (fn === 'color-mix' && /var\(/.test(text)) continue;
      const inner = findColours(text.slice(fn.length + 1, -1), 'color');
      for (const f of inner) found.push({ ...f, index: m.index + fn.length + 1 + f.index });
      continue;
    }
    const derived = /var\(|\bfrom\b|calc\(|\$/.test(text);
    found.push({ text, index: m.index, colour: derived ? null : parseColour(text), derived });
  }
  const inTaken = (i) => taken.some(([a, b]) => i >= a && i < b);
  const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;
  while ((m = HEX.exec(v))) {
    if (inTaken(m.index)) continue;
    if (/[\w-]/.test(v[m.index - 1] || '')) continue; // #{$scss}
    found.push({ text: m[0], index: m.index, colour: parseColour(m[0]), derived: false });
  }
  if (!prop || COLOUR_PROPS.test(prop) || prop.startsWith('--') || prop.startsWith('$')) {
    const namedRe = new RegExp(NAMED_RE.source, 'gi');
    while ((m = namedRe.exec(v))) {
      if (inTaken(m.index)) continue;
      // not part of var(--name), not a font or animation name
      const before = v.slice(Math.max(0, m.index - 6), m.index);
      if (/var\(\s*$|--$/.test(before)) continue;
      found.push({ text: m[0], index: m.index, colour: parseColour(m[0]), derived: false });
    }
  }
  return found.sort((a, b) => a.index - b.index);
}

// Split at top-level separators (commas by default), outside brackets and strings.
export function splitTop(value, sep = ',') {
  const out = [];
  let depth = 0, last = 0;
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (ch === '"' || ch === "'") { i = skipString(value, i) - 1; continue; }
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    else if (depth === 0 && (sep === ' ' ? /\s/.test(ch) : ch === sep)) { out.push(value.slice(last, i)); last = i + 1; }
  }
  out.push(value.slice(last));
  return out.map((s) => s.trim()).filter((s) => s.length);
}

// A CSS length in px (rem/em at 16px unless `base` says otherwise). null when unknown.
export function toPx(str, base = 16) {
  if (str == null) return null;
  const s = String(str).trim().toLowerCase();
  if (s === '0') return 0;
  const m = /^(-?[\d.]+)(px|rem|em|pt|%)?$/.exec(s);
  if (!m) return null;
  const v = parseFloat(m[1]);
  switch (m[2]) {
    case 'rem': return v * base;
    case 'em': return v * 16;
    case 'pt': return (v * 4) / 3;
    case '%': return null;
    case 'px': return v;
    default: return v === 0 ? 0 : null;
  }
}

// The smallest size a font-size value can reach, in px (clamp/min use their smallest literal).
export function minFontPx(value, base = 16) {
  const v = value.trim().toLowerCase();
  const KEY = { 'xx-small': 9, 'x-small': 10, small: 13, medium: 16, large: 18, 'x-large': 24, 'xx-large': 32 };
  if (KEY[v]) return KEY[v];
  const fn = /^(clamp|min|max)\((.*)\)$/s.exec(v);
  if (fn) {
    const args = splitTop(fn[2]);
    if (fn[1] === 'clamp') return minFontPx(args[0], base);
    if (fn[1] === 'max') { const xs = args.map((a) => minFontPx(a, base)).filter((x) => x != null); return xs.length ? Math.max(...xs) : null; }
    const xs = args.map((a) => minFontPx(a, base)).filter((x) => x != null);
    return xs.length ? Math.min(...xs) : null;
  }
  return toPx(v, base);
}

const GENERIC_FAMILIES = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif',
  'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'math', 'emoji', 'fangsong', '-apple-system', 'blinkmacsystemfont',
  'inherit', 'initial', 'unset', 'revert', 'revert-layer', 'none']);
export const isGenericFamily = (f) => GENERIC_FAMILIES.has(f.toLowerCase());

const SYSTEM_FAMILIES = new Set(['segoe ui', 'helvetica neue', 'helvetica', 'arial', 'sfmono-regular', 'sf mono',
  'menlo', 'monaco', 'consolas', 'liberation mono', 'courier new', 'courier', 'apple color emoji', 'segoe ui emoji',
  'segoe ui symbol', 'noto color emoji', 'cascadia code', 'dejavu sans mono', 'lucida console']);
export const isSystemFamily = (f) => SYSTEM_FAMILIES.has(f.toLowerCase());

const ICON_FAMILY = /font ?awesome|material (icons|symbols)|bootstrap-icons|remixicon|icomoon|ionicons|feather|glyphicons|dashicons|tabler-icons|phosphor/i;
export const isIconFamily = (f) => ICON_FAMILY.test(f);

export const isMonoFamily = (f) => /mono|code|consolas|menlo|courier|monaco/i.test(f);

// "Fraunces", Georgia, serif -> ['Fraunces', 'Georgia', 'serif']
export function parseFamilies(value) {
  return splitTop(value).map((f) => f.trim().replace(/^['"]|['"]$/g, '').replace(/\s+/g, ' ')).filter(Boolean);
}

// The family part of a `font` shorthand, or null.
export function fontShorthandFamily(value) {
  const v = value.trim();
  if (/^(inherit|initial|unset|revert|caption|icon|menu|message-box|small-caption|status-bar)$/i.test(v)) return null;
  // the family list follows the size (with optional /line-height)
  const m = /(?:^|\s)(?:[\d.]+(?:px|rem|em|pt|%|vw|vh)|xx-small|x-small|small|medium|large|x-large|xx-large|smaller|larger|var\([^)]*\)|clamp\([^)]*\)|calc\([^)]*\))(?:\s*\/\s*\S+)?\s+(.+)$/i.exec(v);
  return m ? m[1] : null;
}

// The faces every generator reaches for (2024 to 2026). Families are matched whole; a family name
// listed as a prefix (IBM Plex, Cormorant, Crimson, DM, Instrument, Geist, Space) covers its cuts.
export const AI_FACES = ['Inter', 'Roboto', 'Poppins', 'Montserrat', 'Open Sans', 'Lato', 'Nunito', 'Raleway', 'Sora', 'Urbanist',
  'Space Grotesk', 'Space Mono', 'DM Sans', 'DM Serif Display', 'DM Serif Text', 'DM Mono', 'Plus Jakarta Sans', 'Outfit', 'Geist',
  'Geist Mono', 'Playfair Display', 'Playfair', 'Instrument Serif', 'Instrument Sans', 'Fraunces', 'Cormorant', 'Cormorant Garamond',
  'Lora', 'Crimson Text', 'Crimson Pro', 'Newsreader', 'Syne', 'IBM Plex Sans', 'IBM Plex Serif', 'IBM Plex Mono'];
const AI_FACE_SET = new Map(AI_FACES.map((f) => [f.toLowerCase(), f]));
const AI_FACE_FAMILY = /^(ibm plex|cormorant|crimson|playfair|instrument|geist|space|dm|inter)\b/;
// "Inter var", "Inter Variable", "IBM Plex Sans Condensed" -> the listed face
export function aiFace(family) {
  const f = family.toLowerCase().replace(/\s+(var|variable|vf)$/i, '').replace(/variable$/i, '').trim();
  if (AI_FACE_SET.has(f)) return AI_FACE_SET.get(f);
  const fam = AI_FACE_FAMILY.exec(f);
  if (fam && !/^inter\b/.test(f)) return AI_FACES.find((x) => f.startsWith(x.toLowerCase())) || family;
  return /^inter (display|tight)$/.test(f) ? 'Inter' : null;
}

// Shadow layers -> [{ blurPx, colour, colourText, inset }]
export function parseShadows(value) {
  const out = [];
  for (const layer of splitTop(value)) {
    if (/^none$/i.test(layer)) continue;
    const cols = findColours(layer, 'box-shadow');
    let rest = layer;
    for (const c of cols) rest = rest.replace(c.text, ' ');
    const lengths = splitTop(rest, ' ').filter((t) => /^-?[\d.]+(px|rem|em)?$/i.test(t));
    const blur = lengths.length >= 3 ? toPx(lengths[2]) : 0;
    out.push({ blurPx: blur ?? 0, colour: cols[0]?.colour ?? null, colourText: cols[0]?.text ?? null, derived: cols[0]?.derived, inset: /\binset\b/i.test(layer), text: layer, hasVar: /var\(/.test(layer) });
  }
  return out;
}

export const MOTION_EASE_OVERSHOOT = (v) => {
  const out = [];
  const re = /cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/gi;
  let m;
  while ((m = re.exec(v))) {
    const y1 = parseFloat(m[2]), y2 = parseFloat(m[4]);
    if (y1 > 1 || y1 < 0 || y2 > 1 || y2 < 0) out.push({ text: m[0], index: m.index });
  }
  return out;
};

// Durations in a transition/animation value, in ms.
export function durationsMs(value) {
  const out = [];
  const re = /(?<![\w.-])(\d*\.?\d+)(ms|s)(?![\w-])/gi;
  let m;
  while ((m = re.exec(value))) out.push(m[2].toLowerCase() === 's' ? parseFloat(m[1]) * 1000 : parseFloat(m[1]));
  return out;
}
