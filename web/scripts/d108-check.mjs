// D-108: cek Collection → penutup → footer. Butuh `npm run build` dan `node scripts/d105-serve.mjs`.
//   BASE=http://localhost:4185/ node scripts/d108-check.mjs [bagian,…]     bagian: layout kartu tautan diam perf aset
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import sharp from 'sharp';
import { at, go, launch, wait, VP } from './d108-lib.mjs';
import { BASE, wheel } from './d092-lib.mjs';
const want = process.argv[2]?.split(','), on = (n) => !want || want.includes(n);
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(ok ? 'OK  ' : 'GAGAL', n, ok && typeof info !== 'string' ? JSON.stringify(info) : info && JSON.stringify(info)); };
const b = await launch(), errors = [], WEB = path.resolve(import.meta.dirname, '..');

// ---------- teks: di dalam layar, tidak terpotong, tidak bertabrakan, kontras dari piksel ----------
const TEXT = '#col-title, .ot-cta, .cc-btn, .cc-kind, .cc-eye, .cc-head h4, .cc-vol, .cc-back li span, .cc-back li em, .cc-how p:last-child, .cc-add, .cc-end a, .ot-fin h2, .ot-fin p, .ft-hello, .ft-mail, .ft-links a, .ft-social a, .ft-note, .ft-copy, .ft-top, .nav a, .nav button';
const boxes = (p) => p.evaluate((q) => {
  const seen = (e) => { for (let n = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < .6) return false; } return true; };
  const turned = (e) => { const c = e.closest('.cc'); if (!c) return false; const open = c.classList.contains('open'); return e.closest('.cc-back') ? !open : e.closest('h3,.cc-kind') ? open : false; };
  return [...document.querySelectorAll(q)].filter(e => seen(e) && !turned(e)).map((e) => {
    const r = document.createRange(); r.selectNodeContents(e); const sr = e.querySelector('.sr'); if (sr) r.setEndBefore(sr); const a = [...r.getClientRects()].filter(x => x.width > 1 && x.height > 1), u = a.length && !e.matches('.ot-cta, .nav button') ? a : [e.getBoundingClientRect()];
    const l = Math.min(...u.map(x => x.left)), t = Math.min(...u.map(x => x.top)), R = Math.max(...u.map(x => x.right)), B = Math.max(...u.map(x => x.bottom));
    return { n: (e.className || e.id || e.tagName) + ':' + e.textContent.trim().slice(0, 18), l, t, r: R, b: B, fs: parseFloat(getComputedStyle(e).fontSize), color: getComputedStyle(e).color, clip: e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline', row: !!e.closest('.ot-row'), inside: !e.closest('.ot-cta, .nav button') };
  });
}, TEXT);
const lum = (c) => { const f = c.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
const ratio = (a, c) => { const [x, y] = [lum(a), lum(c)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
async function text(p, vp, name) {
  const list = await boxes(p), v = VP[vp], rowed = v.w < 1100, out = [];
  // kartu di samping memang terpotong tepi layar di baris geser: hanya yang di tengah yang dinilai
  const use = list.filter(x => !(x.row && rowed) || (x.l > v.w * .1 && x.r < v.w * .92 && Math.abs((x.l + x.r) / 2 - v.w / 2) < v.w * .42));
  for (const x of use) if (x.l < -1 || x.r > v.w + 1 || x.t < -1 || x.b > v.h + 1 || x.clip) out.push(['keluar/terpotong', x.n, Math.round(x.l), Math.round(x.t), Math.round(x.r), Math.round(x.b)]);
  for (let i = 0; i < use.length; i++) for (let j = i + 1; j < use.length; j++) { const A = use[i], B = use[j], w = Math.min(A.r, B.r) - Math.max(A.l, B.l), h = Math.min(A.b, B.b) - Math.max(A.t, B.t); if (w > 1 && h > 3) out.push(['bertabrakan', A.n, B.n, Math.round(w), Math.round(h)]); }
  await p.addStyleTag({ content: 'html.ukur .outro *, html.ukur .nav * { color: transparent !important; text-decoration-color: transparent !important; fill: transparent; transition: none !important; } html.ukur .ot-see { display: none !important; }' });
  await p.evaluate(() => document.documentElement.classList.add('ukur')); await wait(120);
  const { data, info } = await sharp(await p.screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true }), k = info.width / v.w;
  await p.evaluate(() => document.documentElement.classList.remove('ukur'));
  let low = [99, ''];
  for (const x of use.filter(x => x.inside)) {
    const c = x.color.match(/[\d.]+/g).map(Number).slice(0, 3); let m = 99;
    for (let Y = Math.max(0, Math.round(x.t * k)); Y < Math.min(info.height, x.b * k); Y += 2) for (let X = Math.max(0, Math.round(x.l * k)); X < Math.min(info.width, x.r * k); X += 3) { const o = (Y * info.width + X) * 3; m = Math.min(m, ratio(c, [data[o], data[o + 1], data[o + 2]])); }
    if (m < low[0]) low = [+m.toFixed(2), x.n];
  }
  check(`${vp} ${name}: ${use.length} teks utuh, tidak bertabrakan`, !out.length && use.length >= 4, out);
  check(`${vp} ${name}: kontras terendah ≥ 4,5`, low[0] >= 4.5, low);
  const tiny = use.filter(x => x.fs < 12); check(`${vp} ${name}: huruf ≥ 12 px`, !tiny.length, tiny.map(x => [x.n, x.fs]));
}
const turn = async (p, i) => { await p.evaluate((i) => { const r = document.querySelector('.ot-row'), c = document.querySelectorAll('.cc')[i]; r.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - r.clientWidth / 2, behavior: 'instant' }); }, i); await wait(250); await p.evaluate((i) => { __outro.flip(-1); __outro.flip(i); }, i); await wait(1500); };
if (on('layout')) for (const vp of ['d1920', 'd1440', 'd1280', 't768', 'p390', 'p375']) {
  const p = await at(b, vp, { errors });
  await text(p, vp, 'kartu');
  for (let i = 0; i < 4; i++) { await turn(p, i); await text(p, vp, `sisi belakang ${i + 1}`); }
  await go(p, .657); await text(p, vp, 'penutup');
  await go(p, 1); await text(p, vp, 'footer');
  const over = await p.evaluate(() => [document.documentElement.scrollWidth - document.documentElement.clientWidth, Math.round(document.documentElement.scrollHeight - scrollY - innerHeight)]);
  check(`${vp}: tanpa geser mendatar, p = 1 di ujung halaman`, over[0] <= 0 && Math.abs(over[1]) <= 1, over);
  await p.close();
}

