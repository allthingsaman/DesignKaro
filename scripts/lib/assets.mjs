// Returning visitors: checks R18 and R19 (docs/checks.md). `dk shots` opens every page in a fresh
// browser, like a first visit, but the owner and every returning visitor have the CSS and JS saved, and
// a browser keeps a saved file it counts as fresh. A normal reload then shows the old look, or runs old
// JavaScript against a new server, until a hard reload.
//
// For every page, `dk shots` saves what it loaded in <out>/<page>/assets.json (each CSS and JS file's
// address with secrets hidden, a sha256 of its body, and its Cache-Control, ETag, Last-Modified and
// Expires headers). From that:
//   R19 (WARN, one run): own CSS or JS with no Cache-Control and an address that will not change when
//       the file does (no content hash or timestamp in it; a version string like ?v=0.11.0 does not count).
//   R18 (FAIL, --compare <before folder>): a file whose address stayed the same while its content changed,
//       and whose old copy browsers count as fresh.

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, basename } from 'node:path';

export const TODO = {
  R18: "put a content hash or the file's modification time in the address, or send Cache-Control: no-cache",
  R19: "put a content hash or the file's modification time in the address (app.3f9a1c2b.js, or ?v= with the file's hash or modification time, written by the build or the server), or send Cache-Control: no-cache on CSS and JS",
};

// ---------------------------------------------------------------- reading addresses and headers

// The part of a host name a site owns: www.example.com and static.example.com -> example.com.
export function siteOf(host) {
  const h = String(host).toLowerCase();
  if (/^\d+(\.\d+){3}$/.test(h) || h.includes(':') || !h.includes('.')) return h; // an IP address, localhost
  const parts = h.split('.');
  const two = parts.length >= 3 && parts.at(-1).length === 2 && /^(co|com|org|net|ac|gov|edu|ne|or|gen|nic|ltd|plc|me)$/.test(parts.at(-2));
  return parts.slice(two ? -3 : -2).join('.');
}

export function sameSite(a, b) {
  try { return siteOf(new URL(a).hostname) === siteOf(new URL(b).hostname); } catch { return false; }
}

// How an asset is matched between two runs: its path and query on the page's own origin (a local
// folder is served on a new port each run), its whole address anywhere else.
export function addressKey(url, pageUrl) {
  try {
    const u = new URL(url);
    return u.origin === new URL(pageUrl).origin ? u.pathname + u.search : u.href;
  } catch { return String(url); }
}

// How long a browser counts a saved copy as fresh (used without asking the server), from the headers
// it came with: { seconds, how } or null when the browser checks with the server every time.
export function freshness(h) {
  const cc = String(h.cacheControl || '').toLowerCase();
  if (/(^|[\s,])no-(store|cache)\b/.test(cc)) return null;
  const maxAge = /(^|[\s,])max-age\s*=\s*"?(\d+)/.exec(cc);
  if (maxAge) {
    const s = Number(maxAge[2]);
    return s > 0 ? { seconds: s, how: `Cache-Control: ${h.cacheControl}` } : null;
  }
  const date = Date.parse(h.date || '') || Date.now();
  if (h.expires != null) {
    const e = Date.parse(h.expires);
    return e > date ? { seconds: (e - date) / 1000, how: `Expires: ${h.expires}` } : null;
  }
  const lm = Date.parse(h.lastModified || '');
  if (lm && lm < date) {
    return { seconds: (date - lm) / 10000, how: 'Last-Modified and no Cache-Control (browsers guess 10% of the time since it last changed)', guess: true };
  }
  return null;
}

export function about(seconds) {
  const s = Math.max(1, Math.round(seconds));
  if (s < 90) return `${s} second${s === 1 ? '' : 's'}`;
  if (s < 90 * 60) return `${Math.round(s / 60)} minutes`;
  if (s < 36 * 3600) return `${Math.round(s / 3600)} hours`;
  return `${Math.round(s / 86400)} days`;
}

// A token that changes whenever the file does: a content hash (3f9a1c2b, 5JZRZM3T, BnRsYGYw), a
// timestamp or date stamp (1764312345, 20261128). A version (0.11.0, v2) is not one.
export function hashLike(tok) {
  if (!tok || tok.length < 8 || !/^[A-Za-z0-9_-]+$/.test(tok)) return false;
  if (/^[0-9a-f]+$/i.test(tok) || /^v\d{8,}$/i.test(tok)) return true;
  if ((tok.match(/\d/g) || []).length >= 2 && /\d[a-z]/i.test(tok) && /[a-z]\d/i.test(tok)) return true;
  return tok.length <= 24 && (tok.slice(1).match(/[A-Z]/g) || []).length >= 3 && /[a-z]/.test(tok);
}

