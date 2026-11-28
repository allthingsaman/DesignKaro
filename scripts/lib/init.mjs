// dk init --look <slug> [--out <dir>] [--both] [--tailwind] [--force]
// Writes tokens.css (the look as CSS custom properties) and base.css (the floor) into a project.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve, relative, sep, dirname, basename } from 'node:path';
import { parseArgs, c, fail, SKILL_DIR } from './util.mjs';
import { loadLooks, findLook, remember } from './looks.mjs';
import { oklchToHex } from './colour.mjs';

const px = (n) => `${+(n / 16).toFixed(4)}rem`;

// A fluid size between a phone (360px) and a desktop (1440px) viewport.
function fluid(minPx, maxPx) {
  if (Math.abs(maxPx - minPx) < 0.25) return px(maxPx);
  const slope = (maxPx - minPx) / (1440 - 360);
  const intercept = minPx - slope * 360;
  return `clamp(${px(Math.min(minPx, maxPx))}, ${px(intercept)} + ${+(slope * 100).toFixed(3)}vw, ${px(Math.max(minPx, maxPx))})`;
}

// Type steps -1..6 from the look's base size and its phone and desktop ratios (a modular scale,
// not the 12/14/16/18/24/30/36/48 ladder every generator uses).
export function typeScale({ base, ratioPhone, ratioDesktop }) {
  // Step -1 (captions, labels) is one fixed size: about 82% of the body, never under 13px.
  const steps = { [-1]: px(Math.max(13, Math.round(base * 0.82 * 4) / 4)) };
  // On a phone the two largest steps are capped (2.3x and 2.6x the body) so a long word still fits a
  // 360px screen without breaking in the middle.
  const phoneCap = { 5: base * 2.3, 6: base * 2.6 };
  for (let n = 0; n <= 6; n++) steps[n] = fluid(Math.min(base * ratioPhone ** n, phoneCap[n] ?? Infinity), base * ratioDesktop ** n);
  return steps;
}

const COLOUR_NAMES = { bg: 'bg', bg2: 'bg-2', bg3: 'bg-3', text: 'text', text2: 'text-2', text3: 'text-3', line: 'line', line2: 'line-2', accent: 'accent', onAccent: 'on-accent', band: 'band', onBand: 'on-band' };

// The main roles, then the look's optional extra colours (palette.extra: { name: 'oklch(…)' }), each
// with a job its card names (looks/cards/<slug>.md), written as --name.
function colourBlock(p, indent = '  ') {
  const main = Object.entries(COLOUR_NAMES).map(([k, name]) => `${indent}--${name}: ${p[k]};`).join('\n') + `\n${indent}--focus: var(--accent);`;
  const extra = Object.entries(p.extra || {});
  return extra.length ? `${main}\n${indent}/* this look's extra colours: each has one job (see the look's card) */\n${extra.map(([name, v]) => `${indent}--${name}: ${v};`).join('\n')}` : main;
}

