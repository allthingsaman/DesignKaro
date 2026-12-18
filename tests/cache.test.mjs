// Tests for returning visitors (R18, R19, assets.json, --compare, --returning: scripts/lib/assets.mjs),
// single-page app routes (--pages '#/queue') and secrets (--cookie, --header, redaction:
// scripts/lib/secrets.mjs). The browser tests use small node:http servers and are skipped when no
// Chrome, Edge, Chromium or Brave is installed.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBrowser } from '../scripts/lib/browser.mjs';
import { targetsFrom } from '../scripts/lib/shots.mjs';
import { changingAddress, freshness, about, siteOf, addressKey, buildManifest, weakAddresses, changedFiles, assetChecks, loadBefore } from '../scripts/lib/assets.mjs';
import { redactUrl, makeRedactor, withoutSecrets, secretParamValues, parseCookie, parseHeader, argList } from '../scripts/lib/secrets.mjs';
import { browserLock, QUEUE } from './helpers/browser-lock.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DK = join(ROOT, 'scripts', 'dk.mjs');
const noBrowser = (() => { const f = findBrowser(); return !f || f.missing; })();
const skip = noBrowser ? 'no Chrome, Edge, Chromium or Brave on this computer' : false;

function runDk(args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [DK, ...args], { cwd: ROOT, env: { ...process.env, NO_COLOR: '1' } });
    let stdout = ''; let stderr = '';
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('close', (code) => resolve({ code, stdout, stderr }));
  });
}

async function shots(args) {
  const release = await browserLock();
  try { return await runDk(['shots', ...args]); } finally { release(); }
}

function listen(handler) {
  const server = createServer(handler);
  return new Promise((r) => server.listen(0, '127.0.0.1', () => r({
    url: `http://127.0.0.1:${server.address().port}/`,
    close: () => new Promise((done) => { server.closeAllConnections?.(); server.close(() => done()); }),
  })));
}

function filesUnder(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(p, ...filesUnder(p)); else out.push(p);
  }
  return out;
}

const LM = 'Thu, 01 Oct 2026 00:00:00 GMT';
const DATE = 'Sat, 28 Nov 2026 12:00:00 GMT';
const sha = (s) => createHash('sha256').update(s).digest('hex');

// ---------------------------------------------------------------- addresses and headers

test('changing addresses: content hashes and timestamps count, version strings do not', () => {
  const changes = [
    'https://s.test/static/app.3f9a1c2b.js', // webpack, Parcel
    'https://s.test/static/style.abc123def456.css', // Django ManifestStaticFilesStorage
    'https://s.test/assets/index-B_x3k-Qa.js', // Vite / Rollup (base64url, may hold - and _)
    'https://s.test/assets/index-DiwrgTda.css',
    'https://s.test/app-5JZRZM3T.js', // esbuild
    'https://s.test/_next/static/chunks/main-1a2b3c4d5e6f7a8b.js', // Next.js
    'https://s.test/build/1764312345/app.js', // a timestamp folder
    'https://s.test/static/app.js?v=3f9a1c2b',
    'https://s.test/static/app.js?v=1764312345',
    'https://s.test/js/app.js?id=e3b0c44298fc1c149afb', // Laravel mix
  ];
  for (const u of changes) assert.equal(changingAddress(u).changes, true, u);
  const fixed = [
    ['https://s.test/static/app.js?v=0.11.0', '?v=0.11.0'],
    ['https://s.test/static/style.css?v=1', '?v=1'],
    ['https://s.test/static/style.css', null],
    ['https://s.test/js/app-settings.js', null],
    ['https://s.test/js/bootstrap5.js', null],
    ['https://s.test/css/site.css?ver=2.3.1-beta', '?ver=2.3.1-beta'],
  ];
  for (const [u, version] of fixed) {
    const got = changingAddress(u);
    assert.equal(got.changes, false, u);
    assert.equal(got.version, version, u);
  }
});

