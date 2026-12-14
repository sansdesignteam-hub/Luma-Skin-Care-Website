// D-092/D-093: alat bersama untuk cek section formula (puppeteer-core + Chrome terpasang). Butuh `npm run preview`.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
export const BASE = process.env.BASE || 'http://localhost:4173/';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const VP = {
  d1440: { w: 1440, h: 900, dpr: 1 }, d1920: { w: 1920, h: 1080, dpr: 1 }, d1280: { w: 1280, h: 800, dpr: 1 },
  p390: { w: 390, h: 844, dpr: 2, mobile: true }, p375: { w: 375, h: 667, dpr: 2, mobile: true }, t768: { w: 768, h: 1024, dpr: 1, mobile: true },
};
export const launch = () => puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
export async function open(browser, vp, { query = '?intro=0', reduce = false, theme = 'light', errors = [], tag = '', setup } = {}) {
  const p = await browser.newPage();
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: vp.dpr, isMobile: !!vp.mobile, hasTouch: !!vp.mobile });
  if (reduce) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.evaluateOnNewDocument((t) => { try { localStorage.setItem('luma-theme', t); } catch { /* */ } }, theme);
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push({ tag, text: m.text() }); });
  p.on('pageerror', (e) => errors.push({ tag, text: String(e) }));
  if (setup) await setup(p);
  await p.goto(BASE + query, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__story, { timeout: 20000 });
  await p.mouse.move(vp.w / 2, vp.h * .6);
  return p;
}
export const state = (p) => p.evaluate(() => { const S = window.__story, v = S.video; return { f: +(S.pos - S.f0).toFixed(2), s: +S.s.toFixed(2), phase: v.phase, want: v.want, t: +v.time().toFixed(2), playing: v.playing, busy: v.busy, fallback: v.fallback, y: Math.round(scrollY) }; });
/** dorongan wheel sungguhan: n peristiwa per ~16 ms; tail = inersia yang melemah seperti trackpad macOS */
export async function wheel(p, px, { steps = 10, tail = 0, gap = 14 } = {}) {
  const body = px * (1 - tail), ds = Array.from({ length: steps }, () => body / steps);
  if (tail) { let d = body / steps, left = px * tail; const k = Math.max(.8, 1 - Math.abs(d / left)); while (Math.abs(left) > 1 && Math.abs(d) > 1) { d *= k; ds.push(d); left -= d; } }
  for (const d of ds) { await p.mouse.wheel({ deltaY: d }); await wait(gap); }
}
/** gulir dengan wheel sampai letak u (satuan layar dari puncak) */
export async function wheelTo(p, u, per = 60) {
  for (let i = 0; i < 600; i++) {
    const d = await p.evaluate((u) => window.__story.posOf(u) - scrollY, u);
    if (Math.abs(d) < 3) return;
    await p.mouse.wheel({ deltaY: Math.sign(d) * Math.min(Math.abs(d), per) }); await wait(12);
  }
}
export const phase = (p, ph, timeout = 20000) => p.waitForFunction((x) => window.__story.video.phase === x && !window.__story.video.busy, { timeout, polling: 30 }, ph).catch(async (e) => { console.log("MACET", JSON.stringify(await state(p)), await p.evaluate(() => JSON.stringify({ log: window.__story.video.log, ids: [...document.querySelectorAll(".f-media video")].map((v) => [v.dataset.part, v.readyState, v.paused, v.ended, v.currentTime, v.seeking, v.networkState, v.style.opacity]) }))); throw e; });
/** rekam layar (frame yang benar-benar ditampilkan compositor) lewat CDP */
export async function record(p, run, { w = 960, q = 82 } = {}) {
  const c = await p.createCDPSession(), frames = [];
  c.on('Page.screencastFrame', (f) => { frames.push({ t: f.metadata.timestamp * 1000, data: Buffer.from(f.data, 'base64') }); c.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await c.send('Page.startScreencast', { format: 'jpeg', quality: q, maxWidth: w, maxHeight: w * 2, everyNthFrame: 1 });
  await run(); await c.send('Page.stopScreencast'); await c.detach();
  return frames;
}
/** selisih rata-rata antarframe (0–255) dan terang rata-rata, di 240 px */
export async function diffs(frames) {
  const raw = await Promise.all(frames.map((f) => sharp(f.data).resize({ width: 240 }).removeAlpha().raw().toBuffer()));
  return raw.map((b, i) => { let d = 0, l = 0; for (let k = 0; k < b.length; k++) { l += b[k]; if (i) d += Math.abs(b[k] - raw[i - 1][k]); } return { t: Math.round(frames[i].t - frames[0].t), d: i ? +(d / b.length).toFixed(2) : 0, l: +(l / b.length).toFixed(1) }; });
}
export async function sheet(imgs, file, { w = 320, cols = 6, labels } = {}) {
  const B = await Promise.all(imgs.map((f) => sharp(f).resize({ width: w }).toBuffer()));
  const h = (await sharp(B[0]).metadata()).height, L = labels ? 18 : 0, rows = Math.ceil(B.length / cols), comp = [];
  B.forEach((input, i) => {
    const left = (i % cols) * w, top = Math.floor(i / cols) * (h + L);
    if (L) comp.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${L}"><text x="4" y="13" font-family="Helvetica" font-size="12" fill="#3D272B">${labels[i]}</text></svg>`), left, top });
    comp.push({ input, left, top: top + L });
  });
  await sharp({ create: { width: Math.min(cols, B.length) * w, height: rows * (h + L), channels: 3, background: '#fff' } }).composite(comp).webp({ quality: 74 }).toFile(file);
}
