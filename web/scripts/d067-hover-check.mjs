// D-067: buka-tutup tombol "+" harus stabil. Penunjuk digerakkan pelan dari "+" ke panel (jalur serong yang melewati ruang kosong),
// sambil mencatat setiap perubahan aria-expanded. Berkedip = lebih dari satu kali buka. Juga: tutup setelah pergi, klik, keyboard, ketuk.
// Butuh `npm run preview`. Pakai: BASE=… node scripts/d067-hover-check.mjs
import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://localhost:4173/';
const wait = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--hide-scrollbars'] });
let fails = 0, total = 0;
const check = (ok, msg) => { total++; if (!ok) fails++; console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${msg}`); };
const logs = [];

const p = await b.newPage(); await p.setViewport({ width: 1440, height: 778 });
p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()); }); p.on('pageerror', e => logs.push(String(e)));
await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(1200);
await p.evaluate(() => {
  window.__log = [];
  document.querySelectorAll('.hot').forEach(h => new MutationObserver(() => window.__log.push(`${h.classList[1]}:${h.getAttribute('aria-expanded')}`)).observe(h, { attributes: true, attributeFilter: ['aria-expanded'] }));
});
const mid = (sel, fx = .5, fy = .5) => p.evaluate((sel, fx, fy) => { const r = document.querySelector(sel).getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy]; }, sel, fx, fy);
let at = [700, 300];
const move = async ([x, y], ms = 500) => { const n = Math.ceil(ms / 25); for (let i = 1; i <= n; i++) { await p.mouse.move(at[0] + (x - at[0]) * i / n, at[1] + (y - at[1]) * i / n); await wait(25); } at = [x, y]; };
const take = () => p.evaluate(() => window.__log.splice(0));
const expanded = sel => p.$eval(sel, e => e.getAttribute('aria-expanded') === 'true');
const away = async () => { await move([1000, 140], 300); await wait(1200); await take(); };

await p.mouse.move(...at);
for (const [name, sel, targets] of [
  ['kiri', '.hot-lead', [['teks deskripsi', '.sub', .3, .5], ['label langkah', '.lead .micro', .2, .5], ['CTA', '.lead .cta', .3, .5]]],
  ['kanan', '.hot-lens', [['lensa', '.lens', .5, .5], ['daftar bahan', '.detail-t', .5, .8]]],
]) {
  for (const [label, target, fx, fy] of targets) {
    await away();
    await move(await mid(sel)); await wait(900);
    const to = await mid(target, fx, fy), from = at;
    await move(to, 900); await wait(600); await move(from, 900); await wait(300); await move(to, 400); await wait(600);
    const log = await take();
    check(await expanded(sel) && log.length === 1, `${name}: "+" → ${label} → "+" → ${label} tetap terbuka (perubahan: ${log.join(', ')})`);
  }
  await move([1000, 140], 200); await wait(1500);
  const hidden = await p.evaluate(s => document.getElementById(document.querySelector(s).getAttribute('aria-controls')).hidden, sel);
  check(!await expanded(sel) && hidden, `${name}: penunjuk pergi → tertutup`);
  await move(await mid(sel)); await wait(700); await take();
  await p.mouse.down(); await p.mouse.up(); await wait(100); await p.mouse.down(); await p.mouse.up(); await wait(100);
  await move([at[0] + 6, at[1] + 4], 200); await wait(900);
  check(!await expanded(sel), `${name}: klik menyematkan, klik lagi menutup dan tetap tertutup selama penunjuk di tombol`);
}
// keyboard
await away();
await p.focus('.dock [role=tab][aria-selected=true]'); await p.mouse.move(1400, 140);
await p.evaluate(() => document.querySelector('.menu-btn').focus()); await p.keyboard.press('Tab'); await wait(900);
check(await expanded('.hot-lead'), 'keyboard: Tab ke "+" kiri membuka');
await p.keyboard.press('Tab'); await wait(500);
check(await p.evaluate(() => document.activeElement.matches('#hero-lead .cta')) && await expanded('.hot-lead'), 'keyboard: Tab ke CTA, panel tetap terbuka');
await p.keyboard.press('Escape'); await wait(1000);
check(!await expanded('.hot-lead') && await p.evaluate(() => document.activeElement.matches('.hot-lead')), 'keyboard: Esc menutup dan fokus kembali ke tombol');
await p.keyboard.press('Tab'); await wait(900);
check(await expanded('.hot-lens'), 'keyboard: Tab ke "+" kanan membuka');
// ketuk di HP
const m = await b.newPage(); await m.setViewport({ width: 393, height: 852, isMobile: true, hasTouch: true });
m.on('console', x => { if (['error', 'warning'].includes(x.type())) logs.push(x.text()); }); m.on('pageerror', e => logs.push(String(e)));
await m.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(1200);
const mexp = () => m.$eval('.hot-lead', e => e.getAttribute('aria-expanded') === 'true');
await m.tap('.hot-lead'); await wait(900); const o1 = await mexp();
await m.tap('.hot-lead'); await wait(900); const o2 = await mexp();
await m.tap('.hot-lead'); await wait(900); await m.touchscreen.tap(10, 300); await wait(900);
check(o1 && !o2 && !await mexp(), 'HP: ketuk membuka, ketuk lagi menutup, ketuk di luar menutup');
check(!logs.length, `console ${logs.length ? logs.join(' | ') : 'bersih'}`);
console.log(`${total - fails}/${total} lulus`);
await b.close();
process.exit(fails ? 1 : 0);
