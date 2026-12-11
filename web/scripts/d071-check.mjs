// D-074: posisi scroll bergeser +1 (transisi Hero → About di depan timeline).
// Cek ringan D-071/D-072/D-073 (tanpa Lighthouse, D-055). Butuh `npm run preview` (BASE).
// Pakai: node scripts/d071-check.mjs [out-dir]   hasil: check.json
// 1. Ukur dua versi video (desktop 1440×900, HP 390×844): waktu siap putar (jaringan dibatasi 20 Mbps / 40 ms dan
//    10 Mbps / 60 ms untuk HP), frame time median dan % frame > 25 ms saat scroll maju lalu mundur melewati formula.
// 2. Fungsi: tema D-072, navbar tidak bergeser, panel (otomatis, Esc, ×, keyboard, scroll), hash CTA, reduced motion,
//    video 404 → gambar diam, console.
import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE || 'http://localhost:4173/';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = process.argv[2] || '../reports/d071-dev';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await mkdir(OUT, { recursive: true });
const result = { base: BASE, video: [], checks: [], console: [] };
const check = (name, ok, detail) => { result.checks.push({ name, ok: !!ok, detail }); console.log(ok ? 'PASS' : 'FAIL', name, detail === undefined ? '' : JSON.stringify(detail)); };
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const DESK = { w: 1440, h: 900, dpr: 2, mobile: false, net: { download: 20e6 / 8, upload: 5e6 / 8, latency: 40 } };
const PHONE = { w: 390, h: 844, dpr: 3, mobile: true, net: { download: 10e6 / 8, upload: 3e6 / 8, latency: 60 } };

async function open(vp, query, { theme = 'light', reduce = false, block404 = false, net = false } = {}) {
  const p = await browser.newPage();
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: vp.dpr, isMobile: vp.mobile, hasTouch: vp.mobile });
  if (reduce) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.evaluateOnNewDocument((t) => { try { localStorage.setItem('luma-theme', t); } catch { /* */ } }, theme);
  const tag = `${vp.w}${query}${reduce ? '-rm' : ''}${block404 ? '-404' : ''}`;
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !(block404 && /404|Failed to load/.test(m.text()))) result.console.push({ tag, type: m.type(), text: m.text() }); });
  p.on('pageerror', (e) => result.console.push({ tag, type: 'pageerror', text: String(e) }));
  if (block404) { await p.setRequestInterception(true); p.on('request', (r) => /\/video\/formula\//.test(r.url()) ? r.respond({ status: 404, body: '' }) : r.continue()); }
  if (net) { const c = await p.createCDPSession(); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, downloadThroughput: vp.net.download, uploadThroughput: vp.net.upload, latency: vp.net.latency }); }
  await p.goto(BASE + query, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__story, { timeout: 15000 });
  return p;
}
const at = (p, u) => p.evaluate((u) => scrollTo({ top: window.__story.posOf(u), behavior: 'instant' }), u);

