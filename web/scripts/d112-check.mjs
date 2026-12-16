// D-112: cek angka per kartu QA (L-38, L-42, L-40, L-43, L-41, L-37, L-05, L-29) di 1440×900, 768×1024, 390×844 (+ viewport tambahan L-40).
// Butuh `npm run build && npm run preview`. Pakai: node scripts/d112-check.mjs [out.json] [kartu,kartu]   (BASE=… untuk membandingkan build lain)
// Tanpa Lighthouse (D-055). Satu baris per ukuran: LULUS/GAGAL + angka; exit 1 bila ada yang gagal atau ada error console.
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { launch, open, VP, wait, wheel, BASE } from './d092-lib.mjs';

const OUT = process.argv[2], only = process.argv[3], on = (k) => !only || only.split(',').includes(k);
const errors = [], R = {};
let fails = 0;
const ok = (k, v, pass) => { R[k] = { ...v, pass: !!pass }; if (!pass) fails++; console.log(pass ? 'LULUS' : 'GAGAL', k, JSON.stringify(v)); };
const b = await launch();
const vps = { d1440: VP.d1440, t768: VP.t768, p390: VP.p390 };
const desk = (n) => n === 'd1440';
/** hover butuh pointer halus: ukuran layar sama, tanpa emulasi sentuh (di layar sentuh (hover: hover) salah, jadi hover memang tidak berlaku) */
const mouseVp = (vp) => ({ ...vp, mobile: false });
const IVORY = (p) => p.evaluate(() => { const e = document.createElement('i'); e.style.color = 'var(--ivory)'; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c; });
/** area klik sebenarnya: jarak dari titik tengah sampai elementFromPoint berhenti mengenai elemen (langkah .5 px, maks 40) */
const hitExtent = (p, sel, nth = 0) => p.evaluate((sel, nth) => {
  const el = document.querySelectorAll(sel)[nth]; if (!el) return null;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const ok = (x, y) => { const q = document.elementFromPoint(x, y); return !!q && (q === el || el.contains(q)); };
  const ext = (dx, dy) => { let d = 0; while (d < 40 && ok(cx + dx * d, cy + dy * d)) d += .5; return d; };
  return { w: ext(-1, 0) + ext(1, 0), h: ext(0, -1) + ext(0, 1) };
}, sel, nth);

