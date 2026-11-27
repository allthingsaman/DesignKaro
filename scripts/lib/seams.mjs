// dk footage seams <file|url> [--out dir] [--json]
// For every join in a scroll-scrubbed footage section (assets/footage-scroll.js), takes a screenshot
// just before the join (scrollY - 2) and just after it (2px past the end of the engine's blend,
// fadeEnd, or scrollY + 2 without one) and scores how alike the two are (ffmpeg's SSIM). A sudden
// change at a join is the "jump" people notice; a smooth hand-over scores close to 1. Two more
// pictures, the same scroll distance before and after the join, measure how much the footage moves
// by itself, so a pan or zoom across the join is not mistaken for a jump.

import { existsSync, statSync } from 'node:fs';
import { join, resolve, delimiter } from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseArgs, c } from './util.mjs';
import { launch } from './browser.mjs';
import { serve } from './serve.mjs';
import { targetsFrom, shown } from './shots.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const LIMITS = { ok: 0.8, eye: 0.6 };

// ffmpeg's path: FFMPEG_PATH first, then the folders on PATH. Null when it is not installed.
export function findFfmpeg() {
  const env = process.env.FFMPEG_PATH;
  if (env) return existsSync(env) ? env : null;
  const exts = process.platform === 'win32' ? ['.exe'] : ['']; // .cmd/.bat cannot be started without a shell
  for (const dir of (process.env.PATH || '').split(delimiter)) {
    if (!dir) continue;
    for (const ext of exts) {
      const p = join(dir.replace(/^"|"$/g, ''), `ffmpeg${ext}`);
      try { if (statSync(p).isFile()) return p; } catch { /* not here */ }
    }
  }
  return null;
}

// Similarity of two pictures, 0–1: both scaled to 128 px wide and lightly blurred, so that
// compression noise and one-pixel shifts do not count, then ffmpeg's ssim filter ("All:" value).
export function similarity(ffmpeg, a, b) {
  const r = spawnSync(ffmpeg, [
    '-hide_banner', '-nostats', '-i', a, '-i', b,
    '-lavfi', '[0:v]scale=128:-2,gblur=sigma=1[a];[1:v]scale=128:-2,gblur=sigma=1[b];[a][b]ssim',
    '-f', 'null', '-',
  ], { encoding: 'utf8', windowsHide: true, timeout: 60000 });
  const m = /All:\s*([\d.]+)/.exec(r.stderr || '');
  return m ? parseFloat(m[1]) : null;
}

export function verdict(score) {
  if (score == null) return 'check by eye';
  if (score >= LIMITS.ok) return 'ok';
  if (score >= LIMITS.eye) return 'check by eye';
  return 'jump';
}

// Waits for the clip on screen to load (the engine loads clips only near the view; up to 5 s), then
// until the video time stops moving (the playhead eases towards the scroll position), no video is
// seeking and, when the engine reports it, state().settled is true; or 1.5 s.
async function settle(page, i, segment) {
  if (segment != null) {
    const by = Date.now() + 5000;
    while (Date.now() < by) {
      const ready = await page.evaluate((k, s) => {
        const r = (window.FootageScroll.instances[k].state() || {}).ready;
        return !Array.isArray(r) || !!r[s];
      }, i, segment);
      if (ready) break;
      await sleep(150);
    }
  }
  const deadline = Date.now() + 1500;
  let prev = null;
  await sleep(100);
  while (Date.now() < deadline) {
    const now = await page.evaluate((k) => {
      const st = window.FootageScroll.instances[k].state() || {};
      const seeking = [...document.querySelectorAll('video')].some((v) => v.seeking);
      return { time: Number(st.time) || 0, segment: st.segment, seeking, settled: st.settled !== false };
    }, i);
    if (prev && now.settled && !now.seeking && now.segment === prev.segment && Math.abs(now.time - prev.time) < 0.001) return true;
    prev = now;
    await sleep(100);
  }
  return false;
}

