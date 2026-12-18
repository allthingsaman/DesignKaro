// The footage engine's still-frames mode in a real browser: frames made by `dk footage frames` from a
// tiny test clip, two parts on a served page (the second with data-hold). Checks that the canvas
// paints, the frame follows the scroll both ways, a hold stands still on the middle frame, and that
// reduced motion loads no frames at all.
// Skipped when no Chrome, Edge, Chromium or Brave is installed, or ffmpeg is missing.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, copyFileSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBrowser, launch } from '../scripts/lib/browser.mjs';
import { browserLock, QUEUE } from './helpers/browser-lock.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const noBrowser = (() => { const f = findBrowser(); return !f || f.missing; })();
const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0 && spawnSync('ffprobe', ['-version']).status === 0;
const skip = noBrowser ? 'no Chrome, Edge, Chromium or Brave on this computer' : !hasFfmpeg ? 'ffmpeg not found' : false;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };

function page(count, w, h) {
  const part = (n, extra) => `  <article class="footage__part" data-frames="media/a/%04d.webp" data-count="${count}" data-fps="30"
           data-poster="media/a/0001.webp" data-scroll="1.6"${extra}>
    <img class="footage__poster" src="media/a/0001.webp" alt="A test pattern, part ${n}" width="${w}" height="${h}">
    <div class="footage__text"><h2>Part ${n}</h2><p>Test text for part ${n}.</p></div>
  </article>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Frames test</title><link rel="stylesheet" href="footage-scroll.css"></head><body><main>
<h1>Frames test</h1><p style="height:60vh">Above the footage.</p>
<section class="footage" data-footage aria-label="Test footage">
${part(1, '')}
${part(2, ' data-hold="0.5"')}
</section>
<p style="height:120vh">Below the footage.</p></main>
<script src="footage-scroll.js" defer></script></body></html>`;
}

test('still frames: the canvas paints, follows the scroll both ways, and a hold stands still', { skip, timeout: QUEUE }, async () => {
  const { frames, ffmpeg } = await import('../scripts/lib/footage.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'dk-frames-test-'));
  const server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const body = await readFile(join(dir, path === '/' ? 'index.html' : path));
      res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' });
      res.end(body);
    } catch { res.writeHead(404); res.end(); }
  });
  let browser, release;
  try {
    const src = join(dir, 'src.mp4');
    await ffmpeg(['-f', 'lavfi', '-i', 'testsrc2=s=320x180:r=30:d=2', '-c:v', 'libx264', '-preset', 'ultrafast',
      '-crf', '10', '-pix_fmt', 'yuv420p', src]);
    const set = (await frames(src, { out: join(dir, 'media'), name: 'a', fps: 30 })).sets[0];
    assert.equal(set.count, 60);
    copyFileSync(join(ROOT, 'assets', 'footage-scroll.js'), join(dir, 'footage-scroll.js'));
    copyFileSync(join(ROOT, 'assets', 'footage-scroll.css'), join(dir, 'footage-scroll.css'));
    writeFileSync(join(dir, 'index.html'), page(set.count, set.width, set.height));
    server.listen(0, '127.0.0.1');
    await new Promise((r) => server.once('listening', r));
    const url = `http://127.0.0.1:${server.address().port}/index.html`;

    release = await browserLock();
    browser = await launch();
    const p = await browser.newPage({ width: 1280, height: 800 });
    await p.goto(url, { timeout: 15000 });
    const geo = await p.evaluate(() => [...document.querySelectorAll('.footage__part')]
      .map((n) => { const r = n.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height }; }));
    const vh = await p.evaluate(() => document.querySelector('.footage__stage').getBoundingClientRect().height || innerHeight);
    const at = async (k, x) => {
      await p.evaluate((y) => window.scrollTo(0, y), Math.round(geo[k].top + geo[k].h * x - vh / 2));
      for (let i = 0; i < 50; i++) {
        await sleep(100);
        const s = await p.evaluate(() => FootageScroll.instances[0].state());
        if (!s.running && s.settled) return s;
      }
      return p.evaluate(() => FootageScroll.instances[0].state());
    };

    const first = await at(0, 0.5);
    assert.equal(first.frames[0], '60/60', 'part 1 loaded every frame');
    const px = await p.evaluate(() => {
      const cv = document.querySelector('.footage__layer canvas');
      return cv && cv.parentElement.classList.contains('is-ready') ? [...cv.getContext('2d').getImageData(cv.width >> 1, cv.height >> 1, 1, 1).data] : null;
    });
    assert.ok(px && px[3] === 255, `the canvas is painted (${px})`);

    const seq = [];
    for (const x of [0.1, 0.3, 0.5, 0.7, 0.9]) seq.push((await at(0, x)).frame);
    assert.ok(seq.every((f, i) => i === 0 || f > seq[i - 1]), `the frame goes forward with the scroll: ${seq}`);
    assert.equal((await at(0, 0.3)).frame, seq[1], 'scrolling back shows the same frame again');

    const hold = [];
    for (const x of [0.15, 0.42, 0.5, 0.58, 0.85]) hold.push((await at(1, x)).frame);
    assert.ok(hold[1] === hold[2] && hold[2] === hold[3], `the held part stands still across its middle: ${hold}`);
    assert.ok(hold[0] < hold[1] && hold[3] < hold[4], `and moves before and after the stop: ${hold}`);
    assert.ok(Math.abs(hold[2] - 29.5) <= 1, `on the middle frame: ${hold[2]}`);
    await p.close();

    const r = await browser.newPage({ width: 1280, height: 800, reducedMotion: true });
    await r.goto(url, { timeout: 15000 });
    await sleep(500);
    const rm = await r.evaluate(() => ({
      live: document.querySelector('[data-footage]').classList.contains('is-live'),
      frames: performance.getEntriesByType('resource').filter((e) => /\/\d{4}\.webp$/.test(e.name) && !/\/0001\.webp$/.test(e.name)).length,
    }));
    assert.deepEqual(rm, { live: false, frames: 0 }, 'reduced motion: plain HTML, posters only');
    await r.close();
  } finally {
    if (browser) await browser.close();
    if (release) release();
    server.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
