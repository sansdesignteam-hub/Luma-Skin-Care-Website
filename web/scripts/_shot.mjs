import puppeteer from 'puppeteer-core';
const [,, url, out, vp = '1440x900', theme = 'dark', prod] = process.argv; const [w, h] = vp.split('x').map(Number);
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: w < 900, hasTouch: w < 900 });
await p.evaluateOnNewDocument(t => { try { localStorage.setItem('luma-theme', t); } catch {} }, theme);
const logs = []; p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()); }); p.on('pageerror', e => logs.push(String(e)));
await p.goto(url, { waitUntil: 'networkidle0' }); await new Promise(r => setTimeout(r, 1200));
if (prod) { await p.click('#tab-' + prod); await new Promise(r => setTimeout(r, 1800)); }
await p.screenshot({ path: out }); console.log(logs.join('\n') || 'console bersih'); await b.close();
