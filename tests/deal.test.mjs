// dk deal: only valid combinations, steps away from recent sites, repeats with a seed, JSON shape, history.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { dealHand, resolveKind, resolveJob, SHAPES, KINDS, JOBS, HEROES, NAVS, FOOTERS, COMPOSITIONS, MATERIALS, findShape } from '../scripts/lib/deal.mjs';

const DK = new URL('../scripts/dk.mjs', import.meta.url).pathname;
const ROOT = new URL('..', import.meta.url).pathname;
const dk = (args, { home, cwd } = {}) => spawnSync(process.execPath, [DK, 'deal', ...args], { encoding: 'utf8', cwd: cwd || ROOT, env: { ...process.env, DESIGNKARO_HOME: home, NO_COLOR: '1' } });

// Every rule a dealt hand must keep, whatever the brief.
function assertValid(h, { kind, material, job }) {
  const shape = findShape(h.shape.slug);
  const where = `${kind?.slug || 'no kind'}/${material}/${job || 'no job'}/seed ${h.seed}`;
  assert.ok(shape.materials.includes(material), `${where}: ${shape.slug} does not work with ${material}`);
  if (shape.special) assert.ok(kind?.shapes.includes(shape.slug), `${where}: special shape ${shape.slug} dealt without its kind`);
  if (job) assert.ok(!shape.notFor.includes(job), `${where}: ${shape.slug} is not for ${job}`);
  assert.ok(shape.heroes.includes(h.hero.key), `${where}: hero ${h.hero.key} not in ${shape.slug}`);
  const H = HEROES[h.hero.posture];
  if (H.material) assert.equal(H.material, material, `${where}: ${h.hero.posture} hero needs ${H.material}`);
  if (material === 'words') assert.ok(!['picture', 'video', 'product'].includes(h.hero.posture), `${where}: a words brief got a ${h.hero.posture} hero`);
  if (H.jobs) assert.ok(H.jobs.includes(job), `${where}: ${h.hero.posture} hero for job ${job}`);
  assert.ok(h.hero.line && h.hero.why, `${where}: hero without words`);
  assert.ok(shape.navs.includes(h.nav.slug), `${where}: nav ${h.nav.slug} not in ${shape.slug}`);
  if (NAVS[h.nav.slug].jobs) assert.ok(NAVS[h.nav.slug].jobs.includes(job), `${where}: nav ${h.nav.slug} for job ${job}`);
  if (NAVS[h.nav.slug].kinds && kind) assert.ok(NAVS[h.nav.slug].kinds.includes(kind.slug), `${where}: nav ${h.nav.slug} for ${kind.slug}`);
  assert.ok(shape.footers.includes(h.footer.slug), `${where}: footer ${h.footer.slug} not in ${shape.slug}`);
  const F = FOOTERS[h.footer.slug];
  if (F.jobs) assert.ok(F.jobs.includes(job), `${where}: footer ${h.footer.slug} for job ${job}`);
  if (F.shapes) assert.ok(F.shapes.includes(shape.slug), `${where}: footer ${h.footer.slug} on ${shape.slug}`);
  assert.ok(shape.openers.includes(h.first.slug), `${where}: first section ${h.first.slug} not in ${shape.slug}`);
  const comp = COMPOSITIONS[h.first.slug];
  if (comp.material) assert.ok(comp.material.includes(material), `${where}: first section ${h.first.slug} needs ${comp.material}`);
  assert.equal(h.leaveOut.length, 2, `${where}: two to leave out`);
  assert.notEqual(h.leaveOut[0].slug, h.leaveOut[1].slug);
  for (const o of h.leaveOut) {
    assert.ok(!shape.needs.includes(o.slug), `${where}: left out ${o.slug}, which ${shape.slug} is built on`);
    assert.notEqual(o.slug, h.first.slug, `${where}: left out the first section`);
    assert.ok(o.why.length > 20);
  }
  assert.ok(h.action.where && h.action.why && h.close, `${where}: no action or close`);
}

