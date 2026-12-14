// Cek ringan produk Hero 3D (D-070), tanpa Lighthouse (D-055). Butuh `npm run preview` berjalan (BASE).
// Pakai: node scripts/hero3d-check.mjs [out-dir]     hasil: check.json dan tangkapan layar di out-dir
// Desktop 1440×900 (2 px perangkat) dan HP 390×844 (3 px perangkat, sentuh), terang dan gelap: empat produk, pergantian
// gambar diam → kanvas (beda piksel), drag mouse / usap, scroll HP, tombol "+", dok, keyboard, reduced motion, WebGL mati,
// jalur Intro, console, byte yang diunduh.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import zlib from 'node:zlib';
import { mkdir, writeFile, readFile, readdir } from 'node:fs/promises';

const BASE = process.env.BASE || 'http://localhost:4173/';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = process.argv[2] || '../reports/d070-dev';
const PRODUCTS = ['cleanser', 'toner', 'serum', 'moisturizer'];
const VPS = [{ name: 'desktop', w: 1440, h: 900, dpr: 2, mobile: false }, { name: 'phone', w: 390, h: 844, dpr: 3, mobile: true }];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await mkdir(OUT, { recursive: true });

const result = { base: BASE, chrome: null, runs: [], console: [], checks: [] };
const check = (name, ok, detail) => { result.checks.push({ name, ok: !!ok, detail }); console.log(ok ? 'PASS' : 'FAIL', name, detail ?? ''); };

async function launch(extra = []) {
  // GPU aktif di headless (sama dengan alat ukur 3D Designer)
  return puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', ...extra] });
}
async function open(browser, vp, { theme = 'light', query = '?intro=0', reduce = false } = {}) {
  const p = await browser.newPage();
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: vp.dpr, isMobile: vp.mobile, hasTouch: vp.mobile });
  if (reduce) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.evaluateOnNewDocument((t) => { try { localStorage.setItem('luma-theme', t); } catch { /* */ } }, theme);
  const tag = `${vp.name}-${theme}${reduce ? '-rm' : ''}${query.includes('intro=1') ? '-intro' : ''}`;
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) result.console.push({ tag, type: m.type(), text: m.text() }); });
  p.on('pageerror', (e) => result.console.push({ tag, type: 'pageerror', text: String(e) }));
  await p.goto(BASE + query, { waitUntil: 'load' });
  return p;
}
const state = (p) => p.evaluate(() => ({ ...window.__h3d, api: undefined, mode: window.__h3d?.api?.mode, product: window.__h3d?.api?.product, still: window.__h3d?.api?.still }));
async function until(p, fn, arg, ms = 15000) {
  const t = Date.now();
  while (Date.now() - t < ms) { if (await p.evaluate(fn, arg)) return true; await wait(100); }
  return false;
}
const live = (p) => until(p, () => window.__h3d?.state === 'live' || window.__h3d?.state === 'still', null, 20000);
/** 3D diam (tidak ada yang digambar), produk = id (bila diberikan) = produk Hero, pergantian selesai, tombol "+" sudah tampil penuh */
const resting = (p, id = null) => until(p, (id) => {
  const a = window.__h3d?.api, hero = document.querySelector('.hero'), hot = hero.querySelector('.hot');
  return a?.mode === 'idle' && a.still && (!id || a.product === id) && a.product === hero.dataset.p && !hero.querySelector('.prod.leaving') && getComputedStyle(hot).opacity === '1';
}, id, 12000);
const frame = (p) => p.evaluate(() => { const r = document.querySelector('.hero .prod:not(.probe):not(.leaving) img').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
const pick = (p, id) => p.evaluate((id) => document.querySelector(`[role=tab][data-p=${id}]`).click(), id);

/** beda mutlak rata-rata per kanal (0–255) dan bagian piksel yang berbeda > 24, di dalam kotak (px CSS) */
async function diff(a, b, box, dpr) {
  const r = { left: Math.max(0, Math.round(box.x * dpr)), top: Math.max(0, Math.round(box.y * dpr)) };
  const m1 = await sharp(a).metadata();
  r.width = Math.min(Math.round(box.w * dpr), m1.width - r.left); r.height = Math.min(Math.round(box.h * dpr), m1.height - r.top);
  const [x, y] = await Promise.all([a, b].map((f) => sharp(f).extract(r).removeAlpha().raw().toBuffer()));
  let sum = 0, big = 0;
  for (let i = 0; i < x.length; i += 3) { const d = Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])); sum += Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]); if (d > 24) big++; }
  return { mean: +(sum / x.length).toFixed(2), over24: +((big / (x.length / 3)) * 100).toFixed(2) };
}