// ---------- kartu: klik, klik lagi, Esc, klik luar, scroll, keyboard, fokus, toast, titik ----------
if (on('kartu')) {
  const p = await at(b, 'd1440', { errors }), st = () => p.evaluate(() => ({ open: __outro.open, exp: [...document.querySelectorAll('.cc-btn')].map(e => e.getAttribute('aria-expanded')).indexOf('true'), inert: [...document.querySelectorAll('.cc-back')].map(e => e.inert), f: document.activeElement.className, vis: [...document.querySelectorAll('.cc-back')].map(e => getComputedStyle(e).visibility) }));
  const mid = (i) => p.evaluate((i) => { const r = document.querySelectorAll('.cc-turn')[i].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .9]; }, i);
  const click = async (i) => { const [x, y] = await mid(i); await p.mouse.move(x, y, { steps: 4 }); await wait(80); await p.mouse.click(x, y); await wait(1300); };
  await p.mouse.move(...await mid(1), { steps: 3 }); await wait(900);
  const h = await p.evaluate(() => ({ see: document.querySelector('.ot-see').classList.contains('on'), tex: +getComputedStyle(document.querySelectorAll('.cc-tex')[1]).opacity, ok: document.querySelectorAll('.cc-tex')[1].naturalWidth }));
  check('hover: tekstur dan "See detail"', h.see && h.tex > .9 && h.ok > 0, h);
  await click(1); let s = await st(); check('klik membalik kartu 2; hanya sisi belakangnya yang aktif', s.open === 1 && s.exp === 1 && s.inert.join() === 'true,false,true,true' && s.vis.join() === 'hidden,visible,hidden,hidden', s);
  await click(1); s = await st(); check('klik lagi menutup', s.open === -1 && s.vis.every(v => v === 'hidden'), s);
  await click(2); await click(0); s = await st(); check('klik kartu lain berpindah', s.open === 0, s);
  await p.keyboard.press('Escape'); await wait(1100); s = await st(); check('Esc menutup', s.open === -1);
  await click(3); await p.mouse.click(700, 850); await wait(1100); s = await st(); check('klik luar menutup', s.open === -1);
  await click(2); await wheel(p, 160); await wait(1200); s = await st(); check('scroll menutup', s.open === -1); await go(p, 0);
  // keyboard
  await p.evaluate(() => document.querySelector('.ot-cta').focus()); const path = [];
  for (let i = 0; i < 4; i++) { await p.keyboard.press('Tab'); path.push((await st()).f); }
  check('Tab: empat kartu, sisi tersembunyi dilewati', path.every(f => f === 'cc-btn'), path);
  await p.evaluate(() => document.querySelectorAll('.cc-btn')[2].focus()); await p.keyboard.press('Enter'); await wait(1300); s = await st(); check('Enter membalik', s.open === 2);
  await p.keyboard.press('Tab'); const a = (await st()).f; await p.keyboard.press('Enter'); await wait(400);
  const t = await p.evaluate(() => [document.querySelector('.ot-toast').textContent, document.querySelector('.ot-toast').classList.contains('on'), __outro.open]);
  check('Tab ke "Add to ritual", Enter: toast, kartu tetap terbuka', a === 'cc-add' && t[0] === 'Brightening Serum added to your ritual · concept only' && t[1] && t[2] === 2, t);
  await p.keyboard.press('Escape'); await wait(1100); s = await st(); check('Esc dari sisi belakang: fokus kembali ke kartunya', s.open === -1 && s.f === 'cc-btn', s.f);
  // fokus ke bagian yang belum terlihat
  await p.evaluate(() => document.querySelectorAll('.cc-btn')[3].focus()); await p.keyboard.press('Tab'); await wait(900);
  const f = await p.evaluate(() => [+__outro.p.toFixed(2), document.activeElement.className, +getComputedStyle(document.activeElement).opacity]); check('Tab sesudah kartu terakhir membawa ke footer', f[0] > .95 && f[1] === 'ft-mail' && f[2] > .9, f);
  await p.keyboard.down('Shift'); await p.keyboard.press('Tab'); await p.keyboard.up('Shift'); await wait(900); await wait(600); check('Shift+Tab kembali ke kartu', await p.evaluate(() => __outro.p < .02 && document.activeElement.className === 'cc-btn'));
  await wait(1500); const idle = await p.evaluate(() => __outro.idle); check('diam: tidak ada yang digambar', idle);
  await p.close();
  const q = await at(b, 'p390', { errors });
  await q.evaluate(() => document.querySelectorAll('.ot-dots button')[2].click()); await wait(1200);
  const d = await q.evaluate(() => [[...document.querySelectorAll('.ot-dots button')].findIndex(x => x.hasAttribute('aria-current')), Math.round(document.querySelectorAll('.cc')[2].getBoundingClientRect().left + document.querySelectorAll('.cc')[2].offsetWidth / 2), document.querySelector('.ot-gl').parentElement.className]);
  check('HP: titik membawa ke kartu 3; kanvas ikut di dalam baris', d[0] === 2 && Math.abs(d[1] - 195) < 2 && d[2] === 'ot-row', d);
  await q.touchscreen.tap(195, 420); await wait(1300); check('HP: ketuk membalik', await q.evaluate(() => __outro.open === 2));
  await q.evaluate(() => document.querySelectorAll('.ot-dots button')[0].click()); await wait(1200); check('HP: geser ke kartu lain menutup', await q.evaluate(() => __outro.open === -1));
  await q.close();
}