test('every material, kind and job gives only valid combinations', () => {
  let n = 0;
  for (const material of Object.keys(MATERIALS)) {
    for (const kind of [null, ...KINDS]) {
      for (const job of [null, ...Object.keys(JOBS)]) {
        for (let seed = 1; seed <= 4; seed++) {
          const h = dealHand({ kind: kind?.slug, material, job, seed });
          assertValid(h, { kind, material, job: h.job });
          n++;
        }
      }
    }
  }
  assert.ok(n > 2000);
});

test('a words-only brief never gets a photo shape or a photo-led hero', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const h = dealHand({ material: 'words', seed, kind: seed % 2 ? 'restaurant' : 'portfolio' });
    assert.ok(!['photographic', 'portfolio-grid', 'split-studio', 'feature-stack', 'ecosystem-index'].includes(h.shape.slug), h.shape.slug);
    assert.ok(!['picture', 'video', 'product'].includes(h.hero.posture), h.hero.posture);
    assert.ok(!['full-bleed', 'gallery', 'offer', 'product-shot'].includes(h.first.slug), h.first.slug);
  }
});

test('a photo shape needs photos; a product shape needs the product', () => {
  for (let seed = 1; seed <= 200; seed++) {
    assert.notEqual(dealHand({ material: 'product', kind: 'restaurant', seed }).shape.slug, 'photographic');
    assert.notEqual(dealHand({ material: 'photo', kind: 'product', seed }).shape.slug, 'workbench');
    assert.notEqual(dealHand({ material: 'product', seed }).hero.posture, 'picture');
  }
});

test('special shapes come only with the kind that lists them, and say what they need', () => {
  const special = SHAPES.filter((s) => s.special).map((s) => s.slug);
  for (let seed = 1; seed <= 300; seed++) for (const material of Object.keys(MATERIALS)) assert.ok(!special.includes(dealHand({ material, seed }).shape.slug));
  const found = new Set();
  for (let seed = 1; seed <= 200; seed++) {
    const h = dealHand({ kind: 'foundry', material: 'words', job: 'buy', seed });
    if (h.shape.slug === 'type-specimen') { found.add(h.shape.slug); assert.match(h.shape.needs, /typeface/); }
  }
  assert.ok(found.size, 'the foundry kind deals the type specimen');
});

test('a still look never gets the feature stack', () => {
  for (let seed = 1; seed <= 200; seed++) assert.notEqual(dealHand({ kind: 'product', material: 'product', look: 'ledger', seed }).shape.slug, 'feature-stack');
});

test('steps away from what recent sites were dealt', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const opts = { kind: 'restaurant', material: 'photo', job: 'book', seed };
    const a = dealHand(opts);
    const entry = { shape: a.shape.slug, hero: a.hero.key, nav: a.nav.slug, footer: a.footer.slug, first: a.first.slug };
    const b = dealHand({ ...opts, recent: [entry] });
    assert.notEqual(b.shape.slug, a.shape.slug, `seed ${seed}: shape repeated`);
    assert.ok(b.steppedAway.some((s) => s.startsWith('shape')));
    // Hero, nav, footer and first section step away too, unless the new shape offers nothing else.
    const shape = findShape(b.shape.slug);
    if (shape.navs.filter((n) => n !== a.nav.slug && (!NAVS[n].jobs || NAVS[n].jobs.includes('book')) && (!NAVS[n].kinds || NAVS[n].kinds.includes('restaurant'))).length) assert.notEqual(b.nav.slug, a.nav.slug, `seed ${seed}: nav repeated`);
    if (shape.footers.some((f) => f !== a.footer.slug && (!FOOTERS[f].jobs || FOOTERS[f].jobs.includes('book')) && (!FOOTERS[f].shapes || FOOTERS[f].shapes.includes(shape.slug)))) assert.notEqual(b.footer.slug, a.footer.slug, `seed ${seed}: footer repeated`);
  }
  // Three recent shapes are all avoided while others are left.
  const recent = ['photographic', 'catalogue', 'long-document'].map((shape) => ({ shape }));
  for (let seed = 1; seed <= 60; seed++) assert.ok(!['photographic', 'catalogue', 'long-document'].includes(dealHand({ kind: 'restaurant', material: 'photo', seed, recent }).shape.slug));
});

