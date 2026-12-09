// node shoot.mjs <html[?query]> <out.png> <w> <h>
import puppeteer from 'puppeteer-core'; import path from 'path';
const [,, src, out, w, h] = process.argv;
const [file, q] = src.split('?');
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files', '--force-color-profile=srgb'] });
const p = await b.newPage(); await p.setViewport({ width: +w, height: +h, deviceScaleFactor: 1 });
p.on('console', m => console.log('[page]', m.text())); p.on('pageerror', e => console.log('[err]', e.message));
p.on('requestfailed', r => console.log('[404]', r.url()));
await p.goto('file://' + path.resolve(file) + (q ? '?' + q : ''), { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready); await new Promise(r => setTimeout(r, 400));
const bad = await p.evaluate((W, H) => { const o = []; const tw = document.createTreeWalker(document.querySelector('.frame'), NodeFilter.SHOW_TEXT); let n;
  while (n = tw.nextNode()) { if (!n.textContent.trim()) continue; const el = n.parentElement; if (el.closest('[data-bleed]')) continue; const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue; const r = document.createRange(); r.selectNodeContents(n); for (const c of r.getClientRects()) if (c.left < 0 || c.top < 0 || c.right > W + .5 || c.bottom > H + .5) o.push(n.textContent.trim().slice(0, 30) + ' ' + [c.left, c.top, c.right, c.bottom].map(Math.round)); } return o; }, +w, +h);
if (bad.length) console.log('OUT OF FRAME:', bad);
await p.screenshot({ path: out, clip: { x: 0, y: 0, width: +w, height: +h } });
await b.close(); console.log('ok', out);
