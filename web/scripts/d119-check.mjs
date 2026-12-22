// D-119: cek karton terbuka (L-39), barisan akhir (L-30), dan karton di HP (L-31). Butuh `npm run build` dan `node scripts/d105-serve.mjs`.
//   BASE=http://localhost:4185/ node scripts/d119-check.mjs [layar|waktu] [json]
// "layar": lima ukuran layar, satu browser per ukuran, bersamaan (tab latar dalam satu browser membekukan rAF). "waktu": ketajaman dan frame, sendirian.
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import sharp from 'sharp';
import { at, go, launch, wait } from './d108-lib.mjs';
const [part, file] = [process.argv[2] || '', process.argv[3]], WEB = path.resolve(import.meta.dirname, '..');
const VP = { d1440: { w: 1440, h: 900, dpr: 1 }, t768: { w: 768, h: 1024, dpr: 2, mobile: true }, p390: { w: 390, h: 844, dpr: 3, mobile: true }, d1920: { w: 1920, h: 1080, dpr: 1 }, p375: { w: 375, h: 667, dpr: 2, mobile: true } };
const WIDE = { d1440: .6, p390: .85 }, IDS = ['cleanser', 'toner', 'serum', 'moisturizer'];
let bad = 0; const all = {}, check = (vp, n, ok, info) => { if (!ok) bad++; (all[vp] ??= {})[n] = { ok, info }; console.log(ok ? 'OK   ' : 'GAGAL', vp, n, JSON.stringify(info ?? '')); };

/** alat di dalam halaman: gambar daftar pass, baca pikselnya, dan proyeksikan titik karton (meter) ke piksel CSS panggung */
const tools = () => {
  const O = __outro, cv = document.querySelector('.ot-gl'), c2 = document.createElement('canvas'), g = c2.getContext('2d', { willReadFrequently: true });
  const T = window.T = {
    size: { cleanser: [.058, .054, .165], toner: [.058, .054, .168], serum: [.044, .042, .125], moisturizer: [.082, .078, .076] },
    shot(list, x = 0, y = 0, w = O.g.W, h = O.g.H) { O.set.draw(list); const s = cv.width / O.g.W; c2.width = Math.round(w * s); c2.height = Math.round(h * s); g.drawImage(cv, Math.round(x * s), Math.round(y * s), c2.width, c2.height, 0, 0, c2.width, c2.height); return { d: g.getImageData(0, 0, c2.width, c2.height).data, w: c2.width, h: c2.height, s }; },
    at(d, X, Y, Z) { const a = d.az * Math.PI / 180, e = d.el * Math.PI / 180, q = X * Math.sin(a) + Z * Math.cos(a), far = 1 - (Y * Math.sin(e) + q * Math.cos(e)); return [d.x + (X * Math.cos(a) - Z * Math.sin(a)) / far * d.k, d.y - (Y * Math.cos(e) - q * Math.sin(e)) / far * d.k]; },
    px(i, x, y, ox = 0, oy = 0) { const p = (Math.round((y - oy) * i.s) * i.w + Math.round((x - ox) * i.s)) * 4; return [...i.d.slice(p, p + 4)]; },
    bare: (l) => l.map(d => ({ ...d, product: null })),
    box(list) { const i = T.shot(list); let l = 1e9, t = 1e9, r = -1, b = -1; for (let y = 0; y < i.h; y++) for (let x = 0; x < i.w; x++) if (i.d[(y * i.w + x) * 4 + 3] > 40) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); } return [l, t, r + 1, b + 1].map(v => v / i.s); },
  };
};
const inks = { cleanser: '#B57469', toner: '#AA7947', serum: '#946D80', moisturizer: '#808268' };

