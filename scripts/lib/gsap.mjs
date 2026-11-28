// dk gsap: the tested GSAP recipes, and pinned GSAP files for a site that hosts its own scripts.
//
//   dk gsap recipes [--json]
//   dk gsap add [--plugins ScrollTrigger,SplitText] [--out js/vendor] [--version 3.15.1] [--dry-run]
//
// GSAP's files are never kept in DesignKaro: `add` downloads them from cdnjs into the user's project,
// byte for byte, so GreenSock's licence header at the top of each file stays as it is.

import { readdirSync, readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve, relative, isAbsolute, sep } from 'node:path';
import { parseArgs, c, fail, SKILL_DIR } from './util.mjs';

export const DEFAULT_VERSION = '3.15.1';
export const DEFAULT_OUT = 'js/vendor';
export const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/gsap';
export const RECIPES_DIR = join(SKILL_DIR, 'references', 'gsap');

// Every plugin file GSAP 3 publishes, in a safe load order: a plugin always comes after the ones it
// needs (CustomBounce and CustomWiggle need CustomEase; MotionPathHelper needs MotionPathPlugin).
export const PLUGIN_ORDER = [
  'CustomEase', 'EasePack', 'CustomBounce', 'CustomWiggle', 'CSSRulePlugin',
  'ScrollTrigger', 'ScrollToPlugin', 'Observer', 'Flip', 'Draggable', 'InertiaPlugin',
  'SplitText', 'ScrambleTextPlugin', 'TextPlugin',
  'DrawSVGPlugin', 'MorphSVGPlugin', 'MotionPathPlugin', 'MotionPathHelper',
  'Physics2DPlugin', 'PhysicsPropsPlugin', 'PixiPlugin', 'EaselPlugin',
];
const NEEDS = { CustomBounce: ['CustomEase'], CustomWiggle: ['CustomEase'], MotionPathHelper: ['MotionPathPlugin'] };
// Plugins DesignKaro never ships, and why.
export const NEVER = {
  ScrollSmoother: 'it moves the whole page with transforms and breaks position: sticky; DesignKaro keeps native scrolling (references/gsap.md)',
  GSDevTools: 'it is a development tool and must never be shipped (dk check M5)',
};

const KNOWN = new Map([...PLUGIN_ORDER, ...Object.keys(NEVER)].map((n) => [n.toLowerCase(), n]));
// Short names people use: DrawSVG, MorphSVG, MotionPath, Inertia, ScrambleText, ScrollTo, Text, Physics2D…
for (const n of [...KNOWN.values()]) if (n.endsWith('Plugin')) KNOWN.set(n.slice(0, -6).toLowerCase(), n);

// '--plugins ScrollTrigger,splittext, Flip' -> { plugins: [...], unknown: [...], never: [...] }, in load order,
// with what they need added. 'gsap' (the core) is always loaded and may be named or not.
export function resolvePlugins(list) {
  const words = (Array.isArray(list) ? list : String(list || '').split(','))
    .map((w) => w.trim().replace(/\.min\.js$|\.js$/i, '')).filter(Boolean);
  const unknown = [], never = [], picked = new Set();
  for (const w of words) {
    if (/^gsap(-core)?$/i.test(w)) continue;
    const name = KNOWN.get(w.toLowerCase());
    if (!name) unknown.push(w);
    else if (NEVER[name]) never.push(name);
    else picked.add(name);
  }
  for (const n of [...picked]) for (const d of NEEDS[n] || []) picked.add(d);
  return { plugins: orderPlugins([...picked]), unknown, never };
}

export function orderPlugins(names) {
  return [...new Set(names)].sort((a, b) => PLUGIN_ORDER.indexOf(a) - PLUGIN_ORDER.indexOf(b));
}

export const isExactVersion = (v) => /^3\.\d+\.\d+$/.test(String(v));

