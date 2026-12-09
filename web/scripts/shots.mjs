// Screenshot bukti D-045 dengan Chrome terpasang (puppeteer-core). Butuh `npm run preview` berjalan.
// Pakai: node scripts/shots.mjs [out-dir] [--only=hero|intro|frames|switch] [--vp=1440x900,...]
// Hasil: hero-<produk>-<vp>.png, intro-awal/akhir-<vp>.png, frames-intro-*.png, frames-switch-*.png, console.json
import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE || 'http://localhost:4173/';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const args = process.argv.slice(2);
const OUT = args.find(a => !a.startsWith('--')) || '../reports/d045-dev/shots';
const only = (args.find(a => a.startsWith('--only=')) || '').slice(7);
const vpArg = (args.find(a => a.startsWith('--vp=')) || '').slice(5);
const VPS = (vpArg || '1440x900,1280x800,768x1024,390x844,375x667').split(',').map(s => { const [w, h] = s.split('x').map(Number); return { w, h, mobile: w < 900 }; });
const PRODUCTS = ['cleanser', 'toner', 'serum', 'moisturizer'];
const wait = ms => new Promise(r => setTimeout(r, ms));

await mkdir(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars'] });
const logs = [];
async function page(vp) {
  const p = await browser.newPage();
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: vp.mobile ? 2 : 1, isMobile: vp.mobile, hasTouch: vp.mobile });
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push({ vp: `${vp.w}x${vp.h}`, type: m.type(), text: m.text() }); });
  p.on('pageerror', e => logs.push({ vp: `${vp.w}x${vp.h}`, type: 'pageerror', text: String(e) }));
  return p;
}
const tag = vp => `${vp.w}x${vp.h}`;

for (const vp of VPS) {
  if (!only || only === 'hero') {
    const p = await page(vp);
    await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' });
    await wait(900);
    for (const id of PRODUCTS) {
      await p.evaluate(id => document.querySelector(`[role=tab][data-p=${id}]`).click(), id);
      await wait(2200);
      await p.screenshot({ path: `${OUT}/hero-${id}-${tag(vp)}.png` });
    }
    await p.close();
  }
  if (!only || only === 'intro') {
    const p = await page(vp);
    await p.goto(BASE + '?intro=1', { waitUntil: 'domcontentloaded' });
    // waktu sejak domcontentloaded: video logo berputar (± 0,7 s), frame diam di Warm Ivory sebelum terbang (± 2,1 s), logo terbang (± 2,6 s)
    await wait(700);
    await p.screenshot({ path: `${OUT}/intro-awal-${tag(vp)}.png` });
    await wait(1400);
    await p.screenshot({ path: `${OUT}/intro-tengah-${tag(vp)}.png` });
    await wait(500);
    await p.screenshot({ path: `${OUT}/intro-akhir-${tag(vp)}.png` });
    await p.close();
  }
}

// urutan frame (hanya 1440 dan 390) lewat CDP screencast: Intro → Hero, dan berganti produk Serum → Toner.
// Frame disimpan dengan cap waktu (ms sejak mulai) di nama berkas.
async function screencast(p, name, ms) {
  const cdp = await p.createCDPSession(), t0 = Date.now(), frames = [];
  cdp.on('Page.screencastFrame', async f => { frames.push({ t: Date.now() - t0, data: f.data }); await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 });
  return async () => {
    await wait(ms); await cdp.send('Page.stopScreencast');
    for (const f of frames) await writeFile(`${OUT}/${name}-${String(f.t).padStart(5, '0')}.png`, Buffer.from(f.data, 'base64'));
    return frames.length;
  };
}
for (const vp of VPS.filter(v => v.w === 1440 || v.w === 390)) {
  if (!only || only === 'frames') {
    const p = await page(vp);
    await p.goto('about:blank');
    const stop = await screencast(p, `frames-intro-${tag(vp)}`, 4200);
    await p.goto(BASE + '?intro=1', { waitUntil: 'domcontentloaded' });
    console.log('intro frames', tag(vp), await stop());
    await p.close();
  }
  if (!only || only === 'switch' || only === 'frames') {
    const p = await page(vp);
    await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' });
    await wait(800);
    const stop = await screencast(p, `frames-switch-${tag(vp)}`, 1600);
    await p.evaluate(() => document.querySelector('[role=tab][data-p=toner]').click());
    console.log('switch frames', tag(vp), await stop());
    await p.close();
  }
}
await writeFile(`${OUT}/console.json`, JSON.stringify(logs, null, 2));
console.log('console errors/warnings:', logs.length, logs.slice(0, 8));
await browser.close();