// ---------- tautan ----------
if (on('tautan')) {
  const p = await at(b, 'd1440', { errors });
  const L = await p.evaluate(() => ({ ft: [...document.querySelectorAll('.ot-foot a')].map(a => [a.textContent.trim(), a.getAttribute('href'), a.target, a.rel]), cta: document.querySelector('.ot-cta').getAttribute('href'), back: [...document.querySelectorAll('.cc-end a')].map(a => a.getAttribute('href')), add: [...document.querySelectorAll('a[href="#collection"]')].length }));
  check('footer: tautan dalam dan luar', L.ft.length === 13 && L.ft.filter(x => /^https/.test(x[1])).every(x => x[2] === '_blank' && x[3] === 'noopener') && L.ft[0][1] === 'mailto:hello@sansbrothers.com', L.ft.map(x => x[1]));
  for (const [q, name] of [['.ot-cta', 'Explore the ritual'], ['.ft-links a:nth-child(3)', 'Treat'], ['.ft-links a:nth-child(5)', 'About'], ['.ft-top', 'Back to top']]) {
    await go(p, q === '.ot-cta' ? 0 : 1); await p.evaluate((q) => document.querySelector(q).click(), q); await wait(3200);
    const r = await p.evaluate(() => ({ y: Math.round(scrollY), s: +__story.s.toFixed(2), f: +(__story.pos - __story.f0).toFixed(2) }));
    check(`${name} mendarat`, name === 'Back to top' ? r.y < 3 : name === 'About' ? r.s > 1 && r.s < 3 : r.f > 0 && r.f < 1.2, r);
  }
  await go(p, 1); await p.evaluate(() => document.querySelector('.nl.add').click()); await wait(2500); check('navbar "Add to ritual" mendarat di kartu', await p.evaluate(() => Math.abs(document.getElementById('collection').getBoundingClientRect().top) < 3 && __outro.p < .01));
  await p.close();
}

