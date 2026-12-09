// Lembar kontak dari urutan frame screencast: node scripts/sheet.mjs <dir> <prefix> <out.png> [kolom=5] [jumlah=20] [lebar sel=320]
// Memilih frame merata menurut cap waktu di nama berkas dan menulis cap waktu (ms) di tiap sel.
import sharp from 'sharp';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
const [dir, prefix, out, cols = 5, n = 20, cw = 320] = process.argv.slice(2);
const files = (await readdir(dir)).filter(f => f.startsWith(prefix) && f.endsWith('.png')).sort();
const ts = files.map(f => +f.slice(prefix.length).replace(/\D/g, ''));
const t0 = ts[0], t1 = ts[ts.length - 1], pick = [];
for (let i = 0; i < +n; i++) { const t = t0 + (t1 - t0) * i / (+n - 1); let b = 0; ts.forEach((v, k) => { if (Math.abs(v - t) < Math.abs(ts[b] - t)) b = k; }); if (!pick.includes(b)) pick.push(b); }
const meta = await sharp(path.join(dir, files[0])).metadata(), ch = Math.round(+cw * meta.height / meta.width);
const rows = Math.ceil(pick.length / +cols), comp = [];
for (const [i, k] of pick.entries()) {
  const x = (i % +cols) * +cw, y = Math.floor(i / +cols) * (ch + 22);
  comp.push({ input: await sharp(path.join(dir, files[k])).resize(+cw).toBuffer(), left: x, top: y + 22 });
  comp.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="22"><text x="6" y="16" font-family="Helvetica" font-size="13" fill="#3D272B">${ts[k] - t0} ms</text></svg>`), left: x, top: y });
}
await sharp({ create: { width: +cols * +cw, height: rows * (ch + 22), channels: 3, background: '#fff' } }).composite(comp).png().toFile(out);
console.log(out, pick.length, 'frames');
