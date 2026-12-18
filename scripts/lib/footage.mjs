// dk footage: get a site owner's video ready for scroll scrubbing, make a demo, or check the joins.
//
//   dk footage encode <video> [--out <dir>] [--phone] [--phone-src <portrait video>] [--crf <n>]
//                             [--name <base>] [--from <s>] [--to <s>] [--fps <n>]
//   dk footage frames <video> [--out <dir>] [--phone] [--phone-src <portrait video>] [--name <base>]
//                             [--from <s>] [--to <s>] [--fps <n>] [--width <px>] [--quality <1-100>]
//   dk footage demo [--out <dir>] [--frames]
//   dk footage seams <file|url> ...          (scripts/lib/seams.mjs)
//
// ffmpeg and ffprobe run through child_process.spawn without a shell (FFMPEG_PATH / FFPROBE_PATH
// override where they are found). Clips are encoded one at a time: scrubbing needs a keyframe every
// few frames, no audio and the index at the front of the file, and never a picture bigger than the
// source.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, statSync, copyFileSync, writeFileSync, rmSync, mkdtempSync, readdirSync, renameSync } from 'node:fs';
import { join, basename, extname, resolve, relative, dirname, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { parseArgs, c, fail, SKILL_DIR } from './util.mjs';

const MB = 1024 * 1024;
const BUDGET = { desktop: 8 * MB, phone: 4 * MB };
const PHONE_QUERY = '(max-width: 40rem), (orientation: portrait) and (pointer: coarse)';
const BT709 = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];

export class MissingTool extends Error {
  constructor(bin) {
    super(`${basename(bin)} was not found. The footage tools need ffmpeg (it brings ffprobe with it).\n` +
      '  Windows: winget install ffmpeg      macOS: brew install ffmpeg\n' +
      '  Fedora:  sudo dnf install ffmpeg   Debian/Ubuntu: sudo apt install ffmpeg\n' +
      'Then run this again. If it is installed somewhere unusual, set FFMPEG_PATH and FFPROBE_PATH.');
  }
}

// Run a program without a shell; resolve with its output, reject with the last lines of its errors.
function exec(bin, args) {
  return new Promise((ok, bad) => {
    let out = '', err = '';
    const p = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { err = (err + d).slice(-8000); });
    p.on('error', (e) => bad(e.code === 'ENOENT' ? new MissingTool(bin) : e));
    p.on('close', (code) => (code === 0 ? ok({ out, err })
      : bad(new Error(`${basename(bin)} stopped with an error:\n  ${err.trim().split('\n').slice(-5).join('\n  ')}`))));
  });
}
const ffmpegBin = () => process.env.FFMPEG_PATH || 'ffmpeg';
const ffprobeBin = () => process.env.FFPROBE_PATH || 'ffprobe';
export const ffmpeg = (args) => exec(ffmpegBin(), ['-hide_banner', '-loglevel', 'error', '-y', ...args]);

export async function hasFfmpeg() {
  try { await exec(ffmpegBin(), ['-version']); await exec(ffprobeBin(), ['-version']); return true; } catch { return false; }
}

// Size, frame rate, length and colour of a video's first video stream (rotation already applied).
export async function probe(file) {
  const { out } = await exec(ffprobeBin(), ['-v', 'error', '-select_streams', 'v:0', '-show_entries',
    'stream=width,height,avg_frame_rate,r_frame_rate,nb_frames,color_space,color_transfer:stream_tags=rotate:stream_side_data=rotation:format=duration',
    '-of', 'json', file]);
  const j = JSON.parse(out);
  const s = j.streams?.[0];
  if (!s) throw new Error(`${file} has no video in it`);
  const rotation = Number(s.side_data_list?.find((d) => d.rotation != null)?.rotation ?? s.tags?.rotate ?? 0);
  const turned = Math.abs(rotation) % 180 === 90;
  const rate = (r) => { const [a, b] = String(r || '0/1').split('/').map(Number); return b ? a / b : 0; };
  return {
    width: turned ? s.height : s.width,
    height: turned ? s.width : s.height,
    fps: rate(s.avg_frame_rate) || rate(s.r_frame_rate) || 30,
    duration: Number(j.format?.duration) || 0,
    frames: Number(s.nb_frames) || 0,
    colorSpace: s.color_space || '',
    hdr: /^(smpte2084|arib-std-b67)$/.test(s.color_transfer || ''),
  };
}

// The largest even size that fits the box, never bigger than the source.
export function fitSize(w, h, maxW, maxH) {
  const k = Math.min(1, maxW / w, maxH / h);
  const even = (n) => Math.max(2, Math.floor(n / 2) * 2);
  return { width: even(w * k), height: even(h * k) };
}

// One still from a clip. `which` is 'first' or 'last': 'last' decodes to the very end and keeps the
// final frame, the exact frame the engine shows when a part ends.
// - A .webp poster (what visitors see before the video paints) is lossy. It goes to the WebP encoder as
//   RGB (decoded with the clip's BT.709 matrix), and the encoder makes the BT.601 YUV that WebP decoders
//   assume, so poster and video match on the swap: 3 to 5 levels off in all on even colours, where a
//   YUV-to-YUV matrix change in the scale filter was 6 to 7 off (red and blue both low).
// - `exact` (the -last.webp handoff still, and .png) is lossless RGB: the true frame, for building
//   join clips and judging seams. The page never loads it.
export async function still(clip, outFile, which = 'first', duration = 0, exact = false) {
  const webp = /\.webp$/i.test(outFile), lossy = webp && !exact;
  const rgb = 'scale=in_color_matrix=bt709:in_range=tv,format=rgb24';
  const codec = lossy ? ['-c:v', 'libwebp', '-quality', '88'] : webp ? ['-c:v', 'libwebp', '-lossless', '1'] : [];
  if (which === 'first') {
    const vf = lossy ? 'scale=in_color_matrix=bt709:in_range=tv,format=bgra' : rgb;
    await ffmpeg(['-i', clip, '-an', '-vf', vf, '-frames:v', '1', '-f', 'image2', ...codec, outFile]);
    return;
  }
  // The last frame: decode the final second into one raw picture (each frame overwrites the one
  // before, which is fast), then encode only that last one.
  const raw = `${outFile}.tmp.ppm`;
  try {
    await ffmpeg([...(duration > 1.5 ? ['-sseof', '-1'] : []), '-i', clip, '-an', '-vf', rgb,
      '-update', '1', '-f', 'image2', '-c:v', 'ppm', raw]);
    await ffmpeg(['-i', raw, ...(lossy ? ['-vf', 'format=bgra'] : []), '-frames:v', '1', '-f', 'image2', ...codec, outFile]);
  } finally {
    rmSync(raw, { force: true });
  }
}

