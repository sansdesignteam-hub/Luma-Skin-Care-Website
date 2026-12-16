// Cek ringan D-063 (Hero HP alternatif A Poros). Butuh `npm run preview`. Pakai: BASE=http://localhost:4181/ node scripts/d063-check.mjs [out-dir]
// 390×844, 375×667 (juga safe area 47/34 dan 768×1024) × terang/gelap × empat produk: urutan navbar, judul dalam margin, produk utuh
// di antara judul dan CTA, "+" mengapit produk, CTA di atas dok, panah mengapit kapsul, kontras CTA, panel "+", keyboard, console.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { mkdir, writeFile, readFile } from 'node:fs/promises';

const BASE = process.env.BASE || 'http://localhost:4173/';
const OUT = process.argv[2] || '../reports/d063-dev';
const MANI = JSON.parse(await readFile(new URL('../src/generated/hero-manifest.json', import.meta.url)));
const BOX = Object.fromEntries(Object.entries(MANI.products).map(([id, v]) => { const f = v.files['desktop-webp']; return [id, f.product_box_px.map((n, i) => n / f.px[i % 2])]; }));
const IDS = ['cleanser', 'toner', 'serum', 'moisturizer'];
const wait = ms => new Promise(r => setTimeout(r, ms));
await mkdir(OUT + '/shots', { recursive: true });
const lines = []; let fails = 0;
const check = (ok, msg) => { lines.push(`${ok ? 'LULUS' : 'GAGAL'}  ${msg}`); if (!ok) fails++; };
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--hide-scrollbars'] });
const lum = c => { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };

async function open(w, h, theme, sa) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  if (sa) { const c = await p.createCDPSession(); await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: sa[0], bottom: sa[1] } }); }
  await p.evaluateOnNewDocument(t => { try { localStorage.setItem('luma-theme', t); } catch { } }, theme);
  const logs = []; p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()); }); p.on('pageerror', e => logs.push(String(e)));
  await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(1300);
  return { ctx, p, logs };
}
const geom = (p, BOX) => p.evaluate(BOX => {
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height }; };
  const q = s => document.querySelector(s), pic = q('.prod:not(.leaving)'), img = R(pic.querySelector('img')), bx = BOX[pic.dataset.p];
  return { vw: innerWidth, vh: innerHeight, theme: R(q('.theme-m')), logo: R(q('.logo-svg')), menu: R(q('.menu-btn')),
    words: [...document.querySelectorAll('.h1 .rows.mob .w')].map(R),
    prod: { l: img.l + bx[0] * img.w, r: img.l + bx[2] * img.w, t: img.t + bx[1] * img.h, b: img.t + bx[3] * img.h },
    L: R(q('.hot-lead')), Rr: R(q('.hot-lens')), cta: R(q('.cta-hp')), tabs: R(q('.dock-tabs')), arrows: [...document.querySelectorAll('.dock-arrow')].filter(e => e.getClientRects().length).length, dock: R(q('.dock')) };
}, BOX);
async function ctaContrast(p) {
  const t = await p.evaluate(() => { const e = document.querySelector('.cta-hp .cta-t'), r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, c: getComputedStyle(e).color }; });
  const tag = await p.addStyleTag({ content: '.cta-hp .cta-t { color: transparent !important; background-image: none !important; }' }); await wait(80);
  const { data, info } = await sharp(await p.screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  await tag.evaluate(e => e.remove());
  const [r, g, bl] = t.c.match(/[\d.]+/g).map(Number), out = [];
  for (let y = t.y * 2 | 0; y < (t.y + t.h) * 2; y += 2) for (let x = t.x * 2 | 0; x < (t.x + t.w) * 2; x += 2) {
    const i = (y * info.width + x) * 3, [hi, lo] = [lum([r, g, bl]), lum([data[i], data[i + 1], data[i + 2]])].sort((a, c) => c - a); out.push((hi + .05) / (lo + .05));
  }
  out.sort((a, c) => a - c); return out[Math.floor(out.length * .05)];
}

