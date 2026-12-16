// Bukti dok produk Hero D-051: ukuran, pemusatan thumbnail di cakram, target sentuh, celah, luapan, dan screenshot dok per produk.
// Butuh `npm run preview` berjalan. Pakai: BASE=http://localhost:4173/ node scripts/dock-check.mjs [out-dir] [--vp=1440x900,...]
// Hasil: <out>/dok-<vp>-<produk>.png (potongan dok, DPR 2), <out>/penuh-<vp>-<produk>.png, <out>/keadaan-<vp>-<keadaan>.png, ukuran.json, cek-dok.txt
import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE || 'http://localhost:4173/';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const args = process.argv.slice(2);
const OUT = args.find(a => !a.startsWith('--')) || '../reports/d051-dev';
const vpArg = (args.find(a => a.startsWith('--vp=')) || '').slice(5);
const VPS = (vpArg || '1440x900,1280x800,768x1024,390x844,375x667').split(',').map(s => { const [w, h] = s.split('x').map(Number); return { w, h, mobile: w < 900 }; });
const PRODUCTS = ['cleanser', 'toner', 'serum', 'moisturizer'];
const wait = ms => new Promise(r => setTimeout(r, ms));
const tag = vp => `${vp.w}x${vp.h}`;

await mkdir(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars'] });
const logs = [], lines = [], all = {};
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; lines.push(`${ok ? 'LULUS' : 'GAGAL'}  ${msg}`); };

// geometri dok di halaman: semua px CSS
const measure = () => {
  const R = el => { const r = el.getBoundingClientRect(); return { x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2) }; };
  const dock = document.querySelector('.dock'), cap = dock.querySelector('.dock-tabs');
  const arrows = [...dock.querySelectorAll('.dock-arrow')].map(R).filter(r => r.w > 0); // D-113: tersembunyi di luar desktop
  const tabs = [...dock.querySelectorAll('[role=tab]')].map(t => {
    const disc = t.querySelector('.disc'), img = disc.querySelector('img'), cs = getComputedStyle(disc);
    const k = +getComputedStyle(disc).getPropertyValue('--k'), cx = +cs.getPropertyValue('--cx'), cy = +cs.getPropertyValue('--cy');
    const d = R(disc), i = R(img);
    const tx = t.querySelector('.tx'), txs = getComputedStyle(tx).display !== 'none';
    // pusat kotak produk di layar = sudut gambar + titik tengah kotak × skala
    const px = i.x + cx * k, py = i.y + cy * k;
    return { id: t.dataset.p, tab: R(t), disc: d, img: i, loaded: img.complete && img.naturalWidth > 0, scale: k,
      boxH: null, off: [+(px - (d.x + d.w / 2)).toFixed(2), +(py - (d.y + d.h / 2)).toFixed(2)],
      text: txs ? { nm: tx.querySelector('.nm').textContent, over: [...tx.children].some(c => c.scrollWidth > c.clientWidth + .5) || tx.getBoundingClientRect().right > t.getBoundingClientRect().right - 8 } : null };
  });
  const ind = R(dock.querySelector('.dock-ind'));
  const sel = dock.querySelector('[aria-selected=true]');
  return { vw: innerWidth, dock: R(dock), cap: R(cap), arrows, tabs, ind, sel: sel.dataset.p, selRect: R(sel),
    capStyle: (() => { const s = getComputedStyle(cap); return { bg: s.backgroundColor, shadow: s.boxShadow, filter: s.backdropFilter }; })(),
    arrowStyle: (() => { const s = getComputedStyle(dock.querySelector('.dock-arrow')); return { bg: s.backgroundColor, shadow: s.boxShadow, filter: s.backdropFilter }; })(),
    scrollX: document.documentElement.scrollWidth > innerWidth };
};

