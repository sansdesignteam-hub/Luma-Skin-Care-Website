// D-108: strip potret Human moment → Collection → penutup → footer, dan strip Cleanser masuk kartonnya (Q-7).
//   BASE=http://localhost:4185/ node scripts/d108-strip.mjs <folder>
import fs from 'node:fs';
import sharp from 'sharp';
import { at, go, launch, sheet, wait } from './d108-lib.mjs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const b = await launch();
const P = [-.43, -.3, -.2, -.1, 0, .12, .16, .2, .24, .33, .4, .45, .52, .58, .62, .657, .7, .74, .8, 1];
for (const [vp, w] of [['d1440', 460], ['p390', 220]]) {
  const p = await at(b, vp), f = []; for (const x of P) { await go(p, x); await wait(x < 0 ? 900 : 150); f.push(await p.screenshot()); }
  await sheet(f, `${OUT}/strip-${vp}.webp`, { w, cols: vp === 'd1440' ? 4 : 10, labels: P.map(x => x < 0 ? `sebelum Collection ${x}` : `p ${x}`) });
  if (vp === 'd1440') { // Q-7, dua kali perbesaran
    await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 }); await wait(1200);
    const Q = [.3, .33, .345, .36, .37, .38, .4, .41, .42, .43, .44, .46], q = [];
    for (const x of Q) { await go(p, x); q.push(await sharp(await p.screenshot()).extract({ left: 620, top: 660, width: 420, height: 1000 }).png().toBuffer()); }
    await sheet(q, `${OUT}/q7-cleanser.webp`, { w: 260, cols: 6, labels: Q.map(x => `p ${x}`) });
  }
  await p.close();
}
await b.close();
