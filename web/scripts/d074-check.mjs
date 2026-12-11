// D-074: transisi Hero → About (cek ringan, tanpa Lighthouse). Butuh `npm run preview` (BASE).
// Per konfigurasi (viewport, produk aktif, tema): strip frame turun (s 0 → 1,3) dan naik kembali, jumlah ring terlihat di tiap
// posisi, geometri ring About (pusat dan jari-jari lewat getScreenCTM, tidak terpengaruh putaran), keadaan Hero sesudah kembali,
// waktu frame selama transisi, loop render 3D berhenti di luar layar, dan kompilasi shader selama scroll.
// Pakai: node scripts/d074-check.mjs <out-dir> [filter nama konfigurasi]
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE || 'http://localhost:4173/';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = process.argv[2] || '../reports/d074-dev';
const ONLY = process.argv[3] || '';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const D = { w: 1440, h: 900, dpr: 1, mobile: false }, F = { w: 1440, h: 778, dpr: 1, mobile: false };
const P = { w: 390, h: 844, dpr: 2, mobile: true }, S = { w: 375, h: 667, dpr: 2, mobile: true };
const CONFIGS = [
  ['d1440-cleanser-light', D, 'cleanser', 'light'], ['d1440-serum-light', D, 'serum', 'light'], ['d1440-toner-dark', D, 'toner', 'dark'],
  ['d1440-moisturizer-light', D, 'moisturizer', 'light'], ['f1440x778-toner-light', F, 'toner', 'light'],
  ['p390-cleanser-light', P, 'cleanser', 'light'], ['p390-moisturizer-light', P, 'moisturizer', 'light'], ['p390-serum-dark', P, 'serum', 'dark'],
  ['p375-toner-light', S, 'toner', 'light'], ['d1440-reduced-light', D, 'serum', 'light', true],
].filter(([n]) => !ONLY || n.includes(ONLY));
const DOWN = [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1.0, 1.3];
const UP = [1.3, 1.0, .8, .6, .4, .2, 0];
await mkdir(`${OUT}/frames`, { recursive: true });
const results = [], errors = [];
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });

// ring terlihat: setiap akar pola tick (.ring-move, sisa .about-ring, atau SVG lain dengan circle[pathLength]) yang punya
// ukuran di layar, tidak visibility:hidden, dan opacity efektif (perkalian leluhur, termasuk lapisan pola) > 0,02
const RING_COUNT = () => {
  const eff = (el) => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') return 0; o *= +cs.opacity; } return o; };
  const roots = new Set();
  for (const c of document.querySelectorAll('circle[pathLength]')) roots.add(c.closest('.ring-move, .about-ring') || c.ownerSVGElement);
  const vis = [...roots].filter((r) => {
    const rect = r.getBoundingClientRect();
    if (!rect.width || rect.bottom < 0 || rect.top > innerHeight) return false;
    const layers = r.matches('.ring-move') ? [...r.querySelectorAll('svg')] : [r];
    return Math.max(...layers.map(eff)) > .02;
  });
  return { visible: vis.length, roots: roots.size, names: vis.map((r) => r.className.baseVal ?? r.className) };
};
const RING_GEO = () => {
  const c = document.querySelector('.ring-a circle'), m = c.getScreenCTM(), r = +c.getAttribute('r');
  return { cx: +m.e.toFixed(1), cy: +m.f.toFixed(1), r: +(r * Math.hypot(m.a, m.b)).toFixed(1), n: +c.getAttribute('pathLength'), ticks: [...document.querySelectorAll('.ring-a circle')].map((x) => +x.getAttribute('pathLength')) };
};
const HERO_STATE = () => ({
  p: document.querySelector('.hero').dataset.p, h3d: window.__h3d?.api?.product ?? null, h3dState: window.__h3d?.state,
  ring: getComputedStyle(document.querySelector('.ring-move')).transform, ringA: getComputedStyle(document.querySelector('.ring-a')).opacity,
  fade: getComputedStyle(document.querySelector('.hero-fade')).opacity, theme: document.documentElement.dataset.theme || 'light',
  cls: document.querySelector('.hero').className, inert: document.querySelector('.hero').inert,
});

