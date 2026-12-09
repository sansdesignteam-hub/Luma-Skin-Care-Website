// Profil luminans cahaya latar, sebelum (Hero Malam r2) dan sesudah (r3). Hanya latar yang diukur: semua teks, produk, dan dok disembunyikan.
// L = 0,2126 R + 0,7152 G + 0,0722 B pada nilai 8-bit. "Lompatan" = selisih L dua piksel bersebelahan (mendatar dan tegak), seluruh frame.
// "Tepi 40 px" = perubahan L terbesar dalam jarak 40 px CSS di sepanjang profil; cincin bertepi tegas tampak sebagai angka besar di sini.
// node luminans.mjs   (butuh puppeteer-core dan sharp; lihat README)
import puppeteer from 'puppeteer-core'; import sharp from 'sharp';
const D = new URL('../../../design/f2/', import.meta.url).href;
const HIDE2 = '.frame > :not(.glow):not(.grain) { display: none !important }';
const jobs = [
  ['SEBELUM r2 malam serum 1440 (dengan grain)', D + 'r2/malam/hero.html?p=serum', 1440, 900, HIDE2],
  ['SEBELUM r2 malam serum 1440 (tanpa grain)', D + 'r2/malam/hero.html?p=serum', 1440, 900, HIDE2 + ' .grain { display: none !important }'],
  ['SESUDAH r3 malam serum 1440', D + 'r3/hero/desk.html?p=serum&t=malam&bg=1', 1440, 900, ''],
  ['SESUDAH r3 malam cleanser 1440', D + 'r3/hero/desk.html?p=cleanser&t=malam&bg=1', 1440, 900, ''],
  ['SESUDAH r3 terang serum 1440', D + 'r3/hero/desk.html?p=serum&t=terang&bg=1', 1440, 900, ''],
  ['SESUDAH r3 terang cleanser 1440', D + 'r3/hero/desk.html?p=cleanser&t=terang&bg=1', 1440, 900, ''],
  ['SESUDAH r3 malam serum 390', D + 'r3/hero/mobile.html?p=serum&t=malam&bg=1', 390, 844, ''],
  ['SESUDAH r3 terang serum 390', D + 'r3/hero/mobile.html?p=serum&t=terang&bg=1', 390, 844, ''],
];
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files', '--force-color-profile=srgb'] });
for (const [name, url, w, h, css] of jobs) for (const s of [1, 2]) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: s }); await p.goto(url, { waitUntil: 'networkidle0' }); if (css) await p.addStyleTag({ content: css }); await new Promise(r => setTimeout(r, 300));
  const W = w * s, H = h * s, px = await sharp(await p.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })).removeAlpha().raw().toBuffer(); await p.close();
  const L = (x, y) => { const i = (y * W + x) * 3; return .2126 * px[i] + .7152 * px[i + 1] + .0722 * px[i + 2]; };
  let max = 0, over = 0, n = 0; const hist = [0, 0, 0, 0];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (const [ax, ay] of [[1, 0], [0, 1]]) { if (x + ax >= W || y + ay >= H) continue; const d = Math.abs(L(x, y) - L(x + ax, y + ay)); n++; if (d > max) max = d; if (d > 2.001) over++; hist[Math.min(3, Math.round(d))]++; }
  // profil: kolom tegak di 14% lebar (memotong busur kiri) dan baris mendatar di 96% tinggi (menyusuri dasar); rata-rata 5 piksel agar noise tidak ikut dihitung sebagai tepi
  const col = Math.round(W * .14), row = Math.round(H * .96), avg = (x, y, vert) => { let t = 0; for (let k = -2; k <= 2; k++) t += vert ? L(x + k, y) : L(x, y + k); return t / 5; };
  const V = [], Hh = []; for (let y = 0; y < H; y++) V.push(avg(col, y, true)); for (let x = 0; x < W; x++) Hh.push(avg(x, row, false));
  const edge = a => { let m = 0; for (let i = 0; i + 40 * s < a.length; i++) m = Math.max(m, Math.abs(a[i + 40 * s] - a[i])); return m; };
  const samp = (a, k) => Array.from({ length: k + 1 }, (_, i) => Math.round(a[Math.min(a.length - 1, Math.round(i * (a.length - 1) / k))])).join(' ');
  console.log(`\n${name} · ${s}x (${W}×${H})\n  lompatan maks ${max.toFixed(2)} · pasangan piksel > 2 tingkat: ${over} dari ${n} · sebaran |dL| 0/1/2/≥3: ${hist.join(' / ')}`);
  console.log(`  tepi 40 px: kolom ${edge(V).toFixed(1)}, baris ${edge(Hh).toFixed(1)}\n  kolom x=${Math.round(col / s)} (atas→bawah, 13 titik): ${samp(V, 12)}\n  baris y=${Math.round(row / s)} (kiri→kanan, 13 titik): ${samp(Hh, 12)}`);
}
await b.close();