// ---------------------------------------------------------------- L-38 tombol Menu
if (on('L-38')) for (const [n, vp] of Object.entries(vps)) for (const theme of ['light', 'dark']) {
  const p = await open(b, mouseVp(vp), { errors, tag: n, theme }); await wait(700);
  const ivory = await IVORY(p);
  const s = await p.evaluate(() => {
    const t = document.querySelector('.menu-t'), ic = document.querySelector('.menu-ic'), btn = document.querySelector('.menu-btn'), logo = document.querySelector('.logo').getBoundingClientRect();
    const tr = t.getBoundingClientRect(), ir = ic.getBoundingClientRect();
    return { buttons: document.querySelectorAll('.menu-btn').length, tag: btn.tagName, label: btn.getAttribute('aria-label'), letters: document.querySelectorAll('.menu-t .ml').length, hidden: t.getAttribute('aria-hidden'),
      tDisplay: getComputedStyle(t).display, gap: +(ir.left - tr.right).toFixed(2), ic: [ir.width, ir.height], logoOff: +(logo.left + logo.width / 2 - innerWidth / 2).toFixed(2) };
  });
  const phone = vp.w <= 600;
  const hitBtn = await hitExtent(p, '.menu-btn');
  if (!phone) {
    ok(`L-38 struktur+gap ${n} ${theme}`, { buttons: s.buttons, tag: s.tag, label: s.label, letters: s.letters, ariaHidden: s.hidden, gap: s.gap }, s.buttons === 1 && s.tag === 'BUTTON' && s.label === 'Open menu' && s.letters === 4 && s.hidden === 'true' && s.gap <= 0 && s.gap >= -1.5);
    // hover: huruf bergulir, lingkaran terisi plum dari tengah, ikon ikut berganti
    const before = await p.evaluate(() => ({ fill: getComputedStyle(document.querySelector('.menu-ic'), '::before').scale, y: getComputedStyle(document.querySelector('.ml > span')).translate }));
    await p.hover('.menu-ic'); await wait(900);
    const h = await p.evaluate(() => {
      const ic = document.querySelector('.menu-ic'), sp = [...document.querySelectorAll('.menu-t .ml')].map((m) => m.firstElementChild), cs = getComputedStyle(ic, '::before'), ico = getComputedStyle(ic);
      return { fill: cs.scale, bg: cs.backgroundColor, color: ico.color, y: sp.map((e) => getComputedStyle(e).translate), delay: sp.map((e) => getComputedStyle(e).transitionDelay), dur: getComputedStyle(sp[0]).transitionDuration, ease: getComputedStyle(sp[0]).transitionTimingFunction, fillDur: cs.transitionDuration, fillEase: cs.transitionTimingFunction };
    });
    const plum = await p.evaluate(() => { const e = document.createElement('i'); e.style.color = 'var(--muted-plum-700)'; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c; });
    ok(`L-38 hover ${n} ${theme}`, { sebelum: before, fill: h.fill, bg: h.bg, ikon: h.color, dur: h.dur, ease: h.ease, delay: h.delay.join('/') },
      h.fill === '1' && h.bg === plum && h.color === ivory && h.y.every((v) => /^0px -\d/.test(v)) && h.dur === '0.35s' && h.ease === 'cubic-bezier(0.4, 0, 0.2, 1)' && h.delay.join() === '0s,0.018s,0.036s,0.054s' && before.fill === '0');
    await p.mouse.move(5, 300); await wait(700);
    const out = await p.evaluate(() => getComputedStyle(document.querySelector('.menu-ic'), '::before').scale);
    ok(`L-38 lepas ${n} ${theme}`, { fill: out }, out === '0');
    // fokus keyboard = umpan balik setara
    await p.keyboard.press('Shift'); await p.evaluate(() => document.querySelector('.menu-btn').focus()); await wait(800);
    const f = await p.evaluate(() => ({ fill: getComputedStyle(document.querySelector('.menu-ic'), '::before').scale, y: getComputedStyle(document.querySelector('.ml > span')).translate, vis: document.querySelector('.menu-btn').matches(':focus-visible') }));
    ok(`L-38 fokus ${n} ${theme}`, f, f.vis && f.fill === '1' && /^0px -\d/.test(f.y));
    await p.evaluate(() => document.activeElement.blur());
  } else {
    ok(`L-38 HP ${n} ${theme}`, { buttons: s.buttons, tDisplay: s.tDisplay, ic: s.ic, hit: hitBtn, logoOff: s.logoOff }, s.buttons === 1 && s.tDisplay === 'none' && s.ic[0] === 40 && s.ic[1] === 40 && hitBtn.w >= 44 && hitBtn.h >= 44 && Math.abs(s.logoOff) <= 1);
  }
  if (!phone) ok(`L-38 logo di tengah ${n} ${theme}`, { logoOff: s.logoOff }, Math.abs(s.logoOff) <= 1);
  // panel tetap tumbuh dari ikon
  await p.click('.menu-btn'); await wait(60);
  const g = await p.evaluate(() => { const sh = document.querySelector('.menu-sheet'), c = getComputedStyle(sh).clipPath, ic = document.querySelector('.menu-ic').getBoundingClientRect(), r = sh.getBoundingClientRect();
    const m = c.match(/inset\((-?[\d.]+)px (-?[\d.]+)px (-?[\d.]+)px (-?[\d.]+)px/); if (!m) return { c };
    const [t, rt, bt, l] = m.slice(1).map(Number), cx = r.left + l + (r.width - l - rt) / 2, cy = r.top + t + (r.height - t - bt) / 2;
    return { dist: +Math.hypot(cx - (ic.left + ic.width / 2), cy - (ic.top + ic.height / 2)).toFixed(1), c: c.slice(0, 40) }; });
  await wait(1100);
  const opened = await p.evaluate(() => document.querySelector('.menu-btn').getAttribute('aria-expanded') === 'true' && !document.getElementById('menu').hidden && !document.querySelector('.menu-cta'));
  ok(`L-38 panel tumbuh dari ikon ${n} ${theme}`, { jarakPusatKeIkon: g.dist, terbuka: opened }, opened && g.dist !== undefined && g.dist < 40);
  await p.keyboard.press('Escape'); await wait(800);
  await p.close();
}

// ---------------------------------------------------------------- L-42 pola hover bersama
const circleState = (p, sel, pseudo, nth = 0) => p.evaluate((sel, pseudo, nth) => {
  const el = document.querySelectorAll(sel)[nth], cs = getComputedStyle(el, pseudo), svg = el.querySelector('svg'), er = el.getBoundingClientRect(), sr = svg.getBoundingClientRect(), sc = getComputedStyle(svg);
  const probe = document.createElement('i'); probe.style.color = 'var(--ivory)'; document.body.append(probe); const ivory = getComputedStyle(probe).color; probe.remove();
  return { fill: cs.scale, color: getComputedStyle(el).color === ivory, dur: cs.transitionDuration, ease: cs.transitionTimingFunction,
    dx: +(sr.left + sr.width / 2 - er.left - er.width / 2).toFixed(2), dy: +(sr.top + sr.height / 2 - er.top - er.height / 2).toFixed(2), tr: sc.transform, tl: sc.translate };
}, sel, pseudo, nth);
async function circle(p, label, sel, pseudo, { sel2 = sel, nth = 0 } = {}) {
  const rest = await circleState(p, sel, pseudo, nth);
  await p.hover(sel2); await wait(800);
  const hov = await circleState(p, sel, pseudo, nth);
  await p.mouse.move(3, 3); await wait(600);
  const back = await circleState(p, sel, pseudo, nth);
  ok(`L-42 ${label}`, { diam: rest.fill, hover: hov.fill, ikonKrem: hov.color, geserIkon: [hov.dx, hov.dy], transform: hov.tr, translate: hov.tl, dur: hov.dur, ease: hov.ease, lepas: back.fill },
    rest.fill === '0' && hov.fill === '1' && hov.color && Math.abs(hov.dx) <= .6 && Math.abs(hov.dy) <= .6 && hov.tr === 'none' && hov.tl === 'none' && hov.dur === '0.35s' && hov.ease === 'cubic-bezier(0.4, 0, 0.2, 1)' && back.fill === '0');
  // fokus keyboard
  await p.keyboard.press('Shift'); await p.evaluate((s, n) => { const e = document.querySelectorAll(s)[n]; (e.closest('a, button') ?? e).focus(); }, sel, nth); await wait(700);
  const fo = await circleState(p, sel, pseudo, nth);
  ok(`L-42 fokus ${label}`, { fill: fo.fill, ikonKrem: fo.color }, fo.fill === '1' && fo.color);
  await p.evaluate(() => document.activeElement?.blur());
}
if (on('L-42')) {
  for (const [n, vp] of Object.entries(vps)) {
    const p = await open(b, mouseVp(vp), { errors, tag: n }); await wait(1500);
    if (desk(n)) await circle(p, `panah produk Hero ${n}`, '.dock-arrow', '::before', { sel2: '[data-step="1"]', nth: 1 }); // D-113: panah hanya desktop
    if (desk(n)) { await p.click('.hot-lead'); await wait(1200); await circle(p, `↗ Meet the … ${n}`, '.cta .gdot', '::after', { sel2: '.cta' }); await p.keyboard.press('Escape'); }
    else await circle(p, `↗ Meet the … ${n}`, '.cta-hp .gdot', '::after', { sel2: '.cta-hp' });
    const rules = await p.evaluate(() => { let c = 0; for (const s of document.styleSheets) for (const r of s.cssRules) if (r.selectorText && /\.fc-arrow:hover(?!.*svg)/.test(r.selectorText)) c++; return c; });
    ok(`L-42 satu aturan bersama ${n}`, { aturanHoverFcArrow: rules }, rules <= 1);
    await p.close();
  }
  for (const [n, vp] of Object.entries(vps)) { // panah galeri dan × di pop-up produk
    const p = await open(b, mouseVp(vp), { errors, tag: n, query: '?intro=0#treat' }); await p.waitForFunction(() => document.querySelector('.fm.open'), { timeout: 30000 }).catch(() => {}); await wait(2500);
    const open1 = await p.evaluate(() => !!document.querySelector('.fm.open'));
    if (open1) { await circle(p, `panah galeri ${n}`, '.fm-slot:not([hidden]) .fc-arrow.next', '::before', {}); await circle(p, `× pop-up ${n}`, '.fm-x', '::before', {}); } else ok(`L-42 pop-up terbuka ${n}`, { open1 }, false);
    await p.close();
  }
}

// ---------------------------------------------------------------- L-40 sudut krem adegan formula
if (on('L-40')) for (const [w, h, d] of [[1280, 720, 'd1280'], [1512, 827, 'd1512'], [1920, 1080, 'd1920'], [2560, 1080, 'd2560'], [768, 1024, 't768'], [390, 844, 'p390']]) {
  const p = await open(b, { w, h, dpr: 1, mobile: w < 900 }, { errors, tag: d }); await wait(700);
  const res = [];
  for (const f of [.9, .95, .97, .98, .99, 1]) {
    await p.evaluate((f) => { const S = window.__story; const H = S.f0 - 2.5, u = H + 1.7 + f * .8; scrollTo({ top: S.posOf(u), behavior: 'instant' }); }, f); await wait(900);
    res.push([f, ...(await p.evaluate(() => { const m = document.querySelector('.f-media'), c = m.style.clipPath, r = m.getBoundingClientRect(), x = c.match(/circle\(([\d.]+)px at ([\d.]+)px ([\d.]+)px/);
      const corner = x ? Math.hypot(Math.max(+x[2], innerWidth - +x[2]), Math.max(+x[3], r.height - +x[3])) : 0; const on = [...document.querySelectorAll('.fx.on')].length;
      return [x ? +x[1] : c, +corner.toFixed(1), on]; }))]);
  }
  const at98 = res.filter((r) => r[0] >= .98), cut95 = res.find((r) => r[0] === .95);
  ok(`L-40 ${d} ${w}×${h}`, { progres_radius_sudut_hotspot: res.map((r) => r.join(':')).join(' ') },
    at98.every((r) => r[1] === 'none' || (typeof r[1] === 'number' && r[1] >= r[2])) && at98.every((r) => r[1] === 'none') && res.filter((r) => r[1] !== 'none').every((r) => r[3] === 0));
  await p.close();
}

// ---------------------------------------------------------------- L-43 garis tipis di "A Moment to"
if (on('L-43')) for (const n of ['d1440', 'p390']) {
  const vp = vps[n], p = await open(b, { ...vp, dpr: 2 }, { errors, tag: n }); await wait(700);
  await p.evaluate(() => scrollTo({ top: __human.posOf(1), behavior: 'instant' })); await wait(1500);
  const pl = await p.evaluate(() => __human.plan), T = [1.02, 1 + pl.hold * .5, 1 + pl.hold + pl.roll * .5, 1 + pl.hold * 1.5 + pl.roll, 1 + 2 * pl.hold + 1.5 * pl.roll, 1 + 2 * pl.hold + pl.roll * .5, 1 + pl.hold * .5];
  const stat = [], dev = [];
  for (const t of T) {
    await p.evaluate((t) => scrollTo({ top: __human.posOf(t), behavior: 'instant' }), t); await wait(800);
    const s = await p.evaluate(() => { const S = document.querySelector('.hm-slot').getBoundingClientRect(); return { r: [S.x, S.y, S.width, S.height], ws: [...document.querySelectorAll('.hm-w')].map((e) => { const r = e.getBoundingClientRect(), v = getComputedStyle(e).visibility, ov = Math.min(r.bottom, S.bottom) - Math.max(r.top, S.top); return { v, ov: +ov.toFixed(1), gap: +Math.min(Math.abs(r.top - S.bottom), Math.abs(r.bottom - S.top)).toFixed(1) }; }) }; });
    // lembar yang terlihat padahal tidak menutupi slot, atau tersembunyi tapi jaraknya < 5 % tinggi slot
    stat.push({ t: +t.toFixed(2), bocor: s.ws.filter((w) => w.v === 'visible' && w.ov <= 0.5).length, dekat: s.ws.filter((w) => w.v === 'hidden' && w.ov <= 0 && w.gap < s.r[3] * .05 - .5).length });
    if (t <= 1 + pl.hold) { // saat satu kata diam (tengah jeda kata 1); satu kata aktif: warna 1–3 px di dalam tepi atas/bawah slot harus sama dengan lembar aktif
      const [x, y, w, h] = s.r, dpr = 2, img = sharp(await p.screenshot()), { data, info } = await img.raw().toBuffer({ resolveWithObject: true }), W = info.width, C = info.channels;
      const px = (X, Y) => { const k = (Y * W + X) * C; return [data[k], data[k + 1], data[k + 2]]; };
      const cx = Math.round((x + w / 2) * dpr), ref = px(cx - Math.round(w * .1 * dpr), Math.round((y + h / 2) * dpr));
      let m = 0; for (const [a, c] of [[y + 1.5, y + 3], [y + h - 3, y + h - 1.5]]) for (let Y = Math.round(a * dpr); Y <= Math.round(c * dpr); Y++) for (let dx = -Math.round(w * .12 * dpr); dx <= Math.round(w * .12 * dpr); dx += 3) m = Math.max(m, Math.max(...px(cx + dx, Y).map((v, i) => Math.abs(v - ref[i]))));
      dev.push(m);
    }
  }
  ok(`L-43 ${n} lembar tidak aktif`, { posisi: stat.map((s) => `${s.t}:${s.bocor}/${s.dekat}`).join(' ') }, stat.every((s) => s.bocor === 0 && s.dekat === 0));
  ok(`L-43 ${n} garis di tepi slot (penyimpangan warna maks 0–255)`, { maks: Math.max(...dev), nilai: dev.join(',') }, Math.max(...dev) <= 12);
  await p.close();
}
if (on('L-43')) { // reduced motion: keempat kata terbaca, tidak tersembunyi
  const p = await open(b, vps.d1440, { errors, tag: 'rm', reduce: true }); await wait(900);
  const s = await p.evaluate(() => [...document.querySelectorAll('.hm-w')].map((e) => ({ v: getComputedStyle(e).visibility, w: Math.round(e.getBoundingClientRect().width) })));
  ok('L-43 reduced motion: empat kata terlihat', { s: s.map((x) => x.v + ':' + x.w).join(' ') }, s.length === 4 && s.every((x) => x.v === 'visible' && x.w > 20));
  await p.close();
}

// ---------------------------------------------------------------- L-41 tombol tanpa fungsi dan tujuan tautan
const NAME = { cleanser: 'Gel Cleanser', toner: 'Essence Toner', serum: 'Brightening Serum', moisturizer: 'Barrier Moisturizer' };
const HASH = { cleanser: '#cleanse', toner: '#prep', serum: '#treat', moisturizer: '#moisturize' };
const modalOf = (p) => p.evaluate(() => ({ open: !!document.querySelector('.fm.open'), id: document.querySelector('.fm-slot:not([hidden])')?.dataset.p ?? null, y: Math.round(scrollY) }));
async function expectModal(p, label, id, from, trigger) {
  await p.waitForFunction(() => document.querySelector('.fm.open'), { timeout: 20000 }).catch(() => {});
  await wait(1200);
  const m = await modalOf(p); const inView = await p.evaluate(() => { const r = document.querySelector('.fm-card')?.getBoundingClientRect(); return !!r && r.width > 200 && r.height > 200; });
  await p.keyboard.press('Escape'); await wait(1800);
  const after = await p.evaluate(() => ({ y: Math.round(scrollY), open: !!document.querySelector('.fm.open'), act: document.activeElement?.getAttribute('href') ?? document.activeElement?.getAttribute('aria-controls') ?? document.activeElement?.className ?? null }));
  ok(`L-41 ${label}`, { modal: m.id, y_buka: m.y, y_asal: from, y_tutup: after.y, fokus: after.act, tertutup: !after.open },
    m.open && m.id === id && inView && !after.open && (from === null || Math.abs(after.y - from) <= 4) && (trigger === null || [HASH[id], 'hero-lead', `cc-${id}`].includes(after.act)));
}
if (on('L-41')) {
  for (const [n, vp] of Object.entries(vps)) {
    const p = await open(b, vp, { errors, tag: n }); await wait(800);
    const txt = await p.evaluate(() => { const h = document.body.innerHTML; return { ritual: (h.match(/Add to ritual/g) || []).length, addThis: (h.match(/Add this ritual/g) || []).length, chapter: (h.match(/Read the chapter/g) || []).length, explore: (h.match(/Explore the ritual/g) || []).length, cls: ['cc-add', 'fd-add', 'ot-cta', 'menu-cta', 'st-add'].filter((c) => document.querySelector('.' + c)) }; });
    ok(`L-41 tombol dihapus ${n}`, txt, txt.ritual === 0 && txt.addThis === 0 && txt.chapter === 0 && txt.explore === 0 && txt.cls.length === 0);
    const see = await p.evaluate(() => [...document.querySelectorAll('.cc-end a')].map((a) => a.textContent + '→' + a.getAttribute('href')));
    ok(`L-41 teks See detail ${n}`, { see }, see.length === 4 && see.every((s) => s.startsWith('See detail→#')));
    // Studio: tanpa "Add this ritual"
    await p.click('.studio-btn'); await wait(2500);
    const st = await p.evaluate(() => ({ st: !!document.querySelector('.studio'), add: !!document.querySelector('.st-add'), txt: /Add this ritual/.test(document.querySelector('.studio')?.innerHTML ?? '') }));
    ok(`L-41 Studio tanpa Add this ritual ${n}`, st, st.st && !st.add && !st.txt);
    await p.close();
  }
  // CTA "Meet the …" Hero → modal produknya
  for (const [n, vp] of Object.entries(vps)) {
    const p = await open(b, vp, { errors, tag: n }); await wait(1500);
    for (const id of ['cleanser', 'toner', 'serum', 'moisturizer']) {
      if (await p.evaluate(() => scrollY) > 5) { await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await wait(1500); }
      await p.click(`#tab-${id}`); await wait(3500);
      if (desk(n)) { await p.click('.hot-lead'); await wait(1300); }
      const from = await p.evaluate(() => scrollY);
      await p.evaluate((s) => document.querySelector(s).click(), desk(n) ? '.cta' : '.cta-hp');
      await expectModal(p, `Meet the ${id} ${n}`, id, from, desk(n) ? 'hero-lead' : HASH[id]);
    }
    await p.close();
  }
  // footer Cleanse/Prep/Treat/Moisturize dan "See detail" di kartu Collection
  for (const n of ['d1440', 'p390']) for (const via of ['footer', 'kartu']) {
    const p = await open(b, vps[n], { errors, tag: n }); await wait(800);
    for (const [k, id] of ['cleanser', 'toner', 'serum', 'moisturizer'].entries()) {
      await p.evaluate(() => document.getElementById('collection').scrollIntoView({ behavior: 'instant' })); await p.waitForFunction(() => window.__outro, { timeout: 20000 }); await wait(1500);
      if (via === 'footer') {
        await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); await wait(2000);
        const from = await p.evaluate(() => scrollY);
        await p.evaluate((h) => document.querySelector(`.ft-links a[href="${h}"]`).click(), HASH[id]);
        await expectModal(p, `footer ${id} ${n}`, id, from, HASH[id]);
      } else {
        const sel = desk(n) ? `.cc[data-p=${id}]` : `.cc[data-p=${id}]`;
        await p.evaluate((s) => document.querySelector(s).scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' }), sel); await wait(800);
        await p.evaluate((i) => { const c = document.querySelectorAll('.cc')[i]; c.querySelector('.cc-btn').click(); }, k); await wait(1500);
        const from = await p.evaluate(() => scrollY);
        await p.evaluate((i) => document.querySelectorAll('.cc')[i].querySelector('.cc-end a').click(), k);
        await expectModal(p, `kartu See detail ${id} ${n}`, id, from, HASH[id]);
      }
    }
    await p.close();
  }
  // /#treat dan /#prep dibuka langsung
  for (const id of ['serum', 'toner']) for (const n of ['d1440', 'p390']) {
    const p = await open(b, vps[n], { errors, tag: n, query: `?intro=0${HASH[id]}` }); await wait(500);
    await expectModal(p, `buka langsung ${HASH[id]} ${n}`, id, null, null);
    await p.close();
  }
}

// ---------------------------------------------------------------- L-37 area sentuh ≥ 44 × 44 (HP dan tablet)
if (on('L-37')) for (const [n, vp] of [['p390', VP.p390], ['t768', VP.t768], ['p375', VP.p375]]) {
  const p = await open(b, vp, { errors, tag: n }); await wait(800);
  const bad = new Set(); let count = 0;
  const scan = async () => { const r = await p.evaluate(() => {
    const out = [], hit = (el, x, y) => { const q = document.elementFromPoint(x, y); return !!q && (q === el || el.contains(q)); };
    for (const el of document.querySelectorAll('a[href], button, [role=tab], input, summary')) {
      const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2; if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight || !hit(el, cx, cy)) continue;
      const ext = (dx, dy) => { let d = 0; while (d < 40 && hit(el, cx + dx * d, cy + dy * d)) d += .5; return d; };
      out.push([(el.className?.baseVal ?? el.className) + (el.getAttribute('href') ? `[${el.getAttribute('href')}]` : ''), ext(-1, 0) + ext(1, 0), ext(0, -1) + ext(0, 1)]);
    } return out; }); count += r.length; r.filter(([, w, h]) => w < 44 || h < 44).forEach(([k, w, h]) => bad.add(`${k} ${w}x${h}`)); };
  await scan(); await p.click('.menu-btn'); await wait(1200); await scan(); await p.keyboard.press('Escape'); await wait(900);
  for (const y of [.5, 1.2, 2.2, 3.3]) { await p.evaluate((y) => scrollTo({ top: __story.posOf(y), behavior: 'instant' }), y); await wait(900); await scan(); }
  await p.evaluate(() => document.getElementById('collection').scrollIntoView({ behavior: 'instant' })); await wait(2500); await scan();
  await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); await wait(2000); await scan();
  const logo = await hitExtent(p, '.logo');
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await wait(900); const logoTop = await hitExtent(p, '.logo');
  ok(`L-37 ${n}`, { elemenDiukur: count, dibawah44: [...bad], logo: logoTop }, bad.size === 0 && logoTop.w >= 44 && logoTop.h >= 44 && logo.w >= 0);
  await p.close();
}

