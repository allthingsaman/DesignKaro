// A small, forgiving HTML reader for `dk check`, also used for the markup in JSX/TSX, Vue, Svelte and
// Astro files ("as far as plain text matching allows"). It never throws.
//
// parseHtml(src, { mode: 'html'|'jsx'|'vue'|'svelte'|'astro', start, end, lineOf }) -> { root, elements }
// element: { type: 'el', tag, attrs: {name: value}, dyn: Set(attr names holding an expression),
//            children, parent, start, end, line, rawStart?, rawEnd?, dynamic (has {expressions}) }
// text:    { type: 'text', text (raw), start, line, parent }
import { makeLineOf, skipString, matchBracket, decodeWithMap, collapse } from './text.mjs';

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style']);
const RCDATA = new Set(['textarea', 'title']);
const CLOSES_P = new Set(['address', 'article', 'aside', 'blockquote', 'details', 'dialog', 'div', 'dl', 'fieldset',
  'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hgroup', 'hr', 'main',
  'menu', 'nav', 'ol', 'p', 'pre', 'section', 'table', 'ul']);
const INLINE = new Set(['a', 'abbr', 'b', 'bdi', 'bdo', 'cite', 'code', 'data', 'dfn', 'em', 'i', 'kbd', 'mark', 'q',
  's', 'samp', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'var', 'label', 'font']);

const KNOWN_HTML = new Set(`html head body title meta link style script noscript base template slot main header footer nav section
article aside h1 h2 h3 h4 h5 h6 hgroup p div span a em strong b i u s small mark abbr cite code pre kbd samp var sub sup q
blockquote br hr wbr img picture source video audio track iframe embed object param canvas svg math map area figure figcaption
ul ol li dl dt dd table caption thead tbody tfoot tr th td col colgroup form fieldset legend label input button select option
optgroup textarea datalist output progress meter details summary dialog menu time data address bdi bdo del ins ruby rt rp search
center font marquee frame frameset acronym big tt strike portal`.split(/\s+/));

const KEYWORD_BEFORE_JSX = /(?:^|[^\w$])(return|yield|await|default|case|else|do|in|of|typeof|void|=>)\s*$/;

// In JSX, is the `<` at i the start of a tag (and not a comparison or a TypeScript generic)?
function jsxTagStart(src, i, start) {
  const next = src[i + 1];
  if (!next || !/[A-Za-z>]/.test(next)) return false;
  let j = i - 1;
  while (j >= start && /\s/.test(src[j])) j--;
  if (j < start) return true;
  const p = src[j];
  if (/[(=?:,[{}>&|;!+\-*%~^]/.test(p)) {
    if (p === '>' && src[j - 1] === '=') return true; // =>
    return true;
  }
  if (/[\w$)\]]/.test(p)) return KEYWORD_BEFORE_JSX.test(src.slice(Math.max(start, j - 12), j + 1));
  return false;
}

