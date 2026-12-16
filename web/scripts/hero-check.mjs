// Cek Hero D-058/D-059: CTA kaca, mode gelap, tombol "+" dan detail. Butuh `npm run preview`.
// Pakai: BASE=http://localhost:4176/ node scripts/hero-check.mjs <out-dir> [--vp=1440x900,390x844] [--theme=light,dark] [--prefix=sesudah]
// Per viewport × tema × produk: screenshot Hero (tertutup) dan detail terbuka; tabrakan tombol "+", lensa, dan teks detail dengan
// judul, teks pengantar, CTA, dok, dan tepi layar; kontras label CTA dan teks detail (teks disembunyikan, piksel latar diukur,
// persentil ke-5 ≥ 4,5). Lalu: sakelar tema (aria-pressed, localStorage, tanpa kedip
// saat muat ulang), keyboard "+" (fokus membuka, Esc menutup, Enter menyematkan), hover cepat, ganti produk saat detail terbuka.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE || 'http://localhost:4173/';
const args = process.argv.slice(2);
const OUT = args.find(a => !a.startsWith('--')) || '../reports/d058-dev';
const arg = (k, d) => (args.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3) || d;
const VPS = arg('vp', '1440x900,390x844').split(',').map(s => { const [w, h] = s.split('x').map(Number); return { w, h, mobile: w < 900 }; });
const THEMES = arg('theme', 'light,dark').split(',');
const PREFIX = arg('prefix', '');
const IDS = ['cleanser', 'toner', 'serum', 'moisturizer'];
const wait = ms => new Promise(r => setTimeout(r, ms));
await mkdir(OUT, { recursive: true });

const lines = []; let fails = 0; const data = [];
const check = (ok, msg) => { lines.push(`${ok ? 'LULUS' : 'GAGAL'}  ${msg}`); if (!ok) fails++; };
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--hide-scrollbars'] });

const lum = ([r, g, bl]) => { const f = c => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(bl); };
const ratio = (a, c) => { const [x, y] = [lum(a), lum(c)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const parse = s => { const m = s.match(/[\d.]+/g).map(Number); return { rgb: m.slice(0, 3), a: m[3] ?? 1 }; };

// kontras: teks di dalam sel disembunyikan, latar di kotak teks diukur, warna teks (dengan alfa) dikomposisikan pada tiap piksel latar
async function contrast(p, sel, scale) {
  const info = await p.evaluate(s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map(e => {
    const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, c: getComputedStyle(e).color };
  }), sel);
  if (!info.length) return null;
  const tag = await p.addStyleTag({ content: `${sel}, ${sel} * { color: transparent !important; text-decoration-color: transparent !important; background-image: none !important; }` });
  await wait(80);
  const shot = await p.screenshot({ type: 'png' });
  await tag.evaluate(e => e.remove());
  const img = sharp(shot), meta = await img.metadata(), raw = await img.removeAlpha().raw().toBuffer();
  const rs = [];
  for (const t of info) {
    const col = parse(t.c);
    for (let y = Math.max(0, Math.floor(t.y * scale)); y < Math.min(meta.height, (t.y + t.h) * scale); y += 2)
      for (let x = Math.max(0, Math.floor(t.x * scale)); x < Math.min(meta.width, (t.x + t.w) * scale); x += 2) {
        const i = (y * meta.width + x) * 3, bg = [raw[i], raw[i + 1], raw[i + 2]];
        const fg = col.rgb.map((c, k) => c * col.a + bg[k] * (1 - col.a));
        rs.push(ratio(fg, bg));
      }
  }
  rs.sort((a, c) => a - c);
  return rs[Math.floor(rs.length * .05)];
}

const geom = p => p.evaluate(() => {
  const R = e => { if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  const words = [...document.querySelectorAll(matchMedia('(min-aspect-ratio: 6/5) and (min-width: 1000px)').matches ? '.h1 .rows.desk .w' : '.h1 .rows.mob .w')].map(R).filter(Boolean);
  const textRects = el => { if (!el) return []; const out = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const r of rg.getClientRects()) out.push({ l: r.left, t: r.top, r: r.right, b: r.bottom }); } return out; };
  const d = document.getElementById('hero-detail'), open = !d.hidden;
  return { vw: innerWidth, vh: innerHeight, words, lead: textRects(document.querySelector('.lead-t')), leadOp: +getComputedStyle(document.querySelector('.lead-t')).opacity,
    cta: R(document.querySelector(innerWidth < 900 ? '.cta-hp' : '.cta')), dock: R(document.querySelector('.dock')), hot: R(document.querySelector('.hot-lens')), nav: R(document.querySelector('.nav')),
    logo: R(document.querySelector('.nav .logo-svg')), theme: R(document.querySelector('.theme-btn')), menu: R(document.querySelector('.menu-btn')),
    prod: (() => { const im = document.querySelector('.prod:not(.leaving) img'); return R(im); })(),
    open, exp: document.querySelector('.hot-lens').getAttribute('aria-expanded'), label: document.querySelector('.hot-lens').getAttribute('aria-label'),
    lens: open ? R(d.querySelector('.lens')) : null, dtext: open ? textRects(d.querySelector('.detail-t')) : [] };
});
const hit = (a, c, m = 0) => a && c && a.l < c.r - m && a.r > c.l + m && a.t < c.b - m && a.b > c.t + m;
const inView = (a, g) => a && a.l >= 0 && a.t >= 0 && a.r <= g.vw && a.b <= g.vh;

