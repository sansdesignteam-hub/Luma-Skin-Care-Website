// D-110 L-31: keluaran 2× (960 px; kotak tampil tetap, ukuran dari width/height atribut dan CSS). D-108: gambar diam karton tertutup (public/img/outro/carton-{id}.avif|webp), dirender mesin yang sama dengan 3D-nya (set3d.js),
// jadi pertukaran gambar diam ↔ 3D tidak bergeser. Kotak gambar: BOX di src/outro/data.ts. Pakai: node scripts/d108-stills.mjs
import { createServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { launch } from './d092-lib.mjs';
const WEB = path.resolve(import.meta.dirname, '..'), OUT = path.join(WEB, 'public/img/outro'), W = 480, H = 664, K = W / .17;
const DATA = fs.readFileSync(path.join(WEB, 'src/outro/data.ts'), 'utf8'), LINE = { az: +/az: (-?[\d.]+)/.exec(DATA)[1], el: +/el: (-?[\d.]+)/.exec(DATA)[1] }; // D-119: sudut barisan akhir
const TYPE = { '.js': 'text/javascript', '.json': 'application/json' };
const srv = createServer((q, r) => { const u = new URL(q.url, 'http://x').pathname, f = path.join(WEB, 'public', path.normalize(u)); if (u === '/') return r.setHeader('content-type', 'text/html').end('<body style="margin:0"><canvas style="display:block;width:600px;height:664px"></canvas>'); if (!fs.existsSync(f)) return r.writeHead(404).end(); r.setHeader('content-type', TYPE[path.extname(f)] || 'application/octet-stream'); r.end(fs.readFileSync(f)); }).listen(0);
await new Promise((r) => srv.once('listening', r));
fs.mkdirSync(OUT, { recursive: true });
const b = await launch(), p = await b.newPage();
await p.setViewport({ width: 600, height: H, deviceScaleFactor: 2 });
await p.goto(`http://localhost:${srv.address().port}/`);
await p.evaluate(async (L) => { window.LINE = L; const m = await import('/hero3d/set3d.js'); window.S = m.createSet({ canvas: document.querySelector('canvas'), assets: '/hero3d/webp/', light: '/hero3d/light/', cartons: '/hero3d/carton/', quality: m.QUALITY.desktop }); S.size(600, 664, 2); await S.ready; }, LINE);
for (const id of ['cleanser', 'toner', 'serum', 'moisturizer']) {
  const w = Math.round(W * (id === 'moisturizer' ? 1.2 : 1));
  await p.evaluate((id, x, y, k) => new Promise((r) => requestAnimationFrame(() => { S.draw([{ id, x, y, k, az: LINE.az, el: LINE.el, carton: { open: 0 } }]); requestAnimationFrame(r); })), id, w / 2, H * (1 - .035 / .235), K);
  const png = await p.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: w, height: H } });
  const img = sharp(png).resize({ width: w * 2, kernel: 'lanczos3' });
  const a = await img.clone().avif({ quality: 58, effort: 8 }).toFile(path.join(OUT, `carton-${id}.avif`)), c = await img.clone().webp({ quality: 80, effort: 6 }).toFile(path.join(OUT, `carton-${id}.webp`));
  console.log(id, w, 'avif', a.size, 'webp', c.size);
}
await b.close(); srv.close();
