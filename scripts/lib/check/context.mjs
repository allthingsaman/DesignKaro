// Builds the model `dk check` rules work on: every file read once (CSS rules, HTML tree, JavaScript
// with comments blanked, allow comments), grouped into sites.
import { makeLineOf, blankJsComments, keepRanges } from './text.mjs';
import { parseCss, parseDecls, parseSass } from './css.mjs';
import { parseHtml, walkEls, classesOf } from './html.mjs';
import { templateDialect, blankTemplate, hasIncludes, templateLiterals, blankInterpolations } from './templates.mjs';

const HTML_EXT = new Set(['.html', '.htm']);
const JS_EXT = new Set(['.js', '.mjs', '.ts', '.jsx', '.tsx']);
const CSS_EXT = new Set(['.css', '.scss', '.less', '.sass', '.styl']);

// Parse a stylesheet in its own dialect (the range [start, end) of `text`).
function parseStyles(text, lang, start, end, lineOf) {
  if (lang === 'sass' || ((lang === 'styl' || lang === 'stylus') && !/\{/.test(text.slice(start, end)))) return parseSass(text, { start, end, lineOf });
  return parseCss(text, { start, end, lineOf, scss: lang === 'scss' || lang === 'styl' || lang === 'stylus', less: lang === 'less' });
}

// ---------- one file ----------

export function buildFile(path, src, rel) {
  const ext = (/\.[^./\\]+$/.exec(path)?.[0] || '').toLowerCase();
  const lineOf = makeLineOf(src);
  // Server templates: blank their syntax (same length, same lines) before reading markup and styles.
  const dialect = CSS_EXT.has(ext) || JS_EXT.has(ext) ? null : templateDialect(path, src);
  let text = dialect ? blankTemplate(src, dialect) : src;
  const info = {
    path, rel, ext, src, text, lineOf, template: dialect, hasIncludes: dialect ? hasIncludes(src) : false,
    kind: HTML_EXT.has(ext) || dialect ? 'html' : CSS_EXT.has(ext) ? 'css' : JS_EXT.has(ext) ? 'js' : 'component',
    rules: [], keyframes: [], fontFaces: [], imports: [], atRules: [], scssVars: {},
    doc: null, isDocument: false, js: '', jsRanges: [], scripts: [], links: [], inline: [],
    allows: parseAllows(src, lineOf),
    iconNames: iconImports(src),
  };
  const addCss = (css) => {
    for (const r of css.rules) { r.file = info; info.rules.push(r); }
    info.keyframes.push(...css.keyframes);
    info.fontFaces.push(...css.fontFaces);
    info.imports.push(...css.imports);
    info.atRules.push(...css.atRules);
    Object.assign(info.scssVars, css.scssVars);
  };

  if (info.kind === 'css') {
    addCss(parseStyles(src, ext.slice(1), 0, src.length, lineOf));
    return info;
  }

  let mode = null;
  let docStart = 0;
  if (info.kind === 'html') mode = 'html';
  else if (ext === '.vue') mode = 'vue';
  else if (ext === '.svelte') mode = 'svelte';
  else if (ext === '.astro') {
    mode = 'astro';
    const fm = /^\s*---\r?\n[\s\S]*?\r?\n---\s*(\r?\n|$)/.exec(src);
    if (fm) { info.jsRanges.push([src.indexOf('---') + 3, fm[0].lastIndexOf('---')]); docStart = fm[0].length; }
  } else if (ext === '.jsx' || ext === '.tsx' || ((ext === '.js' || ext === '.mjs') && /(return|=>)\s*\(?\s*<[A-Za-z]/.test(src))) mode = 'jsx';

  if (info.kind === 'js') info.jsRanges.push([0, src.length]);

  // Markup and styles inside JavaScript: Lit html`…` / css`…`, Angular template: `…` / styles: [`…`]
  let inlineDoc = null;
  if (info.kind === 'js' && !mode) {
    const lits = templateLiterals(src);
    if (lits.length) {
      text = blankInterpolations(src, lits);
      info.text = text;
      const root = { type: 'root', tag: '#root', attrs: {}, dyn: new Set(), children: [], parent: null, start: 0, end: src.length, line: 1, _brace: 0 };
      const elements = [];
      for (const l of lits) {
        if (l.kind === 'css') { addCss(parseCss(text, { start: l.start, end: l.end, lineOf })); continue; }
        const d = parseHtml(text, { mode: 'html', start: l.start, end: l.end, lineOf });
        for (const ch of d.root.children) { ch.parent = root; root.children.push(ch); }
        elements.push(...d.elements);
      }
      if (elements.length) inlineDoc = { root, elements };
    }
  }

  if (mode || inlineDoc) {
    const doc = inlineDoc || parseHtml(text, { mode, start: docStart, lineOf });
    info.doc = doc;
    info.mode = mode || 'html';
    info.isDocument = !inlineDoc && mode !== 'jsx' && /<html[\s>]|<!doctype\s+html|<head[\s>]|<body[\s>]/i.test(text);
    for (const el of doc.elements) {
      // Razor tag helpers: <label asp-for="Email"> and <input asp-for="Email"> become for= and id=
      if (el.attrs['asp-for'] !== undefined) {
        if (el.tag === 'label' && el.attrs.for === undefined) el.attrs.for = el.attrs['asp-for'];
        if (/^(input|select|textarea)$/.test(el.tag) && el.attrs.id === undefined) el.attrs.id = el.attrs['asp-for'];
      }
      if (el.tag === 'style' && el.rawStart != null && mode !== 'jsx') {
        const lang = (el.attrs.lang || el.attrs.type || '').toLowerCase().replace(/^text\//, '');
        addCss(parseStyles(text, /^(scss|sass|less|styl|stylus)$/.test(lang) ? lang : 'css', el.rawStart, el.rawEnd, lineOf));
      } else if (el.tag === 'script') {
        const type = (el.attrs.type || '').toLowerCase();
        const inHead = !!closestTag(el, 'head');
        if (el.attrs.src !== undefined) info.scripts.push({ src: el.attrs.src, el, line: el.line, inHead, type });
        else if (el.rawStart != null && (!type || /javascript|module|babel|jsx|ts/.test(type))) info.jsRanges.push([el.rawStart, el.rawEnd]);
      } else if (el.tag === 'link' && el.attrs.href !== undefined) {
        info.links.push({ rel: (el.attrs.rel || '').toLowerCase(), href: el.attrs.href, el, line: el.line });
      }
      if (el.attrs.style !== undefined && !el.dyn.has('style') && el.attrs.style.trim()) {
        const decls = parseDecls(el.attrs.style).map((d) => ({ ...d, line: el.line }));
        const rule = { selector: '[style]', selectors: ['[style]'], line: el.line, context: [], decls, inline: true, el, file: info };
        info.inline.push(rule);
        info.rules.push(rule);
      }
    }
  }

  // JavaScript with comments blanked, same offsets as the file
  if (info.jsRanges.length) {
    let blanked = dialect ? text : src;
    for (const [a, b] of info.jsRanges) blanked = blankJsComments(blanked, a, b).text;
    info.js = keepRanges(blanked, info.jsRanges);
  }
  return info;
}

// Components imported from icon packages: import { Zap, Shield as S } from 'lucide-react'
const ICON_PKG = /^(lucide-react|lucide-vue-next|lucide-svelte|react-icons(\/.*)?|@heroicons\/.+|@tabler\/icons-(react|vue)|@phosphor-icons\/(react|vue)|phosphor-react|react-feather|@radix-ui\/react-icons|@iconify\/react|unplugin-icons.*|~icons\/.+)$/;
function iconImports(src) {
  const names = new Set();
  if (!/import/.test(src)) return names;
  for (const m of src.matchAll(/import\s+(?:(\w+)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s*['"]([^'"]+)['"]/g)) {
    if (!ICON_PKG.test(m[3])) continue;
    if (m[1]) names.add(m[1]);
    for (const part of (m[2] || '').split(',')) { const n = part.trim().split(/\s+as\s+/).pop(); if (n) names.add(n); }
  }
  return names;
}

function closestTag(el, tag) {
  for (let n = el.parent; n && n.type === 'el'; n = n.parent) if (n.tag === tag) return n;
  return null;
}

// ---------- allow comments ----------

const ALLOW_RE = /dk-allow(-file)?\s+([A-Z]\d{1,2}(?:\s*,\s*[A-Z]\d{1,2})*)\s*(?::([^\n]*?))?\s*(?:\*\/\s*\}?|-->|$)/gm;

export function parseAllows(src, lineOf) {
  const out = { lines: new Map(), file: [], bad: [] };
  if (!src.includes('dk-allow')) return out;
  let m;
  ALLOW_RE.lastIndex = 0;
  while ((m = ALLOW_RE.exec(src))) {
    const line = lineOf(m.index);
    const ids = m[2].split(/\s*,\s*/);
    const reason = (m[3] || '').trim();
    const entry = { ids, reason, line, fileWide: !!m[1] };
    if (reason.replace(/[^\p{L}\p{N}]/gu, '').length < 3) { out.bad.push(entry); continue; }
    if (entry.fileWide) out.file.push(entry);
    else {
      if (!out.lines.has(line)) out.lines.set(line, []);
      out.lines.get(line).push(entry);
    }
  }
  return out;
}

// ---------- the site ----------

const TOKEN_SEL = /^(?:(?::root|html|:host)(?:\[[^\]]*\]|\.[\w-]+|:not\([^)]*\)|:where\([^)]*\)|:is\([^)]*\)|:root)*|\[data-(?:theme|mode|color-scheme|scheme|look)[^\]]*\]|\.(?:theme-[\w-]+|dark|light))$/i;

