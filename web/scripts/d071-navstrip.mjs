// D-073: potong pita navbar dari tiap shot (semua keadaan About dan setiap henti formula) dan susun jadi satu gambar per viewport.
// Pakai: node scripts/d071-navstrip.mjs <dir-shots> <out-dir>
import sharp from 'sharp';
const [dir, out] = process.argv.slice(2);
const states = ['a1-title', 'a2-split', 'a3-portal', 'a4-expand', 'f0-env', 'f1-cleanser', 'f2-toner', 'f3-serum', 'f4-moisturizer', 'f5-end'];
for (const [vp, bandH] of [['d1440', 96], ['p390', 140]]) {
  const rows = [];
  for (const st of states) {
    const img = sharp(`${dir}/segment-${vp}-${st}.webp`); const m = await img.metadata();
    const band = await img.extract({ left: 0, top: 0, width: m.width, height: bandH }).resize({ width: vp === 'p390' ? 780 : 1440 }).png().toBuffer();
    const bm = await sharp(band).metadata();
    const label = Buffer.from(`<svg width="${bm.width}" height="22"><rect width="100%" height="100%" fill="#fff"/><text x="8" y="16" font-family="Helvetica" font-size="14" fill="#000">${st}</text></svg>`);
    rows.push(await sharp(label).png().toBuffer(), band);
  }
  const metas = await Promise.all(rows.map((r) => sharp(r).metadata()));
  const W = Math.max(...metas.map((m) => m.width)), H = metas.reduce((a, m) => a + m.height, 0);
  let y = 0; const comp = rows.map((input, i) => { const c = { input, left: 0, top: y }; y += metas[i].height; return c; });
  await sharp({ create: { width: W, height: H, channels: 3, background: '#fff' } }).composite(comp).webp({ quality: 75 }).toFile(`${out}/navbar-${vp}.webp`);
}
