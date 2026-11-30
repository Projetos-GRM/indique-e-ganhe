import http from 'node:http';
import { readFile } from 'node:fs/promises';

const root = new URL('./dist/', import.meta.url);
const types = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', svg: 'image/svg+xml', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', ttf: 'font/ttf', webm: 'video/webm' };
const port = Number(process.env.PORT || 4176);
const server = http.createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (path === '/' || path === '/indique') {
    res.writeHead(302, { Location: '/indique/' }).end();
    return;
  }
  const file = path.slice('/indique/'.length) || 'index.html';
  const valid = ['index.html', 'administracao.html'].includes(file) || /^assets\/[a-z0-9-]+\.[a-z0-9]+$/i.test(file);
  if (!path.startsWith('/indique/') || !valid || !['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(404).end();
    return;
  }
  try {
    const data = await readFile(new URL(file, root));
    res.writeHead(200, { 'Content-Type': types[file.split('.').pop()] || 'application/octet-stream', 'Content-Length': data.length, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch { res.writeHead(404).end(); }
});
server.listen(port, '127.0.0.1', () => console.log('Prévia local em http://127.0.0.1:' + port + '/indique/'));
