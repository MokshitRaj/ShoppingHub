/* Production preview — serves the React build (with SPA fallback) and
   proxies /api requests to the backend on port 4001.
   Usage: npm run server   (terminal 1)  → API on :4001
          npm run preview  (terminal 2)  → site on :3001 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', 'build');
const port = Number(process.env.PREVIEW_PORT || 3001);
const API_PORT = Number(process.env.API_PORT || 4001);
const BASE_PATH = '/ShoppingHub'; // GitHub Pages subpath the build is compiled for

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.map': 'application/json',
  '.txt': 'text/plain',
  '.webmanifest': 'application/manifest+json',
};

const server = http.createServer((req, res) => {
  let urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

  /* Proxy API calls to the backend */
  if (urlPath === '/api' || urlPath.startsWith('/api/')) {
    const proxy = http.request(
      { host: 'localhost', port: API_PORT, path: req.url, method: req.method, headers: { ...req.headers, host: `localhost:${API_PORT}` } },
      (upstream) => {
        res.writeHead(upstream.statusCode || 502, upstream.headers);
        upstream.pipe(res);
      }
    );
    proxy.on('error', () => {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'API server not running. Start it with: npm run server' }));
    });
    req.pipe(proxy);
    return;
  }

  /* Strip the GitHub Pages base path */
  if (urlPath.startsWith(BASE_PATH)) urlPath = urlPath.slice(BASE_PATH.length) || '/';

  /* Bare domain → straight into the app (nicer for sharing) */
  if (urlPath === '/') {
    res.writeHead(302, { Location: `${BASE_PATH}/` });
    return res.end();
  }

  if (urlPath.endsWith('/')) urlPath += 'index.html';

  let filePath = path.normalize(path.join(root, urlPath));
  if (!filePath.startsWith(root)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, st) => {
    // SPA fallback: unknown paths serve index.html
    if (err || !st.isFile()) filePath = path.join(root, 'index.html');
    const ext = path.extname(filePath).toLowerCase();
    res.setHeader('Content-Type', types[ext] || 'application/octet-stream');
    res.setHeader('Cache-Control', ext === '.html' ? 'no-cache' : 'public, max-age=3600');
    fs.createReadStream(filePath)
      .on('error', () => {
        res.writeHead(404);
        res.end('Not found');
      })
      .pipe(res);
  });
});

server.listen(port, () => {
  console.log(`Preview: http://localhost:${port}${BASE_PATH}/ (API proxied to :${API_PORT})`);
});