for (const [w, h, sa] of [[390, 844], [375, 667], [390, 844, [47, 34]], [768, 1024]]) for (const theme of ['light', 'dark']) {
  const tag = `${w}x${h}${sa ? ` safe-area ${sa.join('/')}` : ''} ${theme}`, sab = sa ? sa[1] : 0;
  const { ctx, p, logs } = await open(w, h, theme, sa);
  const issues = [], cons = [], info = [];
  for (const id of IDS) {
    await p.click(`#tab-${id}`); await wait(2200); await p.evaluate(() => document.activeElement?.blur());
    const g = await geom(p, BOX), titleB = Math.max(...g.words.map(x => x.b));
    const bad = m => issues.push(`${id}: ${m}`);
    if (!(g.theme.cx < g.logo.l && g.menu.cx > g.logo.r && Math.abs(g.logo.cx - w / 2) <= 1)) bad('navbar bukan mode | logo tengah | menu');
    if (sa && g.theme.t < sa[0]) bad('navbar masuk safe area atas');
    if (g.words.some(x => x.l < 8 || x.r > w - 8)) bad('judul keluar margin');
    if (Math.min(...g.words.map(x => x.t)) < g.logo.b + 6) bad('judul menabrak logo');
    if (g.prod.t < titleB - 4) bad(`produk menimpa judul (${g.prod.t.toFixed(0)} < ${titleB.toFixed(0)})`);
    if (g.prod.b > g.cta.t + 2) bad(`produk menimpa CTA (${g.prod.b.toFixed(0)} > ${g.cta.t.toFixed(0)})`);
    if (g.prod.l < 0 || g.prod.r > w || Math.abs((g.prod.l + g.prod.r) / 2 - w / 2) > 2) bad('produk tidak utuh di tengah');
    if (!(g.L.cx < g.prod.l + (g.prod.r - g.prod.l) * .2 && g.Rr.cx > g.prod.r - (g.prod.r - g.prod.l) * .2 && g.L.l >= 0 && g.Rr.r <= w && g.L.b < g.cta.t && g.L.w >= 44)) bad('"+" tidak mengapit produk');
    if (Math.abs(g.cta.cx - w / 2) > 1 || g.cta.b > g.dock.t - 6) bad('CTA tidak di tengah atas dok');
    if (g.arrows || Math.abs(g.tabs.cx - w / 2) > 1) bad('panah masih tampil atau kapsul tidak di tengah'); // D-113
    if (Math.abs(h - g.dock.b - 8 - sab) > 1) bad(`dok tidak menempel bawah (${(h - g.dock.b).toFixed(0)} px)`);
    info.push(`${id} ${(g.prod.b - g.prod.t).toFixed(0)}`);
    cons.push(await ctaContrast(p));
    if (w < 600) await p.screenshot({ path: `${OUT}/shots/hero-${w}x${h}${sa ? '-sa' : ''}-${theme}-${id}.jpg`, quality: 84 });
    for (const [sel, box, other] of [['.hot-lead', '.lead-box', '#hero-detail'], ['.hot-lens', '.detail-card', '#hero-lead']]) {
      await p.tap(sel); await wait(1100);
      const o = await p.evaluate((sel, box, other) => { const r = document.querySelector(box).getBoundingClientRect(), btn = document.querySelector(sel).getBoundingClientRect(), cta = document.querySelector('#hero-lead .cta');
        return { l: r.left, t: r.top, r: r.right, b: r.bottom, vis: r.width > 0, bt: btn.top, other: document.querySelector(other).hidden, panelCta: getComputedStyle(cta).display }; }, sel, box, other);
      if (!o.vis || !o.other || o.l < 0 || o.r > w || o.t < 0 || o.b > o.bt || o.panelCta !== 'none') bad(`panel ${sel} ${JSON.stringify(o)}`);
      if (w === 390 && !sa && id === 'serum') await p.screenshot({ path: `${OUT}/shots/panel${sel.slice(4)}-${w}x${h}-${theme}.jpg`, quality: 84 });
    }
    await p.touchscreen.tap(8, titleB); await wait(900);
    if (await p.evaluate(() => !document.getElementById('hero-lead').hidden || !document.getElementById('hero-detail').hidden)) bad('ketuk di luar tidak menutup');
  }
  check(!issues.length, `${tag}: tata letak A pada empat produk (tinggi produk ${info.join(', ')})${issues.length ? ' · ' + issues.join('; ') : ''}`);
  const worst = Math.min(...cons);
  check(worst >= 4.5, `${tag}: kontras label CTA terendah ${worst.toFixed(2)}:1`);
  check(!logs.length, `${tag}: console ${logs.length ? logs.join(' | ') : 'bersih'}`);
  await ctx.close();
}
for (const [w, h] of [[390, 844], [375, 667]]) {
  const { ctx, p, logs } = await open(w, h, 'light');
  const order = [];
  for (let i = 0; i < 7; i++) { await p.keyboard.press('Tab'); await wait(250); order.push(await p.evaluate(() => { const a = document.activeElement; return ['theme-m', 'logo', 'menu-btn', 'hot-lead', 'hot-lens', 'cta-hp', 'seg', 'dock-arrow'].find(c => a.classList.contains(c)) || a.className; })); }
  check(order.join() === 'theme-m,logo,menu-btn,hot-lead,hot-lens,cta-hp,seg', `${w}x${h} keyboard: urutan Tab ${order.join(' → ')}`);
  await p.focus('.theme-m'); await p.keyboard.press('Enter'); await wait(700);
  check(await p.evaluate(() => document.documentElement.dataset.theme === 'dark' && document.querySelector('.theme-m').getAttribute('aria-pressed') === 'true'), `${w}x${h} keyboard: Enter di sakelar kiri menyalakan mode gelap`);
  await p.focus('.cta-hp'); await p.keyboard.press('Enter'); await wait(1200);
  check(await p.evaluate(() => location.hash === '#treat'), `${w}x${h} keyboard: Enter di CTA membuka #treat`);
  check(!logs.length, `${w}x${h} keyboard: console ${logs.length ? logs.join(' | ') : 'bersih'}`);
  await ctx.close();
}
{ // dengan Intro: semua elemen Hero HP tampil setelahnya
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  await p.goto(BASE + '?intro=1', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => !document.getElementById('intro'), { timeout: 15000 }).catch(() => {}); await wait(800);
  const o = await p.evaluate(() => ['.cta-hp', '.hot-lead', '.hot-lens', '.dock'].map(s => { const c = getComputedStyle(document.querySelector(s)); return c.opacity + c.visibility; }));
  check(o.every(x => x === '1visible'), `Intro → Hero HP: CTA, kedua "+", dan dok tampil (${o.join(', ')})`);
  await ctx.close();
}
await b.close();
lines.push(`${lines.length - fails}/${lines.length} lulus`);
await writeFile(`${OUT}/cek-d063.txt`, lines.join('\n') + '\n');
console.log(lines.join('\n'));
process.exit(fails ? 1 : 0);
