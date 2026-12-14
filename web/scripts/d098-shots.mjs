// D-098: tangkapan layar section Human moment di enam titik × enam viewport. Butuh `npm run preview`.
// Pakai: node scripts/d098-shots.mjs <out-dir> [viewport,viewport]
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { launch, open, VP, wait, sheet } from './d092-lib.mjs';
const OUT = process.argv[2] || '../reports/d098-dev', names = process.argv[3]?.split(',') ?? Object.keys(VP);
await mkdir(`${OUT}/shots`, { recursive: true });
const b = await launch(), errors = [];
for (const n of names) {
  const p = await open(b, VP[n], { errors, tag: n });
  const pts = await p.evaluate(() => { const h = window.__human, P = h.plan, st = P.hold + P.roll, r0 = 1 + 4 * P.hold + 3 * P.roll, r1 = r0 + P.rise, g1 = r1 + P.grow;
    return [['1-masuk', .8], ['2-cleanse', 1 + P.hold / 2], ['2-ganti', 1 + P.hold + P.roll / 2], ['3-prep', 1 + P.hold / 2 + st], ['4-treat', 1 + P.hold / 2 + 2 * st], ['5-moisturize', 1 + P.hold / 2 + 3 * st], ['6-tengah', r1], ['7-membesar', r1 + P.grow / 2], ['8-penuh', g1 + .1], ['9-collection', g1 + P.full + .55], ['10-collection', g1 + P.full + 1]]; });
  await p.evaluate(() => window.scrollTo({ top: window.__human.posOf(.1), behavior: 'instant' })); await wait(1500);
  const im = [];
  for (const [k, t] of pts) {
    await p.evaluate((t) => window.scrollTo({ top: window.__human.posOf(t), behavior: 'instant' }), t); await wait(900);
    const s = await p.screenshot(); im.push(s); await sharp(s).webp({ quality: 76 }).toFile(`${OUT}/shots/${n}-${k}.webp`);
  }
  await sheet(im, `${OUT}/lembar-${n}.webp`, { w: VP[n].h > VP[n].w ? 300 : 640, cols: VP[n].h > VP[n].w ? 6 : 3, labels: pts.map(([k, t]) => `${k}  t=${t.toFixed(2)}`) });
  console.log(n, JSON.stringify(await p.evaluate(() => ({ kind: window.__human.kind, len: window.__human.len, fs: getComputedStyle(document.querySelector('.hm-h')).fontSize, lines: [...document.querySelectorAll('.hm-l')].map(e => Math.round(e.getBoundingClientRect().width / innerWidth * 100)), img: performance.getEntriesByType('resource').filter(r => r.name.includes('/human/')).map(r => [r.name.split('/').pop(), Math.round(r.encodedBodySize / 1024)]) }))));
  await p.close();
}
console.log('galat', JSON.stringify(errors)); await b.close();
