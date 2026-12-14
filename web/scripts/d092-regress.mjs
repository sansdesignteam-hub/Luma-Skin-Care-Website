// D-092: Hero, transisi, About, mode gelap, navbar, dan Intro dibanding build lain (dasar 5cbf345).
// Pakai: BASE=<baru> OLD=<lama> node scripts/d092-regress.mjs [out.json]. Selisih piksel rata-rata dan terbesar (0–255).
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { launch, open, VP, wait, BASE } from './d092-lib.mjs';
const OLD = process.env.OLD, b = await launch(), out = [], errors = [];
const raw = (x) => sharp(x).removeAlpha().raw().toBuffer();
for (const [vn, theme, reduce] of [['d1440', 'light'], ['d1440', 'dark'], ['d1280', 'light'], ['p390', 'light'], ['p390', 'dark'], ['p375', 'light'], ['t768', 'light'], ['d1440', 'light', true]]) {
  const shots = [];
  for (const base of [OLD, BASE]) {
    const p = await open(b, VP[vn], { query: `?intro=0&3d=0`, theme, reduce, errors, tag: vn, setup: async (p) => { if (base === OLD) { const g = p.goto.bind(p); p.goto = (u, o) => g(u.replace(BASE, OLD), o); } } });
    await wait(2500); await p.addStyleTag({ content: '.halo{animation:none!important}' }); const s = {};
    for (const u of [0, .25, .5, 1, 1.6, 1.94]) { await p.evaluate((u) => { const H = document.querySelector('.story-stage').clientHeight; scrollTo({ top: u * H, behavior: 'instant' }); }, u); await wait(1500); s[u] = await p.screenshot(); }
    s.nav = await p.evaluate(() => JSON.stringify([...document.querySelectorAll('.nav *')].map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); })));
    shots.push(s); await p.close();
  }
  for (const u of [0, .25, .5, 1, 1.6, 1.94]) { const [A, B] = await Promise.all(shots.map((s) => raw(s[u]))); let d = 0, m = 0; for (let i = 0; i < A.length; i++) { const q = Math.abs(A[i] - B[i]); d += q; if (q > m) m = q; } out.push({ vn, theme, reduce: !!reduce, s: u, rata: +(d / A.length).toFixed(3), maks: m, navSama: shots[0].nav === shots[1].nav }); }
}
console.table(out); console.log('galat', errors.length); await b.close();
if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify(out, null, 1));
