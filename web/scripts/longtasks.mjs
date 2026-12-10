// Profil tugas panjang (> 50 ms) di main thread dengan CPU 4× lebih lambat, seperti Lighthouse mobile.
// Pakai: node scripts/longtasks.mjs "<url>"   → daftar tugas panjang + rincian event teratas di dalamnya.
import puppeteer from 'puppeteer-core';
const url = process.argv[2] || 'http://localhost:4173/?intro=1';
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const p = await b.newPage();
await p.setViewport({ width: 412, height: 823, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
const cdp = await p.createCDPSession();
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.tracing.start({ categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'v8.execute'] });
await p.goto(url, { waitUntil: 'load' });
await new Promise(r => setTimeout(r, +(process.env.WAIT || 5000)));
const trace = JSON.parse(Buffer.from(await p.tracing.stop()).toString());
await b.close();
const ev = trace.traceEvents;
const mains = ev.filter(e => e.name === 'thread_name' && e.args?.name === 'CrRendererMain');
const count = m => ev.filter(e => e.pid === m.pid && e.tid === m.tid && e.ph === 'X').length;
const main = mains.sort((a, b) => count(b) - count(a))[0];
const T = ev.filter(e => e.pid === main.pid && e.tid === main.tid && e.ph === 'X');
const nav = ev.filter(e => e.name === 'navigationStart' && e.pid === main.pid).pop()?.ts || T[0].ts;
const tasks = T.filter(e => e.name === 'RunTask' && e.dur > 50000);
let tbt = 0;
for (const t of tasks) {
  tbt += t.dur / 1000 - 50;
  const kids = {};
  for (const e of T) if (e.ts >= t.ts && e.ts + e.dur <= t.ts + t.dur && e !== t && e.name !== 'RunTask') {
    const k = e.name + (e.args?.data?.functionName ? ':' + e.args.data.functionName : e.args?.data?.url ? ':' + e.args.data.url.split('/').pop() : '');
    kids[k] = Math.max(kids[k] || 0, e.dur / 1000);
  }
  const top = Object.entries(kids).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(' | ');
  console.log(`${((t.ts - nav) / 1000).toFixed(0)} ms +${(t.dur / 1000).toFixed(0)}  ${top}`);
}
console.log('TBT kira-kira (semua tugas, tanpa batas FCP–TTI):', tbt.toFixed(0), 'ms');