for (const vp of VPS) for (const theme of THEMES) {
  const tag = `${vp.w}x${vp.h}`, scale = vp.mobile ? 2 : 1;
  const ctx = await b.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: scale, isMobile: vp.mobile, hasTouch: vp.mobile });
  await p.evaluateOnNewDocument(t => { try { localStorage.setItem('luma-theme', t); } catch { } }, theme);
  const logs = []; p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()); }); p.on('pageerror', e => logs.push(String(e)));
  await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(1300);
  for (const id of IDS) {
    if (await p.evaluate(() => document.querySelector('.hero').dataset.p) !== id) { await p.click(`#tab-${id}`); await wait(1900); }
    const pre = PREFIX ? PREFIX + '-' : '';
    await p.screenshot({ path: `${OUT}/${pre}hero-${tag}-${theme}-${id}.png` });
    const g0 = await geom(p);
    const ctaC = await contrast(p, vp.mobile ? '.cta-hp .cta-t' : '.cta .cta-t', scale);
    // tombol "+"
    const hotIssues = [];
    if (!inView(g0.hot, g0)) hotIssues.push('di luar layar');
    if (g0.words.some(w => hit(g0.hot, w))) hotIssues.push('menabrak judul');
    if (g0.lead.some(w => hit(g0.hot, w))) hotIssues.push('menabrak teks pengantar');
    if (hit(g0.hot, g0.dock, 2)) hotIssues.push('menabrak dok');
    if (hit(g0.hot, g0.cta, 2)) hotIssues.push('menabrak CTA');
    const onProd = g0.prod && g0.hot && (g0.hot.l + g0.hot.r) / 2 > g0.prod.l && (g0.hot.l + g0.hot.r) / 2 < g0.prod.r;
    // buka detail: desktop hover, HP ketuk
    if (vp.mobile) await p.tap('.hot-lens'); else await p.hover('.hot-lens');
    await wait(1200);
    const g1 = await geom(p);
    await p.screenshot({ path: `${OUT}/${pre}detail-${tag}-${theme}-${id}.png` });
    const dC = await contrast(p, '#hero-detail .detail-t li, #hero-detail .detail-t .micro', scale);
    const dIssues = [];
    if (!g1.open || g1.exp !== 'true') dIssues.push('tidak terbuka');
    for (const r of [g1.lens, ...g1.dtext]) {
      if (!inView(r, g1)) dIssues.push('keluar layar');
      if (g1.words.some(w => hit(r, w))) dIssues.push('menabrak judul');
      if (hit(r, g1.dock)) dIssues.push('menabrak dok');
      if (hit(r, g1.cta)) dIssues.push('menabrak CTA');
      if (g1.leadOp > .05 && g1.lead.some(w => hit(r, w))) dIssues.push('menabrak teks pengantar');
    }
    // tutup
    if (vp.mobile) await p.tap('.hot-lens'); else await p.mouse.move(5, vp.h / 2);
    await wait(700);
    const g2 = await geom(p);
    data.push({ vp: tag, theme, id, cta: ctaC, detail: dC, hot: g0.hot, lens: g1.lens, prod: g0.prod, dock: g0.dock, cta_r: g0.cta });
    check(!hotIssues.length && (vp.mobile || onProd), // D-063: di HP "+" mengapit produk (cek-d063)
      `${tag} ${theme} ${id}: tombol "+" di dalam layar, di atas produk, tanpa tabrakan${hotIssues.length ? ' (' + hotIssues.join(', ') + ')' : ''}`);
    check(!dIssues.length && !g2.open && g2.exp === 'false', `${tag} ${theme} ${id}: detail terbuka (${vp.mobile ? 'ketuk' : 'hover'}) tanpa tabrakan, tertutup lagi${dIssues.length ? ' (' + [...new Set(dIssues)].join(', ') + ')' : ''}`);
    check(ctaC == null || ctaC >= 4.5, `${tag} ${theme} ${id}: kontras label CTA ${ctaC == null ? '- (label tersembunyi)' : ctaC.toFixed(2) + ':1'}`);
    check(dC != null && dC >= 4.5, `${tag} ${theme} ${id}: kontras teks detail ${dC != null ? dC.toFixed(2) + ':1' : '-'}`);
  }
  check(!logs.length, `${tag} ${theme}: console ${logs.length ? logs.join(' | ') : 'bersih'}`);
  await ctx.close();
}

