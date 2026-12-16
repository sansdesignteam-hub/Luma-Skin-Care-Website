// Cek ringan D-061 (tanpa Lighthouse). Butuh `npm run preview`.
// Pakai: BASE=http://localhost:4181/ node scripts/d061-check.mjs [out-dir]
// Per viewport × tema: screenshot Hero tertutup, panel kiri, panel kanan, menu; tabrakan dan kontras panel kiri di keempat produk;
// keyboard, ketuk/hover, cincin selang-seling, reduced motion, console.
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE || 'http://localhost:4173/';
const OUT = process.argv[2] || '../reports/d061-dev';
const IDS = ['cleanser', 'toner', 'serum', 'moisturizer'];
const VPS = [[1440, 900], [390, 844], [375, 667], [1280, 800]];
const SHOTS = ['1440x900', '390x844'];
const wait = ms => new Promise(r => setTimeout(r, ms));
await mkdir(OUT + '/shots', { recursive: true });
const lines = []; let fails = 0;
const check = (ok, msg) => { lines.push(`${ok ? 'LULUS' : 'GAGAL'}  ${msg}`); if (!ok) fails++; };
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--hide-scrollbars'] });

async function open(w, h, theme, reduced = false) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage(), mob = w < 900;
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: mob, hasTouch: mob });
  if (reduced) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.evaluateOnNewDocument(t => { try { localStorage.setItem('luma-theme', t); } catch { } }, theme);
  const logs = []; p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()); }); p.on('pageerror', e => logs.push(String(e)));
  await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(1400);
  return { ctx, p, logs, mob };
}
const lum = c => { const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
async function contrast(p, sel) {
  const info = await p.evaluate(s => [...document.querySelectorAll(s)].map(e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, c: getComputedStyle(e).color }; }), sel);
  const tag = await p.addStyleTag({ content: `${sel} { color: transparent !important; background-image: none !important; } ${sel} * { color: transparent !important; }` });
  await wait(100);
  const { data, info: m } = await sharp(await p.screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  await tag.evaluate(e => e.remove());
  const out = [];
  for (const t of info) {
    const [r, g, bl, a = 1] = t.c.match(/[\d.]+/g).map(Number);
    for (let y = Math.max(0, t.y | 0); y < Math.min(m.height, t.y + t.h); y += 2) for (let x = Math.max(0, t.x | 0); x < Math.min(m.width, t.x + t.w); x += 2) {
      const i = (y * m.width + x) * 3, bg = [data[i], data[i + 1], data[i + 2]], fg = [r, g, bl].map((c, k) => c * a + bg[k] * (1 - a));
      const [hi, lo] = [lum(fg), lum(bg)].sort((p, q) => q - p); out.push((hi + .05) / (lo + .05));
    }
  }
  out.sort((x, y) => x - y); return out[Math.floor(out.length * .05)];
}
const st = p => p.evaluate(() => {
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  const q = s => document.querySelector(s);
  return { lead: !q('#hero-lead').hidden, lens: !q('#hero-detail').hidden, expL: q('.hot-lead').getAttribute('aria-expanded'), expR: q('.hot-lens').getAttribute('aria-expanded'),
    panel: R(q('.lead-box')), cta: R(q('#hero-lead .cta')), L: R(q('.hot-lead')), Rr: R(q('.hot-lens')), dock: R(q('.dock')), vw: innerWidth, vh: innerHeight,
    lensBox: q('#hero-detail').hidden ? null : R(q('.lens')), dtext: q('#hero-detail').hidden ? null : R(q('.detail-t')),
    focus: document.activeElement?.className?.baseVal ?? document.activeElement?.className ?? '', p: q('.hero').dataset.p };
});
const hit = (a, c) => a && c && a.l < c.r && a.r > c.l && a.t < c.b && a.b > c.t;
const inView = (a, s) => a.l >= 0 && a.t >= 0 && a.r <= s.vw && a.b <= s.vh;
const openSide = async (p, mob, sel) => { if (mob) await p.tap(sel); else await p.hover(sel); await wait(1200); };
const closeAll = async (p, mob) => { if (mob) await p.touchscreen.tap(8, 70); else await p.mouse.move(700, 100); await wait(900); };

