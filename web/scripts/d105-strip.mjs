// D-105: strip gerak tirai (buka dan tutup) dan siang → malam, plus selisih frame pertama tirai dengan halaman, dan waktu frame dengan
// CPU 4× lebih lambat. Butuh `node scripts/d105-serve.mjs`. Pakai: node scripts/d105-strip.mjs <out-dir> [viewport,…] [strip,cpu]
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { launch, wait, record, sheet } from './d092-lib.mjs';
const BASE = process.env.BASE || 'http://localhost:4185', OUT = process.argv[2], only = process.argv[3]?.split(',').filter(Boolean), what = process.argv[4] || 'strip,cpu';
await mkdir(OUT, { recursive: true });
const V = { '1440x900': [1440, 900], '1280x720': [1280, 720], '1920x1080': [1920, 1080], '768x1024': [768, 1024, 1], '390x844': [390, 844, 1], '375x667': [375, 667, 1] }, info = {};
const b = await launch();
for (const [n, [width, height, mob]] of Object.entries(V)) {
  if (only?.length && !only.includes(n)) continue;
  const p = await b.newPage(); await p.setViewport({ width, height, deviceScaleFactor: 1, isMobile: !!mob, hasTouch: !!mob });
  await p.goto(`${BASE}/?intro=0`, { waitUntil: 'load' }); await p.waitForFunction(() => window.__human); await wait(700);
  await p.evaluate(() => { const h = window.__human, k = h.plan; if (!document.querySelector('a[href="/studio"]')) { const a = document.createElement('a'); a.href = '/studio'; a.className = 'uji'; a.textContent = ' '; document.querySelector('.hm-portrait').append(a); } scrollTo({ top: h.posOf(h.studioAt ?? 1 + 4 * k.hold + 3 * k.roll + k.rise + k.grow + .07), behavior: 'instant' }); }); await wait(2200);
  const click = () => p.evaluate(() => document.querySelector('a[href="/studio"]').click()), full = () => p.waitForFunction(() => document.documentElement.classList.contains('studio-full') && !document.querySelector('.curtain')), shut = () => p.waitForFunction(() => !document.documentElement.classList.contains('studio-on'));
  if (what.includes('strip')) {
    // frame pertama tirai: timeline ditahan di 0 begitu salinan potret terpasang (navbar diabaikan: ia memudar sendiri)
    const A = await p.screenshot();
    const open = await record(p, async () => { await click(); await full(); await wait(150); }, { w: mob ? 390 : 720 });
    const close = await record(p, async () => { await p.keyboard.press('Escape'); await shut(); await wait(150); }, { w: mob ? 390 : 720 });
    const pick = (f, times) => times.map((t) => f.reduce((a, c) => Math.abs(c.t - f[0].t - t) < Math.abs(a.t - f[0].t - t) ? c : a));
    const T = [0, 120, 240, 360, 480, 600, 720, 840, 960, 1080, 1200, 1400], o = pick(open, T), c = pick(close, T);
    await sheet([...o, ...c].map((f) => f.data), `${OUT}/tirai-${n}.webp`, { w: mob ? 180 : 320, cols: mob ? 12 : 6, labels: [...o.map((f) => `buka ${Math.round(f.t - open[0].t)} ms`), ...c.map((f) => `tutup ${Math.round(f.t - close[0].t)} ms`)] });
    const B = await p.screenshot(); const [x, y] = await Promise.all([A, B].map((s) => sharp(s).removeAlpha().raw().toBuffer())); let s = 0; for (let i = 0; i < x.length; i++) s += Math.abs(x[i] - y[i]);
    info[n] = { frameBuka: open.length, selisihSesudahTutup: +(s / x.length).toFixed(3) };
    if (n === '1440x900' || n === '390x844') { await click(); await full(); await wait(1200); const sky = await record(p, async () => { await p.evaluate(() => document.querySelector('[value=pm]').click()); await wait(2900); }, { w: mob ? 390 : 720 }); const k = pick(sky, [0, 300, 600, 900, 1100, 1300, 1500, 1700, 1900, 2100, 2400, 2800]); await sheet(k.map((f) => f.data), `${OUT}/malam-${n}.webp`, { w: mob ? 180 : 320, cols: mob ? 12 : 6, labels: k.map((f) => `${Math.round(f.t - sky[0].t)} ms`) }); await p.evaluate(() => document.querySelector('[value=am]').click()); await wait(2800); await p.keyboard.press('Escape'); await shut(); await wait(400); }
  }
  if (what.includes('cpu')) {
    const cdp = await p.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const meter = async (run) => { await p.evaluate(() => { const F = window.__f = []; let t = 0; const g = (n) => { if (t) F.push(n - t); t = n; window.__r = requestAnimationFrame(g); }; window.__r = requestAnimationFrame(g); }); await run(); return p.evaluate(() => { cancelAnimationFrame(window.__r); const f = [...window.__f].sort((a, b) => a - b); return { n: f.length, median: +f[f.length >> 1].toFixed(1), p95: +f[Math.floor(f.length * .95)].toFixed(1), maks: +f.at(-1).toFixed(1), lebih50: f.filter((x) => x > 50).length }; }); };
    const R = { buka: await meter(async () => { await click(); await full(); }) }; await wait(1500);
    const r = await p.evaluate(() => { const r = document.querySelector('.st-stage').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
    R.geser = await meter(async () => { const go = mob ? ['touchStart', 'touchMove', 'touchEnd'] : null, x = (i) => r[0] + r[2] * (.5 + .35 * Math.sin(i / 9)), y = r[1] + r[3] * .5; if (go) { await p.touchscreen.touchStart(x(0), y); for (let i = 1; i < 90; i++) { await p.touchscreen.touchMove(x(i), y); await wait(12); } await p.touchscreen.touchEnd(); } else { await p.mouse.move(x(0), y); await p.mouse.down(); for (let i = 1; i < 90; i++) { await p.mouse.move(x(i), y); await wait(12); } await p.mouse.up(); } });
    R.busa = await meter(async () => { await p.evaluate(() => document.querySelector('.st-steps button').click()); await wait(2000); });
    R.malam = await meter(async () => { await p.evaluate(() => document.querySelector('[value=pm]').click()); await wait(2700); });
    R.tutup = await meter(async () => { await p.keyboard.press('Escape'); await shut(); }); info[n] = { ...info[n], cpu4: R };
  }
  console.log(n, JSON.stringify(info[n])); await p.close();
}
await writeFile(`${OUT}/gerak${only?.length ? '-' + only.join('-') : ''}.json`, JSON.stringify(info, null, 1)); await b.close();