const browser = await launch();
result.chrome = await browser.version();
const ONLY = process.env.ONLY || '';

if (!ONLY) for (const vp of VPS) {
  for (const theme of ['light', 'dark']) {
    const tag = `${vp.name}-${theme}`;
    const run = { tag, products: {} };
    result.runs.push(run);

    // 1. gambar diam saja (?3d=0) per produk: acuan pergantian
    const still = await open(browser, vp, { theme, query: '?intro=0&3d=0' });
    await wait(800);
    const stillShots = {};
    for (const id of PRODUCTS) {
      await pick(still, id); await wait(1600);
      stillShots[id] = { file: `${OUT}/still-${id}-${tag}.png`, box: await frame(still) };
      await still.screenshot({ path: stillShots[id].file });
    }
    check(`${tag}: ?3d=0 tidak mengunduh 3D`, (await still.evaluate(() => performance.getEntriesByType('resource').filter((e) => e.name.includes('/hero3d/')).length)) === 0);
    await still.close();

    // 2. 3D: muat, kanvas mengambil alih, empat produk
    const p = await open(browser, vp, { theme });
    const t0 = Date.now();
    await live(p);
    const s = await state(p);
    run.state = s;
    check(`${tag}: 3D tampil`, s.state === 'live', `${s.state} ${s.why || ''} probe ${s.marks.probeMs} ms, siap ${s.marks.live} ms (${Date.now() - t0} ms dinding)`);
    for (const id of [...PRODUCTS.filter((x) => x !== 'serum'), 'serum']) {
      await pick(p, id);
      const ok = await resting(p, id);
      await wait(300);
      const shot = `${OUT}/live-${id}-${tag}.png`;
      await p.screenshot({ path: shot });
      const st = await state(p);
      const d = await diff(stillShots[id].file, shot, stillShots[id].box, vp.dpr);
      run.products[id] = { rest: ok, product: st.product, swapDiff: d };
      check(`${tag}: ${id} 3D diam dan sama dengan gambar diam`, ok && st.product === id && d.mean < 4, `beda rata-rata ${d.mean}/255, >24: ${d.over24}%`);
    }
    // gambar diam di bawah kanvas = produk aktif (cadangan)
    check(`${tag}: gambar diam cadangan = produk aktif`, await p.evaluate(() => document.querySelector('.hero .prod:not(.probe):not(.leaving)').dataset.p === window.__h3d.api.product));

    // 3. tombol "+", dok, dan CTA tetap di atas kanvas
    const hits = await p.evaluate(() => [...document.querySelectorAll('.hero .hot, .hero [role=tab], .hero .dock-arrow, .hero .cta-hp')].filter((e) => e.getClientRects().length && getComputedStyle(e).display !== 'none').map((e) => {
      const r = e.getBoundingClientRect(); const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { el: e.className || e.getAttribute('role'), ok: !!at && (at === e || e.contains(at)) };
    }));
    check(`${tag}: tombol +, dok, CTA bisa diklik di atas kanvas`, hits.every((h) => h.ok), hits.filter((h) => !h.ok).map((h) => h.el).join(', '));

    // 4. drag (mouse di desktop, usap di HP)
    const cv = await p.evaluate(() => { const r = document.querySelector('.stage3d').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .55, top: r.top, h: r.height }; });
    const hotBefore = await p.evaluate(() => [...document.querySelectorAll('.hero .hot')].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; }));
    const before = await p.evaluate(() => window.__h3d.api.pose?.yaw ?? null);
    const frames0 = await p.evaluate(() => { window.__h3d.api.resetFrames?.(); return 0; });
    if (!vp.mobile) {
      await p.mouse.move(cv.x - 100, cv.y); await p.mouse.down();
      for (let i = 1; i <= 20; i++) { await p.mouse.move(cv.x - 100 + i * 10, cv.y); await wait(16); }
      const yaw = await p.evaluate(() => window.__h3d.api.pose.yaw);
      await p.mouse.up();
      check(`${tag}: drag 200 px memutar produk`, Math.abs(yaw - (before || 0)) > 1, `yaw ${(yaw * 180 / Math.PI).toFixed(0)}°`);
    } else {
      const cdp = await p.target().createCDPSession();
      // usap mendatar di atas produk: produk berputar, halaman dan produk aktif tidak berubah
      await cdp.send('Input.synthesizeScrollGesture', { x: Math.round(cv.x), y: Math.round(cv.y), xDistance: -160, yDistance: 0, gestureSourceType: 'touch', speed: 800 });
      await wait(200);
      const a = await p.evaluate(() => ({ yaw: window.__h3d.api.pose.yaw, sy: scrollY, sx: scrollX, p: document.querySelector('.hero').dataset.p }));
      check(`${tag}: usap mendatar memutar produk, tidak menggulir, tidak berganti produk`, Math.abs(a.yaw) > .5 && a.sy === 0 && a.sx === 0 && a.p === 'serum', `yaw ${(a.yaw * 180 / Math.PI).toFixed(0)}°, scroll ${a.sx},${a.sy}, produk ${a.p}`);
      await resting(p);
      // usap tegak di atas produk: halaman bergulir
      await cdp.send('Input.synthesizeScrollGesture', { x: Math.round(cv.x), y: Math.round(cv.y), xDistance: 0, yDistance: -300, gestureSourceType: 'touch', speed: 1200 });
      await wait(400);
      const b = await p.evaluate(() => ({ sy: scrollY, yaw: window.__h3d.api.pose.yaw }));
      check(`${tag}: usap tegak di atas produk menggulir halaman`, b.sy > 100, `scrollY ${b.sy}, yaw ${(b.yaw * 180 / Math.PI).toFixed(1)}°`);
      await p.evaluate(() => scrollTo(0, 0)); await wait(300);
    }
    const ft = await p.evaluate(() => window.__h3d.api.frameTimes);
    run.dragFrames = ft.length ? { frames: ft.length, medianMs: +ft.slice().sort((a, b) => a - b)[ft.length >> 1].toFixed(1), over25: +(ft.filter((x) => x > 25).length / ft.length * 100).toFixed(1) } : null;
    const back = await resting(p);
    const hotAfter = await p.evaluate(() => [...document.querySelectorAll('.hero .hot')].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; }));
    check(`${tag}: produk kembali ke depan, tombol + tidak bergeser`, back && JSON.stringify(hotBefore) === JSON.stringify(hotAfter), `frame drag: ${JSON.stringify(run.dragFrames)}`);
    void frames0;
    await p.screenshot({ path: `${OUT}/after-drag-${tag}.png` });

    // 5. keyboard: Shift+Tab dari "+" kiri ke kanvas (urutan DOM: judul, kanvas, "+"), panah memutar (tidak berganti produk), Tab ke "+"
    await p.focus('.hero .hot-lead');
    await p.keyboard.down('Shift'); await p.keyboard.press('Tab'); await p.keyboard.up('Shift');
    const order = [await p.evaluate(() => { const a = document.activeElement; return a.classList.contains('stage3d') ? 'canvas' : String(a.className || a.tagName); })];
    const onCanvas = order[0] === 'canvas';
    let kb = null;
    if (onCanvas) {
      await p.keyboard.press('ArrowRight'); await wait(250);
      kb = await p.evaluate(() => ({ yaw: window.__h3d.api.pose.yaw, p: document.querySelector('.hero').dataset.p, ring: getComputedStyle(document.activeElement).outlineStyle }));
      await p.keyboard.press('Tab');
      kb.next = await p.evaluate(() => document.activeElement.className);
    }
    check(`${tag}: keyboard (Tab ke kanvas, panah memutar, Tab ke +)`, onCanvas && Math.abs(kb.yaw) > .05 && kb.p === 'serum' && /hot/.test(kb.next), JSON.stringify({ order, kb }));
    await resting(p);
    // ganti produk cepat berturut-turut: berakhir di produk terakhir, gambar diam cadangan ikut
    for (const id of ['toner', 'moisturizer', 'cleanser']) { await pick(p, id); await wait(150); }
    const fast = await resting(p, 'cleanser');
    const fs = await p.evaluate(() => ({ still: [...document.querySelectorAll('.hero .prod:not(.probe)')].map((e) => e.dataset.p), probes: document.querySelectorAll('.hero .probe').length }));
    check(`${tag}: ganti cepat tiga kali berakhir di Cleanser`, fast && fs.still.join() === 'cleanser' && fs.probes === 4, JSON.stringify(fs));
    await p.close();
  }
}

