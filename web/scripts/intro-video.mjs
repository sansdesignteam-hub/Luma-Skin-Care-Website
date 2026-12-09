// Cek video Intro (D-045). Butuh `npm run preview`. Pakai: node scripts/intro-video.mjs
// Per viewport: sumber yang dipilih, kapan video mulai, kapan Intro selesai, elemen LCP, dan apakah video diunduh saat Intro tidak tampil.
import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://localhost:4173/';
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const wait = ms => new Promise(r => setTimeout(r, ms));
async function run(w, h, q, opts = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), mobile = w < 900;
  await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
  if (opts.reduced) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const reqs = [];
  if (opts.block) { await p.setRequestInterception(true); p.on('request', r => (opts.block.test(r.url()) ? r.abort() : r.continue())); }
  p.on('request', r => { if (/\/video\//.test(r.url())) reqs.push(r.url().replace(/^.*\/video\//, '')); });
  await p.evaluateOnNewDocument(() => {
    window.__lcp = [];
    new PerformanceObserver(l => l.getEntries().forEach(e => window.__lcp.push({ t: Math.round(e.startTime), el: e.element ? e.element.tagName + '.' + (e.element.className || '') : e.url, size: e.size, url: (e.url || '').replace(/^.*\//, '') }))).observe({ type: 'largest-contentful-paint', buffered: true });
    const t0 = performance.now(); window.__t = {};
    const iv = setInterval(() => {
      const v = document.querySelector('#intro video'), now = Math.round(performance.now() - t0);
      if (v && !window.__t.play && v.currentTime > 0) { window.__t.play = now; window.__t.src = v.currentSrc.replace(/^.*\//, ''); } // sumber yang benar-benar diputar
      if (document.querySelector('#intro.lit') && !window.__t.lit) window.__t.lit = now;
      if (!document.documentElement.classList.contains('intro-on') && !window.__t.done) { window.__t.done = now; clearInterval(iv); }
    }, 16);
  });
  await p.goto(BASE + q, { waitUntil: 'domcontentloaded' });
  await wait(4500);
  const r = await p.evaluate(() => ({ t: window.__t, lcp: window.__lcp.at(-1) }));
  console.log(`${w}x${h} ${q}${opts.reduced ? ' reduced' : ''}${opts.block ? ' blokir ' + opts.block : ''}  sumber=${r.t.src ?? '-'}  mulai=${r.t.play ?? '-'}ms  lit=${r.t.lit ?? '-'}ms  selesai=${r.t.done ?? '-'}ms  LCP=${r.lcp?.el} ${r.lcp?.url ?? ''} ${r.lcp?.t}ms  unduhan video=${reqs.length ? [...new Set(reqs)].join(',') : 'tidak ada'}`);
  await ctx.close();
}
for (const [w, h] of [[1440, 900], [1280, 800], [768, 1024], [390, 844], [375, 667]]) await run(w, h, '?intro=1');
await run(1440, 900, '?intro=0');
await run(390, 844, '', { reduced: true });
await run(1440, 900, '?intro=1', { block: /-av1\.mp4/ });  // tanpa AV1: cadangan H.264
await run(390, 844, '?intro=1', { block: /\.mp4/ });        // video gagal: Intro dilewati, Hero tidak menunggu
await b.close();
