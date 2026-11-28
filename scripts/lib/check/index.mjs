// `dk check <paths>`: the static checks in docs/checks.md (groups T, F, M, L, A, C, I, S).
import { readFileSync, statSync, existsSync } from 'node:fs';
import { resolve, dirname, relative, sep, join, extname } from 'node:path';
import { parseArgs, walk, findSystem, c, SOURCE_EXT } from '../util.mjs';
import { buildFile, buildSite, localRefs } from './context.mjs';
import { INDENT_EXT, TPL_RE } from './templates.mjs';
import * as T from './rules/colour.mjs';
import * as F from './rules/type.mjs';
import * as M from './rules/motion.mjs';
import * as L from './rules/layout.mjs';
import * as A from './rules/access.mjs';
import * as C from './rules/copy.mjs';
import * as I from './rules/images.mjs';
import * as S from './rules/system.mjs';

const MODULES = [T, F, M, L, A, C, I, S];
export const GROUPS = { T: 'Colour and surfaces', F: 'Fonts and type', M: 'Motion', L: 'Layout', A: 'Access', C: 'Content and copy', I: 'Images and loading', S: 'The design system' };
const SIZES = { T: 14, F: 18, M: 16, L: 10, A: 11, C: 10, I: 10, S: 3 };
export const FLOOR = new Set(['T2', 'F3', 'M3', 'M4', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A11', 'C2']);
export const EXISTING = new Set(['T1', 'F2', 'F4']);
const ORDER = Object.keys(GROUPS);
// Printed order: every FAIL first, then every WARN; within a level the most harmful groups first.
const PRINT_ORDER = ['A', 'C', 'M', 'I', 'L', 'F', 'T', 'S'];
const MEDIA_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.mp4', '.webm', '.mov', '.m4v', '.ogv']);
const MAX_BYTES = 1.5 * 1024 * 1024;
const PER_FILE_SHOWN = 6;

const USAGE = `usage: dk check <files or folder> [--motion still|quiet|cinematic] [--existing] [--json] [--only T,M] [--skip C4]

  --motion     the site's motion level (default: .designkaro/system.md, else quiet)
  --existing   someone's existing site: their own tokens and fonts drop from FAIL to WARN
  --json       machine-readable output
  --only/--skip  groups (T F M L A C I S) or checks (C4), comma-separated

Every check is described in docs/checks.md.`;

// "T,M4" -> Set, or an error message
export function parseFilter(value, flag) {
  if (value === undefined) return { set: null };
  if (value === true || !String(value).trim()) return { error: `${flag} needs a list, like ${flag} T,M4` };
  const set = new Set();
  for (const raw of String(value).split(',').map((s) => s.trim().toUpperCase()).filter(Boolean)) {
    const m = /^([A-Z])(\d{1,2})?$/.exec(raw);
    if (m && m[1] === 'R') return { error: 'R checks run in the browser: use dk shots' };
    if (!m || !GROUPS[m[1]] || (m[2] && (+m[2] < 1 || +m[2] > SIZES[m[1]]))) return { error: `unknown check "${raw}" in ${flag} (groups: ${ORDER.join(' ')}; checks like C4)` };
    set.add(raw);
  }
  return { set };
}

const display = (abs, cwd) => {
  const r = relative(cwd, abs);
  return (r && !r.startsWith('..') ? r : abs).split(sep).join('/');
};
const NO_ALLOWS = { lines: new Map(), file: [], bad: [] };

function readSource(abs) {
  try {
    const st = statSync(abs);
    if (st.size > MAX_BYTES) return null;
    return readFileSync(abs, 'utf8');
  } catch { return null; }
}

const SITE_MARKERS = ['index.html', 'index.htm', 'package.json', '.designkaro', 'manage.py', 'pyproject.toml', 'Gemfile', 'composer.json',
  'pom.xml', 'build.gradle', 'build.gradle.kts', 'go.mod', 'mix.exs', 'Program.cs', 'config.ru', 'artisan',
  'app.py', 'wsgi.py', 'asgi.py', 'requirements.txt', 'Pipfile', 'setup.py', 'Cargo.toml', 'hugo.toml', '_config.yml'];
// An app folder holding its templates and its static files is one site, whatever its markers (Flask,
// Express with views/, Spring's resources/): templates/index.html must not split it in two.
const APP_PAIRS = [['templates', 'static'], ['templates', 'public'], ['views', 'public'], ['views', 'static']];
const isAppFolder = (d) => APP_PAIRS.some(([t, s]) => existsSync(join(d, t)) && existsSync(join(d, s)));

// Folders of generated or third-party files in other stacks (Python, Java, .NET, PHP, Elixir, Rails).
const GENERATED = new Set(['.venv', 'venv', '__pycache__', 'site-packages', 'staticfiles', '.tox', '.mypy_cache', '.pytest_cache',
  'target', '_build', 'deps', '.gradle', '.idea', '.vs', 'packs', 'node_modules']);
export function skipGenerated(name, full) {
  if (GENERATED.has(name)) return true;
  if ((name === 'bin' || name === 'obj') && (existsSync(join(full, 'Debug')) || existsSync(join(full, 'Release')))) return true;
  if (name === 'framework' && /[\\/]storage$/.test(dirname(full))) return true; // Laravel compiled views
  if (name === 'cache' && /[\\/](var|bootstrap)$/.test(dirname(full))) return true; // Symfony, Laravel
  if (name === 'assets' && /[\\/]public$/.test(dirname(full)) && existsSync(join(full, '.sprockets-manifest.json'))) return true; // Rails
  return false;
}

// The highest folder between the file and the path given that looks like a site root.
function siteRootFor(file, argRoot, cache) {
  const marked = (d) => {
    if (!cache.has(d)) cache.set(d, SITE_MARKERS.some((m) => existsSync(join(d, m))) || isAppFolder(d));
    return cache.get(d);
  };
  let dir = dirname(file);
  let highest = null;
  for (;;) {
    if (marked(dir)) highest = dir;
    if (dir === argRoot || !dir.startsWith(argRoot)) break;
    const up = dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return highest ?? argRoot;
}

// Read the paths from disk and run every check. Returns { findings, counts, files, sites, errors }.
export async function checkFiles(paths, options = {}) {
  const cwd = options.cwd ?? process.cwd();
  const groups = new Map();
  const loaded = new Set();
  const skipped = [];
  const cache = new Map();
  const group = (key, root) => {
    if (!groups.has(key)) groups.set(key, { root, files: [], media: [], dirs: [] });
    return groups.get(key);
  };
  const load = (g, abs) => {
    if (loaded.has(abs)) return null;
    const src = readSource(abs);
    if (src == null) return null;
    loaded.add(abs);
    const info = buildFile(abs, src, display(abs, cwd));
    g.files.push(info);
    return info;
  };

  for (const p of paths) {
    const abs = resolve(cwd, p);
    let st;
    try { st = statSync(abs); } catch { continue; }
    if (st.isDirectory()) {
      for (const f of walk([abs], SOURCE_EXT, skipGenerated)) load(group(siteRootFor(f, abs, cache), siteRootFor(f, abs, cache)), f);
      for (const f of walk([abs], INDENT_EXT, skipGenerated)) skipped.push(display(f, cwd));
      for (const m of walk([abs], MEDIA_EXT, skipGenerated)) {
        const root = siteRootFor(m, abs, cache);
        try { group(root, root).media.push({ path: m, rel: display(m, cwd), size: statSync(m).size }); } catch { /* unreadable */ }
      }
    } else if (INDENT_EXT.has(extname(abs).toLowerCase())) {
      skipped.push(display(abs, cwd));
    } else if (SOURCE_EXT.has(extname(abs).toLowerCase()) && !/\.min\.[a-z]+$/i.test(abs)) {
      load(group('<files>', dirname(abs)), abs);
    }
  }

  // follow the pages' own stylesheets and scripts (and CSS @imports) one level at a time
  for (const g of groups.values()) {
    for (let k = 0; k < g.files.length && g.files.length < 400; k++) {
      const f = g.files[k];
      const refs = [...localRefs(f), ...f.imports.map((i) => i.url).filter((u) => !/^(?:[a-z]+:)?\/\//i.test(u) && !u.startsWith('data:'))];
      for (const ref of refs) {
        let target;
        try { target = ref.startsWith('/') ? join(g.root, decodeURI(ref)) : resolve(dirname(f.path), decodeURI(ref)); } catch { continue; }
        if (!SOURCE_EXT.has(extname(target).toLowerCase()) || /\.min\.[a-z]+$/i.test(target) || /[\\/]node_modules[\\/]/.test(target)) continue;
        if (existsSync(target)) load(g, target);
      }
    }
  }

  const sites = [];
  for (const g of groups.values()) {
    if (!g.files.length) continue;
    // PNG photos linked from pages
    const pngRefs = [];
    for (const f of g.files) {
      if (!f.doc) continue;
      for (const el of f.doc.elements) {
        const src = el.tag === 'img' ? el.attrs.src : null;
        if (!src || !/\.png(\?|#|$)/i.test(src) || /^(?:[a-z]+:)?\/\//i.test(src) || src.startsWith('data:')) continue;
        let target;
        try { target = src.startsWith('/') ? join(g.root, decodeURI(src.split(/[?#]/)[0])) : resolve(dirname(f.path), decodeURI(src.split(/[?#]/)[0])); } catch { continue; }
        let size;
        try { size = statSync(target).size; } catch { continue; }
        if (size > 500 * 1024) { if (!g.media.some((m) => m.path === target)) g.media.push({ path: target, rel: display(target, cwd), size }); }
        else if (size > 200 * 1024) pngRefs.push({ file: f, line: el.line, src: src.split('/').pop(), size });
      }
    }
    const system = options.system !== undefined ? options.system : findSystem(g.root);
    sites.push({ root: g.root, files: g.files, system, media: g.media, pngRefs });
  }
  return { ...analyse(sites, options), skipped };
}

// Run the checks on in-memory files: { 'index.html': '…', 'css/site.css': '…' }. For tests.
// options.system: the text of .designkaro/system.md (optional).
export async function checkSources(sources, options = {}) {
  const files = Object.entries(sources).map(([name, src]) => buildFile(name, src, name));
  let system = null;
  if (typeof options.system === 'string') {
    const text = options.system;
    system = { path: '.designkaro/system.md', root: '.', text, motion: /^\s*motion:\s*(still|quiet|cinematic)\b/mi.exec(text)?.[1]?.toLowerCase() ?? null, look: /^\s*look:\s*([\w-]+)/mi.exec(text)?.[1] ?? null };
  }
  const media = (options.media || []).map((m) => ({ path: m.path, rel: m.path, size: m.size }));
  return analyse([{ root: '.', files, system, media, pngRefs: [] }], options);
}

function analyse(sites, options) {
  const raw = [];
  const errors = [];
  const summary = [];
  let fileCount = 0;
  for (const s of sites) {
    const motion = options.motion ?? s.system?.motion ?? 'quiet';
    const media = s.media.map((m) => ({ ...m, file: { path: m.path, rel: m.rel, allows: NO_ALLOWS, lineOf: () => 0 } }));
    const site = buildSite(s.files, { root: s.root, system: s.system, motion, existing: !!options.existing, media });
    site.pngRefs = s.pngRefs;
    fileCount += s.files.length;
    summary.push({ root: s.root, files: s.files.length, motion, system: s.system?.path ?? null });
    const add = (f) => raw.push(f);
    for (const mod of MODULES) {
      try { mod.check(site, add); } catch (e) { errors.push(`${mod.group}: ${e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e}`); }
    }
    // allows written without a reason are ignored, and said so
    for (const f of s.files) {
      for (const bad of f.allows.bad) {
        raw.push({ id: bad.ids[0], level: 'WARN', file: f, line: bad.line, badAllow: true,
          message: `dk-allow ${bad.ids.join(', ')} has no reason, so it is ignored`, fix: `write why it stays after a colon: dk-allow ${bad.ids[0]}: <reason>` });
      }
    }
  }

  const only = options.only instanceof Set ? options.only : parseFilter(options.only, '--only').set;
  const skip = options.skip instanceof Set ? options.skip : parseFilter(options.skip, '--skip').set;
  const keep = (id) => (!only || only.has(id) || only.has(id[0])) && !(skip && (skip.has(id) || skip.has(id[0])));

  const seen = new Set();
  const findings = [];
  for (const f of raw) {
    if (!keep(f.id)) continue;
    const key = `${f.id}|${f.file.rel}|${f.line}|${f.message}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const out = { id: f.id, level: f.level, file: f.file.rel, line: f.line || 0, message: f.message.replace(TPL_RE, '{…}'), fix: f.fix };
    if (options.existing && EXISTING.has(f.id) && out.level === 'FAIL') { out.level = 'WARN'; out.existing = true; }
    if (FLOOR.has(f.id)) out.floor = true;
    if (!f.badAllow) {
      const allows = f.file.allows || NO_ALLOWS;
      const lines = new Set([f.line, f.line - 1, ...(f.anchors || []).flatMap((a) => [a, a - 1])]);
      let match = allows.file.find((a) => a.ids.includes(f.id));
      if (!match) for (const l of lines) { match = (allows.lines.get(l) || []).find((a) => a.ids.includes(f.id)); if (match) break; }
      if (match) {
        if (FLOOR.has(f.id)) out.note = 'Floor check: dk-allow does not apply';
        else if (out.level === 'FAIL') out.note = 'only a WARN can be allowed: fix this one';
        else { out.allowed = true; out.reason = match.reason; }
      }
    }
    findings.push(out);
  }
  findings.sort((a, b) => ORDER.indexOf(a.id[0]) - ORDER.indexOf(b.id[0]) || (a.level === b.level ? 0 : a.level === 'FAIL' ? -1 : 1)
    || +a.id.slice(1) - +b.id.slice(1) || a.file.localeCompare(b.file) || a.line - b.line);
  const counts = {
    fail: findings.filter((f) => !f.allowed && f.level === 'FAIL').length,
    warn: findings.filter((f) => !f.allowed && f.level === 'WARN').length,
    allowed: findings.filter((f) => f.allowed).length,
  };
  return { findings, counts, files: fileCount, sites: summary, errors };
}

// ---------- printing ----------

export function formatText(result) {
  const out = [];
  const shown = result.findings.filter((f) => !f.allowed);
  const loc = (f) => (f.line ? `${f.file}:${f.line}` : f.file);
  const width = Math.min(40, Math.max(20, ...shown.map((f) => loc(f).length)));
  const perFile = new Map();
  for (const level of ['FAIL', 'WARN']) for (const g of PRINT_ORDER) {
    const items = shown.filter((f) => f.id[0] === g && f.level === level)
      .sort((a, b) => +a.id.slice(1) - +b.id.slice(1) || a.file.localeCompare(b.file) || a.line - b.line);
    if (!items.length) continue;
    out.push('', c.dim(`${g} · ${GROUPS[g]}`));
    for (const f of items) {
      const k = `${f.id}|${f.file}`;
      const n = (perFile.get(k) || 0) + 1;
      perFile.set(k, n);
      if (n > PER_FILE_SHOWN) continue;
      const lvl = f.level === 'FAIL' ? c.red('FAIL') : c.yellow('WARN');
      const l = loc(f);
      out.push(`${lvl}  ${c.bold(f.id.padEnd(4))}${l.padEnd(width)} ${f.message}${f.note ? c.dim(` (${f.note})`) : ''}`);
      out.push(`          ${c.dim('→')} ${f.fix}`);
      if (n === PER_FILE_SHOWN) {
        const total = items.filter((x) => `${x.id}|${x.file}` === k).length;
        if (total > n) out.push(c.dim(`          … ${total - n} more ${f.id} in ${f.file} (--json lists them all)`));
      }
    }
  }
  const { fail, warn, allowed } = result.counts;
  out.push('');
  if (result.skipped?.length) out.push(c.dim(`note: ${result.skipped.length} Pug / Slim / Haml file${result.skipped.length === 1 ? '' : 's'} not read (indentation templates): ${result.skipped.slice(0, 3).join(', ')}${result.skipped.length > 3 ? ', …' : ''}`));
  out.push(c.dim(`checked ${result.files} file${result.files === 1 ? '' : 's'} · motion: ${[...new Set(result.sites.map((s) => s.motion))].join(', ') || 'quiet'}`));
  const line = `${fail} FAIL · ${warn} WARN · ${allowed} allowed`;
  out.push(fail ? c.red(line) : warn ? c.yellow(line) : c.green(line));
  return out.join('\n');
}

export async function run(args) {
  const a = parseArgs(args, ['existing', 'json', 'help', 'h']);
  if (a.help || a.h) { console.log(USAGE); return 0; }
  if (!a._.length) { console.error(c.red('dk check: ') + 'say what to check: a folder or files\n\n' + USAGE); return 2; }
  if (a.motion !== undefined && !/^(still|quiet|cinematic)$/.test(String(a.motion))) { console.error(c.red('dk check: ') + `--motion is still, quiet or cinematic (got "${a.motion === true ? '' : a.motion}")`); return 2; }
  const only = parseFilter(a.only, '--only');
  const skip = parseFilter(a.skip, '--skip');
  for (const x of [only, skip]) if (x.error) { console.error(c.red('dk check: ') + x.error); return 2; }
  const missing = a._.filter((p) => !existsSync(resolve(p)));
  if (missing.length) { console.error(c.red('dk check: ') + `nothing at ${missing.join(', ')}`); return 2; }
  const result = await checkFiles(a._, { motion: a.motion, existing: !!a.existing, only: only.set, skip: skip.set });
  if (!result.files) {
    if (result.skipped?.length) { console.log(formatText(result)); return 0; }
    console.error(c.red('dk check: ') + `no HTML, CSS or JavaScript files in ${a._.join(', ')}`); return 2;
  }
  for (const e of result.errors) console.error(c.yellow('dk check: a rule failed to run: ') + e);
  if (a.json) console.log(JSON.stringify(result, null, 2));
  else console.log(formatText(result));
  return result.counts.fail > 0 ? 1 : 0;
}