test('the same seed deals the same hand; different seeds vary', () => {
  const opts = { kind: 'architect', material: 'photo', job: 'hire', look: 'gallery' };
  assert.deepEqual(dealHand({ ...opts, seed: 77 }), dealHand({ ...opts, seed: 77 }));
  assert.deepEqual(dealHand({ ...opts, seed: '77' }), dealHand({ ...opts, seed: 77 }));
  const shapes = new Set(); const navs = new Set(); const heroes = new Set();
  for (let seed = 1; seed <= 60; seed++) { const h = dealHand({ ...opts, seed }); shapes.add(h.shape.slug); navs.add(h.nav.slug); heroes.add(h.hero.key); }
  assert.ok(shapes.size >= 4, `only ${shapes.size} shapes`);
  assert.ok(navs.size >= 2 && heroes.size >= 2);
});

test('kinds and jobs are read from everyday words', () => {
  assert.equal(resolveKind('a family bakery and cafe in Pune').slug, 'restaurant');
  assert.equal(resolveKind('law firm in Delhi').slug, 'services');
  assert.equal(resolveKind('architecture studio').slug, 'portfolio');
  assert.equal(resolveKind('yoga studio').slug, 'club');
  assert.equal(resolveKind('GTA streamer and video editor').slug, 'creator');
  assert.equal(resolveKind('homestay in the hills').slug, 'stay');
  assert.equal(resolveKind('a dental clinic').slug, 'appointments');
  assert.equal(resolveKind('API for developers').slug, 'product');
  assert.equal(resolveKind('our design system').slug, 'design-system');
  assert.equal(resolveKind('AC repair and service in Pune').slug, 'trades');
  assert.equal(resolveKind('plumber in Thane').slug, 'trades');
  assert.equal(resolveKind('JEE and NEET coaching institute in Kota').slug, 'coaching');
  assert.equal(resolveKind('tuition classes for class 10').slug, 'coaching');
  assert.equal(resolveKind('cricket coaching academy').slug, 'club');
  assert.equal(resolveKind('real estate agent in Gurgaon').slug, 'real-estate');
  assert.equal(resolveKind('3 BHK flats in Baner').slug, 'real-estate');
  assert.equal(resolveKind('villas for sale in Goa').slug, 'real-estate');
  assert.equal(resolveKind('xyzzy'), null);
  assert.equal(resolveJob('tickets'), 'attend');
  assert.equal(resolveJob('sign up'), 'try');
  assert.equal(resolveJob('listen'), 'watch');
  assert.equal(resolveJob('fly'), undefined);
});

test('every shape has its file in references/shapes and a row in shapes.md', () => {
  const index = readFileSync(join(ROOT, 'references', 'shapes.md'), 'utf8');
  for (const s of SHAPES) {
    const file = join(ROOT, 'references', 'shapes', `${s.slug}.md`);
    assert.ok(existsSync(file), `missing ${file}`);
    const text = readFileSync(file, 'utf8');
    const lines = text.trimEnd().split('\n').length;
    assert.ok(lines >= 50 && lines <= 110, `${s.slug}.md has ${lines} lines`);
    assert.match(text, /Hallmark/, `${s.slug}.md has no origin note`);
    assert.ok(index.includes(`shapes/${s.slug}.md`), `shapes.md does not list ${s.slug}`);
  }
});

