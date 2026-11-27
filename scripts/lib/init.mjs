// dk init --look <slug> [--out <dir>] [--both] [--tailwind] [--force]
// Writes tokens.css (the look as CSS custom properties) and base.css (the floor) into a project.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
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
  for (let n = 0; n <= 6; n++) steps[n] = fluid(base * ratioPhone ** n, base * ratioDesktop ** n);
  return steps;
}

const COLOUR_NAMES = { bg: 'bg', bg2: 'bg-2', bg3: 'bg-3', text: 'text', text2: 'text-2', text3: 'text-3', line: 'line', line2: 'line-2', accent: 'accent', onAccent: 'on-accent', band: 'band', onBand: 'on-band' };

function colourBlock(p, indent = '  ') {
  return Object.entries(COLOUR_NAMES).map(([k, name]) => `${indent}--${name}: ${p[k]};`).join('\n') + `\n${indent}--focus: var(--accent);`;
}

const isDarkPalette = (p) => /oklch\(\s*([\d.]+)%/.exec(p.bg) && Number(/oklch\(\s*([\d.]+)%/.exec(p.bg)[1]) < 50;

export function fontStack(f) { return `'${f.family}', ${f.fallback}`; }

export function googleUrl(look) {
  const specs = Object.values(look.fonts).map((f) => f.google).filter(Boolean);
  return specs.length ? `https://fonts.googleapis.com/css2?${specs.map((s) => 'family=' + s).join('&')}&display=swap` : null;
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
  lines.push(`  --measure: ${look.slug === 'monograph' ? '66ch' : '68ch'};`);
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

export async function run(argv) {
  const args = parseArgs(argv, ['both', 'tailwind', 'force']);
  if (!args.look) return fail('say which look: dk init --look <slug>   (dk looks list shows them)');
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
  const url = googleUrl(look);
  const theme = oklchToHex(look.light.bg);
  console.log('\nPut these in every page\'s <head>, in this order:\n');
  if (url) {
    console.log('<link rel="preconnect" href="https://fonts.googleapis.com">');
    console.log('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>');
    console.log(`<link rel="stylesheet" href="${url}">`);
  }
  console.log('<link rel="stylesheet" href="tokens.css">\n<link rel="stylesheet" href="base.css">\n<link rel="stylesheet" href="site.css">');
  console.log(`<meta name="theme-color" content="${theme}">`);
  if (args.tailwind) console.log('\nTailwind v4 (in your main CSS, after @import "tailwindcss"):\n\n' + tailwindTheme(look));
  if (look.fonts.display.family === 'Rozha One' || look.slug === 'saffron') console.log(c.dim('\nThis look sets Hindi (Devanagari) as well as English: write lang="hi" on Hindi passages.'));
  remember(look.slug, out);
  return 0;
}