for (const vp of VPS) {
  const p = await browser.newPage();
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: 2, isMobile: vp.mobile, hasTouch: vp.mobile });
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(`${tag(vp)} ${m.type()}: ${m.text()}`); });
  p.on('pageerror', e => logs.push(`${tag(vp)} pageerror: ${e}`));
  await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' });
  await p.evaluate(() => Promise.all([...document.querySelectorAll('.disc img')].map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); })));
  await wait(800);
  all[tag(vp)] = {};
  for (const id of PRODUCTS) {
    await p.evaluate(id => document.querySelector(`[role=tab][data-p=${id}]`).click(), id);
    await p.mouse.move(2, 2);
    await wait(2000);
    const m = await p.evaluate(measure);
    all[tag(vp)][id] = m;
    const pad = vp.mobile ? 24 : 40;
    const clip = { x: Math.max(0, m.dock.x - pad), y: m.dock.y - pad, width: Math.min(vp.w, m.dock.w + 2 * pad), height: m.dock.h + 2 * pad };
    await p.screenshot({ path: `${OUT}/dok-${tag(vp)}-${id}.png`, clip });
    if (vp.w === 1440 || vp.w === 390 || vp.w === 375) await p.screenshot({ path: `${OUT}/penuh-${tag(vp)}-${id}.png` });
  }
  const m = all[tag(vp)].serum;
  // pemeriksaan per viewport (geometri sama untuk keempat produk)
  const t = m.tabs, a = m.arrows;
  const sameW = PRODUCTS.every(id => Math.abs(all[tag(vp)][id].dock.w - m.dock.w) < .01);
  check(sameW, `${tag(vp)} lebar dok sama untuk keempat produk (${m.dock.w})`);
  check(!m.scrollX && m.dock.x >= 0 && m.dock.x + m.dock.w <= vp.w, `${tag(vp)} dok muat di layar tanpa gulir samping (x ${m.dock.x} … ${+(m.dock.x + m.dock.w).toFixed(2)} dari ${vp.w})`);
  if (!a.length) check(vp.w < 1000 || vp.w / vp.h < 1.2, `${tag(vp)} panah disembunyikan di luar desktop (D-113)`);
  else {
  check(a.every(r => Math.abs(r.h - m.cap.h) < .01 && Math.abs(r.w - r.h) < .01), `${tag(vp)} panah bulat setinggi kapsul: kapsul ${m.cap.h}, panah ${a.map(r => `${r.w}×${r.h}`).join(', ')}`);
  const g1 = +(a[0].x - (m.cap.x + m.cap.w)).toFixed(2), g2 = +(a[1].x - (a[0].x + a[0].w)).toFixed(2);
  check(Math.abs(g1 - g2) < .01, `${tag(vp)} jarak kapsul → panah ${g1} = antarpanah ${g2}`);
  check(m.capStyle.bg === m.arrowStyle.bg && m.capStyle.shadow === m.arrowStyle.shadow && m.capStyle.filter === m.arrowStyle.filter, `${tag(vp)} kaca dan garis panah sama dengan kapsul (${m.arrowStyle.bg}, ${m.arrowStyle.shadow}, ${m.arrowStyle.filter})`);
  }
  const minT = Math.min(...t.map(x => Math.min(x.tab.w, x.tab.h)), ...a.map(r => r.w));
  check(minT >= 44, `${tag(vp)} target sentuh terkecil ${minT} px (tab ${t[0].tab.w}×${t[0].tab.h}, panah ${a[0]?.w ?? '-'})`);
  const gaps = t.slice(1).map((x, i) => +(x.tab.x - (t[i].tab.x + t[i].tab.w)).toFixed(2));
  check(gaps.every(g => g >= 0), `${tag(vp)} celah antartab ${gaps.join(' / ')}`);
  const offs = PRODUCTS.flatMap(id => all[tag(vp)][id].tabs.map(x => x.off)).flat().map(Math.abs);
  check(Math.max(...offs) <= .5, `${tag(vp)} tengah kotak produk di tengah cakram, selisih terbesar ${Math.max(...offs).toFixed(2)} px (x, y) · ${t.map(x => `${x.id} [${x.off.join(', ')}]`).join(' · ')}`);
  check(t.every(x => x.loaded), `${tag(vp)} keempat thumbnail termuat`);
  const ov = PRODUCTS.flatMap(id => all[tag(vp)][id].tabs.filter(x => x.text && x.text.over).map(x => `${id}/${x.id}`));
  check(!ov.length, `${tag(vp)} teks tab tidak meluap${ov.length ? ': ' + ov.join(', ') : ''}`);
  const indOk = PRODUCTS.every(id => { const q = all[tag(vp)][id]; return Math.abs(q.ind.x - q.selRect.x) < .05 && Math.abs(q.ind.w - q.selRect.w) < .05 && Math.abs(q.ind.y - q.selRect.y) < .05; });
  check(indOk, `${tag(vp)} penanda aktif menutup tab terpilih di keempat produk`);

  // keadaan: hover tab non-aktif, hover panah, fokus keyboard tab aktif, fokus panah berikutnya (Serum aktif)
  await p.evaluate(() => document.querySelector('[role=tab][data-p=serum]').click()); await wait(1600);
  const pad = vp.mobile ? 24 : 40, clip = { x: Math.max(0, m.dock.x - pad), y: m.dock.y - pad, width: Math.min(vp.w, m.dock.w + 2 * pad), height: m.dock.h + 2 * pad };
  if (!vp.mobile) {
    const tb = all[tag(vp)].serum.tabs[1].tab; await p.mouse.move(tb.x + tb.w / 2, tb.y + tb.h / 2); await wait(400);
    await p.screenshot({ path: `${OUT}/keadaan-${tag(vp)}-hover-toner.png`, clip });
    const ar = all[tag(vp)].serum.arrows[1]; // desktop await p.mouse.move(ar.x + ar.w / 2, ar.y + ar.h / 2); await wait(400);
    await p.screenshot({ path: `${OUT}/keadaan-${tag(vp)}-hover-panah.png`, clip });
    await p.mouse.move(2, 2);
  }
  await p.evaluate(() => document.activeElement?.blur());
  await p.evaluate(() => { const s = document.querySelector('[role=tab][aria-selected=true]'); s.focus({ focusVisible: true }); });
  await p.keyboard.press('Shift'); // modalitas keyboard untuk :focus-visible
  await p.evaluate(() => document.querySelector('[role=tab][aria-selected=true]').focus());
  await wait(200);
  await p.screenshot({ path: `${OUT}/keadaan-${tag(vp)}-fokus-tab.png`, clip });
  if (a.length) {
  await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await wait(200);
  const fa = await p.evaluate(() => ({ label: document.activeElement.getAttribute('aria-label'), fv: document.activeElement.matches(':focus-visible'), outline: getComputedStyle(document.activeElement).outlineStyle }));
  check(fa.label === 'Next product' && fa.fv && fa.outline === 'solid', `${tag(vp)} Tab dari tab aktif → Previous → Next, fokus terlihat (outline ${fa.outline})`);
  await p.screenshot({ path: `${OUT}/keadaan-${tag(vp)}-fokus-panah.png`, clip });
  }
  await p.close();
}
check(!logs.length, `console bersih${logs.length ? ': ' + logs.join(' | ') : ''}`);
lines.push(`${lines.length - fails}/${lines.length} lulus`);
await writeFile(`${OUT}/ukuran.json`, JSON.stringify(all, null, 1));
await writeFile(`${OUT}/cek-dok.txt`, lines.join('\n') + '\n');
console.log(lines.join('\n'));
await browser.close();
process.exit(fails ? 1 : 0);
