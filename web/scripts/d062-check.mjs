// Cek ringan D-062. Butuh `npm run preview`. Pakai: BASE=http://localhost:4181/ node scripts/d062-check.mjs [out-dir]
// Warna pojok kiri bawah per produk (piksel), lebur di tengah pergantian, banding, ukuran tombol "+", hover dan fokus menu.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE || 'http://localhost:4173/';
const OUT = process.argv[2] || '../reports/d062-dev';
const wait = ms => new Promise(r => setTimeout(r, ms));
await mkdir(OUT + '/shots', { recursive: true });
const lines = []; let fails = 0;
const check = (ok, msg) => { lines.push(`${ok ? 'LULUS' : 'GAGAL'}  ${msg}`); if (!ok) fails++; };
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--hide-scrollbars'] });
const hue = ([r, g, bl]) => { const mx = Math.max(r, g, bl), d = mx - Math.min(r, g, bl); if (!d) return 0; const h = mx === r ? (g - bl) / d : mx === g ? 2 + (bl - r) / d : 4 + (r - g) / d; return Math.round((h * 60 + 360) % 360); };
async function patch(p, x, y) {
  const s = await sharp(await p.screenshot({ clip: { x, y, width: 12, height: 12 } })).removeAlpha().stats();
  return s.channels.map(c => Math.round(c.mean));
}

for (const [w, h] of [[1440, 900], [390, 844]]) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), mob = w < 900, tag = `${w}x${h}`;
  await p.setViewport({ width: w, height: h, isMobile: mob, hasTouch: mob });
  await p.evaluateOnNewDocument(() => localStorage.setItem('luma-theme', 'dark'));
  const logs = []; p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()); }); p.on('pageerror', e => logs.push(String(e)));
  await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(1500);
  const col = {};
  for (const id of ['cleanser', 'toner', 'serum', 'moisturizer']) {
    await p.click(`#tab-${id}`); await wait(2400);
    // titik di tepi kiri, di atas dok: bagian cahaya yang berwarna
    col[id] = await patch(p, 4, mob ? h - 220 : h - 200);
    await p.screenshot({ path: `${OUT}/shots/gelap-${tag}-${id}.jpg`, quality: 86 });
  }
  const hs = Object.fromEntries(Object.entries(col).map(([k, v]) => [k, hue(v)]));
  const pink = x => x >= 310 && x <= 350;
  check(pink(hs.serum) && !pink(hs.cleanser) && hs.cleanser < 30 && hs.toner > 20 && hs.toner < 45 && hs.moisturizer > 50 && hs.moisturizer < 80,
    `${tag}: warna pojok mengikuti produk (hue ${Object.entries(hs).map(([k, v]) => `${k} ${v}°`).join(', ')}; merah muda hanya Serum)`);
  await p.click('#tab-serum'); await wait(2400);
  await p.click('#tab-moisturizer');
  const trail = await p.evaluate(() => new Promise(res => { const out = [], t0 = performance.now(), c = [...document.querySelectorAll('canvas.glow')];
    const f = () => { out.push(c.map(e => +getComputedStyle(e).opacity)); if (performance.now() - t0 < 1500) setTimeout(f, 100); else res(out); }; f(); }));
  const mid = [...new Set(trail.flat().filter(v => v > .05 && v < .95).map(v => v.toFixed(2)))];
  check(mid.length >= 3, `${tag}: pergantian produk melebur dua kanvas bertahap (opacity antara ${mid.slice(0, 5).join(', ')})`);
  await wait(1800);
  const size = await p.evaluate(() => [...document.querySelectorAll('.hot')].map(e => { const r = e.getBoundingClientRect(), c = e.querySelector('.core'), l = e.querySelector('.halo'); return { t: Math.round(r.width), core: c.offsetWidth, halo: l.offsetWidth }; }));
  check(size.every(s => s.t >= 44 && s.core === 29 && s.halo === 52), `${tag}: tombol "+" inti ${size[0].core} px (dulu 22), halo ${size[0].halo} px (dulu 40), target ${size[0].t} px`);
  // menu: hover (desktop) dan fokus keyboard
  const st = () => p.evaluate(() => [...document.querySelectorAll('.menu-card nav span')].map(s => { const c = getComputedStyle(s), m = new DOMMatrix(c.transform === 'none' ? undefined : c.transform); return { x: Math.round(m.e), o: +(+c.opacity).toFixed(2), u: c.backgroundSize.split(' ')[0] }; }));
  await p.focus('.menu-btn'); await p.keyboard.press('Enter'); await wait(1100);
  const f = await st();
  check(f[0].x === 10 && f[0].u === '100%' && f[1].o === .45 && f[2].o === .45, `${tag}: menu, fokus keyboard pada tautan pertama menggeser ${f[0].x} px, garis bawah ${f[0].u}, tautan lain ${f[1].o}`);
  await p.screenshot({ path: `${OUT}/shots/menu-fokus-${tag}.jpg`, quality: 86 });
  await p.keyboard.press('Tab'); await wait(700); const f2 = await st();
  check(f2[1].x === 10 && f2[0].x === 0 && f2[0].o === .45, `${tag}: Tab memindahkan efek ke tautan kedua`);
  if (!mob) {
    await p.keyboard.press('Escape'); await wait(700); await p.evaluate(() => document.activeElement.blur()); await p.mouse.click(700, 500); await p.click('.menu-btn'); await wait(1100);
    await p.hover('.menu-card nav a:nth-child(3)'); await wait(700); const hv = await st();
    check(hv[2].x === 10 && hv[2].u === '100%' && hv[0].o === .45, `${tag}: menu, hover menggeser ${hv[2].x} px dengan garis bawah, tautan lain ${hv[0].o}`);
    await p.screenshot({ path: `${OUT}/shots/menu-hover-${tag}.jpg`, quality: 86 });
  }
  check(!logs.length, `${tag}: console ${logs.length ? logs.join(' | ') : 'bersih'}`);
  await ctx.close();
}
await b.close();
lines.push(`${lines.length - fails}/${lines.length} lulus`);
await writeFile(`${OUT}/cek-d062.txt`, lines.join('\n') + '\n');
console.log(lines.join('\n'));
process.exit(fails ? 1 : 0);
