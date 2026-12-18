// Tests for the scrubbed-footage engine's math (assets/footage-scroll.js, loaded in a bare VM, so no
// browser is needed), for `dk footage plan`, and for `dk footage encode` and `dk footage frames`
// (skipped when ffmpeg is missing). The clips are tiny (320 x 180, 2 s) and ffmpeg runs one call at a time.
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

test('hold keeps both ends, stands still across the middle and eases into and out of the stop', () => {
  const h = 1e-6;
  for (const H of [0.2, 0.5, 0.8]) {
    const a = (1 - H) / 2;
    assert.equal(M.hold(0, H), 0);
    assert.equal(M.hold(1, H), 1);
    let prev = -Infinity;
    for (let i = 0; i <= 1000; i++) {
      const v = M.hold(i / 1000, H);
      assert.ok(v >= prev - 1e-12, `not monotone at ${i / 1000}, H=${H}`);
      prev = v;
    }
    for (const x of [a, a + (1 - 2 * a) * 0.3, 0.5, 1 - a]) assert.equal(M.hold(x, H), 0.5, `flat at ${x}, H=${H}`);
    close((M.hold(h, H) - M.hold(0, H)) / h, M.edgeSlope(0, H), 1e-4, 'start slope');
    close((M.hold(1, H) - M.hold(1 - h, H)) / h, M.edgeSlope(0, H), 1e-4, 'end slope');
    close((M.hold(a, H) - M.hold(a - h, H)) / h, 0, 1e-3, 'it comes to rest, not to a sudden stop');
  }
  assert.equal(M.hold(0.5, 5), 0.5, 'H is capped');
  close(M.hold(0.05, 5), M.hold(0.05, 0.8), 1e-12, 'at 0.8');
});

test('edgeSlope: a held part runs faster at its ends than a lingering one', () => {
  close(M.edgeSlope(0.3, 0), 1.6, 1e-12);
  close(M.edgeSlope(0.3, 0.5), 4, 1e-12, 'a hold ignores linger');
  close(M.edgeSlope(0, 2), 10, 1e-12, 'capped at H = 0.8');
});

test('plan turns data-hold (viewport heights) into a share of the part, and joins still match its speed', () => {
  // A hold speeds a part's ends up (2 / (1 - H)), so a join beside it is shorter; these joins are long
  // enough to stay above the 0.2-screen floor, where the speed can match exactly.
  const held = STORY.map((s, i) => (i === 2 ? { ...s, hold: 0.8, linger: undefined } : i === 3 ? { ...s, duration: 2 } : s));
  const pl = M.plan(held, VH, O);
  for (const j of [1, 3]) assert.ok(pl.segs[j].len > 0.2 * VH + 1, `join ${j} is above the floor`);
  close(pl.segs[2].H, 0.8 / 2, 1e-12, '0.8 of a 2-screen part');
  assert.equal(pl.segs[0].H, 0);
  assert.equal(M.plan([{ join: false, scroll: 1, duration: 4, hold: 3 }], VH, O).segs[0].H, 0.8, 'capped');
  assert.equal(M.plan([{ join: false, scroll: 1.5, duration: 4 }], VH, { ...O, hold: 0.75 }).segs[0].H, 0.5, 'the section default');
  const e = 1e-6;
  const rate = (i, side) => {
    const p = pl.segs[i];
    const d = side ? M.shape(p, 1) - M.shape(p, 1 - e) : M.shape(p, e) - M.shape(p, 0);
    return (p.dur * d) / (e * p.len);
  };
  for (const j of [1, 3]) {
    close(rate(j, 0) / rate(j - 1, 1), 1, 1e-3, `into join ${j}`);
    close(rate(j + 1, 0) / rate(j, 1), 1, 1e-3, `out of join ${j}`);
  }
  // the held part's footage stands still while its middle scrolls by
  const p = pl.segs[2];
  assert.equal(M.shape(p, 0.45), M.shape(p, 0.55));
});

test('parseFocus reads object-position style points and refuses anything else', () => {
  assert.deepEqual([...M.parseFocus('50% 30%')], [0.5, 0.3]);
  assert.deepEqual([...M.parseFocus(' 0 100 ')], [0, 1]);
  assert.deepEqual([...M.parseFocus('150% -5%')], [1, 0]);
  for (const bad of ['center', '', undefined, '50%', 'left top']) assert.equal(M.parseFocus(bad), null, String(bad));
});

