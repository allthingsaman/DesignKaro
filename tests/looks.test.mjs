// Looks: every palette passes WCAG AA, every look is complete, suggest and init behave.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { loadLooks, suggest, paletteFromCss } from '../scripts/lib/looks.mjs';
import { tokensCss, typeScale, googleUrl, siteRootOf } from '../scripts/lib/init.mjs';
import { auditPalette, contrast, oklchToHex } from '../scripts/lib/colour.mjs';

const looks = loadLooks();
const DK = new URL('../scripts/dk.mjs', import.meta.url).pathname;
const KEYS = ['bg', 'bg2', 'bg3', 'text', 'text2', 'text3', 'line', 'line2', 'accent', 'onAccent', 'band', 'onBand'];

test('there are thirteen looks with unique slugs', () => {
  assert.equal(looks.length, 13);
  assert.equal(new Set(looks.map((l) => l.slug)).size, looks.length);
});

for (const look of looks) {
  test(`${look.slug}: complete and every colour pair passes WCAG AA`, () => {
    for (const f of ['slug', 'name', 'feel', 'bestFor', 'tags', 'fonts', 'scale', 'shape', 'light', 'imagery', 'motion', 'signature', 'never']) assert.ok(look[f], `missing ${f}`);
    assert.ok(['still', 'quiet', 'cinematic'].includes(look.motion));
    assert.equal(look.shape.radius.length, 3);
    for (const mode of ['light', 'dark', 'lightAlt']) {
      const p = look[mode];
      if (!p) continue;
      for (const k of KEYS) assert.match(p[k], /^oklch\(/, `${mode}.${k}`);
      const low = auditPalette(p).filter((r) => !r.ok).map((r) => `${r.fg}/${r.bg} ${r.ratio.toFixed(2)}`);
      assert.deepEqual(low, [], `${mode} below AA: ${low.join(', ')}`);
    }
    // Two families at most, plus a mono or an interface face.
    const families = new Set(Object.entries(look.fonts).filter(([k]) => k !== 'mono').map(([, f]) => f.family));
    assert.ok(families.size <= 2, `${families.size} families`);
    assert.ok(googleUrl(look).includes('display=swap'));
    assert.match(look.scale.measure, /^\d+(\.5)?em$/, 'measure in em');
  });
}

test('no look uses an AI-default font or a purple-to-blue accent', () => {
  const banned = /^(Inter|Roboto|Poppins|Montserrat|Open Sans|Lato|Nunito|Raleway|Space Grotesk|DM Sans|Plus Jakarta Sans|Outfit|Geist|Sora|Urbanist|Playfair Display|DM Serif Display|Instrument Serif)$/;
  for (const l of looks) {
    for (const f of Object.values(l.fonts)) assert.doesNotMatch(f.family, banned, `${l.slug} uses ${f.family}`);
    const hue = Number(/oklch\([\d.]+%\s+[\d.]+\s+([\d.]+)/.exec(l.light.accent)[1]);
    const chroma = Number(/oklch\([\d.]+%\s+([\d.]+)/.exec(l.light.accent)[1]);
    assert.ok(!(chroma > 0.1 && hue >= 270 && hue <= 330), `${l.slug} accent is purple`);
  }
});

test('colour maths: known contrasts', () => {
  assert.ok(Math.abs(contrast('oklch(100% 0 0)', 'oklch(0% 0 0)') - 21) < 0.05);
  assert.equal(oklchToHex('oklch(100% 0 0)'), '#ffffff');
  assert.equal(oklchToHex('oklch(0% 0 0)'), '#000000');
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

test('tokens.css round-trips through the contrast reader', () => {
  for (const l of looks) {
    const css = tokensCss(l, { both: true });
    assert.match(css, /--focus: var\(--accent\)/);
    const p = paletteFromCss(css);
    assert.deepEqual(auditPalette(p).filter((r) => !r.ok), []);
    if (l.dark || l.lightAlt) assert.match(css, /prefers-color-scheme/);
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
  } finally { rmSync(dir, { recursive: true, force: true }); rmSync(home, { recursive: true, force: true }); }
});
