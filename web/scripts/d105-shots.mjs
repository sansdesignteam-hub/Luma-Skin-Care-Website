// D-105: screenshot Studio (siang, malam, tiap langkah). Butuh `node scripts/d105-serve.mjs`.
// Pakai: node scripts/d105-shots.mjs <out-dir> [viewport,…]
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { launch, wait } from './d092-lib.mjs';
const BASE = process.env.BASE || 'http://localhost:4185', OUT = process.argv[2], only = process.argv[3]?.split(',');
await mkdir(OUT, { recursive: true });
const V = { 'd1440x900': [1440, 900, 1], 'd1280x720': [1280, 720, 1], 'd1920x1080': [1920, 1080, 1], 't768x1024': [768, 1024, 1, 1], 'm390x844': [390, 844, 2, 1], 'm375x667': [375, 667, 2, 1], 'l844x390': [844, 390, 2, 1], 'd1024x768': [1024, 768, 1] };
const b = await launch(); const errs = [];
for (const [n, [width, height, deviceScaleFactor, mob]] of Object.entries(V)) {
  if (only && !only.some((o) => n.includes(o))) continue;
  const p = await b.newPage(); await p.setViewport({ width, height, deviceScaleFactor, isMobile: !!mob, hasTouch: !!mob });
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && errs.push([n, m.text()])); p.on('pageerror', (e) => errs.push([n, String(e)]));
  await p.goto(`${BASE}/studio`, { waitUntil: 'load' }); await p.waitForSelector('.studio.show'); await wait(2200);
  const shot = async (k) => sharp(await p.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/${n}-${k}.webp`);
  const step = (i) => p.evaluate((i) => document.querySelectorAll('.st-steps button')[i].click(), i);
  await shot('0-awal');
  for (const i of [0, 1, 3]) { await step(i); await wait(i ? 2600 : 700); await shot(`pagi-${i + 1}`); }
  await p.evaluate(() => document.querySelector('[value=pm]').click()); await step(2); await wait(3800); await shot('malam-3'); await step(3); await wait(2600); await shot('malam-4');
  const info = await p.evaluate(() => { const o = [...document.querySelectorAll('.studio :is(button, label, p, h2, h3, .tag, .st-stage)')].filter((e) => e.checkVisibility() && e.getClientRects().length).map((e) => [e.className || e.tagName, e.getBoundingClientRect()]).filter(([, r]) => r.width > 2 && (r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)); const s = document.querySelector('.st-stage').getBoundingClientRect(), i = document.querySelector('.st-in');
    return { luar: o.map(([c, r]) => [c, Math.round(r.right), Math.round(r.bottom)]), potret: [Math.round(s.width), Math.round(s.height), Math.round(s.top)], gulir: i.scrollHeight - i.clientHeight, kecil: [...document.querySelectorAll('.studio :is(button, label, a)')].map((e) => [e.textContent.trim().slice(0, 12), e.getBoundingClientRect()]).filter(([, r]) => r.width < 44 || r.height < 44).map(([t, r]) => [t, Math.round(r.width), Math.round(r.height)]) }; });
  console.log(n, JSON.stringify(info)); await p.close();
}
console.log('galat', JSON.stringify(errs)); await b.close();
