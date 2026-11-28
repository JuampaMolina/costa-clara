/**
 * Sirve `dist/costa-clara/browser` para Lighthouse CI y pruebas locales.
 * SPA fallback a index.html, sin dependencias externas.
 *
 * Uso: node scripts/serve-dist.mjs
 */

import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { createGzip } from 'node:zlib';

const ROOT = resolve(import.meta.dirname, '..', 'dist/costa-clara/browser');
const PORT = Number(process.env['PORT'] ?? 4300);
const HOST = process.env['HOST'] ?? '127.0.0.1';

const MIME = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
};

function fileFor(urlPath) {
  const normalized = normalize(decodeURIComponent(urlPath)).replace(/^([/\\])+/, '');
  const candidate = resolve(ROOT, normalized);

  if (!candidate.startsWith(ROOT + sep) && candidate !== ROOT) return null;
  if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  return join(ROOT, 'index.html');
}

const server = createServer((request, response) => {
  const urlPath = new URL(request.url ?? '/', 'http://localhost').pathname;
  const file = fileFor(urlPath);

  if (!file) {
    response.writeHead(403, { 'Content-Type': 'text/plain' });
    response.end('Forbidden');
    return;
  }

  const type = MIME[extname(file)] ?? 'application/octet-stream';
  const compressible = /^(text\/|application\/(json|xml|manifest\+json)|image\/svg\+xml)/.test(type);
  const acceptsGzip = (request.headers['accept-encoding'] ?? '').includes('gzip');
  const headers = {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    Vary: 'Accept-Encoding',
  };

  if (compressible && acceptsGzip) {
    headers['Content-Encoding'] = 'gzip';
    response.writeHead(200, headers);
    createReadStream(file).pipe(createGzip()).pipe(response);
    return;
  }

  response.writeHead(200, headers);
  createReadStream(file).pipe(response);
});

server.listen(PORT, HOST, () => {
  console.log(`Lighthouse static server ready at http://${HOST}:${PORT}`);
});
