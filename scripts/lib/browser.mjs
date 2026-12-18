// A small Chrome DevTools Protocol client with no dependencies (Node 22+ has a built-in WebSocket).
//
//   const browser = await launch();            // throws a plain-words error when no browser is found
//   const page = await browser.newPage({ width: 1440, height: 900, reducedMotion: false, javaScript: true });
//   await page.goto(url);                      // load event + a quiet network (500 ms), 10 s cap, never hangs
//   await page.evaluate(fn | string, ...args); // JSON-able values back
//   await page.scrollTo(y);
//   await page.screenshot(path, { fullPage });
//   page.consoleErrors;   // [{ text, url, line }]           collected since goto
//   page.failedRequests;  // [{ url, status, reason, type }]  4xx/5xx answers and requests that failed
//   page.requests;        // [{ url, type, status, bytes }]   every request since goto (bytes = transfer size)
//   await page.close();
//   await browser.close();                     // always kills the process and removes the temp profile
//
// Extras used by the checks: page.send(method, params) for raw CDP calls, page.waitForQuiet(ms, cap),
// page.click(x, y), page.wheel(x, y, deltaY) and page.press('Tab', { shift }) for real input,
// screenshot(path, { clip }).
//
// For sites behind a login or a key, and for the returning-visitor checks:
//   browser.cookies = [{ name, value }];   // set for the address of every page.goto (path /)
//   browser.headers = { Name: 'value' };   // sent with every request of every new page
//   browser.recordAssets = true;           // pages keep each CSS and JS response (headers, sha256)
//   await page.assets();                   // { page: location.href, assets: [{ url, type, status, headers, sha256, size, cache }] }
//   await page.reload();                   // a normal reload (not a hard one), waited for like goto
// A goto to an address with a #route waits a little longer, for a single-page app to draw that route.
// Functions passed to evaluate are sent as text, so they cannot use anything from the module they are
// written in; write them as `function () {}` or arrow functions (not object-method shorthand).

import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join, dirname } from 'node:path';

const IS_WIN = process.platform === 'win32';
const IS_MAC = process.platform === 'darwin';

// ---------------------------------------------------------------- finding a browser

// Every place a Chromium-family browser is usually installed, in the order we prefer them.
export function browserCandidates() {
  const list = [];
  if (IS_WIN) {
    const roots = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
    const rels = [
      ['Google Chrome', 'Google\\Chrome\\Application\\chrome.exe'],
      ['Microsoft Edge', 'Microsoft\\Edge\\Application\\msedge.exe'],
      ['Chromium', 'Chromium\\Application\\chrome.exe'],
      ['Brave', 'BraveSoftware\\Brave-Browser\\Application\\brave.exe'],
    ];
    for (const [name, rel] of rels) for (const root of roots) list.push({ name, path: join(root, rel) });
  } else if (IS_MAC) {
    const apps = [
      ['Google Chrome', 'Google Chrome.app/Contents/MacOS/Google Chrome'],
      ['Microsoft Edge', 'Microsoft Edge.app/Contents/MacOS/Microsoft Edge'],
      ['Chromium', 'Chromium.app/Contents/MacOS/Chromium'],
      ['Brave', 'Brave Browser.app/Contents/MacOS/Brave Browser'],
    ];
    for (const [name, rel] of apps) {
      list.push({ name, path: join('/Applications', rel) });
      list.push({ name, path: join(homedir(), 'Applications', rel) });
    }
  } else {
    const bins = [
      ['Google Chrome', '/usr/bin/google-chrome-stable'], ['Google Chrome', '/usr/bin/google-chrome'],
      ['Google Chrome', '/opt/google/chrome/chrome'],
      ['Chromium', '/usr/bin/chromium'], ['Chromium', '/usr/bin/chromium-browser'], ['Chromium', '/snap/bin/chromium'],
      ['Microsoft Edge', '/usr/bin/microsoft-edge'], ['Microsoft Edge', '/usr/bin/microsoft-edge-stable'],
      ['Brave', '/usr/bin/brave-browser'], ['Brave', '/usr/bin/brave'],
    ];
    for (const [name, path] of bins) list.push({ name, path });
  }
  return list;
}

