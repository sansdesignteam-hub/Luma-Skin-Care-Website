// Cek keyboard, gerak dikurangi, muat ulang, dan menu mobile. Butuh `npm run preview`.
// Pakai: node scripts/keys.mjs [out-dir]   → mencetak hasil per cek, menyimpan screenshot fokus.
import puppeteer from 'puppeteer-core';
import { mkdir } from 'node:fs/promises';
const BASE = process.env.BASE || 'http://localhost:4173/';
const OUT = process.argv[2] || '../reports/d045-dev/shots'; await mkdir(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const wait = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const check = (name, ok, info = '') => { results.push({ name, ok }); console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${name}${info ? '  · ' + info : ''}`); };
const desc = p => p.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()}${a.className ? '.' + String(a.className).split(' ')[0] : ''}${a.getAttribute('aria-label') ? `[${a.getAttribute('aria-label')}]` : ''} "${(a.textContent || '').trim().slice(0, 24)}"` : 'none'; });
async function page(w = 1440, h = 900, opts = {}) {
  const ctx = await b.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width: w, height: h, isMobile: w < 900, hasTouch: w < 900, deviceScaleFactor: w < 900 ? 2 : 1 });
  if (opts.reduced) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  return p;
}

{ // 1. Intro tanpa tombol (D-049): tidak ada elemen yang bisa difokus selama Intro; Tab tidak masuk ke halaman di bawahnya
  const p = await page(); await p.goto(BASE + '?intro=1', { waitUntil: 'domcontentloaded' }); await wait(400);
  const foc = await p.evaluate(() => document.querySelectorAll('#intro :is(a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), video[controls])').length);
  check('Intro: tidak ada elemen yang bisa difokus di dalam Intro', foc === 0, `${foc} elemen`);
  const seen = [];
  for (let i = 0; i < 3; i++) { await p.keyboard.press('Tab'); seen.push(await p.evaluate(() => { const a = document.activeElement; return !a || a === document.body ? 'body' : (document.getElementById('intro')?.contains(a) ? 'intro' : a.tagName.toLowerCase() + '.' + a.className); })); }
  check('Intro: Tab tidak memfokus elemen apa pun (halaman di bawah inert)', seen.every(x => x === 'body'), seen.join(' → '));
  await p.screenshot({ path: `${OUT}/intro-tab-1440x900.png` });
  const t0 = Date.now(); await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.documentElement.classList.contains('intro-on'), { timeout: 3000 }).catch(() => {});
  const gone = await p.evaluate(() => !document.documentElement.classList.contains('intro-on'));
  check('Intro: Esc menutup Intro', gone, `${Date.now() - t0} ms`);
  await wait(400); await p.keyboard.press('Tab'); const f = await desc(p);
  // D-052: urutan DOM navbar = urutan baca kiri ke kanan; di desktop tautan pertama adalah "The ritual"
  check('Intro: setelah Esc, Tab pertama ke tautan pertama navbar (desktop)', /a\.nl.*The ritual/.test(f), f);
}
{ // 2. Intro selesai sendiri tanpa interaksi: halaman bisa dipakai dengan keyboard
  const p = await page(390, 844); await p.goto(BASE + '?intro=1', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => !document.getElementById('intro'), { timeout: 15000 }).catch(() => {});
  const st = await p.evaluate(() => ({ gone: !document.getElementById('intro'), inert: [...document.querySelectorAll('#app > *, #main > *')].some(e => e.inert) }));
  check('Intro: selesai sendiri, tidak ada sisa inert', st.gone && !st.inert, JSON.stringify(st));
  await p.keyboard.press('Tab'); const f = await desc(p);
  check('Intro: setelah selesai, Tab pertama ke sakelar tema di kiri navbar (390x844, D-063)', /theme-btn/.test(f), f);
}
{ // 3. Urutan Tab dan dok produk
  const p = await page(); await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(500);
  const order = [];
  for (let i = 0; i < 14; i++) { await p.keyboard.press('Tab'); order.push(await desc(p)); if (/seg/.test(order.at(-1))) break; }
  console.log('      urutan Tab:', order.join(' → '));
  const onTab = /seg/.test(order.at(-1));
  check('Dok: tab produk aktif terjangkau dengan Tab', onTab, order.at(-1));
  await p.screenshot({ path: `${OUT}/fokus-dok-1440x900.png` });
  await p.keyboard.press('ArrowRight'); await wait(1800);
  const st = await p.evaluate(() => ({ sel: document.querySelector('[role=tab][aria-selected=true]').dataset.p, focus: document.activeElement.dataset.p, h1: document.querySelector('.h1 .sr').textContent }));
  check('Dok: ArrowRight memilih produk berikutnya dan memindah fokus', st.sel === 'moisturizer' && st.focus === 'moisturizer', JSON.stringify(st));
  await p.keyboard.press('Home'); await wait(1800);
  check('Dok: Home ke produk pertama', await p.evaluate(() => document.querySelector('[role=tab][aria-selected=true]').dataset.p === 'cleanser'));
  await p.screenshot({ path: `${OUT}/fokus-dok-cleanser-1440x900.png` });
  await p.keyboard.press('Tab'); const nx = await desc(p);
  check('Dok: Tab berikutnya ke tombol panah', /Previous product/.test(nx), nx);
  await p.keyboard.press('Enter'); await wait(1800);
  check('Dok: tombol Previous berputar ke produk terakhir', await p.evaluate(() => document.querySelector('[role=tab][aria-selected=true]').dataset.p === 'moisturizer'));
  const vis = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
  check('Fokus terlihat (outline)', vis !== 'none', vis);
}
{ // 4. Panah keyboard tanpa fokus
  const p = await page(); await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(500);
  await p.keyboard.press('ArrowRight'); await wait(1800);
  check('Hero: ArrowRight tanpa fokus berganti produk', await p.evaluate(() => document.querySelector('[role=tab][aria-selected=true]').dataset.p === 'moisturizer'));
  await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); await wait(3200);
  const s = await p.evaluate(() => ({ sel: document.querySelector('[role=tab][aria-selected=true]').dataset.p, shown: document.querySelector('.hero').dataset.p, pics: document.querySelectorAll('.prod').length }));
  check('Hero: dua tekanan cepat berakhir di produk yang benar tanpa botol tertinggal', s.sel === 'toner' && s.shown === 'toner' && s.pics === 1, JSON.stringify(s));
}
{ // 5. Geser di HP
  const p = await page(390, 844); await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(500);
  const cdp = await p.createCDPSession();
  const touch = async (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await touch('touchStart', 300, 500); for (let x = 280; x >= 120; x -= 40) { await touch('touchMove', x, 505); await wait(16); } await touch('touchEnd');
  await wait(1800);
  check('HP: geser ke kiri berganti ke produk berikutnya', await p.evaluate(() => document.querySelector('[role=tab][aria-selected=true]').dataset.p === 'moisturizer'));
}
{ // 3b. Navbar desktop (D-052): urutan Tab kiri ke kanan, menu desktop membuka panel yang sama
  const p = await page(); await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(300);
  const ord = []; for (let i = 0; i < 8; i++) { await p.keyboard.press('Tab'); ord.push(await desc(p)); }
  check('Navbar desktop: urutan Tab The ritual → Collection → About → logo → Add to ritual → Studio → mode gelap → menu', /The ritual/.test(ord[0]) && /Collection/.test(ord[1]) && /About/.test(ord[2]) && /a\.logo/.test(ord[3]) && /Add to ritual/.test(ord[4]) && /Studio/.test(ord[5]) && /theme-btn/.test(ord[6]) && /Open menu/.test(ord[7]), ord.join(' → '));
  await p.keyboard.press('Enter'); await wait(200);
  const inside = []; for (let i = 0; i < 7; i++) { await p.keyboard.press('Tab'); inside.push(await p.evaluate(() => document.getElementById('menu').contains(document.activeElement))); }
  await p.keyboard.press('Escape'); await wait(600);
  check('Navbar desktop: menu terbuka dengan Enter, fokus terjebak (Tab 7×), Esc menutup ke tombol menu', inside.every(Boolean) && /Open menu/.test(await desc(p)) && await p.evaluate(() => document.getElementById('menu').hidden), inside.join(','));
}
{ // 6. Menu mobile
  const p = await page(390, 844); await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(300);
  await p.focus('.menu-btn'); await p.keyboard.press('Enter'); await wait(800);
  const open = await p.evaluate(() => !document.getElementById('menu').hidden && document.querySelector('.menu-btn').getAttribute('aria-expanded'));
  check('Menu: terbuka dan aria-expanded=true', open === 'true', await desc(p));
  await p.screenshot({ path: `${OUT}/menu-390x844.png` });
  await p.keyboard.press('Escape'); await wait(600);
  check('Menu: Esc menutup dan fokus kembali ke tombol menu', /Open menu/.test(await desc(p)) && await p.evaluate(() => document.getElementById('menu').hidden));
}
{ // 7. Gerak dikurangi: tanpa Intro
  const p = await page(1440, 900, { reduced: true }); await p.goto(BASE, { waitUntil: 'domcontentloaded' });
  check('prefers-reduced-motion: Intro tidak tampil', await p.evaluate(() => !document.documentElement.classList.contains('intro-on')));
}
{ // 8. D-066: Intro tampil setiap kali halaman dimuat, tanpa menyimpan penanda
  const p = await page(); await p.goto(BASE, { waitUntil: 'domcontentloaded' });
  const on = () => p.evaluate(() => document.documentElement.classList.contains('intro-on'));
  const first = await on();
  await p.waitForFunction(() => !document.getElementById('intro'), { timeout: 15000 }).catch(() => {});
  await p.reload({ waitUntil: 'domcontentloaded' });
  const second = await on(), cookie = await p.evaluate(() => document.cookie);
  check('Intro tampil pada muat pertama dan muat kedua berturut-turut, tanpa cookie', first && second && !cookie, `pertama ${first}, kedua ${second}, cookie "${cookie}"`);
}
await b.close();
console.log(`${results.filter(r => r.ok).length}/${results.length} lulus`);