export async function seams(argv) {
  const args = parseArgs(argv[0] === 'seams' ? argv.slice(1) : argv, ['json']);
  let input = args._[0];
  if (!input) {
    console.error('usage: dk footage seams <file|url> [--out <dir>] [--json]');
    return 2;
  }
  if (!/^https?:\/\//i.test(input) && existsSync(input) && statSync(input).isDirectory()) input = join(input, 'index.html');
  let plan;
  try { plan = targetsFrom(input); } catch (e) { console.error(c.red('dk footage seams: ') + e.message); return 2; }
  const target = plan.pages[0];
  const outDir = args.out && args.out !== true ? resolve(args.out) : join(plan.project, '.designkaro', 'seams', target.name);
  const ffmpeg = findFfmpeg();

  let browser = null;
  let server = null;
  const rows = [];
  const notes = [];
  try {
    try { browser = await launch(); } catch (e) { console.error(c.red('dk footage seams: ') + e.message); return 1; }
    if (plan.serveRoot) {
      server = await serve(plan.serveRoot);
      target.url = new URL(target.file.split(/[\\/]/).map(encodeURIComponent).join('/'), server.url).href;
    }
    const page = await browser.newPage({ width: 1440, height: 900 });
    await page.goto(target.url);

    // Wait for the engine to mount its sections.
    const deadline = Date.now() + 10000;
    let count = 0;
    while (Date.now() < deadline) {
      count = await page.evaluate('(window.FootageScroll && Array.isArray(window.FootageScroll.instances)) ? window.FootageScroll.instances.length : 0');
      if (count) break;
      await sleep(200);
    }
    if (!count) {
      console.error(c.red('dk footage seams: ') + `no footage sections on ${target.label}: window.FootageScroll.instances is empty after 10 s. `
        + 'Check that footage-scroll.js is loaded and that the page has a [data-footage] section.');
      if (page.consoleErrors.length) console.error(c.dim(`  console: ${page.consoleErrors[0].text}`));
      return 1;
    }

    const list = await page.evaluate(() => window.FootageScroll.instances.map((inst) => inst.seams() || []));
    for (let i = 0; i < list.length; i++) {
      for (let k = 0; k < list[i].length; k++) {
        const seam = list[i][k];
        const name = `seam-${i + 1}-${k + 1}`;
        // Before: 2px above the hand-over (the outgoing clip's last frame). After: 2px past the end of
        // the blend when the engine reports one (fadeEnd), else 2px below; the incoming clip in full.
        const beforeY = seam.scrollY - 2;
        const afterY = seam.fadeEnd > seam.scrollY ? seam.fadeEnd + 2 : seam.scrollY + 2;
        // Motion: the same scroll distance just before the join (outgoing clip) and just after it
        // (incoming clip). It tells how much the footage changes by itself over that distance (a pan,
        // a zoom), so that motion is not taken for a jump.
        const d = afterY - beforeY;
        const pics = {};
        const shots = [['before', beforeY, seam.from], ['after', afterY, seam.to]];
        if (ffmpeg && beforeY - d >= 0) shots.unshift(['motion-before', beforeY - d, seam.from]);
        if (ffmpeg) shots.push(['motion-after', afterY + d, seam.to]);
        for (const [side, y, segment] of shots) {
          await page.scrollTo(Math.max(0, Math.round(y)));
          const still = await settle(page, i, segment);
          if (!still) notes.push(`${name} ${side}: the video was still moving or loading after the wait`);
          pics[side] = (await page.screenshot(join(outDir, `${name}-${side}.png`))).path;
        }
        const score = ffmpeg ? similarity(ffmpeg, pics.before, pics.after) : null;
        const motions = ffmpeg ? [
          pics['motion-before'] ? similarity(ffmpeg, pics['motion-before'], pics.before) : null,
          pics['motion-after'] ? similarity(ffmpeg, pics.after, pics['motion-after']) : null,
        ].filter((m) => m != null) : [];
        const motion = motions.length ? Math.min(...motions) : null;
        let v = ffmpeg ? verdict(score) : 'by eye';
        // The join changes no more than the footage moves by itself over the same scroll: smooth.
        if (score != null && motion != null && v !== 'ok' && score >= motion - 0.05) v = 'ok';
        // A plain cut (no join clip) cross-dissolves on purpose; a big change there is the design.
        if (seam.kind === 'cut' && v !== 'ok' && v !== 'by eye') v = 'dissolve';
        rows.push({ section: i + 1, join: k + 1, index: seam.index, kind: seam.kind || 'join', scrollY: Math.round(seam.scrollY), afterY: Math.round(afterY), score, motion, verdict: v, before: pics.before, after: pics.after });
      }
    }
    await page.close();
  } catch (e) {
    console.error(c.red('dk footage seams: ') + e.message);
    return 1;
  } finally {
    if (browser) await browser.close();
    if (server) await server.close();
  }

  const jumps = rows.filter((r) => r.verdict === 'jump').length;
  if (args.json) {
    console.log(JSON.stringify({ page: target.label, ffmpeg: !!ffmpeg, limits: LIMITS, seams: rows, notes, jumps }, null, 2));
    return jumps ? 1 : 0;
  }

  const out = [];
  out.push(c.bold('DesignKaro footage seams') + c.dim(` · ${target.label} · ${rows.length} join${rows.length === 1 ? '' : 's'}`));
  out.push('');
  if (!rows.length) out.push('  No joins: each footage section has a single clip.');
  else {
    const num = (x) => (x == null ? '-' : x.toFixed(3));
    out.push(c.dim(`  ${'join'.padEnd(8)}${'kind'.padEnd(7)}${'scroll'.padEnd(16)}${'SSIM'.padEnd(8)}${'motion'.padEnd(8)}verdict`));
    for (const r of rows) {
      const v = r.verdict === 'ok' ? c.green(r.verdict) : r.verdict === 'jump' ? c.red(r.verdict) : c.yellow(r.verdict);
      const at = r.afterY - r.scrollY > 2 ? `${r.scrollY}–${r.afterY}px` : `${r.scrollY}px`;
      out.push(`  ${`${r.section} · ${r.join}`.padEnd(8)}${r.kind.padEnd(7)}${at.padEnd(16)}${num(r.score).padEnd(8)}${num(r.motion).padEnd(8)}${v}`);
    }
  }
  for (const n of notes) out.push(c.dim(`  note: ${n}`));
  out.push('');
  if (rows.length) out.push(`  Pictures: ${shown(outDir)} (seam-<section>-<join>-before.png and -after.png; "after" is taken where the blend ends)`);
  if (!ffmpeg && rows.length) {
    out.push('  ffmpeg is not installed, so there are no scores: open each before/after pair and compare them by eye.');
  } else if (rows.length) {
    out.push('  SSIM compares the two sides of the join; motion, the same scroll distance just before and just after it');
    out.push('  (the footage\'s own movement, the lower of the two).');
    out.push('  A join that changes no more than the footage moves by itself (within 0.05) is ok.');
    out.push(`  The limits (ok from ${LIMITS.ok.toFixed(2)}, check by eye from ${LIMITS.eye.toFixed(2)}, jump below) are a starting point:`);
    out.push('  compare a few pairs by eye and adjust how far you trust them.');
  }
  if (rows.some((r) => r.verdict === 'dissolve')) out.push('  dissolve: a plain cut cross-fades between two different shots on purpose; add a join clip if it should flow.');
  if (jumps) out.push(c.red(`  ${jumps} jump${jumps > 1 ? 's' : ''}: the picture changes suddenly there; make the last frame of one clip the first frame of the next.`));
  console.log(out.join('\n'));
  return jumps ? 1 : 0;
}

export { seams as run };
