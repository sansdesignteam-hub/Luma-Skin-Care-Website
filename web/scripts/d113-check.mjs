// D-113 L-24: tombol Hero di HP dan tablet. Butuh preview build ini (BASE, :4173) dan preview build dasar (BASE_REF, :4174).
// Pakai: node scripts/d113-check.mjs [outDir]
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { launch, open, wait, BASE } from './d092-lib.mjs';

const REF = process.env.BASE_REF || 'http://localhost:4174/', OUT = process.argv[2] || '../reports/d113';
await mkdir(OUT, { recursive: true });
const errors = [], R = {}; let fails = 0;
const ok = (k, v, pass) => { R[k] = { ...v, pass: !!pass }; if (!pass) fails++; console.log(pass ? 'LULUS' : 'GAGAL', k, JSON.stringify(v)); };
const IDS = ['cleanser', 'toner', 'serum', 'moisturizer'];
const VPS = { p360: { w: 360, h: 740, dpr: 2, mobile: true }, p390: { w: 390, h: 844, dpr: 2, mobile: true }, t768: { w: 768, h: 1024, dpr: 1, mobile: true } };
const b = await launch();
const lum = (c) => c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const ratio = (a, c) => { const [hi, lo] = [lum(a), lum(c)].sort((x, y) => y - x); return (hi + .05) / (lo + .05); };
const raw = async (p, clip) => (await sharp(await p.screenshot({ clip })).removeAlpha().raw().toBuffer());
/** kontras terburuk: warna teks/ikon terhadap setiap piksel latarnya (teks/ikon disembunyikan dulu) */
async function contrast(p, sel, hide, inset = 0) {
  const t = await p.evaluate((s) => { const e = document.querySelector(s), r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, c: getComputedStyle(e).color }; }, sel);
  const tag = await p.addStyleTag({ content: hide }); await wait(120);
  const d = await raw(p, { x: t.x + t.width * inset, y: t.y + t.height * inset, width: t.width * (1 - 2 * inset), height: t.height * (1 - 2 * inset) });
  await tag.evaluate((e) => e.remove());
  const fg = t.c.match(/[\d.]+/g).slice(0, 3).map(Number); let min = 99;
  for (let i = 0; i < d.length; i += 3) min = Math.min(min, ratio(fg, [d[i], d[i + 1], d[i + 2]]));
  return +min.toFixed(2);
}
// D-120: di layar sentuh gambar di bawah kanvas 3D digeser −200vw supaya hanya bayangannya yang tampil; yang diukur letak sebelum digeser
const boxes = (p) => p.evaluate(() => Object.fromEntries(['.h1', '.prod:not(.leaving) img', '.hot-lead', '.hot-lens', '.cta-hp', '.dock', '.dock-tabs', '[data-step="-1"]', '[data-step="1"]', '.seg', '.nav', '.ring-move']
  .map((s) => { const e = document.querySelector(s), r = e?.getBoundingClientRect(), off = e?.matches('.is-3d .prod img') && matchMedia('(pointer: coarse)').matches ? new DOMMatrix(getComputedStyle(e).transform).e : 0; return [s, r ? [r.x - off, r.y, r.width, r.height].map((v) => +v.toFixed(2)) : null]; })));
const pick = async (p, id) => { await p.click(`#tab-${id}`); await wait(3200); await p.evaluate(() => document.activeElement?.blur()); };

