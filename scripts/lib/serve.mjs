// A tiny static file server for local pages: fonts, modules and fetches work the same as on a real
// host (file:// does not). Listens on 127.0.0.1 only, on a free port.
//
//   const { url, close } = await serve('/path/to/site');   // url = 'http://127.0.0.1:54321/'
//   ...
//   await close();

import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { resolve, relative, isAbsolute, extname, join, sep } from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.map': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.webmanifest': 'application/manifest+json',
};

export function contentType(file) {
  return TYPES[extname(file).toLowerCase()] || 'application/octet-stream';
}

function statOrNull(p) { try { return statSync(p); } catch { return null; } }

// "bytes=0-99", "bytes=100-", "bytes=-100" -> { start, end } | 'bad' | null (no usable range: send it all)
export function parseRange(header, size) {
  if (!header) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m) return null; // several ranges or another unit: answer with the whole file
  let start; let end;
  if (m[1] === '' && m[2] === '') return 'bad';
  if (m[1] === '') { const n = Number(m[2]); if (n === 0) return 'bad'; start = Math.max(0, size - n); end = size - 1; }
  else { start = Number(m[1]); end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1); }
  if (start >= size || start > end) return 'bad';
  return { start, end };
}

export function serve(root, { port = 0 } = {}) {
  const base = resolve(root);
  const server = createServer((req, res) => {
    const send = (status, text, headers = {}) => {
      res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
      res.end(req.method === 'HEAD' ? undefined : text);
    };
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, 'Method not allowed', { Allow: 'GET, HEAD' });

    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { return send(400, 'Bad request'); }
    if (pathname.includes('\0')) return send(400, 'Bad request');

    // Never serve anything outside the folder, however the path is written (.., %2e%2e, %2f, backslashes).
    let file = resolve(join(base, pathname.split('/').join(sep)));
    const rel = relative(base, file);
    if (rel.startsWith('..') || isAbsolute(rel)) return send(404, 'Not found');

    let st = statOrNull(file);
    if (st?.isDirectory()) {
      if (!pathname.endsWith('/')) {
        const u = new URL(req.url, 'http://localhost');
        return send(301, 'Moved', { Location: `${u.pathname}/${u.search}` });
      }
      file = join(file, 'index.html');
      st = statOrNull(file);
    }
    if (!st || !st.isFile()) return send(404, `Not found: ${pathname}`);

    const headers = { 'Content-Type': contentType(file), 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store', 'Last-Modified': st.mtime.toUTCString() };
    const range = parseRange(req.headers.range, st.size);
    if (range === 'bad') return send(416, 'Range not satisfiable', { 'Content-Range': `bytes */${st.size}` });
    if (range) {
      res.writeHead(206, { ...headers, 'Content-Range': `bytes ${range.start}-${range.end}/${st.size}`, 'Content-Length': range.end - range.start + 1 });
      if (req.method === 'HEAD') return res.end();
      return createReadStream(file, range).on('error', () => res.destroy()).pipe(res);
    }
    res.writeHead(200, { ...headers, 'Content-Length': st.size });
    if (req.method === 'HEAD') return res.end();
    createReadStream(file).on('error', () => res.destroy()).pipe(res);
  });

  return new Promise((resolveServer, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      const { port: p } = server.address();
      resolveServer({
        url: `http://127.0.0.1:${p}/`,
        port: p,
        root: base,
        close: () => new Promise((r) => {
          server.closeAllConnections?.();
          server.close(() => r());
        }),
      });
    });
  });
}
