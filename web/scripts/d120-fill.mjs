// D-120: harga lukisan (piksel) tiap filter CSS di HP. GPU Mac terlalu cepat untuk memperlihatkannya, jadi halaman digambar dengan
// SwiftShader: kerja piksel menjadi waktu CPU proses GPU. Angkanya perbandingan, bukan milidetik di HP.
//   node scripts/d120-fill.mjs [url] [hero|kartu]      ?3d=0; kanvas 3D diwakili kanvas 2D berukuran sama yang digambar ulang tiap frame
import puppeteer from 'puppeteer-core';
const URL = process.argv[2] || 'http://localhost:4174/', WHERE = process.argv[3] || 'hero';
const off = (s) => `${s}{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}`;
const V = { hero: { apa_adanya: '', tanpa_bayangan_kanvas: '.stage3d{filter:none!important}', tanpa_kaca_dok: off('.dock-glass'), tanpa_kaca_navbar: off('.nav .glass, .nav *'), tanpa_ketiganya: `.stage3d{filter:none!important}${off('.dock-glass, .nav .glass, .nav *')}` },
  kartu: { apa_adanya: '', tanpa_bayangan_kartu: '.fm-card{filter:none!important}', tanpa_kaca_navbar: off('.nav *') } }[WHERE];
const run = async (css) => {
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--hide-scrollbars', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(), c = await b.target().createCDPSession(); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true });
  await p.goto(`${URL}?intro=0&3d=0`, { waitUntil: 'load' }); await p.waitForFunction(() => window.__story); await p.addStyleTag({ content: css || '/**/' });
  if (WHERE === 'hero') await p.evaluate(() => { const k = document.createElement('canvas'); k.className = 'stage3d is-live'; k.width = 405; k.height = 765; Object.assign(k.style, { left: '44px', top: '200px', width: '324px', height: '612px' }); document.querySelector('.bottles').append(k); document.querySelector('.bottles').classList.add('is-3d'); const g = k.getContext('2d'); let n = 0; const t = () => { g.clearRect(0, 0, 405, 765); g.fillStyle = `rgb(${190 + n++ % 20},120,120)`; g.fillRect(120, 150, 165, 500); requestAnimationFrame(t); }; t(); });
  else await p.evaluate(() => scrollTo({ top: __story.posOf(__story.f0 + .3), behavior: 'instant' }));
  await new Promise((r) => setTimeout(r, WHERE === 'hero' ? 2500 : 9000));
  const gpu = async () => (await c.send('SystemInfo.getProcessInfo')).processInfo.find((x) => x.type === 'GPU').cpuTime * 1000;
  const a = await gpu(), n = await p.evaluate(async (hero) => { let n = 0; const t0 = performance.now(); while (performance.now() - t0 < 3500) { await new Promise(requestAnimationFrame); n++; if (hero) scrollTo({ top: 60 + 250 * (1 - Math.cos((performance.now() - t0) / 500)), behavior: 'instant' }); } return n; }, WHERE === 'hero');
  const z = await gpu(); await b.close(); return { ms_per_frame: +((z - a) / n).toFixed(1), frame: n };
};
if (process.env.VAR) for (const k of Object.keys(V)) if (k !== process.env.VAR) delete V[k]; // VAR=apa_adanya: satu varian saja
const out = Object.fromEntries(Object.keys(V).map((k) => [k, []]));
for (let i = 0; i < 2; i++) for (const [k, css] of Object.entries(V)) out[k].push((await run(css)).ms_per_frame);
console.table(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { ms_per_frame: Math.min(...v), putaran: v.join(' / ') }])));