// ---------- gambar diam: reduced motion, Save-Data, tanpa WebGL, model gagal, konteks hilang ----------
if (on('diam')) {
  const quiet = [], S = (p) => p.evaluate(() => ({ live: __outro.live, why: __outro.why, pinned: __outro.pinned, still: [...document.querySelectorAll('.cc-still')].every(i => i.complete && i.naturalWidth && +getComputedStyle(i).opacity === 1), gl: !!document.querySelector('.ot-gl') }));
  const cases = {
    'Save-Data': { setup: (p) => p.evaluateOnNewDocument(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } })) },
    'tanpa WebGL': { setup: (p) => p.evaluateOnNewDocument(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; }) },
    'model gagal dimuat': { setup: async (p) => { await p.setRequestInterception(true); p.on('request', (r) => /carton\/serum\.glb/.test(r.url()) ? r.abort() : r.continue()); } },
  };
  for (const [n, o] of Object.entries(cases)) {
    const req = []; const p = await at(b, 'd1440', { three: false, errors: quiet, setup: async (p) => { p.on('request', (r) => req.push(r.url())); await o.setup(p); } }); await wait(2500);
    const s = await S(p); check(`${n}: gambar diam di kartu`, !s.live && s.still && !s.gl && s.pinned, s);
    if (n === 'Save-Data') check('Save-Data: 3D tidak diunduh', !req.some(u => /set3d|\.glb/.test(u)));
    await go(p, .657); const f = await p.evaluate(() => [...document.querySelectorAll('.ot-box img')].map(i => { const r = i.getBoundingClientRect(); return i.complete && i.naturalWidth > 0 && +getComputedStyle(i).opacity === 1 && r.top > 0 && r.bottom < innerHeight + 40 && r.width > 60; })); check(`${n}: empat karton diam di penutup`, f.every(Boolean), f);
    await p.close();
  }
  const c = await at(b, 'd1440', { errors: quiet }); await go(c, .4); await c.evaluate(() => document.querySelector('.ot-gl').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()); await wait(700);
  const s = await S(c); check('konteks hilang di tengah jalan: gambar diam mengambil alih', !s.live && !s.gl, s.why); await c.close();
  for (const vp of ['d1440', 'p390']) {
    const p = await at(b, vp, { three: false, reduce: true, errors }); await wait(600); const r = await p.evaluate(async () => {
      const ok = []; for (const q of ['#col-title', '.cc-btn', '.ot-fin h2', '.ot-box img', '.ft-mail', '.ft-top']) { const e = document.querySelector(q); e.scrollIntoView({ block: 'center', behavior: 'instant' }); await new Promise(r => setTimeout(r, 250)); const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); ok.push([q, b.top >= 0 && b.bottom <= innerHeight, getComputedStyle(e).opacity === '1', q === '.ot-box img' || e.contains(t) || t?.contains(e)]); } return { ok, pinned: __outro.pinned, gl: !!document.querySelector('.ot-gl') }; });
    check(`reduced motion ${vp}: tanpa pin dan 3D, semua isi terlihat`, !r.pinned && !r.gl && r.ok.every(x => x[1] && x[2] && x[3]), r.ok);
    await p.evaluate(() => { document.querySelectorAll('.cc-btn')[0].scrollIntoView({ block: 'center' }); document.querySelectorAll('.cc-btn')[0].click(); }); await wait(250); check(`reduced motion ${vp}: kartu berbalik seketika`, await p.evaluate(() => __outro.open === 0 && getComputedStyle(document.querySelector('.cc-back')).visibility === 'visible' && getComputedStyle(document.querySelector('.cc-add').parentElement).opacity === '1'));
    await p.close();
  }
}

