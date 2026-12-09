// Cek D-042 untuk glow Hero: tidak ada lompatan luminans > 2 tingkat (8 bit) antara piksel bertetangga.
// Melukis glow dengan kode produksi (src/hero/glow-paint.ts) pada ukuran viewport uji, tanpa teks dan botol.
// Pakai: node scripts/glow-check.mjs [out-dir]   → mencetak lompatan maksimum per produk/viewport, menyimpan PNG glow.
import { build } from 'esbuild';
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
const OUT = process.argv[2];
const r = await build({ entryPoints: ['src/hero/glow-paint.ts'], bundle: true, format: 'esm', write: false });
const { paintGlow } = await import('data:text/javascript,' + encodeURIComponent(r.outputFiles[0].text));
const P = { cleanser: ['#F0C4B6', 720, 296], toner: ['#F0D2A6', 670, 300], serum: ['#E6C3D2', 720, 296], moisturizer: ['#DCDDBE', 720, 262] };
const VPS = [[1440, 900, 'desk'], [1280, 800, 'desk'], [768, 1024, 'mob'], [390, 844, 'mob'], [375, 667, 'mob']];
if (OUT) await mkdir(OUT, { recursive: true });
const Y = (px, k) => .2126 * px[k] + .7152 * px[k + 1] + .0722 * px[k + 2];
let worst = 0;
for (const [W, H, format] of VPS) for (const [id, [deep, dcx, mcx]] of Object.entries(P)) {
  const scale = format === 'desk' ? 1 : 2, w = W * scale, h = H * scale;
  const u = format === 'desk' ? Math.min(W / 1440, H / 900) : Math.min(W / 390, H / 844);
  const px = paintGlow({ id: 1, w, h, scale, u, format, cx: format === 'desk' ? dcx : mcx, deep, hot: '#FFFFFF' });
  // lompatan antar-tetangga dari medan sebelum dither: bandingkan rata-rata 4×4 tetangga agar noise ±0,5 tidak terhitung sebagai tepi
  let maxJ = 0, maxRaw = 0;
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
    const k = (j * w + i) * 4, a = Y(px, k), b = Y(px, k + 4), c = Y(px, k + w * 4);
    maxRaw = Math.max(maxRaw, Math.abs(a - b), Math.abs(a - c));
  }
  const B = 4, bw = Math.floor(w / B), bh = Math.floor(h / B), m = new Float64Array(bw * bh);
  for (let j = 0; j < bh * B; j++) for (let i = 0; i < bw * B; i++) m[Math.floor(j / B) * bw + Math.floor(i / B)] += Y(px, (j * w + i) * 4) / (B * B);
  for (let j = 0; j < bh - 1; j++) for (let i = 0; i < bw - 1; i++) { const k = j * bw + i; maxJ = Math.max(maxJ, Math.abs(m[k] - m[k + 1]), Math.abs(m[k] - m[k + bw])); }
  worst = Math.max(worst, maxRaw);
  console.log(`${W}x${H} ${id.padEnd(11)} lompatan maks antarpiksel ${maxRaw.toFixed(2)} · antarblok 4×4 ${maxJ.toFixed(2)}`);
  if (OUT && (id === 'serum' || W === 1440)) await sharp(Buffer.from(px.buffer), { raw: { width: w, height: h, channels: 4 } }).png().toFile(`${OUT}/glow-${id}-${W}x${H}.png`);
}
console.log(worst <= 2 ? `LULUS: lompatan maksimum ${worst.toFixed(2)} ≤ 2 tingkat` : `GAGAL: lompatan maksimum ${worst.toFixed(2)} > 2 tingkat`);
