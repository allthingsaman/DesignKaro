// dk gsap: plugin names and load order, CDN URLs, the recipes listing, and `add` (offline, against a
// local stand-in server, and against cdnjs only when the network is reachable).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import {
  resolvePlugins, orderPlugins, cdnUrl, plan, scriptTags, hasLicenceHeader, parseRecipes, listRecipes,
  isExactVersion, PLUGIN_ORDER, DEFAULT_VERSION, CDN,
} from '../scripts/lib/gsap.mjs';

const DK = new URL('../scripts/dk.mjs', import.meta.url).pathname;

// Runs dk asynchronously (a stand-in server in this process must keep answering meanwhile).
function dk(args, { cwd, env = {} } = {}) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [DK, ...args], { cwd, env: { ...process.env, NO_COLOR: '1', ...env } });
    let out = '', err = '';
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { err += d; });
    p.on('close', (status) => resolve({ status, out, err }));
  });
}
const tmp = () => mkdtempSync(join(tmpdir(), 'dk-gsap-'));

test('plugin names: any case, short names, the core ignored, duplicates once', () => {
  const r = resolvePlugins('scrolltrigger, SplitText,gsap, DrawSVG,flip,Flip,MotionPath.min.js');
  assert.deepEqual(r.plugins, ['ScrollTrigger', 'Flip', 'SplitText', 'DrawSVGPlugin', 'MotionPathPlugin']);
  assert.deepEqual(r.unknown, []);
  assert.deepEqual(resolvePlugins(['Inertia', 'ScrambleText', 'ScrollTo']).plugins, ['ScrollToPlugin', 'InertiaPlugin', 'ScrambleTextPlugin']);
  assert.deepEqual(resolvePlugins('').plugins, []);
  assert.deepEqual(resolvePlugins(undefined).plugins, []);
});

test('plugin order: what a plugin needs comes first, and is added when missing', () => {
  assert.deepEqual(resolvePlugins('CustomWiggle').plugins, ['CustomEase', 'CustomWiggle']);
  assert.deepEqual(resolvePlugins('CustomBounce,CustomEase').plugins, ['CustomEase', 'CustomBounce']);
  assert.deepEqual(resolvePlugins('MotionPathHelper').plugins, ['MotionPathPlugin', 'MotionPathHelper']);
  assert.deepEqual(orderPlugins(['SplitText', 'ScrollTrigger', 'Draggable', 'InertiaPlugin', 'Flip']), ['ScrollTrigger', 'Flip', 'Draggable', 'InertiaPlugin', 'SplitText']);
  // Every published plugin is known, once.
  assert.equal(new Set(PLUGIN_ORDER).size, PLUGIN_ORDER.length);
});

test('unknown plugins are reported; ScrollSmoother and GSDevTools are never added', () => {
  const r = resolvePlugins('ScrollTrigger,Fancy,ScrollSmoother,gsdevtools');
  assert.deepEqual(r.plugins, ['ScrollTrigger']);
  assert.deepEqual(r.unknown, ['Fancy']);
  assert.deepEqual(r.never, ['ScrollSmoother', 'GSDevTools']);
});

