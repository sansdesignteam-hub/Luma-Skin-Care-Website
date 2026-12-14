// D-108: screenshot per viewport. node scripts/d108-shots.mjs <folder> [vp,…] [p,…]
import { at, go, launch, wait } from './d108-lib.mjs';
import fs from 'node:fs';
const [OUT, vps = 'd1920,d1440,d1280,t768,p390,p375', ps = '0,.2,.36,.5,.62,.72,1'] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const b = await launch(), errors = [];
for (const v of vps.split(',')) {
  const p = await at(b, v, { errors });
  for (const x of ps.split(',')) { await go(p, +x); await p.screenshot({ path: `${OUT}/${v}-${x.replace('.', '')}.png` }); }
  await go(p, 0); await p.evaluate(() => document.querySelectorAll('.cc-btn')[innerWidth < 800 ? 0 : 2].click()); await wait(1500); await p.screenshot({ path: `${OUT}/${v}-kartu.png` });
  await p.close();
}
console.log(errors.length ? errors : 'console bersih'); await b.close();