// Encode one clip with the scrubbing recipe.
async function encodeClip(input, output, o) {
  const src = o.info;
  const size = fitSize(src.width, src.height, o.box[0], o.box[1]);
  const pre = [], vf = [], tail = [];
  const outFps = o.fps && o.fps < src.fps ? o.fps : src.fps;
  if (o.from != null || o.to != null) {
    // Frame-exact cuts: the frame at --to is included, so the next piece can start on that frame.
    const f0 = Math.round((Number(o.from) || 0) * src.fps);
    if (f0 > 0) pre.push('-ss', ((f0 - 0.5) / src.fps).toFixed(6));
    if (o.to != null) {
      const f1 = Math.round(Number(o.to) * src.fps);
      if (f1 <= f0) throw new Error('--to must come after --from');
      tail.push('-frames:v', String(Math.round(((f1 - f0) / src.fps) * outFps) + 1));
    }
  }
  if (outFps < src.fps) vf.push(`fps=${outFps}`);
  const bt601 = /^(bt470bg|smpte170m)$/.test(src.colorSpace);
  if (size.width !== src.width || size.height !== src.height || bt601) {
    vf.push(`scale=${size.width}:${size.height}:flags=lanczos${bt601 ? ':in_color_matrix=bt601:out_color_matrix=bt709' : ''}`);
  }
  vf.push('unsharp=5:5:0.8:5:5:0.0');
  await ffmpeg([...pre, '-i', input, '-map', '0:v:0', '-an', '-sn', '-dn', '-map_metadata', '-1',
    '-vf', vf.join(','), ...tail,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', String(o.crf), '-pix_fmt', 'yuv420p',
    '-g', String(o.gop), '-keyint_min', String(o.gop), '-sc_threshold', '0',
    ...BT709, '-movflags', '+faststart', output]);
  return size;
}

// Encode a video for the footage engine: <name>.mp4 (desktop), <name>-phone.mp4 (with --phone),
// and for each a first-frame poster <stem>.webp and the exact last frame <stem>-last.webp.
export async function encode(input, opt = {}) {
  if (!existsSync(input)) throw new Error(`no such file: ${input}`);
  const out = resolve(opt.out || 'media');
  mkdirSync(out, { recursive: true });
  const name = opt.name || basename(input, extname(input));
  const crf = Number(opt.crf ?? 20);
  const src = await probe(input);
  const result = { name, out, source: src, clips: [], warnings: [] };
  if (src.hdr) result.warnings.push(`${basename(input)} is HDR: export an SDR version first (in your editor or Photos), or its colours will look flat on the page.`);
  const jobs = [{ kind: 'desktop', input, info: src, stem: name, crf, gop: 8,
    box: src.width >= src.height ? [1920, 1080] : [1080, 1920] }];
  if (opt.phone || opt.phoneSrc) {
    const pin = opt.phoneSrc || input;
    const info = pin === input ? src : await probe(pin);
    if (info.width > info.height) {
      result.warnings.push('the phone clip is landscape, so a phone held upright crops its sides. Shoot or frame a portrait version and pass it with --phone-src.');
    }
    jobs.push({ kind: 'phone', input: pin, info, stem: `${name}-phone`, crf: crf + 3, gop: 4, box: [720, 1280] });
  }
  for (const job of jobs) {
    const file = join(out, `${job.stem}.mp4`);
    if (resolve(file) === resolve(job.input)) throw new Error(`${file} would overwrite the source: pass --out or --name`);
    const size = await encodeClip(job.input, file, { ...job, from: opt.from, to: opt.to, fps: opt.fps ? Number(opt.fps) : 0 });
    const info = await probe(file);
    const poster = join(out, `${job.stem}.webp`), last = join(out, `${job.stem}-last.webp`);
    await still(file, poster, 'first');
    await still(file, last, 'last', info.duration, true);
    const clip = { kind: job.kind, file, poster, last, width: info.width, height: info.height, fps: info.fps,
      duration: info.duration, bytes: statSync(file).size,
      keptSize: size.width >= job.info.width - 1 && (job.info.width < job.box[0] || job.info.height < job.box[1]) };
    result.clips.push(clip);
    if (clip.bytes > BUDGET[job.kind]) {
      result.warnings.push(`${basename(file)} is ${(clip.bytes / MB).toFixed(1)} MB, over the ${BUDGET[job.kind] / MB} MB budget for a ${job.kind} clip: ` +
        `shorten the part, raise --crf (${job.kind === 'phone' ? crf + 3 : crf} now, try ${crf + 3}), or lower the frame rate with --fps 30.`);
    }
  }
  return result;
}