for (const [w, h] of VPS) for (const theme of ['light', 'dark']) {
  const tag = `${w}x${h} ${theme}`, name = `${w}x${h}-${theme}`;
  const { ctx, p, logs, mob } = await open(w, h, theme);
  const shot = SHOTS.includes(`${w}x${h}`);
  const issues = []; const cons = [];
  for (const id of IDS) {
    if ((await st(p)).p !== id) { await p.click(`#tab-${id}`); await wait(2200); }
    if (mob) await p.evaluate(() => document.activeElement?.blur());
    else await p.mouse.move(700, 100);
    await wait(300);
    const s0 = await st(p);
    if (s0.lead || s0.lens) issues.push(`${id}: panel terbuka tanpa dipicu`);
    if (!inView(s0.L, s0) || !inView(s0.Rr, s0) || hit(s0.L, s0.dock) || hit(s0.Rr, s0.dock)) issues.push(`${id}: tombol "+" keluar layar/menabrak dok`);
    if (shot && (id === 'serum' || id === 'toner')) await p.screenshot({ path: `${OUT}/shots/hero-${name}-${id}.png` });
    await openSide(p, mob, '.hot-lead');
    const s1 = await st(p);
    if (!s1.lead || s1.expL !== 'true') issues.push(`${id}: panel kiri tidak terbuka`);
    if (!inView(s1.panel, s1) || hit(s1.panel, s1.dock) || hit(s1.panel, s1.L) || hit(s1.panel, s1.Rr)) issues.push(`${id}: panel kiri keluar layar/menabrak ${JSON.stringify(s1.panel)}`);
    cons.push(await contrast(p, '#hero-lead .sub, #hero-lead .micro, #hero-lead .cta-t'));
    if (shot) await p.screenshot({ path: `${OUT}/shots/kiri-${name}-${id}.png` });
    await openSide(p, mob, '.hot-lens');
    const s2 = await st(p);
    if (!s2.lens || s2.lead || s2.expL !== 'false') issues.push(`${id}: panel kanan tidak menggantikan panel kiri`);
    else if (!inView(s2.lensBox, s2) || !inView(s2.dtext, s2) || hit(s2.lensBox, s2.dock) || hit(s2.dtext, s2.L) || hit(s2.lensBox, s2.L)) issues.push(`${id}: detail lensa keluar layar/menabrak`);
    if (shot) await p.screenshot({ path: `${OUT}/shots/kanan-${name}-${id}.png` });
    await closeAll(p, mob);
    const s3 = await st(p);
    if (s3.lead || s3.lens) issues.push(`${id}: ${mob ? 'ketuk di luar' : 'penunjuk keluar'} tidak menutup`);
  }
  check(!issues.length, `${tag}: dua "+" (${mob ? 'ketuk' : 'hover'}), satu panel sekaligus, tanpa tabrakan, tertutup lagi${issues.length ? ' · ' + issues.join('; ') : ''}`);
  const worst = Math.min(...cons);
  check(worst >= 4.5, `${tag}: kontras teks panel kiri (persentil 5, empat produk) terendah ${worst.toFixed(2)}:1`);
  await p.click('.menu-btn'); await wait(900);
  const menuC = await contrast(p, '.menu-card nav a, .menu-cta .cta-t');
  const ico = await p.evaluate(() => [getComputedStyle(document.querySelector('.menu-close')).color, getComputedStyle(document.querySelector('.menu-card nav a')).color]);
  check(menuC >= 4.5, `${tag}: menu, kontras tautan dan Add to ritual ${menuC.toFixed(2)}:1 (ikon tutup ${ico[0]}, tautan ${ico[1]})`);
  if (shot) await p.screenshot({ path: `${OUT}/shots/menu-${name}.png` });
  check(!logs.length, `${tag}: console ${logs.length ? logs.join(' | ') : 'bersih'}`);
  await ctx.close();
}