// ---------- frame: CPU 4× diperlambat, satu gulir menerus dari potret sampai footer, lalu hover dan footer diam ----------
if (on('perf')) for (const vp of ['d1440', 'p390']) {
  const p = await at(b, vp, { errors }), c = await p.createCDPSession(); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await wait(800);
  const run = (name, fn) => p.evaluate(fn).then((a) => { const s = a.slice(3).sort((x, y) => x - y), q = (k) => +s[Math.min(s.length - 1, Math.floor(s.length * k))].toFixed(1); check(`${vp} CPU 4×, ${name}: p95 ≤ 20 ms`, q(.95) <= 20, { p50: q(.5), p95: q(.95), maks: q(1), frame: s.length }); });
  await run('gulir kartu → footer (9 dtk)', () => new Promise((res) => { const d = [], a = __outro.posOf(-.35), z = __outro.posOf(1), t0 = performance.now(); let l = t0; const f = (t) => { d.push(t - l); l = t; const k = (t - t0) / 9000; scrollTo({ top: a + (z - a) * Math.min(1, k), behavior: 'instant' }); k < 1 ? requestAnimationFrame(f) : res(d); }; requestAnimationFrame(f); }));
  await run('footer melayang (3 dtk)', () => new Promise((res) => { const d = []; let l = performance.now(); const t0 = l, f = (t) => { d.push(t - l); l = t; t - t0 < 3000 ? requestAnimationFrame(f) : res(d); }; requestAnimationFrame(f); }));
  if (vp === 'd1440') { await go(p, 0); const [x, y] = [600, 480]; await p.mouse.move(370, y); const r = run('hover kartu (2 dtk)', () => new Promise((res) => { const d = []; let l = performance.now(); const t0 = l, f = (t) => { d.push(t - l); l = t; t - t0 < 2000 ? requestAnimationFrame(f) : res(d); }; requestAnimationFrame(f); })); await wait(100); for (let i = 0; i < 12; i++) { await p.mouse.move(x - 60 + i * 10, y + i * 4); await wait(60); } await r; }
  await p.close();
}

// ---------- bobot ----------
if (on('aset')) {
  const size = (f) => fs.statSync(path.join(WEB, 'public', f)).size, dir = (d) => fs.readdirSync(path.join(WEB, 'public', d)).reduce((s, f) => s + size(`${d}/${f}`), 0);
  const kb = { karton: dir('hero3d/carton') / 1024, set3d: size('hero3d/set3d.js') / 1024, diam: dir('img/outro') / 1024 }, total = kb.karton + kb.set3d + kb.diam;
  check('aset tambahan ≤ 1,2 MB', total <= 1200, { ...Object.fromEntries(Object.entries(kb).map(([k, v]) => [k, +v.toFixed(0)])), total: +total.toFixed(0) });
  const html = fs.readFileSync(path.join(WEB, 'dist/index.html'), 'utf8'), js = /assets\/index-[^"]+\.js/.exec(html)[0], gz = gzipSync(fs.readFileSync(path.join(WEB, 'dist', js))).length / 1000; // kB seperti laporan Vite
  check('JS awal: naik ≤ 3 KB dari 78,49', gz - 78.49 <= 3, +gz.toFixed(2));
  const { open } = await import('./d092-lib.mjs'), req = []; const p = await open(b, VP.d1440, { errors, setup: async (p) => { p.on('request', (r) => req.push(r.url().replace(BASE, ''))); } }); await wait(3500);
  const own = () => req.filter(u => /carton|set3d|img\/outro|assets\/outro/.test(u)); check('di Hero: belum ada yang dimuat', !own().length, own()); await p.close();
}
check('console tanpa galat atau peringatan', !errors.length, errors);
console.log(bad ? `${bad} GAGAL` : 'SEMUA LULUS'); await b.close(); process.exit(bad ? 1 : 0);
