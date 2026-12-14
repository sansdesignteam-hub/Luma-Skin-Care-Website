// D-099: tangkapan layar isi modal. Butuh `vite preview`. Pakai: BASE=http://localhost:4199/ node scripts/d099-shots.mjs <out> [vp,vp] [produk,...]
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { launch, open, VP, wait, phase } from './d092-lib.mjs';
Object.assign(VP, { f1440: { w: 1440, h: 778, dpr: 1 }, d720: { w: 1280, h: 720, dpr: 1 }, l844: { w: 844, h: 390, dpr: 2, mobile: true }, t1024: { w: 1024, h: 768, dpr: 1, mobile: true } });
const OUT = process.argv[2], vps = (process.argv[3] || 'd1440,p390').split(','), ids = (process.argv[4] || 'cleanser,toner,serum,moisturizer').split(',');
const all = process.argv[5] !== 'satu';
await mkdir(OUT, { recursive: true });
const b = await launch(), errors = [];
for (const n of vps) {
  const p = await open(b, VP[n], { errors, tag: n }); await wait(600);
  await p.evaluate(() => document.querySelector('a[href="#boxes"]').click()); await phase(p, 'putaran'); await wait(600);
  const port = VP[n].h > VP[n].w;
  for (const id of ids) {
    await p.evaluate((q) => document.querySelector(q).click(), port ? `.fm-list [data-p=${id}]` : `.fx[data-p=${id}]`);
    await p.waitForFunction(() => ['live', 'still'].includes(window.__story.modal.turntable.state), { timeout: 30000 }); await wait(900);
    for (const s of all ? [1, 2, 3] : [1]) {
      if (s > 1) { await p.evaluate(() => document.querySelector('.fm-slot:not([hidden]) .next').click()); await wait(1100); }
      await sharp(await p.screenshot()).webp({ quality: 82 }).toFile(`${OUT}/${n}-${id}-${s}.webp`);
    }
    console.log(n, id, JSON.stringify(await p.evaluate(() => { const q = (s) => document.querySelector('.fm-slot:not([hidden]) ' + s), d = q('.fd'), s = q('.fp-still').getBoundingClientRect(), v = q('.fc').getBoundingClientRect(); return { state: window.__story.modal.turntable.state, why: window.__story.modal.turntable.why, scroll: d.scrollHeight - d.clientHeight, fs: getComputedStyle(d).fontSize, panel: [v.width, v.height].map(Math.round), still: [s.top - v.top, s.width, s.height].map(Math.round) }; })));
    await p.evaluate(() => document.querySelector('.fm-x').click()); await wait(800);
  }
  await p.close();
}
console.log('galat', JSON.stringify(errors)); await b.close();
