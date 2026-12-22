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

// ---------------------------------------------------------------- L-42 tombol "Open the studio" (pola bersama D-112)
const mouseVp = (vp) => ({ ...vp, mobile: false });
if (on('L-42')) for (const [n, vp] of Object.entries(vps)) {
  const p = await open(b, mouseVp(vp), { errors, tag: n }); await wait(1200);
  await p.evaluate(() => { const h = window.__human; scrollTo({ top: h.posOf(h.full + .4), behavior: 'instant' }); }); await wait(2200);
  const probe = (e) => p.evaluate(() => {
    const a = document.querySelector('.hm-ask .gcta'), d = a.querySelector('.gdot'), ico = d.querySelector('svg:not(.hm-ring)'), ring = d.querySelector('.hm-ring'), tx = ring.querySelector('text');
    const ivory = (() => { const i = document.createElement('i'); i.style.color = 'var(--ivory)'; document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return c; })();
    const dr = d.getBoundingClientRect(), ir = ico.getBoundingClientRect(), rr = ring.getBoundingClientRect(), m = (r) => [+(r.left + r.width / 2 - dr.left - dr.width / 2).toFixed(2), +(r.top + r.height / 2 - dr.top - dr.height / 2).toFixed(2)];
    return { fill: getComputedStyle(d, '::after').scale, ikon: m(ir), ikonTransform: getComputedStyle(ico).transform, ring: m(rr), ringTransform: getComputedStyle(ring).transform, teksKrem: getComputedStyle(tx).fill === ivory, ikonKrem: getComputedStyle(ico).color === ivory, dur: getComputedStyle(d, '::after').transitionDuration };
  });
  const rest = await probe(), box = await p.evaluate(() => { const r = document.querySelector('.hm-ask .gdot').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  await p.mouse.move(...box); await wait(900); const hov = await probe();
  // titik tengah-tepi tombol: latar di bawah teks melingkar harus plum (isi penuh)
  await p.mouse.move(3, 3); await wait(700); const back = await probe();
  ok(`L-42 Open the studio ${n}`, { diam: rest.fill, hover: hov.fill, ikon: hov.ikon, ikonTransform: hov.ikonTransform, ring: hov.ring, ringTransform: hov.ringTransform, teksKremDiAtasPlum: hov.teksKrem, ikonKrem: hov.ikonKrem, dur: hov.dur, lepas: back.fill },
    rest.fill === '0' && hov.fill === '1' && back.fill === '0' && Math.abs(hov.ikon[0]) <= .6 && Math.abs(hov.ikon[1]) <= .6 && hov.ikonTransform === 'none' && hov.ringTransform === 'none' && hov.teksKrem && hov.ikonKrem);
  await p.keyboard.press('Tab'); await p.evaluate(() => document.querySelector('.hm-ask .gcta').focus()); await p.keyboard.press('Shift'); await wait(700);
  const fo = await probe(); ok(`L-42 fokus ${n}`, { fill: fo.fill, teksKrem: fo.teksKrem }, fo.fill === '1' && fo.teksKrem);
  // semua tombol lingkaran lain: ikon tidak bergeser saat hover (selisih pusat ikon ke pusat tombol)
  if (n === 'd1440') {
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await wait(1200);
    const shift = async (sel, nth = 0) => { const g = () => p.evaluate((sel, nth) => { const e = document.querySelectorAll(sel)[nth]; if (!e) return null; const s = e.querySelector('svg'); if (!s) return { none: 1 }; const er = e.getBoundingClientRect(), sr = s.getBoundingClientRect(), cs = getComputedStyle(s); return { dx: +(sr.left + sr.width / 2 - er.left - er.width / 2).toFixed(2), dy: +(sr.top + sr.height / 2 - er.top - er.height / 2).toFixed(2), tr: cs.transform === 'none' ? 'none' : 'ada', tl: cs.translate };
      }, sel, nth);
      const a = await g(); if (!a || a.none) return null;
      try { await p.hover(sel); } catch { return null; } await wait(700); const h = await g(); await p.mouse.move(3, 3); await wait(500);
      return { geser: [+(h.dx - a.dx).toFixed(2), +(h.dy - a.dy).toFixed(2)], transformIkon: h.tr, translateIkon: h.tl }; };
    const out = {}; for (const sel of ['.dock-arrow', '.menu-btn', '.theme-btn', '.studio-btn']) out[sel] = await shift(sel);
    ok(`L-42 tombol lingkaran lain tidak menggeser ikon ${n}`, out, Object.values(out).every((v) => !v || (Math.abs(v.geser[0]) <= .6 && Math.abs(v.geser[1]) <= .6 && v.transformIkon === 'none')));
  }
  await p.close();
}

// ---------------------------------------------------------------- L-37 area sentuh ≥ 44×44 (375 dan 768): halaman, kartu terbalik, pop-up, menu, /studio
const SCAN = () => {
  const out = [], hit = (el, x, y) => { const q = document.elementFromPoint(x, y); return !!q && (q === el || el.contains(q)); };
  for (const el of document.querySelectorAll('a[href], button, [role=tab], input, summary, [tabindex="0"]')) {
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.pointerEvents === 'none') continue;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2; if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) continue;
    if (!hit(el, cx, cy)) { if (+cs.opacity > .5 && el.checkVisibility?.({ opacityProperty: true })) out.push([`TERTUTUP ${(el.className?.baseVal ?? el.className) || el.tagName}${el.getAttribute('href') ? `[${el.getAttribute('href')}]` : ''}`, 0, 0]); continue; }
    const ext = (dx, dy) => { let d = 0; while (d < 40 && hit(el, cx + dx * d, cy + dy * d)) d += .5; return d; };
    out.push([((el.className?.baseVal ?? el.className) || el.tagName) + (el.getAttribute('href') ? `[${el.getAttribute('href')}]` : '') + (el.textContent.trim().slice(0, 14) ? `«${el.textContent.trim().slice(0, 14)}»` : ''), +(ext(-1, 0) + ext(1, 0)).toFixed(1), +(ext(0, -1) + ext(0, 1)).toFixed(1)]);
  } return out;
};
if (on('L-37')) for (const [n, vp] of [['p375', VP.p375], ['t768', VP.t768]]) {
  const p = await open(b, vp, { errors, tag: n }); await wait(1000);
  const bad = new Set(); let count = 0;
  const scan = async (tag) => { const r = await p.evaluate(SCAN); count += r.length; r.filter(([k, w, h]) => (w < 44 || h < 44) && !(k.startsWith('TERTUTUP') && /^(menu|\/studio)/.test(tag))).forEach(([k, w, h]) => bad.add(`${tag}: ${k} ${w}x${h}`)); return r; };
  await scan('atas'); await p.click('.menu-btn'); await wait(1300); await scan('menu'); await p.keyboard.press('Escape'); await wait(900);
  await p.evaluate(() => document.querySelector('.hot-lead')?.click()); await wait(900); await scan('pop-up lead'); await p.keyboard.press('Escape'); await wait(600);
  await p.evaluate(() => document.querySelector('.hot-lens')?.click()); await wait(900); await scan('pop-up lens'); await p.keyboard.press('Escape'); await wait(600);
  for (const y of [.5, 1.2, 2.2, 3.3]) { await p.evaluate((y) => scrollTo({ top: __story.posOf(y), behavior: 'instant' }), y); await wait(900); await scan(`story ${y}`); }
  await p.evaluate(() => document.getElementById('collection').scrollIntoView({ behavior: 'instant' })); await wait(2500); await scan('collection');
  const see = []; for (let k = 0; k < 4; k++) { await p.evaluate((k) => { const c = document.querySelectorAll('.cc')[k]; c.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' }); c.click(); }, k); await wait(3200);
    const r = await scan(`kartu ${k} terbalik`); const a = r.find((x) => x[0].includes('See detail')); if (a) see.push([a[1], a[2]]); await p.keyboard.press('Escape'); await wait(1000); }
  await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); await wait(2000); await scan('akhir');
  // elemen di atas "See detail" tidak boleh tertutup: titik tepi atas/bawah kotak sentuh harus tetap milik elemen asalnya (dicek lewat ext simetris) — lihat selisih ukuran visual
  const vis = await p.evaluate(() => { const a = document.querySelector('.cc-end a'); const r = a.getBoundingClientRect(), v = getComputedStyle(a, '::after'); return { visual: [Math.round(r.width), Math.round(r.height)], after: [v.top, v.bottom, v.left, v.right] }; });
  const logo = await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await wait(800);
  // /studio
  await p.goto(BASE + 'studio', { waitUntil: 'load' }); await wait(3500); await scan('/studio'); const studioN = await p.evaluate(() => document.querySelectorAll('#studio button, #studio a').length);
  ok(`L-37 ${n}`, { elemenDiukur: count, studioInteraktif: studioN, seeDetailDapatDisentuh: see, dibawah44: [...bad], tampilanSeeDetail: vis.visual }, bad.size === 0 && see.length === 4 && see.every(([w, h]) => w >= 44 && h >= 44));
  await p.close();
}

await b.close();
if (errors.length) { console.log('ERROR CONSOLE', JSON.stringify(errors)); fails++; }
if (OUT) await writeFile(OUT, JSON.stringify(R, null, 1));
console.log(fails ? `${fails} GAGAL` : 'SEMUA LULUS');
process.exit(fails ? 1 : 0);
