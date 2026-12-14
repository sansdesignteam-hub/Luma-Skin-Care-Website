// D-103, D-104: tangkapan layar daftar formula, sambungan, Human moment, dan ajakan di enam viewport. Butuh `npm run preview`.
// Pakai: node scripts/d103-shots.mjs <out-dir> [viewport,...]
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { launch, open, VP, wait, sheet, phase } from './d092-lib.mjs';
const OUT = process.argv[2], names = process.argv[3]?.split(',') ?? Object.keys(VP);
await mkdir(`${OUT}/shots`, { recursive: true });
const b = await launch(), errors = [];
for (const n of names) {
  const p = await open(b, VP[n], { errors, tag: n }), im = [], lab = [], tall = VP[n].h > VP[n].w;
  const shot = async (k, t) => { const s = await p.screenshot(); im.push(s); lab.push(t === undefined ? k : `${k}  t=${t.toFixed(2)}`); await sharp(s).webp({ quality: 74 }).toFile(`${OUT}/shots/${n}-${k}.webp`); };
  await p.evaluate(() => scrollTo({ top: __story.posOf(__story.f0 + .3), behavior: 'instant' })); await phase(p, 'putaran'); await wait(900); await shot('0-formula-diam');
  const pts = await p.evaluate(() => { const h = __human, P = h.plan, st = P.hold + P.roll, r0 = 1 + 4 * P.hold + 3 * P.roll, r1 = r0 + P.rise; return [['1-kalimat', 1], ['2-cleanse', 1 + P.hold / 2], ['3-lewat', 1 + P.hold + P.roll / 2], ['4-prep', 1 + P.hold / 2 + st], ['5-lewat', 1 + P.hold + P.roll / 2 + st], ['6-treat', 1 + P.hold / 2 + 2 * st], ['7-moisturize', 1 + P.hold / 2 + 3 * st], ['8-naik', r0 + P.rise * .45], ['9-membesar', r1 + P.grow * .6], ['10-ajakan', h.full + .4], ['11-collection', h.len + .7]]; });
  for (const [k, t] of pts) { await p.evaluate((t) => scrollTo({ top: __human.posOf(t), behavior: 'instant' }), t); await wait(k[0] === '1' ? 2400 : 1000); await shot(k, t); }
  await sheet(im, `${OUT}/lembar-${n}.webp`, { w: tall ? 300 : 560, cols: tall ? 6 : 4, labels: lab }); await p.close(); console.log(n);
}
console.log('galat', JSON.stringify(errors)); await b.close();
