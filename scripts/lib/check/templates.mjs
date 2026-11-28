// Server templates and component frameworks for `dk check`: Django / Jinja2 / Twig / Nunjucks,
// Liquid, Handlebars / Mustache, Go templates, ERB / EJS / EEx, Phoenix HEEx, JSP, PHP, Laravel
// Blade, Razor, Thymeleaf, Angular, templ, Smarty.
//
// blankTemplate(src, dialect) returns a copy of the file, the same length with the same newlines,
// where template syntax is taken out before the HTML and CSS readers see it:
//   - comments ({# #}, <%# %>, @* *@, {{!-- --}}, {{/* */}}, {% comment %}) become spaces;
//   - every expression or statement ({{ x }}, {% if %}, <%= %>, @Model.Title, ${x}, <?php ?>)
//     becomes TPL characters: text the checker cannot know. A link whose text is {{ link.title }}
//     is not empty, an img with alt="{{ photo.alt }}" has alt, a heading from a variable has text.
// Nothing is guessed about what a template prints.
import { skipString } from './text.mjs';

export const TPL = '⁣'; // invisible separator: not a letter, not white space, not punctuation
export const TPL_RE = /⁣+/g;

// Indentation templates are not read (a one-line note says so).
export const INDENT_EXT = new Set(['.pug', '.jade', '.slim', '.haml']);

const BRACE_EXT = new Set(['.jinja', '.jinja2', '.j2', '.djhtml', '.twig', '.njk', '.liquid', '.hbs', '.handlebars', '.mustache', '.gohtml', '.tmpl']);

export const DIALECT_NAMES = {
  braces: 'Django / Jinja / Twig / Nunjucks / Liquid / Handlebars / Go', erb: 'ERB / EJS / EEx', heex: 'Phoenix HEEx',
  jsp: 'JSP', php: 'PHP', blade: 'Blade', razor: 'Razor', thymeleaf: 'Thymeleaf', angular: 'Angular', templ: 'templ', smarty: 'Smarty',
};