export const NO_BROWSER_MESSAGE = [
  'No browser found for screenshots. DesignKaro works with Google Chrome, Microsoft Edge, Chromium or Brave.',
  'Install one of them, or tell DesignKaro where yours is by setting CHROME_PATH to the browser program:',
  IS_WIN ? '  set CHROME_PATH=C:\\path\\to\\chrome.exe        (Command Prompt)\n  $env:CHROME_PATH="C:\\path\\to\\chrome.exe"     (PowerShell)'
    : IS_MAC ? '  export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"'
      : '  export CHROME_PATH=/path/to/chrome',
].join('\n');

// The browser to use: CHROME_PATH first, then the standard install paths. Returns { name, path } or null.
export function findBrowser() {
  const env = process.env.CHROME_PATH;
  if (env) {
    if (existsSync(env)) return { name: 'CHROME_PATH', path: env, fromEnv: true };
    return { name: 'CHROME_PATH', path: env, fromEnv: true, missing: true };
  }
  for (const c of browserCandidates()) if (existsSync(c.path)) return c;
  return null;
}

// ---------------------------------------------------------------- small helpers

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Resolves with the promise's value, or with `fallback` after `ms`; the timer never outlives the promise.
function within(promise, ms, fallback) {
  let timer;
  return Promise.race([
    promise.finally(() => clearTimeout(timer)),
    new Promise((r) => { timer = setTimeout(() => r(fallback), Math.max(0, ms)); }),
  ]);
}

function removeDirSync(dir) {
  for (let i = 0; i < 10; i++) {
    try { rmSync(dir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }); return true; } catch { /* Windows file locks: try again */ }
    const until = Date.now() + 150; while (Date.now() < until) { /* short wait */ }
  }
  return false;
}

async function removeDir(dir) {
  for (let i = 0; i < 20; i++) {
    try { rmSync(dir, { recursive: true, force: true, maxRetries: 2, retryDelay: 100 }); return true; } catch { await sleep(200); }
  }
  return false;
}

function exceptionText(d) {
  const first = (d.exception?.description || d.exception?.value || d.text || 'error').toString().split('\n')[0];
  return d.text && d.text !== 'Uncaught' && !first.includes(d.text.replace(/^Uncaught /, '')) ? `${d.text} ${first}` : first;
}

// ---------------------------------------------------------------- cleanup on exit, Ctrl+C and crashes

const live = new Set();
let hooked = false;
const onExit = () => { for (const b of live) b._killSync(); };
const onSignal = (sig) => { onExit(); process.exit(sig === 'SIGINT' ? 130 : sig === 'SIGHUP' ? 129 : 143); };
const signals = ['SIGINT', 'SIGTERM', 'SIGHUP'];

function track(b) {
  live.add(b);
  if (hooked) return;
  hooked = true;
  process.on('exit', onExit);
  process.on('uncaughtExceptionMonitor', onExit); // watches crashes without changing how Node reports them
  for (const s of signals) process.on(s, onSignal);
}

function untrack(b) {
  live.delete(b);
  if (live.size || !hooked) return;
  hooked = false;
  process.off('exit', onExit);
  process.off('uncaughtExceptionMonitor', onExit);
  for (const s of signals) process.off(s, onSignal);
}

// ---------------------------------------------------------------- the protocol connection

class Connection {
  #ws; #id = 0; #pending = new Map(); #sessions = new Map();
  closed = false;