for (const [n, vp] of Object.entries(VPS)) for (const theme of ['light', 'dark']) {
  const tag = `${n} ${theme}`, p = await open(b, vp, { errors, tag, theme }); await wait(1500);
  const ref = await open(b, vp, { errors, tag: 'ref ' + tag, theme, query: '?intro=0', setup: async (q) => { await q.setRequestInterception(true); q.on('request', (r) => r.continue(r.url().startsWith(BASE) ? { url: r.url().replace(BASE, REF) } : {})); } }); await wait(1500);
  const r0 = await boxes(ref); await ref.close(); await p.bringToFront();
  const now = await boxes(p), prod = '.prod:not(.leaving) img';
  ok(`produk tidak mengecil, "+" tidak bergeser ${tag}`, { produk: now[prod], dasar: r0[prod], beda: [prod, '.hot-lead', '.hot-lens', '.h1', '.nav'].filter((s) => String(now[s]) !== String(r0[s])).map((s) => [s, now[s], r0[s]]) }, r0['[data-step="1"]'][2] > 0 && [prod, '.hot-lead', '.hot-lens', '.h1', '.nav'].every((s) => String(now[s]) === String(r0[s])));

  const arr = await p.evaluate(() => [...document.querySelectorAll('.dock-arrow')].map((e) => { e.focus(); return { d: getComputedStyle(e).display, fokus: document.activeElement === e }; }));
  ok(`panah tidak tampil ${tag}`, { arr }, arr.length === 2 && arr.every((a) => a.d === 'none' && !a.fokus));

  const perId = [];
  for (const id of IDS) {
    await pick(p, id);
    const s = await p.evaluate(() => {
      const R = (s) => document.querySelector(s).getBoundingClientRect(), c = R('.cta-hp'), t = document.querySelector('.cta-hp .cta-t'), tr = t.getBoundingClientRect(), g = R('.cta-hp .gdot'), k = R('.dock-tabs'), img = R('.prod:not(.leaving) img'), d = R('.dock');
      // alas produk yang terlihat (kotak berkas tanpa ruang kosong dan bayangan): --y0 + --bh dari mobVars
      const v = getComputedStyle(document.querySelector('.prod:not(.leaving)')), foot = img.top + img.height * (+v.getPropertyValue('--y0') + +v.getPropertyValue('--bh'));
      const segs = [...document.querySelectorAll('.seg')].map((e) => e.getBoundingClientRect()), sel = document.querySelector('.seg[aria-selected=true]'), ind = R('.dock-ind'), sr = sel.getBoundingClientRect();
      const hot = [...document.querySelectorAll('.hot')].map((e) => { const r = e.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2;
        const hit = [[-21.5, 0], [21.5, 0], [0, -21.5], [0, 21.5]].every(([x, y]) => e.contains(document.elementFromPoint(cx + x, cy + y)));
        return { inti: e.querySelector('.core').getBoundingClientRect().width, halo: getComputedStyle(e.querySelector('.halo')).display, area: r.width, hit }; });
      return { p: document.querySelector('.hero').dataset.p, sel: sel.dataset.p, teks: t.textContent, h: c.height, w: +c.width.toFixed(1), l: +c.left.toFixed(1), utuh: t.scrollWidth <= Math.ceil(tr.width) && c.left >= 0 && c.right <= innerWidth && tr.height < 30,
        panahDiDalam: g.left >= c.left && g.right <= c.right && g.top >= c.top && g.bottom <= c.bottom, bg: getComputedStyle(document.querySelector('.cta-hp')).backgroundColor,
        seg: segs.map((r) => r.width), tengah: +(k.x + k.width / 2 - innerWidth / 2).toFixed(2), indikator: +(ind.x - sr.x).toFixed(2), celahCtaDok: +(d.top - c.bottom).toFixed(1), celahProdukCta: +(c.top - foot).toFixed(1), hot };
    });
    const kontras = await contrast(p, '.cta-hp .cta-t', '.cta-hp .cta-t { color: transparent !important; background-image: none !important; }');
    const plus = [];
    for (const h of ['.hot-lead', '.hot-lens']) plus.push(await contrast(p, `${h} .core`, `${h} .core svg { visibility: hidden; }`, .28));
    perId.push({ id, ...s, kontras, plus });
    if (n === 'p390' && id === 'cleanser') await p.screenshot({ path: `${OUT}/hp-${theme === 'light' ? 'terang' : 'gelap'}.png` });
    if (n === 't768' && id === 'serum' && theme === 'light') await p.screenshot({ path: `${OUT}/tablet.png` });
  }
  ok(`CTA satu pil ≥48, utuh, panah di dalam ${tag}`, { cta: perId.map((x) => `${x.teks} ${x.w}×${x.h} @${x.l}`), bg: perId[0].bg }, perId.every((x) => x.h >= 48 && x.utuh && x.panahDiDalam && x.bg !== 'rgba(0, 0, 0, 0)'));
  ok(`kontras teks CTA ≥4,5 ${tag}`, { min: perId.map((x) => `${x.id} ${x.kontras}`) }, perId.every((x) => x.kontras >= 4.5));
  ok(`thumbnail ganti produk, ≥44, kapsul di tengah ${tag}`, { seg: perId[0].seg, tengah: perId[0].tengah, aktif: perId.map((x) => `${x.id}>${x.p}/${x.sel}/${x.indikator}`) }, perId.every((x) => x.p === x.id && x.sel === x.id && x.seg.every((w) => w >= 44) && Math.abs(x.tengah) <= 1 && Math.abs(x.indikator) <= 1));
  ok(`"+" 28 px, tanpa halo, area ≥44 ${tag}`, { hot: perId[0].hot }, perId.every((x) => x.hot.every((h) => h.inti === 28 && h.halo === 'none' && h.area >= 44 && h.hit)));
  ok(`ikon "+" terbaca (≥3:1) ${tag}`, { min: perId.map((x) => `${x.id} ${x.plus.join('/')}`) }, perId.every((x) => x.plus.every((c) => c >= 3)));
  ok(`jarak CTA ${tag}`, { ctaKeDok: perId.map((x) => x.celahCtaDok), produkKeCta: perId.map((x) => x.celahProdukCta) }, perId.every((x) => x.celahCtaDok >= 8 && x.celahProdukCta >= 0));

  await pick(p, 'cleanser');
  await p.focus('#tab-cleanser'); await p.keyboard.press('ArrowRight'); await wait(3200);
  const k1 = await p.evaluate(() => [document.querySelector('.hero').dataset.p, document.activeElement.id]);
  await p.keyboard.press('ArrowLeft'); await wait(3200);
  const k2 = await p.evaluate(() => [document.querySelector('.hero').dataset.p, document.activeElement.id]);
  ok(`panah keyboard pada tab ${tag}`, { kanan: k1, kiri: k2 }, k1.join() === 'toner,tab-toner' && k2.join() === 'cleanser,tab-cleanser');
  await p.evaluate(() => document.activeElement.blur());

  for (const [h, panel] of [['.hot-lead', '#hero-lead'], ['.hot-lens', '#hero-detail']]) {
    await p.click(h); await wait(1400);
    const o = await p.evaluate((h, q) => ({ buka: !document.querySelector(q).hidden, aria: document.querySelector(h).getAttribute('aria-expanded') }), h, panel);
    await p.keyboard.press('Escape'); await wait(1200);
    ok(`${h} membuka panel ${tag}`, o, o.buka && o.aria === 'true');
  }
  const diTitik = await p.evaluate(() => { const e = document.querySelector('.cta-hp'), r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); });
  await p.click('.cta-hp');
  await p.waitForFunction(() => document.querySelector('.fm.open'), { timeout: 20000 }).catch(() => {}); await wait(1200);
  const m = await p.evaluate(() => ({ buka: !!document.querySelector('.fm.open'), id: document.querySelector('.fm-slot:not([hidden])')?.dataset.p }));
  ok(`CTA membuka pop-up ${tag}`, { ...m, diTitik }, diTitik && m.buka && m.id === 'cleanser');
  await p.close();
}