export function isTokenRule(rule) {
  if (rule.atBlock === 'theme' || rule.atBlock === 'property') return true;
  if (rule.inline || rule.keyframes || !rule.selectors?.length) return false;
  return rule.selectors.every((s) => TOKEN_SEL.test(s.trim()));
}

export const isDarkRule = (rule) => rule.selectors?.some((s) => /dark/i.test(s)) || rule.context.some((c) => /prefers-color-scheme:\s*dark/i.test(c));

export function buildSite(files, { root, system = null, motion = 'quiet', existing = false, media = [] } = {}) {
  const rank = (f) => (f.isDocument && /(^|[\\/])index\.html?$/i.test(f.rel) ? 0 : f.isDocument ? 1 : 2);
  files = files.map((f, i) => [f, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[0].rel.split('/').length - b[0].rel.split('/').length || a[1] - b[1]).map((x) => x[0]);
  const site = { root, files, system, motion, existing, media, rules: [], vars: new Map(), docs: [], pages: [], tailwind: false };
  for (const f of files) {
    for (const r of f.rules) site.rules.push(r);
    if (f.doc) site.docs.push(f);
    if (f.isDocument) site.pages.push(f);
  }
  for (const r of site.rules) {
    r.token = isTokenRule(r);
    for (const d of r.decls) {
      if (!d.prop.startsWith('--')) continue;
      if (!site.vars.has(d.prop)) site.vars.set(d.prop, []);
      site.vars.get(d.prop).push({ value: d.value, token: r.token, dark: isDarkRule(r), rule: r, decl: d });
    }
  }
  site.scssVars = Object.assign({}, ...files.map((f) => f.scssVars));
  site.hasCss = site.rules.some((r) => !r.inline);
  // Tailwind: a config/import in CSS, the CDN, or many utility classes in markup
  let utilities = 0;
  for (const f of site.docs) {
    for (const el of f.doc.elements) for (const c of classesOf(el)) if (TW_HINT.test(c)) utilities++;
  }
  site.tailwind = utilities >= 12
    || files.some((f) => /@tailwind\s|@import\s+["']tailwindcss|cdn\.tailwindcss\.com|@theme\s*(inline\s*)?\{/.test(f.src));
  return site;
}

const TW_HINT = /^(?:[a-z0-9-]+:)*-?(?:p[xytrbl]?|m[xytrbl]?|gap|text|bg|rounded|shadow|w|h|min-h|max-w|flex|grid|items|justify|space-[xy]|font|leading|tracking|border|ring|from|to|via)-[\w./[\]#%-]+$/;

// Replace var(--x) (and $scss) with the token's value, first definition outside dark mode first.
export function resolveVars(site, value, depth = 0) {
  if (depth > 6 || !value) return value;
  let out = value.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\)[^()]*)*))?\)/g, (all, name, fb) => {
    const defs = site.vars.get(name) || [];
    const pick = defs.find((d) => d.token && !d.dark) || defs.find((d) => d.token) || defs[0];
    if (pick) return resolveVars(site, pick.value, depth + 1);
    return fb != null ? resolveVars(site, fb.trim(), depth + 1) : all;
  });
  if (/[$@]/.test(out)) out = out.replace(/[$@][\w-]+/g, (n) => site.scssVars[n] ?? n);
  return out;
}

