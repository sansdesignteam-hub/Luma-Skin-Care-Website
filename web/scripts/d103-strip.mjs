// D-103: sambungan formula → Human moment. Merekam layar dari akhir Maju sampai kata kedua dan mengukur lama layar kosong.
// Kosong = tidak ada huruf atau gambar di tengah layar (di bawah navbar) dan layar sudah terang. Dorongan kedua diberikan sesudah
// kalimat utuh (atau sesudah 1,5 dtk putih di versi lama, seperti pengguna yang mengira halamannya habis).
// Pakai: BASE=<url> node scripts/d103-strip.mjs <out-dir> <nama> [viewport,...]
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { launch, open, VP, wait, wheel, phase, record, sheet } from './d092-lib.mjs';
const OUT = process.argv[2], NAME = process.argv[3], vps = (process.argv[4] || 'd1440,p390').split(',');
await mkdir(OUT, { recursive: true });
const b = await launch(), res = {}, errors = [];
for (const n of vps) {
  const p = await open(b, VP[n], { errors, tag: n }); await wait(800);
  await p.evaluate(() => document.querySelector('a[href="#boxes"]').click()); await phase(p, 'putaran'); await wait(900);
  await p.evaluate(() => { window.__m = {}; const v = window.__story.video; const k = () => { const m = window.__m, now = Date.now(); if (v.phase === 'putih' && !m.putih) m.putih = now; const l = document.querySelectorAll('.hm-l'), seen = (e) => { const r = e.getBoundingClientRect(); return +getComputedStyle(e).opacity > .04 && r.top < innerHeight * .98; }; if (m.putih || v.phase === 'maju') { if (seen(l[0]) && !m.baris1) m.baris1 = now; if ([...l].every((e) => +getComputedStyle(e).opacity > .98 && e.getBoundingClientRect().bottom < innerHeight) && !m.utuh) m.utuh = now; } requestAnimationFrame(k); }; k(); });
  const fr = await record(p, async () => {
    await wheel(p, 120, { steps: 4 });
    await phase(p, 'putih', 25000); await wait(1500);
    // dorongan wajar sampai kata kedua
    for (let i = 0; i < 12; i++) { await wheel(p, VP[n].h * .16, { steps: 8 }); await wait(160); if (await p.evaluate(() => __human.t > 1 + __human.plan.hold + __human.plan.roll + .05)) break; }
    await wait(700);
  }, { w: n[0] === 'p' ? 390 : 960, q: 90 });
  const m = await p.evaluate(() => window.__m);
  // layar kosong: simpangan baku terang di petak tengah (20–98 % tinggi) kecil dan tidak ada piksel gelap
  const st = await Promise.all(fr.map(async (f) => { const im = sharp(f.data), { width: w, height: h } = await im.metadata(); const { data } = await im.extract({ left: 0, top: Math.round(h * .16), width: w, height: Math.round(h * .82) }).resize({ width: 160 }).greyscale().raw().toBuffer({ resolveWithObject: true }); const s = [...data].sort((x, y) => x - y); return { t: f.t, min: s[Math.floor(s.length * .002)], mean: s.reduce((a, c) => a + c, 0) / s.length }; }));
  const T0 = m.putih; let kosong = 0; for (let i = 1; i < st.length; i++) if (st[i - 1].min > 196 && st[i - 1].mean > 225) kosong += st[i].t - st[i - 1].t;
  res[n] = { kosongMs: Math.round(kosong), baris1SesudahAkhirVideoMs: m.baris1 - T0, utuhSesudahAkhirVideoMs: m.utuh - T0 };
  console.log(NAME, n, JSON.stringify(res[n]));
  const from = T0 - 900, pick = []; const end = fr.at(-1).t, N = 18; for (let i = 0; i < N; i++) { const t = i < 12 ? from + i * 200 : from + 2400 + (i - 11) * (end - from - 2400) / (N - 12); pick.push(fr.reduce((a, c) => Math.abs(c.t - t) < Math.abs(a.t - t) ? c : a)); }
  await sheet(pick.map((f) => f.data), `${OUT}/strip-${NAME}-${n}.webp`, { w: n[0] === 'p' ? 180 : 360, cols: n[0] === 'p' ? 9 : 6, labels: pick.map((f) => `${Math.round(f.t - T0)} ms`) });
  await p.close();
}
console.log('galat', errors.length, errors.slice(0, 3)); await writeFile(`${OUT}/strip-${NAME}.json`, JSON.stringify(res, null, 1)); await b.close();
