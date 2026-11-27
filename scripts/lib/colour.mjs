// Colour maths for the looks: OKLCH to sRGB, WCAG relative luminance and contrast.

// 'oklch(96.5% 0.012 85)' or 'oklch(0.965 0.012 85 / 0.5)' -> { l, c, h, alpha }
export function parseOklch(text) {
  const m = /oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+%?))?\s*\)/i.exec(text);
  if (!m) throw new Error(`not an oklch() colour: ${text}`);
  const l = m[2] ? Number(m[1]) / 100 : Number(m[1]);
  const alpha = m[5] === undefined ? 1 : m[5].endsWith('%') ? Number(m[5].slice(0, -1)) / 100 : Number(m[5]);
  return { l, c: Number(m[3]), h: Number(m[4]), alpha };
}

// OKLCH -> linear-light sRGB, clamped to the displayable range.
export function oklchToLinear({ l, c, h }) {
  const hr = (h * Math.PI) / 180;
  const a = c * Math.cos(hr), b = c * Math.sin(hr);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const L = l_ ** 3, M = m_ ** 3, S = s_ ** 3;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  return [
    clamp(4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S),
    clamp(-1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S),
    clamp(-0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S),
  ];
}

const encode = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);

// OKLCH -> '#rrggbb' (for places that need a hex, such as <meta name="theme-color">).
export function oklchToHex(text) {
  return '#' + oklchToLinear(parseOklch(text)).map((x) => Math.round(encode(x) * 255).toString(16).padStart(2, '0')).join('');
}

export function luminance(text) {
  const [r, g, b] = oklchToLinear(parseOklch(text));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// The pairs a palette must pass, with the WCAG level each needs.
export const PAIRS = [
  ['text', 'bg', 4.5], ['text', 'bg2', 4.5], ['text', 'bg3', 4.5],
  ['text2', 'bg', 4.5], ['text2', 'bg2', 4.5],
  ['text3', 'bg', 4.5], ['text3', 'bg2', 4.5],
  ['accent', 'bg', 4.5], ['accent', 'bg2', 3],
  ['onAccent', 'accent', 4.5], ['onBand', 'band', 4.5],
  ['line2', 'bg', 3],
];

export function auditPalette(p) {
  return PAIRS.map(([fg, bg, need]) => ({ fg, bg, need, ratio: contrast(p[fg], p[bg]) }))
    .map((r) => ({ ...r, ok: r.ratio >= r.need }));
}