export function templateDialect(path, src) {
  const p = path.toLowerCase();
  if (/\.blade\.php$/.test(p)) return 'blade';
  const ext = (/\.[^./\\]+$/.exec(p)?.[0] || '');
  if (ext === '.erb' || ext === '.ejs' || ext === '.eex' || ext === '.leex') return 'erb';
  if (ext === '.heex') return 'heex';
  if (ext === '.jsp' || ext === '.jspx') return 'jsp';
  if (ext === '.php') return 'php';
  if (ext === '.cshtml' || ext === '.razor') return 'razor';
  if (ext === '.templ') return 'templ';
  if (ext === '.tpl') return 'smarty';
  if (BRACE_EXT.has(ext)) return 'braces';
  if (ext === '.html' || ext === '.htm') {
    if (/\.component\.html?$/.test(p)) return 'angular';
    const outside = src.replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, '');
    if (/\sth:[\w-]+\s*=|xmlns:th\s*=|\[\[\s*\$\{|data-th-[\w-]+\s*=/.test(outside)) return 'thymeleaf';
    if (/\{%|\{\{|\{#[\s\S]*?#\}/.test(outside)) return 'braces';
    if (/<%[\s\S]*?%>/.test(outside)) return 'erb';
    if (/<\?(php|=)/.test(outside)) return 'php';
  }
  return null;
}

// Does the template pull in other templates (a layout with blocks, includes, slots)? Then its own
// heading count says nothing about the page a visitor sees.
export function hasIncludes(src) {
  return /\{%-?\s*(block|include|extends|render|section|yield|embed|import)\b|\{\{-?\s*(template|block|partial|yield)\b|\{\{\s*>|\{\{\{?\s*(body|content_for_layout)\s*\}|@(yield|include|section|extends|RenderBody|RenderSection|livewire)\b|<%=?\s*(yield|render|include)\b|<x-slot|\$slot\b|<jsp:include|<c:import|<%@\s*include|th:(insert|replace|include)|layout:(fragment|decorate)|<!--#include|<slot\b|@inner_content|<router-outlet|<ng-content|\{\{\s*content\s*\}\}/i.test(src);
}

// ---------- masking primitives ----------

const KEEP = 0, SPACE = 1, MARK = 2;

class Mask {
  constructor(src) { this.src = src; this.k = new Uint8Array(src.length); this.subs = []; }
  free(a, b) { for (let i = a; i < b; i++) if (this.k[i]) return false; return true; }
  set(a, b, kind) { for (let i = Math.max(0, a); i < Math.min(b, this.k.length); i++) if (!this.k[i]) this.k[i] = kind; }
  sub(a, text) { this.subs.push([a, text]); } // same-length replacement (text padded with spaces)
  out() {
    const s = this.src;
    let o = '';
    let last = 0;
    const parts = [];
    for (let i = 0; i < s.length; i++) {
      const k = this.k[i];
      if (!k) continue;
      if (i > last) parts.push(s.slice(last, i));
      const ch = s[i];
      parts.push(ch === '\n' || ch === '\r' ? ch : k === SPACE ? ' ' : TPL);
      last = i + 1;
    }
    parts.push(s.slice(last));
    o = parts.join('');
    for (const [a, text] of this.subs) o = o.slice(0, a) + text + o.slice(a + text.length);
    return o;
  }
}

// Index just past the bracket matching the one at i, skipping strings (incl. template literals).
function balanced(src, i, end = src.length) {
  const open = src[i];
  const close = open === '(' ? ')' : open === '[' ? ']' : '}';
  let depth = 0;
  for (let j = i; j < end; j++) {
    const ch = src[j];
    if (ch === '"' || ch === "'" || ch === '`') { j = skipString(src, j, end) - 1; continue; }
    if (ch === '\n' && open === '(' && depth > 3) return j; // runaway
    if (ch === open) depth++;
    else if (ch === close && --depth === 0) return j + 1;
  }
  return -1;
}

// Mark every open...close pair (first match wins; unclosed openers are left alone).
function pairs(m, list) {
  const s = m.src;
  for (let i = 0; i < s.length; i++) {
    if (m.k[i]) continue;
    for (const [open, close, kind] of list) {
      if (!s.startsWith(open, i)) continue;
      let stop = close === null ? s.length : s.indexOf(close, i + open.length);
      if (stop < 0) { if (open === '<?php' || open === '<?=') stop = s.length; else continue; }
      else if (close !== null) stop += close.length;
      m.set(i, stop, kind);
      i = stop - 1;
      break;
    }
  }
}

function regexMark(m, re, kind) {
  for (const x of m.src.matchAll(re)) if (m.free(x.index, x.index + 1)) m.set(x.index, x.index + x[0].length, kind);
}

// Ranges of <style> and <script> bodies (CSS and JS braces are not template syntax).
function rawRanges(src) {
  const out = [];
  for (const x of src.matchAll(/<(style|script)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi)) {
    const a = x.index + x[0].indexOf('>') + 1;
    out.push([a, a + x[2].length]);
  }
  return out;
}
const inRanges = (i, ranges) => ranges.some(([a, b]) => i >= a && i < b);

// Bare { and } in text (outside tags, comments, <style> and <script>): template block syntax in
// Angular control flow and Razor code blocks.
function bareBraces(m) {
  const s = m.src;
  const raw = rawRanges(s);
  let inTag = false;
  for (let i = 0; i < s.length; i++) {
    if (m.k[i]) continue;
    const ch = s[i];
    if (!inTag && s.startsWith('<!--', i)) { const c = s.indexOf('-->', i); i = c < 0 ? s.length : c + 2; continue; }
    if (inRanges(i, raw)) continue;
    if (inTag) {
      if (ch === '"' || ch === "'") { i = skipString(s, i, s.length, false) - 1; continue; }
      if (ch === '>') inTag = false;
      continue;
    }
    if (ch === '<' && /[A-Za-z/!.:]/.test(s[i + 1] || '')) { inTag = true; continue; }
    if (ch === '{' || ch === '}') m.set(i, i + 1, MARK);
  }
}

// Single-brace expressions {expr} (HEEx, templ) outside <style>/<script>.
function singleBraces(m) {
  const s = m.src;
  const raw = rawRanges(s);
  for (let i = 0; i < s.length; i++) {
    if (m.k[i] || s[i] !== '{' || inRanges(i, raw)) continue;
    const stop = balanced(s, i);
    if (stop < 0) continue;
    m.set(i, stop, MARK);
    i = stop - 1;
  }
}

const BRACE_PAIRS = [
  ['{{!--', '--}}', SPACE], ['{{/*', '*/}}', SPACE], ['{{-/*', '*/-}}', SPACE], ['{{!', '}}', SPACE], ['{#', '#}', SPACE],
  ['{{{', '}}}', MARK], ['{{', '}}', MARK], ['{%', '%}', MARK],
];
const ERB_PAIRS = [['<%#', '%>', SPACE], ['<%--', '--%>', SPACE], ['<%', '%>', MARK]];

// CSS at-rules that look like Blade or Razor directives
const CSS_AT = /^(media|supports|keyframes|-webkit-keyframes|-moz-keyframes|font-face|import|layer|container|page|property|tailwind|apply|theme|charset|namespace|counter-style|font-feature-values|starting-style|scope|view-transition|document|viewport|config|plugin|utility|variant|custom-variant|source|reference|screen|responsive|variants|position-try)$/i;

export function blankTemplate(src, dialect) {
  const m = new Mask(src);
  switch (dialect) {
    case 'braces':
    case 'smarty':
    case 'thymeleaf': {
      regexMark(m, /\{%-?\s*comment\s*-?%\}[\s\S]*?\{%-?\s*endcomment\s*-?%\}/g, SPACE);
      regexMark(m, /\{%-?\s*schema\s*-?%\}[\s\S]*?\{%-?\s*endschema\s*-?%\}/g, SPACE);
      // Liquid (Shopify) style and script tags become real <style> / <script> blocks
      for (const x of src.matchAll(/\{%-?\s*(stylesheet|style|javascript)\s*-?%\}([\s\S]*?)\{%-?\s*end\1\s*-?%\}/g)) {
        const tag = x[1] === 'javascript' ? 'script' : 'style';
        const openLen = x[0].indexOf('%}') + 2;
        const closeAt = x.index + x[0].lastIndexOf('{%');
        const closeLen = x[0].length - (closeAt - x.index);
        if (openLen >= tag.length + 2 && closeLen >= tag.length + 3) {
          m.sub(x.index, `<${tag}>`.padEnd(openLen, ' '));
          m.sub(closeAt, `</${tag}>`.padEnd(closeLen, ' '));
          m.set(x.index, x.index + openLen, SPACE);
          m.set(closeAt, closeAt + closeLen, SPACE);
        }
      }
      if (dialect === 'thymeleaf') pairs(m, [['[[', ']]', MARK], ['[(', ')]', MARK]]);
      if (dialect === 'smarty') {
        regexMark(m, /\{\*[\s\S]*?\*\}/g, SPACE);
        regexMark(m, /\{(?:\$|\/?(?:if|else|elseif|foreach|foreachelse|section|include|assign|block|extends|capture|strip|function|call|literal)\b)[^{}\n]*\}/g, MARK);
      }
      pairs(m, BRACE_PAIRS);
      break;
    }
    case 'erb':
      pairs(m, ERB_PAIRS);
      break;
    case 'heex':
      pairs(m, ERB_PAIRS);
      singleBraces(m);
      break;
    case 'jsp':
      pairs(m, ERB_PAIRS);
      for (let i = 0; i < src.length; i++) {
        if (m.k[i] || !((src[i] === '$' || src[i] === '#') && src[i + 1] === '{')) continue;
        const stop = balanced(src, i + 1);
        if (stop > 0) { m.set(i, stop, MARK); i = stop - 1; }
      }
      break;
    case 'php':
      pairs(m, [['<?php', '?>', MARK], ['<?=', '?>', MARK], ['<?', '?>', MARK]]);
      break;
    case 'blade':
      pairs(m, [['{{--', '--}}', SPACE], ['{!!', '!!}', MARK], ['{{', '}}', MARK], ['<?php', '?>', MARK]]);
      regexMark(m, /@php\b[\s\S]*?@endphp\b/g, MARK);
      for (const x of src.matchAll(/(?<![\w@.$-])@(?!@)([A-Za-z_][\w-]*)/g)) {
        if (CSS_AT.test(x[1]) || !m.free(x.index, x.index + 1)) continue;
        let stop = x.index + x[0].length;
        const k = /^[ \t]*\(/.exec(src.slice(stop, stop + 40));
        if (k) { const b = balanced(src, stop + k[0].length - 1); if (b > 0) stop = b; }
        m.set(x.index, stop, MARK);
      }
      break;
    case 'razor': {
      pairs(m, [['@*', '*@', SPACE]]);
      for (const x of src.matchAll(/@@/g)) if (m.free(x.index, x.index + 2)) { m.set(x.index, x.index + 1, SPACE); m.set(x.index + 1, x.index + 2, 3); }
      regexMark(m, /^[ \t]*@(model|using|inject|page|layout|namespace|inherits|attribute|implements|rendermode|addTagHelper|removeTagHelper|tagHelperPrefix|preservewhitespace|typeparam)\b[^\n]*/gm, MARK);
      for (const x of src.matchAll(/(?<![\w@.])@(code|functions)?\s*\{/g)) {
        if (!m.free(x.index, x.index + 1)) continue;
        const open = x.index + x[0].length - 1;
        const stop = balanced(src, open);
        if (stop > 0) m.set(x.index, stop, MARK);
      }
      for (const x of src.matchAll(/(?<![\w@.])@\(/g)) {
        if (!m.free(x.index, x.index + 1)) continue;
        const stop = balanced(src, x.index + 1);
        if (stop > 0) m.set(x.index, stop, MARK);
      }
      for (const x of src.matchAll(/(?<![\w@.])@(if|else\s+if|else|for|foreach|while|switch|using|lock|try|catch|finally|do)\b/g)) {
        if (!m.free(x.index, x.index + 1)) continue;
        let stop = x.index + x[0].length;
        const k = /^\s*\(/.exec(src.slice(stop, stop + 40));
        if (k) { const b = balanced(src, stop + k[0].length - 1); if (b > 0) stop = b; }
        const brace = /^\s*\{/.exec(src.slice(stop, stop + 40));
        if (brace) stop += brace[0].length;
        m.set(x.index, stop, MARK);
      }
      for (const x of src.matchAll(/(?<![\w@.])@(?:await\s+)?[A-Za-z_]\w*(?:\.[A-Za-z_]\w*|\[[^\]\n]*\]|\((?:[^()\n]|\([^()\n]*\))*\))*/g)) {
        if (!m.free(x.index, x.index + 1)) continue;
        const ident = /^@(?:await\s+)?([A-Za-z_][\w-]*)/.exec(src.slice(x.index, x.index + 60))?.[1] || '';
        if (src[x.index + x[0].length] === '=' || CSS_AT.test(ident)) continue; // Blazor @onclick="…" attributes; CSS
        m.set(x.index, x.index + x[0].length, MARK);
      }
      bareBraces(m);
      break;
    }
    case 'angular':
      pairs(m, [['{{', '}}', MARK]]);
      for (const x of src.matchAll(/@(if|else\s+if|else|for|switch|case|default|defer|placeholder|loading|error|empty)\b/g)) {
        if (!m.free(x.index, x.index + 1)) continue;
        let stop = x.index + x[0].length;
        const k = /^\s*\(/.exec(src.slice(stop, stop + 40));
        if (k) { const b = balanced(src, stop + k[0].length - 1); if (b > 0) stop = b; }
        const brace = /^\s*\{/.exec(src.slice(stop, stop + 40));
        if (brace) stop += brace[0].length;
        m.set(x.index, stop, MARK);
      }
      regexMark(m, /@let\s+[^;\n]*;/g, MARK);
      bareBraces(m);
      break;
    case 'templ':
      regexMark(m, /^[ \t]*(package|import)\b[^\n]*$/gm, MARK);
      regexMark(m, /^[ \t]*import\s*\([\s\S]*?\)/gm, MARK);
      regexMark(m, /^[ \t]*(templ|func|css|script|type|var|const)\b[^\n]*$/gm, MARK);
      regexMark(m, /^[ \t]*(if|else|for|switch|case|default)\b[^\n]*$/gm, MARK);
      regexMark(m, /^[ \t]*\}[ \t]*(else[^\n]*)?$/gm, MARK);
      regexMark(m, /@[\w.]+\([^\n]*?\)/g, MARK);
      singleBraces(m);
      break;
    default:
      return src;
  }
  // kind 3 = keep the character (Razor's escaped @@ keeps one @)
  for (let i = 0; i < m.k.length; i++) if (m.k[i] === 3) m.k[i] = KEEP;
  return m.out();
}

// ---------- template literals in JavaScript (Lit html`…` / css`…`, Angular template: `…`) ----------

function templateEnd(src, i) {
  for (let j = i + 1; j < src.length; j++) {
    const ch = src[j];
    if (ch === '\\') { j++; continue; }
    if (ch === '`') return j + 1;
    if (ch === '$' && src[j + 1] === '{') {
      let depth = 0;
      for (let k = j + 1; k < src.length; k++) {
        const c = src[k];
        if (c === '`') { k = templateEnd(src, k) - 1; continue; }
        if (c === '"' || c === "'") { k = skipString(src, k) - 1; continue; }
        if (c === '{') depth++;
        else if (c === '}' && --depth === 0) { j = k; break; }
      }
    }
  }
  return src.length;
}

// [{ kind: 'html'|'css', start, end }] for the bodies of markup and style template literals.
export function templateLiterals(src) {
  const out = [];
  if (!/`/.test(src)) return out;
  const re = /\b(html|svg|css)\s*`|\btemplate\s*:\s*`|\bstyles\s*:\s*\[?\s*`/g;
  let x;
  while ((x = re.exec(src))) {
    const tick = x.index + x[0].length - 1;
    const stop = templateEnd(src, tick);
    const kind = x[1] === 'css' || /^styles/.test(x[0]) ? 'css' : 'html';
    out.push({ kind, start: tick + 1, end: Math.max(tick + 1, stop - 1) });
    re.lastIndex = stop;
  }
  return out;
}

// Blank ${…} inside the given template literal bodies.
export function blankInterpolations(src, ranges) {
  const m = new Mask(src);
  for (const { start, end } of ranges) {
    for (let i = start; i < end; i++) {
      if (src[i] === '$' && src[i + 1] === '{') {
        let depth = 0, k = i + 1;
        for (; k < end; k++) {
          const c = src[k];
          if (c === '`') { k = templateEnd(src, k) - 1; continue; }
          if (c === '{') depth++;
          else if (c === '}' && --depth === 0) break;
        }
        m.set(i, k + 1, MARK);
        i = k;
      }
    }
  }
  return m.out();
}
