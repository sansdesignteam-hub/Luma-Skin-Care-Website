// D-067: cek ringan tata letak desktop di beberapa ukuran: judul di bawah logo dan di dalam layar, produk tidak menabrak logo,
// "+" di atas dok, panel "+" di dalam layar tanpa menimpa judul atau dok. Butuh `npm run preview`.
import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://localhost:4173/';
const wait = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--hide-scrollbars'] });
let fails = 0;
for (const [w, h] of [[1440, 778], [1440, 900], [1280, 800], [1920, 1080], [1024, 768], [1280, 620]]) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h });
  const logs = []; p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()); }); p.on('pageerror', e => logs.push(String(e)));
  await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(1000);
  const issues = [];
  for (const id of ['cleanser', 'toner', 'serum', 'moisturizer']) {
    await p.click(`#tab-${id}`); await wait(2300); await p.evaluate(() => document.activeElement?.blur());
    await p.mouse.move(w / 2, 2); await wait(400);
    const g = await p.evaluate(() => {
      const R = s => { const r = document.querySelector(s).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
      const words = [...document.querySelectorAll('.h1 .rows.desk .w')].map(e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; });
      return { logo: R('.logo-svg'), dock: R('.dock'), L: R('.hot-lead .core'), Rr: R('.hot-lens .core'), words };
    });
    // atas huruf kira-kira 0,2 em di bawah atas kotak kata
    const wt = Math.min(...g.words.map(x => x.t + (x.b - x.t) * .14));
    if (wt < g.logo.b) issues.push(`${id}: judul menabrak logo (${wt.toFixed(0)} < ${g.logo.b.toFixed(0)})`);
    if (g.words.some(x => x.l < 0 || x.r > w)) issues.push(`${id}: judul keluar layar`);
    if (Math.max(g.L.b, g.Rr.b) > g.dock.t - 4) issues.push(`${id}: "+" menimpa dok`);
    for (const [sel, parts] of [['.hot-lead', ['.lead-box']], ['.hot-lens', ['.lens', '.detail-t']]]) {
      await p.hover(sel); await wait(1300);
      const o = await p.evaluate(parts => parts.map(s => { const r = document.querySelector(s).getBoundingClientRect(); return { s, l: r.left, t: r.top, r: r.right, b: r.bottom }; }), parts);
      for (const x of o) {
        if (x.l < 0 || x.r > w || x.t < 0 || x.b > h) issues.push(`${id}: ${x.s} keluar layar`);
        if (x.b > g.dock.t && x.r > g.dock.l && x.l < g.dock.r) issues.push(`${id}: ${x.s} menimpa dok (${x.b.toFixed(0)} > ${g.dock.t.toFixed(0)})`);
        const hit = g.words.find(v => x.l < v.r && x.r > v.l && x.t < v.b - (v.b - v.t) * .1 && x.b > v.t + (v.b - v.t) * .2);
        if (hit) issues.push(`${id}: ${x.s} menimpa judul`);
      }
      if (w === 1440 && h === 900 && id === 'serum') await p.screenshot({ path: `../reports/d067-dev/shots/panel${sel.slice(4)}-1440x900.jpg`, quality: 84 });
      await p.mouse.move(w / 2, 2); await wait(900);
    }
  }
  if (logs.length) issues.push('console: ' + logs.join(' | '));
  if (issues.length) fails++;
  console.log(`${issues.length ? 'GAGAL' : 'LULUS'}  ${w}x${h}${issues.length ? ' · ' + issues.join('; ') : ''}`);
  await p.close();
}
await b.close();
process.exit(fails ? 1 : 0);