// ---------------------------------------------------------------- L-05 ikon "+" Hero
if (on('L-05')) for (const [n, vp] of Object.entries(vps)) {
  const p = await b.newPage();
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: 1, isMobile: !!vp.mobile, hasTouch: !!vp.mobile });
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push({ tag: n, text: m.text() }); }); p.on('pageerror', (e) => errors.push({ tag: n, text: String(e) }));
  await p.evaluateOnNewDocument(() => {
    const T = window.__t = { dock: null, hot: null, hotOn: null, d0: false, h0: false };
    const op = (e) => { let o = 1; for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const c = getComputedStyle(x); o *= +c.opacity; if (c.visibility === 'hidden') return 0; } return o; };
    const tick = () => { const now = performance.now(), d = document.querySelector('.dock'), hot = [...document.querySelectorAll('.hot')].find((e) => getComputedStyle(e).display !== 'none');
      if (d) { const o = op(d); if (o < .1) T.d0 = true; if (T.d0 && T.dock === null && o >= .5) T.dock = Math.round(now); }
      if (hot) { const o = op(hot); if (o < .1) T.h0 = true; if (T.h0 && T.hot === null && o >= .5) T.hot = Math.round(now); }
      if (window.__sw && hot) window.__sw.push([Math.round(now), +op(hot).toFixed(2)]);
      requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  await p.goto(BASE + '?intro=1', { waitUntil: 'load' });
  await p.waitForFunction(() => !document.documentElement.classList.contains('intro-on') && document.querySelector('#intro')?.getBoundingClientRect().height === 0 || !document.documentElement.classList.contains('intro-on'), { timeout: 30000 }); await wait(1500);
  const t = await p.evaluate(() => window.__t);
  const click = await p.evaluate(() => { const hot = [...document.querySelectorAll('.hot')].find((e) => getComputedStyle(e).display !== 'none'), r = hot.getBoundingClientRect(), q = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { hit: !!q && (q === hot || hot.contains(q)), opacity: +getComputedStyle(hot).opacity }; });
  ok(`L-05 muat ${n}`, { dok_ms: t.dock, ikon_ms: t.hot, selisih: t.hot - t.dock, bisaDiklik: click.hit, opacity: click.opacity }, t.dock && t.hot && Math.abs(t.hot - t.dock) <= 500 && click.hit && click.opacity === 1);
  const worst = { a: 0, b: 0 };
  for (const dir of [1, 1, -1]) {
    await p.evaluate(() => { window.__sw = []; });
    if (desk(n)) await p.click(`[data-step="${dir}"]`);
    else await p.evaluate((d) => { const t = [...document.querySelectorAll('.seg')], i = t.findIndex((e) => e.getAttribute('aria-selected') === 'true'); t[(i + d + t.length) % t.length].click(); }, dir); // D-113: HP/tablet lewat thumbnail
    await wait(4500);
    const sw = await p.evaluate(() => window.__sw), lo = (th) => { let best = 0, s = null; for (const [tt, o] of sw) { if (o < th) { s ??= tt; best = Math.max(best, tt - s); } else s = null; } return best; };
    worst.a = Math.max(worst.a, lo(.05)); worst.b = Math.max(worst.b, lo(.5));
  }
  ok(`L-05 ganti produk ${n}`, { hilang_opacity_kurang_dari_0_05_ms: worst.a, redup_kurang_dari_0_5_ms: worst.b }, worst.a <= 300);
  await p.close();
}

// ---------------------------------------------------------------- L-29 hover kartu Collection
if (on('L-29')) {
  const vp = vps.d1440, st = (p) => p.evaluate(() => ({ hov: [...document.querySelectorAll('.cc')].map((e) => e.classList.contains('hov') ? 1 : 0).join(''), see: document.querySelector('.ot-see').classList.contains('on'), op: [...document.querySelectorAll('.cc-tex')].map((i) => +getComputedStyle(i).opacity) }));
  const ready = async (p) => { await p.evaluate(() => document.getElementById('collection').scrollIntoView({ behavior: 'instant' })); await p.waitForFunction(() => window.__outro, { timeout: 20000 }); await wait(500); };
  let p = await open(b, vp, { errors, tag: 'L-29' }); await ready(p);
  await p.evaluate(() => scrollTo({ top: __outro.posOf(0), behavior: 'instant' })); await wait(2500);
  const cs = await p.evaluate(() => [...document.querySelectorAll('.cc-turn')].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height * .4)]; }));
  const A = [], texDur = await p.evaluate(() => getComputedStyle(document.querySelector('.cc-tex')).transitionDuration.split(',')[0]);
  for (let i = 0; i < 4; i++) {
    await p.mouse.move(5, 5); await wait(300); await p.mouse.move(cs[i][0], cs[i][1], { steps: 8 });
    const t0 = Date.now(); let t90 = null; for (let k = 0; k < 60; k++) { const o = (await st(p)).op[i]; if (o >= .9 && t90 === null) t90 = Date.now() - t0; if (t90 !== null) break; await wait(16); }
    await wait(500); const s = await st(p); A.push({ i, hov: s.hov, see: s.see, tekstur: s.op[i], ms90: t90 });
  }
  ok('L-29 A kursor masuk ke tiap kartu', { texDur, A: A.map((a) => `${a.i}:${a.hov}/${a.see}/${a.tekstur}/${a.ms90}ms`).join(' ') }, A.every((a) => a.hov[a.i] === '1' && a.see && a.tekstur >= .95 && a.ms90 !== null && a.ms90 <= 600) && texDur === '0.3s');
  await p.close();
  p = await open(b, vp, { errors, tag: 'L-29' }); await ready(p);
  await p.evaluate(() => scrollTo({ top: __outro.posOf(.3), behavior: 'instant' })); await wait(1500);
  await p.mouse.move(cs[2][0], cs[2][1]); await wait(300);
  const tgt = await p.evaluate(() => __outro.posOf(0)), y0 = await p.evaluate(() => scrollY);
  await wheel(p, tgt - y0, { steps: 30, gap: 30 }); await wait(2500);
  const C = await st(p);
  ok('L-29 C kartu datang di bawah kursor diam (scroll berhenti)', { hov: C.hov, see: C.see, tekstur: C.op[2] }, C.hov === '0010' && C.see && C.op[2] >= .95);
  // kursor diam, kartu pergi (scroll naik): hover harus lepas
  await wheel(p, -900, { steps: 20, gap: 30 }); await wait(2000);
  const D = await st(p);
  ok('L-29 D kartu pergi dari bawah kursor: hover lepas', { hov: D.hov, see: D.see }, D.hov === '0000' && !D.see);
  await p.close();
  p = await open(b, vp, { errors, tag: 'L-29' }); await ready(p);
  await p.evaluate(() => scrollTo({ top: __outro.posOf(0), behavior: 'instant' })); await wait(2000);
  await p.mouse.move(cs[1][0], cs[1][1], { steps: 6 }); await wait(700);
  await p.mouse.click(cs[1][0], cs[1][1]); await wait(1500);
  const K = await p.evaluate(() => ({ open: __outro.open, inertBack: document.querySelectorAll('.cc-back:not([inert])').length }));
  ok('L-29 klik tetap membuka detail', K, K.open === 1);
  await p.close();
}

const errs = errors.filter((e) => !/favicon|Failed to load resource.*(404)/.test(e.text));
ok('error console', { jumlah: errs.length, contoh: errs.slice(0, 3) }, errs.length === 0);
await b.close();
if (OUT) await writeFile(OUT, JSON.stringify(R, null, 1));
console.log(fails ? `\n${fails} GAGAL` : '\nSEMUA LULUS');
process.exit(fails ? 1 : 0);