// Strings inside an expression attribute value: className={clsx('a b', on && "c")} -> "a b c"
export function stringsIn(expr) {
  const out = [];
  const re = /(['"`])((?:\\.|(?!\1)[^\\])*)\1/g;
  let m;
  while ((m = re.exec(expr))) out.push(m[2].replace(/\$\{[^}]*\}/g, ' '));
  return out.join(' ');
}

export function parseHtml(src, opts = {}) {
  const mode = opts.mode || 'html';
  const start = opts.start ?? 0;
  const end = opts.end ?? src.length;
  const lineOf = opts.lineOf ?? makeLineOf(src);
  const root = { type: 'root', tag: '#root', attrs: {}, dyn: new Set(), children: [], parent: null, start, end, line: lineOf(start), _brace: 0 };
  const elements = [];
  try {
    parseInto(src, start, end, mode, lineOf, root, elements);
  } catch {
    // best effort
  }
  return { root, elements };
}

function parseInto(src, start, end, mode, lineOf, root, elements) {
  const expr = mode !== 'html';
  const jsx = mode === 'jsx';
  const stack = [root];
  const cur = () => stack[stack.length - 1];
  let runStart = -1;

  const flushText = (stop) => {
    if (runStart >= 0 && stop > runStart) {
      const parent = cur();
      if (!(jsx && parent === root)) {
        const text = src.slice(runStart, stop);
        parent.children.push({ type: 'text', text, start: runStart, line: lineOf(runStart + Math.max(0, text.search(/\S/))), parent });
      }
    }
    runStart = -1;
  };

  const popTo = (idx, at) => {
    while (stack.length - 1 >= idx && stack.length > 1) {
      const el = stack.pop();
      if (el.end == null) el.end = at;
    }
  };
  const closeIfOpen = (names, stopAt, at) => {
    for (let k = stack.length - 1; k > 0; k--) {
      const t = stack[k].tag;
      if (names.includes(t)) { popTo(k, at); return; }
      if (stopAt(t)) return;
    }
  };

  let i = start;
  while (i < end) {
    const ch = src[i];
    const el = cur();
    const inExpr = expr && el._brace > 0;
    const atJsRoot = jsx && el === root;

    if (inExpr || atJsRoot) {
      // JavaScript: skip strings and comments, track braces, but still find nested JSX tags
      if (ch === '"' || ch === "'" || ch === '`') { i = skipString(src, i, end); continue; }
      if (ch === '/' && src[i + 1] === '/') { const nl = src.indexOf('\n', i); i = nl < 0 ? end : nl; continue; }
      if (ch === '/' && src[i + 1] === '*') { const c = src.indexOf('*/', i + 2); i = c < 0 ? end : c + 2; continue; }
      if (ch === '{') { if (inExpr) el._brace++; i++; continue; }
      if (ch === '}') { if (inExpr) el._brace--; i++; continue; }
      if (!(ch === '<' && (jsx ? jsxTagStart(src, i, start) || src[i + 1] === '/' : /[A-Za-z]/.test(src[i + 1] || '')))) { i++; continue; }
      if (src[i + 1] === '/' && !/[A-Za-z>]/.test(src[i + 2] || '')) { i++; continue; }
    }

    if (ch === '<') {
      if (src.startsWith('<!--', i)) {
        flushText(i);
        const c = src.indexOf('-->', i + 4);
        i = c < 0 ? end : c + 3;
        continue;
      }
      if (src[i + 1] === '!' || src[i + 1] === '?') {
        flushText(i);
        const c = src.indexOf('>', i);
        i = c < 0 ? end : c + 1;
        continue;
      }
      if (src[i + 1] === '/') {
        const m = /^<\/\s*((?:[A-Za-z]|[.:][A-Za-z])[\w:.-]*)?\s*>/.exec(src.slice(i, Math.min(end, i + 200)));
        if (m) {
          flushText(i);
          const name = m[1] ? (jsx ? m[1] : m[1].toLowerCase()) : '';
          const want = name.startsWith('motion.') ? name.slice(7) : name;
          for (let k = stack.length - 1; k > 0; k--) {
            if (stack[k].rawTag === name || stack[k].tag === want) {
              stack[k].end = i + m[0].length;
              popTo(k, i);
              break;
            }
          }
          i += m[0].length;
          continue;
        }
      } else if (/[A-Za-z]/.test(src[i + 1] || '') || (jsx && src[i + 1] === '>') || (/[.:]/.test(src[i + 1] || '') && /[A-Za-z]/.test(src[i + 2] || ''))) {
        const tag = readTag(src, i, end, expr, jsx);
        if (tag) {
          flushText(i);
          let parent = cur();
          const lower = jsx && /^[A-Z]/.test(tag.name) ? tag.name : tag.name.toLowerCase();
          const tagName = lower.startsWith('motion.') ? lower.slice(7) : lower;
          if (!expr) {
            if (CLOSES_P.has(tagName)) closeIfOpen(['p'], (t) => !INLINE.has(t), i);
            if (tagName === 'li') closeIfOpen(['li'], (t) => t === 'ul' || t === 'ol' || t === 'menu', i);
            if (tagName === 'dt' || tagName === 'dd') closeIfOpen(['dt', 'dd'], (t) => t === 'dl', i);
            if (tagName === 'tr') closeIfOpen(['tr'], (t) => t === 'table' || t === 'tbody' || t === 'thead' || t === 'tfoot', i);
            if (tagName === 'td' || tagName === 'th') closeIfOpen(['td', 'th'], (t) => t === 'tr' || t === 'table', i);
            if (tagName === 'option') closeIfOpen(['option'], (t) => t === 'select' || t === 'datalist', i);
            parent = cur();
          }
          const node = {
            type: 'el', tag: tagName, rawTag: tag.name, attrs: tag.attrs, dyn: tag.dyn, children: [], parent,
            start: i, end: null, line: lineOf(i), motion: lower.startsWith('motion.'), _brace: 0, dynamic: tag.spread,
          };
          // components and server tags (x-button, c:out, .link, a Vue <Card>) render content we cannot see
          node.inSvg = !!(parent.inSvg || parent.tag === 'svg' || parent.tag === 'math');
          node.custom = !node.inSvg && tagName !== 'svg' && tagName !== 'math' && (/[-:.]/.test(tagName) || (!jsx && !KNOWN_HTML.has(tagName)));
          parent.children.push(node);
          elements.push(node);
          i = tag.end;
          if (tag.selfClose || (!jsx && VOID.has(tagName))) { node.end = i; continue; }
          if (!jsx && (RAW.has(tagName) || RCDATA.has(tagName))) {
            const re = new RegExp(`</${tagName}\\s*>`, 'ig');
            re.lastIndex = i;
            const m = re.exec(src);
            const stop = m && m.index < end ? m.index : end;
            node.rawStart = i;
            node.rawEnd = stop;
            if (RCDATA.has(tagName) && stop > i) node.children.push({ type: 'text', text: src.slice(i, stop), start: i, line: lineOf(i), parent: node });
            node.end = m && m.index < end ? m.index + m[0].length : end;
            i = node.end;
            continue;
          }
          stack.push(node);
          continue;
        }
      }
    }

    if (expr && ch === '{' && !inExpr) {
      flushText(i);
      el._brace = 1;
      el.dynamic = true;
      i++;
      continue;
    }
    if (inExpr || atJsRoot) { i++; continue; }
    if (runStart < 0) runStart = i;
    i++;
  }
  flushText(end);
  while (stack.length > 1) { const el = stack.pop(); if (el.end == null) el.end = end; }
}

function readTag(src, i, end, expr, jsx) {
  let j = i + 1;
  const nm = /^(?:[A-Za-z]|[.:][A-Za-z])[\w:.-]*/.exec(src.slice(j, j + 100)); // .link and :slot are Phoenix components
  const name = nm ? nm[0] : '';
  if (!name && !(jsx && src[j] === '>')) return null;
  j += name.length;
  const attrs = {};
  const dyn = new Set();
  let spread = false;
  while (j < end) {
    while (j < end && /\s/.test(src[j])) j++;
    const ch = src[j];
    if (ch === '>') return { name, attrs, dyn, end: j + 1, selfClose: false, spread };
    if (ch === '/' && src[j + 1] === '>') return { name, attrs, dyn, end: j + 2, selfClose: true, spread };
    if (ch === '/') { j++; continue; }
    if (ch === '<' && !expr) return { name, attrs, dyn, end: j, selfClose: false, spread }; // broken markup
    if (expr && ch === '{') { j = matchBracket(src, j, end); spread = true; continue; }
    const an = /^[^\s=>/"'{]+/.exec(src.slice(j, j + 200));
    if (!an) { j++; continue; }
    let key = an[0];
    j += key.length;
    let k = j;
    while (k < end && /\s/.test(src[k])) k++;
    let value = '';
    let isExpr = false;
    if (src[k] === '=') {
      k++;
      while (k < end && /\s/.test(src[k])) k++;
      if (src[k] === '"' || src[k] === "'") {
        const stop = skipString(src, k, end, false);
        value = src.slice(k + 1, stop - 1);
        j = stop;
      } else if (expr && src[k] === '{') {
        const stop = matchBracket(src, k, end);
        value = src.slice(k + 1, stop - 1);
        isExpr = true;
        j = stop;
      } else {
        const uv = /^[^\s>]+/.exec(src.slice(k, k + 2000));
        value = uv ? uv[0] : '';
        if (value.endsWith('/') && src[k + value.length] === '>') value = value.slice(0, -1);
        j = k + value.length;
      }
    }
    // normalise framework spellings
    let lk = jsx ? key : key.toLowerCase();
    if (lk === 'className' || lk === 'class') lk = 'class';
    else if (lk === 'htmlFor') lk = 'for';
    else if (/^(:|v-bind:)class$/i.test(lk) || lk === '[class]' || lk === '[ngClass]') { lk = 'class'; isExpr = true; }
    else if (/^class:/.test(lk)) { attrs.class = `${attrs.class ?? ''} ${lk.slice(6)}`.trim(); continue; }
    else if (/^(:|v-bind:)/.test(lk)) { lk = lk.replace(/^(:|v-bind:)/, ''); isExpr = true; }
    else if (jsx) lk = /^aria[A-Z]/.test(lk) ? lk.replace(/^aria([A-Z])/, (_, c) => `aria-${c.toLowerCase()}`) : (/^(tabIndex|srcSet|fetchPriority|autoPlay|playsInline|crossOrigin|referrerPolicy)$/.test(lk) ? lk.toLowerCase() : lk);
    if (!jsx) {
      // Angular [alt] / [attr.alt] / bind-alt, Thymeleaf th:alt, Aurelia alt.bind, Alpine x-bind:alt
      let b;
      if ((b = /^\[class\.([\w-]+)\]$/.exec(lk))) { attrs.class = `${attrs.class ?? ''} ${b[1]}`.trim(); continue; }
      if ((b = /^\[(?:attr\.)?([\w-]+)\]$/.exec(lk) || /^bind-([\w-]+)$/.exec(lk) || /^(?:data-)?th:([\w-]+)$/.exec(lk) || /^([\w-]+)\.bind$/.exec(lk) || /^x-bind:([\w-]+)$/.exec(lk))) {
        const nm2 = b[1];
        if (/^(innerhtml|textcontent|innertext|text|utext|html|insert|replace|include|substituteby)$/.test(nm2)) { spread = true; continue; }
        if (nm2 === 'field') { if (attrs.id === undefined) { attrs.id = value.replace(/^[*$]\{|\}$/g, ''); dyn.add('id'); } continue; }
        lk = /^(ngclass|classappend)$/.test(nm2) ? 'class' : nm2;
        isExpr = true;
      } else if (/^(v-html|v-text|x-text|x-html|data-bind|ng-bind|ng-bind-html)$/.test(lk)) { spread = true; }
    }
    if (isExpr) {
      if (lk === 'class') value = `${attrs.class ?? ''} ${stringsIn(value)}`.trim();
      dyn.add(lk);
    } else if (lk === 'class' && attrs.class) value = `${attrs.class} ${value}`;
    attrs[lk] = value;
  }
  return { name, attrs, dyn, end, selfClose: false, spread };
}

// ---- helpers over the tree ----

export function* walkEls(node) {
  for (const ch of node.children || []) {
    if (ch.type !== 'el') continue;
    yield ch;
    yield* walkEls(ch);
  }
}

export const childEls = (el) => (el.children || []).filter((c) => c.type === 'el');

export function prevEl(el) {
  const sibs = el.parent?.children || [];
  const k = sibs.indexOf(el);
  for (let j = k - 1; j >= 0; j--) {
    const s = sibs[j];
    if (s.type === 'el') return s;
    if (s.type === 'text' && s.text.trim()) return null;
  }
  return null;
}

export function closest(el, pred) {
  for (let n = el; n && n.type === 'el'; n = n.parent) if (pred(n)) return n;
  return null;
}

export const classesOf = (el) => (el.attrs?.class || '').split(/\s+/).filter(Boolean);

const NO_TEXT = new Set(['script', 'style', 'template', 'noscript']);
export function textOf(el, raw = false) {
  let out = '';
  const visit = (n) => {
    for (const ch of n.children || []) {
      if (ch.type === 'text') out += raw ? ch.text : decodeWithMap(ch.text, 0).text;
      else if (!NO_TEXT.has(ch.tag)) { visit(ch); if (!INLINE.has(ch.tag)) out += ' '; }
    }
  };
  visit(el);
  return collapse(out);
}

// Has the element (or a descendant) a {expression} whose text we cannot know?
export function isDynamic(el) {
  if (el.dynamic) return true;
  for (const d of walkEls(el)) if (d.dynamic || d.custom) return true;
  return false;
}

// Simple selector matching (tag, #id, .class, [attr], [attr=value], descendant and child combinators).
// State pseudo-classes (:hover, :focus...) and pseudo-elements do not match an element at rest.
// Anything it cannot read (:is, :where, :has, +, ~) returns null: "don't know".
// Remove pseudo-classes and pseudo-elements (with balanced arguments): "a:not(.x, .y):hover" -> "a"
export function stripPseudo(sel) {
  let out = '';
  let i = 0;
  while (i < sel.length) {
    const ch = sel[i];
    if (ch === '[') { const k = sel.indexOf(']', i); const stop = k < 0 ? sel.length : k + 1; out += sel.slice(i, stop); i = stop; continue; }
    if (ch === ':') {
      let j = i + 1;
      if (sel[j] === ':') j++;
      while (j < sel.length && /[\w-]/.test(sel[j])) j++;
      if (sel[j] === '(') {
        let depth = 0;
        for (; j < sel.length; j++) { if (sel[j] === '(') depth++; else if (sel[j] === ')' && --depth === 0) { j++; break; } }
      }
      i = j;
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

// Split a selector into compounds at whitespace and '>' outside brackets and parentheses.
function compoundsOf(sel) {
  const out = [];
  let cur = '', depth = 0, child = false;
  const push = () => { if (cur) { out.push({ text: cur, child }); child = false; } cur = ''; };
  for (const ch of sel) {
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    if (depth === 0 && /\s/.test(ch)) { push(); continue; }
    if (depth === 0 && ch === '>') { push(); child = true; continue; }
    cur += ch;
  }
  push();
  return out;
}

export function matchSelector(el, selector) {
  const sel = selector.trim();
  if (/[+~]/.test(stripPseudo(sel).replace(/\[[^\]]*\]/g, ''))) return null;
  if (/:(is|where|has)\(/.test(sel)) return null;
  const compounds = compoundsOf(sel);
  if (!compounds.length || compounds.some((c) => /[()]/.test(stripPseudo(c.text)))) return null;
  const last = compounds[compounds.length - 1];
  if (!stripPseudo(last.text) && !/::|:(hover|focus|active|visited|checked|disabled|target)/.test(last.text)) return null;
  const test = (node, comp) => {
    if (!node || node.type !== 'el') return false;
    const c = comp.text;
    if (/::|:(hover|focus|focus-visible|focus-within|active|visited|checked|disabled|target|invalid|placeholder-shown)\b/.test(c)) return false;
    const body = stripPseudo(c);
    const tagM = /^[a-zA-Z][\w-]*|^\*/.exec(body);
    if (tagM && tagM[0] !== '*' && tagM[0].toLowerCase() !== node.tag) return false;
    const idM = body.match(/#[\w-]+/g) || [];
    for (const id of idM) if (node.attrs.id !== id.slice(1)) return false;
    const cls = classesOf(node);
    for (const cl of body.match(/\.[\w-]+/g) || []) if (!cls.includes(cl.slice(1))) return false;
    for (const at of body.match(/\[[^\]]+\]/g) || []) {
      const am = /^\[\s*([\w:-]+)\s*(?:([~|^$*]?=)\s*["']?([^"'\]]*)["']?)?\s*\]$/.exec(at);
      if (!am) return false;
      const v = node.attrs[am[1].toLowerCase()];
      if (v === undefined) return false;
      if (am[2] === '=' && v !== am[3]) return false;
      if (am[2] === '~=' && !v.split(/\s+/).includes(am[3])) return false;
      if (am[2] === '^=' && !v.startsWith(am[3])) return false;
      if (am[2] === '*=' && !v.includes(am[3])) return false;
    }
    return true;
  };
  if (!test(el, last)) return false;
  let node = el;
  for (let k = compounds.length - 2; k >= 0; k--) {
    const comp = compounds[k];
    const childOf = compounds[k + 1].child;
    if (comp.text === ':root' || comp.text === 'html') { continue; }
    if (childOf) {
      node = node.parent;
      if (!test(node, comp)) return false;
    } else {
      let p = node.parent;
      while (p && p.type === 'el' && !test(p, comp)) p = p.parent;
      if (!p || p.type !== 'el') return false;
      node = p;
    }
  }
  return true;
}

// Blocks of visible text, with a map from each character back to its file offset.
// Each block is the text of one block-level element (inline children joined in).
const BLOCKS = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'dt', 'dd', 'td', 'th', 'blockquote', 'figcaption',
  'button', 'label', 'summary', 'caption', 'title', 'legend', 'option', 'div', 'section', 'article', 'header', 'footer',
  'main', 'aside', 'nav', 'figure', 'form', 'ul', 'ol', 'dl', 'body', 'html', 'cite', 'address', 'details', 'pre', 'table', 'tr', 'hgroup', 'textarea']);
const SKIP_TEXT = new Set(['script', 'style', 'template', 'svg', 'code', 'pre', 'kbd', 'samp', 'var', 'math']);
export function textBlocks(doc) {
  const blocks = new Map();
  const order = [];
  const visit = (node, slot) => {
    for (const ch of node.children || []) {
      if (ch.type === 'text') {
        if (!ch.text.trim()) { const b = blockOf(node); if (b && blocks.has(b)) { const bl = blocks.get(b); bl.text += ' '; bl.map.push(ch.start); } continue; }
        const b = blockOf(node);
        if (!b) continue;
        let bl = blocks.get(b);
        if (!bl) { bl = { el: b, text: '', map: [], slot }; blocks.set(b, bl); order.push(bl); }
        const { text, map } = decodeWithMap(ch.text, ch.start);
        // a marked slot (data-slot) is a placeholder on purpose: its words are never read
        bl.text += slot ? text.replace(/\S/g, ' ') : text;
        for (const o of map) bl.map.push(o);
      } else if (ch.type === 'el' && !SKIP_TEXT.has(ch.tag)) {
        if (!INLINE.has(ch.tag)) { const b = blockOf(node); if (b && blocks.has(b)) { const bl = blocks.get(b); bl.text += ' '; bl.map.push(ch.start); } }
        visit(ch, slot || ch.attrs['data-slot'] !== undefined);
      }
    }
  };
  visit(doc.root, false);
  return order;
}

function blockOf(node) {
  for (let n = node; n && n.type === 'el'; n = n.parent) if (BLOCKS.has(n.tag) || !INLINE.has(n.tag)) return n;
  return node.type === 'el' ? node : null;
}
