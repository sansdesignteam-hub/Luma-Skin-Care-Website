// Bobot optik thumbnail dok (D-051). Untuk tiap thumbnail 3D (public/img/thumb/<id>.webp):
// jumlah piksel produk (alpha) dikali kontras luminansnya terhadap cakram #F8F1E7, diskalakan ke tinggi kotak produk 36 px.
// Angka ini disalin ke WEIGHT di src/hero/products.ts; jalankan ulang bila thumbnail dari 3D berganti.
// Pakai: node scripts/thumb-weight.mjs
import sharp from 'sharp';
import fs from 'node:fs';
const m = JSON.parse(fs.readFileSync(new URL('../src/generated/hero-manifest.json', import.meta.url)));
const lin = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
const Y = (r, g, b) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
const Yd = Y(248, 241, 231);
for (const id of ['cleanser', 'toner', 'serum', 'moisturizer']) {
  const t = m.products[id].files['thumb-webp'], b = t.product_box_px;
  const { data, info } = await sharp(new URL(`../public/img/thumb/${id}.webp`, import.meta.url).pathname).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let area = 0, weight = 0;
  for (let i = 0; i < info.width * info.height; i++) {
    const a = data[i * 4 + 3] / 255; if (!a) continue;
    area += a; weight += a * Math.abs(Yd - Y(data[i * 4], data[i * 4 + 1], data[i * 4 + 2])) / Yd;
  }
  const s = 36 / (b[3] - b[1]);
  console.log(`${id.padEnd(12)} bobot ${Math.round(weight * s * s)}  luas ${Math.round(area * s * s)} px²  (kotak produk ${(b[2] - b[0]).toFixed(1)} × ${(b[3] - b[1]).toFixed(1)} px berkas)`);
}