const kb = (n) => (n >= MB ? `${(n / MB).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

function report(r) {
  const s = r.source;
  console.log(`${c.bold(r.name)}  ${c.dim(`source ${s.width}×${s.height}, ${+s.fps.toFixed(2)} fps, ${s.duration.toFixed(2)} s`)}`);
  const rel = (f) => { const r = relative(process.cwd(), f); return r && !r.startsWith('..') ? r : f; };
  for (const k of r.clips) {
    console.log(`  ${rel(k.file).padEnd(34)} ${`${k.width}×${k.height}`.padEnd(10)} ${k.duration.toFixed(3)} s  ${kb(k.bytes)}` +
      (k.keptSize ? c.dim('  (kept at the source size: never enlarged)') : ''));
    console.log(`  ${rel(k.poster).padEnd(34)} ${c.dim('poster: the first frame')}  ${kb(statSync(k.poster).size)}`);
    console.log(`  ${rel(k.last).padEnd(34)} ${c.dim('the exact last frame, lossless: a join starts on it (the page never loads it)')}  ${kb(statSync(k.last).size)}`);
  }
  for (const w of r.warnings) console.log(c.yellow('  WARN ') + w);
  const d = r.clips.find((k) => k.kind === 'desktop'), p = r.clips.find((k) => k.kind === 'phone');
  const url = (f) => `${basename(r.out)}/${basename(f)}`;
  const attrs = [`data-src="${url(d.file)}"`, p && `data-src-phone="${url(p.file)}"`, `data-poster="${url(d.poster)}"`,
    p && `data-poster-phone="${url(p.poster)}"`, `data-duration="${d.duration.toFixed(3)}"`].filter(Boolean).join(' ');
  console.log(`\n  ${c.dim('attributes for the part or join (paths as the page will load them):')}\n  ${attrs}`);
}

async function encodeCommand(argv) {
  const a = parseArgs(argv, ['phone']);
  const input = a._[0];
  if (!input) return fail('which video? dk footage encode <video> [--out media] [--phone] [--crf 20]');
  for (const k of ['crf', 'fps', 'from', 'to']) {
    if (a[k] != null && !(Number(a[k]) >= 0)) return fail(`--${k} needs a number`);
  }
  try {
    const r = await encode(resolve(input), { out: a.out, phone: !!a.phone, phoneSrc: a['phone-src'] && resolve(a['phone-src']),
      crf: a.crf, name: a.name, from: a.from, to: a.to, fps: a.fps });
    report(r);
    return 0;
  } catch (e) {
    return fail(e.message, 1);
  }
}

/* ---------- Still frames ---------- */

// Budgets for one set of frames: the whole set, the average frame, and the count.
const FRAME_BUDGET = { desktop: 12 * MB, phone: 6 * MB };
const FRAME_AVG = { desktop: 40 * 1024, phone: 25 * 1024 };
const MAX_FRAMES = 600;
const FRAME_FILE = /^(\d{4,})\.webp$/;

// One set of numbered WebP frames (0001.webp …) from a video, cut and sized like encodeClip.
// The frames go to the WebP encoder as RGB (decoded with the video's own matrix), and the encoder makes
// the BT.601 YUV that every WebP decoder assumes. Measured on four even colours: at most 3 levels off on
// any channel and 3 to 5 in all, where a YUV-to-YUV matrix change in the scale filter was 6 to 7 off
// (and leaving the matrix alone, red alone 5 off).
async function frameSet(input, dir, o) {
  const src = o.info;
  const size = fitSize(src.width, src.height, o.box[0], o.box[1]);
  const outFps = Math.min(o.fps || 24, src.fps);
  const pre = [], tail = [];
  const f0 = Math.round((Number(o.from) || 0) * src.fps);
  if (f0 > 0) pre.push('-ss', ((f0 - 0.5) / src.fps).toFixed(6));
  if (o.to != null) {
    const f1 = Math.round(Number(o.to) * src.fps);
    if (f1 <= f0) throw new Error('--to must come after --from');
    tail.push('-frames:v', String(Math.round(((f1 - f0) / src.fps) * outFps) + 1));
  }
  const matrix = /^(bt470bg|smpte170m)$/.test(src.colorSpace) ? 'bt601' : 'bt709';
  const vf = [...(outFps < src.fps - 0.01 ? [`fps=${outFps}`] : []),
    `scale=${size.width}:${size.height}:flags=lanczos:in_color_matrix=${matrix}:in_range=tv`, 'format=bgra'];
  // Write into a fresh folder beside the set, then move the frames in: a failed run leaves the old set
  // as it was, and frames past the new end (left by an earlier, longer run) can be told apart.
  const fresh = join(dirname(dir), `.${basename(dir)}-new`);
  rmSync(fresh, { recursive: true, force: true });
  mkdirSync(fresh, { recursive: true });
  let count = 0, bytes = 0, stale = 0;
  try {
    await ffmpeg([...pre, '-i', input, '-map', '0:v:0', '-an', '-sn', '-dn', '-map_metadata', '-1',
      '-vf', vf.join(','), ...tail, '-c:v', 'libwebp', '-quality', String(o.quality), '-compression_level', '6',
      '-f', 'image2', '-start_number', '1', join(fresh, '%04d.webp')]);
    const made = readdirSync(fresh).filter((f) => FRAME_FILE.test(f));
    while (made.includes(`${String(count + 1).padStart(4, '0')}.webp`)) count++;
    if (count < 2) throw new Error(`${basename(input)} gave ${count} frame${count === 1 ? '' : 's'}: check --from and --to`);
    mkdirSync(dir, { recursive: true });
    for (let i = 1; i <= count; i++) {
      const f = `${String(i).padStart(4, '0')}.webp`;
      renameSync(join(fresh, f), join(dir, f));
      bytes += statSync(join(dir, f)).size;
    }
    for (const f of readdirSync(dir)) {
      const m = FRAME_FILE.exec(f);
      if (m && Number(m[1]) > count) { rmSync(join(dir, f)); stale++; }
    }
  } finally {
    rmSync(fresh, { recursive: true, force: true });
  }
  const name = (i) => join(dir, `${String(i).padStart(4, '0')}.webp`);
  return { dir, pattern: join(dir, '%04d.webp'), count, fps: +outFps.toFixed(3), width: size.width, height: size.height,
    bytes, stale, poster: name(1), last: name(count), duration: count / outFps,
    keptSize: size.width >= src.width - 1 && (src.width < o.box[0] || src.height < o.box[1]) };
}

// Turn a video into still frames for the footage engine: <out>/<name>/0001.webp … and, with --phone,
// a 720-wide <out>/<name>-phone/ set (from --phone-src if given). The first frame is the poster.
export async function frames(input, opt = {}) {
  if (!existsSync(input)) throw new Error(`no such file: ${input}`);
  const out = resolve(opt.out || 'media');
  const name = opt.name || basename(input, extname(input));
  const src = await probe(input);
  const width = Number(opt.width ?? 1600), quality = Number(opt.quality ?? 72), fps = Number(opt.fps ?? 24);
  const result = { name, out, source: src, sets: [], warnings: [] };
  if (src.hdr) result.warnings.push(`${basename(input)} is HDR: export an SDR version first (in your editor or Photos), or its colours will look flat on the page.`);
  const jobs = [{ kind: 'desktop', input, info: src, stem: name, quality, box: [width, width] }];
  if (opt.phone || opt.phoneSrc) {
    const pin = opt.phoneSrc || input;
    const info = pin === input ? src : await probe(pin);
    if (info.width > info.height) {
      result.warnings.push('the phone frames are landscape, so a phone held upright crops their sides. Frame a portrait version and pass it with --phone-src, or set data-focus-phone on the part.');
    }
    jobs.push({ kind: 'phone', input: pin, info, stem: `${name}-phone`, quality: Math.max(1, quality - 2), box: [720, 1280] });
  }
  for (const job of jobs) {
    const dir = join(out, job.stem);
    if (resolve(dir) === resolve(dirname(job.input))) throw new Error(`${dir} is the source's own folder: pass --out or --name`);
    const set = { kind: job.kind, ...(await frameSet(job.input, dir, { ...job, fps, from: opt.from, to: opt.to })) };
    result.sets.push(set);
    const avg = set.bytes / set.count;
    if (set.bytes > FRAME_BUDGET[job.kind]) {
      result.warnings.push(`the ${job.kind} frames come to ${kb(set.bytes)}, over the ${FRAME_BUDGET[job.kind] / MB} MB budget for one part: ` +
        'shorten the part, lower the frame rate (--fps 20), or use a video clip (dk footage encode) for this one.');
    } else if (avg > FRAME_AVG[job.kind]) {
      result.warnings.push(`the ${job.kind} frames average ${kb(avg)} each, over ${kb(FRAME_AVG[job.kind])}: ` +
        `lower --quality (${job.quality} now) or ${job.kind === 'phone' ? 'shorten the part' : '--width'}.`);
    }
    if (set.count > MAX_FRAMES) {
      result.warnings.push(`the ${job.kind} set has ${set.count} frames: above ${MAX_FRAMES} a phone holds too many pictures at once. Split it into parts, or lower --fps.`);
    }
  }
  const [d, p] = result.sets;
  if (p && p.count !== d.count) {
    result.warnings.push(`the phone set has ${p.count} frames and the desktop set ${d.count}: the page needs data-count-phone (printed below), and the two only line up if both sources are the same take.`);
  }
  return result;
}

