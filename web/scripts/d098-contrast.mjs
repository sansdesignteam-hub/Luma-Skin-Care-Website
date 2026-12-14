// D-098, D-103, D-104: kontras navbar dan ajakan (ambang 4,5) serta kalimat besar (ambang 3, sasaran 4,5 saat foto lewat di
// belakangnya) terhadap latarnya di sepanjang scroll section Human. Warna teks dibaca dari halaman.
// Dua tangkapan (dengan dan tanpa teks) menunjukkan piksel huruf; latar di bawah huruf dirata-rata per petak 8 px, dan yang
// dicatat petak terburuk. Butuh `npm run preview`.
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { launch, open, VP, wait } from './d092-lib.mjs';
const out = process.argv[2], names = process.argv[3]?.split(',') ?? Object.keys(VP), STEP = +(process.env.STEP || .05);
const lin = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
const lum = (r, g, b) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b), cr = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
const b = await launch(), res = {};
for (const n of names) {
  const p = await open(b, { ...VP[n], dpr: 1 });
  await p.evaluate(() => scrollTo({ top: __human.posOf(1), behavior: 'instant' })); await wait(2600);
  const end = +process.env.END || await p.evaluate(() => __human.len + 1.6), rows = [];
  await p.addStyleTag({ content: '.bare .nav{opacity:0!important}.bare .hm-l:not(.hm-slotline),.bare .hm-ask :is(p,h3,em){color:transparent!important}' });
  const raw = async (bare) => { await p.evaluate((v) => document.documentElement.classList.toggle('bare', v), bare); await wait(60); return sharp(await p.screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true }); };
  for (let t = 1; t <= end + .01; t += STEP) {
    await p.evaluate((t) => scrollTo({ top: __human.posOf(t), behavior: 'instant' }), t); await p.evaluate(() => document.documentElement.classList.remove('bare')); await wait(+process.env.WAIT || 700);
    const R = await p.evaluate(() => {
      const box = (e, k) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e).color.match(/[\d.]+/g).map(Number); return { k, c, x: r.left, y: r.top, w: r.width, h: r.height }; }, o = [];
      for (const e of document.querySelectorAll('.nav .nl, .nav .logo-svg, .nav .menu-btn svg')) if (e.getBoundingClientRect().width) o.push(box(e, 'nav:' + (e.textContent || e.className.baseVal || 'menu')));
      const c = __human.covered(); // bagian kalimat yang sudah di balik potret tidak dihitung
      if (!c) for (const e of document.querySelectorAll('.hm-l:not(.hm-slotline)')) if (+getComputedStyle(e).opacity > .9) { const r = box(e, 'kalimat'); r.y += r.h * .12; r.h *= .76; o.push(r); }
      const a = document.querySelector('.hm-ask'); if (getComputedStyle(a).visibility === 'visible' && __human.pos < __human.len) for (const [s, k] of [['.hm-ask-l', 'ajakan:label'], ['h3', 'ajakan:judul'], ['h3 em', 'ajakan:on you'], ['.hm-ask-p', 'ajakan:kalimat']]) o.push(box(a.querySelector(s), k));
      return o;
    });
    const txt = (await raw(false)).data, { data, info } = await raw(true);
    for (const r of R) { let worst = 99;
      for (let y = r.y; y < r.y + r.h; y += 8) for (let x = r.x; x < r.x + r.w; x += 8) { const s = [0, 0, 0]; let c = 0;
        for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const X = Math.round(x + i), Y = Math.round(y + j); if (X < 0 || Y < 0 || X >= info.width || Y >= info.height) continue; const k = (Y * info.width + X) * 3; if (Math.abs(txt[k] - data[k]) + Math.abs(txt[k + 1] - data[k + 1]) + Math.abs(txt[k + 2] - data[k + 2]) < 40 ) continue; s[0] += data[k]; s[1] += data[k + 1]; s[2] += data[k + 2]; c++; }
        if (c > 5) worst = Math.min(worst, cr(lum(s[0] / c, s[1] / c, s[2] / c), lum(...r.c))); }
      rows.push([+t.toFixed(2), r.k, +worst.toFixed(2)]); }
  }
  const min = {}; for (const [t, k, v] of rows) if (!min[k] || v < min[k][0]) min[k] = [v, t];
  const fail = rows.filter(([, k, v]) => v < (k === 'kalimat' ? 3 : 4.5));
  res[n] = { min, gagal: fail }; console.log(n, JSON.stringify(min), '\n  di bawah ambang:', fail.length, JSON.stringify(fail.slice(0, 40))); await p.close();
}
if (out) await writeFile(out, JSON.stringify(res, null, 1)); await b.close();
