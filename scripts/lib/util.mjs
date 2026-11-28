// Shared helpers for dk.mjs: arguments, terminal colour, walking a project's files.
import { readdirSync, statSync, existsSync, readFileSync } from 'node:fs';
import { join, extname, basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SKILL_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

// parseArgs(['a', '--x', '1', '--flag', '--k=v']) -> { _: ['a'], x: '1', flag: true, k: 'v' }
// Flags named in `booleans` never take the next word as their value.
export function parseArgs(argv, booleans = []) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq > 0) { out[a.slice(2, eq)] = a.slice(eq + 1); continue; }
      const key = a.slice(2);
      const next = argv[i + 1];
      if (!booleans.includes(key) && next !== undefined && !next.startsWith('--')) { out[key] = next; i++; }
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

const tty = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (s) => (tty ? `\x1b[${code}m${s}\x1b[0m` : String(s));
export const c = { red: paint(31), yellow: paint(33), green: paint(32), dim: paint(2), bold: paint(1), cyan: paint(36) };

export const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', '.next', 'out', 'vendor', '.git', '.designkaro', '.svelte-kit', '.astro', '.cache', 'coverage', '.hallmark']);
export const SOURCE_EXT = new Set(['.html', '.htm', '.css', '.scss', '.js', '.mjs', '.jsx', '.tsx', '.ts', '.vue', '.svelte', '.astro',
  // server templates: Django/Jinja2, ERB, Blade/PHP, Twig, JSP, Razor, Go, templ, Phoenix, Handlebars, EJS, Nunjucks, Liquid, Smarty
  '.jinja', '.jinja2', '.j2', '.djhtml', '.erb', '.php', '.twig', '.jsp', '.jspx', '.cshtml', '.razor', '.gohtml', '.tmpl', '.tpl',
  '.templ', '.heex', '.eex', '.leex', '.hbs', '.handlebars', '.mustache', '.ejs', '.njk', '.liquid',
  // stylesheets
  '.less', '.sass', '.styl']);

// Every source file under the given paths (files are taken as given; folders are walked).
// `skip(name, fullPath)` may leave out more folders than SKIP_DIRS (optional).
export function walk(paths, exts = SOURCE_EXT, skip = null) {
  const files = [];
  const visit = (p) => {
    let st;
    try { st = statSync(p); } catch { return; }
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(basename(p)) || (skip && skip(basename(p), p))) return;
      for (const name of readdirSync(p).sort()) visit(join(p, name));
    } else if (exts.has(extname(p).toLowerCase()) && !/\.min\.[a-z]+$/i.test(p)) files.push(p);
  };
  for (const p of paths) visit(resolve(p));
  return files;
}

// Look upwards from `start` for `.designkaro/system.md` and read its `motion:` line.
export function findSystem(start) {
  let dir = resolve(start);
  try { if (statSync(dir).isFile()) dir = dirname(dir); } catch { return null; }
  for (;;) {
    const f = join(dir, '.designkaro', 'system.md');
    if (existsSync(f)) {
      const text = readFileSync(f, 'utf8');
      const motion = /^\s*motion:\s*(still|quiet|cinematic)\b/mi.exec(text)?.[1]?.toLowerCase() ?? null;
      const look = /^\s*look:\s*([\w-]+)/mi.exec(text)?.[1] ?? null;
      return { path: f, root: dir, motion, look, text };
    }
    const up = dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

export function fail(msg, code = 2) { console.error(c.red('dk: ') + msg); return code; }
