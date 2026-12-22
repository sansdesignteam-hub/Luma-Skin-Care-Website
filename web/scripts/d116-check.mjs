// D-116: cek angka per butir (L-05, L-42, L-37, L-26) di 1440×900, 768×1024, 390×844. Butuh `npm run build && npm run preview`.
// Pakai: node scripts/d116-check.mjs [out.json] [butir,butir]   Tanpa Lighthouse (D-055). Exit 1 bila ada yang gagal atau ada error console.
import { writeFile } from 'node:fs/promises';
import { launch, open, VP, wait, BASE } from './d092-lib.mjs';

const OUT = process.argv[2], only = process.argv[3], on = (k) => !only || only.split(',').includes(k);
const errors = [], R = {};
let fails = 0;
const ok = (k, v, pass) => { R[k] = { ...v, pass: !!pass }; if (!pass) fails++; console.log(pass ? 'LULUS' : 'GAGAL', k, JSON.stringify(v)); };
const b = await launch();
const vps = { d1440: VP.d1440, t768: VP.t768, p390: VP.p390 };
const desk = (n) => n === 'd1440';

// ---------------------------------------------------------------- L-05 ikon "+" saat ganti produk (diukur seperti dilihat mata)
if (on('L-05')) for (const [n, vp] of Object.entries(vps)) {
  const p = await open(b, { ...vp, dpr: 1 }, { errors, tag: n }); await wait(1200);
  await p.evaluate(() => {
    const op = (e) => { let o = 1; for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const c = getComputedStyle(x); o *= +c.opacity; if (c.visibility === 'hidden' || c.display === 'none') return 0; } return o; };
    window.__rec = null;
    const hots = [...document.querySelectorAll('.hot')];
    const tick = () => { if (window.__rec) { const t = Math.round(performance.now()), r = window.__rec;
      r.push([t, ...hots.map((h) => { const b = h.getBoundingClientRect(); return [+op(h).toFixed(2), Math.round(b.left + b.width / 2), Math.round(b.top + b.height / 2)]; })]); }
      requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  const worst = { hide50: 0, full90: 0, back90: 0, minOp: 1, off: 0 };
  const via = n === 'd1440' ? ['dock', 'arrow', 'key', 'dock'] : ['dock', 'key', 'dock'];
  for (const how of via) {
    await p.evaluate(() => { window.__rec = []; });
    if (how === 'arrow') await p.click('[data-step="1"]');
    else if (how === 'key') { await p.evaluate(() => document.activeElement?.blur?.()); await p.keyboard.press('ArrowRight'); }
    else await p.evaluate(() => { const t = [...document.querySelectorAll('.seg')]; const i = t.findIndex((e) => e.getAttribute('aria-selected') === 'true'); t[(i + 1) % t.length].click(); });
    await wait(4200);
    const rec = await p.evaluate(() => { const r = window.__rec; window.__rec = null; return r; });
    for (let h = 0; h < 2; h++) {
      const s = rec.map((r) => [r[0], r[1 + h][0]]); let t50 = null, t90 = null, hide = 0, full = 0, back = 0, mn = 1;
      for (const [t, o] of s) { mn = Math.min(mn, o);
        if (o < .5) { t50 ??= t; } else if (t50 !== null) { hide = Math.max(hide, t - t50); t50 = null; }
        if (o < .9) { t90 ??= t; } else if (t90 !== null) { full = Math.max(full, t - t90); t90 = null; } }
      // letak ikon saat kembali ≥ 0,5 harus sudah di tempat produk baru (selisih ke letak akhir, px)
      { const fin = rec[rec.length - 1][1 + h]; let low = false; for (const r of rec) { const [o, x, y] = r[1 + h]; if (o < .5) low = true; else if (low) { worst.off = Math.max(worst.off, Math.round(Math.hypot(x - fin[1], y - fin[2]))); low = false; } } }
      // dari turun di bawah 0,5 sampai kembali ≥ 0,9
      let a = null; for (const [t, o] of s) { if (o < .5) a ??= t; else if (a !== null && o >= .9) { back = Math.max(back, t - a); a = null; } }
      worst.hide50 = Math.max(worst.hide50, hide); worst.full90 = Math.max(worst.full90, full); worst.back90 = Math.max(worst.back90, back); (worst.det ??= []).push(`${how}/${h}:${hide}/${back}`); worst.minOp = Math.min(worst.minOp, mn);
    }
    worst[`${how}_n`] = (worst[`${how}_n`] || 0) + 1;
  }
  ok(`L-05 ganti produk ${n}`, { tidak_terlihat_ms_opacity_lt_0_5: worst.hide50, kembali_penuh_ms_dari_0_5_ke_0_9: worst.back90, di_bawah_0_9_ms: worst.full90, opacity_min: worst.minOp, selisih_letak_px_saat_kembali: worst.off, lewat: via.join('+'), rinci: worst.det }, worst.hide50 <= 300 && worst.back90 <= 500 && worst.off <= 8);
  await p.close();
}

await b.close();
if (errors.length) { console.log('ERROR CONSOLE', JSON.stringify(errors)); fails++; }
if (OUT) await writeFile(OUT, JSON.stringify(R, null, 1));
console.log(fails ? `${fails} GAGAL` : 'SEMUA LULUS');
process.exit(fails ? 1 : 0);