// DK_GSAP_CDN replaces the CDN address (the tests use it to stand in an unreachable or local server).
export function cdnUrl(version, name, base = process.env.DK_GSAP_CDN || CDN) {
  if (!isExactVersion(version)) throw new Error(`not an exact GSAP 3 version: ${version}`);
  return `${base.replace(/\/+$/, '')}/${version}/${name}.min.js`;
}

// The files `add` writes, core first: [{ name, file, url }]
export function plan(version, plugins) {
  return ['gsap', ...plugins].map((name) => ({ name, file: `${name}.min.js`, url: cdnUrl(version, name) }));
}

// <script> tags for the page, in load order, with the site's own motion script last.
export function scriptTags(files, base) {
  const dir = base === '.' ? '' : base.split(sep).join('/').replace(/\/+$/, '');
  return [...files.map((f) => `<script src="${dir ? dir + '/' : ''}${f.file}" defer></script>`),
    '<script src="js/motion.js" defer></script>   <!-- your own motion script, always last -->'];
}

// A GSAP file as published: starts with GreenSock's licence comment naming the file and version.
export function hasLicenceHeader(text, version) {
  const head = text.slice(0, 600);
  return head.startsWith('/*!') && /@license/.test(head) && /GreenSock/.test(head) && (!version || head.includes(version));
}

// ---------------------------------------------------------------- recipes

// The recipes in one recipe file: its title (# line) and each recipe (## line), skipping code blocks.
// `items` counts numbered entries that start in bold ("1. **The same fade-up…**"), as in never.md.
export function parseRecipes(markdown) {
  let title = null, inCode = false, items = 0;
  const recipes = [];
  for (const line of markdown.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) { inCode = !inCode; continue; }
    if (inCode) continue;
    const h1 = /^#\s+(.+?)\s*$/.exec(line);
    if (h1 && !title) { title = h1[1]; continue; }
    const h2 = /^##\s+(.+?)\s*$/.exec(line);
    if (h2) recipes.push(h2[1]);
    if (/^\d+\.\s+\*\*/.test(line)) items++;
  }
  return { title, recipes, items };
}

export function listRecipes(dir = RECIPES_DIR) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.md')).sort()
    .map((file) => ({ file, ...parseRecipes(readFileSync(join(dir, file), 'utf8')) }));
}

// ---------------------------------------------------------------- downloading

function offlineMessage(version, plugins) {
  return [
    `Could not reach ${new URL(cdnUrl(version, 'gsap')).host}, so nothing was written. Check that this computer is online and try again,`,
    'or load GSAP straight from the CDN instead (pinned, deferred, core first):',
    ...plan(version, plugins).map((f) => `  <script src="${cdnUrl(version, f.name, CDN)}" defer></script>`),
  ].join('\n');
}

async function download(url, timeoutMs) {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) { const e = new Error(`HTTP ${res.status}`); e.status = res.status; throw e; }
  return Buffer.from(await res.arrayBuffer());
}