for (const [name, vp, product, theme, reduce] of CONFIGS) {
  const p = await browser.newPage();
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: vp.dpr, isMobile: vp.mobile, hasTouch: vp.mobile });
  if (reduce) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push({ name, text: m.text() }); });
  p.on('pageerror', (e) => errors.push({ name, text: String(e) }));
  await p.evaluateOnNewDocument((t) => {
    try { localStorage.setItem('luma-theme', t); } catch { /* */ }
    // hitung kompilasi shader dan link program WebGL
    window.__gl = { compile: 0, link: 0, draw: 0 };
    for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) if (C) {
      const c = C.prototype.compileShader, l = C.prototype.linkProgram;
      C.prototype.compileShader = function (...a) { window.__gl.compile++; return c.apply(this, a); };
      C.prototype.linkProgram = function (...a) { window.__gl.link++; return l.apply(this, a); };
      for (const k of ['drawElements', 'drawArrays']) { const f = C.prototype[k]; C.prototype[k] = function (...a) { window.__gl.draw++; return f.apply(this, a); }; }
    }
  }, theme);
  await p.goto(`${BASE}?intro=0`, { waitUntil: 'networkidle0' });
  // 3D siap (atau tetap gambar diam), lalu pilih produk
  await p.waitForFunction(() => ['live', 'still'].includes(window.__h3d?.state), { timeout: 20000 }).catch(() => {});
  await p.evaluate((id) => document.querySelector(`[role=tab][data-p=${id}]`).click(), product);
  // 3D selesai berganti dan ketiga produk lain sudah dimuat (preload saat senggang), supaya waktu frame tidak tercampur pemuatan
  await p.waitForFunction(() => window.__h3d?.state !== 'live' || (window.__h3d.api?.mode === 'idle' && window.__h3d.marks?.all), { timeout: 20000 }).catch(() => {});
  await wait(1500);
  const before = await p.evaluate(HERO_STATE);
  const at = async (u) => { await p.evaluate((u) => scrollTo({ top: window.__story.posOf(u), behavior: 'instant' }), u); await wait(reduce ? 450 : 800); };

  // waktu frame selama transisi: scroll halus s 0 → 1,3 dalam ±2,6 dtk (langkah per frame), sambil menghitung shader
  const perf = await p.evaluate(async () => {
    const end = window.__story.posOf(1.3), gl0 = { ...window.__gl }, ft0 = window.__gl.draw;
    const d = []; let last = performance.now(); const t0 = last;
    await new Promise((done) => { const step = (t) => { d.push(t - last); last = t; const k = Math.min(1, (t - t0) / 2600); scrollTo({ top: end * k, behavior: 'instant' }); if (k < 1) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
    await new Promise((r) => setTimeout(r, 900));
    const ft1 = window.__gl.draw;
    await new Promise((r) => setTimeout(r, 1500));
    const ft2 = window.__gl.draw;
    d.shift(); const s = d.slice().sort((a, b) => a - b);
    return { n: d.length, median: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1), over25: +(100 * d.filter((x) => x > 25).length / d.length).toFixed(1),
      compiles: window.__gl.compile - gl0.compile, links: window.__gl.link - gl0.link, drawsDuring: ft1 - ft0, drawsAfterOffscreen: ft2 - ft1, h3d: window.__h3d?.state };
  });
  // kembali ke atas untuk strip
  await at(0); await wait(600);
  const down = [], up = [], rings = [];
  for (const u of DOWN) { await at(u); down.push(await p.screenshot()); rings.push({ dir: 'down', s: u, ...(await p.evaluate(RING_COUNT)) }); }
  const geo = await p.evaluate(RING_GEO);
  const mid = await p.evaluate(HERO_STATE);
  for (const u of UP) { await at(u); up.push(await p.screenshot()); rings.push({ dir: 'up', s: u, ...(await p.evaluate(RING_COUNT)) }); }
  // About lanjut sampai portal penuh: ring hilang bersama portal (sampel tambahan)
  for (const u of [1.6, 2.3, 2.9, 3.4, 3.6]) { await at(u); rings.push({ dir: 'about', s: u, ...(await p.evaluate(RING_COUNT)) }); }
  await at(0); await wait(900);
  const after = await p.evaluate(HERO_STATE);
  const strip = async (frames, file) => {
    const w = vp.mobile ? 195 : 360, imgs = await Promise.all(frames.map((f) => sharp(f).resize({ width: w }).toBuffer()));
    const h = (await sharp(imgs[0]).metadata()).height, cols = vp.mobile ? 6 : 4, rows = Math.ceil(imgs.length / cols);
    await sharp({ create: { width: w * cols, height: h * rows, channels: 3, background: '#fff' } })
      .composite(imgs.map((input, i) => ({ input, left: (i % cols) * w, top: Math.floor(i / cols) * h }))).webp({ quality: 72 }).toFile(file);
  };
  await strip(down, `${OUT}/strip-${name}-down.webp`);
  await strip(up, `${OUT}/strip-${name}-up.webp`);
  await sharp(down[10]).webp({ quality: 80 }).toFile(`${OUT}/frames/${name}-s1.0.webp`);
  await sharp(down[5]).webp({ quality: 80 }).toFile(`${OUT}/frames/${name}-s0.5.webp`);
  const stable = (o) => JSON.stringify({ p: o.p, h3d: o.h3d, ring: o.ring, ringA: o.ringA, fade: o.fade, theme: o.theme, inert: o.inert });
  results.push({ name, vp: `${vp.w}x${vp.h}`, product, theme, reduce: !!reduce, before, mid, after, restored: stable(before) === stable(after), geo, perf,
    ringMax: Math.max(...rings.filter((r) => r.s <= 3.4).map((r) => r.visible)), ringMinAbout: Math.min(...rings.filter((r) => r.s <= 2.9).map((r) => r.visible)), rings });
  console.log(name, JSON.stringify({ restored: stable(before) === stable(after), geo, perf, ring: [results.at(-1).ringMinAbout, results.at(-1).ringMax] }));
  await p.close();
}
await browser.close();
await writeFile(`${OUT}/d074-check.json`, JSON.stringify({ results, errors }, null, 1));
console.log('errors', errors.length, errors.slice(0, 5));
