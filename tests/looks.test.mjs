// Looks: every palette passes WCAG AA, every look is complete, has a card, keeps clear of the 2026
// AI-default looks, and suggest and init behave.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { loadLooks, suggest, paletteFromCss, FAMILIES, cardText } from '../scripts/lib/looks.mjs';
import { tokensCss, typeScale, googleUrl, fontLinks, siteRootOf } from '../scripts/lib/init.mjs';
import { auditPalette, contrast, oklchToHex, parseOklch } from '../scripts/lib/colour.mjs';

const looks = loadLooks();
const DK = new URL('../scripts/dk.mjs', import.meta.url).pathname;
const KEYS = ['bg', 'bg2', 'bg3', 'text', 'text2', 'text3', 'line', 'line2', 'accent', 'onAccent', 'band', 'onBand'];
const MODES = ['light', 'dark', 'lightAlt'];
const L = (s) => parseOklch(s).l * 100, C = (s) => parseOklch(s).c, H = (s) => parseOklch(s).h;
const hueGap = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));

// Faces every generator reaches for (references/type.md, plus the 2026 list from Anthropic's
// frontend-design skill and Impeccable). Never a look's face.
const AI_DEFAULT_FACES = /^(Inter|Inter Tight|Roboto|Poppins|Montserrat|Open Sans|Lato|Nunito|Raleway|Space Grotesk|Space Mono|DM Sans|DM Serif Display|DM Serif Text|DM Mono|Plus Jakarta Sans|Outfit|Geist|Geist Mono|Sora|Urbanist|Playfair|Playfair Display|Instrument Serif|Instrument Sans|Fraunces|Cormorant|Cormorant Garamond|Lora|Crimson Text|Crimson Pro|Newsreader|Syne|IBM Plex Sans|IBM Plex Mono|IBM Plex Serif)$/;
// Names a look's extra colours may not take (tokens.css already uses them).
const RESERVED = /^(bg|bg-2|bg-3|text|text-2|text-3|line|line-2|accent|on-accent|band|on-band|focus|scheme|shadow|rule|container|section|gutter|measure|font-.*|weight-.*|step-.*|leading-.*|tracking-.*|space-.*|radius-.*|dur-.*|ease-.*|z-.*|stretch-.*)$/;

test('there are fifty-five looks with unique slugs, each in a known family', () => {
  assert.equal(looks.length, 55);
  assert.equal(new Set(looks.map((l) => l.slug)).size, looks.length);
  for (const l of looks) assert.ok(FAMILIES[l.family], `${l.slug}: family "${l.family}"`);
});