// ---------- 1. video A dan B ----------
for (const mode of ['scrub', 'segment']) for (const vp of [DESK, PHONE]) {
  const p = await open(vp, `?intro=0&video=${mode}`, { net: true });
  const t0 = Date.now();
  await at(p, .1); // About mendekati layar: video mulai dimuat
  await p.waitForFunction(() => window.__formula?.readyMs || window.__formula?.failed, { timeout: 120000 }).catch(() => {});
  // ukur setelah berkas (dan berkas terbalik versi B) terunduh penuh
  await p.waitForFunction((m) => window.__formula?.fullMs && (m === 'scrub' || window.__formula?.revReadyMs), { timeout: 120000 }, mode).catch(() => {});
  const ready = await p.evaluate(() => ({ ...window.__formula }));
  // scroll maju lalu mundur melewati formula dengan kecepatan tetap (rAF), ukur jarak antar-frame
  const frames = await p.evaluate(async (mode) => {
    const S = window.__story, a = S.posOf(3.3), b = S.posOf(S.total - .1);
    const dts = []; let last = performance.now();
    // frame video yang benar-benar tampil selama scroll (requestVideoFrameCallback pada video yang terlihat)
    let shown = 0; const vids = [...document.querySelectorAll('.f-box video')];
    const count = (v) => v.requestVideoFrameCallback(() => { if (v.classList.contains('on')) shown++; count(v); }); vids.forEach(count);
    const t0 = performance.now();
    const run = (from, to, pxs) => new Promise((done) => {
      let y = from; const go = (v) => scrollTo({ top: v, behavior: 'instant' }); go(y);
      const step = (now) => { dts.push(now - last); last = now; y += Math.sign(to - from) * pxs / 60; if ((to - y) * Math.sign(to - from) <= 0) return done(); go(y); requestAnimationFrame(step); };
      requestAnimationFrame((n) => { last = n; requestAnimationFrame(step); });
    });
    const speed = mode === 'segment' ? 900 : 1400; // px/dtk
    await run(a, b, speed);
    await new Promise((r) => setTimeout(r, 800));
    await run(b, a, speed);
    dts.sort((x, y) => x - y);
    const secs = (performance.now() - t0) / 1000;
    return { scrollS: +secs.toFixed(1), videoFps: +(shown / secs).toFixed(1), n: dts.length, median: +dts[dts.length >> 1].toFixed(2), p95: +dts[Math.floor(dts.length * .95)].toFixed(2), over25: +(100 * dts.filter((d) => d > 25).length / dts.length).toFixed(2), seeks: window.__formula.seeks };
  }, mode);
  const bytes = await p.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.name.includes('/video/formula/')).map((r) => ({ f: r.name.split('/').pop(), kb: Math.round((r.encodedBodySize || r.transferSize) / 1024) })));
  result.video.push({ mode, vp: vp.mobile ? 'phone' : 'desktop', readyMs: ready.readyMs, fullMs: ready.fullMs, revReadyMs: (await p.evaluate(() => window.__formula?.revReadyMs)), src: ready.src?.split('/').pop(), failed: ready.failed, frames, bytes, wallMs: Date.now() - t0 });
  console.log(mode, vp.w, JSON.stringify(result.video.at(-1)));
  await p.close();
}

