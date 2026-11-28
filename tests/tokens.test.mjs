// dk tokens: every format writes valid-looking output for looks and for a hand-written tokens.css,
// colours convert exactly, and the command line behaves.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { loadLooks, findLook } from '../scripts/lib/looks.mjs';
import { oklchToHex } from '../scripts/lib/colour.mjs';
import { FORMATS, render, readTokensCss, modelFromLook, parseColour, hexOf, argbOf, lengthPx } from '../scripts/lib/tokens.mjs';

const DK = new URL('../scripts/dk.mjs', import.meta.url).pathname;
const looks = loadLooks();
const ivory = findLook(looks, 'ivory');         // light, with a dark version
const graphite = findLook(looks, 'graphite');   // dark first, with a light version

// A site's own tokens: hex, rgb, hsl and oklch colours, a .dark block, an alias, a clamp, a responsive
// override that must be left out, shadcn/ui-style names.
const HAND = `/* hand-made */
:root {
  --background: #ffffff;
  --foreground: rgb(17 24 39);
  --primary: oklch(55% 0.15 30);
  --primary-foreground: #fff;
  --muted: hsl(210 40% 96%);
  --border: rgba(0, 0, 0, 0.12);
  --ring: var(--primary);
  --font-sans: "Work Sans", system-ui, sans-serif;
  --font-heading: 'Fraunces', Georgia, serif;
  --text-base: 1rem;
  --text-hero: clamp(2rem, 1rem + 4vw, 4rem);
  --radius: 0.5rem;
  --space-4: 1rem;
  --duration-fast: 0.15s;
  --ease-snappy: cubic-bezier(0.2, 0, 0, 1);
  --shadow-card: 0 2px 8px rgba(0, 0, 0, 0.1);
}
.dark {
  --background: #0b0b0c;
  --foreground: #f4f4f5;
  --primary: oklch(72% 0.13 30);
  --border: rgb(255 255 255 / 15%);
}
@media (min-width: 60rem) { :root { --space-4: 1.25rem; } }
`;

const SOURCES = { ivory: () => modelFromLook(ivory), graphite: () => modelFromLook(graphite), 'hand.css': () => readTokensCss(HAND, 'hand.css') };

// Brackets balance once comments and strings are taken out.
function balanced(text, { slashComments = true, hashComments = false } = {}) {
  let t = text.replace(/\/\*[\s\S]*?\*\//g, '');
  if (slashComments) t = t.replace(/(^|[^:])\/\/.*$/gm, '$1');
  if (hashComments) t = t.replace(/<!--[\s\S]*?-->/g, '');
  t = t.replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, '""');
  for (const [a, b] of ['{}', '()', '[]']) assert.equal(t.split(a).length, t.split(b).length, `${a}${b} do not balance`);
}

// Every leaf with a $value has a $type, its own or a parent group's.
function dtcgLeaves(node, inherited = null, path = []) {
  const out = [];
  const type = node.$type || inherited;
  for (const [k, v] of Object.entries(node)) {
    if (k.startsWith('$') || !v || typeof v !== 'object') continue;
    if ('$value' in v) out.push({ path: [...path, k].join('.'), type: v.$type || type, value: v.$value });
    else out.push(...dtcgLeaves(v, type, [...path, k]));
  }
  return out;
}