// sakelar tema dan interaksi detail (sekali per viewport)
for (const vp of VPS) {
  const tag = `${vp.w}x${vp.h}`;
  const ctx = await b.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: 1, isMobile: vp.mobile, hasTouch: vp.mobile });
  const logs = []; p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()); }); p.on('pageerror', e => logs.push(String(e)));
  await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(900);
  const st = () => p.evaluate(() => ({ th: document.documentElement.dataset.theme || 'light', pressed: document.querySelector(innerWidth < 900 ? '.theme-m' : '.theme-d').getAttribute('aria-pressed'), label: document.querySelector(innerWidth < 900 ? '.theme-m' : '.theme-d').getAttribute('aria-label'), ls: (() => { try { return localStorage.getItem('luma-theme'); } catch { return 'x'; } })(), bg: getComputedStyle(document.querySelector('.hero')).backgroundColor }));
  const s0 = await st();
  await p.click(vp.mobile ? '.theme-m' : '.theme-d'); await wait(250); const sMid = await st(); await wait(700); const s1 = await st();
  check(s0.th === 'light' && s0.pressed === 'false' && s1.th === 'dark' && s1.pressed === 'true' && s1.ls === 'dark' && s1.label === 'Dark mode' && sMid.bg !== s0.bg && sMid.bg !== s1.bg,
    `${tag} sakelar tema: default terang, klik → gelap (aria-pressed true, localStorage), transisi bertahap (latar di 250 ms ${sMid.bg})`);
  await p.goto(BASE + '?intro=0', { waitUntil: 'domcontentloaded' });
  const early = await p.evaluate(() => ({ th: document.documentElement.dataset.theme, bg: getComputedStyle(document.querySelector('.hero')).backgroundColor }));
  await p.waitForNetworkIdle().catch(() => {}); await wait(500); const s2 = await st();
  check(early.th === 'dark' && early.bg === 'rgb(19, 10, 13)' && s2.pressed === 'true', `${tag} muat ulang: gelap sudah terpasang saat DOMContentLoaded (latar ${early.bg}), tanpa kedip terang`);
  await p.click(vp.mobile ? '.theme-m' : '.theme-d'); await wait(700);
  // keyboard: Tab sampai tombol "+"
  let found = false;
  for (let i = 0; i < 30 && !found; i++) { await p.keyboard.press('Tab'); found = await p.evaluate(() => document.activeElement?.classList.contains('hot-lens')); }
  await wait(1000);
  const kOpen = await p.evaluate(() => ({ exp: document.querySelector('.hot-lens').getAttribute('aria-expanded'), hidden: document.getElementById('hero-detail').hidden, name: document.querySelector('.hot-lens').getAttribute('aria-label') }));
  await p.keyboard.press('Escape'); await wait(600);
  const kEsc = await p.evaluate(() => ({ exp: document.querySelector('.hot-lens').getAttribute('aria-expanded'), hidden: document.getElementById('hero-detail').hidden, focus: document.activeElement?.classList.contains('hot-lens') }));
  await p.keyboard.press('Enter'); await wait(1000);
  const kEnter = await p.evaluate(() => document.querySelector('.hot-lens').getAttribute('aria-expanded'));
  await p.keyboard.press('Enter'); await wait(600);
  const kEnter2 = await p.evaluate(() => ({ exp: document.querySelector('.hot-lens').getAttribute('aria-expanded'), hidden: document.getElementById('hero-detail').hidden }));
  check(found && kOpen.exp === 'true' && !kOpen.hidden && kEsc.exp === 'false' && kEsc.hidden && kEsc.focus && kEnter === 'true' && kEnter2.exp === 'false' && kEnter2.hidden,
    `${tag} keyboard "+": Tab mencapai tombol ("${kOpen.name}"), fokus membuka (aria-expanded), Esc menutup dan fokus tetap, Enter membuka, Enter lagi menutup`);
  await p.keyboard.press('Tab'); await wait(500);
  // hover/ketuk cepat berulang
  const hb = await p.evaluate(() => { const r = document.querySelector('.hot-lens').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  if (vp.mobile) { for (let i = 0; i < 7; i++) { await p.touchscreen.tap(hb.x, hb.y); await wait(90); } }
  else { for (let i = 0; i < 8; i++) { await p.mouse.move(hb.x, hb.y); await wait(70); await p.mouse.move(hb.x + 160, hb.y + 120); await wait(70); } }
  await wait(1300);
  const rap = await p.evaluate(() => { const d = document.getElementById('hero-detail'); const lens = d.querySelector('.lens'); return { exp: document.querySelector('.hot-lens').getAttribute('aria-expanded'), hidden: d.hidden, lensOp: lens ? +getComputedStyle(lens).opacity : null }; });
  const consistent = rap.exp === 'true' ? (!rap.hidden && rap.lensOp === 1) : rap.hidden;
  check(consistent, `${tag} ${vp.mobile ? '7 ketuk' : '8 hover keluar-masuk'} cepat: keadaan akhir konsisten (aria-expanded ${rap.exp}, detail ${rap.hidden ? 'tersembunyi' : 'terbuka penuh'})`);
  if (rap.exp === 'true') { await p.keyboard.press('Escape'); await wait(600); }
  // ganti produk saat detail terbuka (disematkan dengan klik)
  await p.click('.hot-lens'); await wait(900);
  const before = await p.evaluate(() => document.querySelector('.hot-lens').getAttribute('aria-label'));
  if (vp.mobile) await p.evaluate(() => { const t = [...document.querySelectorAll('.seg')], i = t.findIndex(e => e.getAttribute('aria-selected') === 'true'); t[(i + 1) % t.length].click(); }); // D-113
  else await p.click('.dock-arrow[data-step="1"]');
  await wait(150);
  const during = await p.evaluate(() => ({ exp: document.querySelector('.hot-lens').getAttribute('aria-expanded') }));
  await wait(2200);
  const after = await p.evaluate(() => ({ exp: document.querySelector('.hot-lens').getAttribute('aria-expanded'), hidden: document.getElementById('hero-detail').hidden, label: document.querySelector('.hot-lens').getAttribute('aria-label'), p: document.querySelector('.hero').dataset.p, lens: document.querySelector('#hero-detail .micro')?.textContent }));
  check(during.exp === 'false' && after.hidden && after.label !== before && after.lens.toLowerCase().includes(after.p === 'cleanser' ? 'gel' : after.p === 'toner' ? 'essence' : after.p === 'serum' ? 'serum' : 'cream'),
    `${tag} ganti produk saat detail terbuka: detail ditutup dulu, tombol dan isi mengikuti produk baru ("${after.label}")`);
  // prefers-reduced-motion: fade saja
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.reload({ waitUntil: 'networkidle0' }); await wait(600);
  await p.click('.hot-lens'); await wait(70);
  const rm = await p.evaluate(() => { const d = document.getElementById('hero-detail'); return { op: +getComputedStyle(d).opacity, lens: getComputedStyle(d.querySelector('.lens')).transform, dash: getComputedStyle(d.querySelector('path')).strokeDashoffset }; });
  await wait(400); await p.keyboard.press('Escape'); await wait(400);
  const rmc = await p.evaluate(() => document.getElementById('hero-detail').hidden);
  check(rm.op > 0 && rm.op < 1 && rm.lens === 'none' && (rm.dash === '0px' || rm.dash === '0') && rmc, `${tag} reduced motion: detail hanya fade (opacity ${rm.op.toFixed(2)} di 70 ms), Esc menutup`);
  check(!logs.length, `${tag} interaksi: console ${logs.length ? logs.join(' | ') : 'bersih'}`);
  await ctx.close();
}
lines.push(`${lines.length - fails}/${lines.length} lulus`);
console.log(lines.join('\n'));
await writeFile(`${OUT}/${PREFIX ? PREFIX + '-' : ''}cek-hero.txt`, lines.join('\n') + '\n');
await writeFile(`${OUT}/${PREFIX ? PREFIX + '-' : ''}ukuran.json`, JSON.stringify(data, null, 1));
await b.close();
