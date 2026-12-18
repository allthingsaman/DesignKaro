// Tests for scripts/lib/browser.mjs (the DevTools client) and scripts/lib/serve.mjs (the file server).
// The browser tests are skipped when no Chrome, Edge, Chromium or Brave is installed.

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { request, createServer } from 'node:http';
import { mkdtempSync, writeFileSync, readFileSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launch, findBrowser } from '../scripts/lib/browser.mjs';
import { serve, parseRange } from '../scripts/lib/serve.mjs';
import { browserLock, QUEUE } from './helpers/browser-lock.mjs';

const site = mkdtempSync(join(tmpdir(), 'dk-browser-test-'));
const secretDir = mkdtempSync(join(tmpdir(), 'dk-secret-'));
writeFileSync(join(secretDir, 'secret.txt'), 'do not serve me');
mkdirSync(join(site, 'sub'));
writeFileSync(join(site, 'sub', 'index.html'), '<!doctype html><title>sub</title><p>sub index</p>');
writeFileSync(join(site, 'clip.mp4'), Buffer.from(Array.from({ length: 1000 }, (_, i) => i % 256)));
writeFileSync(join(site, 'style.css'), 'p { color: #333 }');
writeFileSync(join(site, 'page.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>t</title>
<style>body{margin:0} .tall{height:2000px} @media (prefers-reduced-motion: reduce){ body{ --rm: 1 } }</style></head>
<body><div class="tall"><p id="hello">hello</p></div>
<noscript><p id="ns">no script</p></noscript>
<img src="missing.png" alt="">
<script>document.body.dataset.js = 'yes'; console.error('a console error'); setTimeout(() => { throw new Error('thrown later'); }, 0);</script>
</body></html>`);

let server;
let hang;
before(async () => {
  server = await serve(site);
  // A server that never answers, to prove goto never hangs.
  hang = createServer(() => {});
  await new Promise((r) => hang.listen(0, '127.0.0.1', r));
});
after(async () => {
  await server.close();
  hang.closeAllConnections?.();
  await new Promise((r) => hang.close(r));
  rmSync(site, { recursive: true, force: true });
  rmSync(secretDir, { recursive: true, force: true });
});

function raw(path, headers = {}, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = request({ host: '127.0.0.1', port: server.port, path, headers, method }, (res) => {
      const chunks = [];
      res.on('data', (d) => chunks.push(d));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
    });
    req.on('error', reject);
    req.end();
  });
}

// ---------------------------------------------------------------- serve.mjs

test('serve: content types, folder index, 404', async () => {
  const css = await raw('/style.css');
  assert.equal(css.status, 200);
  assert.match(css.headers['content-type'], /^text\/css/);
  const html = await raw('/page.html');
  assert.match(html.headers['content-type'], /^text\/html/);
  const sub = await raw('/sub/');
  assert.equal(sub.status, 200);
  assert.match(sub.body.toString(), /sub index/);
  const redirect = await raw('/sub');
  assert.equal(redirect.status, 301);
  assert.equal(redirect.headers.location, '/sub/');
  assert.equal((await raw('/nothing-here.png')).status, 404);
  assert.equal((await raw('/clip.mp4')).headers['content-type'], 'video/mp4');
});

test('serve: byte ranges for video', async () => {
  const part = await raw('/clip.mp4', { Range: 'bytes=10-19' });
  assert.equal(part.status, 206);
  assert.equal(part.headers['content-range'], 'bytes 10-19/1000');
  assert.deepEqual([...part.body], [10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);
  const tail = await raw('/clip.mp4', { Range: 'bytes=-5' });
  assert.equal(tail.status, 206);
  assert.equal(tail.body.length, 5);
  const open = await raw('/clip.mp4', { Range: 'bytes=990-' });
  assert.equal(open.body.length, 10);
  assert.equal((await raw('/clip.mp4', { Range: 'bytes=5000-' })).status, 416);
  const head = await raw('/clip.mp4', {}, 'HEAD');
  assert.equal(head.headers['accept-ranges'], 'bytes');
  assert.equal(head.body.length, 0);
  assert.deepEqual(parseRange('bytes=0-0', 10), { start: 0, end: 0 });
  assert.equal(parseRange('bytes=0-1,4-5', 10), null);
});

test('serve: never serves files outside the folder', async () => {
  const name = secretDir.split(/[\\/]/).pop();
  for (const p of [`/../${name}/secret.txt`, `/..%2f${name}%2fsecret.txt`, `/%2e%2e/${name}/secret.txt`, `/..%5c${name}%5csecret.txt`]) {
    const r = await raw(p);
    assert.notEqual(r.status, 200, p);
    assert.doesNotMatch(r.body.toString(), /do not serve me/, p);
  }
});

// ---------------------------------------------------------------- finding the browser

test('a CHROME_PATH that points nowhere gives a plain error', async () => {
  const saved = process.env.CHROME_PATH;
  process.env.CHROME_PATH = join(site, 'no-such-browser');
  try {
    assert.equal(findBrowser().missing, true);
    await assert.rejects(launch(), /CHROME_PATH is set to .*no program there.*Chrome, Microsoft Edge, Chromium or Brave/s);
  } finally {
    if (saved === undefined) delete process.env.CHROME_PATH; else process.env.CHROME_PATH = saved;
  }
});

// ---------------------------------------------------------------- the browser

const noBrowser = (() => { const f = findBrowser(); return !f || f.missing; })();
const skip = noBrowser ? 'no Chrome, Edge, Chromium or Brave on this computer' : false;

test('browser: pages, scripts, errors, emulation, screenshots and a clean close', { skip, timeout: QUEUE }, async (t) => {
  const release = await browserLock();
  const browser = await launch();
  const { pid, profile } = { pid: browser.pid, profile: browser.profile };
  try {
    assert.ok(existsSync(profile));

    await t.test('goto, evaluate, errors and failed requests', async () => {
      const page = await browser.newPage({ width: 800, height: 600 });
      const res = await page.goto(`${server.url}page.html`);
      assert.equal(res.loaded, true);
      assert.equal(await page.evaluate('document.body.dataset.js'), 'yes');
      assert.equal(await page.evaluate((a, b) => a + b + innerWidth, 1, 2), 803);
      assert.equal(await page.evaluate(() => new Promise((r) => setTimeout(() => r('later'), 20))), 'later');
      assert.deepEqual(await page.evaluate((o) => o.list.length, { list: [1, 2, 3] }), 3);
      await assert.rejects(page.evaluate('nope.nothing'), /script in the page failed/);
      await new Promise((r) => setTimeout(r, 100));
      const texts = page.consoleErrors.map((e) => e.text).join(' | ');
      assert.match(texts, /a console error/);
      assert.match(texts, /thrown later/);
      assert.ok(page.failedRequests.some((r) => r.url.endsWith('/missing.png') && r.status === 404));
      assert.ok(page.requests.some((r) => r.url.endsWith('/page.html') && r.status === 200 && r.bytes > 0));
      assert.equal(await page.scrollTo(500), 500);
      await page.close();
    });

    await t.test('JavaScript off: scripts do not run, <noscript> shows', async () => {
      const page = await browser.newPage({ javaScript: false, width: 800, height: 600 });
      await page.goto(`${server.url}page.html`);
      assert.equal(await page.evaluate('document.body.dataset.js || "none"'), 'none');
      assert.equal(await page.evaluate('!!document.getElementById("ns")'), true);
      assert.equal(page.consoleErrors.length, 0);
      await page.close();
    });

    await t.test('reduced motion and a phone screen', async () => {
      const page = await browser.newPage({ width: 390, height: 844, mobile: true, reducedMotion: true });
      await page.goto(`${server.url}page.html`);
      assert.equal(await page.evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches'), true);
      assert.equal(await page.evaluate('innerWidth'), 390);
      assert.equal(await page.evaluate('matchMedia("(pointer: coarse)").matches'), true);
      await page.close();
      const still = await browser.newPage({ width: 400, height: 300 });
      await still.goto(`${server.url}page.html`);
      assert.equal(await still.evaluate('matchMedia("(prefers-reduced-motion: reduce)").matches'), false);
      await still.close();
    });

    await t.test('screenshots: first screen and full page', async () => {
      const out = mkdtempSync(join(tmpdir(), 'dk-shot-'));
      const page = await browser.newPage({ width: 400, height: 300 });
      await page.goto(`${server.url}page.html`);
      const view = await page.screenshot(join(out, 'a', 'view.png'));
      const full = await page.screenshot(join(out, 'full.png'), { fullPage: true });
      const size = (p) => { const b = readFileSync(p); assert.equal(b.toString('hex', 0, 8), '89504e470d0a1a0a'); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
      assert.deepEqual(size(view.path), [400, 300]);
      const [w, h] = size(full.path);
      assert.equal(w, 400);
      assert.ok(h >= 2000, `full page is ${h}px tall`);
      await page.close();
      rmSync(out, { recursive: true, force: true });
    });

    await t.test('goto gives up on a page that never finishes loading', async () => {
      const page = await browser.newPage({ width: 400, height: 300 });
      writeFileSync(join(site, 'slow.html'), `<!doctype html><title>slow</title><img src="http://127.0.0.1:${hang.address().port}/never.png">`);
      const started = Date.now();
      const res = await page.goto(`${server.url}slow.html`, { timeout: 1500 });
      assert.ok(Date.now() - started < 5000);
      assert.equal(page.loadTimedOut, true);
      assert.equal(res.loaded, false);
      await page.close();
    });

    await t.test('real clicks, Shift+Tab and a clipped, scaled screenshot', async () => {
      writeFileSync(join(site, 'input.html'), `<!doctype html><title>input</title><style>body{margin:0}button{position:absolute;left:20px;top:20px;width:100px;height:40px}</style>
<button id="b" onclick="this.dataset.n = (+this.dataset.n || 0) + 1">press</button><a id="one" href="#x">one</a> <a id="two" href="#y">two</a>`);
      const page = await browser.newPage({ width: 400, height: 300 });
      await page.goto(`${server.url}input.html`);
      await page.click(70, 40);
      assert.equal(await page.evaluate('document.getElementById("b").dataset.n'), '1');
      await page.send('Emulation.setFocusEmulationEnabled', { enabled: true });
      await page.evaluate('document.getElementById("two").focus()');
      await page.press('Tab', { shift: true });
      assert.equal(await page.evaluate('document.activeElement.id'), 'one');
      const out = mkdtempSync(join(tmpdir(), 'dk-clip-'));
      const s = await page.screenshot(join(out, 'clip.png'), { clip: { x: 0, y: 0, width: 300, height: 150, scale: 0.5 } });
      const b = readFileSync(s.path);
      assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [150, 75]);
      await page.close();
      rmSync(out, { recursive: true, force: true });
    });

    await t.test('a page that cannot be reached is a plain error', async () => {
      const page = await browser.newPage({ width: 400, height: 300 });
      await assert.rejects(page.goto('http://127.0.0.1:1/'), /could not open/);
      await page.close();
    });
  } finally {
    await browser.close();
    release();
  }
  // The process is gone and the temporary profile removed.
  let running = true;
  try { process.kill(pid, 0); } catch { running = false; }
  assert.equal(running, false, 'the browser process is still running');
  assert.equal(existsSync(profile), false, 'the temporary profile is still there');
});