test('pages.md lists the same kinds, jobs and shapes as the deal', () => {
  const pages = readFileSync(join(ROOT, 'references', 'pages.md'), 'utf8');
  const byName = Object.fromEntries(SHAPES.map((s) => [s.name.toLowerCase(), s.slug]));
  const blocks = [...pages.matchAll(/\(`--kind ([a-z-]+)`, job: ([a-z]+)\)\n([\s\S]*?)(?=\n\n)/g)];
  assert.deepEqual(blocks.map((b) => b[1]).sort(), KINDS.map((k) => k.slug).sort(), 'every kind has a section');
  for (const [, slug, job, body] of blocks) {
    const kind = KINDS.find((k) => k.slug === slug);
    assert.equal(job, kind.job, `${slug}: job`);
    const line = /- Shapes: ([\s\S]*)$/.exec(body)?.[1];
    assert.ok(line, `${slug}: no Shapes line`);
    const listed = line.split('·').map((n) => byName[n.replace(/\s+/g, ' ').trim().toLowerCase()]);
    assert.deepEqual(listed, kind.shapes, `${slug}: shapes differ from deal.mjs`);
  }
  for (const job of Object.keys(JOBS)) assert.match(pages, new RegExp(`\\| \\*\\*${job}\\*\\* \\|`), `jobs table lacks ${job}`);
});

test('layout.md defines every posture, nav, footer and composition the deal names', () => {
  const layout = readFileSync(join(ROOT, 'references', 'layout.md'), 'utf8');
  for (const h of Object.values(HEROES)) assert.match(layout, new RegExp(`\\*\\*${h.name}\\*\\*`), `posture ${h.name}`);
  for (const n of Object.values(NAVS)) assert.match(layout, new RegExp(`\\| \\*\\*${n.name}\\*\\* \\|`), `nav ${n.name}`);
  for (const f of Object.values(FOOTERS)) assert.match(layout, new RegExp(`\\| \\*\\*${f.name}\\*\\* \\|`), `footer ${f.name}`);
  for (const comp of Object.values(COMPOSITIONS)) assert.match(layout, new RegExp(`\\d+\\. \\*\\*${comp.name}`), `composition ${comp.name}`);
});

test('--json prints the whole deal', () => {
  const r = dk(['--kind', 'conference', '--material', 'photo', '--seed', '9', '--json', '--no-history']);
  assert.equal(r.status, 0, r.stderr);
  const h = JSON.parse(r.stdout);
  assert.equal(h.seed, '9');
  assert.equal(h.kind.slug, 'event');
  assert.equal(h.job, 'attend');
  for (const k of ['slug', 'name', 'line', 'why', 'file']) assert.ok(h.shape[k], `shape.${k}`);
  assert.match(h.shape.file, /^references\/shapes\/[a-z-]+\.md$/);
  for (const k of ['hero', 'nav', 'footer', 'first']) { assert.ok(h[k].name, `${k}.name`); assert.ok(h[k].why, `${k}.why`); }
  assert.ok(h.action.where && h.action.why);
  assert.equal(typeof h.close, 'string');
  assert.equal(h.leaveOut.length, 2);
  assert.ok(Array.isArray(h.steppedAway) && Array.isArray(h.notes));
});