// Rollup, Vite and esbuild end a file name with "-" and an 8-character hash that may itself hold - or _:
// index-B_x3k-Qa.js, app-5JZRZM3T.js. A plain word in that place (settings, Settings, nav-menu) is not one.
function tailHash(stem) {
  const m = /[-.]([A-Za-z0-9_-]{8})$/.exec(stem);
  if (!m) return false;
  const t = m[1];
  return !/^[a-z]+$/.test(t) && !/^[A-Z][a-z]+$/.test(t) && !/^[a-z]+[-_][a-z]+$/.test(t) && !/^[-_]/.test(t);
}

const VERSION = /^v?\d+(?:[._-]\d+)*(?:[-+.]?[a-z][\w.-]*)?$/i;

// Will this address change when the file changes? { changes, version } where `version` is a query
// part such as "?v=0.11.0" that looks like cache-busting but is only a version string.
export function changingAddress(url) {
  let u;
  try { u = new URL(url); } catch { return { changes: false }; }
  const segments = u.pathname.split('/').filter(Boolean);
  const file = segments.pop() || '';
  const stem = file.replace(/\.[a-z0-9]+$/i, '');
  const tokens = (s) => [s, ...s.split(/[._-]+/)];
  if (tailHash(stem) || stem.split(/[._-]+/).some(hashLike)) return { changes: true };
  if (segments.some((s) => tokens(s).some(hashLike))) return { changes: true }; // /build/3f9a1c2b/app.js
  let version = null;
  for (const [name, value] of u.searchParams) {
    if (tokens(value).some(hashLike)) return { changes: true };
    if (!version && VERSION.test(value)) version = `?${name}=${value}`;
  }
  return { changes: false, version };
}

const CDN_HOSTS = /(^|\.)(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|ajax\.googleapis\.com|code\.jquery\.com|cdn\.tailwindcss\.com|esm\.sh|cdn\.skypack\.dev|ga\.jspm\.io)$/i;
const FONT_HOSTS = /(^|\.)(fonts\.googleapis\.com|use\.typekit\.net|fonts\.bunny\.net|api\.fontshare\.com|rsms\.me|fonts\.cdnfonts\.com)$/i;

// A library pinned by its version: on a CDN, an npm-style @1.2.3 in the path, or a vendor folder.
function pinnedLibrary(u) {
  return CDN_HOSTS.test(u.hostname) || /@\d+(\.\d+)*/.test(u.pathname) || /\/(vendor|node_modules|npm)\//i.test(u.pathname);
}

function fontCss(a, u) {
  return a.type === 'stylesheet' && (FONT_HOSTS.test(u.hostname) || /(^|[/._-])fonts?([/._-]|$)/i.test(u.pathname));
}

// ---------------------------------------------------------------- the manifest

// page.assets() result -> the manifest saved as assets.json. Addresses go through `redact` first.
export function buildManifest({ page, assets }, { name, servedBy = 'site', redact = (s) => s, now = new Date() } = {}) {
  const seen = new Set();
  const list = [];
  for (const a of assets || []) {
    if (!/^https?:/i.test(a.url)) continue;
    const key = redact(addressKey(a.url, page));
    if (seen.has(key)) continue;
    seen.add(key);
    const h = a.headers || {};
    list.push({
      url: redact(a.url), key, type: a.type, status: a.status ?? null,
      sha256: a.sha256 ?? null, size: a.size ?? null,
      cacheControl: h['cache-control'] ?? null, etag: h.etag ?? null, lastModified: h['last-modified'] ?? null,
      expires: h.expires ?? null, date: h.date ?? null,
    });
  }
  return { page: redact(page), name, saved: now.toISOString(), servedBy, assets: list };
}

// R19: the page's own CSS and JS that browsers will keep, unchanged in address, after the file changes.
export function weakAddresses(manifest) {
  if (manifest.servedBy === 'dk') return []; // dk's own file server sends no-store; the real host's headers are unknown
  const out = [];
  for (const a of manifest.assets) {
    if (!(a.status >= 200 && a.status < 300) || a.cacheControl) continue;
    let u;
    try { u = new URL(a.url); } catch { continue; }
    if (!sameSite(a.url, manifest.page) || pinnedLibrary(u) || fontCss(a, u)) continue;
    const fresh = freshness(a);
    if (!fresh) continue; // no Last-Modified or Expires: the browser asks the server every time
    const addr = changingAddress(a.url);
    if (!addr.changes) out.push({ asset: a, fresh, version: addr.version });
  }
  return out;
}

// R18: files with the same address in both runs and a different body.
export function changedFiles(before, after) {
  const old = new Map((before.assets || []).map((a) => [a.key, a]));
  const out = [];
  for (const a of after.assets || []) {
    const b = old.get(a.key);
    if (!b || !b.sha256 || !a.sha256 || b.sha256 === a.sha256) continue;
    out.push({ before: b, after: a, fresh: freshness(b) });
  }
  return out;
}