// The data- attributes for a part or join that uses still frames; url() maps a file to the page's path.
function frameAttrs(r, url) {
  const [d, p] = r.sets;
  const pat = (s) => url(s.pattern);
  return [`data-frames="${pat(d)}"`, p && `data-frames-phone="${pat(p)}"`, `data-count="${d.count}"`,
    p && p.count !== d.count && `data-count-phone="${p.count}"`, `data-fps="${d.fps}"`,
    `data-poster="${url(d.poster)}"`, p && `data-poster-phone="${url(p.poster)}"`].filter(Boolean).join(' ');
}

function framesReport(r) {
  const s = r.source;
  console.log(`${c.bold(r.name)}  ${c.dim(`source ${s.width}×${s.height}, ${+s.fps.toFixed(2)} fps, ${s.duration.toFixed(2)} s`)}`);
  const rel = (f) => { const x = relative(process.cwd(), f); return x && !x.startsWith('..') ? x : f; };
  for (const k of r.sets) {
    console.log(`  ${(rel(k.dir) + '/').padEnd(34)} ${`${k.width}×${k.height}`.padEnd(10)} ${String(k.count).padStart(4)} frames at ${k.fps} fps` +
      `  ${kb(k.bytes)} (${kb(k.bytes / k.count)} a frame)` + (k.keptSize ? c.dim('  (kept at the source size: never enlarged)') : ''));
    if (k.stale) console.log(c.dim(`  removed ${k.stale} frame${k.stale === 1 ? '' : 's'} left past the end by an earlier run`));
  }
  console.log(c.dim(`  the first frame is the poster; the last one (${basename(r.sets[0].last)}) is where a join starts.`));
  for (const w of r.warnings) console.log(c.yellow('  WARN ') + w);
  const url = (f) => `${basename(r.out)}/${relative(r.out, f).split(sep).join('/')}`;
  console.log(`\n  ${c.dim('attributes for the part or join (paths as the page will load them):')}\n  ${frameAttrs(r, url)}`);
}

async function framesCommand(argv) {
  const a = parseArgs(argv, ['phone']);
  const input = a._[0];
  if (!input) return fail('which video? dk footage frames <video> [--out media] [--phone] [--fps 24] [--width 1600] [--quality 72]');
  for (const k of ['fps', 'from', 'to', 'width', 'quality']) {
    if (a[k] != null && !(Number(a[k]) >= 0)) return fail(`--${k} needs a number`);
  }
  if (a.quality != null && !(Number(a.quality) >= 1 && Number(a.quality) <= 100)) return fail('--quality is from 1 to 100');
  if (a.width != null && Number(a.width) < 320) return fail('--width needs at least 320');
  if (a.fps != null && !(Number(a.fps) >= 1)) return fail('--fps needs at least 1');
  try {
    const r = await frames(resolve(input), { out: a.out, phone: !!a.phone, phoneSrc: a['phone-src'] && resolve(a['phone-src']),
      name: a.name, from: a.from, to: a.to, fps: a.fps, width: a.width, quality: a.quality });
    framesReport(r);
    return 0;
  } catch (e) {
    return fail(e.message, 1);
  }
}

/* ---------- The demo ---------- */

// Three synthetic "takes", each with a frame counter that moves, so a join can be judged by eye.
function source(n, w, h) {
  const side = Math.min(w, h);
  const label = (x) => `${x},drawtext=text='${n} · frame %{frame_num}':fontsize=${Math.round(side / 13)}:fontcolor=white:` +
    `box=1:boxcolor=black@0.4:boxborderw=${Math.round(side / 60)}:x='w*0.05+n*${(w / 600).toFixed(2)}':y='h-th-h*0.08'`;
  const grid = `drawgrid=w=${Math.round(Math.min(w, h) / 5)}:h=${Math.round(Math.min(w, h) / 5)}:t=2:c=white@0.22`;
  const graphs = {
    1: `testsrc2=s=${w}x${h}:r=30:d=4`,
    2: `gradients=s=${2 * w}x${h}:r=30:d=4:n=3:c0=0x1d3b53:c1=0xd9b382:c2=0x8a3b2e:x0=0:y0=0:x1=${2 * w}:y1=${h}:speed=0.008,${grid},crop=${w}:${h}:x='t*${w / 4}':y=0`,
    3: `gradients=s=${w}x${2 * h}:r=30:d=4:n=3:c0=0x2e5e4e:c1=0xc8d6cf:c2=0x24343f:x0=0:y0=0:x1=${w}:y1=${2 * h}:speed=0.008,${grid},crop=${w}:${h}:x=0:y='t*${h / 4}'`,
  };
  return { plain: graphs[n], labelled: label(graphs[n]) };
}