test('history: written per project, read back to step away, capped at 50, skipped with --no-history', () => {
  const home = mkdtempSync(join(tmpdir(), 'dk-deal-home-'));
  const site = mkdtempSync(join(tmpdir(), 'dk-deal-site-'));
  try {
    const args = ['--kind', 'restaurant', '--material', 'photo', '--job', 'book', '--seed', '5', '--json'];
    const none = dk([...args, '--no-history'], { home, cwd: site });
    assert.equal(none.status, 0, none.stderr);
    assert.ok(!existsSync(join(home, 'deals.json')), '--no-history wrote the history');

    const first = JSON.parse(dk(args, { home, cwd: site }).stdout);
    const h1 = JSON.parse(readFileSync(join(home, 'deals.json'), 'utf8'));
    assert.equal(h1.length, 1);
    assert.equal(h1[0].shape, first.shape.slug);
    const again = JSON.parse(dk(args, { home, cwd: site }).stdout);
    assert.notEqual(again.shape.slug, first.shape.slug, 'the same seed stepped away from the recent deal');
    assert.equal(JSON.parse(readFileSync(join(home, 'deals.json'), 'utf8')).length, 1, 'one entry per project');
    // --no-history also ignores what is there: the same seed gives the first hand again.
    assert.equal(JSON.parse(dk([...args, '--no-history'], { home, cwd: site }).stdout).shape.slug, first.shape.slug);

    const many = Array.from({ length: 60 }, (_, i) => ({ project: `/p/${i}`, shape: 'letter', hero: 'column', nav: 'minimal', footer: 'colophon', first: 'list' }));
    writeFileSync(join(home, 'deals.json'), JSON.stringify(many));
    assert.equal(dk(args, { home, cwd: site }).status, 0);
    assert.equal(JSON.parse(readFileSync(join(home, 'deals.json'), 'utf8')).length, 50);

    writeFileSync(join(home, 'deals.json'), 'not json');
    assert.equal(dk(args, { home, cwd: site }).status, 0, 'a broken history never fails a deal');
  } finally { rmSync(home, { recursive: true, force: true }); rmSync(site, { recursive: true, force: true }); }
});

test('trades put the phone first; contact closes never promise a response time unless given', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const h = dealHand({ kind: 'plumber', seed });
    assert.equal(h.kind.slug, 'trades');
    assert.match(h.action.where, /phone|number to tap/, `seed ${seed}: ${h.action.where}`);
    assert.match(h.firstScreen, /h1 names what the business is/);
    const c = dealHand({ kind: 'law firm', seed });
    assert.doesNotMatch(c.close, /hear back(?! only if)/, `seed ${seed}: ${c.close}`);
  }
  const postures = new Set(Array.from({ length: 200 }, (_, i) => dealHand({ kind: 'trades', seed: i + 1 }).hero.posture));
  assert.ok(postures.has('counter'), 'trades can get the number to tap as the hero');
  assert.match(HEROES.counter.byJob.contact, /tap-to-call/);
});

test('the Figures composition keeps numbers in sentences, not a strip', () => {
  assert.match(COMPOSITIONS.figures.line, /inside the sentences/);
  const layout = readFileSync(join(ROOT, 'references', 'layout.md'), 'utf8');
  assert.match(layout, /strip of big figures over one-word labels/);
  assert.match(layout, /The first screen holds one hard fact/);
});

test('plain English output, --help, and bad options', () => {
  const home = mkdtempSync(join(tmpdir(), 'dk-deal-home-'));
  try {
    const r = dk(['--kind', 'writer', '--seed', '3'], { home });
    assert.equal(r.status, 0, r.stderr);
    for (const label of ['shape', 'hero', 'nav', 'footer', 'first', 'action', 'ends with', 'first screen', 'leave out']) assert.match(r.stdout, new RegExp(`^${label}\\b`, 'm'));
    assert.match(r.stdout, /seed 3/);
    assert.match(dk(['--help']).stdout, /--material/);
    assert.equal(dk(['--material', 'video', '--no-history']).status, 2);
    assert.equal(dk(['--job', 'fly', '--no-history']).status, 2);
    assert.equal(dk(['--look', 'nope', '--no-history']).status, 2);
    assert.equal(dk(['--kind', 'xyzzy', '--no-history']).status, 0, 'an unknown kind deals a general hand');
  } finally { rmSync(home, { recursive: true, force: true }); }
});

test('every look in looks.json gets deal hints (its own, or its family\'s)', async () => {
  const { lookHints, FAMILY_HINTS } = await import('../scripts/lib/deal.mjs');
  const { loadLooks } = await import('../scripts/lib/looks.mjs');
  for (const look of loadLooks()) {
    assert.ok(FAMILY_HINTS[look.family], `${look.slug}: family "${look.family}" has no hints`);
    const h = lookHints(look);
    assert.ok(['photo', 'product', 'words'].includes(h.material), `${look.slug}: no material`);
    assert.ok(h.navs?.length && h.footers?.length, `${look.slug}: no navs or footers`);
  }
});