  constructor(ws) {
    this.#ws = ws;
    ws.addEventListener('message', (ev) => this.#onMessage(ev.data));
    ws.addEventListener('close', () => this.#onClose());
    ws.addEventListener('error', () => this.#onClose());
  }

  static open(url, timeoutMs = 10000) {
    return new Promise((resolve, reject) => {
      let ws;
      try { ws = new WebSocket(url); } catch (e) { reject(new Error(`could not talk to the browser: ${e.message}`)); return; }
      const timer = setTimeout(() => { try { ws.close(); } catch { /* already gone */ } reject(new Error('the browser did not accept a connection within 10 s')); }, timeoutMs);
      ws.addEventListener('open', () => { clearTimeout(timer); resolve(new Connection(ws)); }, { once: true });
      ws.addEventListener('error', () => { clearTimeout(timer); reject(new Error('could not connect to the browser')); }, { once: true });
    });
  }

  onSession(sessionId, handler) { this.#sessions.set(sessionId || '', handler); }
  offSession(sessionId) { this.#sessions.delete(sessionId || ''); }

  send(method, params = {}, sessionId, timeoutMs = 30000) {
    if (this.closed) return Promise.reject(new Error(`the browser is closed (while sending ${method})`));
    const id = ++this.#id;
    const msg = { id, method, params };
    if (sessionId) msg.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.#pending.delete(id);
        reject(new Error(`the browser did not answer ${method} within ${Math.round(timeoutMs / 1000)} s`));
      }, timeoutMs);
      this.#pending.set(id, { resolve, reject, timer, method });
      try { this.#ws.send(JSON.stringify(msg)); } catch (e) { clearTimeout(timer); this.#pending.delete(id); reject(e); }
    });
  }

  #onMessage(data) {
    let msg;
    try { msg = JSON.parse(typeof data === 'string' ? data : Buffer.from(data).toString('utf8')); } catch { return; }
    if (msg.id !== undefined) {
      const p = this.#pending.get(msg.id);
      if (!p) return;
      this.#pending.delete(msg.id);
      clearTimeout(p.timer);
      if (msg.error) p.reject(new Error(`${p.method}: ${msg.error.message}${msg.error.data ? ` (${msg.error.data})` : ''}`));
      else p.resolve(msg.result);
      return;
    }
    const handler = this.#sessions.get(msg.sessionId || '');
    if (handler) { try { handler(msg.method, msg.params || {}); } catch { /* a listener's bug must not break the connection */ } }
  }

  #onClose() {
    if (this.closed) return;
    this.closed = true;
    for (const [, p] of this.#pending) { clearTimeout(p.timer); p.reject(new Error(`the browser closed before answering ${p.method}`)); }
    this.#pending.clear();
  }

  close() { try { this.#ws.close(); } catch { /* already closed */ } this.#onClose(); }
}

// ---------------------------------------------------------------- launching

export async function launch({ executablePath, timeout = 10000 } = {}) {
  if (typeof WebSocket === 'undefined') {
    throw new Error(`Screenshots need Node.js 22 or newer (it has a built-in WebSocket); this is ${process.versions.node}. Get it from https://nodejs.org`);
  }
  const found = executablePath ? { name: 'browser', path: executablePath } : findBrowser();
  if (!found) throw new Error(NO_BROWSER_MESSAGE);
  if (found.missing) throw new Error(`CHROME_PATH is set to "${found.path}", but there is no program there. Fix the path or unset CHROME_PATH.\n${NO_BROWSER_MESSAGE}`);

  const profile = mkdtempSync(join(tmpdir(), 'designkaro-browser-'));
  const args = [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', '--mute-audio',
    '--disable-extensions', '--disable-background-networking', '--disable-component-update', '--disable-sync',
  ];
  if (IS_MAC) args.push('--use-mock-keychain');
  if (process.platform === 'linux') {
    args.push('--disable-dev-shm-usage');
    if (typeof process.getuid === 'function' && process.getuid() === 0) args.push('--no-sandbox');
  }
  args.push('about:blank');

  let proc;
  try {
    proc = spawn(found.path, args, { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true });
  } catch (e) {
    removeDirSync(profile);
    throw new Error(`could not start the browser at ${found.path}: ${e.message}`);
  }
  const browser = new Browser(proc, profile, found);
  track(browser);
  try {
    const wsUrl = await browser._waitForPort(timeout);
    browser.cdp = await Connection.open(wsUrl, timeout);
    const v = await browser.cdp.send('Browser.getVersion', {}, undefined, timeout);
    browser.version = v.product;          // e.g. "HeadlessChrome/131.0.6778.85"
    browser.userAgent = v.userAgent;
  } catch (e) {
    await browser.close();
    throw e;
  }
  return browser;
}

class Browser {
  #closed = false;

  constructor(proc, profile, found) {
    this.proc = proc;
    this.profile = profile;
    this.executable = found.path;
    this.name = found.name;
    this.cdp = null;
    this.pages = new Set();
    this.stderr = '';
    this.spawnError = null;
    this.cookies = [];
    this.headers = null;
    this.recordAssets = false;
    proc.on('error', (e) => { this.spawnError = e; });
    proc.stderr?.on('data', (d) => { this.stderr = (this.stderr + d).slice(-3000); });
  }

  get pid() { return this.proc.pid; }

  async _waitForPort(timeout) {
    const file = join(this.profile, 'DevToolsActivePort');
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      if (this.spawnError) throw new Error(`could not start the browser at ${this.executable}: ${this.spawnError.message}`);
      if (this.proc.exitCode !== null || this.proc.signalCode !== null) {
        const tail = this.stderr.trim().split('\n').slice(-4).join('\n');
        throw new Error(`the browser at ${this.executable} stopped right after starting${tail ? `:\n${tail}` : ''}`);
      }
      try {
        const [port, path] = readFileSync(file, 'utf8').split(/\r?\n/);
        if (port && path) return `ws://127.0.0.1:${port.trim()}${path.trim()}`;
      } catch { /* not written yet */ }
      await sleep(50);
    }
    throw new Error(`the browser at ${this.executable} did not start within ${Math.round(timeout / 1000)} s`);
  }

  // A desktop user agent without "HeadlessChrome" (some sites refuse it), and a phone one for mobile pages.
  #agents() {
    const ua = (this.userAgent || '').replace('HeadlessChrome', 'Chrome');
    const ver = /Chrome\/([\d.]+)/.exec(ua)?.[1] || '120.0.0.0';
    return {
      desktop: ua,
      mobile: `Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${ver} Mobile Safari/537.36`,
    };
  }

  async newPage({ width = 1440, height = 900, deviceScaleFactor = 1, reducedMotion = false, javaScript = true, mobile = false, colorScheme = null } = {}) {
    if (this.#closed) throw new Error('the browser is already closed');
    const cdp = this.cdp;
    // Each page gets its own browser context: no shared cache, cookies or storage, like a first visit.
    const { browserContextId } = await cdp.send('Target.createBrowserContext', { disposeOnDetach: true });
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
    const page = new Page(this, { targetId, sessionId, browserContextId, width, height });
    cdp.onSession(sessionId, (method, params) => page._onEvent(method, params));
    this.pages.add(page);
    try {
      await Promise.all([
        page.send('Page.enable'), page.send('Runtime.enable'), page.send('Network.enable'), page.send('Log.enable'),
      ]);
      await page.send('Emulation.setDeviceMetricsOverride', {
        width, height, deviceScaleFactor, mobile, screenWidth: width, screenHeight: height,
      });
      if (mobile) await page.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      const agents = this.#agents();
      if (agents.desktop) {
        await page.send('Emulation.setUserAgentOverride', { userAgent: mobile ? agents.mobile : agents.desktop });
      }
      await page.send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: reducedMotion ? 'reduce' : 'no-preference' },
          ...(colorScheme ? [{ name: 'prefers-color-scheme', value: colorScheme }] : [])],
      });
      if (!javaScript) await page.send('Emulation.setScriptExecutionDisabled', { value: true });
      if (this.headers && Object.keys(this.headers).length) await page.send('Network.setExtraHTTPHeaders', { headers: this.headers });
    } catch (e) {
      await page.close();
      throw e;
    }
    return page;
  }

  async close() {
    if (this.#closed) return;
    this.#closed = true;
    for (const p of [...this.pages]) await within(p.close().catch(() => {}), 2000);
    if (this.cdp && !this.cdp.closed) await within(this.cdp.send('Browser.close', {}, undefined, 3000).catch(() => {}), 3000);
    const exited = () => this.proc.exitCode !== null || this.proc.signalCode !== null;
    if (!exited()) await within(new Promise((r) => this.proc.once('exit', r)), 3000);
    if (!exited()) {
      this.#kill();
      await within(new Promise((r) => this.proc.once('exit', r)), 3000);
    }
    this.cdp?.close();
    this.proc.stderr?.destroy();
    await removeDir(this.profile);
    untrack(this);
  }

  #kill() {
    if (!this.proc.pid) return;
    if (IS_WIN) spawnSync('taskkill', ['/pid', String(this.proc.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
    else { try { this.proc.kill('SIGKILL'); } catch { /* already gone */ } }
  }

  // Used on exit, Ctrl+C and crashes, where nothing asynchronous can run any more.
  _killSync() {
    if (this.proc.exitCode === null && this.proc.signalCode === null) this.#kill();
    // Give the browser a moment to let go of its profile files (Windows locks them while it runs).
    const until = Date.now() + 300; while (Date.now() < until && this.proc.exitCode === null) { /* wait */ }
    removeDirSync(this.profile);
  }
}

// ---------------------------------------------------------------- pages

// Request types that may stay open for a long time and must not hold up "the network is quiet".
const LONG_LIVED = new Set(['EventSource', 'WebSocket', 'Media']);

// CSS and JS responses (browser.recordAssets): by resource type, or by MIME type for preloads.
function assetKind(type, mime, url) {
  if (!/^https?:/i.test(url || '')) return null;
  if (type === 'Stylesheet') return 'stylesheet';
  if (type === 'Script') return 'script';
  if (type === 'Other' && /^text\/css\b/i.test(mime || '')) return 'stylesheet';
  if (type === 'Other' && /javascript|ecmascript/i.test(mime || '')) return 'script';
  return null;
}
const CACHE_HEADERS = ['cache-control', 'etag', 'last-modified', 'expires', 'date'];

class Page {
  #byId = new Map();
  #inflight = new Set();
  #lastActivity = Date.now();
  #waiters = new Map();
  #closed = false;
  #assets = new Map();
  #bodies = [];
  #fromCache = new Set();

  constructor(browser, { targetId, sessionId, browserContextId, width, height }) {
    this.browser = browser;
    this.targetId = targetId;
    this.sessionId = sessionId;
    this.browserContextId = browserContextId;
    this.viewport = { width, height };
    this.url = 'about:blank';
    this.consoleErrors = [];
    this.failedRequests = [];
    this.requests = [];
    this.loadTimedOut = false;
  }

  send(method, params = {}, timeoutMs) {
    return this.browser.cdp.send(method, params, this.sessionId, timeoutMs);
  }

  _onEvent(method, p) {
    const waiters = this.#waiters.get(method);
    if (waiters) { this.#waiters.delete(method); for (const w of waiters) w(p); }
    switch (method) {
      case 'Network.requestWillBeSent': {
        if (p.redirectResponse) {
          const prev = this.#byId.get(p.requestId);
          if (prev) prev.status = p.redirectResponse.status;
        }
        const req = { url: p.request.url, type: p.type || 'Other', status: null, bytes: 0 };
        this.#byId.set(p.requestId, req);
        this.requests.push(req);
        if (!LONG_LIVED.has(req.type)) this.#inflight.add(p.requestId);
        this.#lastActivity = Date.now();
        break;
      }
      case 'Network.responseReceived': {
        const req = this.#byId.get(p.requestId);
        const status = p.response?.status;
        if (req) { req.status = status; req.mimeType = p.response.mimeType; }
        if (status >= 400) this.failedRequests.push({ url: p.response.url, status, reason: p.response.statusText || `HTTP ${status}`, type: p.type || req?.type });
        const kind = this.browser.recordAssets && assetKind(p.type, p.response?.mimeType, p.response?.url);
        if (kind) {
          const raw = p.response.headers || {};
          const headers = {};
          for (const [k, v] of Object.entries(raw)) if (CACHE_HEADERS.includes(k.toLowerCase())) headers[k.toLowerCase()] = String(v);
          const cache = p.response.fromDiskCache ? 'disk' : this.#fromCache.has(p.requestId) ? 'memory' : null;
          this.#assets.set(p.requestId, { url: p.response.url, type: kind, status, headers, sha256: null, size: null, cache });
        }
        break;
      }
      case 'Network.requestServedFromCache':
        this.#fromCache.add(p.requestId);
        break;
      case 'Network.loadingFinished': {
        const req = this.#byId.get(p.requestId);
        if (req) req.bytes = p.encodedDataLength || 0;
        this.#inflight.delete(p.requestId);
        this.#lastActivity = Date.now();
        const asset = this.#assets.get(p.requestId);
        if (asset) {
          // Read the body now: the browser may drop it from its buffer later on a heavy page.
          this.#bodies.push(this.send('Network.getResponseBody', { requestId: p.requestId }, 15000).then((b) => {
            const buf = Buffer.from(b.body || '', b.base64Encoded ? 'base64' : 'utf8');
            asset.sha256 = createHash('sha256').update(buf).digest('hex');
            asset.size = buf.length;
          }).catch(() => {}));
        }
        break;
      }
      case 'Network.loadingFailed': {
        const req = this.#byId.get(p.requestId);
        this.#inflight.delete(p.requestId);
        this.#lastActivity = Date.now();
        // Cancelled and aborted requests (a video changing its range, a navigation) are not failures.
        if (p.canceled || p.errorText === 'net::ERR_ABORTED') break;
        this.failedRequests.push({ url: req?.url || '', status: 0, reason: p.blockedReason ? `blocked: ${p.blockedReason}` : p.errorText, type: p.type || req?.type });
        break;
      }
      case 'Runtime.exceptionThrown': {
        const d = p.exceptionDetails || {};
        this.consoleErrors.push({ text: exceptionText(d), url: d.url || d.stackTrace?.callFrames?.[0]?.url || '', line: (d.lineNumber ?? -1) + 1 });
        break;
      }
      case 'Runtime.consoleAPICalled': {
        if (p.type !== 'error' && p.type !== 'assert') break;
        const text = (p.args || []).map((a) => (a.value !== undefined ? String(a.value) : a.description || a.type)).join(' ');
        const f = p.stackTrace?.callFrames?.[0];
        this.consoleErrors.push({ text: text || 'console.error', url: f?.url || '', line: f ? f.lineNumber + 1 : 0 });
        break;
      }
      case 'Log.entryAdded': {
        const e = p.entry || {};
        // Network errors are already in failedRequests; console calls arrive through Runtime.
        if (e.level !== 'error' || e.source === 'network' || e.source === 'console-api') break;
        this.consoleErrors.push({ text: e.text, url: e.url || '', line: e.lineNumber != null ? e.lineNumber + 1 : 0 });
        break;
      }
      case 'Page.javascriptDialogOpening':
        // alert(), confirm() and "leave this page?" would block the page for ever; answer them.
        this.send('Page.handleJavaScriptDialog', { accept: true }).catch(() => {});
        break;
      default:
    }
  }

  #once(method) {
    let resolve;
    const promise = new Promise((r) => { resolve = r; });
    const list = this.#waiters.get(method) || [];
    list.push(resolve);
    this.#waiters.set(method, list);
    return { promise, cancel: () => { const l = this.#waiters.get(method); if (l) this.#waiters.set(method, l.filter((f) => f !== resolve)); } };
  }

  // Waits until no request has started or finished for `quietMs`, or until `capMs` has passed.
  async waitForQuiet(quietMs = 500, capMs = 5000) {
    const deadline = Date.now() + capMs;
    while (Date.now() < deadline) {
      if (this.#inflight.size === 0 && Date.now() - this.#lastActivity >= quietMs) return true;
      await sleep(Math.min(50, Math.max(1, deadline - Date.now())));
    }
    return false;
  }

  async goto(url, { timeout = 10000 } = {}) {
    this.#reset(url);
    const cookies = this.browser.cookies || [];
    if (cookies.length && /^https?:/i.test(url)) {
      // Set for this address (its host, every path) before the first request goes out.
      await this.send('Network.setCookies', { cookies: cookies.map(({ name, value }) => ({ name, value, url, path: '/' })) })
        .catch((e) => { throw new Error(`could not set the cookies for ${url}: ${e.message}`); });
    }
    return this.#load(url, timeout, 'Page.navigate', { url });
  }

  // A normal reload, as when someone presses F5 on a page they have open (not a hard reload).
  async reload({ timeout = 10000 } = {}) {
    this.#reset(this.url);
    return this.#load(this.url, timeout, 'Page.reload', { ignoreCache: false });
  }

  #reset(url) {
    this.consoleErrors = [];
    this.failedRequests = [];
    this.requests = [];
    this.#byId.clear();
    this.#inflight.clear();
    this.#assets.clear();
    this.#bodies = [];
    this.#fromCache.clear();
    this.#lastActivity = Date.now();
    this.loadTimedOut = false;
    this.url = url;
  }

  async #load(url, timeout, method, params) {
    const start = Date.now();
    const left = () => Math.max(0, timeout - (Date.now() - start));
    const loaded = this.#once('Page.loadEventFired');
    let nav;
    try {
      nav = await this.send(method, params, timeout);
    } catch (e) {
      loaded.cancel();
      const why = /did not answer Page\.(navigate|reload)/.test(e.message)
        ? `it did not start loading within ${Math.round(timeout / 1000)} s (check the address, that the site is up and that this computer is online)`
        : e.message;
      throw new Error(`could not open ${url}: ${why}`);
    }
    if (nav?.errorText) { loaded.cancel(); throw new Error(`could not open ${url}: ${nav.errorText}`); }
    // A change of #fragment alone stays in the same document: there is no load event to wait for.
    const sameDocument = method === 'Page.navigate' && !nav?.loaderId;
    const gotLoad = sameDocument || await within(loaded.promise.then(() => true), left(), false);
    loaded.cancel();
    const quiet = await this.waitForQuiet(500, left());
    // A single-page app draws a #route after load, often after fetching its data: give it a moment.
    let route = false;
    try { route = new URL(url).hash.length > 1; } catch { /* not a full address */ }
    if (route && left() > 0) {
      await sleep(Math.min(300, left()));
      await this.waitForQuiet(400, left());
    }
    // Text drawn before the web fonts arrive would make screenshots and measurements wrong.
    if (left() > 0) {
      await within(this.evaluate('document.fonts ? document.fonts.ready.then(() => true) : true').catch(() => false), Math.min(left(), 3000), false);
    }
    this.loadTimedOut = !gotLoad || !quiet;
    return { loaded: gotLoad, quiet, ms: Date.now() - start };
  }

  async evaluate(fn, ...args) {
    let res;
    if (typeof fn === 'function') {
      const g = await this.send('Runtime.evaluate', { expression: 'globalThis', objectGroup: 'designkaro' });
      res = await this.send('Runtime.callFunctionOn', {
        functionDeclaration: fn.toString(),
        objectId: g.result.objectId,
        arguments: args.map((v) => (v === undefined ? {} : { value: v })),
        returnByValue: true, awaitPromise: true, userGesture: true,
      });
      this.send('Runtime.releaseObjectGroup', { objectGroup: 'designkaro' }).catch(() => {});
    } else {
      res = await this.send('Runtime.evaluate', { expression: String(fn), returnByValue: true, awaitPromise: true, userGesture: true });
    }
    if (res.exceptionDetails) throw new Error(`script in the page failed: ${exceptionText(res.exceptionDetails)}`);
    return res.result?.value;
  }

  // The CSS and JS this page loaded since goto (browser.recordAssets), once their bodies are hashed.
  // `cache` is 'disk' or 'memory' when the browser used its saved copy, null when it came from the server.
  async assets(capMs = 10000) {
    await within(Promise.allSettled(this.#bodies), capMs);
    const page = await this.evaluate('location.href').catch(() => this.url);
    return { page, assets: [...this.#assets.values()].map((a) => ({ ...a, headers: { ...a.headers } })) };
  }

  async scrollTo(y) {
    return this.evaluate((top) => {
      window.scrollTo({ top, left: 0, behavior: 'instant' });
      return window.scrollY;
    }, y);
  }

  // A real mouse click (left button) at a point in the window, in CSS pixels.
  async click(x, y) {
    await this.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await this.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
    await this.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
  }

  // A real turn of the mouse wheel at a point in the window (deltaY in CSS pixels, down is positive).
  async wheel(x, y, deltaY) {
    await this.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY });
  }

  // A real key press. Only the keys the checks need: Tab, Shift+Tab, Enter, Escape, Page Down.
  async press(key, { shift = false } = {}) {
    const codes = { Tab: 9, Enter: 13, Escape: 27, PageDown: 34 };
    const base = { key, code: key, windowsVirtualKeyCode: codes[key], nativeVirtualKeyCode: codes[key], modifiers: shift ? 8 : 0 };
    if (shift) await this.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16, modifiers: 8 });
    await this.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...base, ...(key === 'Enter' ? { text: '\r' } : {}) });
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
    if (shift) await this.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Shift', code: 'ShiftLeft', windowsVirtualKeyCode: 16, modifiers: 0 });
  }

  // Saves a PNG. A full-page picture is capped at 16,384 px tall (browsers cannot draw more at once).
  // `clip` ({ x, y, width, height, scale }, page pixels) saves just that part, scaled by `scale`.
  async screenshot(path, { fullPage = false, clip = null } = {}) {
    const MAX = 16384;
    const params = { format: 'png' };
    const m = await this.send('Page.getLayoutMetrics');
    const vp = m.cssLayoutViewport || m.layoutViewport;
    let width = vp.clientWidth;
    let height = vp.clientHeight;
    let clipped = false;
    if (fullPage) {
      const size = m.cssContentSize || m.contentSize;
      width = Math.min(MAX, Math.ceil(Math.max(vp.clientWidth, size.width)));
      height = Math.ceil(size.height);
      if (height > MAX) { height = MAX; clipped = true; }
      params.clip = { x: 0, y: 0, width, height, scale: 1 };
      params.captureBeyondViewport = true;
    } else if (clip) {
      params.clip = { scale: 1, ...clip };
      width = Math.round(clip.width * params.clip.scale);
      height = Math.round(clip.height * params.clip.scale);
    }
    const { data } = await this.send('Page.captureScreenshot', params, 60000);
    const png = Buffer.from(data, 'base64');
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, png);
    // The picture's real size (a phone page wider than the screen is drawn zoomed out, for example).
    if (png.length > 24 && png.toString('ascii', 12, 16) === 'IHDR') { width = png.readUInt32BE(16); height = png.readUInt32BE(20); }
    return { path, width, height, clipped };
  }

  async close() {
    if (this.#closed) return;
    this.#closed = true;
    const cdp = this.browser.cdp;
    this.browser.pages.delete(this);
    if (!cdp || cdp.closed) return;
    await cdp.send('Target.closeTarget', { targetId: this.targetId }, undefined, 5000).catch(() => {});
    await cdp.send('Target.disposeBrowserContext', { browserContextId: this.browserContextId }, undefined, 5000).catch(() => {});
    cdp.offSession(this.sessionId);
  }
}
