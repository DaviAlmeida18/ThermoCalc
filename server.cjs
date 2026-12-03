const http = require('node:http');
const https = require('node:https');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

const port = Number(process.env.PORT || 3000);
const root = path.join(__dirname, 'dist');
const pvgisHost = 're.jrc.ec.europa.eu';
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2'
};

function proxyPvgis(req, res, requestUrl) {
  const targetPath = `/api/v5_2${requestUrl.pathname.slice('/api/pvgis'.length)}${requestUrl.search}`;
  const upstream = https.request({ hostname: pvgisHost, path: targetPath, method: 'GET', headers: { accept: 'application/json', 'user-agent': 'ThermoCalc/1.0' } }, (upstreamRes) => {
    res.writeHead(upstreamRes.statusCode || 502, { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*' });
    upstreamRes.pipe(res);
  });
  upstream.on('error', (error) => { if (!res.headersSent) res.writeHead(502, { 'content-type': 'application/json; charset=utf-8' }); res.end(JSON.stringify({ error: `PVGIS indisponível: ${error.message}` })); });
  upstream.end();
}

function serveFile(res, filePath) {
  fs.readFile(filePath, (error, data) => {
    if (error) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'content-type': mime[path.extname(filePath).toLowerCase()] || 'application/octet-stream', 'cache-control': path.basename(filePath) === 'index.html' ? 'no-cache' : 'public, max-age=31536000' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const requestUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  if (requestUrl.pathname === '/healthz') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, service: 'thermocalc' })); return; }
  if (requestUrl.pathname.startsWith('/api/pvgis/')) { proxyPvgis(req, res, requestUrl); return; }
  let relative = decodeURIComponent(requestUrl.pathname);
  if (relative === '/') relative = '/index.html';
  const candidate = path.resolve(root, `.${relative}`);
  if (!candidate.startsWith(`${root}${path.sep}`)) { res.writeHead(400); res.end('Bad request'); return; }
  fs.stat(candidate, (error, info) => {
    if (!error && info.isFile()) { serveFile(res, candidate); return; }
    serveFile(res, path.join(root, 'index.html'));
  });
});

server.listen(port, '0.0.0.0', () => console.log(`ThermoCalc listening on port ${port}`));