const CHECK = {
  css: (t, m) => { assert.match(t, /:root\s*\{/); balanced(t, { slashComments: false }); for (const c of m.tokens.filter((x) => x.kind === 'colour')) assert.ok(t.includes(`--${c.name}:`), c.name); },
  scss: (t) => { assert.match(t, /^\$[\w-]+: .+;/m); assert.match(t, /^\$colors: \(/m); balanced(t); },
  less: (t) => { assert.match(t, /^@[\w-]+: .+;/m); assert.doesNotMatch(t, /^@[\w-]+: [^~"\n]*\(/m, 'a bracketed Less value is not escaped'); balanced(t); },
  tailwind3: (t) => {
    const mod = { exports: {} };
    vm.runInNewContext(t, { module: mod });
    assert.ok(mod.exports.colors && Object.keys(mod.exports.colors).length > 3);
    assert.ok(mod.exports.fontFamily && mod.exports.fontSize);
  },
  tailwind4: (t, m) => {
    assert.match(t, /@theme inline \{/);
    balanced(t, { slashComments: false });
    for (const c of m.tokens.filter((x) => x.kind === 'colour')) assert.ok(t.includes(`: var(--${c.name});`), `no mapping for --${c.name}`);
  },
  json: (t) => { const j = JSON.parse(t); assert.ok(j.color && Object.keys(j.color).length > 3); for (const c of Object.values(j.color)) assert.match(c.hex, /^#[0-9a-f]{6}([0-9a-f]{2})?$/); },
  dtcg: (t) => {
    const leaves = dtcgLeaves(JSON.parse(t));
    assert.ok(leaves.length > 10);
    for (const l of leaves) assert.ok(l.type, `${l.path} has no $type`);
    for (const l of leaves.filter((x) => x.type === 'color' && typeof x.value === 'object')) {
      assert.ok(['oklch', 'srgb'].includes(l.value.colorSpace), l.path);
      assert.equal(l.value.components.length, 3);
      assert.match(l.value.hex, /^#[0-9a-f]{6}$/);
    }
    for (const l of leaves.filter((x) => x.type === 'dimension')) assert.deepEqual(Object.keys(l.value).sort(), ['unit', 'value'], l.path);
  },
  figma: (t) => {
    const j = JSON.parse(t);
    assert.ok(Array.isArray(j.$metadata.tokenSetOrder) && j.$metadata.tokenSetOrder.length >= 2);
    for (const set of j.$metadata.tokenSetOrder) assert.ok(j[set], set);
    const colourSet = j[j.$metadata.tokenSetOrder[1]].color;
    for (const c of Object.values(colourSet)) { assert.equal(c.$type, 'color'); assert.match(c.$value, /^(#[0-9a-f]{6}([0-9a-f]{2})?|\{color\.[\w-]+\})$/); }
  },
  flutter: (t) => { assert.match(t, /^import 'package:flutter\/material\.dart';$/m); assert.match(t, /abstract final class DkColors \{/); assert.match(t, /Color\(0x[0-9A-F]{8}\)/); assert.match(t, /ThemeData dkTheme\(/); balanced(t); },
  compose: (t) => { assert.match(t, /^package [\w.]+/m); assert.match(t, /object DkColors \{/); assert.match(t, /Color\(0x[0-9A-F]{8}\)/); assert.match(t, /fun DkTheme\(/); balanced(t); },
  swiftui: (t) => { assert.match(t, /^import SwiftUI$/m); assert.match(t, /enum DkColor \{/); assert.match(t, /Color\(red: [\d.]+, green: [\d.]+, blue: [\d.]+/); balanced(t); },
};

for (const [name, make] of Object.entries(SOURCES)) {
  for (const format of FORMATS) {
    for (const both of [false, true]) {
      test(`${format} from ${name}${both ? ' --both' : ''}`, () => {
        const m = make();
        const files = render(m, format, { both });
        assert.ok(files.length >= 1 && files.every((f) => f.text.length > 100));
        if (format === 'android') {
          for (const f of files) {
            assert.match(f.text, /^<\?xml version="1\.0" encoding="utf-8"\?>/);
            assert.match(f.text, /<resources>[\s\S]*<\/resources>\s*$/);
            for (const comment of f.text.match(/<!--[\s\S]*?-->/g) || []) assert.doesNotMatch(comment.slice(4, -3), /--/, 'XML comments cannot hold --');
          }
          assert.ok(files.some((f) => f.path === 'values/dk_colors.xml') && files.some((f) => f.path === 'values/dk_dimens.xml'));
          if (both) assert.ok(files.some((f) => f.path === 'values-night/dk_colors.xml'));
          return;
        }
        CHECK[format](files[0].text, m);
        if (both && ['css', 'scss', 'less', 'json', 'dtcg', 'flutter', 'compose'].includes(format)) assert.match(files[0].text, /dark|Dark|light|Light/);
      });
    }
  }
}

test('every look: JSON hex matches oklchToHex, in both schemes', () => {
  for (const look of looks) {
    const j = JSON.parse(render(modelFromLook(look), 'json', { both: true })[0].text);
    const names = { bg: 'bg', bg2: 'bg-2', bg3: 'bg-3', text: 'text', text2: 'text-2', text3: 'text-3', line: 'line', line2: 'line-2', accent: 'accent', onAccent: 'on-accent', band: 'band', onBand: 'on-band' };
    for (const [key, name] of Object.entries(names)) assert.equal(j.color[name].hex, oklchToHex(look.light[key]), `${look.slug} ${name}`);
    const alt = look.dark || look.lightAlt;
    if (alt) {
      const group = j['color-dark'] || j['color-light'];
      for (const [key, name] of Object.entries(names)) assert.equal(group[name].hex, oklchToHex(alt[key]), `${look.slug} alt ${name}`);
    }
  }
});

test('DTCG colours keep oklch components and the same hex as oklchToHex', () => {
  const j = JSON.parse(render(modelFromLook(ivory), 'dtcg')[0].text);
  assert.deepEqual(j.color.bg.$value.components, [0.965, 0.012, 85]);
  assert.equal(j.color.bg.$value.colorSpace, 'oklch');
  assert.equal(j.color.bg.$value.hex, oklchToHex(ivory.light.bg));
  assert.equal(j.color.focus.$value, '{color.accent}', 'an alias stays an alias');
  assert.equal(j['font-size'].$type, 'dimension');
  assert.deepEqual(j.duration['dur-1'].$value, { value: 120, unit: 'ms' });
  assert.deepEqual(j.easing['ease-out'].$value, [0.22, 1, 0.36, 1]);
});

test('Flutter and Compose write ARGB: alpha first, then red, green, blue', () => {
  const m = readTokensCss(HAND, 'hand.css');
  for (const format of ['flutter', 'compose']) {
    const t = render(m, format, { both: true })[0].text;
    assert.ok(t.includes('Color(0xFFFFFFFF)'), `${format}: #fff`);
    assert.ok(t.includes('Color(0x1F000000)'), `${format}: black at 12%`);
    assert.ok(t.includes('Color(0x26FFFFFF)'), `${format}: white at 15% (dark)`);
    assert.ok(t.includes('Color(0xFF111827)'), `${format}: rgb(17 24 39)`);
  }
  const accent = 'Color(0xFF' + oklchToHex(ivory.light.accent).slice(1).toUpperCase() + ')';
  assert.ok(render(modelFromLook(ivory), 'flutter')[0].text.includes(accent));
  assert.ok(render(modelFromLook(ivory), 'compose')[0].text.includes(accent));
  assert.equal(argbOf(parseColour('rgb(255 0 0 / 50%)')), '0x80FF0000');
});

test('SwiftUI colours are the same 8-bit values as the hex', () => {
  const t = render(modelFromLook(ivory), 'swiftui')[0].text;
  const hex = oklchToHex(ivory.light.accent);
  const [r, g, b] = [1, 3, 5].map((i) => +(parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4));
  assert.ok(t.includes(`static let accent = Color(red: ${r}, green: ${g}, blue: ${b})`), t.split('\n').find((l) => l.includes('accent')));
  const both = render(modelFromLook(ivory), 'swiftui', { both: true })[0].text;
  assert.match(both, /static let bg = dkAdaptive\(light: Color\(/);
});

test('Tailwind 4 maps onto the CSS variables, with a prefix when asked', () => {
  const t = render(modelFromLook(ivory), 'tailwind4')[0].text;
  assert.match(t, /--color-bg: var\(--bg\);/);
  assert.match(t, /--color-on-accent: var\(--on-accent\);/);
  assert.match(t, /--font-display: var\(--font-display\);/);
  assert.match(t, /--text-step-3: var\(--step-3\);/);
  assert.match(t, /--radius-md: var\(--radius-2\);/);
  assert.match(t, /--spacing-section: var\(--section\);/);
  assert.doesNotMatch(t, /--spacing-xs/, 'no t-shirt spacing keys: they would take over max-w-xs');
  const p = render(modelFromLook(ivory), 'tailwind4', { prefix: 'dk-' })[0].text;
  assert.match(p, /--color-bg: var\(--dk-bg\);/);
});

test('Tailwind 3: hex colours by default, CSS variables with --both', () => {
  // Objects from another realm: copied through JSON so deepEqual compares values only.
  const load = (t) => { const mod = { exports: {} }; vm.runInNewContext(t, { module: mod }); return JSON.parse(JSON.stringify(mod.exports)); };
  const plain = load(render(modelFromLook(ivory), 'tailwind3')[0].text);
  assert.equal(plain.colors.accent, oklchToHex(ivory.light.accent));
  assert.deepEqual(plain.fontFamily.display.slice(0, 2), ['"Bodoni Moda"', '"Bodoni 72"']);
  assert.equal(plain.borderRadius.md, '0');
  const vars = load(render(modelFromLook(ivory), 'tailwind3', { both: true })[0].text);
  assert.equal(vars.colors.accent, 'var(--accent)');
  const esm = render(modelFromLook(ivory), 'tailwind3', { out: 'x.mjs' })[0].text;
  assert.match(esm, /^export default \{/m);
});

test('css: the look as dk init writes it; --hex and --prefix rewrite it', () => {
  const t = render(modelFromLook(ivory), 'css', { both: true })[0].text;
  assert.match(t, /--bg: oklch\(96\.5% 0\.012 85\);/);
  assert.match(t, /prefers-color-scheme: dark/);
  const h = render(modelFromLook(ivory), 'css', { hex: true })[0].text;
  assert.ok(h.includes(`--bg: ${oklchToHex(ivory.light.bg)};`));
  assert.doesNotMatch(h, /oklch\(/);
  const p = render(modelFromLook(ivory), 'css', { prefix: 'dk-' })[0].text;
  assert.match(p, /--dk-focus: var\(--dk-accent\);/);
  // A site's own file keeps its own dark switch (.dark), not DesignKaro's data-scheme.
  const own = render(readTokensCss(HAND, 'hand.css'), 'css', { both: true })[0].text;
  assert.match(own, /^\.dark \{/m);
});

test('reading a tokens.css: schemes, aliases, clamps, units, responsive blocks left out', () => {
  const m = readTokensCss(HAND, 'hand.css');
  assert.equal(m.scheme, 'light');
  assert.equal(m.alt.scheme, 'dark');
  const get = (n) => m.tokens.find((t) => t.name === n);
  assert.equal(get('ring').alias, 'primary');
  assert.equal(get('font-heading').kind, 'font');
  assert.equal(get('font-heading').primary, 'Fraunces');
  assert.equal(get('text-hero').kind, 'type');
  assert.equal(get('text-hero').phone, 32);
  assert.equal(get('text-hero').desktop, 64);
  assert.equal(get('space-4').desktop, 16, 'the @media (min-width) override is not the base value');
  assert.equal(get('duration-fast').ms, 150);
  assert.deepEqual(get('ease-snappy').bezier, [0.2, 0, 0, 1]);
  assert.equal(get('shadow-card').shadows[0].blur, 8);
  assert.equal(m.alt.colours.find((c) => c.name === 'ring').value, 'oklch(72% 0.13 30)', 'the alias follows the dark primary');
  assert.equal(m.alt.colours.find((c) => c.name === 'muted').value, 'hsl(210 40% 96%)', 'an unchanged colour carries over');
  // A dark-first look reads as dark with a light alternative.
  const g = modelFromLook(graphite);
  assert.equal(g.scheme, 'dark');
  assert.equal(g.alt.scheme, 'light');
  // light-dark() makes the other scheme too.
  const ld = readTokensCss(':root { color-scheme: light dark; --bg: light-dark(#ffffff, #000000); --text: light-dark(#111, #eee); }');
  assert.equal(ld.alt.scheme, 'dark');
  assert.equal(hexOf(ld.alt.colours.find((c) => c.name === 'bg').col), '#000000');
});

test('type steps read back as the phone and desktop sizes the look asked for', () => {
  const m = modelFromLook(ivory);
  const s = ivory.scale;
  for (const n of [1, 2, 3, 4]) {
    const t = m.tokens.find((x) => x.name === `step-${n}`);
    assert.ok(Math.abs(t.phone - s.base * s.ratioPhone ** n) < 0.05, `step-${n} phone ${t.phone}`);
    assert.ok(Math.abs(t.desktop - s.base * s.ratioDesktop ** n) < 0.05, `step-${n} desktop ${t.desktop}`);
  }
  const section = m.tokens.find((x) => x.name === 'section');
  assert.equal(section.phone, 64);
  assert.equal(section.desktop, 144);
  assert.equal(lengthPx('calc(1rem + 2px)'), 18);
  assert.equal(lengthPx('min(10vw, 200px)', { vw: 360 }), 36);
  assert.equal(lengthPx('1.65'), null, 'a bare number is not a length');
});

test('extra colours a look carries reach every format', () => {
  const look = structuredClone(ivory);
  look.extra = { success: { light: 'oklch(45% 0.1 150)', dark: 'oklch(75% 0.1 150)' }, highlight: 'oklch(90% 0.08 95)' };
  const m = modelFromLook(look);
  const css = render(m, 'css', { both: true })[0].text;
  assert.match(css, /--success: oklch\(45% 0\.1 150\);/);
  assert.match(css, /--success: oklch\(75% 0\.1 150\);/);
  assert.equal((css.match(/--highlight:/g) || []).length, 3, 'main block, media block and data-scheme block');
  assert.equal(JSON.parse(render(m, 'json', { both: true })[0].text)['color-dark'].success.hex, oklchToHex('oklch(75% 0.1 150)'));
  assert.match(render(m, 'flutter')[0].text, /static const Color success = Color\(0xFF/);
  assert.match(render(m, 'tailwind4')[0].text, /--color-highlight: var\(--highlight\);/);
  // The same extras written inside the palettes are read too.
  const inside = structuredClone(ivory);
  inside.light = { ...inside.light, accent2: 'oklch(50% 0.1 200)' };
  assert.ok(modelFromLook(inside).tokens.some((t) => t.name === 'accent-2'));
});

test('extras in palette.extra (the looks.json shape) come through once, with their dark values', () => {
  const look = structuredClone(ivory);
  look.light.extra = { highlight: 'oklch(90% 0.08 95)', wash: 'oklch(60% 0.05 95 / 40%)' };
  look.dark.extra = { highlight: 'oklch(40% 0.06 95)', wash: 'oklch(70% 0.05 95 / 40%)' };
  const m = modelFromLook(look);
  assert.equal(m.tokens.filter((t) => t.name === 'highlight').length, 1, 'not added twice');
  assert.equal(m.tokens.find((t) => t.name === 'wash').col.alpha, 0.4);
  assert.equal(hexOf(m.alt.colours.find((t) => t.name === 'highlight').col), oklchToHex('oklch(40% 0.06 95)'));
  const css = render(m, 'css', { both: true })[0].text;
  assert.equal((css.match(/--highlight:/g) || []).length, 3);
  assert.match(render(m, 'android', { both: true }).find((f) => f.path === 'values/dk_colors.xml').text, /dk_wash">#66[0-9A-F]{6}</);
});

test('colour parsing: hex, rgb, hsl, shadcn channels, named', () => {
  assert.equal(hexOf(parseColour('#abc')), '#aabbcc');
  assert.equal(hexOf(parseColour('rgb(255, 0, 128)')), '#ff0080');
  assert.equal(hexOf(parseColour('hsl(0 100% 50%)')), '#ff0000');
  assert.equal(hexOf(parseColour('222.2 84% 4.9%')), '#020817');
  assert.equal(parseColour('transparent').alpha, 0);
  assert.equal(parseColour('1rem'), null);
  assert.equal(parseColour('oklch(55% 0.15 30 / 0.5)').alpha, 0.5);
});

test('dk tokens on the command line: print, write, keep, android folder, bad input', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dk-tokens-'));
  try {
    const run = (...a) => spawnSync(process.execPath, [DK, 'tokens', ...a], { encoding: 'utf8', cwd: dir });
    const json = run('clay', '--format', 'json');
    assert.equal(json.status, 0, json.stderr);
    assert.equal(JSON.parse(json.stdout).source, 'look:clay');
    const out = join(dir, 'theme', '_tokens.scss');
    assert.equal(run('clay', '--format', 'scss', '--out', out).status, 0);
    assert.match(readFileSync(out, 'utf8'), /^\$bg: oklch/m);
    const again = run('clay', '--format', 'scss', '--hex', '--out', out);
    assert.match(again.stdout, /kept/);
    assert.equal(run('clay', '--format', 'scss', '--hex', '--out', out, '--force').status, 0);
    assert.match(readFileSync(out, 'utf8'), /^\$bg: #[0-9a-f]{6};/m);
    const res = join(dir, 'res');
    assert.equal(run('graphite', '--format', 'android', '--both', '--out', res).status, 0);
    for (const f of ['values/dk_colors.xml', 'values-night/dk_colors.xml', 'values/dk_dimens.xml', 'values-sw600dp/dk_dimens.xml']) assert.ok(existsSync(join(res, f)), f);
    // graphite is dark first: its dark palette belongs in values-night.
    assert.match(readFileSync(join(res, 'values-night', 'dk_colors.xml'), 'utf8'), new RegExp(`dk_bg">${oklchToHex(graphite.light.bg).toUpperCase()}<`));
    writeFileSync(join(dir, 'tokens.css'), HAND);
    const fromFile = run('tokens.css', '--format', 'tailwind4');
    assert.equal(fromFile.status, 0, fromFile.stderr);
    assert.match(fromFile.stdout, /--color-primary: var\(--primary\);/);
    const folder = run('.', '--format', 'json');
    assert.equal(folder.status, 0, 'a folder holding tokens.css is read');
    assert.equal(run('clay', '--format', 'nope').status, 2);
    assert.equal(run('nope', '--format', 'css').status, 2);
    assert.equal(run('--help').status, 0);
    assert.match(run('clay', '--both').stderr, /one colour scheme/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