// 6. reduced motion (tanpa Intro, 3D tetap tampil; ganti produk berupa pudar)
if (!ONLY) for (const vp of VPS) {
  const p = await open(browser, vp, { reduce: true, query: '' });
  await live(p);
  await pick(p, 'toner');
  await until(p, () => window.__h3d.api.product === 'toner' && window.__h3d.api.mode === 'enter', null, 5000);
  const mid = await p.evaluate(() => ({ y: window.__h3d.api.pose.y, yaw: window.__h3d.api.pose.yaw, mode: window.__h3d.api.mode }));
  const ok = await resting(p, 'toner');
  const s = await state(p);
  check(`${vp.name}: reduced motion, ganti produk tanpa naik dan putar`, s.state === 'live' && ok && s.product === 'toner' && mid.y === 0 && mid.yaw === 0, JSON.stringify(mid));
  await p.screenshot({ path: `${OUT}/reduced-toner-${vp.name}.png` });
  await p.close();
}

// 7. jalur Intro: 3D dimuat selama Intro dan masuk saat Hero masuk
if (!ONLY) for (const vp of VPS) {
  const p = await open(browser, vp, { query: '?intro=1' });
  await until(p, () => !!window.__intro?.done, null, 20000);
  const s = await state(p);
  const intro = await p.evaluate(() => window.__intro);
  const nav = await p.evaluate(() => performance.timeOrigin);
  void nav;
  check(`${vp.name}: Intro → 3D masuk saat Hero masuk`, s.state === 'live' && s.marks.ready < s.marks.live, JSON.stringify({ ready: s.marks.ready, live: s.marks.live, jsStart: intro.jsStart, open: intro.open + intro.jsStart, done: intro.done + intro.jsStart }));
  await resting(p);
  await p.screenshot({ path: `${OUT}/intro-end-${vp.name}.png` });
  // byte 3D yang diunduh (preview lokal tanpa kompresi: ukuran berkas)
  await until(p, () => !!window.__h3d?.marks?.all, null, 15000);
  result[`download-${vp.name}`] = await p.evaluate(() => performance.getEntriesByType('resource').filter((e) => e.name.includes('/hero3d/')).map((e) => ({ file: new URL(e.name).pathname, bytes: e.encodedBodySize, start: Math.round(e.startTime) })));
  await p.close();
}

