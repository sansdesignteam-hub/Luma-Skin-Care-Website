// Bukti D-067: screenshot Hero empat produk, terang dan gelap, lalu lembar banding dengan acuan Figma.
// Butuh `npm run preview`. Pakai: node scripts/d067-shots.mjs [out-dir]   (REF=folder acuan)
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE || 'http://localhost:4173/';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const REF = process.env.REF || '/Users/zaimmaulana/Orca/projects/Luma/design/references/user/figma-hero-2026-12-11';
const OUT = process.argv[2] || '../reports/d067-dev/shots';
const IDS = ['cleanser', 'toner', 'serum', 'moisturizer'];
const VPS = [[1440, 778, 'd'], [1440, 900, 'd'], [393, 852, 'm']];
const wait = ms => new Promise(r => setTimeout(r, ms));

await mkdir(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars'] });
const logs = [];
for (const [w, h, kind] of VPS) for (const theme of ['light', 'dark']) {
  const p = await browser.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: kind === 'm', hasTouch: kind === 'm' });
  await p.evaluateOnNewDocument(t => localStorage.setItem('luma-theme', t), theme);
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(`${w}x${h} ${theme} ${m.type()}: ${m.text()}`); });
  p.on('pageerror', e => logs.push(`${w}x${h} ${theme} pageerror: ${e}`));
  await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' });
  await wait(900);
  const shots = [];
  for (const [i, id] of IDS.entries()) {
    await p.evaluate(id => document.querySelector(`[role=tab][data-p=${id}]`).click(), id);
    await p.mouse.move(2, h / 2);
    await p.evaluate(() => document.activeElement?.blur());
    await wait(2400);
    const file = `${OUT}/${kind}-${theme}-${i + 1}-${id}-${w}x${h}.png`;
    await p.screenshot({ path: file });
    shots.push([file, `${REF}/${kind}-${theme}-${i + 1}-${id}.png`]);
  }
  await p.close();
  // lembar banding (acuan kiri | hasil kanan) hanya untuk ukuran yang sama dengan Figma
  if (h !== (kind === 'm' ? 852 : 778)) continue;
  const parts = [], cols = kind === 'm' ? 4 : 1, cw = kind === 'm' ? w : 720, ch = kind === 'm' ? h : 389;
  for (const [i, [mine, ref]] of shots.entries()) {
    const pair = await Promise.all([ref, mine].map(f => sharp(f).resize(cw, ch, { fit: 'fill' }).toBuffer()));
    const x = kind === 'm' ? i * (cw * 2 + 24) : 0, y = kind === 'm' ? 0 : i * (ch + 12);
    parts.push({ input: pair[0], left: x, top: y }, { input: pair[1], left: x + cw + (kind === 'm' ? 4 : 8), top: y });
  }
  const W = kind === 'm' ? cols * (cw * 2 + 24) : cw * 2 + 8, H = kind === 'm' ? ch : 4 * (ch + 12);
  await sharp({ create: { width: W, height: H, channels: 3, background: '#00c' } }).composite(parts).jpeg({ quality: 82 }).toFile(`${OUT}/banding-${kind}-${theme}.jpg`);
}
await writeFile(`${OUT}/console.json`, JSON.stringify(logs, null, 2));
console.log('console errors/warnings:', logs.length, logs.slice(0, 6));
await browser.close();
