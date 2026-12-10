// Urutan frame dan durasi tiap tahap Intro D-046. Butuh `npm run preview`.
// Pakai: BASE=http://localhost:4176/ node scripts/intro-frames.mjs [out-dir] [--vp=1440x900,390x844] [--net=slow4g] [--no-shots]
// Frame diambil relatif terhadap tanda waktu yang dicatat intro.ts di window.__intro (ms sejak runIntro):
// loaded (aset termuat), logoIn, p100, leave, rush/clipExit (klip), word, line, open, done. Mencetak durasi per tahap dan error console.
import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE || 'http://localhost:4173/';
const args = process.argv.slice(2);
const OUT = args.find(a => !a.startsWith('--')) || '../reports/d046-dev/frames';
const vpArg = (args.find(a => a.startsWith('--vp=')) || '').slice(5);
const net = (args.find(a => a.startsWith('--net=')) || '').slice(6);
const shots = !args.includes('--no-shots');
const VPS = (vpArg || '1440x900,390x844').split(',').map(s => { const [w, h] = s.split('x').map(Number); return { w, h, mobile: w < 900 }; });
// Slow 4G versi DevTools: 1,6 Mbps turun, 750 kbps naik, RTT 150 ms (×4 untuk latensi "diterapkan")
const NET = { slow4g: { offline: false, latency: 562.5, downloadThroughput: 1.6e6 * .9 / 8, uploadThroughput: 750e3 * .9 / 8 },
  fast4g: { offline: false, latency: 150, downloadThroughput: 9e6 * .9 / 8, uploadThroughput: 1.5e6 * .9 / 8 } };
const wait = ms => new Promise(r => setTimeout(r, ms));

await mkdir(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--hide-scrollbars'] });
const report = [];
for (const vp of VPS) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), tag = `${vp.w}x${vp.h}`;
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: vp.mobile ? 2 : 1, isMobile: vp.mobile, hasTouch: vp.mobile });
  const logs = [];
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(`${m.type()}: ${m.text()}`); });
  p.on('pageerror', e => logs.push(`pageerror: ${e}`));
  if (net) { const c = await p.createCDPSession(); await c.send('Network.enable'); await c.send('Network.setCacheDisabled', { cacheDisabled: true }); await c.send('Network.emulateNetworkConditions', NET[net]); }
  await p.evaluateOnNewDocument(() => {
    window.__lcp = [];
    new PerformanceObserver(l => l.getEntries().forEach(e => window.__lcp.push({ t: Math.round(e.startTime), el: e.element ? e.element.tagName : e.url, url: (e.url || '').replace(/^.*\//, '') }))).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  const tNav = Date.now();
  await p.goto(BASE + '?intro=1', { waitUntil: 'domcontentloaded' });
  // HP memakai waktu Intro yang lebih rapat (D-056, TIMING_PHONE): jeda screenshot ikut dipendekkan
  const K = vp.w < 600 || vp.h < 500 ? .6 : 1;
  const at = async (key, off, name) => {
    await p.waitForFunction(k => window.__intro && window.__intro[k] != null, { timeout: 20000, polling: 16 }, key).catch(() => {});
    if (off) await wait(off * K);
    if (shots) await p.screenshot({ path: `${OUT}/${tag}-${name}.png` });
  };
  if (shots) {
    await wait(120); await p.screenshot({ path: `${OUT}/${tag}-1a-awal.png` });
    await wait(450); await p.screenshot({ path: `${OUT}/${tag}-1b-logo-naik.png` });
    await at('logoIn', 150, '1c-loading');
    await at('leave', 0, '1d-100');
    // dengan klip Keluar: loop berputar 3× (rush) sampai pose depan, lalu klip Keluar (clipExit); tanpa klip Keluar: langsung naik
    const hasExitClip = await p.evaluate(() => !!document.querySelector('#intro video[data-c=exit]'));
    if (hasExitClip) { await at('rush', 250, '1e-putar-cepat'); await at('clipExit', 300, '2a-logo-keluar'); }
    else await at('leave', 320, '2a-logo-keluar');
    await at('word', 700, '2b-wordmark');
    await at('line', 300, '3a-garis');
    await at('open', 0, '3b-garis-penuh');
    await at('open', 380, '3c-membuka');
    await at('open', 700, '3d-membuka');
    await at('done', 150, '3e-hero');
  } else await at('done', 0, '');
  await p.waitForFunction(() => window.__intro && window.__intro.done != null, { timeout: 20000 }).catch(() => {});
  const r = await p.evaluate(() => ({ m: window.__intro, nav: Math.round(performance.timeOrigin), run: Math.round(performance.now()), lcp: window.__lcp.at(-1),
    off: Math.round(performance.getEntriesByType('navigation')[0] ? 0 : 0) }));
  // waktu runIntro relatif terhadap awal navigasi
  const runAt = await p.evaluate(() => Math.round(performance.now() - (window.__intro?.done ?? 0)));
  const m = r.m || {};
  const row = { vp: tag, net: net || 'tanpa throttling', marks: m, lcp: r.lcp, logs };
  report.push(row);
  const d = (a, z) => (m[a] != null && m[z] != null ? ((m[z] - m[a]) / 1000).toFixed(2) + ' s' : '-');
  console.log(`${tag} ${row.net}  JS mulai (dari navigasi)=${m.jsStart != null ? (m.jsStart / 1000).toFixed(2) + ' s' : '-'}  loading (0→p100)=${m.p100 != null ? (m.p100 / 1000).toFixed(2) + ' s' : 'maxLoad ' + (m.maxLoad / 1000).toFixed(2) + ' s'}  aset termuat=${m.loaded != null ? (m.loaded / 1000).toFixed(2) + ' s' : '-'}  keluar+wordmark (leave→line)=${d('leave', 'line')}  garis (line→open)=${d('line', 'open')}  membuka (open→done)=${d('open', 'done')}  total sejak JS=${m.done != null ? (m.done / 1000).toFixed(2) + ' s' : '-'}  total sejak navigasi=${m.done != null ? ((m.done + m.jsStart) / 1000).toFixed(2) + ' s' : '-'}  LCP=${r.lcp?.el} ${r.lcp?.url} ${r.lcp?.t} ms  console=${logs.length ? logs.join(' | ') : 'bersih'}`);
  // tahap rinci (dtk): tiap tahap dari tanda sebelumnya; "sejak navigasi" = tanda + jsStart
  const seq = [['logoIn', 'logo naik'], ['p100', 'loading sampai 100'], ['leave', 'tahan 100'], ['clipExit', 'putar cepat ke pose depan'],
    ['word', 'logo keluar'], ['line', 'wordmark'], ['open', 'garis'], ['done', 'membuka']];
  let prev = -(m.jsStart ?? 0);
  const parts = seq.filter(([k]) => m[k] != null).map(([k, n]) => { const s = `${n} ${((m[k] - prev) / 1000).toFixed(2)}`; prev = m[k]; return s; });
  console.log(`  tahap ${tag}: ${parts.join(' · ')}`);
  row.tahap = parts;
  await ctx.close();
}
await writeFile(`${OUT}/../durasi${net ? '-' + net : ''}.json`, JSON.stringify(report, null, 2));
await b.close();