// 8b. jalur cadangan setelah 3D dimuat: galat muat (GLB 404), konteks grafis hilang, frame terlalu lambat (CPU 40x)
for (const vp of VPS) {
  // GLB gagal dimuat
  let p = await browser.newPage();
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: vp.dpr, isMobile: vp.mobile, hasTouch: vp.mobile });
  await p.setRequestInterception(true);
  p.on('request', (r) => (r.url().endsWith('.glb') ? r.respond({ status: 404, body: '' }) : r.continue()));
  await p.goto(BASE + '?intro=0', { waitUntil: 'load' });
  await live(p);
  let s = await state(p), vis = await p.evaluate(() => getComputedStyle(document.querySelector('.hero .prod:not(.probe) img')).visibility + (document.querySelector('.stage3d') ? ' +canvas' : ''));
  check(`${vp.name}: GLB 404 → gambar diam`, s.state === 'still' && vis === 'visible', `${s.why}; ${vis}`);
  await p.close();
  // konteks grafis hilang saat 3D tampil
  p = await open(browser, vp, {});
  await live(p); await resting(p);
  await p.evaluate(() => document.querySelector('.stage3d').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await wait(400);
  s = await state(p); vis = await p.evaluate(() => getComputedStyle(document.querySelector('.hero .prod:not(.probe) img')).visibility + (document.querySelector('.stage3d') ? ' +canvas' : ''));
  await pick(p, 'toner'); await wait(1800);
  const after = await p.evaluate(() => ({ p: document.querySelector('.hero .prod:not(.probe) img').alt, v: getComputedStyle(document.querySelector('.hero .prod:not(.probe) img')).visibility }));
  check(`${vp.name}: konteks hilang → gambar diam, ganti produk tetap jalan`, s.state === 'still' && vis === 'visible' && after.v === 'visible' && /Toner/.test(after.p), `${s.why}; ${vis}; ${JSON.stringify(after)}`);
  await p.close();
  // CPU diperlambat 40x: uji 8 frame gagal → turun satu tingkat → tetap gagal → gambar diam
  p = await browser.newPage();
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: vp.dpr, isMobile: vp.mobile, hasTouch: vp.mobile });
  const cdp = await p.target().createCDPSession();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 40 });
  await p.goto(BASE + '?intro=0', { waitUntil: 'load', timeout: 120000 });
  await until(p, () => window.__h3d?.state === 'live' || window.__h3d?.state === 'still', null, 90000);
  s = await state(p);
  check(`${vp.name}: CPU 40x → ${s.state}`, s.state === 'still' || (s.state === 'live' && s.marks.probeMs <= 28) || (s.state === 'live' && s.marks.probeLowMs <= 28), `${s.why || ''} probe ${s.marks.probeMs} ms, rendah ${s.marks.probeLowMs ?? '-'} ms`);
  await p.close();
}

