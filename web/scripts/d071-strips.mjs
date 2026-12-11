// D-071/D-072: strip frame sebagai pengganti rekaman: scroll About (1440×900), perjalanan video versi A dan B, dan sakelar
// mode yang memudar (D-072). Butuh `npm run preview`. Pakai: node scripts/d071-strips.mjs <out-dir>
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
const OUT = process.argv[2] || '../reports/d071-dev';
const ONLY = process.argv[3]; // about | a | b | theme (kosong = semua)
const on = (k) => !ONLY || ONLY === k;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'] });
async function page(q, vp = { width: 1440, height: 900 }, theme = 'light') {
  const p = await b.newPage(); await p.setViewport(vp);
  await p.evaluateOnNewDocument((t) => localStorage.setItem('luma-theme', t), theme);
  await p.goto('http://localhost:4173/' + q, { waitUntil: 'networkidle0' });
  await p.evaluate(() => scrollTo({ top: window.__story.posOf(.2), behavior: 'instant' }));
  await p.waitForFunction(() => window.__formula?.fullMs || window.__story.fallback, { timeout: 60000 }).catch(() => {});
  return p;
}
async function strip(frames, file, cols, w = 480) {
  const imgs = await Promise.all(frames.map((f) => sharp(f).resize({ width: w }).toBuffer()));
  const h = (await sharp(imgs[0]).metadata()).height, rows = Math.ceil(imgs.length / cols);
  await sharp({ create: { width: w * cols, height: h * rows, channels: 3, background: '#ffffff' } })
    .composite(imgs.map((input, i) => ({ input, left: (i % cols) * w, top: Math.floor(i / cols) * h }))).webp({ quality: 70 }).toFile(file);
}
// About: s 0 → 2.5
if (on('about')) { const p = await page('?intro=0&video=segment'); const fr = [];
  for (let u = 0; u <= 2.51; u += .25) { await p.evaluate((u) => scrollTo({ top: window.__story.posOf(u), behavior: 'instant' }), u); await wait(700); fr.push(await p.screenshot()); }
  await strip(fr, `${OUT}/strip-about-1440.webp`, 4); await p.close(); }
// Versi A: perjalanan Cleanser → Toner dalam 8 langkah scroll
if (on('a')) { const p = await page('?intro=0&video=scrub'); const fr = [];
  for (let i = 0; i <= 7; i++) { const u = 4.8 + i * 1.3 / 7; await p.evaluate((u) => scrollTo({ top: window.__story.posOf(u), behavior: 'instant' }), u); await wait(500); fr.push(await p.screenshot()); }
  await strip(fr, `${OUT}/strip-video-A-scrub.webp`, 4); await p.close(); }
// Versi B: satu scroll ke zona perjalanan, video berjalan sendiri; frame tiap 0,6 dtk
if (on('b')) { const p = await page('?intro=0&video=segment');
  await p.evaluate(() => scrollTo({ top: window.__story.posOf(4.3), behavior: 'instant' })); await wait(6500);
  await p.evaluate(() => scrollTo({ top: window.__story.posOf(5.0), behavior: 'instant' })); const fr = [];
  for (let i = 0; i < 8; i++) { fr.push(await p.screenshot()); await wait(600); }
  await strip(fr, `${OUT}/strip-video-B-segment.webp`, 4); await p.close(); }
// D-072: sakelar mode memudar (mode gelap, desktop dan HP): area navbar tiap 70 ms setelah About menutup >= 50 %
if (on('theme')) for (const [name, vp, clip] of [['desktop', { width: 1440, height: 900 }, { x: 1100, y: 20, width: 340, height: 74 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, { x: 0, y: 0, width: 390, height: 70 }]]) {
  const p = await page('?intro=0&video=segment', vp, 'dark');
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await wait(800); const shot = async () => sharp(await p.screenshot()).extract({ left: clip.x * (vp.deviceScaleFactor || 1), top: clip.y * (vp.deviceScaleFactor || 1), width: clip.width * (vp.deviceScaleFactor || 1), height: clip.height * (vp.deviceScaleFactor || 1) }).png().toBuffer();
  const fr = [await shot()];
  await p.evaluate(() => scrollTo({ top: innerHeight * .55, behavior: 'instant' }));
  for (let i = 0; i < 7; i++) { await wait(70); fr.push(await shot()); }
  await strip(fr, `${OUT}/strip-theme-btn-${name}.webp`, 1, clip.width * (vp.deviceScaleFactor || 1)); await p.close();
}
await b.close();
