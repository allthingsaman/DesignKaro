// Small text helpers shared by the CSS, HTML and JS readers of `dk check`.
// Everything here is forgiving: it never throws on odd input.

// lineOf(offset) -> 1-based line number in `src`.
export function makeLineOf(src) {
  const starts = [0];
  for (let i = 0; i < src.length; i++) if (src.charCodeAt(i) === 10) starts.push(i + 1);
  return (offset) => {
    let lo = 0, hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= offset) lo = mid; else hi = mid - 1;
    }
    return lo + 1;
  };
}

const blank = (s) => s.replace(/[^\n]/g, ' ');

// Index just past a quoted string that starts at `i`. HTML-style (no escapes) when `escapes` is false.
export function skipString(src, i, end = src.length, escapes = true) {
  const q = src[i];
  let j = i + 1;
  while (j < end) {
    const ch = src[j];
    if (escapes && ch === '\\') { j += 2; continue; }
    if (ch === q) return j + 1;
    if (q !== '`' && ch === '\n' && escapes) return j; // unterminated string: stop at the line end
    j++;
  }
  return end;
}

// Index just past the bracket that closes the one at `i` ((, [ or {), skipping strings.
export function matchBracket(src, i, end = src.length) {
  const open = src[i];
  const close = open === '(' ? ')' : open === '[' ? ']' : '}';
  let depth = 0;
  for (let j = i; j < end; j++) {
    const ch = src[j];
    if (ch === '"' || ch === "'" || ch === '`') { j = skipString(src, j, end) - 1; continue; }
    if (ch === open) depth++;
    else if (ch === close && --depth === 0) return j + 1;
  }
  return end;
}

// A copy of `src` (same length) where comments inside [start, end) are spaces (newlines kept).
// CSS comments, plus `//` line comments in SCSS. `url(...)` bodies are left alone.
export function blankCssComments(src, start = 0, end = src.length, scss = false) {
  let out = '';
  let last = start;
  const comments = [];
  let i = start;
  while (i < end) {
    const ch = src[i];
    if (ch === '"' || ch === "'") { i = skipString(src, i, end); continue; }
    if (ch === '/' && src[i + 1] === '*') {
      const close = src.indexOf('*/', i + 2);
      const stop = close === -1 || close + 2 > end ? end : close + 2;
      comments.push({ text: src.slice(i, stop), start: i });
      out += src.slice(last, i) + blank(src.slice(i, stop));
      last = i = stop;
      continue;
    }
    if (scss && ch === '/' && src[i + 1] === '/' && src[i - 1] !== ':') {
      let stop = src.indexOf('\n', i);
      if (stop === -1 || stop > end) stop = end;
      comments.push({ text: src.slice(i, stop), start: i });
      out += src.slice(last, i) + blank(src.slice(i, stop));
      last = i = stop;
      continue;
    }
    if ((ch === 'u' || ch === 'U') && /^url\(/i.test(src.slice(i, i + 4)) && !/[\w-]/.test(src[i - 1] || '')) {
      i = matchBracket(src, i + 3, end);
      continue;
    }
    i++;
  }
  out += src.slice(last, end);
  return { text: src.slice(0, start) + out + src.slice(end), comments };
}

// A copy of `src` (same length) where JS comments inside [start, end) are spaces. Strings and
// template literals are kept. Regex literals are not understood (rare enough to accept).
export function blankJsComments(src, start = 0, end = src.length) {
  let out = '';
  let last = start;
  const comments = [];
  let i = start;
  while (i < end) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === '`') { i = skipString(src, i, end); continue; }
    if (ch === '/' && src[i + 1] === '*') {
      const close = src.indexOf('*/', i + 2);
      const stop = close === -1 || close + 2 > end ? end : close + 2;
      comments.push({ text: src.slice(i, stop), start: i });
      out += src.slice(last, i) + blank(src.slice(i, stop));
      last = i = stop;
      continue;
    }
    if (ch === '/' && src[i + 1] === '/' && src[i - 1] !== ':' && src[i - 1] !== '\\') {
      let stop = src.indexOf('\n', i);
      if (stop === -1 || stop > end) stop = end;
      comments.push({ text: src.slice(i, stop), start: i });
      out += src.slice(last, i) + blank(src.slice(i, stop));
      last = i = stop;
      continue;
    }
    i++;
  }
  out += src.slice(last, end);
  return { text: src.slice(0, start) + out + src.slice(end), comments };
}

// Keep only [start, end) ranges of `src`, everything else becomes spaces (newlines kept), so
// offsets found in the result are offsets in the original file.
export function keepRanges(src, ranges) {
  if (!ranges.length) return blank(src);
  let out = '';
  let pos = 0;
  for (const [a, b] of [...ranges].sort((x, y) => x[0] - y[0])) {
    if (a < pos) continue;
    out += blank(src.slice(pos, a)) + src.slice(a, b);
    pos = b;
  }
  return out + blank(src.slice(pos));
}

const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', rsquo: '’',
  lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', copy: '©', reg: '®', trade: '™', times: '×',
  middot: '·', bull: '•', rarr: '→', larr: '←', star: '☆', starf: '★', check: '✓', thinsp: ' ',
  ensp: ' ', emsp: ' ', zwj: '‍', zwnj: '‌', shy: '', laquo: '«', raquo: '»', euro: '€',
  pound: '£', yen: '¥', cent: '¢', deg: '°', plusmn: '±', frac12: '½', hearts: '♥',
};

// Decode HTML entities in `raw` (found at `offset` in the file). Returns the text and, for every
// character of it, the file offset it came from.
export function decodeWithMap(raw, offset) {
  let text = '';
  const map = [];
  const re = /&(#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);/gi;
  let last = 0;
  let m;
  const push = (s, at) => { for (const ch of s) { text += ch; map.push(at); for (let k = 1; k < ch.length; k++) map.push(at); } };
  while ((m = re.exec(raw))) {
    for (let k = last; k < m.index; k++) { text += raw[k]; map.push(offset + k); }
    const name = m[1];
    let ch = null;
    if (name[0] === '#') {
      const code = name[1] === 'x' || name[1] === 'X' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
      try { ch = String.fromCodePoint(code); } catch { ch = null; }
    } else ch = ENTITIES[name.toLowerCase()] ?? null;
    if (ch === null) { for (let k = m.index; k < re.lastIndex; k++) { text += raw[k]; map.push(offset + k); } }
    else push(ch, offset + m.index);
    last = re.lastIndex;
  }
  for (let k = last; k < raw.length; k++) { text += raw[k]; map.push(offset + k); }
  return { text, map };
}

export const decodeEntities = (raw) => decodeWithMap(raw, 0).text;

export const collapse = (s) => s.replace(/\s+/g, ' ').trim();