async function add(args) {
  const version = args.version === undefined ? DEFAULT_VERSION : String(args.version);
  if (args.version === true || !isExactVersion(version)) {
    return fail(`--version needs an exact GSAP 3 version like ${DEFAULT_VERSION} (never "latest" or "3"), got ${args.version === true ? 'nothing' : version}`);
  }
  if (args.plugins === true) return fail('--plugins needs a list, for example --plugins ScrollTrigger,SplitText');
  if (args.out === true) return fail('--out needs a folder, for example --out js/vendor');
  const { plugins, unknown, never } = resolvePlugins(args.plugins);
  for (const n of never) console.error(c.red('dk: ') + `${n} is left out: ${NEVER[n]}`);
  if (unknown.length) {
    return fail(`unknown GSAP plugin${unknown.length > 1 ? 's' : ''}: ${unknown.join(', ')}\n    known: ${PLUGIN_ORDER.join(', ')}`);
  }
  if (never.length && !plugins.length && String(args.plugins || '').trim()) return 2;

  const out = args.out === undefined ? DEFAULT_OUT : String(args.out);
  const files = plan(version, plugins);
  const dest = resolve(out);
  const shown = isAbsolute(out) ? (relative(process.cwd(), dest) || '.') : out;

  if (args['dry-run']) {
    console.log(c.bold(`GSAP ${version}`) + ` · would download ${files.length} file${files.length > 1 ? 's' : ''} into ${shown}/`);
    for (const f of files) console.log(`  ${f.url}`);
  } else {
    const timeout = Number(args.timeout) > 0 ? Number(args.timeout) * 1000 : 20000;
    const got = [];
    for (const f of files) {
      try {
        got.push({ ...f, body: await download(f.url, timeout) });
      } catch (e) {
        if (e.status === 404) return fail(`cdnjs has no ${f.file} for GSAP ${version}: check the version and the plugin name. Nothing was written.`, 1);
        if (e.status) return fail(`cdnjs answered HTTP ${e.status} for ${f.url}. Nothing was written; try again in a moment.`, 1);
        return fail(offlineMessage(version, plugins), 1);
      }
    }
    for (const f of got) {
      if (!hasLicenceHeader(f.body.toString('utf8', 0, 600), version)) {
        return fail(`${f.url} does not start with GreenSock's licence header for ${version}; it was not saved. Nothing was written.`, 1);
      }
    }
    mkdirSync(dest, { recursive: true });
    for (const f of got) writeFileSync(join(dest, f.file), f.body);
    const kb = Math.round(got.reduce((s, f) => s + f.body.length, 0) / 1024);
    console.log(c.green('✓ ') + `GSAP ${version}: ${got.map((f) => f.file).join(', ')} → ${shown}/ (${kb} KB, licence headers kept)`);
  }
  console.log('\nPut these at the end of the <head>, in this order:\n');
  for (const t of scriptTags(files, shown)) console.log(t);
  console.log(c.dim('\nKeep the files as they are: GreenSock\'s licence header must stay at the top of each.'));
  return 0;
}

function recipes(args) {
  const list = listRecipes();
  if (args.json) { console.log(JSON.stringify(list, null, 2)); return 0; }
  if (!list.length) return fail(`no recipe files found in ${RECIPES_DIR}`, 1);
  console.log(c.bold('DesignKaro GSAP recipes') + c.dim(`  (references/gsap/, each verified in examples/gsap-lab/)`));
  for (const r of list) {
    console.log(`\n${c.cyan(r.file.padEnd(16))} ${r.title || ''}`);
    r.recipes.forEach((name, i) => console.log(`  ${String(i + 1).padStart(2)}. ${name}${r.items && r.recipes.length === 1 ? ` (${r.items})` : ''}`));
  }
  console.log(c.dim('\nThe overview (when GSAP, loading, defaults) is references/gsap.md; the full API is references/vendor/gsap-skills/.'));
  return 0;
}

export const HELP = `dk gsap · GSAP for cinematic sites

  dk gsap recipes [--json]
      list the recipe files in references/gsap/ and the recipes in each

  dk gsap add [--plugins ScrollTrigger,SplitText,Flip] [--out ${DEFAULT_OUT}] [--version ${DEFAULT_VERSION}] [--dry-run]
      download the pinned GSAP core and the plugins you name from cdnjs into your project
      (licence headers kept), then print the <script> tags in the right order.
      Short names work too: DrawSVG, MorphSVG, MotionPath, Inertia, ScrambleText, ScrollTo.
      --dry-run   show what would be downloaded, without the network
      ScrollSmoother and GSDevTools are never added.

Loading from the CDN needs no command: see references/gsap.md § Loading.`;

export async function run(argv) {
  const [sub, ...rest] = argv;
  const args = parseArgs(rest, ['json', 'dry-run', 'help']);
  if (!sub || sub === '--help' || sub === '-h' || sub === 'help' || args.help) { console.log(HELP); return 0; }
  if (sub === 'recipes') return recipes(args);
  if (sub === 'add') return add(args);
  console.error(HELP);
  return fail(`unknown gsap command: ${sub} (use recipes or add)`);
}
