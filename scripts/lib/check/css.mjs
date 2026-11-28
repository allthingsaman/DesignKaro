// A small, forgiving CSS / SCSS reader for `dk check`. It never throws: on odd input it returns what
// it could read. Line numbers always point into the original file, so it can read a <style> block
// inside an HTML, Vue, Svelte or Astro file in place.
//
// parseCss(src, { start, end, scss, lineOf }) -> {
//   rules:     [{ selector, selectors[], line, context[], decls: [{ prop, value, line, important }],
//                 keyframes?: name, atBlock?: name, applies?: [classes] }]
//   keyframes: [{ name, line, context[], steps: [rule] }]
//   fontFaces: [{ line, decls }]
//   imports:   [{ url, line }]
//   atRules:   [{ name, params, line, context[] }]
//   comments:  [{ text, line }]
//   scssVars:  { $name: value }
// }
import { makeLineOf, blankCssComments, skipString, matchBracket, collapse } from './text.mjs';

const CONTEXT_AT = new Set(['media', 'supports', 'container', 'layer', 'document', 'scope', 'starting-style',
  'include', 'if', 'else', 'each', 'for', 'while', 'at-root', 'nest']);

export function splitSelectors(text) {
  const out = [];
  let depth = 0, last = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"' || ch === "'") { i = skipString(text, i) - 1; continue; }
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) { out.push(text.slice(last, i)); last = i + 1; }
  }
  out.push(text.slice(last));
  return out.map(collapse).filter(Boolean);
}

function combine(parents, own) {
  const out = [];
  for (const p of parents) {
    for (const s of own) {
      out.push(s.includes('&') ? s.replaceAll('&', p) : `${p} ${s}`);
      if (out.length >= 60) return out;
    }
  }
  return out;
}

// Index of the first top-level ':' in a declaration, or -1.
function colonAt(s) {
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '"' || ch === "'") { i = skipString(s, i) - 1; continue; }
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    else if (ch === ':' && depth === 0) return i;
  }
  return -1;
}

// Parse a declaration list (an inline style="" attribute, or the body of a rule) found at
// [start, end) of `src`.
export function parseDecls(src, start = 0, end = src.length, lineOf = makeLineOf(src)) {
  const decls = [];
  let seg = start;
  const flush = (stop) => {
    const d = readDecl(src, seg, stop, lineOf);
    if (d) decls.push(d);
  };
  for (let i = start; i < end; i++) {
    const ch = src[i];
    if (ch === '"' || ch === "'") { i = skipString(src, i, end) - 1; continue; }
    if (ch === '(') { i = matchBracket(src, i, end) - 1; continue; }
    if (ch === ';') { flush(i); seg = i + 1; }
  }
  flush(end);
  return decls;
}

function readDecl(t, a, b, lineOf) {
  const raw = t.slice(a, b);
  const lead = raw.search(/\S/);
  if (lead < 0) return null;
  const body = raw.slice(lead);
  const colon = colonAt(body);
  if (colon <= 0) return null;
  let prop = body.slice(0, colon).trim();
  if (!prop || /\s/.test(prop) || /[{}]/.test(prop)) return null;
  let value = body.slice(colon + 1).trim();
  const important = /!\s*important\s*$/i.test(value);
  if (important) value = value.replace(/!\s*important\s*$/i, '').trim();
  if (!prop.startsWith('--')) prop = prop.toLowerCase();
  return { prop, value: collapse(value), line: lineOf(a + lead), important, offset: a + lead };
}

export function parseCss(src, opts = {}) {
  const start = opts.start ?? 0;
  const end = opts.end ?? src.length;
  const lineOf = opts.lineOf ?? makeLineOf(src);
  const out = { rules: [], keyframes: [], fontFaces: [], imports: [], atRules: [], comments: [], scssVars: {} };
  try {
    scan(src, start, end, !!opts.scss || !!opts.less, lineOf, out, !!opts.less);
  } catch {
    // best effort: keep what was read
  }
  return out;
}