test('frameUrl numbers frames from 1, as ffmpeg writes them', () => {
  assert.equal(M.frameUrl('media/01/%04d.webp', 0), 'media/01/0001.webp');
  assert.equal(M.frameUrl('f%03d.webp', 480), 'f481.webp');
  assert.equal(M.frameUrl('frames/%d.webp', 9), 'frames/10.webp');
  assert.equal(M.frameUrl('a/%04d.webp', 12344), 'a/12345.webp', 'wider than the padding');
});

test('loadOrder asks for the wanted frames first, then every 32nd, 16th … and every frame once', () => {
  const order = M.loadOrder(100, [40, 0, 99, 40, 250, -1]);
  assert.deepEqual([...order].slice(0, 6), [40, 0, 99, 32, 64, 96]);
  assert.deepEqual([...order].sort((x, y) => x - y), Array.from({ length: 100 }, (_, i) => i), 'each frame once');
  // after the coarse pass, the gaps halve: every 16th comes before any odd frame
  assert.ok(order.indexOf(16) < order.indexOf(8) && order.indexOf(8) < order.indexOf(1));
  assert.deepEqual([...M.loadOrder(2, [])], [0, 1]);
});

test('nearest finds the closest loaded frame, the earlier one on a tie', () => {
  const imgs = new Array(10);
  assert.equal(M.nearest(imgs, 4), -1);
  imgs[2] = imgs[6] = 1;
  assert.equal(M.nearest(imgs, 2), 2);
  assert.equal(M.nearest(imgs, 3), 2);
  assert.equal(M.nearest(imgs, 4), 2, 'tie');
  assert.equal(M.nearest(imgs, 5), 6);
  assert.equal(M.nearest(imgs, 9), 6);
  assert.equal(M.nearest(imgs, 0), 2);
});