// A lossless-ish intermediate in BT.709, so the demo's colours survive the real encode unchanged.
const MASTER = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10', '-pix_fmt', 'yuv420p', ...BT709];
const TO709 = 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p';

async function makeSource(n, w, h, file) {
  const g = source(n, w, h);
  try {
    await ffmpeg(['-f', 'lavfi', '-i', `${g.labelled},${TO709}`, ...MASTER, file]);
  } catch {
    // ffmpeg builds without a default font cannot draw text: make the take without its counter.
    await ffmpeg(['-f', 'lavfi', '-i', `${g.plain},${TO709}`, ...MASTER, file]);
  }
}

// A join take: starts on the exact last frame of one part, glides across, ends on the exact first
// frame of the next (a sideways glide for wide clips, an upward one for portrait clips).
async function makeJoin(lastPng, firstPng, w, h, file, seconds = 1.5) {
  const n = Math.round(seconds * 30), p = `(n/${n - 1})`, s = `(3*${p}*${p}-2*${p}*${p}*${p})`;
  const wide = w >= h;
  const move = wide ? `hstack=inputs=2,crop=${w}:${h}:x='${w}*${s}':y=0` : `vstack=inputs=2,crop=${w}:${h}:x=0:y='${h}*${s}'`;
  await ffmpeg(['-loop', '1', '-framerate', '30', '-t', String(seconds), '-i', lastPng,
    '-loop', '1', '-framerate', '30', '-t', String(seconds), '-i', firstPng,
    '-filter_complex', `[0:v]format=rgb24[a];[1:v]format=rgb24[b];[a][b]${move},${TO709}`,
    '-frames:v', String(n), ...MASTER, file]);
}

const PARTS = [
  { heading: 'Scroll moves the picture', alt: 'A colour-bar test pattern with a frame counter',
    text: 'Scroll down and the pattern plays forward; scroll up and it plays back. Stop, and it rests on one frame. The counter at the bottom names the frame you are looking at.' },
  { heading: 'Joins start where the part ends', alt: 'A slow sideways glide across a warm gradient with a grid',
    text: 'A short join clip sits between two parts. Its first frame is the last frame of the part before it, and its last frame is the first frame of the next part, so the picture never jumps. Stop on a handover and compare the counters.' },
  { heading: 'Still pictures when motion is off', alt: 'A slow upward glide across a cool gradient with a grid',
    text: 'With reduced motion turned on, or with JavaScript off, no video loads at all. Each part shows its first frame as a still picture, with its text beside it.' },
];

// A file in the demo's media folder, as the page loads it.
const mediaUrl = (r, f) => `media/${relative(r.out, f).split(sep).join('/')}`;

function attrs(r) {
  if (r.sets) return frameAttrs(r, (f) => mediaUrl(r, f));
  const d = r.clips.find((k) => k.kind === 'desktop'), p = r.clips.find((k) => k.kind === 'phone');
  const u = (f) => mediaUrl(r, f);
  return `data-src="${u(d.file)}" data-src-phone="${u(p.file)}" data-poster="${u(d.poster)}" data-poster-phone="${u(p.poster)}" data-duration="${d.duration.toFixed(3)}"`;
}

// The frames demo holds part 2 still for half a screen while its text is up.
function demoPage(parts, joins, { frames: useFrames = false } = {}) {
  const blocks = [];
  parts.forEach((r, i) => {
    const [d, p] = r.sets || r.clips, info = PARTS[i];
    blocks.push(`  <article class="footage__part" ${attrs(r)} data-scroll="1.6"${useFrames && i === 1 ? ' data-hold="0.5"' : ''}>
    <picture class="footage__poster">
      <source media="${PHONE_QUERY}" srcset="${mediaUrl(r, p.poster)}" width="${p.width}" height="${p.height}">
      <img src="${mediaUrl(r, d.poster)}" alt="${info.alt}" width="${d.width}" height="${d.height}"${i ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async">
    </picture>
    <div class="footage__text">
      <h2>${info.heading}</h2>
      <p>${info.text}</p>
    </div>
  </article>`);
    if (joins[i]) blocks.push(`  <div data-join aria-hidden="true" ${attrs(joins[i])}></div>`);
  });
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Footage engine demo · DesignKaro</title>
<meta name="description" content="A test page for DesignKaro's scrubbed-footage engine: three synthetic clips and two joins that play as you scroll.">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="footage-scroll.css">
<style>
  :root {
    color-scheme: light dark;
    --bg: oklch(97% 0.008 85); --bg-2: oklch(92.5% 0.012 82); --text: oklch(22% 0.012 60);
    --text-2: oklch(40% 0.012 60); --line: oklch(85% 0.014 78); --accent: oklch(42% 0.09 35);
    --focus: var(--accent); --gutter: clamp(1rem, 4vw, 3rem); --space-l: clamp(1.25rem, 2.5vw, 2rem);
    --radius-2: 4px;
    --font-display: "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif;
    --font-body: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: oklch(18% 0.01 60); --bg-2: oklch(23% 0.012 60); --text: oklch(93% 0.01 85);
      --text-2: oklch(78% 0.01 85); --line: oklch(32% 0.012 60); --accent: oklch(76% 0.09 45);
    }
  }
  body { margin: 0; background: var(--bg); color: var(--text); font-family: var(--font-body); font-size: 1.0625rem; line-height: 1.6; }
  h1, h2 { margin: 0; font-family: var(--font-display); font-weight: 500; line-height: 1.1; text-wrap: balance; }
  h1 { font-size: clamp(2.5rem, 6vw, 4.75rem); max-width: 14ch; }
  h2 { font-size: clamp(1.6rem, 3vw, 2.4rem); }
  p, li { max-width: 62ch; }
  p { margin: 0; }
  a { color: inherit; text-underline-offset: 0.2em; }
  a:hover { color: var(--accent); }
  :focus-visible { outline: 2px solid var(--focus); outline-offset: 3px; }
  .wrap { max-width: 72rem; margin-inline: auto; padding-inline: var(--gutter); }
  .intro { padding-block: clamp(4rem, 14vh, 9rem) clamp(2.5rem, 8vh, 5rem); }
  .intro p { margin-top: 1.5rem; color: var(--text-2); font-size: 1.2rem; }
  .footage { max-width: 96rem; margin-inline: auto; }
  .notes { padding-block: clamp(3rem, 10vh, 6rem); border-top: 1px solid var(--line); }
  .notes ul { margin: 1.5rem 0 0; padding-left: 1.2em; }
  .notes li + li { margin-top: 0.6rem; }
  footer { padding-block: 2rem 3rem; color: var(--text-2); font-size: 0.95rem; }