// Desktop 1440×900: kotak elemen dan piksel Hero sama dengan build dasar (reduced motion supaya diam)
for (const theme of ['light', 'dark']) {
  const shot = async (base) => {
    const p = await open(b, { w: 1440, h: 900, dpr: 1 }, { errors, tag: 'd1440 ' + theme, theme, reduce: true, setup: base === BASE ? undefined : async (q) => { await q.setRequestInterception(true); q.on('request', (r) => r.continue(r.url().startsWith(BASE) ? { url: r.url().replace(BASE, base) } : {})); } });
    await p.mouse.move(2, 2); await wait(6000);
    const box = await boxes(p), arrows = await p.evaluate(() => [...document.querySelectorAll('.dock-arrow')].map((e) => getComputedStyle(e).display));
    const img = await sharp(await p.screenshot()).removeAlpha().raw().toBuffer(); await p.close();
    return { box, img, arrows };
  };
  const a = await shot(REF), c = await shot(BASE);
  let beda = 0, maks = 0; for (let i = 0; i < a.img.length; i += 3) { const d = Math.max(...[0, 1, 2].map((k) => Math.abs(a.img[i + k] - c.img[i + k]))); if (d > 2) beda++; maks = Math.max(maks, d); }
  const lain = Object.keys(a.box).filter((k) => String(a.box[k]) !== String(c.box[k]));
  ok(`desktop sama dengan dasar ${theme}`, { kotakBeda: lain, pikselBeda: beda, selisihMaks: maks, panah: c.arrows }, !lain.length && beda === 0);
}
const errs = errors.filter((e) => !/favicon|Failed to load resource.*404/.test(e.text));
ok('error console', { jumlah: errs.length, contoh: errs.slice(0, 3) }, !errs.length);
await b.close();
await writeFile(`${OUT}/d113-check.json`, JSON.stringify(R, null, 1));
console.log(fails ? `\n${fails} GAGAL` : '\nSEMUA LULUS');
process.exit(fails ? 1 : 0);
