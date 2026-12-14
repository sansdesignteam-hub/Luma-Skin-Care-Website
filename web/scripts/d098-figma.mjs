// D-100: ukur komposisi 1440×778 saat Cleanse aktif terhadap Figma 40007413:987, dan buat gambar berdampingan. Butuh `npm run preview`.
// Pakai: node scripts/d098-figma.mjs <out-dir> <gambar acuan 10-tweak-tipografi-figma.png>
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { launch, open, wait } from './d092-lib.mjs';
const [OUT, REF] = process.argv.slice(2), b = await launch(), p = await open(b, { w: 1440, h: 778, dpr: 1 });
await p.evaluate(() => scrollTo({ top: __human.posOf(.2), behavior: 'instant' })); await wait(1500);
await p.evaluate(() => scrollTo({ top: __human.posOf(1 + __human.plan.hold / 2), behavior: 'instant' })); await wait(1500);
const m = await p.evaluate(() => {
  const R = (s) => document.querySelector(s).getBoundingClientRect(), C = (s) => getComputedStyle(document.querySelector(s)), n = (v) => +(+v).toFixed(1);
  const L = R('.hm-lines'), S = R('.hm-slot'), clip = parseFloat(C('.hm-slot').clipPath.split(' ')[1]), a = R('.hm-ph[data-w=cleanser]'), t = R('.hm-ph[data-w=toner]'), o = R('.hm-sm[data-w=cleanser]'), sm = document.querySelector('.hm-sm[data-w=cleanser]');
  return {
    'teks Marcellus': [parseFloat(C('.hm-l').fontSize), 112], 'tinggi baris Marcellus': [parseFloat(C('.hm-l').lineHeight), 118], 'spasi huruf Marcellus': [parseFloat(C('.hm-l').letterSpacing), -2.88],
    'teks Instrument Serif': [parseFloat(C('.hm-l.it').fontSize), 112], 'tinggi baris Instrument': [parseFloat(C('.hm-l.it').lineHeight), 124], 'spasi huruf Instrument': [parseFloat(C('.hm-l.it').letterSpacing), -3.59],
    'blok kalimat: atas': [L.top, 148], 'blok kalimat: tinggi': [L.height, 482], 'pil: lebar': [S.width - 2 * clip, 458], 'pil: tinggi': [S.height, 118], 'pil: atas': [S.top, 270],
    'foto cleanser: lebar': [a.width, 252], 'foto cleanser: tinggi': [a.height, 315], 'foto cleanser: jarak kanan': [innerWidth - a.right, 35], 'foto cleanser: atas': [a.top, 258],
    'foto toner: lebar': [t.width, 245], 'foto toner: tinggi': [t.height, 306], 'foto toner: jarak kiri': [t.left, 39], 'foto toner: atas': [t.top, 493],
    'olesan: lebar': [sm.offsetWidth, 389], 'olesan: tinggi': [sm.offsetHeight, 267], 'olesan: kotak luar x': [o.left, -119], 'olesan: kotak luar y': [o.top, 81],
  };
});
const rows = Object.entries(m).map(([k, [v, f]]) => ({ ukuran: k, situs: +v.toFixed(2), figma: f, selisih: +(v - f).toFixed(2) }));
console.table(rows); await writeFile(`${OUT}/ukuran-figma.json`, JSON.stringify(rows, null, 1));
if (REF) { // bingkai 1440×778 di tangkapan Figma: x 42, y 59, lebar 1595, tinggi 861
  const k = await sharp(REF).extract({ left: 42, top: 59, width: 1595, height: 861 }).resize(1200, 648, { fit: 'fill' }).toBuffer(), s = await sharp(await p.screenshot()).resize(1200, 648, { fit: 'fill' }).toBuffer();
  await sharp({ create: { width: 2416, height: 648, channels: 3, background: '#888' } }).composite([{ input: k, left: 0, top: 0 }, { input: s, left: 1216, top: 0 }]).webp({ quality: 84 }).toFile(`${OUT}/banding-figma.webp`);
}
await b.close();
