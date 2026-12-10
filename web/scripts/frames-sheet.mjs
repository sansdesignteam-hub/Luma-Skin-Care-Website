// Lembar kontak frame bernama (urut nama berkas), label = nama tahap: node scripts/frames-sheet.mjs <dir> <prefix> <out.png> [kolom=4] [lebar sel=360]
// Opsional --ref=<berkas,...>: gambar acuan diletakkan di baris pertama.
import sharp from 'sharp';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
const pos = process.argv.slice(2).filter(a => !a.startsWith('--'));
const refs = ((process.argv.find(a => a.startsWith('--ref=')) || '').slice(6)).split(',').filter(Boolean);
const [dir, prefix, out, cols = 4, cw = 360] = pos;
const files = (await readdir(dir)).filter(f => f.startsWith(prefix) && f.endsWith('.png')).sort();
const items = [...refs.map(r => ({ file: r, label: 'acuan ' + path.basename(r).slice(0, 2) })), ...files.map(f => ({ file: path.join(dir, f), label: f.slice(prefix.length).replace(/^-|\.png$/g, '') }))];
const C = +cols, W = +cw, comp = [];
let y = 0, rowH = 0;
for (const [i, it] of items.entries()) {
  const img = sharp(it.file).resize(W), buf = await img.toBuffer(), m = await sharp(buf).metadata();
  const x = (i % C) * W;
  if (i % C === 0 && i) { y += rowH; rowH = 0; }
  rowH = Math.max(rowH, m.height + 24);
  comp.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="24"><text x="6" y="17" font-family="Helvetica" font-size="14" fill="#3D272B">${it.label}</text></svg>`), left: x, top: y });
  comp.push({ input: buf, left: x, top: y + 24 });
}
await sharp({ create: { width: C * W, height: y + rowH, channels: 3, background: '#fff' } }).composite(comp).png().toFile(out);
console.log(out, items.length, 'sel');
