// Cek pola lingkar D-060. Butuh `npm run preview`.
// Pakai: BASE=http://localhost:4176/ node scripts/ring-check.mjs <out-dir> [--vp=1440x900,390x844,375x667]
// Per viewport × tema: screenshot Hero di posisi gulir 0 dan 40 % tinggi Hero; sudut putar cincin naik saat digulir dan kembali
// saat digulir ke atas; hanya transform yang berubah (left/top/ukuran tetap); pusat cincin di belakang produk aktif;
// reduced motion: cincin diam; console bersih.
import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE || 'http://localhost:4173/';
const args = process.argv.slice(2);
const OUT = args.find(a => !a.startsWith('--')) || '../reports/d060-dev';
const VPS = ((args.find(a => a.startsWith('--vp=')) || '').slice(5) || '1440x900,390x844,375x667').split(',').map(s => { const [w, h] = s.split('x').map(Number); return { w, h }; });
const wait = ms => new Promise(r => setTimeout(r, ms));
await mkdir(OUT, { recursive: true });
const lines = []; let fails = 0;
const check = (ok, msg) => { lines.push(`${ok ? 'LULUS' : 'GAGAL'}  ${msg}`); if (!ok) fails++; };
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--hide-scrollbars'] });

const state = p => p.evaluate(() => {
  const r = document.querySelector('.ring'), cs = getComputedStyle(r), m = new DOMMatrix(cs.transform === 'none' ? undefined : cs.transform);
  const box = { l: cs.left, t: cs.top, w: cs.width };
  const prod = document.querySelector('.hero .prod:not(.leaving)')?.getBoundingClientRect();
  const R = r.getBoundingClientRect();
  return { deg: +(Math.atan2(m.b, m.a) * 180 / Math.PI).toFixed(2), box, cx: R.left + R.width / 2, cy: R.top + R.height / 2, prod: prod && { l: prod.left, r: prod.right, t: prod.top, b: prod.bottom }, stroke: cs.stroke };
});

for (const vp of VPS) for (const theme of ['light', 'dark']) {
  const p = await b.newPage(); await p.setViewport({ width: vp.w, height: vp.h });
  const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.evaluateOnNewDocument(t => { try { localStorage.setItem('luma-theme', t); } catch {} }, theme);
  await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(1200);
  const tag = `${vp.w}x${vp.h} ${theme}`;
  const s0 = await state(p);
  await p.screenshot({ path: `${OUT}/cincin-${vp.w}x${vp.h}-${theme}-0.png` });
  const H = await p.evaluate(() => document.querySelector('.hero').offsetHeight);
  await p.evaluate(y => scrollTo(0, y), Math.round(H * .4)); await wait(1600);
  const s1 = await state(p);
  await p.screenshot({ path: `${OUT}/cincin-${vp.w}x${vp.h}-${theme}-40.png` });
  await p.evaluate(() => scrollTo(0, 0)); await wait(1600);
  const s2 = await state(p);
  check(Math.abs(s0.deg) < .5 && s1.deg > 20 && s1.deg < 40 && Math.abs(s2.deg) < .5,
    `${tag}: cincin berputar mengikuti gulir (0 → ${s1.deg}° di 40 % Hero → ${s2.deg}° saat kembali ke atas)`);
  check(JSON.stringify(s0.box) === JSON.stringify(s1.box), `${tag}: hanya transform yang berubah (left ${s0.box.l}, top ${s0.box.t}, lebar ${s0.box.w} tetap)`);
  const pc = s0.prod && (s0.prod.l + s0.prod.r) / 2;
  check(!!s0.prod && s0.cx > s0.prod.l && s0.cx < s0.prod.r && s0.cy > s0.prod.t && s0.cy < Math.min(s0.prod.b, vp.h), `${tag}: pusat cincin (${s0.cx.toFixed(0)}, ${s0.cy.toFixed(0)}) di belakang produk (tengah x ${pc?.toFixed(0)})`);
  check(!errs.length, `${tag}: console bersih${errs.length ? ' · ' + errs.join(' | ') : ''}`);
  await p.close();
}
// reduced motion: diam
{
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(BASE, { waitUntil: 'networkidle0' }); await wait(1000);
  await p.evaluate(() => scrollTo(0, 400)); await wait(1500);
  const s = await state(p);
  check(Math.abs(s.deg) < .01, `reduced motion: cincin diam saat digulir (${s.deg}°)`);
  await p.close();
}
await b.close();
lines.push(`${lines.length - fails}/${lines.length} lulus`);
await writeFile(`${OUT}/cek-cincin.txt`, lines.join('\n') + '\n');
console.log(lines.join('\n'));
process.exit(fails ? 1 : 0);