</style>
</head>
<body>
<main>
  <header class="intro wrap">
    <h1>Footage that follows the scroll</h1>
    <p>A test page for DesignKaro's footage engine. Three short synthetic clips and two joins play as you scroll, each frame marked with its clip and frame number, so every handover can be checked by eye.${useFrames ? ' Here every frame is a still picture drawn on a canvas, and the middle part stands still for half a screen while its text is up.' : ''}</p>
  </header>

<section class="footage" data-footage aria-label="Footage demo">
  <a class="footage__skip" href="#after-footage">Skip past the footage</a>
  <div class="footage__stage"></div>
${blocks.join('\n')}
</section>

  <section class="notes wrap" id="after-footage" tabindex="-1">
    <h2>How to judge it</h2>
    <ul>
      <li>Scroll slowly through each handover: the picture carries on without a jump or a flash.</li>
      <li>Flick fast past a handover: the footage catches up smoothly and never shows the wrong clip.</li>
      <li>Turn on reduced motion in your system settings and reload: still pictures only.</li>
      <li>Open the page on a phone: the portrait ${useFrames ? 'frames' : 'clips'} load instead of the wide ones.</li>
      <li>Run <code>dk footage seams</code> on this page for screenshots on both sides of every handover.</li>
    </ul>
  </section>
</main>
<footer class="wrap">
  <p>Made by <code>dk footage demo${useFrames ? ' --frames' : ''}</code> from ffmpeg test patterns.</p>
</footer>
<script src="footage-scroll.js" defer></script>
</body>
</html>
`;
}

// With frames, every part and join is a set of still frames (30 a second, so the counter in the
// picture matches the frame number) instead of a video clip.
export async function demo(outDir, { frames: useFrames = false } = {}) {
  const out = resolve(outDir || (useFrames ? 'footage-demo-frames' : 'footage-demo'));
  const media = join(out, 'media');
  mkdirSync(media, { recursive: true });
  const tmp = mkdtempSync(join(tmpdir(), 'dk-footage-'));
  try {
    const parts = [];
    for (const n of [1, 2, 3]) {
      console.log(c.dim(`  part ${n} of 3 ...`));
      const wide = join(tmp, `take-${n}.mp4`), tall = join(tmp, `take-${n}-phone.mp4`);
      await makeSource(n, 1280, 720, wide);
      await makeSource(n, 720, 1280, tall);
      parts.push(useFrames
        ? { ...(await frames(wide, { out: media, name: `part-${n}`, phoneSrc: tall, fps: 30 })), takes: { desktop: wide, phone: tall } }
        : await encode(wide, { out: media, name: `part-${n}`, phone: true, phoneSrc: tall }));
    }
    const joins = [];
    for (let i = 0; i < parts.length - 1; i++) {
      console.log(c.dim(`  join ${i + 1} of 2 ...`));
      const files = {};
      for (const kind of ['desktop', 'phone']) {
        const lastPng = join(tmp, 'a.png'), firstPng = join(tmp, 'b.png');
        let size;
        if (useFrames) {
          // Frames keep every frame of the take, so the take's own last and first frames are the joins' ends.
          const a = parts[i].takes[kind], b = parts[i + 1].takes[kind];
          await still(a, lastPng, 'last', (await probe(a)).duration);
          await still(b, firstPng, 'first');
          size = parts[i].sets.find((k) => k.kind === kind);
        } else {
          const a = parts[i].clips.find((k) => k.kind === kind), b = parts[i + 1].clips.find((k) => k.kind === kind);
          await still(a.file, lastPng, 'last', a.duration);
          await still(b.file, firstPng, 'first');
          size = a;
        }
        files[kind] = join(tmp, `join-${kind}.mp4`);
        await makeJoin(lastPng, firstPng, size.width, size.height, files[kind]);
      }
      const name = `join-${i + 1}-${i + 2}`;
      joins.push(useFrames
        ? await frames(files.desktop, { out: media, name, phoneSrc: files.phone, fps: 30 })
        : await encode(files.desktop, { out: media, name, phone: true, phoneSrc: files.phone }));
    }
    copyFileSync(join(SKILL_DIR, 'assets', 'footage-scroll.js'), join(out, 'footage-scroll.js'));
    copyFileSync(join(SKILL_DIR, 'assets', 'footage-scroll.css'), join(out, 'footage-scroll.css'));
    writeFileSync(join(out, 'index.html'), demoPage(parts, joins, { frames: useFrames }));
    return { out, parts, joins };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

async function demoCommand(argv) {
  const a = parseArgs(argv, ['frames']);
  try {
    console.log(`Making the footage demo (three clips, two joins, each in a wide and a phone version${a.frames ? ', as still frames' : ''}) ...`);
    const r = await demo(a.out, { frames: !!a.frames });
    const page = join(r.out, 'index.html');
    console.log(`\n${c.green('done')}  ${page}`);
    console.log(`  Open it in a browser (double-clicking the file works), or serve the folder, e.g.\n` +
      `  python3 -m http.server -d "${r.out}"  and visit http://localhost:8000\n` +
      `  Check its joins with: node ${relative(process.cwd(), join(SKILL_DIR, 'scripts', 'dk.mjs')) || 'scripts/dk.mjs'} footage seams "${page}"`);
    return 0;
  } catch (e) {
    return fail(e.message, 1);
  }
}

