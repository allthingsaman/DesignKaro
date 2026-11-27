// Tests for the scrubbed-footage engine's math (assets/footage-scroll.js, loaded in a bare VM, so no
// browser is needed) and for `dk footage encode` (skipped when ffmpeg is missing). The clips are tiny
// (320 x 180, 2 s) and ffmpeg runs one call at a time.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';

const code = readFileSync(new URL('../assets/footage-scroll.js', import.meta.url), 'utf8');
const ctx = vm.createContext({});
vm.runInContext(code, ctx);
const M = ctx.FootageScroll._math;
const O = { ...M.DEFAULTS };
const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} is not within ${tol} of ${b}`);

// Three parts with two joins between them, like a real story cut from one take.
const STORY = [
  { join: false, scroll: 1.5, duration: 4, linger: 0.3 },
  { join: true, duration: 1.5 },
  { join: false, scroll: 2, duration: 6, linger: 0.5 },
  { join: true, duration: 1 },
  { join: false, scroll: 1.2, duration: 3, linger: 0 },
];
const VH = 800;

test('the engine loads without a browser and auto-mounts nothing there', () => {
  assert.equal(typeof ctx.FootageScroll.mount, 'function');
  assert.equal(ctx.FootageScroll.instances.length, 0);
});

test('linger keeps both ends, is monotone, slows the middle and speeds the edges', () => {
  const h = 1e-6;
  for (const L of [0, 0.3, 0.6, 1]) {
    assert.equal(M.linger(0, L), 0);
    assert.equal(M.linger(1, L), 1);
    close(M.linger(0.5, L), 0.5, 1e-12);
    let prev = -Infinity;
    for (let i = 0; i <= 1000; i++) {
      const v = M.linger(i / 1000, L);
      assert.ok(v >= prev - 1e-12, `not monotone at ${i / 1000}, L=${L}`);
      prev = v;
    }
    close((M.linger(0.5 + h, L) - M.linger(0.5 - h, L)) / (2 * h), 1 - L, 1e-6, 'middle slope');
    close((M.linger(1, L) - M.linger(1 - h, L)) / h, M.edgeSlope(L), 1e-4, 'end slope');
    close((M.linger(h, L) - M.linger(0, L)) / h, M.edgeSlope(L), 1e-4, 'start slope');
  }
  assert.equal(M.linger(-1, 0.5), 0);
  assert.equal(M.linger(2, 0.5), 1);
});

test('ramp goes from 0 to 1 with the speed changing evenly from ra to rb', () => {
  const h = 1e-6, ra = 3, rb = 7, mean = (ra + rb) / 2;
  assert.equal(M.ramp(0, ra, rb), 0);
  close(M.ramp(1, ra, rb), 1, 1e-12);
  close((M.ramp(h, ra, rb) - M.ramp(0, ra, rb)) / h, ra / mean, 1e-4);
  close((M.ramp(1, ra, rb) - M.ramp(1 - h, ra, rb)) / h, rb / mean, 1e-4);
  assert.equal(M.ramp(0.4, 0, 0), 0.4);
});

test('plan lays the parts end to end and gives each handover its band', () => {
  const pl = M.plan(STORY, VH, O);
  let pos = 0;
  pl.segs.forEach((p) => { close(p.a, pos, 1e-9); close(p.b, p.a + p.len, 1e-9); pos = p.b; });
  close(pl.total, pos, 1e-9);
  close(pl.segs[0].len, 1.5 * VH, 1e-9);
  close(pl.segs[2].len, 2 * VH, 1e-9);
  assert.equal(pl.segs[0].band, 0);
  close(pl.segs[1].band, O.seam * VH, 1e-9, 'join seam');
  close(pl.segs[2].band, O.seam * VH, 1e-9, 'seam after a join');
  // two parts with no join between them dissolve over the longer `fade` band
  const cut = M.plan([STORY[0], STORY[2]], VH, O);
  close(cut.segs[1].band, O.fade * VH, 1e-9, 'cut dissolve');
  // a join with its own data-scroll keeps it
  const set = M.plan([STORY[0], { join: true, duration: 1.5, scroll: 0.8 }, STORY[2]], VH, O);
  close(set.segs[1].len, 0.8 * VH, 1e-9);
});

test('seconds of video per pixel of scroll stay continuous across every join', () => {
  const pl = M.plan(STORY, VH, O);
  const e = 1e-6;
  // video seconds per scroll pixel at the end (side 1) or the start (side 0) of a segment
  const rate = (i, side) => {
    const p = pl.segs[i];
    const d = side ? M.shape(p, 1) - M.shape(p, 1 - e) : M.shape(p, e) - M.shape(p, 0);
    return (p.dur * d) / (e * p.len);
  };
  for (const j of [1, 3]) {
    close(rate(j, 0) / rate(j - 1, 1), 1, 1e-3, `into join ${j}`);
    close(rate(j + 1, 0) / rate(j, 1), 1, 1e-3, `out of join ${j}`);
  }
  // the naive length (the fixed joinScroll default) would jump: the test can see the old bug
  const naive = rate(0, 1) / ((STORY[1].duration) / (O.joinScroll * VH));
  assert.ok(Math.abs(naive - 1) > 0.2, 'a fixed join length should not match by chance');
});

test('frameAt picks the segment from the playhead and fades the incoming clip in over a band', () => {
  const pl = M.plan(STORY, VH, O);
  const s1 = pl.segs[1], s2 = pl.segs[2];
  let f = M.frameAt(pl, 0);
  assert.equal(f.segment, 0); assert.equal(f.x, 0); assert.equal(f.fade, 1);
  f = M.frameAt(pl, s1.a);
  assert.equal(f.segment, 1); assert.equal(f.fade, 0, 'at the handover the outgoing clip still covers');
  f = M.frameAt(pl, s1.a + s1.band / 2);
  close(f.fade, 0.5, 1e-9, 'half way through the band both clips show');
  f = M.frameAt(pl, s1.a + s1.band);
  assert.equal(f.fade, 1);
  f = M.frameAt(pl, s2.a + s2.len / 2);
  assert.equal(f.segment, 2); close(f.x, 0.5, 1e-9);
  f = M.frameAt(pl, pl.total);
  assert.equal(f.segment, 4); assert.equal(f.x, 1);
});

test('a fast flick never shows the wrong moment: what is on screen moves on smoothly', () => {
  const pl = M.plan(STORY, VH, O);
  const start = pl.segs.map((_, i) => pl.segs.slice(0, i).reduce((t, p) => t + p.dur, 0));
  // "Story time": where in the whole continuous take the picture on top is. Joins start on the last
  // frame of the part before, so story time is continuous across every handover.
  const story = (seg, x) => start[seg] + pl.segs[seg].dur * M.shape(pl.segs[seg], x);
  const maxRate = Math.max(...pl.segs.map((p) => (p.dur * M.edgeSlope(p.L)) / p.len)) * 1.01;
  for (const hz of [60, 120]) {
    const dt = 1 / hz;
    let P = 0, T = 0, last = 0, lastOld = 0, oldJump = 0;
    for (let k = 0; k < hz * 3; k++) {
      T = Math.min(pl.total, T + 9000 * dt); // a hard flick: 9000 px/s
      const P2 = M.ease(P, T, dt, O.ease);
      const f = M.frameAt(pl, P2);
      const now = story(f.segment, f.x);
      assert.ok(now >= last - 1e-9, `${hz} Hz: went backwards`);
      assert.ok(now - last <= maxRate * (P2 - P) + 1e-9, `${hz} Hz: jumped ${now - last} s in one frame`);
      // the old way: segment from the raw scroll, time from the lagging playhead
      const oldSeg = M.frameAt(pl, T).segment, p = pl.segs[oldSeg];
      const old = story(oldSeg, Math.min(1, Math.max(0, (P2 - p.a) / p.len)));
      oldJump = Math.max(oldJump, Math.abs(old - lastOld) - maxRate * (P2 - P));
      last = now; lastOld = old; P = P2;
    }
    assert.ok(oldJump > 0.3, `the old way should pop (it did by ${oldJump.toFixed(2)} s)`);
  }
});

test('easing depends on time, not on the frame rate', () => {
  const a = M.ease(M.ease(0, 1000, 1 / 120, O.ease), 1000, 1 / 120, O.ease);
  const b = M.ease(0, 1000, 1 / 60, O.ease);
  close(a, b, 1e-9);
  close(M.ease(0, 1000, 10, O.ease), 1000, 1e-6, 'it settles');
});

test('a part\'s text is clear in the middle and gone at the screen edge', () => {
  assert.equal(M.textOpacity(0.5, 1.5), 1);
  assert.equal(M.textOpacity(0, 1.5), 0);
  assert.equal(M.textOpacity(1, 1.5), 0);
  close(M.textOpacity(0.3, 1.5), M.textOpacity(0.7, 1.5), 1e-12, 'symmetric');
  // the fade follows the text's place on screen, whatever the part's length
  close(M.textOpacity(0.5 - 0.25 / 3, 3), M.textOpacity(0.25, 1), 1e-12);
});

/* ---------- dk footage encode (needs ffmpeg) ---------- */

const hasFfmpeg = spawnSync('ffmpeg', ['-version']).status === 0 && spawnSync('ffprobe', ['-version']).status === 0;

function keyframes(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'frame=key_frame', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  return r.stdout.trim().split('\n').map((l, i) => (l.trim().startsWith('1') ? i : -1)).filter((i) => i >= 0);
}
function frameCount(file) {
  return Number(spawnSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries',
    'stream=nb_read_frames', '-of', 'csv=p=0', file], { encoding: 'utf8' }).stdout.trim());
}
function framePng(file, n, out) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', file, '-vf',
    `select=eq(n\\,${n}),scale=in_color_matrix=bt709:in_range=tv,format=rgb24`, '-frames:v', '1', out]);
  assert.equal(r.status, 0, String(r.stderr));
  return out;
}
function ssim(a, b) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-i', a, '-i', b, '-lavfi', '[0:v]format=gbrp[x];[1:v]format=gbrp[y];[x][y]ssim', '-f', 'null', '-'], { encoding: 'utf8' });
  return Number(/All:([\d.]+)/.exec(r.stderr)?.[1]);
}

test('fitSize never enlarges and keeps sizes even', async () => {
  const { fitSize } = await import('../scripts/lib/footage.mjs');
  assert.deepEqual(fitSize(3840, 2160, 1920, 1080), { width: 1920, height: 1080 });
  assert.deepEqual(fitSize(320, 180, 1920, 1080), { width: 320, height: 180 });
  assert.deepEqual(fitSize(2160, 3840, 720, 1280), { width: 720, height: 1280 });
  assert.deepEqual(fitSize(1281, 721, 1920, 1080), { width: 1280, height: 720 });
});

test('encode writes scrub-ready clips, posters and the exact last frame', { skip: !hasFfmpeg && 'ffmpeg not found' }, async () => {
  const { encode, ffmpeg } = await import('../scripts/lib/footage.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'dk-footage-test-'));
  try {
    const src = join(dir, 'src.mp4');
    await ffmpeg(['-f', 'lavfi', '-i', 'testsrc2=s=320x180:r=30:d=2', '-c:v', 'libx264', '-preset', 'ultrafast',
      '-crf', '10', '-pix_fmt', 'yuv420p', src]);
    const media = join(dir, 'media');
    const r = await encode(src, { out: media, name: 'clip', phone: true });
    for (const f of ['clip.mp4', 'clip-phone.mp4', 'clip.webp', 'clip-last.webp', 'clip-phone.webp', 'clip-phone-last.webp']) {
      assert.ok(existsSync(join(media, f)), `${f} is missing`);
    }
    for (const k of r.clips) {
      assert.equal(k.width, 320, `${k.kind} was enlarged`);
      assert.equal(k.height, 180, `${k.kind} was enlarged`);
    }
    assert.ok(r.warnings.some((w) => /landscape/.test(w)), 'warns that the phone clip is landscape');
    const n = frameCount(join(media, 'clip.mp4'));
    assert.equal(n, 60);
    assert.deepEqual(keyframes(join(media, 'clip.mp4')), Array.from({ length: 8 }, (_, i) => i * 8), 'a keyframe every 8 frames');
    assert.deepEqual(keyframes(join(media, 'clip-phone.mp4')), Array.from({ length: 15 }, (_, i) => i * 4), 'a keyframe every 4 frames');
    const last = framePng(join(media, 'clip.mp4'), n - 1, join(dir, 'last.png'));
    const before = framePng(join(media, 'clip.mp4'), n - 2, join(dir, 'before.png'));
    const exact = ssim(join(media, 'clip-last.webp'), last);
    assert.ok(exact > 0.99, `-last.webp should be the true last frame (ssim ${exact})`);
    assert.ok(ssim(join(media, 'clip-last.webp'), before) < exact, 'and not the frame before it');
    const first = framePng(join(media, 'clip.mp4'), 0, join(dir, 'first.png'));
    assert.ok(ssim(join(media, 'clip.webp'), first) > 0.9, 'the poster is the first frame');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('--from/--to cut frame-exactly and keep the --to frame', { skip: !hasFfmpeg && 'ffmpeg not found' }, async () => {
  const { encode, ffmpeg } = await import('../scripts/lib/footage.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'dk-footage-test-'));
  try {
    const src = join(dir, 'src.mp4');
    await ffmpeg(['-f', 'lavfi', '-i', 'testsrc2=s=320x180:r=30:d=2', '-c:v', 'libx264', '-preset', 'ultrafast',
      '-crf', '10', '-pix_fmt', 'yuv420p', src]);
    const r = await encode(src, { out: join(dir, 'media'), name: 'cut', from: 0.5, to: 1 });
    const file = r.clips[0].file;
    assert.equal(frameCount(file), 16, 'frames 15 to 30, both kept');
    // The cut's first and last frames match source frames 15 and 30 better than their neighbours
    // (the encode sharpens a little, so the match is compared, not absolute).
    const best = (frame, around) => around.map((k) => [k, ssim(frame, framePng(src, k, join(dir, `s${k}.png`)))])
      .sort((a, b) => b[1] - a[1])[0][0];
    assert.equal(best(framePng(file, 0, join(dir, 'head.png')), [14, 15, 16]), 15, 'starts on frame 15');
    assert.equal(best(framePng(file, 15, join(dir, 'tail.png')), [29, 30, 31]), 30, 'ends on frame 30');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