function scan(src, start, end, scss, lineOf, out, less = false) {
  const { text: t, comments } = blankCssComments(src, start, end, scss);
  out.comments = comments.map((c) => ({ text: c.text, line: lineOf(c.start) }));
  const root = { kind: 'root', selectors: null, context: [], rule: null };
  const stack = [root];
  const top = () => stack[stack.length - 1];

  const mkRule = (selector, selectors, line, context, extra = {}) => {
    const rule = { selector, selectors, line, context, decls: [], ...extra };
    out.rules.push(rule);
    return rule;
  };
  const ruleFor = (frame) => {
    if (frame.rule) return frame.rule;
    if (frame.kind === 'at' && frame.selectors) {
      frame.rule = mkRule(frame.selectors.join(', '), frame.selectors, frame.line, frame.context);
      return frame.rule;
    }
    return null;
  };

  const statement = (a, b) => {
    const raw = t.slice(a, b);
    const lead = raw.search(/\S/);
    if (lead < 0) return;
    const body = raw.slice(lead).trim();
    const at = a + lead;
    const frame = top();
    if (body.startsWith('@')) {
      const m = /^@([\w-]+)\s*([\s\S]*)$/.exec(body);
      if (!m) return;
      const name = m[1].toLowerCase();
      const params = collapse(m[2]);
      out.atRules.push({ name, params, line: lineOf(at), context: [...frame.context] });
      const lessVar = less && /^@([\w-]+)\s*:\s*([\s\S]+)$/.exec(body);
      if (lessVar) { if (frame.kind === 'root') out.scssVars['@' + lessVar[1]] = collapse(lessVar[2]); return; }
      if (name === 'import') {
        const u = /^(?:url\(\s*)?['"]?([^'")\s;]+)/i.exec(src.slice(at + 7, b).trim());
        if (u) out.imports.push({ url: u[1], line: lineOf(at) });
      } else if (name === 'apply') {
        const rule = ruleFor(frame);
        if (rule) (rule.applies ||= []).push(...params.split(/\s+/).filter(Boolean));
      }
      return;
    }
    const d = readDecl(t, a, b, lineOf);
    if (!d) return;
    // values come from the original text (comment-free copy keeps the same offsets)
    if (frame.kind === 'fontface') { frame.ff.decls.push(d); return; }
    if (frame.kind === 'root') {
      if (d.prop.startsWith('$')) out.scssVars[d.prop] = d.value;
      return;
    }
    const rule = ruleFor(frame);
    if (rule) rule.decls.push(d);
  };

  let seg = start;
  for (let i = start; i < end; i++) {
    const ch = t[i];
    if (ch === '"' || ch === "'") { i = skipString(t, i, end) - 1; continue; }
    if ((ch === 'u' || ch === 'U') && /^url\(/i.test(t.slice(i, i + 4)) && !/[\w-]/.test(t[i - 1] || '')) {
      i = matchBracket(t, i + 3, end) - 1;
      continue;
    }
    if (ch === '(') { i = matchBracket(t, i, end) - 1; continue; }
    if (ch === '{' && (t[i - 1] === '#' || (less && t[i - 1] === '@'))) { i = matchBracket(t, i, end) - 1; continue; } // SCSS #{...}, Less @{...}
    if (ch === ';') { statement(seg, i); seg = i + 1; continue; }
    if (ch === '{') {
      const raw = t.slice(seg, i);
      const lead = raw.search(/\S/);
      const pre = collapse(raw);
      const line = lineOf(lead < 0 ? i : seg + lead);
      const parent = top();
      if (pre.startsWith('@')) {
        const m = /^@([\w-]+)\s*([\s\S]*)$/.exec(pre) || [pre, pre.slice(1), ''];
        const name = m[1].toLowerCase();
        const params = collapse(m[2]);
        out.atRules.push({ name, params, line, context: [...parent.context] });
        const ctx = [...parent.context, `@${name}${params ? ' ' + params : ''}`];
        if (/^(-[a-z]+-)?keyframes$/.test(name)) {
          const kf = { name: params, line, steps: [], context: [...parent.context] };
          out.keyframes.push(kf);
          stack.push({ kind: 'keyframes', kf, selectors: null, context: ctx, rule: null });
        } else if (name === 'font-face') {
          const ff = { line, decls: [], context: [...parent.context] };
          out.fontFaces.push(ff);
          stack.push({ kind: 'fontface', ff, selectors: null, context: ctx, rule: null });
        } else if (CONTEXT_AT.has(name)) {
          stack.push({ kind: 'at', selectors: parent.selectors, context: ctx, rule: null, line });
        } else {
          const rule = mkRule(`@${name}${params ? ' ' + params : ''}`, [`@${name}`], line, [...parent.context], { atBlock: name });
          stack.push({ kind: 'rule', selectors: null, context: [...parent.context], rule });
        }
      } else if (parent.kind === 'keyframes') {
        const rule = mkRule(pre, splitSelectors(pre), line, parent.context, { keyframes: parent.kf.name });
        parent.kf.steps.push(rule);
        stack.push({ kind: 'rule', selectors: null, context: parent.context, rule });
      } else {
        const own = splitSelectors(pre);
        const sels = parent.selectors ? combine(parent.selectors, own) : own;
        const rule = mkRule(sels.join(', '), sels, line, [...parent.context]);
        stack.push({ kind: 'rule', selectors: sels, context: [...parent.context], rule });
      }
      seg = i + 1;
      continue;
    }
    if (ch === '}') {
      statement(seg, i);
      if (stack.length > 1) stack.pop();
      seg = i + 1;
    }
  }
  statement(seg, end);
}

// Does any context entry (an at-rule around the rule) match `re`?
export const inContext = (rule, re) => rule.context.some((c) => re.test(c));

// Indented Sass (.sass) and brace-less Stylus, best effort: a line with more-indented lines under it
// is a selector or an at-rule; a line with no children and a colon is a declaration.
export function parseSass(src, opts = {}) {
  const start = opts.start ?? 0;
  const end = opts.end ?? src.length;
  const lineOf = opts.lineOf ?? makeLineOf(src);
  const out = { rules: [], keyframes: [], fontFaces: [], imports: [], atRules: [], comments: [], scssVars: {} };
  try {
    const lines = [];
    for (let pos = start; pos < end;) {
      let nl = src.indexOf('\n', pos);
      if (nl < 0 || nl > end) nl = end;
      const raw = src.slice(pos, nl).replace(/\r$/, '');
      const content = raw.trim();
      if (content) lines.push({ at: pos + raw.search(/\S/), indent: raw.replace(/\t/g, '  ').search(/\S/), content });
      pos = nl + 1;
    }
    const stack = [{ indent: -1, kind: 'root', selectors: null, context: [], rule: null }];
    let commentIndent = null;
    for (let k = 0; k < lines.length; k++) {
      const { at, indent, content } = lines[k];
      if (commentIndent !== null) { if (indent > commentIndent) continue; commentIndent = null; }
      if (/^(\/\/|\/\*)/.test(content)) { commentIndent = indent; out.comments.push({ text: content, line: lineOf(at) }); continue; }
      while (stack.length > 1 && stack[stack.length - 1].indent >= indent) stack.pop();
      const parent = stack[stack.length - 1];
      const hasKids = k + 1 < lines.length && lines[k + 1].indent > indent;
      const line = lineOf(at);
      const text = content.replace(/\s*\/\/.*$/, '').replace(/[;{}]\s*$/, '').trim();
      if (!hasKids) {
        if (/^@import\b/.test(text)) { const u = /^@import\s+(?:url\()?['"]?([^'")\s;]+)/.exec(text); if (u) out.imports.push({ url: u[1], line }); continue; }
        if (/^[@=+]/.test(text) && !/^@[\w-]+\s*:/.test(text)) continue; // @include, =mixin, +mixin
        const m = /^(\$[\w-]+|--[\w-]+|@[\w-]+|[a-z-]+)\s*:\s*(.+)$/i.exec(text) || /^:([a-z-]+)\s+(.+)$/.exec(text);
        if (!m) continue;
        let prop = m[1];
        const important = /!\s*important\s*$/i.test(m[2]);
        const value = collapse(m[2].replace(/!\s*important\s*$/i, ''));
        if (parent.kind === 'root') { if (/^[$@]/.test(prop)) out.scssVars[prop] = value; continue; }
        if (!prop.startsWith('--')) prop = prop.toLowerCase();
        const holder = parent.kind === 'fontface' ? parent.ff.decls : (parent.rule ||= mk(parent.selectors?.join(', ') || '', parent.selectors || [], parent.line, parent.context)).decls;
        holder.push({ prop, value, line, important, offset: at });
        continue;
      }
      if (text.startsWith('@')) {
        const m = /^@([\w-]+)\s*([\s\S]*)$/.exec(text);
        const name = m[1].toLowerCase(), params = collapse(m[2]);
        out.atRules.push({ name, params, line, context: [...parent.context] });
        const ctx = [...parent.context, `@${name}${params ? ' ' + params : ''}`];
        if (/keyframes$/.test(name)) {
          const kf = { name: params, line, steps: [], context: [...parent.context] };
          out.keyframes.push(kf);
          stack.push({ indent, kind: 'keyframes', kf, selectors: null, context: ctx, rule: null, line });
        } else if (name === 'font-face') {
          const ff = { line, decls: [], context: [...parent.context] };
          out.fontFaces.push(ff);
          stack.push({ indent, kind: 'fontface', ff, selectors: null, context: ctx, rule: null, line });
        } else stack.push({ indent, kind: 'at', selectors: parent.selectors, context: ctx, rule: null, line });
        continue;
      }
      if (/^[=+]/.test(text)) { stack.push({ indent, kind: 'mixin', selectors: null, context: parent.context, rule: null, line }); continue; }
      if (parent.kind === 'keyframes') {
        const rule = mk(text, splitSelectors(text), line, parent.context, { keyframes: parent.kf.name });
        parent.kf.steps.push(rule);
        stack.push({ indent, kind: 'rule', selectors: null, context: parent.context, rule, line });
        continue;
      }
      const own = splitSelectors(text);
      const sels = parent.selectors ? combine(parent.selectors, own) : own;
      stack.push({ indent, kind: 'rule', selectors: sels, context: [...parent.context], rule: mk(sels.join(', '), sels, line, [...parent.context]), line });
    }
  } catch {
    // best effort
  }
  return out;
  function mk(selector, selectors, line, context, extra = {}) {
    const rule = { selector, selectors, line, context, decls: [], ...extra };
    out.rules.push(rule);
    return rule;
  }
}
