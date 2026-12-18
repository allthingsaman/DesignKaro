// Tests for the scroll checks of `dk shots`: R23 (a pinned stage that never pins, or stays the same
// picture), R24 (a dark page on a light canvas), R25 (a video that cannot play), R26 (pictures from
// other sites), R27 (a page the wheel cannot scroll), the stage checkpoint pictures and --stops.
// Each fixture in tests/fixtures/shots/scroll/ has exactly one thing to find, or none.
// Skipped when no Chrome, Edge, Chromium or Brave is installed.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBrowser } from '../scripts/lib/browser.mjs';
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

test('dk shots --stops: a point outside 0 to 100 is refused', async () => {
  const res = await runDk(['shots', join('tests', 'fixtures', 'shots', 'scroll', 'working-stage.html'), '--stops', '50,120']);
  assert.equal(res.code, 2);
  assert.match(res.stderr, /--stops needs points of the scroll from 0 to 100/);
});

test('dk shots: R23–R27 fire on their fixtures and stay quiet on a working stage; stage pictures and --stops are saved', { skip, timeout: QUEUE }, async () => {
  const out = mkdtempSync(join(tmpdir(), 'dk-scroll-test-'));
  const release = await browserLock();
  let res;
  try {
    res = await runDk(['shots', join('tests', 'fixtures', 'shots', 'scroll'), '--json', '--out', out, '--stops', '50']);
  } finally { release(); }
  const report = JSON.parse(res.stdout);
  const byPage = Object.fromEntries(report.pages.map((p) => [p.page, p]));
  const ids = (page) => byPage[page].findings.map((f) => f.id);
  const all = (page) => byPage[page].findings.map((f) => `${f.id} ${f.message}\n  ${f.details.join('\n  ')}`).join('\n');
  const one = (page, id) => byPage[page].findings.find((f) => f.id === id);
  const files = (page) => byPage[page].shots.map((s) => s.path.split(/[\\/]/).pop());

  // (a) a full-screen stage that never changes while it is scrolled through, at both widths
  assert.deepEqual(ids('stuck-stage.html'), ['R23'], all('stuck-stage.html'));
  const stuck = one('stuck-stage.html', 'R23');
  assert.equal(stuck.level, 'WARN');
  assert.match(stuck.message, /^the pinned section section\.stage "The orbit scene" shows the same picture all the way through its 3 screens of scrolling at 390px, 1440px$/);
  assert.equal(stuck.details[0], 'four pictures down its scroll are alike: desktop-stage1-1.png to -4.png, phone-stage1-1.png to -4.png');

  // (b) position: sticky under an ancestor with overflow-x: hidden: it never pins (and R14 leaves
  // the tall section alone, as it does for every pinned stage)
  assert.deepEqual(ids('broken-pin.html'), ['R23'], all('broken-pin.html'));
  const never = one('broken-pin.html', 'R23');
  assert.match(never.message, /^the pinned section section\.stage "The three steps" never pins at 390px, 1440px: it scrolls away instead of holding for its 2 screens$/);
  assert.match(never.details[0], /^halfway through, its top is at -\d+px instead of 0px/);

  // (c) a dark page whose ground is on a wrapper, html and body unset
  assert.deepEqual(ids('white-flash.html'), ['R24'], all('white-flash.html'));
  const flash = one('white-flash.html', 'R24');
  assert.match(flash.message, /browser paints #ffffff before it \(html and body have no background colour/);
  assert.equal(flash.details[0], 'the dark ground (#0d1117) is on div.app');

  // (d) a file that is not a video, set to autoplay without muted or playsinline (and the video,
  // placed straight in main, is not an empty section for R14)
  assert.deepEqual(ids('video.html'), ['R25'], all('video.html'));
  assert.match(one('video.html', 'R25').details[0], /^video \(not-a-video\.mp4\): cannot play: the file or its format is not supported; autoplay without muted: browsers block it; autoplay without playsinline/);

  // (e) a picture from another host, set by a script (and the picture itself is not an empty section)
  assert.deepEqual(ids('hotlink.html'), ['R26'], all('hotlink.html'));
  assert.match(one('hotlink.html', 'R26').details[0], /^(localhost|127\.0\.0\.1): 1 file, e\.g\. ok\.svg$/);

  // (f) overflow: hidden left on html and body: the wheel and Page Down cannot move the page
  assert.deepEqual(ids('held-scroll.html'), ['R27'], all('held-scroll.html'));
  const held = one('held-scroll.html', 'R27');
  assert.match(held.message, /^the page is \d+px taller than the window, but neither the mouse wheel nor Page Down scrolls it at 1440px$/);
  assert.deepEqual(held.details, ['html overflow-y: hidden; body overflow-y: hidden', 'classes on html or body that may hold it: is-loading']);

  // (g) a dark page (ground on html) whose pinned stage follows the scroll: nothing to find
  assert.deepEqual(ids('working-stage.html'), [], all('working-stage.html'));
  for (const name of ['desktop-stage1-1.png', 'desktop-stage1-4.png', 'phone-stage1-1.png', 'phone-stage1-4.png', 'desktop-at-50.png', 'phone-at-50.png']) {
    assert.ok(files('working-stage.html').includes(name), `${name} is saved`);
    assert.ok(existsSync(join(out, 'working-stage', name)), `${name} is on disk`);
  }
  // A page with no pinned stage gets no stage pictures; every page gets its --stops pictures.
  assert.ok(!files('white-flash.html').some((n) => /-stage\d/.test(n)));
  assert.ok(files('hotlink.html').includes('desktop-at-50.png'));

  assert.equal(report.fail, 0);
  assert.equal(report.warn, 6);
  assert.equal(res.code, 0);
  rmSync(out, { recursive: true, force: true });
});