for (const look of looks) {
  test(`${look.slug}: complete and every colour pair passes WCAG AA`, () => {
    for (const f of ['slug', 'name', 'feel', 'bestFor', 'tags', 'fonts', 'scale', 'shape', 'light', 'imagery', 'motion', 'signature', 'never']) assert.ok(look[f], `missing ${f}`);
    assert.ok(['still', 'quiet', 'cinematic'].includes(look.motion));
    assert.equal(look.shape.radius.length, 3);
    for (const mode of MODES) {
      const p = look[mode];
      if (!p) continue;
      for (const k of KEYS) assert.match(p[k], /^oklch\(/, `${mode}.${k}`);
      const low = auditPalette(p).filter((r) => !r.ok).map((r) => `${r.fg}/${r.bg} ${r.ratio.toFixed(2)}`);
      assert.deepEqual(low, [], `${mode} below AA: ${low.join(', ')}`);
      for (const [name, v] of Object.entries(p.extra || {})) {
        assert.match(name, /^[a-z][a-z0-9-]*$/, `${mode}.extra.${name}`);
        assert.doesNotMatch(name, RESERVED, `${mode}.extra.${name} clashes with a token`);
        assert.doesNotThrow(() => parseOklch(v), `${mode}.extra.${name}`);
      }
    }
    // Two families at most, plus a mono or an interface face; every face says what kind it is.
    const families = new Set(Object.entries(look.fonts).filter(([k]) => k !== 'mono').map(([, f]) => f.family));
    assert.ok(families.size <= 2, `${families.size} families`);
    for (const [k, f] of Object.entries(look.fonts)) {
      assert.ok(['serif', 'slab', 'sans', 'mono', 'blackletter'].includes(f.kind), `${k}.kind`);
      if (f.source === 'fontshare') assert.ok(f.fontshare !== undefined && f.google === undefined, `${k}: a Fontshare face carries its spec in "fontshare"`);
      else assert.ok(f.google !== undefined, `${k}: a Google face carries its spec in "google" ("" when the display spec loads it)`);
    }
    const { stylesheets } = fontLinks(look);
    assert.ok(stylesheets.length >= 1);
    for (const h of stylesheets) assert.match(h, /display=swap/);
    assert.match(look.scale.measure, /^\d+(\.5)?em$/, 'measure in em');
  });
}

test('every look has a card with the parts a designer needs', () => {
  for (const l of looks) {
    const text = cardText(l.slug);
    assert.ok(text, `looks/cards/${l.slug}.md is missing`);
    const lines = text.trimEnd().split('\n').length;
    assert.ok(lines >= 40 && lines <= 90, `${l.slug}: ${lines} lines`);
    for (const part of ['## Feel', '## Best for', '**Use it when the real material says so:**', '## Type', '## Colour', '## Surfaces', '## Sections without photographs', '## Variants', '## Motion', '## Never']) assert.ok(text.includes(part), `${l.slug}: no "${part}"`);
    if (l.origin) assert.match(text, /^Origin: adapted from Hallmark's .+ theme \(MIT, see CREDITS\.md\)\.$/m, `${l.slug}: origin line`);
    assert.doesNotMatch(text, /—|--color-/, `${l.slug}: em dash or a Hallmark token name`);
  }
});

test('dk looks show prints the card after the summary', () => {
  const r = spawnSync(process.execPath, [DK, 'looks', 'show', 'almanac'], { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /best for: /);
  assert.match(r.stdout, /## Sections without photographs/);
  assert.ok(r.stdout.indexOf('best for: ') < r.stdout.indexOf('## Feel'));
});

test('no look uses an AI-default font or a purple-to-blue accent', () => {
  for (const l of looks) {
    for (const f of Object.values(l.fonts)) assert.doesNotMatch(f.family, AI_DEFAULT_FACES, `${l.slug} uses ${f.family}`);
    const hue = H(l.light.accent), chroma = C(l.light.accent);
    assert.ok(!(chroma > 0.1 && hue >= 270 && hue <= 330), `${l.slug} accent is purple`);
  }
});

// The looks every model now reaches for. A look may sit near one; it may not be one.
test('no palette is the cream + serif + terracotta default', () => {
  for (const l of looks) for (const mode of MODES) {
    const p = l[mode];
    if (!p) continue;
    const cream = L(p.bg) >= 92 && L(p.bg) <= 97 && C(p.bg) < 0.035 && H(p.bg) >= 65 && H(p.bg) <= 95;
    const serif = ['serif', 'slab'].includes(l.fonts.display.kind);
    const terracotta = C(p.accent) > 0.06 && H(p.accent) >= 25 && H(p.accent) <= 45;
    assert.ok(!(cream && serif && terracotta), `${l.slug}.${mode}: cream paper, a serif display and a terracotta accent`);
  }
});

test('no palette is near-black with one acid-green or vermilion accent and nothing else', () => {
  for (const l of looks) for (const mode of MODES) {
    const p = l[mode];
    if (!p || L(p.bg) >= 20) continue;
    const hot = C(p.accent) > 0.15 && ((H(p.accent) >= 25 && H(p.accent) <= 40) || (H(p.accent) >= 120 && H(p.accent) <= 150));
    if (!hot) continue;
    // Another surface colour: a band well above the ground that is a neutral (a paper) or a hue of its
    // own (a darker red under a red accent is still one colour), or an extra colour of its own hue.
    const band = L(p.band) - L(p.bg) > 25 && (C(p.band) < 0.04 || hueGap(H(p.band), H(p.accent)) > 30);
    const extra = Object.values(p.extra || {}).some((v) => C(v) > 0.06 && hueGap(H(v), H(p.accent)) > 30) || Object.values(p.extra || {}).some((v) => L(v) - L(p.bg) > 50 && C(v) < 0.04);
    assert.ok(band || extra, `${l.slug}.${mode}: near-black with one hot accent and no other surface colour`);
  }
});

test('accent hues are spread: no 30° band holds more than 15% of the coloured accents', () => {
  const hues = looks.filter((l) => C(l.light.accent) > 0.06).map((l) => ({ slug: l.slug, h: H(l.light.accent) }));
  assert.ok(hues.length >= 30);
  for (let h0 = 0; h0 < 360; h0++) {
    const inside = hues.filter((x) => (x.h - h0 + 360) % 360 < 30);
    assert.ok(inside.length / hues.length <= 0.15, `${h0}° to ${h0 + 30}°: ${inside.map((x) => x.slug).join(', ')}`);
  }
});

test('colour maths: known contrasts', () => {
  assert.ok(Math.abs(contrast('oklch(100% 0 0)', 'oklch(0% 0 0)') - 21) < 0.05);
  assert.equal(oklchToHex('oklch(100% 0 0)'), '#ffffff');
  assert.equal(oklchToHex('oklch(0% 0 0)'), '#000000');
});

test('font links: Google in one sheet, Fontshare one sheet per family', () => {
  const coral = looks.find((l) => l.slug === 'coral');         // General Sans (Fontshare) + JetBrains Mono (Google)
  const { preconnect, stylesheets } = fontLinks(coral);
  assert.ok(stylesheets.some((h) => h.startsWith('https://fonts.googleapis.com/css2?family=JetBrains+Mono')));
  assert.ok(stylesheets.includes('https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600&display=swap'));
  assert.ok(preconnect.some((p) => p.href === 'https://cdn.fontshare.com' && p.crossorigin));
  assert.match(googleUrl(coral), /JetBrains\+Mono/);
  assert.doesNotMatch(googleUrl(coral), /general-sans|General/);
  const atelier = looks.find((l) => l.slug === 'atelier');     // Sentient (Fontshare) + Hanken Grotesk (Google)
  assert.equal(fontLinks(atelier).stylesheets.length, 2);
  assert.equal(googleUrl(looks.find((l) => l.slug === 'hum')), null);   // Chillax only
});

test('suggest finds the obvious look for common briefs', () => {
  const top = (b) => suggest(looks, b)[0].look.slug;
  assert.equal(top('a family bakery and cafe in Pune'), 'clay');
  assert.equal(top('portfolio for an architecture studio'), 'gallery');
  assert.equal(top('GTA gaming streamer and video editor'), 'reel');
  assert.equal(top('a law firm in Delhi'), 'ledger');
  assert.equal(top('API platform for developers'), 'graphite');
  assert.equal(top('a therapist offering online sessions'), 'linen');
});

test('suggest finds the new looks for their own kind of business', () => {
  const top = (b) => suggest(looks, b)[0].look.slug;
  assert.equal(top('a gin distillery in the countryside'), 'hedgerow');
  assert.equal(top('train departures and timetable for a city metro'), 'wayfind');
  assert.equal(top('ski resort with lift tickets and snow conditions'), 'piste');
  assert.equal(top('medication reminders for carers of elderly parents'), 'dose');
});

test('a generic word inside a longer phrase does not pull in an unrelated look', () => {
  // "studio" in Arcade's "game studio" must not rank a pottery studio's brief.
  const picks = suggest(looks, 'a pottery studio with kiln firing classes');
  assert.equal(picks[0].look.slug, 'kiln');
  const arcade = picks.find((p) => p.look.slug === 'arcade');
  assert.ok(!arcade || arcade.score <= 1, `arcade scored ${arcade?.score}`);
});

test('suggest steps away from looks used recently', () => {
  const fresh = suggest(looks, 'a wedding in Jaipur').map((p) => p.look.slug);
  const after = suggest(looks, 'a wedding in Jaipur', [fresh[0]]).map((p) => p.look.slug);
  assert.notEqual(after[0], fresh[0]);
});

test('the two largest steps are capped on phones so a long word fits 360px', () => {
  const s = typeScale({ base: 19, ratioPhone: 1.2, ratioDesktop: 1.25 });
  const phoneMin = (v) => Number(/clamp\(([\d.]+)rem/.exec(v)[1]) * 16;
  assert.ok(phoneMin(s[6]) <= 19 * 2.6 + 0.01);
  assert.ok(phoneMin(s[5]) <= 19 * 2.3 + 0.01);
});

test('the feel the user names outweighs the kind of site', () => {
  assert.equal(suggest(looks, 'conference about motion design and filmmaking, cinematic and dark')[0].look.slug, 'night');
});

test('init finds the site folder from a css folder, wherever dk runs', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dk-root-'));
  try {
    assert.equal(siteRootOf(join(dir, 'css')), dir);                     // a css folder: its parent
    writeFileSync(join(dir, 'index.html'), '<!doctype html>');
    assert.equal(siteRootOf(join(dir, 'assets', 'styles')), dir);         // two levels down, index.html above
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('suggest ignores what the brief says the site does not have', () => {
  const picks = suggest(looks, 'personal website for a journalist, no photos yet').map((p) => p.look.slug);
  assert.equal(picks[0], 'monograph');
  assert.ok(!picks.includes('gallery'));
});

test('type scale grows on desktop and keeps captions at 13px or more', () => {
  const s = typeScale({ base: 17, ratioPhone: 1.2, ratioDesktop: 1.333 });
  assert.match(s[-1], /^0\.8\d+rem$/);
  assert.match(s[5], /^clamp\(/);
  assert.equal(s[0], '1.0625rem');
});

test('tokens.css round-trips through the contrast reader and carries the extra colours', () => {
  for (const l of looks) {
    const css = tokensCss(l, { both: true });
    assert.match(css, /--focus: var\(--accent\)/);
    const p = paletteFromCss(css);
    assert.deepEqual(auditPalette(p).filter((r) => !r.ok), []);
    if (l.dark || l.lightAlt) assert.match(css, /prefers-color-scheme/);
    for (const name of Object.keys(l.light.extra || {})) assert.match(css, new RegExp(`--${name}: oklch\\(`), `${l.slug}: --${name}`);
  }
});

test('dk init writes tokens.css and base.css and prints the font links', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dk-init-'));
  const home = mkdtempSync(join(tmpdir(), 'dk-home-'));
  try {
    const r = spawnSync(process.execPath, [DK, 'init', '--look', 'saffron', '--out', dir], { encoding: 'utf8', env: { ...process.env, DESIGNKARO_HOME: home } });
    assert.equal(r.status, 0, r.stderr);
    assert.ok(existsSync(join(dir, 'tokens.css')) && existsSync(join(dir, 'base.css')));
    assert.match(r.stdout, /fonts\.googleapis\.com\/css2\?family=Rozha\+One/);
    assert.match(readFileSync(join(home, 'history.json'), 'utf8'), /"saffron"/);
    const again = spawnSync(process.execPath, [DK, 'init', '--look', 'saffron', '--out', dir], { encoding: 'utf8', env: { ...process.env, DESIGNKARO_HOME: home } });
    assert.match(again.stdout, /kept/);
    const bad = spawnSync(process.execPath, [DK, 'init', '--look', 'nope', '--out', dir], { encoding: 'utf8', env: { ...process.env, DESIGNKARO_HOME: home } });
    assert.equal(bad.status, 2);
    const fs = spawnSync(process.execPath, [DK, 'init', '--look', 'riso', '--out', join(dir, 'riso'), '--no-history'], { encoding: 'utf8', env: { ...process.env, DESIGNKARO_HOME: home } });
    assert.match(fs.stdout, /<link rel="stylesheet" href="https:\/\/api\.fontshare\.com\/v2\/css\?f\[\]=cabinet-grotesk@800&display=swap">/);
    assert.match(fs.stdout, /<link rel="preconnect" href="https:\/\/cdn\.fontshare\.com" crossorigin>/);
  } finally { rmSync(dir, { recursive: true, force: true }); rmSync(home, { recursive: true, force: true }); }
});

test('dk looks contrast also reads the dark scheme of a tokens.css', async () => {
  const { altPaletteFromCss, paletteFromCss } = await import('../scripts/lib/looks.mjs');
  const { tokensCss } = await import('../scripts/lib/init.mjs');
  const look = loadLooks().find((l) => l.slug === 'monograph');
  const css = tokensCss(look, { both: true });
  const alt = altPaletteFromCss(css);
  assert.ok(alt, 'a dark block was found');
  assert.equal(alt.scheme, 'dark');
  assert.notEqual(alt.palette.bg, paletteFromCss(css).bg, 'the dark --bg replaces the light one');
  assert.equal(altPaletteFromCss(':root { --bg: oklch(98% 0 0); }'), null);
});

test('the font links dk init prints pass dk check F6 (four weights and styles at most) for every look', async () => {
  const { fontUrlFamilies } = await import('../scripts/lib/check/rules/type.mjs');
  const over = [];
  for (const look of loadLooks()) {
    const total = fontLinks(look).stylesheets.flatMap((u) => fontUrlFamilies(u)).reduce((n, f) => n + f.styles, 0);
    if (total > 4) over.push(`${look.slug}: ${total}`);
  }
  assert.deepEqual(over, [], `looks whose own font link trips F6: ${over.join(', ')}`);
});

test('dk init inside a Flask or Django static folder prints the framework\'s static links', async () => {
  const { servedStatic } = await import('../scripts/lib/init.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'dk-init-fw-'));
  try {
    const { mkdirSync } = await import('node:fs');
    mkdirSync(join(dir, 'flask', 'templates'), { recursive: true });
    mkdirSync(join(dir, 'flask', 'static', 'css'), { recursive: true });
    writeFileSync(join(dir, 'flask', 'app.py'), '');
    assert.deepEqual(servedStatic(join(dir, 'flask', 'static', 'css')), { kind: 'flask', appRoot: join(dir, 'flask'), inStatic: 'css' });
    mkdirSync(join(dir, 'dj', 'shop', 'static', 'css'), { recursive: true });
    writeFileSync(join(dir, 'dj', 'manage.py'), '');
    assert.equal(servedStatic(join(dir, 'dj', 'shop', 'static', 'css')).kind, 'django');
    mkdirSync(join(dir, 'plain', 'public', 'css'), { recursive: true });
    assert.equal(servedStatic(join(dir, 'plain', 'public', 'css')), null, 'a plain public/ folder keeps relative links');
    const r = spawnSync(process.execPath, [new URL('../scripts/dk.mjs', import.meta.url).pathname, 'init', '--look', 'clay', '--out', join(dir, 'flask', 'static', 'css'), '--no-history'], { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
    assert.match(r.stdout, /href="\{\{ url_for\('static', filename='css\/tokens\.css'\) \}\}"/);
    assert.match(r.stdout, /templates\/base\.html/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
