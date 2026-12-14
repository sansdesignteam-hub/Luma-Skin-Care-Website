// D-092: rekam layar di tiap pergantian video, lembar frame, dan selisih antarframe (0–255).
// Pakai: node scripts/d092-strips.mjs <out-dir> [viewport,...]
import { mkdir, writeFile } from 'node:fs/promises';
import { launch, open, VP, wait, wheel, wheelTo, phase, record, diffs, sheet, state } from './d092-lib.mjs';
const OUT = process.argv[2] || '../reports/d092-dev', vps = (process.argv[3] || 'd1440,p390').split(',');
await mkdir(OUT, { recursive: true });
const b = await launch(), errors = [], res = {};
for (const name of vps) {
  const p = await open(b, VP[name], { errors, tag: name });
  // penanda waktu pergantian yang sama dengan jam tangkapan layar
  await p.evaluate(() => { window.__marks = []; const v = window.__story.video; let last = v.phase; const t = () => { if (v.phase !== last) { last = v.phase; window.__marks.push([last, Date.now()]); } requestAnimationFrame(t); }; t(); });
  const cut = async (label, run, pre = 250, post = 700) => {
    const frames = await record(p, run);
    const [, at] = await p.evaluate(() => window.__marks.at(-1));
    const near = frames.filter((f) => f.t > at - pre && f.t < at + post), d = await diffs(near);
    const ds = d.slice(1), gaps = ds.map((x, i) => x.t - d[i].t), sorted = ds.map((x) => x.d).sort((a, b) => a - b);
    const r = res[`${name} ${label}`] = { frames: near.length, selisihMedian: sorted[sorted.length >> 1], selisihMaks: sorted.at(-1), terangMin: Math.min(...d.map((x) => x.l)), terangMaks: Math.max(...d.map((x) => x.l)), jedaMaksMs: Math.max(...gaps) };
    console.log(name, label, JSON.stringify(r));
    const n = Math.min(12, near.length), pick = Array.from({ length: n }, (_, i) => Math.round(i * (near.length - 1) / (n - 1)));
    await sheet(pick.map((i) => near[i].data), `${OUT}/strip-${name}-${label}.webp`, { w: VP[name].mobile ? 170 : 320, cols: 6, labels: pick.map((i) => `${Math.round(near[i].t - at)} ms`) });
  };
  await wait(1500); await wheelTo(p, 1.5); await wait(1500);
  await wheelTo(p, 3.3); await wheel(p, 400); await wait(900); await state(p);
  await cut('1-masuk-putaran', async () => { await phase(p, 'putaran'); await wait(900); });
  // titik ulang: direkam satu putaran penuh, dipusatkan di waktu kembali ke 0
  await cut('2-titik-ulang', async () => {
    await p.evaluate(() => new Promise((done) => { const v = window.__story.video.el(); let t = v.currentTime; const k = () => { if (v.currentTime < t - 1) { window.__marks.push(['ulang', Date.now()]); return done(); } t = v.currentTime; requestAnimationFrame(k); }; k(); }));
    await wait(900);
  });
  await wait(1800);
  await cut('3-putaran-maju', async () => { await wheel(p, 120, { steps: 4 }); await wait(1300); });
  await wait(4500);
  await cut('4-maju-mundur', async () => { await wheel(p, -120, { steps: 4 }); await wait(1200); });
  await cut('5-mundur-putaran', async () => { await phase(p, 'putaran'); await wait(900); });
  await wait(1500);
  await wheel(p, 120, { steps: 4 }); await cut('6-maju-putih', async () => { await phase(p, 'putih'); await wait(900); }, 1500);
  await wait(800);
  await cut('7-putih-mundur', async () => { await wheel(p, -120, { steps: 4 }); await wait(1200); });
  await p.close();
}
await b.close();
await writeFile(`${OUT}/strip.json`, JSON.stringify({ res, errors }, null, 1)); console.log('galat', errors);
