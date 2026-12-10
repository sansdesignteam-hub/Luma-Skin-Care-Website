// Cek kasus Intro D-046. Butuh `npm run preview`. Pakai: BASE=http://localhost:4176/ node scripts/intro-cases.mjs
// Per kasus: Intro tampil atau tidak, unduhan aset logo Intro (still/klip), elemen LCP, tanda waktu tahap, error console.
import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://localhost:4173/';
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const wait = ms => new Promise(r => setTimeout(r, ms));
async function run(label, w, h, q, opts = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), mobile = w < 900;
  await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
  if (opts.reduced) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const reqs = [], logs = [];
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()); });
  p.on('pageerror', e => logs.push(String(e)));
  if (opts.block) { await p.setRequestInterception(true); p.on('request', r => (opts.block.test(r.url()) ? r.abort() : r.continue())); }
  p.on('request', r => { if (/\/img\/intro\/|\/video\/|instrument-serif/.test(r.url())) reqs.push(r.url().replace(/^.*\//, '')); });
  await p.evaluateOnNewDocument(() => {
    window.__lcp = [];
    new PerformanceObserver(l => l.getEntries().forEach(e => window.__lcp.push({ t: Math.round(e.startTime), el: e.element ? e.element.tagName : '', url: (e.url || '').replace(/^.*\//, '') }))).observe({ type: 'largest-contentful-paint', buffered: true });
    window.__shown = false;
    document.addEventListener('DOMContentLoaded', () => { const i = document.getElementById('intro'); window.__shown = !!i && getComputedStyle(i).display !== 'none'; window.__foc = i ? i.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), video[controls]').length : 0; });
  });
  await p.goto(BASE + q, { waitUntil: 'domcontentloaded' });
  if (opts.reload) { await p.waitForFunction(() => !document.getElementById('intro'), { timeout: 15000 }); reqs.length = 0; await p.reload({ waitUntil: 'domcontentloaded' }); }
  await wait(opts.wait ?? 8000);
  const r = await p.evaluate(() => ({ shown: window.__shown, gone: (i => !i || getComputedStyle(i).display === 'none')(document.getElementById('intro')), on: document.documentElement.classList.contains('intro-on'), m: window.__intro, lcp: window.__lcp.at(-1), inert: [...document.querySelectorAll('#app, #app > *, #main > *')].some(e => e.inert), foc: window.__foc }));
  console.log(`${label.padEnd(44)} ${w}x${h}  Intro tampil=${r.shown ? 'ya' : 'tidak'}  selesai=${!r.on && r.gone && !r.inert ? 'ya' : 'TIDAK'}  fokus di Intro=${r.foc ?? '-'}  tahap=${JSON.stringify(r.m ?? {})}  LCP=${r.lcp?.el} ${r.lcp?.url} ${r.lcp?.t} ms  unduhan Intro=${reqs.length ? [...new Set(reqs)].join(',') : 'tidak ada'}  console=${logs.length ? logs.join(' | ') : 'bersih'}`);
  await ctx.close();
}
await run('Intro aktif (?intro=1)', 1440, 900, '?intro=1');
await run('Intro aktif (?intro=1)', 390, 844, '?intro=1');
await run('Muat pertama (tanpa parameter)', 390, 844, '');
await run('Muat kedua berturut-turut (D-066)', 390, 844, '', { reload: true });
await run('prefers-reduced-motion', 390, 844, '', { reduced: true, wait: 2500 });
await run('Dilewati (?intro=0)', 1440, 900, '?intro=0', { wait: 2500 });
await run('Aset logo Intro gagal dimuat', 1440, 900, '?intro=1', { block: /\/img\/intro\/|\/video\// });
await run('Bundel JS gagal → pengaman 12 dtk melepas Intro', 390, 844, '?intro=1', { block: /\/assets\/index-[^/]*\.js/, wait: 13500 });
if (process.env.CLIPS) { // hanya saat CLIPS diisi di media.ts
  await run('Klip: AV1 diblokir (cadangan H.264)', 1440, 900, '?intro=1', { block: /-av1\.mp4/ });
  await run('Klip: semua .mp4 gagal → Intro dilewati', 390, 844, '?intro=1', { block: /\.mp4/, wait: 4000 });
}
await b.close();
