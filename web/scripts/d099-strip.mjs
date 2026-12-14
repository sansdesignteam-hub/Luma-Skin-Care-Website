// D-099: lembar frame saat modal membuka (animasi D-093 dengan isi). Pakai: BASE=… node scripts/d099-strip.mjs <out>
import { launch, open, VP, wait, phase, record, sheet } from './d092-lib.mjs';
const b = await launch();
for (const n of ['p390', 'd1440']) {
  const p = await open(b, VP[n]); await wait(600); await p.evaluate(() => document.querySelector('a[href="#boxes"]').click()); await phase(p, 'putaran'); await wait(700);
  const f = await record(p, async () => { await wait(100); await p.click(VP[n].mobile ? '.fm-list [data-p=moisturizer]' : '.fx[data-p=toner]'); await wait(1300); }, { w: n === 'p390' ? 390 : 960 });
  const t0 = f[0].t, at = []; for (let t = 150; t <= 1250; t += 100) at.push(f.filter((x) => x.t - t0 <= t).at(-1));
  await sheet(at.map((x) => x.data), `${process.argv[2]}/strip-buka-${n}.webp`, { w: n === 'p390' ? 200 : 420, cols: 6, labels: at.map((x) => `${Math.round(x.t - t0)} ms`) }); await p.close();
}
await b.close();
