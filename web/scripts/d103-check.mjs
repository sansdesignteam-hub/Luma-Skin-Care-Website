// D-103, D-104: cek sambungan formula → Human moment, gerak HP, daftar formula HP, ajakan, dan jalur cadangan. Butuh `npm run preview`.
// Pakai: BASE=<url> LAMA=<url versi sebelum> node scripts/d103-check.mjs <out-dir>
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { launch, open, VP, wait, wheel, phase, state } from './d092-lib.mjs';
const OUT = process.argv[2], LAMA = process.env.LAMA; await mkdir(OUT, { recursive: true });
const b = await launch(), errors = [], checks = [], info = {};
const check = (n, ok, d) => { checks.push({ n, ok: !!ok, d }); console.log(ok ? 'lulus' : 'GAGAL', n, ok ? '' : JSON.stringify(d)); };
const hm = (p) => p.evaluate(() => { const h = __human, l = [...document.querySelectorAll('.hm-l')]; return { t: +h.t.toFixed(3), pos: +h.pos.toFixed(3), lit: h.lit, y: Math.round(scrollY), op: l.map((e) => +(+getComputedStyle(e).opacity).toFixed(2)), f: +(__story.pos - __story.f0).toFixed(3) }; });
const utuh = (s) => s.lit !== false && s.op.every((o) => o > .98);
const diam = async (p) => { await p.evaluate(() => document.querySelector('a[href="#boxes"]').click()); await phase(p, 'putaran'); await wait(900); };
/** geser jari sungguhan (CDP): satu usapan sejauh px */
const usap = async (p, px, vp) => { const c = await p.createCDPSession(); await c.send('Input.synthesizeScrollGesture', { x: vp.w / 2, y: vp.h * .7, yDistance: -px, speed: 1600, gestureSourceType: 'touch' }); await c.detach(); };

