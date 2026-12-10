// Menu buka/tutup (D-057): urutan frame dan ketahanan klik berulang. Butuh `npm run preview`.
// Pakai: BASE=http://localhost:4176/ node scripts/menu-frames.mjs <out-dir> [--vp=1440x900,390x844]
// 1. Frame screencast CDP selama buka lalu tutup (Esc); disimpan per ± 60 ms dengan waktu sejak klik/Esc.
// 2. Klik berulang di tengah gerak: buka, tutup di tengah (Esc), buka lagi lewat tombol menu, lalu 7 klik cepat
//    bergantian; setelah tenang keadaan harus konsisten (aria-expanded = panel terlihat penuh / tersembunyi).
// 3. prefers-reduced-motion: hanya fade (tanpa clip-path dan geser).
import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
const BASE = process.env.BASE || 'http://localhost:4173/';
const args = process.argv.slice(2);
const OUT = args.find(a => !a.startsWith('--')) || '../reports/d057-dev';
const VPS = ((args.find(a => a.startsWith('--vp=')) || '').slice(5) || '1440x900,390x844').split(',').map(s => { const [w, h] = s.split('x').map(Number); return { w, h, mobile: w < 900 }; });
const wait = ms => new Promise(r => setTimeout(r, ms));
await mkdir(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--hide-scrollbars'] });
const lines = []; let fails = 0;
const check = (ok, msg) => { lines.push(`${ok ? 'LULUS' : 'GAGAL'}  ${msg}`); if (!ok) fails++; };
const state = p => p.evaluate(() => {
  const m = document.getElementById('menu'), s = m.querySelector('.menu-sheet'), cs = getComputedStyle(s);
  const items = [...m.querySelectorAll('.menu-sheet nav a, .menu-sheet .pill, .menu-close')].map(e => +getComputedStyle(e).opacity);
  return { hidden: m.hidden, exp: document.querySelector('.menu-btn').getAttribute('aria-expanded'), clip: cs.clipPath, dim: +getComputedStyle(m.querySelector('.menu-dim')).opacity, items, inMenu: m.contains(document.activeElement), onBtn: document.activeElement === document.querySelector('.menu-btn') };
});
const settledOk = s => s.exp === 'true' ? (!s.hidden && (s.clip === 'none' || /^inset\(([\d.]+px ?){1,4}( round [\d.]+px)?\)$/.test(s.clip) && s.clip.match(/[\d.]+(?=px)/g).slice(0, 4).every(v => +v < .05)) && s.items.every(o => o === 1) && s.dim === 1)
  : s.hidden;
for (const vp of VPS) {
  const tag = `${vp.w}x${vp.h}`;
  const ctx = await b.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: 1, isMobile: vp.mobile, hasTouch: vp.mobile });
  const logs = []; p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()); }); p.on('pageerror', e => logs.push(String(e)));
  await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' }); await wait(300);
  // 1. frame buka dan tutup
  const cdp = await p.createCDPSession(); const shots = [];
  cdp.on('Page.screencastFrame', async f => { shots.push({ t: f.metadata.timestamp * 1000, data: f.data }); await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, everyNthFrame: 1 });
  await wait(300);
  const tOpen = Date.now(); await p.click('.menu-btn'); await wait(1000);
  const sOpen = await state(p);
  const tClose = Date.now(); await p.keyboard.press('Escape'); await wait(800);
  const sClose = await state(p);
  await cdp.send('Page.stopScreencast');
  const pick = async (t0, name, span) => {
    let last = -1e9, n = 0;
    for (const s of shots) {
      const dt = s.t - t0; if (dt < -20 || dt > span) continue;
      if (dt - last < 55) continue; last = dt;
      await sharp(Buffer.from(s.data, 'base64')).png().toFile(`${OUT}/${tag}-${name}-${String(n++).padStart(2, '0')}-${Math.max(0, Math.round(dt))}ms.png`);
    }
    return n;
  };
  const nO = await pick(tOpen, 'buka', 900), nC = await pick(tClose, 'tutup', 650);
  check(settledOk(sOpen) && sOpen.inMenu, `${tag} buka: panel penuh, isi opacity 1, latar redup, fokus di dalam menu (${nO} frame)`);
  check(settledOk(sClose) && sClose.onBtn, `${tag} tutup (Esc): panel tersembunyi, fokus kembali ke tombol menu (${nC} frame)`);
  // 2. klik berulang di tengah gerak
  await p.click('.menu-btn'); await wait(300); await p.keyboard.press('Escape'); await wait(60);
  const mid = await state(p);
  await p.click('.menu-btn'); await wait(900);
  const re = await state(p);
  if (mid.hidden || re.exp !== 'true') lines.push(`  (rincian: tengah ${JSON.stringify(mid)}, akhir ${JSON.stringify(re)})`);
  check(mid.exp === 'false' && !mid.hidden && re.exp === 'true' && settledOk(re) && re.inMenu, `${tag} tutup di tengah buka lalu buka lagi dari tengah tutup: lanjut dari posisi saat itu, berakhir terbuka penuh`);
  const bx = await p.evaluate(() => { const r = document.querySelector('.menu-btn').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  for (let i = 0; i < 7; i++) { await p.mouse.click(bx.x, bx.y); await wait(70); }
  await wait(1000);
  const ham = await state(p);
  check(settledOk(ham), `${tag} 7 klik cepat di posisi ikon (tombol menu / tutup): keadaan akhir konsisten (aria-expanded ${ham.exp}, ${ham.hidden ? 'tersembunyi' : 'terbuka penuh'})`);
  if (ham.exp === 'true') { await p.keyboard.press('Escape'); await wait(700); }
  // 3. prefers-reduced-motion
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.reload({ waitUntil: 'networkidle0' }); await wait(300);
  await p.click('.menu-btn'); await wait(60);
  const rm = await p.evaluate(() => { const m = document.getElementById('menu'); return { op: +getComputedStyle(m).opacity, clip: getComputedStyle(m.querySelector('.menu-sheet')).clipPath, y: getComputedStyle(m.querySelector('nav a')).transform }; });
  await wait(400); const rmEnd = await state(p);
  await p.keyboard.press('Escape'); await wait(400); const rmClose = await state(p);
  check(rm.clip === 'none' && rm.y === 'none' && rm.op > 0 && rm.op < 1 && settledOk(rmEnd) && rmClose.hidden && rmClose.onBtn, `${tag} reduced motion: fade saja (opacity ${rm.op.toFixed(2)} di 60 ms, tanpa clip-path dan geser), Esc menutup`);
  check(!logs.length, `${tag} console ${logs.length ? logs.join(' | ') : 'bersih'}`);
  await ctx.close();
}
lines.push(`${lines.length - fails}/${lines.length} lulus`);
console.log(lines.join('\n'));
await writeFile(`${OUT}/cek-menu.txt`, lines.join('\n') + '\n');
await b.close();