test('CDN URLs: exact versions only, core first', () => {
  assert.equal(DEFAULT_VERSION, '3.15.1');
  assert.equal(cdnUrl('3.15.1', 'SplitText', CDN), 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.15.1/SplitText.min.js');
  assert.equal(cdnUrl('3.15.1', 'Flip', 'http://127.0.0.1:1234/'), 'http://127.0.0.1:1234/3.15.1/Flip.min.js');
  for (const bad of ['latest', '3', '3.15', 'v3.15.1', '4.0.0', '3.15.1-beta']) {
    assert.equal(isExactVersion(bad), false, bad);
    assert.throws(() => cdnUrl(bad, 'Flip'));
  }
  const files = plan('3.15.1', ['ScrollTrigger', 'SplitText']).map((f) => f.file);
  assert.deepEqual(files, ['gsap.min.js', 'ScrollTrigger.min.js', 'SplitText.min.js']);
});

test('script tags: in order, deferred, the folder as given, the site\'s motion script last', () => {
  const tags = scriptTags(plan('3.15.1', ['Flip']), 'js/vendor/');
  assert.deepEqual(tags.slice(0, 2), ['<script src="js/vendor/gsap.min.js" defer></script>', '<script src="js/vendor/Flip.min.js" defer></script>']);
  assert.match(tags.at(-1), /^<script src="js\/motion\.js" defer><\/script>/);
  assert.equal(scriptTags(plan('3.15.1', []), '.')[0], '<script src="gsap.min.js" defer></script>');
});

test('licence header: GreenSock\'s comment with the version', () => {
  const head = '/*!\n * SplitText 3.15.1\n * https://gsap.com\n *\n * @license Copyright 2026, GreenSock. All rights reserved.\n */\n!function(){}';
  assert.equal(hasLicenceHeader(head, '3.15.1'), true);
  assert.equal(hasLicenceHeader(head, '3.14.0'), false);
  assert.equal(hasLicenceHeader('!function(){}', '3.15.1'), false);
  assert.equal(hasLicenceHeader('<!doctype html><title>404</title>', '3.15.1'), false);
});

test('recipes: titles and ## recipes, never the ## lines inside code', () => {
  const md = '# Text recipes\n\nIntro.\n\n## Masked line reveal\n\n```js\n## not a recipe\n```\n\n## Word reveal\n';
  assert.deepEqual(parseRecipes(md), { title: 'Text recipes', recipes: ['Masked line reveal', 'Word reveal'], items: 0 });
  assert.equal(parseRecipes('# Never\n\n## Never, and why\n\n1. **One.** Why.\n2. **Two.** Why.\n').items, 2);
});

test('recipes: the book has every group, each with at least one recipe', () => {
  const list = listRecipes();
  const files = list.map((r) => r.file);
  for (const f of ['intros.md', 'text.md', 'scroll.md', 'layout.md', 'svg.md', 'interaction.md', 'numbers.md', 'menus.md', 'never.md']) {
    assert.ok(files.includes(f), `missing ${f}`);
  }
  for (const r of list) {
    assert.ok(r.title, `${r.file} has no title`);
    assert.ok(r.recipes.length >= 1, `${r.file} has no recipes`);
  }
  const scroll = list.find((r) => r.file === 'scroll.md').recipes;
  assert.deepEqual(scroll, ['Pinned chapter', 'One-at-a-time viewer', 'Horizontal section', 'Batch reveals for a grid', 'Scrubbed progress line']);
  assert.ok(list.find((r) => r.file === 'svg.md').recipes.includes('A route drawn by the scroll, with a count that keeps pace'));
  // Every recipe (not the never list) says it was verified in the lab.
  for (const r of list.filter((x) => x.file !== 'never.md')) {
    const text = readFileSync(new URL(`../references/gsap/${r.file}`, import.meta.url), 'utf8');
    assert.equal((text.match(/Verified in the lab: yes/g) || []).length, r.recipes.length, `${r.file}: one "Verified in the lab: yes" per recipe`);
  }
});

test('dk gsap: help, recipes, and bad usage', async () => {
  const help = await dk(['gsap', '--help']);
  assert.equal(help.status, 0);
  assert.match(help.out, /dk gsap add/);
  assert.equal((await dk(['gsap'])).status, 0);
  const wat = await dk(['gsap', 'wat']);
  assert.equal(wat.status, 2);
  assert.match(wat.err, /unknown gsap command/);
  const rec = await dk(['gsap', 'recipes']);
  assert.equal(rec.status, 0);
  assert.match(rec.out, /scroll\.md/);
  assert.match(rec.out, /Pinned chapter/);
  const json = JSON.parse((await dk(['gsap', 'recipes', '--json'])).out);
  assert.ok(json.some((r) => r.file === 'layout.md' && r.recipes.length === 3));
  for (const args of [['--version', 'latest'], ['--version'], ['--plugins', 'Fancy'], ['--plugins'], ['--plugins', 'ScrollSmoother'], ['--out']]) {
    const r = await dk(['gsap', 'add', ...args, '--dry-run']);
    assert.equal(r.status, 2, args.join(' '));
  }
});

test('dk gsap add --dry-run: the files and tags, without the network', async () => {
  const r = await dk(['gsap', 'add', '--plugins', 'SplitText,ScrollTrigger', '--out', 'assets/js', '--dry-run'], { env: { DK_GSAP_CDN: 'http://127.0.0.1:9' } });
  assert.equal(r.status, 0);
  const urls = r.out.split('\n').filter((l) => l.trim().startsWith('http'));
  assert.deepEqual(urls.map((u) => u.trim().split('/').pop()), ['gsap.min.js', 'ScrollTrigger.min.js', 'SplitText.min.js']);
  assert.match(r.out, /<script src="assets\/js\/gsap\.min\.js" defer><\/script>\n<script src="assets\/js\/ScrollTrigger\.min\.js" defer><\/script>\n<script src="assets\/js\/SplitText\.min\.js" defer><\/script>/);
});

test('dk gsap add offline: a plain error, the CDN tags instead, nothing written', async () => {
  const dir = tmp();
  try {
    const r = await dk(['gsap', 'add', '--plugins', 'Flip'], { cwd: dir, env: { DK_GSAP_CDN: 'http://127.0.0.1:9' } });
    assert.equal(r.status, 1);
    assert.match(r.err, /Could not reach 127\.0\.0\.1:9, so nothing was written/);
    assert.match(r.err, /https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/gsap\/3\.15\.1\/Flip\.min\.js/);
    assert.equal(existsSync(join(dir, 'js')), false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('dk gsap add: saves the files byte for byte (licence headers kept); refuses a file without one', async () => {
  const header = (name) => `/*!\n * ${name} 3.15.1\n * https://gsap.com\n *\n * @license Copyright 2026, GreenSock. All rights reserved.\n */\n!function(){/*${name}*/}();\n`;
  const server = createServer((req, res) => {
    const m = /^\/3\.15\.1\/(\w+)\.min\.js$/.exec(req.url);
    if (!m) { res.writeHead(404); res.end('no'); return; }
    res.writeHead(200, { 'Content-Type': 'text/javascript' });
    res.end(m[1] === 'Observer' ? '<html>not a script</html>' : header(m[1]));
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const dir = tmp();
  try {
    const ok = await dk(['gsap', 'add', '--plugins', 'ScrollTrigger,SplitText', '--out', 'js/vendor'], { cwd: dir, env: { DK_GSAP_CDN: base } });
    assert.equal(ok.status, 0, ok.err);
    assert.deepEqual(readdirSync(join(dir, 'js/vendor')).sort(), ['ScrollTrigger.min.js', 'SplitText.min.js', 'gsap.min.js']);
    assert.equal(readFileSync(join(dir, 'js/vendor/SplitText.min.js'), 'utf8'), header('SplitText'));
    assert.match(ok.out, /<script src="js\/vendor\/gsap\.min\.js" defer><\/script>/);
    const missing = await dk(['gsap', 'add', '--plugins', 'Flip', '--version', '3.15.2', '--out', 'other'], { cwd: dir, env: { DK_GSAP_CDN: base } });
    assert.equal(missing.status, 1);
    assert.match(missing.err, /cdnjs has no gsap\.min\.js for GSAP 3\.15\.2/);
    const bad = await dk(['gsap', 'add', '--plugins', 'Observer', '--out', 'bad'], { cwd: dir, env: { DK_GSAP_CDN: base } });
    assert.equal(bad.status, 1);
    assert.match(bad.err, /licence header/);
    assert.equal(existsSync(join(dir, 'bad')), false);
    assert.equal(existsSync(join(dir, 'other')), false);
  } finally {
    server.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

async function online() {
  try { const r = await fetch(`${CDN}/3.15.1/gsap.min.js`, { method: 'HEAD', signal: AbortSignal.timeout(5000) }); return r.ok; } catch { return false; }
}

test('dk gsap add from cdnjs (only when the network is reachable)', async (t) => {
  if (!(await online())) { t.skip('cdnjs not reachable'); return; }
  const dir = tmp();
  try {
    const r = await dk(['gsap', 'add', '--plugins', 'ScrollTrigger'], { cwd: dir });
    assert.equal(r.status, 0, r.err);
    for (const f of ['gsap.min.js', 'ScrollTrigger.min.js']) {
      const text = readFileSync(join(dir, 'js/vendor', f), 'utf8');
      assert.ok(hasLicenceHeader(text, '3.15.1'), `${f} keeps GreenSock's header`);
      assert.ok(text.length > 20000, `${f} is the real file`);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