// Every declaration in the site: [{ decl, rule, file }]
export function* allDecls(site) {
  for (const rule of site.rules) for (const decl of rule.decls) yield { decl, rule, file: rule.file };
}

// All declarations of a rule plus those of other rules with the same selector in the same file.
export function sameSelectorDecls(site, rule) {
  const out = [];
  for (const r of site.rules) if (r.file === rule.file && r.selector === rule.selector && sameContext(r, rule)) out.push(...r.decls);
  return out;
}
const sameContext = (a, b) => a.context.join('|') === b.context.join('|');

// Tailwind class -> { variants: ['md', 'hover'], base: 'text-center' }
export function tw(cls) {
  const parts = cls.replace(/^!/, '').split(':');
  return { variants: parts.slice(0, -1), base: parts[parts.length - 1].replace(/^!/, '') };
}

export const docEls = (file) => (file.doc ? file.doc.elements : []);
export { walkEls, classesOf };

// The site's own stylesheets and scripts linked from a page, as paths relative to the page.
export function localRefs(file) {
  const out = [];
  const local = (u) => u && !/^(?:[a-z]+:)?\/\//i.test(u) && !/^(data|mailto|tel|javascript):/i.test(u) && !u.startsWith('#');
  for (const l of file.links) if (/stylesheet/.test(l.rel) && local(l.href)) out.push(l.href.split(/[?#]/)[0]);
  for (const s of file.scripts) if (local(s.src)) out.push(s.src.split(/[?#]/)[0]);
  return out;
}
