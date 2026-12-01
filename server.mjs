import http from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = await realpath(fileURLToPath(new URL('./dist/', import.meta.url)));
const port = Number(process.env.PORT || 8080);
const host = process.env.HOST || '127.0.0.1';
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer from 1 to 65535.');

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf'
};
const inside = path => {
  const fromRoot = relative(root, path);
  return fromRoot !== '..' && !fromRoot.startsWith('..' + sep) && !fromRoot.startsWith(sep);
};

const server = http.createServer(async (request, response) => {
  const send = (status, message) => {
    response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(request.method === 'HEAD' ? undefined : message);
  };
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD');
    return send(405, 'Method not allowed');
  }
  try {
    // Decode the original path once, before resolving it, so encoded traversal is checked too.
    const pathname = decodeURIComponent((request.url || '/').split('?')[0]);
    if (!pathname.startsWith('/') || pathname.includes('\0') || pathname.includes('\\')) return send(400, 'Invalid path');
    let path = resolve(root, '.' + pathname);
    if (!inside(path)) return send(403, 'Forbidden');
    if ((await stat(path)).isDirectory()) path = join(path, 'index.html');
    path = await realpath(path);
    if (!inside(path)) return send(403, 'Forbidden');
    const metadata = await stat(path);
    if (!metadata.isFile()) return send(404, 'Not found');
    const contents = request.method === 'HEAD' ? null : await readFile(path);
    response.writeHead(200, {
      'Content-Type': mime[extname(path).toLowerCase()] || 'application/octet-stream',
      'Content-Length': metadata.size,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    response.end(contents);
  } catch (error) {
    if (error instanceof URIError) return send(400, 'Invalid path');
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return send(404, 'Not found');
    if (error.code === 'EACCES') return send(403, 'Forbidden');
    console.error('Static file request failed:', error.message);
    send(500, 'Server error');
  }
});
server.listen(port, host, () => console.log(`Chroma is running at http://${host}:${port}`));
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