const isDarkPalette = (p) => /oklch\(\s*([\d.]+)%/.exec(p.bg) && Number(/oklch\(\s*([\d.]+)%/.exec(p.bg)[1]) < 50;

export function fontStack(f) { return `'${f.family}', ${f.fallback}`; }

// The Google Fonts stylesheet for the look's Google families (null when it has none).
export function googleUrl(look) {
  const specs = Object.values(look.fonts).filter((f) => (f.source || 'google') === 'google').map((f) => f.google).filter(Boolean);
  return specs.length ? `https://fonts.googleapis.com/css2?${specs.map((s) => 'family=' + s).join('&')}&display=swap` : null;
}

// Every font the look needs, from every source: { preconnect: [{ href, crossorigin }], stylesheets: [href] }.
// Fontshare (ITF Free Font License) gets one stylesheet per family: its CDN answers a request for two
// families with only the first.
export function fontLinks(look) {
  const preconnect = [], stylesheets = [];
  const g = googleUrl(look);
  if (g) {
    preconnect.push({ href: 'https://fonts.googleapis.com', crossorigin: false }, { href: 'https://fonts.gstatic.com', crossorigin: true });
    stylesheets.push(g);
  }
  const fs = Object.values(look.fonts).filter((f) => f.source === 'fontshare' && f.fontshare).map((f) => f.fontshare);
  if (fs.length) {
    preconnect.push({ href: 'https://api.fontshare.com', crossorigin: false }, { href: 'https://cdn.fontshare.com', crossorigin: true });
    for (const spec of new Set(fs)) stylesheets.push(`https://api.fontshare.com/v2/css?f[]=${spec}&display=swap`);
  }
  return { preconnect, stylesheets };
}

// The <link> lines for the <head>, in order.
export function fontLinkTags(look) {
  const { preconnect, stylesheets } = fontLinks(look);
  return [
    ...preconnect.map((p) => `<link rel="preconnect" href="${p.href}"${p.crossorigin ? ' crossorigin' : ''}>`),
    ...stylesheets.map((h) => `<link rel="stylesheet" href="${h}">`),
  ];
}

export function tokensCss(look, { both = false } = {}) {
  const s = look.scale, f = look.fonts, sh = look.shape;
  const steps = typeScale(s);
  const main = look.light, alt = look.dark || look.lightAlt;
  const mainDark = isDarkPalette(main);
  const ui = f.ui || f.body;
  const mono = f.mono ? fontStack(f.mono) : "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace";
  const lines = [];
  lines.push(`/* DesignKaro · look: ${look.slug} (${look.name}) · ${new Date().toISOString().slice(0, 10)}`);
  lines.push(`   ${look.feel}`);
  lines.push('   Change the site\'s colours and fonts here, and only here. */', '');
  lines.push(':root {');
  lines.push(`  --scheme: ${mainDark ? 'dark' : 'light'};`);
  lines.push(colourBlock(main));
  lines.push('');
  lines.push(`  --font-display: ${fontStack(f.display)};`);
  lines.push(`  --font-body: ${fontStack(f.body)};`);
  lines.push(`  --font-ui: ${fontStack(ui)};`);
  lines.push(`  --font-mono: ${mono};`);
  lines.push(`  --weight-display: ${f.display.weight};`);
  lines.push(`  --weight-body: ${f.body.weight};`);
  lines.push(`  --weight-strong: ${f.body.strong || 600};`);
  if (f.display.stretch) lines.push(`  --stretch-display: ${f.display.stretch};`);
  lines.push('');
  for (let n = -1; n <= 6; n++) lines.push(`  --step-${n < 0 ? '-1' : n}: ${steps[n]};`);
  lines.push(`  --leading-body: ${s.leadingBody};`);
  lines.push(`  --leading-display: ${s.leadingDisplay};`);
  lines.push(`  --leading-tight: ${Math.max(s.leadingDisplay, 1.2)};`);
  lines.push(`  --tracking-display: ${s.trackingDisplay};`);
  lines.push(`  --measure: ${s.measure || '30em'};  /* about 66 characters of this look's text face */`);
  lines.push('');
  const space = { '3xs': 2, '2xs': 4, xs: 8, s: 12, m: 16, l: 24, xl: 32, '2xl': 48, '3xl': 64, '4xl': 96, '5xl': 128 };
  for (const [k, v] of Object.entries(space)) lines.push(`  --space-${k}: ${px(v)};`);
  lines.push(`  --section: ${fluid(64, 144)};`);
  lines.push(`  --gutter: ${fluid(16, 48)};`);
  lines.push(`  --container: ${px(sh.container)};`);
  lines.push('');
  sh.radius.forEach((r, i) => lines.push(`  --radius-${i + 1}: ${r ? px(r) : '0'};`));
  lines.push(`  --shadow: ${sh.shadow};`);
  lines.push(`  --rule: ${sh.rule};`);
  lines.push('');
  lines.push('  --dur-1: 120ms;  /* press, tick, colour */');
  lines.push('  --dur-2: 220ms;  /* hover, menu, tooltip */');
  lines.push('  --dur-3: 420ms;  /* drawer, modal, accordion */');
  lines.push('  --dur-4: 700ms;  /* an entrance reveal, stagger included */');
  lines.push('  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);');
  lines.push('  --ease-in: cubic-bezier(0.64, 0, 0.78, 0);');
  lines.push('  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);');
  lines.push('  --ease-heavy: cubic-bezier(0.16, 1, 0.3, 1);  /* big moves: hero, page change */');
  lines.push('');
  lines.push('  --z-raised: 10; --z-sticky: 100; --z-overlay: 200; --z-modal: 300; --z-toast: 400;');
  lines.push('}');
  if (both && alt) {
    const altDark = isDarkPalette(alt);
    const q = altDark ? 'dark' : 'light';
    lines.push('', `/* The ${q} version, used when the visitor's device asks for it (or with data-scheme="${q}" on <html>). */`);
    lines.push(`@media (prefers-color-scheme: ${q}) {`, '  :root:not([data-scheme]) {', `    --scheme: ${q};`, colourBlock(alt, '    '), '  }', '}');
    lines.push(`:root[data-scheme="${q}"] {`, `  --scheme: ${q};`, colourBlock(alt), '}');
  }
  return lines.join('\n') + '\n';
}

export function tailwindTheme(look) {
  const map = Object.values(COLOUR_NAMES).map((n) => `  --color-${n}: var(--${n});`).join('\n');
  return `@theme inline {\n${map}\n  --font-display: var(--font-display);\n  --font-body: var(--font-body);\n  --radius-sm: var(--radius-1);\n  --radius-md: var(--radius-2);\n  --radius-lg: var(--radius-3);\n}\n`;
}

// The site's own folder, whatever folder dk runs in: the nearest of --out and the two folders above it
// that holds index.html, package.json or .designkaro/; else the parent of a css/styles folder; else --out.
export function siteRootOf(out) {
  let d = out;
  for (let i = 0; i < 3; i++) {
    if (['index.html', 'package.json', '.designkaro'].some((n) => existsSync(join(d, n)))) return d;
    if (dirname(d) === d) break;
    d = dirname(d);
  }
  return /^(css|styles?|assets|static|public)$/i.test(basename(out)) ? dirname(out) : out;
}

// Server frameworks serve a static folder under their own helper, so a page's <head> cannot link
// css/tokens.css by a relative path. Returns { kind, appRoot, inStatic } when out is inside one.
export function servedStatic(out) {
  const parts = resolve(out).split(sep);
  for (let i = parts.length - 1; i > 0; i--) {
    const name = parts[i];
    if (!/^(static|public|wwwroot)$/i.test(name)) continue;
    const appRoot = parts.slice(0, i).join(sep) || sep;
    const inStatic = parts.slice(i + 1).join('/');
    const has = (f) => existsSync(join(appRoot, f));
    const upHas = (f) => has(f) || existsSync(join(dirname(appRoot), f));
    if (name === 'static' && upHas('manage.py')) return { kind: 'django', appRoot, inStatic };
    if (name === 'static' && (has('templates') || has('app.py') || has('wsgi.py') || has('__init__.py'))) return { kind: 'flask', appRoot, inStatic };
    if (name === 'public' && has('artisan')) return { kind: 'laravel', appRoot, inStatic };
    if (name === 'public' && (has('Gemfile') || has('config.ru'))) return { kind: 'rails', appRoot, inStatic };
    if (name === 'wwwroot') return { kind: 'dotnet', appRoot, inStatic };
    return null;
  }
  return null;
}
const STATIC_LINK = {
  django: (p) => `{% static '${p}' %}`,
  flask: (p) => `{{ url_for('static', filename='${p}') }}`,
  laravel: (p) => `{{ asset('${p}') }}`,
  rails: (p) => `/${p}`,
  dotnet: (p) => `~/${p}`,
};
const LAYOUT = {
  django: 'your base template (templates/base.html), after {% load static %}',
  flask: 'your base template (templates/base.html)',
  laravel: 'your layout (resources/views/layouts/app.blade.php or the layout component)',
  rails: 'app/views/layouts/application.html.erb',
  dotnet: 'the shared layout (Pages/Shared/_Layout.cshtml or Views/Shared/_Layout.cshtml)',
};

const USAGE = `dk init --look <slug> [--out <folder>] [--both] [--tailwind] [--force]

  Writes tokens.css (the look's colours, fonts, sizes, spacing and timing) and base.css (the floor)
  into --out (default: this folder), and prints the <head> lines for your pages.

  --look <slug>   one of the looks (dk looks list)
  --out <folder>  where the two files go, e.g. css
  --both          also write the look's other colour scheme (dark or light), used when the device asks for it
  --tailwind      also print a Tailwind v4 @theme block that maps the tokens
  --force         replace tokens.css and base.css if they exist
  --no-history    do not record the look as used on this computer (for tests and trials)

  To only read a look's values, use: dk looks tokens <slug>`;

export async function run(argv) {
  const args = parseArgs(argv, ['both', 'tailwind', 'force', 'help', 'no-history']);
  if (args.help || args._[0] === 'help') { console.log(USAGE); return 0; }
  if (!args.look) return fail('say which look: dk init --look <slug>   (dk looks list shows them; dk init --help for the options)');
  const looks = loadLooks();
  const look = findLook(looks, args.look);
  if (!look) return fail(`no look called "${args.look}". These exist: ${looks.map((l) => l.slug).join(', ')}`);
  const out = resolve(args.out || '.');
  mkdirSync(out, { recursive: true });
  const targets = [['tokens.css', tokensCss(look, { both: !!args.both })], ['base.css', readFileSync(join(SKILL_DIR, 'assets', 'base.css'), 'utf8')]];
  for (const [name, text] of targets) {
    const file = join(out, name);
    if (existsSync(file) && !args.force) { console.log(c.yellow(`kept ${file} (it exists; --force replaces it)`)); continue; }
    writeFileSync(file, text);
    console.log(c.green('wrote ') + file);
  }
  const theme = oklchToHex(look.light.bg);
  // Paths as seen from the site's own folder (where its pages are).
  const served = servedStatic(out);
  const root = served ? served.appRoot : siteRootOf(out);
  const rel = served
    ? (name) => STATIC_LINK[served.kind]([served.inStatic, name].filter(Boolean).join('/'))
    : (name) => (relative(root, join(out, name)) || name).split(sep).join('/');
  console.log(served
    ? `\nPut these in the <head> of ${LAYOUT[served.kind]}, in this order:\n`
    : `\nPut these in the <head> of every page in ${root} (adjust the paths for pages in sub-folders), in this order:\n`);
  for (const tag of fontLinkTags(look)) console.log(tag);
  console.log(`<link rel="stylesheet" href="${rel('tokens.css')}">\n<link rel="stylesheet" href="${rel('base.css')}">\n<link rel="stylesheet" href="${rel('site.css')}">  <!-- the site's own styles, after these -->`);
  console.log(`<meta name="theme-color" content="${theme}">`);
  if (args.tailwind) console.log('\nTailwind v4 (in your main CSS, after @import "tailwindcss"):\n\n' + tailwindTheme(look));
  if (look.fonts.display.family === 'Rozha One' || look.slug === 'saffron') console.log(c.dim('\nThis look sets Hindi (Devanagari) as well as English: write lang="hi" on Hindi passages.'));
  if (!args['no-history']) remember(look.slug, root);
  return 0;
}
