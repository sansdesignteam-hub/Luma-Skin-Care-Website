// D-071/D-072/D-073: tangkapan layar per state About dan per perhentian formula. Butuh `npm run preview` (BASE).
// Pakai: node scripts/d071-shots.mjs <out-dir> [scrub|segment] [desktop|phone|all]
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE || 'http://localhost:4173/';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = process.argv[2] || '../reports/d071-dev';
const MODE = process.argv[3] || 'segment';
const ONLY = process.argv[4] || 'all';
const VPS = [
  { name: 'd1440', w: 1440, h: 900, dpr: 1, mobile: false },
  { name: 'figma', w: 1440, h: 778, dpr: 1, mobile: false }, // ukuran frame Figma, untuk perbandingan berdampingan
  { name: 'd1280', w: 1280, h: 800, dpr: 1, mobile: false },
  { name: 'p390', w: 390, h: 844, dpr: 2, mobile: true },
  { name: 'p375', w: 375, h: 667, dpr: 2, mobile: true },
].filter(v => ONLY === 'all' || (ONLY === 'desktop' ? !v.mobile : ONLY === 'phone' ? v.mobile : v.name === ONLY));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await mkdir(OUT, { recursive: true });
const log = [];
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'] });
for (const vp of VPS) {
  const p = await browser.newPage();
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: vp.dpr, isMobile: vp.mobile, hasTouch: vp.mobile });
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) log.push({ vp: vp.name, type: m.type(), text: m.text() }); });
  p.on('pageerror', (e) => log.push({ vp: vp.name, type: 'pageerror', text: String(e) }));
  await p.goto(`${BASE}?intro=0&video=${MODE}`, { waitUntil: 'networkidle0' });
  await wait(600);
  // D-074: +1 (transisi Hero → About di depan timeline)
  const STATES = [['a1-title', 1.2], ['a2-split', 2.3], ['a3-portal', 2.6], ['a4-expand', 3.2], ['f0-env', 3.52],
    ['f1-cleanser', 5.3], ['f2-toner', 7.6], ['f3-serum', 9.9], ['f4-moisturizer', 12.2], ['f5-end', 13.95]];
  // video mulai dimuat saat About mendekati layar: scroll ke About dulu, tunggu siap
  await p.evaluate(() => scrollTo(0, window.__story.posOf(.2)));
  await p.waitForFunction(() => window.__formula?.readyMs || window.__story.fallback, { timeout: 30000 }).catch(() => {});
  for (const [name, u] of STATES) {
    await p.evaluate((u) => scrollTo({ top: window.__story.posOf(u), behavior: 'instant' }), u);
    await wait(name.startsWith('f') ? (MODE === 'segment' ? 6500 : 1500) : 900);
    const info = await p.evaluate(() => ({ s: +window.__story.s.toFixed(2), open: window.__story.panels.open, t: +(window.__story.video()?.time() ?? 0).toFixed(2),
      tone: document.querySelector('.nav').dataset.tone || 'dark', themeOff: document.documentElement.classList.contains('theme-off') }));
    log.push({ vp: vp.name, name, ...info });
    const buf = await p.screenshot({ type: 'png' });
    await sharp(buf).webp({ quality: 72 }).toFile(`${OUT}/${MODE}-${vp.name}-${name}.webp`);
  }
  await p.close();
}
await browser.close();
await writeFile(`${OUT}/shots-${MODE}-${ONLY}.json`, JSON.stringify(log, null, 1));
console.log(JSON.stringify(log, null, 1));
