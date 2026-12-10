// Cek pemusatan thumbnail dari piksel (D-051): di screenshot dok (dock-check.mjs, DPR 2) cari piksel produk di dalam cakram
// (beda dari warna cakram #F8F1E7 lebih dari 24 per kanal, di dalam lingkaran radius − 2 px), lalu bandingkan tengah kotak pembatasnya
// dengan tengah cakram. Pakai: node scripts/dock-center-pixels.mjs [dir]   (sesudah dock-check.mjs)
import sharp from 'sharp';
import fs from 'node:fs';
const DIR = process.argv[2] || '../reports/d051-dev';
const all = JSON.parse(fs.readFileSync(`${DIR}/ukuran.json`));
const out = []; let worst = 0;
for (const [vp, byP] of Object.entries(all)) {
  const mobile = +vp.split('x')[0] < 900, pad = mobile ? 24 : 40;
  for (const [sel, m] of Object.entries(byP)) {
    const ox = Math.max(0, m.dock.x - pad), oy = m.dock.y - pad;
    const { data, info } = await sharp(`${DIR}/dok-${vp}-${sel}.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const row = [];
    for (const t of m.tabs) {
      const cx = (t.disc.x + t.disc.w / 2 - ox) * 2, cy = (t.disc.y + t.disc.h / 2 - oy) * 2, r = (t.disc.w / 2 - 2) * 2;
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
        if ((x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 > r * r) continue;
        const i = (y * info.width + x) * 3;
        if (Math.max(Math.abs(data[i] - 248), Math.abs(data[i + 1] - 241), Math.abs(data[i + 2] - 231)) <= 24) continue;
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
      const dx = ((x0 + x1 + 1) / 2 - cx) / 2, dy = ((y0 + y1 + 1) / 2 - cy) / 2;
      worst = Math.max(worst, Math.abs(dx), Math.abs(dy));
      row.push(`${t.id} ${((x1 - x0 + 1) / 2).toFixed(1)}×${((y1 - y0 + 1) / 2).toFixed(1)} [${dx.toFixed(2)}, ${dy.toFixed(2)}]`);
    }
    out.push(`${vp} aktif ${sel.padEnd(11)} · ${row.join(' · ')}`);
  }
}
out.push(`Selisih terbesar tengah produk ke tengah cakram: ${worst.toFixed(2)} px CSS (ukuran = kotak piksel produk yang terlihat, px CSS)`);
console.log(out.join('\n'));
fs.writeFileSync(`${DIR}/cek-tengah-piksel.txt`, out.join('\n') + '\n');