test('freshness: what browsers keep without asking, and for how long', () => {
  const guess = freshness({ lastModified: LM, date: DATE });
  assert.ok(guess.guess);
  assert.equal(about(guess.seconds), '6 days'); // 10% of 58.5 days
  assert.equal(freshness({ lastModified: LM, date: DATE, cacheControl: 'no-cache' }), null);
  assert.equal(freshness({ lastModified: LM, date: DATE, cacheControl: 'public, max-age=0, must-revalidate' }), null);
  assert.equal(freshness({ lastModified: LM, date: DATE, cacheControl: 'no-store' }), null);
  assert.equal(freshness({ date: DATE, etag: '"x"' }), null, 'ETag alone: the browser asks every time');
  assert.equal(freshness({ lastModified: LM, date: DATE, expires: '0' }), null);
  assert.equal(freshness({ cacheControl: 'max-age=600' }).seconds, 600);
  assert.equal(about(freshness({ cacheControl: 'public, max-age=31536000, immutable' }).seconds), '365 days');
  assert.equal(about(freshness({ date: DATE, expires: 'Sat, 28 Nov 2026 13:00:00 GMT' }).seconds), '60 minutes');
  assert.equal(siteOf('static.example.com'), 'example.com');
  assert.equal(siteOf('www.example.co.uk'), 'example.co.uk');
  assert.equal(siteOf('127.0.0.1'), '127.0.0.1');
  assert.equal(addressKey('http://127.0.0.1:5000/a.css?v=1', 'http://127.0.0.1:5000/#/q'), '/a.css?v=1');
  assert.equal(addressKey('https://cdn.test/a.css', 'http://127.0.0.1:5000/'), 'https://cdn.test/a.css');
});

// A page's assets as page.assets() returns them.
const asset = (url, headers = {}, body = 'x', type = url.includes('.css') ? 'stylesheet' : 'script') => ({ url, type, status: 200, headers: { date: DATE, ...headers }, sha256: sha(body), size: body.length });

test('R19: own CSS and JS with no Cache-Control and a fixed address; nothing else', () => {
  const page = 'https://shop.test/';
  const lm = { 'last-modified': LM };
  const m = buildManifest({
    page,
    assets: [
      asset('https://shop.test/static/app.js?v=0.11.0', lm),
      asset('https://static.shop.test/css/site.css', lm), // the site's own other host
      asset('https://shop.test/static/app.3f9a1c2b.js', lm),
      asset('https://shop.test/assets/index-B_x3k-Qa.js', lm),
      asset('https://shop.test/static/nc.js', { ...lm, 'cache-control': 'no-cache' }),
      asset('https://shop.test/static/etag-only.js', { etag: '"a"' }),
      asset('https://shop.test/css/fonts.css', lm),
      asset('https://shop.test/js/vendor/gsap.min.js', lm),
      asset('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js', lm),
      asset('https://fonts.googleapis.com/css2?family=Inter', lm, 'x', 'stylesheet'),
    ],
  }, { name: 'index' });
  const weak = weakAddresses(m).map((w) => w.asset.key);
  assert.deepEqual(weak, ['/static/app.js?v=0.11.0', 'https://static.shop.test/css/site.css']);
  assert.deepEqual(weakAddresses({ ...m, servedBy: 'dk' }), [], 'dk\'s own server: the real host\'s headers are unknown');
});