test('cover fills the canvas like object-fit: cover and places it like object-position', () => {
  const mid = M.cover(1600, 900, 800, 800, 0.5, 0.5);
  close(mid.h, 800, 1e-9);
  close(mid.w, 1600 * 800 / 900, 1e-9);
  close(mid.x, (800 - mid.w) / 2, 1e-9);
  close(mid.y, 0, 1e-9);
  close(M.cover(1600, 900, 800, 800, 0, 0.5).x, 0, 1e-9, 'left edge kept');
  close(M.cover(1600, 900, 800, 800, 1, 0.5).x, 800 - mid.w, 1e-9, 'right edge kept');
  const tall = M.cover(720, 1280, 1440, 900, 0.5, 0.3);
  close(tall.w, 1440, 1e-9);
  close(tall.y, (900 - tall.h) * 0.3, 1e-9);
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

test('the posters keep the video\'s colours (as a browser decodes each)', { skip: !hasFfmpeg && 'ffmpeg not found' }, async () => {
  const { encode, ffmpeg } = await import('../scripts/lib/footage.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'dk-footage-test-'));
  try {
    // An even BT.709 teal (the colour source starts as BT.601 video: go through RGB first).
    const flat = join(dir, 'flat.mp4');
    await ffmpeg(['-f', 'lavfi', '-i', 'color=c=0x2a9d8f:s=64x64:r=24:d=1,format=rgb24,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '4', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', flat]);
    const r = await encode(flat, { out: join(dir, 'media'), name: 'flat' });
    const k = r.clips[0];
    const n = frameCount(k.file);
    const off = (poster, frame) => {
      const want = meanRgb(framePng(k.file, frame, join(dir, `f${frame}.png`))), got = meanRgb(poster);
      return want.reduce((sum, v, i) => sum + Math.abs(v - got[i]), 0);
    };
    // Measured: WebP made from RGB is 3 to 5 levels off in all (the three channels added up); a
    // YUV-to-YUV matrix change in the scale filter was 6 to 7 off, red and blue both low.
    const first = off(k.poster, 0);
    assert.ok(first <= 5, `the poster is ${first.toFixed(1)} levels off the first frame`);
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

/* ---------- dk footage frames (needs ffmpeg) ---------- */

// The average colour of a picture, as a browser would show it (WebP decodes with the BT.601 matrix).
function meanRgb(file) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', file, '-vf', 'scale=in_color_matrix=bt601:in_range=tv,format=rgb24',
    '-f', 'rawvideo', '-'], { maxBuffer: 1 << 26 });
  assert.equal(r.status, 0, String(r.stderr));
  const px = r.stdout, sum = [0, 0, 0];
  for (let i = 0; i < px.length; i++) sum[i % 3] += px[i];
  return sum.map((v) => v / (px.length / 3));
}

test('frames writes numbered WebP frames, a phone set, never enlarges and keeps the video\'s colours', { skip: !hasFfmpeg && 'ffmpeg not found' }, async () => {
  const { frames, ffmpeg } = await import('../scripts/lib/footage.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'dk-footage-test-'));
  try {
    const src = join(dir, 'src.mp4');
    await ffmpeg(['-f', 'lavfi', '-i', 'testsrc2=s=320x180:r=30:d=2', '-c:v', 'libx264', '-preset', 'ultrafast',
      '-crf', '10', '-pix_fmt', 'yuv420p', src]);
    const media = join(dir, 'media');
    const r = await frames(src, { out: media, name: 'f', phone: true, fps: 30 });
    const [d, p] = r.sets;
    assert.equal(d.count, 60);
    assert.equal(p.count, 60);
    for (const s of r.sets) {
      assert.equal(s.width, 320, `${s.kind} was enlarged`);
      assert.equal(s.height, 180, `${s.kind} was enlarged`);
    }
    assert.ok(existsSync(join(media, 'f', '0001.webp')) && existsSync(join(media, 'f', '0060.webp')));
    assert.ok(!existsSync(join(media, 'f', '0061.webp')));
    assert.ok(existsSync(join(media, 'f-phone', '0060.webp')));
    assert.equal(d.poster, join(media, 'f', '0001.webp'));
    assert.ok(r.warnings.some((w) => /landscape/.test(w)), 'warns that the phone frames are landscape');
    assert.ok(ssim(d.poster, framePng(src, 0, join(dir, 'first.png'))) > 0.9, 'the first frame is frame 0');
    // the default is 24 frames a second, never more than the source has
    assert.equal((await frames(src, { out: media, name: 'g' })).sets[0].count, 48);
    assert.equal((await frames(src, { out: media, name: 'h', fps: 60 })).sets[0].fps, 30);

    // An even BT.709 colour comes out the same colour in the WebP frames (as a browser decodes them).
    // (The colour source starts as BT.601 video and a YUV-to-YUV scale does not re-map it: go through RGB.)
    const flat = join(dir, 'flat.mp4');
    await ffmpeg(['-f', 'lavfi', '-i', 'color=c=0x3366cc:s=64x64:r=24:d=0.5,format=rgb24,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '4', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', flat]);
    const video = meanRgb(framePng(flat, 0, join(dir, 'flat.png')));   // the clip as a browser shows it (BT.709)
    const rgb = meanRgb((await frames(flat, { out: media, name: 'flat' })).sets[0].poster);
    // within 3 levels (WebP rounds a little); left in BT.709, red would be 5 too high
    video.forEach((want, i) => close(rgb[i], want, 3, `channel ${'RGB'[i]}`));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('frames: --from/--to cut frame-exactly, and a shorter rerun removes the frames left past its end', { skip: !hasFfmpeg && 'ffmpeg not found' }, async () => {
  const { frames, ffmpeg } = await import('../scripts/lib/footage.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'dk-footage-test-'));
  try {
    const src = join(dir, 'src.mp4');
    await ffmpeg(['-f', 'lavfi', '-i', 'testsrc2=s=320x180:r=30:d=2', '-c:v', 'libx264', '-preset', 'ultrafast',
      '-crf', '10', '-pix_fmt', 'yuv420p', src]);
    const media = join(dir, 'media');
    const r = await frames(src, { out: media, name: 'cut', from: 0.5, to: 1, fps: 30 });
    const s = r.sets[0];
    assert.equal(s.count, 16, 'frames 15 to 30, both kept');
    const best = (frame, around) => around.map((k) => [k, ssim(frame, framePng(src, k, join(dir, `s${k}.png`)))])
      .sort((a, b) => b[1] - a[1])[0][0];
    assert.equal(best(s.poster, [14, 15, 16]), 15, 'starts on frame 15');
    assert.equal(best(s.last, [29, 30, 31]), 30, 'ends on frame 30');
    const again = (await frames(src, { out: media, name: 'cut', from: 0.5, to: 0.8, fps: 30 })).sets[0];
    assert.equal(again.count, 10);
    assert.equal(again.stale, 6);
    assert.ok(!existsSync(join(media, 'cut', '0011.webp')));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('frames command: checks its options and prints the attributes', { skip: !hasFfmpeg && 'ffmpeg not found' }, async () => {
  const { run, ffmpeg } = await import('../scripts/lib/footage.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'dk-footage-test-'));
  const log = console.log, err = console.error, said = [];
  console.log = console.error = (...a) => said.push(a.join(' '));
  try {
    const src = join(dir, 'src.mp4');
    await ffmpeg(['-f', 'lavfi', '-i', 'testsrc2=s=320x180:r=30:d=1', '-c:v', 'libx264', '-preset', 'ultrafast',
      '-crf', '10', '-pix_fmt', 'yuv420p', src]);
    assert.equal(await run(['frames']), 2);
    for (const bad of [['--quality', '0'], ['--quality', '101'], ['--width', '100'], ['--fps', '0'], ['--fps', 'many']]) {
      assert.equal(await run(['frames', src, ...bad]), 2, bad.join(' '));
    }
    assert.equal(await run(['frames', join(dir, 'nope.mp4')]), 1);
    said.length = 0;
    assert.equal(await run(['frames', src, '--out', join(dir, 'media'), '--phone']), 0);
    const text = said.join('\n').replace(/\x1b\[[0-9;]*m/g, '');
    assert.match(text, /data-frames="media\/src\/%04d\.webp" data-frames-phone="media\/src-phone\/%04d\.webp" data-count="24" data-fps="24" data-poster="media\/src\/0001\.webp" data-poster-phone="media\/src-phone\/0001\.webp"/);
  } finally {
    console.log = log; console.error = err;
    rmSync(dir, { recursive: true, force: true });
  }
});

/* ---------- dk footage plan ---------- */

// The rows of the Markdown table that follows `heading` (up to the next blank line).
function tableRows(md, heading) {
  const lines = md.split('\n');
  let i = lines.findIndex((l) => l.startsWith(heading));
  assert.ok(i >= 0, `no "${heading}" section`);
  while (i < lines.length && !lines[i].startsWith('| ')) i++;
  const rows = [];
  for (i += 2; i < lines.length && lines[i].startsWith('| '); i++) rows.push(lines[i].split('|').slice(1, -1).map((c) => c.trim()));
  return rows;
}

test('plan: parts and join clips, with every section in order', async () => {
  const { planMarkdown } = await import('../scripts/lib/footage.mjs');
  const md = planMarkdown({ parts: 4 });
  const heads = md.split('\n').filter((l) => l.startsWith('## ')).map((l) => l.replace(/^## \d+\. /, ''));
  assert.deepEqual(heads, ['Honesty', 'Style preamble', 'Parts (wide, 16:9)', 'Joins (wide)', 'Probes (before the build, at the cheapest settings)', 'Cost gate', 'After generating']);
  const parts = tableRows(md, '## 3.');
  assert.deepEqual(parts.map((r) => r[0]), ['01', '02', '03', '04']);
  assert.ok(parts.every((r, i) => r[5] === `stills/0${i + 1}.png (approved)`), 'each part starts from its own approved still');
  const joins = tableRows(md, '## 4.');
  assert.deepEqual(joins.map((r) => r[0]), ['01-02', '02-03', '03-04']);
  assert.deepEqual(joins[0].slice(1, 3), ['media/01-last.webp', 'media/02.webp'], 'a join runs from the exact last frame to the next first frame');
  assert.match(md, /\[Art direction: brand-true or photoreal/, 'a slot for the style when none is given');
  assert.match(md, /about 30 dB PSNR/);
  assert.match(md, /False pass|false pass/);
  assert.match(md, /above 70%/);
  const cost = tableRows(md, '## 6.');
  assert.deepEqual(cost.map((r) => [r[0], r[1]]).slice(0, 3), [['Stills, wide', '4'], ['Part clips, wide', '4'], ['Join clips, wide', '3']]);
  assert.ok(cost.some((r) => /Retakes, about 15%/.test(r[0])) && cost.some((r) => /Total/.test(r[0])));
  assert.ok(cost.every((r) => r.slice(2).every((c) => c === '______' || c === '')), 'costs are blanks to measure, never guesses');
  assert.equal((md.match(/footage encode raw\//g) || []).length, 7, 'an encode line per part and join');
  assert.ok(!/portrait/i.test(md.split('## 6.')[1] ?? ''), 'no phone rows without --phone');
});

test('plan: --phone adds the native portrait chain and doubles the clips', async () => {
  const { planMarkdown } = await import('../scripts/lib/footage.mjs');
  const md = planMarkdown({ parts: 3, phone: true, style: 'Photoreal film still, warm stone and olive.' });
  assert.match(md, /```text\nPhotoreal film still, warm stone and olive\. No text, no letters/, 'the style goes into the preamble as given');
  const phone = md.slice(md.indexOf('Phone chain'));
  const partRows = phone.split('\n').filter((l) => /^\| 0\d \|/.test(l));
  const joinRows = phone.split('\n').filter((l) => /^\| 0\d-0\d \|/.test(l));
  assert.equal(partRows.length, 3);
  assert.equal(joinRows.length, 2);
  assert.ok(partRows.every((r) => r.includes('-phone.png (approved)')), 'portrait parts start from portrait stills');
  assert.ok(joinRows[0].includes('media/01-phone-last.webp') && joinRows[0].includes('media/02-phone.webp'), 'portrait joins chain on portrait frames');
  assert.match(md, /To generate: 6 stills, 10 clips/);
  assert.match(md, /\| Part clips, portrait \| 3 \|/);
  assert.match(md, /\| Join clips, portrait \| 2 \|/);
  assert.ok(md.includes('--phone --phone-src raw/01-02-phone.mp4'));
});

test('plan: --legs chains each part from the last frame of the one before, with no joins', async () => {
  const { planMarkdown } = await import('../scripts/lib/footage.mjs');
  const md = planMarkdown({ parts: 3, legs: true, phone: true });
  const parts = tableRows(md, '## 3.');
  assert.deepEqual(parts.map((r) => r[5]), ['stills/01.png (approved)', 'media/01-last.webp', 'media/02-last.webp']);
  assert.ok(!/^\| 0\d-0\d \|/m.test(md), 'no join rows');
  assert.match(md, /data-fade="0\.05"/);
  assert.match(md, /To generate: 2 stills, 6 clips/);
  assert.ok(md.includes('media/01-phone-last.webp'), 'the phone legs chain on their own frames');
  assert.ok(!/End frame:/.test(md), 'no end-frame probe without joins');
});

test('plan command: writes the file, keeps an existing one, checks its options', async () => {
  const { run } = await import('../scripts/lib/footage.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'dk-footage-plan-'));
  const log = console.log, err = console.error;
  console.log = console.error = () => {};
  try {
    const out = join(dir, '.designkaro', 'footage-plan.md');
    assert.equal(await run(['plan', '--parts', '2', '--out', out]), 0);
    const first = readFileSync(out, 'utf8');
    assert.match(first, /Parts: 2 · joins: 1/);
    assert.equal(await run(['plan', '--parts', '5', '--out', out]), 1, 'an existing plan is not replaced');
    assert.equal(readFileSync(out, 'utf8'), first);
    assert.equal(await run(['plan', '--parts', '5', '--out', out, '--force']), 0);
    assert.match(readFileSync(out, 'utf8'), /Parts: 5 · joins: 4/);
    assert.equal(await run(['plan', '--parts', '0', '--out', join(dir, 'x.md')]), 2);
    assert.equal(await run(['plan', '--parts', 'many', '--out', join(dir, 'x.md')]), 2);
    assert.equal(await run(['plan', '--style']), 2);
    assert.equal(await run(['plan', '--help']), 0);
    assert.ok(!existsSync(join(dir, 'x.md')));
  } finally {
    console.log = log; console.error = err;
    rmSync(dir, { recursive: true, force: true });
  }
});