/* ---------- The plan for generated footage ---------- */

const STYLE_SLOT = '[Art direction: brand-true or photoreal. The medium (photograph, film still), the light, the palette by name, the materials, the lens.]';
const CLIP_PROMPT = 'Single continuous camera move, no cuts. Continue the same slow, steady forward glide. [THE MOVE]. ' +
  'The camera moves into [SCENE] toward [FOCAL POINT]. In the final second, settle into a slow, steady forward glide ' +
  'toward [THE NEXT SCENE]. [STYLE PREAMBLE] Smooth, slow, subtle parallax. No text.';
const JOIN_PROMPT = 'Single continuous camera move, no cuts. Continue the same slow, steady forward glide out of [SCENE BEFORE] ' +
  'and on into [SCENE AFTER], arriving on the given last frame. Never pull back. [STYLE PREAMBLE] Smooth, slow. No text.';

// A fill-in plan (Markdown) for generating a site's footage: references/footage-scroll.md section 8.
// parts: how many parts; style: the art direction; phone: add the native portrait chain;
// legs: sequential legs (each part starts from the last frame of the one before, no joins).
export function planMarkdown({ parts = 4, style = '', phone = false, legs = false } = {}) {
  const ids = Array.from({ length: parts }, (_, i) => String(i + 1).padStart(2, '0'));
  const joins = legs ? [] : ids.slice(1).map((id, i) => `${ids[i]}-${id}`);
  const art = String(style).trim() || STYLE_SLOT;
  const preamble = /no text/i.test(art) ? art : `${art} No text, no letters, no numbers, no logos, no people.`;
  const stills = legs ? 1 : parts;
  const chains = phone ? ['wide', 'phone'] : ['wide'];
  const sfx = (kind) => (kind === 'phone' ? '-phone' : '');

  const partRows = (kind) => ids.map((id, i) => {
    const from = legs && i ? `media/${ids[i - 1]}${sfx(kind)}-last.webp` : `stills/${id}${sfx(kind)}.png (approved)`;
    const toward = i < parts - 1 ? `part ${ids[i + 1]}: ______` : 'the end of the story';
    return `| ${id} | ______ | ______ | 8 s | 1.6 | ${from} | ${toward} |`;
  });
  const joinRows = (kind) => joins.map((j) => {
    const [a, b] = j.split('-');
    return `| ${j} | media/${a}${sfx(kind)}-last.webp | media/${b}${sfx(kind)}.webp | 4 s | leave it out |`;
  });
  const partHead = ['| Part | Scene (what is in it) | Camera move | Clip length | data-scroll | Starts from (exact still) | Ends drifting toward |',
    '|---|---|---|---|---|---|---|'];
  const joinHead = ['| Join | First frame (exact) | Last frame | Clip length | data-scroll |', '|---|---|---|---|---|'];

  const L = [];
  L.push('# Footage plan', '',
    'Generated footage for this site, filled in with the owner before anything is generated.',
    'Guide: DesignKaro `references/footage-scroll.md`, section 8.', '',
    `- Parts: ${parts} · joins: ${joins.length} · chain: ${legs ? 'sequential legs (each part starts from the last frame of the one before)' : 'parts and join clips'}`,
    `- Phone version: ${phone ? 'yes, a native 9:16 chain' : 'no (phones get the wide clips made smaller)'}`,
    `- To generate: ${stills * chains.length} stills, ${(parts + joins.length) * chains.length} clips (before retakes)`, '');

  L.push('## 1. Honesty', '',
    '- [ ] The owner asked for generated footage, or has none and chose it over photographs.',
    '- [ ] Nothing generated is shown as the real place or product. Where it matters the page says: "Illustrative footage" (where: ______).',
    '- [ ] The look is brand-true or photoreal; the isometric clay miniature only because the owner asked for it.', '');

  L.push('## 2. Style preamble', '',
    'Pasted byte for byte into every still and every clip prompt. Never retyped.', '',
    '```text', preamble, '```', '',
    '- Image model and source (one for every still): ______',
    '- Video model (one for every clip): ______',
    '- Approved style reference still: ______ (none for photoreal rooms: a reference clones the room)',
    `- [ ] Every start still is in its clip's shape (16:9 wide${phone ? ', 9:16 phone' : ''}), subject in the centre.`,
    '- [ ] All stills reviewed side by side on one sheet before any video: same angle family, palette, light.', '');

  L.push('## 3. Parts (wide, 16:9)', '',
    'Camera move by concept: luxury, a half orbit; property, steadicam through doorways; industrial, a low',
    'lateral track; travel, rise and reveal; craft, push in and ease back. Never reverse across a join.', '',
    ...partHead, ...partRows('wide'), '',
    'Every part prompt (keep the two drift sentences word for word):', '', '```text', CLIP_PROMPT, '```', '',
    legs ? 'No end image for a leg: it would make the camera pull back. Check each last frame before the next leg.'
      : 'Check each part\'s last frame: a calm forward glide, no sideways blur, no half-finished orbit.', '');

  L.push('## 4. Joins (wide)', '');
  if (legs) L.push('None: sequential legs hand over frame for frame. On the page, set `data-fade="0.05"` on the section and give every part the same clip length, data-scroll and data-linger.', '');
  else L.push('Each join starts on the exact last frame of the part before and ends on the first frame of the part after.',
    'Leave `data-scroll` out: the engine sets the length that keeps the speed continuous.', '',
    ...joinHead, ...joinRows('wide'), '', 'Every join prompt:', '', '```text', JOIN_PROMPT, '```', '');

  let n = 5;
  if (phone) {
    L.push(`## ${n++}. Phone chain (native portrait, 9:16)`, '',
      'Its own portrait stills and its own frames, never the wide clips\' frames. It must be complete: one portrait',
      'part between cropped neighbours pops at both seams.', '',
      ...partHead, ...partRows('phone'), '');
    if (!legs) L.push(...joinHead, ...joinRows('phone'), '');
  }

  L.push(`## ${n++}. Probes (before the build, at the cheapest settings)`, '',
    'Again whenever the provider, the model or its options change.', '',
    '- [ ] Start frame: frame 0 matches its input still at about 30 dB PSNR or more: ____ dB',
    '      `ffmpeg -i probe.mp4 -i still.png -lavfi "[0:v]select=eq(n\\,0)[f];[1:v]scale=W:H[s];[f][s]psnr" -f null -` (W:H from ffprobe on the clip)',
    '- [ ] The camera obeyed the prompt (it glides forward): ____',
    ...(legs ? [] : ['- [ ] End frame: a join\'s last frame lands on the requested composition (a near miss around 27 dB is fine): ____ dB']),
    '- [ ] Not a false pass: the image was really used (frame 0 matches, and the run was billed at the image price, not the text-only one).', '');

  const row = (what, count) => `| ${what} | ${count} | ______ | ______ |`;
  L.push(`## ${n++}. Cost gate`, '',
    'Prices change: measure them. Generate one still and one clip at the final settings first.', '',
    '| Item | Count | Cost each (measured) | Total |', '|---|---|---|---|');
  for (const kind of chains) {
    const k = kind === 'phone' ? 'portrait' : 'wide';
    L.push(row(`Stills, ${k}`, stills), row(`Part clips, ${k}`, parts));
    if (joins.length) L.push(row(`Join clips, ${k}`, joins.length));
  }
  L.push('| Retakes, about 15% (more for interiors) | | | ______ |', '| **Total** | | | ______ |', '',
    '- Owner\'s balance: ______ · total as a share of it: ____ % (above 70%: warn the owner first)',
    '- [ ] One still and one clip made first; the costs above are measured, not guessed.',
    '- [ ] Draft pass at the cheapest tier approved (the journey and the seams): ______',
    '- [ ] The owner said yes to the total on: ______', '');

  const enc = (id) => `node <skill-dir>/scripts/dk.mjs footage encode raw/${id}.mp4 --name ${id} --out media${phone ? ` --phone --phone-src raw/${id}-phone.mp4` : ''}`;
  L.push(`## ${n++}. After generating`, '',
    `1. Download every result at once (links expire) into \`raw/\`.${legs ? ' Encode each leg before generating the next, so its -last.webp exists.' : ''}`,
    '2. Encode:', '', '```sh', ...ids.map(enc), ...joins.map(enc), '```', '',
    '3. Paste the printed `data-*` attributes into the parts and joins (`references/footage-scroll.md`, section 4).',
    '4. `dk footage seams <page>`, then by eye. Judge a seam by its composition: a correct generated seam can read',
    '   18 to 25 dB at full size from detail shimmer; a wrong one shows a different layout or props.', '');
  return L.join('\n');
}

