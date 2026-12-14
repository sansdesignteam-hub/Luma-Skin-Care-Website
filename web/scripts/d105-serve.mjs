// D-105: server statis yang meniru Vercel untuk dist/: berkas dulu, lalu rewrites dari vercel.json, selain itu 404 (tidak ada
// cadangan SPA seperti `vite preview`). Pakai: node scripts/d105-serve.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
const ROOT = path.resolve(import.meta.dirname, '../dist'), PORT = +(process.argv[2] || 4185);
const { rewrites = [] } = JSON.parse(await readFile(path.resolve(import.meta.dirname, '../vercel.json'), 'utf8'));
const TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', avif: 'image/avif', png: 'image/png', woff2: 'font/woff2', mp4: 'video/mp4', webm: 'video/webm', glb: 'model/gltf-binary' };
const file = async (p) => { const f = path.join(ROOT, path.normalize(p)); if (!f.startsWith(ROOT)) return null; const s = await stat(f).catch(() => null); return s?.isFile() ? { f, size: s.size } : null; };
createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const hit = await file(url === '/' ? '/index.html' : url) ?? await (async () => { const r = rewrites.find((r) => r.source === url); return r && file(r.destination); })();
  if (!hit) { res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('404'); }
  const ext = path.extname(hit.f).slice(1), h = { 'content-type': TYPE[ext] || 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': ext === 'html' ? 'no-cache' : 'public, max-age=600' };
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (m) { const a = +(m[1] || 0), b = m[2] ? +m[2] : hit.size - 1; res.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${hit.size}`, 'content-length': b - a + 1 }); return createReadStream(hit.f, { start: a, end: b }).pipe(res); }
  if (['html', 'js', 'css'].includes(ext)) { const z = gzipSync(await readFile(hit.f)); res.writeHead(200, { ...h, 'content-encoding': 'gzip', 'content-length': z.length }); return res.end(z); }
  res.writeHead(200, { ...h, 'content-length': hit.size }); createReadStream(hit.f).pipe(res);
}).listen(PORT, () => console.log(`http://localhost:${PORT} (dist + vercel.json)`));