// --compare <dir>: the before run's manifests, by page folder name. `dir` may also be one page's folder.
// All are read at once, before any shots, so the after run may even write into the same folder.
export function loadBefore(dir) {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) throw new Error(`--compare: there is no folder at ${dir}`);
  const read = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };
  const own = existsSync(join(dir, 'assets.json')) ? read(join(dir, 'assets.json')) : null;
  const pages = new Map();
  for (const sub of readdirSync(dir)) {
    const f = join(dir, sub, 'assets.json');
    if (existsSync(f)) pages.set(sub, read(f));
  }
  return { dir, get: (name, onlyPage) => pages.get(name) || (onlyPage ? own : null) };
}

// --returning: the page loaded once, then reloaded normally (F5, not a hard reload) in the same browser
// context, as the owner does with a tab left open. Returns a note naming the CSS and JS the browser took
// from its saved copies without asking the server; after an update those are the stale ones.
export async function returningVisit(browser, url, viewport, redact = (s) => s) {
  const page = await browser.newPage(viewport);
  try {
    await page.goto(url);
    await page.reload();
    const { page: at, assets } = await page.assets();
    const kept = assets.filter((a) => a.cache && a.status >= 200 && a.status < 300).map((a) => redact(addressKey(a.url, at)));
    const all = assets.length;
    if (!all) return 'returning visit (a normal reload): the page loads no CSS or JS files';
    if (!kept.length) return `returning visit (a normal reload): all ${all} CSS and JS file${all > 1 ? 's were' : ' was'} checked with the server or fetched again`;
    return `returning visit (a normal reload): ${kept.length} of ${all} CSS and JS file${all > 1 ? 's' : ''} came from the browser's saved copy without asking the server: ${kept.slice(0, 8).join(', ')}${kept.length > 8 ? ', …' : ''}`;
  } finally { await page.close(); }
}

// ---------------------------------------------------------------- per page, after its shots

// Saves <outDir>/assets.json and returns the R18/R19 findings and notes for one page.
// target: { label, file?, assets: page.assets() result }; before: loadBefore() or null.
export function assetChecks({ target, outDir, before = null, redact = (s) => s, onlyPage = false, shown = (p) => p }) {
  const findings = [];
  const notes = [];
  if (!target.assets) return { findings, notes, file: null };
  const name = basename(outDir);
  const manifest = buildManifest(target.assets, { name, servedBy: target.file ? 'dk' : 'site', redact });
  let file = join(outDir, 'assets.json');
  try {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(file, `${JSON.stringify(manifest, null, 2)}\n`);
  } catch (e) { notes.push(`assets.json was not saved: ${e.message}`); file = null; }
  const add = (level, id, message, details) => findings.push({ level, id, page: target.label, message, details, todo: TODO[id] });

  const weak = weakAddresses(manifest);
  if (weak.length) {
    const n = weak.length;
    add('WARN', 'R19', n === 1
      ? '1 CSS or JS file keeps the same address when it changes and has no Cache-Control, so browsers that visited before may keep using the old copy'
      : `${n} CSS or JS files keep the same address when they change and have no Cache-Control, so browsers that visited before may keep using the old copies`,
    weak.slice(0, 8).map((w) => {
      const why = w.version
        ? `${w.version} is a version string, not a content hash: it changes only when someone bumps it, not on every edit`
        : 'no content hash or timestamp in the address';
      const keep = w.fresh.guess ? `browsers guess it stays fresh for about ${about(w.fresh.seconds)} (10% of the time since Last-Modified)` : `${w.fresh.how} keeps it fresh for about ${about(w.fresh.seconds)}`;
      return `${w.asset.key}: ${why}; ${keep}`;
    }));
  }

  if (!before) return { findings, notes, file };
  const prev = before.get(name, onlyPage);
  if (!prev) {
    notes.push(`--compare: no assets.json for "${name}" in ${shown(before.dir)}, so nothing to compare (take the before shots with this version of dk)`);
    return { findings, notes, file };
  }
  const changed = changedFiles(prev, manifest);
  if (!changed.length) return { findings, notes, file };
  if (prev.servedBy === 'dk' || manifest.servedBy === 'dk') {
    notes.push(`--compare: ${changed.length} file${changed.length > 1 ? 's' : ''} changed at the same address (${changed.slice(0, 5).map((c) => c.after.key).join(', ')}); dk served this folder itself, so the real host's cache headers are unknown: make the addresses change with the files, or have the host send Cache-Control: no-cache`);
    return { findings, notes, file };
  }
  const checked = [];
  for (const c of changed) {
    if (!c.fresh) { checked.push(c.after.key); continue; }
    add('FAIL', 'R18', `browsers that loaded the page before keep the old file until a hard reload: ${c.after.key}`, [
      `its content changed since the before run (sha256 ${c.before.sha256.slice(0, 12)}… → ${c.after.sha256.slice(0, 12)}…)`,
      `the old copy came with ${c.fresh.how}, so browsers count it fresh for about ${about(c.fresh.seconds)}`,
    ]);
  }
  if (checked.length) notes.push(`--compare: ${checked.length} file${checked.length > 1 ? 's' : ''} changed at the same address, but browsers check with the server before using the old copy (fine): ${checked.slice(0, 5).join(', ')}`);
  return { findings, notes, file };
}