// 8. perangkat lemah dan WebGL mati: tetap gambar diam, tanpa galat
{
  const p = await browser.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(() => Object.defineProperty(navigator, 'deviceMemory', { get: () => 2 }));
  await p.goto(BASE + '?intro=0', { waitUntil: 'load' }); await wait(1500);
  const s = await state(p);
  const n = await p.evaluate(() => performance.getEntriesByType('resource').filter((e) => e.name.includes('/hero3d/')).length);
  check('HP memori 2 GB: gambar diam, 0 berkas 3D', s.state === 'still' && n === 0, s.why);
  await p.close();
}
await browser.close();
for (const flag of ['--disable-3d-apis', '--disable-webgl2']) {
  const b = await launch([flag]);
  for (const vp of VPS) {
    const p = await open(b, vp, { query: '?intro=0' });
    await live(p); await wait(500);
    const s = await state(p);
    const vis = await p.evaluate(() => getComputedStyle(document.querySelector('.hero .prod:not(.probe)')).visibility + (document.querySelector('.stage3d') ? ' +canvas' : ''));
    await p.screenshot({ path: `${OUT}/nowebgl${flag.replace(/-/g, '')}-${vp.name}.png` });
    check(`${vp.name} ${flag}: gambar diam tampil`, s.state === 'still' && vis === 'visible', `${s.why}; ${vis}`);
    await p.close();
  }
  await b.close();
}

// 9. ukuran: berkas 3D (mentah dan brotli) dan gambar diam baru vs lama
const files = {};
for (const f of ['hero3d/hero3d.js', ...(await readdir('public/hero3d/chunks')).map((f) => `hero3d/chunks/${f}`), ...PRODUCTS.map((p) => `hero3d/webp/${p}.glb`), ...PRODUCTS.map((p) => `hero3d/light/${p}.png`)]) {
  const buf = await readFile(`public/${f}`);
  files[f] = { bytes: buf.length, brotli: zlib.brotliCompressSync(buf).length, gzip: zlib.gzipSync(buf, { level: 9 }).length };
}
result.files = files;
result.ok = result.checks.every((c) => c.ok);
result.consoleErrors = result.console.filter((c) => c.type !== 'warning').length;
await writeFile(`${OUT}/check.json`, JSON.stringify(result, null, 2) + '\n');
console.log(`${result.checks.filter((c) => c.ok).length}/${result.checks.length} lulus, console: ${result.console.length} (galat ${result.consoleErrors})`);
