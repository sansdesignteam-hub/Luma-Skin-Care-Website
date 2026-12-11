// D-067: kontras label CTA HP gelap, diukur di piksel huruf: warna huruf vs latar (termasuk halo text-shadow) tepat di belakangnya.
// Butuh `npm run preview`. Pakai: BASE=… node scripts/d067-cta-contrast.mjs
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
const BASE = process.env.BASE || 'http://localhost:4173/';
const wait = ms => new Promise(r => setTimeout(r, ms));
const lum = c => { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--hide-scrollbars'] });
for (const [w, h] of [[393, 852], [375, 667]]) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.evaluateOnNewDocument(() => localStorage.setItem('luma-theme', 'dark'));
  await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(1200);
  for (const id of ['cleanser', 'toner', 'serum', 'moisturizer']) {
    await p.click(`#tab-${id}`); await wait(2400); await p.evaluate(() => document.activeElement?.blur());
    const r = await p.evaluate(() => { const x = document.querySelector('.cta-hp .cta-t').getBoundingClientRect(); return { x: x.x, y: x.y, width: x.width, height: x.height }; });
    const grab = async css => {
      const tag = css && await p.addStyleTag({ content: css }); await wait(120);
      const out = await sharp(await p.screenshot({ clip: r })).removeAlpha().raw().toBuffer();
      if (tag) await tag.evaluate(e => e.remove());
      return out;
    };
    const A = await grab(''), halo = await grab('.cta-hp .cta-t { color: transparent !important; }'), plain = await grab('.cta-hp .cta-t { color: transparent !important; text-shadow: none !important; }');
    const text = [248, 241, 231], vals = { halo: [], plain: [] };
    for (let i = 0; i < A.length; i += 3) {
      if (Math.hypot(A[i] - text[0], A[i + 1] - text[1], A[i + 2] - text[2]) > 14) continue; // inti huruf saja
      for (const [k, buf] of [['halo', halo], ['plain', plain]]) vals[k].push((lum(text) + .05) / (lum([buf[i], buf[i + 1], buf[i + 2]]) + .05));
    }
    const p5 = v => v.sort((a, c) => a - c)[Math.floor(v.length * .05)].toFixed(2);
    console.log(`${w}x${h} ${id}: dengan halo ${p5(vals.halo)}:1 · tanpa halo (Figma) ${p5(vals.plain)}:1`);
  }
  await p.close();
}
await b.close();