for (const [w, h] of [[1440, 900], [390, 844]]) {
  const tag = `${w}x${h}`;
  const { ctx, p, logs, mob } = await open(w, h, 'light');
  // keyboard
  let found = false;
  for (let i = 0; i < 20 && !found; i++) { await p.keyboard.press('Tab'); found = await p.evaluate(() => document.activeElement?.classList.contains('hot-lead')); }
  await wait(900); const k0 = await st(p);
  await p.keyboard.press('Tab'); await wait(300); const k1 = await st(p);
  check(found && k0.lead && (mob ? /hot-lens/.test(k1.focus) && k1.lens : /\bcta\b/.test(k1.focus) && k1.lead), `${tag} keyboard: fokus "+" kiri membuka panel, Tab berikutnya ke ${mob ? '"+" kanan (CTA HP di luar panel)' : 'CTA dan panel tetap terbuka'}`);
  if (mob) { await p.keyboard.down('Shift'); await p.keyboard.press('Tab'); await p.keyboard.up('Shift'); await wait(900); }
  await p.keyboard.press('Escape'); await wait(700); const k2 = await st(p);
  check(!k2.lead && /hot-lead/.test(k2.focus), `${tag} keyboard: Esc dari CTA menutup, fokus kembali ke "+" kiri`);
  await p.keyboard.press('Enter'); await wait(900); const k3 = await st(p);
  await p.keyboard.press('Tab'); await wait(200); if (!mob) await p.keyboard.press('Tab'); await wait(900); const k4 = await st(p);
  check(k3.lead && /hot-lens/.test(k4.focus) && k4.lens && !k4.lead, `${tag} keyboard: Enter membuka lagi; Tab keluar CTA ke "+" kanan menutup kiri dan membuka detail`);
  await p.keyboard.down('Shift'); await p.keyboard.press('Tab'); await p.keyboard.up('Shift'); await wait(900); const k5 = await st(p);
  check(/hot-lead/.test(k5.focus) && k5.lead && !k5.lens, `${tag} keyboard: Shift+Tab kembali ke "+" kiri`);
  await p.keyboard.press('Escape'); await wait(500);
  // CTA: klik membawa ke section produk
  await p.evaluate(() => document.activeElement?.blur());
  await openSide(p, mob, '.hot-lead');
  if (mob) await p.tap('.cta-hp'); else { await p.mouse.move(...await p.evaluate(() => { const r = document.querySelector('#hero-lead .cta .gdot').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }), { steps: 25 }); await wait(300); await p.mouse.down(); await p.mouse.up(); }
  await wait(1300);
  const c = await p.evaluate(() => ({ hash: location.hash, y: scrollY }));
  check(c.hash === '#treat' && c.y > 200, `${tag} CTA: ${mob ? 'ketuk' : 'penunjuk menyeberang dari "+" ke CTA lalu klik'} → ${c.hash}`);
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.mouse.move(700, 100); await wait(900);
  // D-113: panah hanya desktop; di HP produk berikutnya lewat thumbnail
  const next = () => mob ? p.evaluate(() => { const t = [...document.querySelectorAll('.seg')], i = t.findIndex(e => e.getAttribute('aria-selected') === 'true'); t[(i + 1) % t.length].click(); }) : p.click('[data-step="1"]');
  // cincin: diam saat gulir, berputar selang-seling saat ganti produk
  const deg = () => p.evaluate(() => { const t = getComputedStyle(document.querySelector('.ring')).transform, m = new DOMMatrix(t === 'none' ? undefined : t); return +(Math.atan2(m.b, m.a) * 180 / Math.PI).toFixed(1); });
  await p.evaluate(() => scrollTo({ top: 300, behavior: 'instant' })); await wait(900); const dScroll = await deg();
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await wait(300);
  const seq = [await deg()];
  for (const go of [next, next, () => p.click('#tab-serum')]) { await go(); await wait(700); seq.push(await deg()); await wait(1600); seq.push(await deg()); }
  check(dScroll === 0 && seq[1] > 0 && seq[2] === 36 && seq[3] < 36 && seq[4] === 0 && seq[5] > 0 && seq[6] === 36,
    `${tag} cincin: diam saat digulir (${dScroll}°); ganti produk 1 searah jarum jam, 2 berlawanan, 3 searah (${seq.join(' → ')})`);
  // ganti produk saat panel terbuka
  await p.click('.hot-lead'); await wait(900); await next(); await wait(2400);
  const s = await p.evaluate(() => ({ hidden: document.getElementById('hero-lead').hidden, cta: document.querySelector('#hero-lead .cta-t').textContent, href: document.querySelector('#hero-lead .cta').getAttribute('href'), p: document.querySelector('.hero').dataset.p, label: document.querySelector('.hot-lead').getAttribute('aria-label') }));
  check(s.hidden && s.p === 'moisturizer' && s.href === '#moisturize' && /cream/.test(s.cta), `${tag} ganti produk saat panel kiri terbuka: ditutup, isi mengikuti produk baru ("${s.label}")`);
  check(!logs.length, `${tag} interaksi: console ${logs.length ? logs.join(' | ') : 'bersih'}`);
  await ctx.close();
}
{ // reduced motion
  const { ctx, p } = await open(1440, 900, 'light', true);
  const anim = await p.evaluate(() => [...document.querySelectorAll('.halo')].map(e => getComputedStyle(e).animationName));
  await p.click('[data-step="1"]'); await wait(900);
  const t = await p.evaluate(() => getComputedStyle(document.querySelector('.ring')).transform);
  await p.click('.hot-lead'); await wait(60);
  const r = await p.evaluate(() => ({ op: +getComputedStyle(document.getElementById('hero-lead')).opacity, tr: getComputedStyle(document.querySelector('.lead-box')).transform }));
  check(anim.every(a => a === 'none') && t === 'none' && r.op < 1 && r.tr === 'none', `reduced motion: halo diam (${anim.join(', ')}), cincin diam, panel kiri hanya fade (opacity ${r.op.toFixed(2)})`);
  await ctx.close();
}
await b.close();
lines.push(`${lines.length - fails}/${lines.length} lulus`);
await writeFile(`${OUT}/cek-d061.txt`, lines.join('\n') + '\n');
console.log(lines.join('\n'));
process.exit(fails ? 1 : 0);