test('R18 and the notes: a changed body at the same address, judged by the old copy\'s headers', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dk-cache-unit-'));
  try {
    const page = 'http://127.0.0.1:8000/';
    const mk = (body, headers) => ({ page, assets: [asset('http://127.0.0.1:8000/static/app.js?v=0.11.0', headers, body)] });
    const write = (sub, got, servedBy) => {
      mkdirSync(join(dir, sub), { recursive: true });
      writeFileSync(join(dir, sub, 'assets.json'), JSON.stringify(buildManifest(got, { name: 'index', servedBy })));
    };
    // The before run: heuristic freshness (Last-Modified, no Cache-Control).
    write('before/index', mk('old', { 'last-modified': LM, etag: '"1"' }));
    const before = loadBefore(join(dir, 'before'));
    const after = assetChecks({ target: { label: 'http://127.0.0.1:8000/', assets: mk('new', { 'last-modified': DATE }) }, outDir: join(dir, 'after', 'index'), before });
    const r18 = after.findings.filter((f) => f.id === 'R18');
    assert.equal(r18.length, 1);
    assert.equal(r18[0].level, 'FAIL');
    assert.equal(r18[0].message, 'browsers that loaded the page before keep the old file until a hard reload: /static/app.js?v=0.11.0');
    assert.match(r18[0].details.join('\n'), /fresh for about 6 days/);
    assert.match(r18[0].todo, /content hash or the file's modification time in the address, or send Cache-Control: no-cache/);
    assert.ok(existsSync(join(dir, 'after', 'index', 'assets.json')));
    // The same body: nothing.
    assert.deepEqual(assetChecks({ target: { label: 'p', assets: mk('old', { 'last-modified': LM }) }, outDir: join(dir, 'same', 'index'), before }).findings.filter((f) => f.id === 'R18'), []);
    // The old copy came with no-cache: browsers ask first, so it is fine (a note, no FAIL).
    write('nc/index', mk('old', { 'cache-control': 'no-cache', etag: '"1"' }));
    const nc = assetChecks({ target: { label: 'p', assets: mk('new', {}) }, outDir: join(dir, 'nc-after', 'index'), before: loadBefore(join(dir, 'nc')) });
    assert.deepEqual(nc.findings.filter((f) => f.id === 'R18'), []);
    assert.match(nc.notes.join('\n'), /check with the server before using the old copy \(fine\)/);
    // A year of max-age: a FAIL that says how long.
    write('year/index', mk('old', { 'cache-control': 'max-age=31536000' }));
    const year = assetChecks({ target: { label: 'p', assets: mk('new', {}) }, outDir: join(dir, 'year-after', 'index'), before: loadBefore(join(dir, 'year')) });
    assert.match(year.findings.find((f) => f.id === 'R18').details.join('\n'), /365 days/);
    // A local folder served by dk: a note, because the real host's headers are unknown.
    write('local/index', mk('old', { 'cache-control': 'no-store' }), 'dk');
    const local = assetChecks({ target: { label: 'index.html', file: 'index.html', assets: mk('new', { 'cache-control': 'no-store' }) }, outDir: join(dir, 'local-after', 'index'), before: loadBefore(join(dir, 'local')) });
    assert.deepEqual(local.findings, []);
    assert.match(local.notes.join('\n'), /dk served this folder itself/);
    // No before manifest for this page: a note.
    const none = assetChecks({ target: { label: 'p', assets: mk('new', {}) }, outDir: join(dir, 'x', 'other'), before });
    assert.match(none.notes.join('\n'), /no assets.json for "other"/);
    assert.equal(changedFiles({ assets: [] }, { assets: [] }).length, 0);
    assert.throws(() => loadBefore(join(dir, 'nowhere')), /no folder/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// ---------------------------------------------------------------- secrets and routes

test('redaction: key parameters, cookie and header values, everywhere', () => {
  assert.equal(redactUrl('http://x/?k=abc&page=2#/q?token=zz'), 'http://x/?k=•••&page=2#/q?token=•••');
  assert.equal(redactUrl('http://x/?monkey=1&apikey=2&Session=3'), 'http://x/?monkey=1&apikey=•••&Session=•••');
  assert.equal(redactUrl('could not open http://x/?access_token=a1b2 (net::ERR)'), 'could not open http://x/?access_token=••• (net::ERR)');
  assert.deepEqual(secretParamValues('http://x/?key=a%20b&v=1'), ['a b', 'a%20b']);
  assert.equal(withoutSecrets('?a=1&k=2&Token=3&b'), '?a=1&b');
  assert.equal(withoutSecrets('?k=2'), '');
  const r = makeRedactor(['pk-cookie-6f1d0b2e9a', 'Bearer tok_1234567890', '1', 'dark', '4821']);
  assert.equal(r.text('cookie pk=pk-cookie-6f1d0b2e9a; x=1'), 'cookie pk=•••; x=1', 'a one-character value is not hidden');
  assert.equal(r.text('.designkaro/shots/index-dark/desktop.png'), '.designkaro/shots/index-dark/desktop.png', 'a short plain word is not hidden');
  assert.equal(r.text('pin 4821'), 'pin •••');
  assert.equal(r.text('auth tok_1234567890 failed'), 'auth ••• failed');
  assert.deepEqual(r.deep({ a: ['http://x/?sig=9'], b: { c: 'pk-cookie-6f1d0b2e9a' }, n: 3 }), { a: ['http://x/?sig=•••'], b: { c: '•••' }, n: 3 });
  assert.deepEqual(parseCookie('pk=a=b'), { name: 'pk', value: 'a=b' });
  assert.throws(() => parseCookie('just-a-secret-value'), (e) => !e.message.includes('just-a-secret-value'));
  assert.deepEqual(parseHeader('X-Key: v: w'), ['X-Key', 'v: w']);
  assert.throws(() => parseHeader('no colon'), /Name: value/);
  assert.deepEqual(argList(['u', '--cookie', 'a=1', '--cookie=b=2', '--header', 'X: 1', '--cookie'], 'cookie'), ['a=1', 'b=2']);
});

test('pages: #routes get their own folders, keys never name a folder, names never collide', () => {
  const names = (input, pages) => targetsFrom(input, pages).pages.map((p) => [p.name, p.label]);
  assert.deepEqual(names('http://127.0.0.1:8000/?k=s3cr3t', '#/,#/queue,#/posted,/#/post/19'), [
    ['index', 'http://127.0.0.1:8000/?k=•••#/'],
    ['index-queue', 'http://127.0.0.1:8000/?k=•••#/queue'],
    ['index-posted', 'http://127.0.0.1:8000/?k=•••#/posted'],
    ['index-post-19', 'http://127.0.0.1:8000/#/post/19'],
  ]);
  assert.deepEqual(names('http://h.test/app?token=t&tab=2#/a?session=q&x=1').map((n) => n[0]), ['app-tab-2-a-x-1']);
  assert.deepEqual(names('http://h.test/', '/a-b,/a/b,/?lang=hi').map((n) => n[0]), ['a-b', 'a-b-2', 'index-lang-hi']);
  assert.deepEqual(names('http://h.test/menu').map((n) => n[0]), ['menu'], 'plain pages keep their old names');
  const dir = mkdtempSync(join(tmpdir(), 'dk-routes-'));
  try {
    writeFileSync(join(dir, 'index.html'), '<!doctype html><title>t</title>');
    writeFileSync(join(dir, 'app.html'), '<!doctype html><title>t</title>');
    const local = targetsFrom(dir, '#/,#/queue,app.html#/post/19,app.html').pages;
    assert.deepEqual(local.map((p) => [p.name, p.file, p.hash || '']), [
      ['index', 'index.html', '#/'], ['index-queue', 'index.html', '#/queue'], ['app-post-19', 'app.html', '#/post/19'], ['app', 'app.html', ''],
    ]);
    assert.deepEqual(targetsFrom(join(dir, 'app.html'), '#/a,#/b').pages.map((p) => p.name), ['app-a', 'app-b']);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// ---------------------------------------------------------------- in a browser

test('dk shots: R19 on a fixed ?v=1 address, R18 with --compare after the CSS changes, neither once the address has a hash; --returning names the saved copy', { skip, timeout: QUEUE }, async () => {
  let css = 'h1 { color: #1a1a1a; font: 700 40px/1.2 system-ui; }';
  let hashed = false;
  const log = [];
  const site = await listen((req, res) => {
    const u = new URL(req.url, 'http://x');
    log.push(u.pathname + u.search);
    if (u.pathname === '/') {
      const href = hashed ? `/static/style.${sha(css).slice(0, 8)}.css` : '/static/style.css?v=1';
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cache test</title><link rel="icon" href="data:,"><link rel="stylesheet" href="${href}"></head>
<body><main><h1>Returning visitors</h1><p>A short page whose stylesheet changes between two runs.</p></main></body></html>`);
      return;
    }
    if (u.pathname === '/static/style.css' || /^\/static\/style\.[0-9a-f]{8}\.css$/.test(u.pathname)) {
      // Like Starlette's StaticFiles: Last-Modified and an ETag, no Cache-Control.
      res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8', 'Last-Modified': LM, ETag: `"${sha(css).slice(0, 8)}"` });
      res.end(css);
      return;
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('not found');
  });
  const out = mkdtempSync(join(tmpdir(), 'dk-cache-test-'));
  try {
    // 1. One run: R19, a manifest, and the returning visit takes the stylesheet from the saved copy.
    const first = await shots([site.url, '--out', join(out, 'before'), '--json', '--returning']);
    const r1 = JSON.parse(first.stdout).pages[0];
    const r19 = r1.findings.find((f) => f.id === 'R19');
    assert.ok(r19, `R19 expected; got ${r1.findings.map((f) => f.id).join(', ')} ${first.stderr}`);
    assert.equal(r19.level, 'WARN');
    assert.equal(r19.message, '1 CSS or JS file keeps the same address when it changes and has no Cache-Control, so browsers that visited before may keep using the old copy');
    assert.match(r19.details[0], /^\/static\/style\.css\?v=1: \?v=1 is a version string, not a content hash/);
    assert.ok(!r1.findings.some((f) => f.id === 'R18'));
    const manifest = JSON.parse(readFileSync(join(out, 'before', 'index', 'assets.json'), 'utf8'));
    assert.equal(r1.assets, join(out, 'before', 'index', 'assets.json'));
    const entry = manifest.assets.find((a) => a.key === '/static/style.css?v=1');
    assert.equal(entry.sha256, sha(css));
    assert.equal(entry.lastModified, LM);
    assert.equal(entry.cacheControl, null);
    assert.equal(entry.etag, `"${sha(css).slice(0, 8)}"`);
    assert.match(r1.notes.join('\n'), /returning visit \(a normal reload\): 1 of 1 CSS and JS file came from the browser's saved copy without asking the server: \/static\/style\.css\?v=1/);

    // 2. The CSS changes at the same address: R18 with --compare.
    css = 'h1 { color: #7a1f1f; font: 700 40px/1.2 system-ui; }';
    const second = await shots([site.url, '--out', join(out, 'after'), '--compare', join(out, 'before'), '--json']);
    assert.equal(second.code, 1, second.stderr);
    const r18 = JSON.parse(second.stdout).pages[0].findings.filter((f) => f.id === 'R18');
    assert.equal(r18.length, 1);
    assert.equal(r18[0].level, 'FAIL');
    assert.equal(r18[0].message, 'browsers that loaded the page before keep the old file until a hard reload: /static/style.css?v=1');
    assert.equal(r18[0].todo, "put a content hash or the file's modification time in the address, or send Cache-Control: no-cache");

    // 3. The address carries the content hash: no R18 (a new address) and no R19.
    hashed = true;
    const third = await shots([site.url, '--out', join(out, 'hashed'), '--compare', join(out, 'after'), '--json']);
    const r3 = JSON.parse(third.stdout).pages[0];
    assert.deepEqual(r3.findings.filter((f) => f.id === 'R18' || f.id === 'R19'), [], r3.findings.map((f) => `${f.id} ${f.message}`).join('\n'));
    const hashedManifest = JSON.parse(readFileSync(join(out, 'hashed', 'index', 'assets.json'), 'utf8'));
    assert.ok(hashedManifest.assets.some((a) => a.key === `/static/style.${sha(css).slice(0, 8)}.css`));
  } finally {
    await site.close();
    rmSync(out, { recursive: true, force: true });
  }
});

test('dk shots: a hash-route app behind a cookie and a header; two routes, two folders, no secret in any output', { skip, timeout: QUEUE }, async () => {
  const COOKIE = 'pk-cookie-6f1d0b2e9a';
  const HEADER = 'hdr-secret-41c8e07b5d';
  const URLKEY = 'url-key-93c7e1a4d5';
  const api = [];
  let refused = 0;
  const site = await listen((req, res) => {
    const u = new URL(req.url, 'http://x');
    const cookieOk = (req.headers.cookie || '').split(/;\s*/).includes(`pk=${COOKIE}`);
    if (!cookieOk || req.headers['x-key'] !== HEADER) {
      refused++;
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('forbidden');
      return;
    }
    if (u.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Queue app</title><link rel="icon" href="data:,"><script src="/static/app.js" defer></script></head>
<body><main id="app"><h1>Loading</h1></main></body></html>`);
      return;
    }
    if (u.pathname === '/static/app.js') {
      res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Last-Modified': LM });
      // It also prints the key and the cookie to the console: dk must hide them in what it reports.
      res.end(`console.error('key ' + new URLSearchParams(location.search).get('k') + ' cookie ' + document.cookie);
function render() {
  const route = location.hash.replace(/^#\\/?/, '') || 'home';
  fetch('/api/' + route).then((r) => r.json()).then((d) => {
    document.getElementById('app').innerHTML = '<h1>' + d.title + '</h1><p>' + d.text + '</p>';
  });
}
addEventListener('hashchange', render);
render();`);
      return;
    }
    if (u.pathname.startsWith('/api/')) {
      const route = u.pathname.slice(5);
      api.push(route);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(route === 'queue'
        ? { title: 'The queue', text: 'Four clips are waiting to go out this evening.' }
        : { title: 'Posted', text: 'Everything that already went out, newest first, with its numbers.' }));
      return;
    }
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('not found');
  });
  const out = mkdtempSync(join(tmpdir(), 'dk-spa-test-'));
  try {
    const res = await shots([`${site.url}?k=${URLKEY}`, '--pages', '#/queue,#/posted', '--cookie', `pk=${COOKIE}`,
      '--header', `X-Key: ${HEADER}`, '--out', out, '--json']);
    const report = JSON.parse(res.stdout);
    assert.deepEqual(report.pages.map((p) => p.page), [`${site.url}?k=•••#/queue`, `${site.url}?k=•••#/posted`]);
    assert.equal(refused, 0, 'every request carried the cookie and the header');
    assert.ok(api.includes('queue') && api.includes('posted'), `both routes drew their data: ${api.join(', ')}`);
    for (const name of ['index-queue', 'index-posted']) {
      assert.ok(existsSync(join(out, name, 'desktop.png')), name);
      assert.ok(existsSync(join(out, name, 'assets.json')), name);
    }
    assert.notDeepEqual(readFileSync(join(out, 'index-queue', 'desktop.png')), readFileSync(join(out, 'index-posted', 'desktop.png')), 'two routes, two pictures');
    // The page's console line held both secrets; the report shows it with them hidden.
    const consoleLine = report.pages[0].findings.find((f) => f.id === 'R6')?.details.join('\n') || '';
    assert.match(consoleLine, /key ••• cookie pk=•••/);
    // No secret anywhere: stdout, stderr, file names, file contents.
    const secrets = [COOKIE, HEADER, URLKEY];
    for (const s of secrets) {
      assert.ok(!res.stdout.includes(s) && !res.stderr.includes(s), `${s} in the output`);
      for (const f of filesUnder(out)) {
        assert.ok(!f.includes(s), `${s} in the file name ${f}`);
        if (statSync(f).isFile()) assert.ok(!readFileSync(f).includes(s), `${s} in ${f}`);
      }
    }
  } finally {
    await site.close();
    rmSync(out, { recursive: true, force: true });
  }
});
