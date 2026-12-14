// D-105: kontras teks Studio dari piksel, siang, malam, dan sepanjang pergantian langit (25 titik). Latar difoto dengan semua teks
// transparan; warna teks dari computed style; nilai = persentil 1 terburuk di kotak teks. Pakai: node scripts/d105-contrast.mjs <out-dir>
import { writeFile, mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { launch, wait } from './d092-lib.mjs';
const BASE = process.env.BASE || 'http://localhost:4185', OUT = process.argv[2]; await mkdir(OUT, { recursive: true });
const L = (r, g, b) => { const f = (v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
const b = await launch(), R = {};
for (const [n, width, height, mob] of [['1440x900', 1440, 900], ['1280x720', 1280, 720], ['390x844', 390, 844, 1], ['375x667', 375, 667, 1]]) {
  const p = await b.newPage(); await p.setViewport({ width, height, isMobile: !!mob, hasTouch: !!mob }); await p.goto(`${BASE}/studio`); await p.waitForSelector('.studio.show'); await wait(2500);
  await p.evaluate(() => { document.querySelectorAll('.st-steps button')[0].click(); }); await wait(2500);
  R[n] = {};
  for (const mode of ['am', 'pm']) {
    await p.evaluate((m) => document.querySelector(`[value=${m}]`).click(), mode); await wait(3200);
    for (let i = 0; i <= 24; i++) {
      const t = +(i / 24).toFixed(3); if ((mode === 'am') !== (t < .56)) continue;
      await p.evaluate((t) => window.__studio.sky(t), t); await wait(650);
      const els = await p.evaluate(() => { const out = [], w = document.createTreeWalker(document.querySelector('.studio'), NodeFilter.SHOW_TEXT); let x;
        while ((x = w.nextNode())) { const e = x.parentElement, s = x.textContent.trim(); if (!s || e.closest('.ring,.now,.curtain,legend') && !e.closest('legend') || e.closest('.ring,.now')) continue; if ([e, e.parentElement, e.closest('p,legend,button > span')].some((q) => q && getComputedStyle(q).clipPath !== 'none')) continue; const cs = getComputedStyle(e); if (cs.opacity === '0' || !e.checkVisibility({ checkOpacity: true })) continue; if (e.closest('label') && e.closest('.seg-st') && e.closest('label').querySelector('input').checked) continue;
          if (e.closest('.seg-st > i')) { const on = document.querySelector('.studio').dataset.time === 'am' ? 0 : 1; if ([...e.parentElement.children].indexOf(e) !== on) continue; }
          const r = document.createRange(); r.selectNodeContents(x); for (const q of r.getClientRects()) if (q.width > 3 && q.height > 6) out.push({ s: s.slice(0, 22), c: cs.color, px: parseFloat(cs.fontSize), r: [q.left, q.top, q.width, q.height] }); } return out; });
      const st = await p.addStyleTag({ content: '.studio, .studio * { color: transparent !important; fill: transparent !important; stroke: transparent !important; transition: none !important }' });
      const { data, info } = await sharp(await p.screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true }); await st.evaluate((e) => e.remove());
      let worst = null;
      for (const e of els) { const m = e.c.match(/[\d.]+/g).map(Number), k = e.c.startsWith('color(') ? m.slice(0, 3).map((v) => v * 255) : m, a = m[3] ?? 1, v = [];
        for (let y = Math.max(0, e.r[1] | 0); y < Math.min(info.height, e.r[1] + e.r[3]); y++) for (let x = Math.max(0, e.r[0] | 0); x < Math.min(info.width, e.r[0] + e.r[2]); x++) { const o = (y * info.width + x) * 3, B = [data[o], data[o + 1], data[o + 2]], T = B.map((q, j) => k[j] * a + q * (1 - a)), p1 = L(...B), p2 = L(...T); v.push((Math.max(p1, p2) + .05) / (Math.min(p1, p2) + .05)); }
        if (!v.length) continue; v.sort((x, y) => x - y); const c = +v[Math.floor(v.length * .01)].toFixed(2); if (!worst || c < worst.c) worst = { c, s: e.s, warna: e.c }; }
      R[n][t] = worst;
    }
  }
  const q = Object.entries(R[n]); console.log(n, 'pagi', JSON.stringify(R[n][0]), 'malam', JSON.stringify(R[n][1]), 'terendah selama berganti', JSON.stringify(q.reduce((a, c) => (c[1].c < a[1].c ? c : a))), 'di bawah 4,5:', q.filter(([, v]) => v.c < 4.5).map(([t, v]) => [t, v.c, v.s]).join(' | ') || 'tidak ada'); await p.close();
}
await writeFile(`${OUT}/kontras.json`, JSON.stringify(R, null, 1)); await b.close();
