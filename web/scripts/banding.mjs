// Banding acuan Intro D-046: tiap baris = gambar acuan | frame 1440×900 | frame 390×844 pada tahap yang sesuai.
// Pakai: node scripts/banding.mjs <dir-acuan> <dir-frame> <out.png>
import sharp from 'sharp';
import path from 'node:path';
const [refDir, fr, out] = process.argv.slice(2);
const ROWS = [
  ['01-bright-biotech-logo-naik-berputar.jpg', '1b-logo-naik', '01 logo naik sambil berputar'],
  ['02-duyu-layout-empat-sudut.jpg', '1c-loading', '02 empat sudut, persentase'],
  ['03-truekind-wordmark.jpg', '2b-wordmark', '03 wordmark di tengah'],
  ['04-truekind-garis-membelah.jpg', '3b-garis-penuh', '04 garis membelah'],
  ['05-truekind-membuka.jpg', '3c-membuka', '05 dua belahan membuka'],
];
const H = 300, comp = [], label = (t, w) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="22"><text x="4" y="16" font-family="Helvetica" font-size="13" fill="#3D272B">${t}</text></svg>`);
let y = 0, W = 0;
for (const [ref, f, t] of ROWS) {
  // acuan: buang bilah browser (136 px dari 1000) supaya sebanding dengan viewport
  const r = sharp(path.join(refDir, ref)); const m = await r.metadata(); const top = Math.round(m.height * .136);
  const cells = [await r.extract({ left: 0, top, width: m.width, height: m.height - top }).resize({ height: H }).toBuffer(),
    await sharp(path.join(fr, `1440x900-${f}.png`)).resize({ height: H }).toBuffer(),
    await sharp(path.join(fr, `390x844-${f}.png`)).resize({ height: H }).toBuffer()];
  let x = 0;
  comp.push({ input: label(`${t}  ·  acuan | 1440×900 ${f} | 390×844`, 900), left: 0, top: y });
  for (const c of cells) { const cm = await sharp(c).metadata(); comp.push({ input: c, left: x, top: y + 22 }); x += cm.width + 8; }
  W = Math.max(W, x); y += H + 30;
}
await sharp({ create: { width: W, height: y, channels: 3, background: '#fff' } }).composite(comp).png().toFile(out);
console.log(out);