function planUsage() {
  console.log(`${c.bold('dk footage plan')} · a fill-in plan for generating footage when the owner has none

  dk footage plan [--parts 4] [--style "<art direction>"] [--phone] [--legs] [--out <file>] [--force]

  --parts   how many parts (1 to 12, default 4); parts and joins get a row each
  --style   the art direction, written into the style preamble (else a slot to fill)
  --phone   add the native portrait (9:16) chain and its costs
  --legs    sequential legs: each part starts from the last frame of the one before, no joins
  --out     where to write it (default .designkaro/footage-plan.md); --force replaces an existing plan

  Guide: references/footage-scroll.md, section 8.`);
}

async function planCommand(argv) {
  const a = parseArgs(argv, ['phone', 'legs', 'force', 'help']);
  if (a.help || a._.includes('-h') || a._.includes('help')) { planUsage(); return 0; }
  const parts = a.parts == null ? 4 : Number(a.parts);
  if (!Number.isInteger(parts) || parts < 1 || parts > 12) return fail('--parts needs a whole number from 1 to 12');
  if (a.style === true) return fail('--style needs the art direction, in quotes');
  if (a.out === true) return fail('--out needs a file name');
  const out = resolve(a.out || join('.designkaro', 'footage-plan.md'));
  if (existsSync(out) && !a.force) {
    return fail(`${out} exists and may hold the owner's answers: pass --force to replace it, or --out <file>`, 1);
  }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, planMarkdown({ parts, style: a.style || '', phone: !!a.phone, legs: !!a.legs }));
  const rel = relative(process.cwd(), out);
  console.log(`${c.green('wrote')} ${rel && !rel.startsWith('..') ? rel : out}`);
  console.log('  Fill it in with the owner; generate nothing until the cost gate says yes.');
  return 0;
}

function usage() {
  console.log(`${c.bold('dk footage')} · scroll-scrubbed video

  encode <video> [--out media] [--phone] [--phone-src <portrait video>] [--crf 20] [--name <base>]
                 [--from <s>] [--to <s>] [--fps <n>]
        desktop clip (keyframe every 8 frames) and, with --phone, a 720-wide phone clip (every 4),
        each with a first-frame poster and its exact last frame; never enlarged.
        --from/--to cut frame-exactly (the --to frame is kept, so the next piece can start on it).
  plan  [--parts 4] [--style "..."] [--phone] [--legs] [--out <file>]
        a fill-in plan for generating footage when the owner has none (.designkaro/footage-plan.md)
  frames <video> [--out media] [--phone] [--phone-src <portrait video>] [--name <base>]
                 [--from <s>] [--to <s>] [--fps 24] [--width 1600] [--quality 72]
        every frame as a WebP picture (<out>/<name>/0001.webp …; with --phone a 720-wide set too),
        for parts that must scrub smoothly on phones; never enlarged. Prints the data- attributes.
  demo  [--out footage-demo] [--frames]
        three test clips, two joins and a page that uses the engine (--frames: as still frames)
  seams <file|url>                screenshots on both sides of every join, with a similarity score`);
}

export async function run(args) {
  const [sub, ...rest] = args;
  if (sub === 'encode') return encodeCommand(rest);
  if (sub === 'frames') return framesCommand(rest);
  if (sub === 'plan') return planCommand(rest);
  if (sub === 'demo') return demoCommand(rest);
  if (sub === 'seams') return (await import('./seams.mjs')).seams(rest);
  usage();
  return ['help', '--help', '-h'].includes(sub) ? 0 : 2;
}