for (const n of ['d1440', 'p390']) {
  const vp = VP[n], p = await open(b, vp, { errors, tag: n }); await wait(600); await diam(p);
  const maju = (px = 160) => vp.mobile ? usap(p, px, vp) : wheel(p, px, { steps: 4 });
  // pelan: satu dorongan, lalu diam
  await maju(); await phase(p, 'putih'); await wait(1600); let s = await hm(p);
  check(`${n}: satu dorongan, lalu kalimat muncul sendiri`, utuh(s) && s.t === 1, s);
  const y0 = s.y; await wait(900); s = await hm(p); check(`${n}: scroll tidak bergerak sendiri sesudah diam`, s.y === y0, { y0, ...s });
  // dorongan berikutnya langsung berarti
  await maju(140); await wait(350); s = await hm(p); check(`${n}: dorongan berikutnya langsung menggerakkan foto`, s.t > 1.03, s);
  // bolak-balik di sambungan
  for (let i = 0; i < 4; i++) { await maju(-500); await wait(250); await maju(420); await wait(250); }
  await phase(p, 'putih', 12000); await wait(1800); s = await hm(p); check(`${n}: bolak-balik 4× di sambungan: kalimat utuh, tidak macet`, utuh(s), { ...s, v: await state(p) });
  // naik ke formula
  await maju(-900); await wait(400); if ((await state(p)).want !== 'diam') await maju(-300); await phase(p, 'putaran', 12000); await wait(900); s = await hm(p); let v = await state(p);
  check(`${n}: scroll naik kembali ke formula, kalimat hilang`, !s.lit && s.op[0] < .02 && v.phase === 'putaran', { ...s, v });
  // cepat sekaligus dari formula
  await (vp.mobile ? (async () => { for (let i = 0; i < 5; i++) await usap(p, 700, vp); })() : wheel(p, 3400, { steps: 20, tail: .5 })); await wait(300);
  const a = await state(p); await wait(3500); s = await hm(p); v = await state(p); check(`${n}: scroll sangat cepat sekaligus: tidak layar kosong`, s.t >= 1 && s.lit && (utuh(s) || s.t > 4) && v.phase === 'putih', { segera: a, ...s, v });
  // muat ulang tepat di sambungan
  for (const t of [1, 1.3]) { await p.evaluate((t) => scrollTo({ top: __human.posOf(t), behavior: 'instant' }), t); await wait(1600); await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.__human, { timeout: 20000 }); await wait(2500); s = await hm(p); check(`${n}: muat ulang di t=${t}: letak sama, kalimat utuh`, utuh(s) && Math.abs(s.t - t) < .03, s); }
  // ubah ukuran di sambungan
  await p.evaluate(() => scrollTo({ top: __human.posOf(1), behavior: 'instant' })); await wait(1500);
  await p.setViewport({ width: vp.w, height: vp.h - 110, deviceScaleFactor: 1, isMobile: !!vp.mobile, hasTouch: !!vp.mobile }); await wait(1800); s = await hm(p); check(`${n}: tinggi layar berubah di sambungan: kalimat tetap utuh`, utuh(s) && s.t < 1.2, s);
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: vp.dpr, isMobile: !!vp.mobile, hasTouch: !!vp.mobile }); await wait(1500);
  // satu warna sampai dasar layar
  for (const t of [1, 1.18]) { await p.evaluate((t) => scrollTo({ top: __human.posOf(t), behavior: 'instant' }), t); await wait(1500); const im = sharp(await p.screenshot()), m = await im.metadata(); const { data } = await im.extract({ left: Math.round(m.width * .3), top: Math.round(m.height * .84), width: Math.round(m.width * .16), height: m.height - Math.round(m.height * .84) }).removeAlpha().raw().toBuffer({ resolveWithObject: true }); let d = 0; for (let i = 0; i < data.length; i += 3) d = Math.max(d, Math.abs(data[i] - 248), Math.abs(data[i + 1] - 241), Math.abs(data[i + 2] - 231)); check(`${n}: dasar layar satu warna #F8F1E7 di t=${t}`, d <= 2, d); }
  await p.close();
}
{ // papan ketik lewat sambungan
  const p = await open(b, VP.d1440, { errors, tag: 'ketik' }); await wait(600); await diam(p);
  await p.keyboard.press('PageDown'); await phase(p, 'putih'); await wait(1600); const s = await hm(p); check('papan ketik: PageDown dari formula menampilkan kalimat', utuh(s), s); await p.close();
}
// gerak HP: lurus, kecepatan maksimum ≤ 2× minimum, paling banyak satu foto dan satu tekstur di belakang huruf
for (const n of ['p390', 'p375', 't768']) {
  const p = await open(b, VP[n], { errors, tag: n }); await p.evaluate(() => scrollTo({ top: __human.posOf(1), behavior: 'instant' })); await phase(p, 'putih'); await wait(2000);
  const r = await p.evaluate(async () => {
    const h = __human, e = [...document.querySelectorAll('.hm-ph, .hm-sm')], rows = [], P = h.plan, end = 1 + 4 * P.hold + 3 * P.roll, pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad'));
    for (let t = 1; t <= end; t += .02) { scrollTo({ top: h.posOf(t), behavior: 'instant' }); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))); const L = [...document.querySelectorAll('.hm-l')].map((x) => x.getBoundingClientRect()), T = L[0].top, B = L.at(-1).bottom; rows.push({ t: h.t, e: e.map((x) => { const r = x.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top, h: r.height, w: r.width, o: +getComputedStyle(x).opacity, di: r.bottom > T && r.top < B }; }) }); }
    return { kelas: e.map((x) => x.className), rows, pad };
  });
  const obj = r.kelas.map((k, i) => { const v = [], xs = []; for (let j = 1; j < r.rows.length; j++) { const a = r.rows[j - 1].e[i], c = r.rows[j].e[i], dt = r.rows[j].t - r.rows[j - 1].t; if (dt > .005 && a.y < VP[n].h && c.y + c.h > 0 && a.y !== c.y) { v.push(Math.abs(c.y - a.y) / dt); xs.push(c.x); } } return { k, v: v.length ? +(Math.max(...v) / Math.min(...v)).toFixed(2) : 1, dx: xs.length ? +(Math.max(...xs) - Math.min(...xs)).toFixed(2) : 0, oMinDiBelakang: Math.min(...r.rows.filter((q) => q.e[i].di).map((q) => +q.e[i].o.toFixed(2)), 1) }; });
  const maks = (f) => Math.max(...r.rows.map((q) => q.e.filter((x, i) => f(r.kelas[i]) && x.di && x.o > .02).length));
  info[`gerak-${n}`] = obj; const foto = maks((k) => /hm-ph/.test(k)), teks = maks((k) => /hm-sm/.test(k));
  check(`${n}: foto dan tekstur naik lurus`, obj.every((o) => o.dx < 1), obj); check(`${n}: kecepatan maksimum ≤ 2× minimum`, obj.every((o) => o.v <= 2), obj); check(`${n}: paling banyak satu foto dan satu tekstur di belakang kalimat`, foto <= 1 && teks <= 1, { foto, teks }); await p.close();
}
// daftar formula di HP
for (const [k, w, h] of [['390', 390, 844], ['375', 375, 667], ['360', 360, 740]]) {
  const ukur = async (base) => { const p = await open(b, { w, h, dpr: 2, mobile: true }, { errors, tag: 'daftar', query: '?intro=0', setup: base ? async (p) => { const go = p.goto.bind(p); p.goto = (u, o) => go(u.replace(/^https?:\/\/[^/]+\//, base), o); } : undefined }); await wait(500); await p.evaluate(() => scrollTo({ top: __story.posOf(__story.f0 + .3), behavior: 'instant' })); await phase(p, 'putaran'); await wait(900);
    const r = await p.evaluate(() => { const L = document.querySelector('.fm-list'), c = [...L.querySelectorAll('button')]; return { kartu: L.getBoundingClientRect().height, sisi: L.getBoundingClientRect().bottom, baris: c.map((x) => { const s = x.querySelector('span') ?? x, g = document.createRange(); g.selectNodeContents(s); const i = x.querySelector('img'), ib = i?.getBoundingClientRect(), gr = g.getBoundingClientRect(); return { h: x.getBoundingClientRect().height, garis: new Set([...g.getClientRects()].map((q) => Math.round(q.top))).size, meluap: s.scrollWidth > s.clientWidth + 1, img: ib && { w: ib.width, jeda: +(gr.left - ib.right).toFixed(1), alt: i.alt, ok: i.complete && i.naturalWidth > 0 } }; }) }; });
    if (!base) { await p.tap('.fm-list li:nth-child(4) button'); await wait(1500); r.modal = await p.evaluate(() => { const d = document.querySelector('.fm-dialog'); return d ? { ada: d.checkVisibility(), nama: d.textContent.includes('Moisturizer') } : null; }); }
    await p.close(); return r; };
  const r = await ukur(); if (LAMA) { const l = await ukur(LAMA); r.kartuLama = l.kartu; } info[`daftar-${k}`] = r;
  check(`${k}: satu baris per nama, baris ≥ 44 px, gambar tampil`, r.baris.every((x) => x.garis === 1 && !x.meluap && x.h >= 44 && x.img.ok && x.img.alt === ''), r); check(`${k}: modal terbuka dari daftar`, r.modal?.ada && r.modal.nama, r.modal);
}
// cadangan
for (const [tag, o] of [['reduced motion', { reduce: true }], ['video 404', { setup: async (p) => { await p.setRequestInterception(true); p.on('request', (q) => /\.mp4/.test(q.url()) ? q.respond({ status: 404, body: '' }) : q.continue()); } }], ['save-data', { setup: (p) => p.evaluateOnNewDocument(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } })) }]]) for (const n of ['d1440', 'p390']) {
  const e2 = [], p = await open(b, VP[n], { errors: e2, tag, ...o }); await wait(600); await p.evaluate(() => scrollTo({ top: __story.posOf(__story.f0 + .3), behavior: 'instant' })); await wait(1500);
  if (n[0] === 'p') await usap(p, 200, VP[n]); else await wheel(p, 200, { steps: 4 }); await wait(4500); let s = await hm(p); check(`${tag} ${n}: kalimat tampil sesudah satu dorongan`, utuh(s), { ...s, v: await state(p) });
  await sharp(await p.screenshot()).webp({ quality: 70 }).toFile(`${OUT}/cadangan-${tag.replace(/ /g, '-')}-${n}-1.webp`);
  await p.evaluate(() => { const a = document.querySelector('.hm-ask'); const h = __human; scrollTo({ top: h.posOf ? h.posOf(h.full + .4) : a.getBoundingClientRect().top + scrollY - 200, behavior: 'instant' }); }); await wait(1800);
  const a = await p.evaluate(() => { const a = document.querySelector('.hm-ask'), g = a.querySelector('a'), r = a.getBoundingClientRect(); return { tampak: g.checkVisibility({ opacityProperty: true, visibilityProperty: true }), atas: r.top, bawah: r.bottom, vh: innerHeight, href: g.getAttribute('href') }; }); check(`${tag} ${n}: ajakan tampil di atas potret`, a.tampak && a.atas >= 0 && a.bawah <= a.vh + 1 && a.href === '#collection', a);
  await sharp(await p.screenshot()).webp({ quality: 70 }).toFile(`${OUT}/cadangan-${tag.replace(/ /g, '-')}-${n}-2.webp`); await p.close();
}
{ // frame saat sambungan, CPU 4×
  for (const n of ['d1440', 'p390']) { const p = await open(b, VP[n], { errors, tag: 'frame' }); await p.emulateCPUThrottling(4); await wait(1200); await diam(p);
    await p.evaluate(() => { window.__f = []; let l = performance.now(); const k = (t) => { __f.push(t - l); l = t; requestAnimationFrame(k); }; requestAnimationFrame(k); }); await wheel(p, 160, { steps: 4 }); await phase(p, 'putih'); await wait(1800);
    const f = (await p.evaluate(() => __f.slice(2))).sort((a, c) => a - c); info[`frame-sambungan-${n}-4x`] = { frame: f.length, median: +f[f.length >> 1].toFixed(1), p95: +f[Math.floor(f.length * .95)].toFixed(1), maks: +f.at(-1).toFixed(1), lewat33: f.filter((x) => x > 34).length }; check(`${n}: frame sambungan CPU 4× p95 ≤ 20 ms`, f[Math.floor(f.length * .95)] <= 20, info[`frame-sambungan-${n}-4x`]); await p.close(); }
}
check('console tanpa galat', !errors.length, errors.slice(0, 5));
console.log(JSON.stringify(Object.fromEntries(Object.entries(info).filter(([k]) => !/^daftar/.test(k))), null, 0)); for (const k of ['390', '375', '360']) console.log(k, info[`daftar-${k}`].kartuLama, '→', info[`daftar-${k}`].kartu);
console.log(`${checks.filter((c) => c.ok).length}/${checks.length} lulus`); await writeFile(`${OUT}/check.json`, JSON.stringify({ lulus: checks.filter((c) => c.ok).length, dari: checks.length, checks, info, errors }, null, 1)); await b.close();