// ---------- 2. fungsi ----------
{ // D-072 + D-073: tema, sakelar, navbar tidak bergeser
  const p = await open(DESK, '?intro=0', { theme: 'dark' });
  const navBox = () => p.evaluate(() => ['.logo', '.nav .add', '.menu-btn', '.nl'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width)]; }));
  const before = await navBox();
  const st0 = await p.evaluate(() => ({ dark: document.documentElement.dataset.theme, vis: getComputedStyle(document.querySelector('.theme-d')).visibility }));
  await p.evaluate(() => scrollTo({ top: window.__story.posOf(1.2), behavior: 'instant' })); await wait(900);
  const st1 = await p.evaluate(() => ({ dark: document.documentElement.dataset.theme || 'light', vis: getComputedStyle(document.querySelector('.theme-d')).visibility, op: getComputedStyle(document.querySelector('.theme-d')).opacity, navPos: getComputedStyle(document.querySelector('.nav')).position }));
  const after = await navBox();
  check('D-072 Hero gelap, sakelar terlihat', st0.dark === 'dark' && st0.vis === 'visible', st0);
  check('D-072 About >= 50 %: terang, sakelar hilang (tidak bisa difokus)', st1.dark === 'light' && st1.vis === 'hidden' && st1.op === '0', st1);
  check('D-073 navbar fixed, tidak bergeser saat sakelar hilang', st1.navPos === 'fixed' && JSON.stringify(before) === JSON.stringify(after), { before, after });
  await p.keyboard.press('Tab');
  await p.evaluate(() => scrollTo(0, 0)); await wait(900);
  const st2 = await p.evaluate(() => ({ dark: document.documentElement.dataset.theme, vis: getComputedStyle(document.querySelector('.theme-d')).visibility }));
  check('D-072 kembali ke Hero: gelap dipulihkan, sakelar muncul', st2.dark === 'dark' && st2.vis === 'visible', st2);
  await p.close();
}
for (const vp of [DESK, PHONE]) { // panel
  const p = await open(vp, '?intro=0&video=scrub');
  await at(p, .1); await p.waitForFunction(() => window.__formula?.readyMs, { timeout: 30000 }).catch(() => {});
  await at(p, 5.3); await wait(1500);
  const auto = await p.evaluate(() => ({ open: window.__story.panels.open, hidden: document.getElementById('fp-cleanser').hidden, exp: document.querySelector('.fx[data-i="0"]').getAttribute('aria-expanded'), label: document.querySelector('.fx[data-i="0"]').getAttribute('aria-label') }));
  check(`panel otomatis di perhentian (${vp.w})`, auto.open === 0 && !auto.hidden && auto.exp === 'true', auto);
  await p.keyboard.press('Escape'); await wait(700);
  const esc = await p.evaluate(() => ({ open: window.__story.panels.open, hidden: document.getElementById('fp-cleanser').hidden, label: document.querySelector('.fx[data-i="0"]').getAttribute('aria-label') }));
  check(`Esc menutup panel (${vp.w})`, esc.open === -1 && esc.hidden, esc);
  await p.focus('.fx[data-i="0"]'); await p.keyboard.press('Enter'); await wait(700);
  const key = await p.evaluate(() => ({ open: window.__story.panels.open, focus: document.activeElement?.className + '#' + document.activeElement?.id }));
  check(`keyboard membuka panel, fokus pindah ke panel (${vp.w})`, key.open === 0 && key.focus.includes('fp-cleanser-t'), key);
  await p.keyboard.press('Escape'); await wait(500);
  const back = await p.evaluate(() => document.activeElement?.className);
  check(`Esc dari panel: fokus kembali ke tombol (${vp.w})`, back === 'fx', back);
  await p.click('.fx[data-i="0"]'); await wait(600);
  await p.click('.fx[data-i="0"]'); await wait(700);
  const x = await p.evaluate(() => window.__story.panels.open);
  check(`× menutup panel (${vp.w})`, x === -1, x);
  await at(p, 7.6); await wait(1500);
  const next = await p.evaluate(() => ({ open: window.__story.panels.open, prevHidden: document.getElementById('fp-cleanser').hidden }));
  check(`scroll ke produk berikutnya: panel lama tertutup, panel baru otomatis (${vp.w})`, next.open === 1 && next.prevHidden, next);
  await at(p, 8.6); await wait(900);
  const gone = await p.evaluate(() => window.__story.panels.open);
  check(`lanjut scroll menutup panel (${vp.w})`, gone === -1, gone);
  await p.close();
}
{ // hash CTA Hero
  const p = await open(DESK, '?intro=0&video=scrub');
  await p.evaluate(() => { const a = document.createElement('a'); a.href = '#prep'; a.id = 't-prep'; a.textContent = 'x'; document.body.append(a); });
  await p.evaluate(() => document.getElementById('t-prep').click()); await wait(2500);
  const s = await p.evaluate(() => ({ s: +window.__story.s.toFixed(2), open: window.__story.panels.open }));
  check('hash #prep (CTA Hero toner) membawa ke perhentian Toner', s.s > 7.1 && s.s < 8.1, s);
  await p.close();
}
for (const [name, opts] of [['reduced motion', { reduce: true }], ['video 404', { block404: true }]]) for (const vp of [DESK, PHONE]) {
  const p = await open(vp, '?intro=0', opts);
  await at(p, .1); await wait(1500);
  await at(p, 7.6); await wait(1500);
  const r = await p.evaluate(() => ({ fallback: document.getElementById('story').dataset.fallback, still: document.querySelector('.f-still.on')?.dataset.still, open: window.__story.panels.open,
    loaded: document.querySelector('.f-still.on img')?.complete && document.querySelector('.f-still.on img')?.naturalWidth > 0 }));
  check(`${name}: gambar diam per perhentian, panel bisa dibuka (${vp.w})`, r.fallback && r.still === 'toner' && r.open === 1 && r.loaded, r);
  await p.close();
}
check('console 0 galat', result.console.length === 0, result.console);
await browser.close();
await writeFile(`${OUT}/check.json`, JSON.stringify(result, null, 1));
console.log(`${result.checks.filter((c) => c.ok).length}/${result.checks.length} lulus`);
