import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 4040;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

const ROUTE_FILES = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/archive', 'archive/index.html'],
  ['/archive/', 'archive/index.html'],
  ['/archive/index.html', 'archive/index.html'],
  ['/manual', 'manual/index.html'],
  ['/manual/', 'manual/index.html'],
  ['/manual/index.html', 'manual/index.html'],
]);

const STATIC_FILES = new Set([
  '/styles.css',
  '/app.js',
  '/sw.js',
  '/favicon.svg',
  '/favicon.ico',
  '/manifest.webmanifest',
]);

async function sendFile(res, statusCode, relPath) {
  const fullPath = path.join(__dirname, relPath);
  const ext = path.extname(relPath);
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const body = await fs.readFile(fullPath);

  const headers = {
    'Content-Type': contentType,
    'Content-Length': body.byteLength,
    'X-Content-Type-Options': 'nosniff',
  };
  if (relPath === 'sw.js') {
    headers['Cache-Control'] = 'no-cache';
  }
  res.writeHead(statusCode, headers);
  res.end(body);
}

export function createAppServer() {
  return http.createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      const pathname = decodeURIComponent(reqUrl.pathname);

      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Method Not Allowed');
        return;
      }

      if (ROUTE_FILES.has(pathname)) {
        await sendFile(res, 200, ROUTE_FILES.get(pathname));
        return;
      }

      if (STATIC_FILES.has(pathname)) {
        await sendFile(res, 200, pathname.slice(1));
        return;
      }

      // Every unknown shallow or nested path serves 404.html with true HTTP 404 status.
      await sendFile(res, 404, '404.html');
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`Server error: ${err instanceof Error ? err.message : 'unknown'}`);
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createAppServer();
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`Insert Disk 404 running at http://127.0.0.1:${PORT}`);
  });
}