async function layar(vp) {
  const b = await launch(), errors = [], p = await at(b, VP[vp], { errors }), ok = (n, v, i) => check(vp, n, v, i), V = VP[vp];
  await p.evaluate(tools);
  // ---------- L-39: bagian dalam, flap, tepi, logo tutup, produk dari dalam ----------
  await go(p, .27);
  const inner = await p.evaluate((inks, IDS) => IDS.map((id, k) => {
    const d = __outro.poses([.27, .33, .42, .52][k]).find(d => d.id === id), [w, dp, h] = T.size[id], i = T.shot(T.bare([d]));
    const hue = (c) => { const m = Math.max(...c.slice(0, 3)), n = Math.min(...c.slice(0, 3)); return { sat: +((m - n) / m).toFixed(2), v: m }; }, lum = (c) => Math.round(.3 * c[0] + .59 * c[1] + .11 * c[2]);
    const want = [1, 3, 5].map(n => parseInt(inks[id].slice(n, n + 2), 16)), W = hue(want);
    // dinding belakang bagian dalam, 4 mm dan makin dalam di bawah bibir; flap kiri dan kanan di tengah panelnya (45° ke luar)
    const wall = [.004, .5, 1].map(f => { const y = f < .1 ? f : dp * Math.tan(d.el * Math.PI / 180) * .5 * f; return lum(T.px(i, ...T.at(d, -w * .12, h - y, -dp / 2 + .001))); }), f = .012 * Math.SQRT1_2 * w / .058;
    const flap = [-1, 1].map(s => T.px(i, ...T.at(d, s * (w / 2 + f), h + f, 0))), F = flap.map(hue);
    return { id, dinding: wall, flap: F.map(x => x.sat), warna: W.sat, ok: wall[0] > wall[1] && wall[1] > wall[2] && wall[2] < 125 && flap.every(c => c[3] > 250) && F.every(x => Math.abs(x.sat - W.sat) < .13), tepi: +(.00045 * d.k * i.s).toFixed(2) };
  }), inks, IDS);
  ok('dinding dalam terlihat dan makin gelap; kedua flap berwarna dalam', inner.every(x => x.ok), inner);
  ok('tepi karton 0,45 mm, piksel kanvas', inner.every(x => x.tepi >= .6), inner.map(x => x.tepi));
  const lid = await p.evaluate((IDS) => IDS.map((id) => {
    const [w, dp, h] = T.size[id], runs = []; let run = null, print = 0;
    for (let n = 0; n <= 84; n++) {
      const q = +(.2 + n * .005).toFixed(3), d = __outro.poses(q).find(d => d.id === id && d.carton); if (!d) continue;
      let clear = false;
      if (d.carton.open === 1) {
        const L = (X, t) => T.at(d, X, h + t * .966, -dp / 2 - t * .259), c = [L(-w * .4, dp * .12), L(w * .4, dp * .12), L(-w * .4, dp * .92), L(w * .4, dp * .92)], x0 = Math.floor(Math.min(...c.map(v => v[0]))), x1 = Math.ceil(Math.max(...c.map(v => v[0]))), y0 = Math.floor(Math.min(...c.map(v => v[1]))), y1 = Math.ceil(Math.max(...c.map(v => v[1])));
        if (x0 >= 0 && x1 <= __outro.g.W && y1 <= __outro.g.H) {
          const l = __outro.poses(q), A = T.shot(T.bare(l), x0, y0, x1 - x0, y1 - y0), B = T.shot(l, x0, y0, x1 - x0, y1 - y0); let m = 0, hid = 0;
          const mid = A.d[((A.h >> 1) * A.w + 3) * 4 + 1]; // warna dasar tutup (hijau), cetakannya jauh lebih terang
          for (let Y = 0; Y < A.h; Y++) for (let X = Math.round(A.w * .2); X < A.w * .8; X++) { const z = (Y * A.w + X) * 4; if (A.d[z + 3] > 250 && A.d[z + 1] > mid + 45) { m++; if (Math.abs(A.d[z] - B.d[z]) + Math.abs(A.d[z + 1] - B.d[z + 1]) > 12) hid++; } }
          print = Math.max(print, m); clear = m > 20 && hid === 0;
        }
      }
      if (clear) { run ??= [q, q]; run[1] = q; } else if (run) { runs.push(run); run = null; }
    }
    if (run) runs.push(run); const best = runs.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0] ?? [0, 0];
    return { id, dari: best[0], sampai: best[1], lama: +(best[1] - best[0]).toFixed(3), piksel: print };
  }), IDS);
  ok('logo dan teks tutup utuh ≥ 0,04 p', lid.every(x => x.lama >= .04), lid);
  const into = await p.evaluate((IDS) => IDS.map((id, k) => {
    const [w, dp, h] = T.size[id]; let half = 0, broke = 0, seen = 0;
    for (let n = 0; n <= 10; n++) { // selama botol masuk: dinding depan tidak pernah tertembus, dan sebagian botol tertutup dinding itu
      const d = __outro.poses(.29 + k * .07 + n * .01).find(d => d.id === id); if (!d.product || d.carton.open < 1) continue;
      const A = T.shot(T.bare([d])), B = T.shot([d]);
      for (let a = 0; a < 9; a++) for (let c = 0; c < 9; c++) { const [x, y] = T.at(d, w * (-.45 + a * .1125), h * (.08 + c * .105), dp / 2); if (x < 1 || x > __outro.g.W - 1) continue; const P = T.px(A, x, y), Q = T.px(B, x, y); seen++; if (Math.abs(P[0] - Q[0]) + Math.abs(P[1] - Q[1]) + Math.abs(P[2] - Q[2]) > 6) broke++; }
      if (d.product.y < h && d.product.y + __outro.set.info(id).h > h) half++;
    }
    return { id, tembus: broke, titik: seen, separuhMasuk: half, sisaRuang_mm: __outro.set.info(id).spare.map(v => +(v * 1000).toFixed(1)) };
  }), IDS);
  ok('produk masuk di balik dinding depan, tidak menembus, muat', into.every(x => !x.tembus && x.titik > 100 && x.separuhMasuk > 0 && x.sisaRuang_mm.every(v => v > 0)), into);

  // ---------- L-30: barisan ----------
  const row = {};
  for (const [name, q] of [['judul', .82], ['footer', 1]]) {
    await go(p, q);
    row[name] = await p.evaluate(() => {
      const H = innerHeight, rect = (e) => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }, see = (e) => { let o = 1; for (let n = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden') return 0; o *= +s.opacity; } return o; };
      const box = T.box(__outro.poses(__outro.p)), text = [...document.querySelectorAll('.ot-fin h2, .ot-fin p, .ot-foot > *')].filter(e => see(e) > .5).map(rect), nav = [...document.querySelectorAll('.nav a, .nav button')].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }).filter(r => r[3] > 0 && r[3] < 130 && r[2] > r[0]);
      const rows = [...nav, ...text, box].sort((a, b) => a[1] - b[1]); let end = 0, gap = 0; for (const r of rows) { gap = Math.max(gap, r[1] - end); end = Math.max(end, r[3]); } gap = Math.max(gap, H - end);
      return { lebar: +((box[2] - box[0]) / innerWidth).toFixed(3), tinggi_px: Math.round(box[3] - box[1]), kosong: +(gap / H).toFixed(3), kiri: Math.round(box[0]), kanan: Math.round(innerWidth - box[2]) };
    });
  }
  if (WIDE[vp]) ok(`barisan ≥ ${WIDE[vp] * 100}% lebar, jarak kosong ≤ 18% tinggi`, Object.values(row).every(r => r.lebar >= WIDE[vp] && r.kosong <= .18), row);
  else ok('barisan di dalam layar', Object.values(row).every(r => r.kiri >= 0 && r.kanan >= 0), row);
  // tumpang tindih teks dan karton, dan "tidak ada layar yang hanya berisi karton": sepanjang barisan sampai footer
  const hit = []; let alone = 9;
  for (let q = .6; q <= 1.001; q += .02) {
    await go2(p, Math.min(1, q));
    const r = await p.evaluate(() => {
      const op = (e) => { let o = 1; for (let n = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden') return 0; o *= +s.opacity; } return o; };
      const i = T.shot(__outro.poses(__outro.p)), out = []; let max = 0;
      for (const e of document.querySelectorAll('.ot-fin h2, .ot-fin p, .ft-hello, .ft-mail, .ft-links a, .ft-note, .ft-copy, .ft-social a, .ft-top')) {
        const o = op(e); if (o < .03) continue; const R = document.createRange(); R.selectNodeContents(e); const b = R.getBoundingClientRect(); if (b.top < innerHeight - 8 && b.bottom > 0) max = Math.max(max, o);
        let n = 0; for (let y = Math.max(0, b.top); y < Math.min(innerHeight, b.bottom); y += 3) for (let x = Math.max(0, b.left); x < Math.min(innerWidth, b.right); x += 3) if (T.px(i, x, y)[3] > 40) n++;
        if (n) out.push([e.className || e.tagName, +__outro.p.toFixed(2), n]);
      }
      return { out, max };
    });
    hit.push(...r.out); if (q > .66) alone = Math.min(alone, r.max);
  }
  ok('teks dan karton tidak pernah bertumpuk (p 0,60–1)', !hit.length, hit);
  ok('selalu ada teks bersama karton (opasitas teks terendah p > 0,66)', alone >= .25, +alone.toFixed(2));
  const move = await p.evaluate((IDS) => { let back = 0; const last = {}; for (let q = .6; q <= 1; q += .01) for (const d of __outro.poses(q)) { if (last[d.id] !== undefined && d.az > last[d.id] + 1e-6) back++; last[d.id] = d.az; } return { back, akhir: IDS.map(i => last[i]) }; }, IDS);
  ok('putaran satu arah, arah hadap akhir sama', !move.back && new Set(move.akhir).size === 1, move);
  await go(p, 1); await wait(500);
  const idle = await p.evaluate(() => ({ diam: __outro.idle, klik: [...document.querySelectorAll('.ot-foot a')].filter(a => { const r = a.getClientRects()[0], t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !(a === t || a.contains(t)); }).map(a => a.textContent) }));
  ok('footer: diam, semua tautan bisa diklik', idle.diam && !idle.klik.length, idle);
  ok('console bersih', !errors.length, errors);
  await b.close();
}

/** satu per satu: 3D memilih ketajamannya dari waktu gambar yang diukur, jadi browser lain yang berebut GPU mengubah hasilnya */
async function tajam(vp) {
  const b = await launch(), errors = [], p = await at(b, VP[vp], { errors, p: 1 }), ok = (n, v, i) => check(vp, n, v, i), V = VP[vp]; await wait(500);

  // ---------- L-31: ketajaman dan pertukaran gambar diam ↔ 3D ----------
  const sharpness = await p.evaluate(() => ({ kanvas: +(document.querySelector('.ot-gl').width / __outro.g.W).toFixed(2), dpr: devicePixelRatio }));
  if (V.mobile) ok('3D diam pada min(DPR, 2)', Math.abs(sharpness.kanvas - Math.min(2, V.dpr)) < .02, sharpness);
  const live = await sharp(await p.screenshot()).resize({ width: V.w }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  if (V.mobile) { await p.evaluate(() => scrollBy(0, -30)); await wait(60); ok('3D bergerak pada ≤ 1,5', await p.evaluate(() => __outro.ratio <= 1.5), await p.evaluate(() => __outro.ratio)); await go(p, 1); }
  await p.evaluate(() => __outro.stop3d()); await wait(400);
  const still = await sharp(await p.screenshot()).resize({ width: V.w }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const imgs = await p.evaluate(() => [...document.querySelectorAll('.ot-box img')].map(i => +(i.naturalWidth / i.getBoundingClientRect().width).toFixed(2)));
  if (V.mobile) ok('gambar diam ≥ 2× ukuran tampil', imgs.every(v => v >= 2), imgs); else ok('gambar diam, × ukuran tampil', imgs.every(v => v >= 1.5), imgs);
  // geseran: selisih terkecil di antara geseran −3..3 px harus di 0
  const W = live.info.width, Y0 = Math.round(V.h * .12), Y1 = Math.round(V.h * .62), sad = (dx, dy) => { let s = 0, n = 0; for (let y = Y0; y < Y1; y += 2) for (let x = 8; x < W - 8; x += 2) { s += Math.abs(live.data[(y * W + x) * 3 + 1] - still.data[((y + dy) * W + x + dx) * 3 + 1]); n++; } return s / n; };
  let best = [9e9, 0, 0]; for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) { const s = sad(dx, dy); if (s < best[0]) best = [s, dx, dy]; }
  ok('gambar diam ↔ 3D tidak bergeser', !best[1] && !best[2] && best[0] < 1.5, { geser: best.slice(1), selisih: +best[0].toFixed(2) });
  ok('console bersih', !errors.length, errors);
  await b.close();
}
const go2 = async (p, q) => { await p.evaluate((q) => scrollTo({ top: __outro.posOf(q), behavior: 'instant' }), q); await p.waitForFunction(() => Math.abs(__outro.p - __outro.goal) < .0005, { polling: 'raf' }); };

async function waktu(vp) {
  const b = await launch(), p = await at(b, VP[vp]), c = await p.createCDPSession(); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await wait(800);
  const d = await p.evaluate(() => new Promise((res) => { const d = [], a = __outro.posOf(-.05), z = __outro.posOf(1), t0 = performance.now(); let l = t0; const f = (t) => { d.push(t - l); l = t; const k = (t - t0) / 9000; scrollTo({ top: a + (z - a) * Math.min(1, k), behavior: 'instant' }); k < 1.05 ? requestAnimationFrame(f) : res(d); }; requestAnimationFrame(f); }));
  const s = d.slice(3).sort((x, y) => x - y), q = (k) => +s[Math.min(s.length - 1, Math.floor(s.length * k))].toFixed(1);
  check(vp, 'CPU 4×: gulir kartu → footer 9 dtk, p95 ≤ 20 ms', q(.95) <= 20, { p50: q(.5), p95: q(.95), maks: q(1), frame: s.length }); await b.close();
}
if (part !== 'waktu') {
  await Promise.all(['d1440', 't768', 'p390'].map(layar)); await Promise.all(['d1920', 'p375'].map(layar));
  const dir = (d) => fs.readdirSync(path.join(WEB, 'public', d)).reduce((s, f) => s + fs.statSync(path.join(WEB, 'public', d, f)).size, 0), html = fs.readFileSync(path.join(WEB, 'dist/index.html'), 'utf8'), js = /assets\/index-[^"]+\.js/.exec(html)[0];
  const kb = { karton: dir('hero3d/carton') / 1024 - 361.9, diam: dir('img/outro') / 1024 - 82.9, set3d: fs.statSync(path.join(WEB, 'public/hero3d/set3d.js')).size / 1024 - 28.53 }, sum = Object.values(kb).reduce((a, v) => a + v, 0), gz = gzipSync(fs.readFileSync(path.join(WEB, 'dist', js))).length / 1000; // dikurangi ukuran di 787d1cd
  check('bobot', 'aset naik ≤ 400 KB; JS awal naik ≤ 1 KB dari 79,02', sum <= 400 && gz - 79.02 <= 1, { naik_KB: +sum.toFixed(1), ...Object.fromEntries(Object.entries(kb).map(([k, v]) => [k, +v.toFixed(1)])), js_KB: +gz.toFixed(2) });
}
if (part !== 'layar') { for (const vp of ['d1440', 'p390', 't768']) await tajam(vp); for (const vp of ['d1440', 'p390']) await waktu(vp); }
if (file) fs.writeFileSync(file, JSON.stringify(all, null, 1));
console.log(bad ? `${bad} GAGAL` : 'SEMUA LULUS'); process.exit(bad ? 1 : 0);
