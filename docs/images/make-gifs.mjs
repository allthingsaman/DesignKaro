// Makes the README's moving pictures: real scrolling in the browser, recorded and turned into GIFs.
//
//   node docs/images/make-gifs.mjs              # all of them
//   node docs/images/make-gifs.mjs conference   # just one (conference, route, focus)
//
// Needs Chrome (or another Chromium browser), ffmpeg, and the internet (the example pages load GSAP
// from cdnjs). Each scene opens an example page, scrolls it the way a person would (a smooth move,
// then a pause), and records what the browser actually draws (the pins, snaps and scrubs run as
// they would for a visitor; nothing is faked). The GIFs are 800 px wide, the width GitHub gives a
// README, at 12 frames a second with one 128-colour palette per GIF.

import { launch } from '../../scripts/lib/browser.mjs';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const EXAMPLES = join(HERE, '..', '..', 'examples');
const page = (p, query = '') => pathToFileURL(join(EXAMPLES, p)).href + query;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FPS = 12, WIDTH = 800;

// Each scene gives the page, the window size, and a plan: where to scroll, how long the move takes,
// and how long to stay there. plan() runs in the page once it has settled, so it can ask
// ScrollTrigger where things are.
const SCENES = {
  conference: {
    url: page('conference/index.html'),
    size: [1280, 800],
    plan: function () {
      const st = ScrollTrigger.getAll().find((t) => t.pin && t.trigger.classList.contains('programme'));
      const moves = [{ to: 0, ms: 0, hold: 1400 }, { to: st.start, ms: 1300, hold: 1000 }];
      const tl = st.animation, labels = tl.labels;                    // one label per session: s0, s1, ...
      for (let i = 1; labels['s' + i] !== undefined; i++) {
        moves.push({ to: Math.round(st.start + (st.end - st.start) * labels['s' + i] / tl.duration()), ms: 600, hold: 900 });
      }
      moves[moves.length - 1].hold = 1600;
      return moves;
    },
  },
  route: {
    url: page('gsap-lab/svg.html'),
    size: [1000, 625],                                               // narrower than the others: the lab's text stays readable at 800 px
    plan: function () {
      const st = ScrollTrigger.getAll().find((t) => t.trigger && t.trigger.classList.contains('route__map'));
      const head = document.getElementById('scroll-route').getBoundingClientRect().top + scrollY - 40;
      return [{ to: Math.min(head, st.start - 80), ms: 0, hold: 1000 }, { to: st.end + 40, ms: 5200, hold: 1600 }];
    },
  },
  focus: {
    url: page('gsap-lab/scroll.html', '?focus'),
    size: [1000, 625],
    plan: function () {
      const st = ScrollTrigger.getAll().find((t) => t.pin && t.trigger.classList.contains('strip'));
      return [{ to: st.start - 160, ms: 0, hold: 900 }, { to: st.start, ms: 700, hold: 500 }, { to: st.end, ms: 7000, hold: 1500 }];
    },
  },
};

// Runs in the page: plays the moves with requestAnimationFrame, so the scroll is as smooth as a
// trackpad's whatever the recording costs. Resolves when the last pause is over.
const drive = function (moves) {
  const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2;
  return new Promise((done) => {
    let i = 0, from = scrollY, t0 = performance.now();
    const step = (now) => {
      const m = moves[i], k = m.ms ? Math.min(1, (now - t0) / m.ms) : 1;
      window.scrollTo(0, Math.round(from + (m.to - from) * ease(k)));
      if (now - t0 >= m.ms + m.hold) {
        if (++i === moves.length) return done(true);
        from = scrollY; t0 = now;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
};

async function record(name, scene, browser) {
  const [width, height] = scene.size;
  const tab = await browser.newPage({ width, height });
  try {
    await tab.goto(scene.url, { timeout: 30000 });
    await tab.evaluate(() => document.fonts.ready.then(() => true));
    await sleep(1500);                                             // first-screen animations finish
    const moves = await tab.evaluate(scene.plan);
    await tab.evaluate((y) => window.scrollTo(0, y), moves[0].to);
    await sleep(1200);                                             // a scrub catches up, a snap settles

    // Every frame the browser draws, with its time; each one is acknowledged so the next is sent.
    const frames = [];
    const onEvent = tab._onEvent.bind(tab);
    tab._onEvent = (method, p) => {
      if (method === 'Page.screencastFrame') {
        frames.push({ data: p.data, t: p.metadata.timestamp });
        tab.send('Page.screencastFrameAck', { sessionId: p.sessionId }).catch(() => {});
      }
      onEvent(method, p);
    };
    await tab.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: width, maxHeight: height, everyNthFrame: 1 });
    const total = moves.reduce((sum, m) => sum + m.ms + m.hold, 0);
    if (total > 25000) throw new Error(`${name}: the plan runs ${total} ms, over the 25 s one call to the page may take`);
    await tab.evaluate(drive, moves);
    await sleep(150);
    await tab.send('Page.stopScreencast');
    tab._onEvent = onEvent;
    return frames;
  } finally {
    await tab.close();
  }
}

// Frames arrive only when something changes, so each one lasts until the next; ffmpeg's fps filter
// then turns that into even steps.
function toGif(name, frames) {
  if (frames.length < 2) throw new Error(`${name}: the browser sent ${frames.length} frames`);
  const dir = mkdtempSync(join(tmpdir(), `dk-gif-${name}-`));
  try {
    const lines = [];
    frames.forEach((f, i) => {
      const file = join(dir, `f${String(i).padStart(5, '0')}.jpg`);
      writeFileSync(file, Buffer.from(f.data, 'base64'));
      const next = frames[i + 1];
      lines.push(`file '${file}'`, `duration ${next ? Math.max(0.001, next.t - f.t).toFixed(4) : 0.5}`);
    });
    lines.push(`file '${join(dir, `f${String(frames.length - 1).padStart(5, '0')}.jpg`)}'`); // the concat reader drops the last duration otherwise
    writeFileSync(join(dir, 'list.txt'), lines.join('\n') + '\n');
    const out = join(HERE, `${name}.gif`);
    const vf = `fps=${FPS},scale=${WIDTH}:-2:flags=lanczos,split[a][b];` +
      `[a]palettegen=max_colors=128:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`;
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'),
      '-vf', vf, '-loop', '0', out], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`${name}: ffmpeg failed: ${r.stderr || r.error}`);
    const seconds = frames.at(-1).t - frames[0].t;
    console.log(`${name}.gif  ${(statSync(out).size / 1e6).toFixed(1)} MB  ${seconds.toFixed(1)} s  ` +
      `(${frames.length} frames drawn, ${(frames.length / seconds).toFixed(0)} a second)`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const wanted = process.argv.slice(2);
for (const n of wanted) if (!SCENES[n]) { console.error(`No scene "${n}". Scenes: ${Object.keys(SCENES).join(', ')}`); process.exit(2); }
if (spawnSync('ffmpeg', ['-version']).status !== 0) { console.error('ffmpeg was not found: install it first.'); process.exit(2); }

const browser = await launch();
try {
  for (const name of wanted.length ? wanted : Object.keys(SCENES)) toGif(name, await record(name, SCENES[name], browser));
} finally {
  await browser.close();
}
