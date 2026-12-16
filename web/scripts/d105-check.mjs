// D-105: cek skenario Ritual Studio (tanpa Lighthouse, D-055). Butuh `node scripts/d105-serve.mjs` (meniru rewrites Vercel).
// Pakai: node scripts/d105-check.mjs <out-dir> [bagian,…]   bagian: buka, riwayat, langsung, cepat, putar, papan, kurang, berat, nav (D-107)
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { launch, wait } from './d092-lib.mjs';
const BASE = process.env.BASE || 'http://localhost:4185', OUT = process.argv[2] || '../reports/d105-dev', only = process.argv[3]?.split(','), on = (k) => !only || only.includes(k);
await mkdir(OUT, { recursive: true });
const V = { d1440: { width: 1440, height: 900 }, p390: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
const b = await launch(), checks = [], errors = [], info = {};
const check = (name, ok, d) => { checks.push({ name, ok: !!ok, d }); console.log(ok ? 'LULUS' : 'GAGAL', name, d === undefined ? '' : JSON.stringify(d)); };
const newPage = async (v, { reduce } = {}) => { const ctx = await b.createBrowserContext(), p = await ctx.newPage(); await p.setViewport(V[v] ?? v); if (reduce) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(m.text())); p.on('pageerror', (e) => errors.push(String(e))); return p; };
const look = (p) => p.evaluate(() => ({ y: Math.round(scrollY * 10) / 10, path: location.pathname + location.hash, judul: document.title, studio: !!document.querySelector('.studio.show'), n: history.length, inert: document.getElementById('app').inert, kelas: document.documentElement.className, fokus: (document.activeElement.getAttribute('href') || document.activeElement.id || document.activeElement.className || document.activeElement.tagName), app: getComputedStyle(document.getElementById('app')).visibility, video: [...document.querySelectorAll('#app video')].filter((v) => !v.paused).length, t: window.__human?.t }));
/** halaman utama di potret selayar penuh; tombol dari D-104, atau tombol uji bila belum ada */
const home = async (v, o) => { const p = await newPage(v, o); await p.goto(`${BASE}/?intro=0`, { waitUntil: 'load' }); await p.waitForFunction(() => window.__human); await wait(700); await toPortrait(p); return p; };
const toPortrait = async (p) => { await p.evaluate(() => { const h = window.__human, k = h.plan; if (!document.querySelector('.hm-ask a[href="/studio"]')) { const a = document.createElement('a'); a.href = '/studio'; a.textContent = 'Open the studio'; a.style.cssText = 'position:absolute;z-index:9;right:10%;bottom:20%'; document.querySelector('.hm-portrait').append(a); }
  if (h.posOf) scrollTo({ top: h.posOf(h.full + .3), behavior: 'instant' }); else document.querySelector('.hm-portrait').scrollIntoView({ behavior: 'instant' }); }); await wait(1600); };
const click = (p) => p.evaluate(() => { const a = document.querySelector('.hm-ask a[href="/studio"]'); a.focus({ preventScroll: true }); a.click(); });
const opened = (p) => p.waitForFunction(() => document.documentElement.classList.contains('studio-full') && document.querySelector('.studio.show') && !document.querySelector('.curtain'), { timeout: 8000 });
const closed = (p) => p.waitForFunction(() => !document.documentElement.classList.contains('studio-on') && !document.querySelector('.studio.show'), { timeout: 8000 });
const diff = async (a, c) => { const [x, y] = await Promise.all([a, c].map((s) => sharp(s).removeAlpha().raw().toBuffer())); let m = 0, s = 0; for (let i = 0; i < x.length; i++) { const d = Math.abs(x[i] - y[i]); s += d; if (d > m) m = d; } return { rata: +(s / x.length).toFixed(3), maks: m }; };

if (on('buka')) for (const v of ['d1440', 'p390']) {
  const p = await home(v), a = await look(p), before = await p.screenshot(), out = {};
  for (const how of ['tombol', 'Esc', 'Back']) {
    await click(p); await opened(p); const o = await look(p);
    check(`${v}: terbuka di /studio, judul, halaman inert dan tidak dilukis, fokus di Studio`, o.path === '/studio' && o.judul === 'Ritual Studio · Luma Beauté' && o.inert && o.app === 'hidden' && o.fokus === 'studio' && o.y === a.y && !o.video, o);
    if (how === 'tombol') { // menggulir selagi terbuka
      await p.mouse.move(200, 300); await p.mouse.wheel({ deltaY: 900 }); await p.keyboard.press('PageDown'); await p.keyboard.press('Space'); await wait(500);
      check(`${v}: halaman di belakang tidak bergulir`, (await look(p)).y === a.y);
    }
    if (how === 'tombol') await p.evaluate(() => document.querySelector('.st-close').click()); else if (how === 'Esc') await p.keyboard.press('Escape'); else await p.evaluate(() => history.back());
    await closed(p); await wait(500); const c = await look(p); out[how] = c.y - a.y;
    check(`${v}: tutup lewat ${how}: titik scroll sama, alamat dan fokus kembali`, c.y === a.y && c.path === '/' && c.judul === a.judul && c.fokus === '/studio' && !c.inert && c.app === 'visible', [a.y, c.y, c.fokus, c.n]);
  }
  await p.evaluate(() => document.activeElement.blur()); await wait(1300); // cincin fokus keyboard bukan bagian gambar
  const d = await diff(before, await p.screenshot()); check(`${v}: gambar sesudah ditutup sama dengan sebelum dibuka`, d.rata < .6, d); info[v] = out;
  await p.close();
}
if (on('riwayat')) {
  const p = await home('d1440'), a = await look(p), n = [];
  for (let i = 0; i < 4; i++) { await click(p); await opened(p); await p.keyboard.press('Escape'); await closed(p); n.push((await look(p)).n); }
  check('riwayat tidak menumpuk (4× buka-tutup)', n.every((x) => x === a.n + 1), [a.n, n]);
  await p.evaluate(() => history.forward()); await opened(p); const f = await look(p); check('Forward membuka lagi', f.path === '/studio' && f.y === a.y, f);
  await p.evaluate(() => history.back()); await closed(p); check('Back menutup lagi', (await look(p)).y === a.y);
  // Forward dari tempat lain: fade, halaman tidak berpindah
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await wait(900); await p.evaluate(() => history.forward()); await opened(p); const g = await look(p); await wait(400);
  await p.evaluate(() => history.back()); await closed(p); await wait(400); const h = await look(p); check('Forward dari Hero: halaman tetap di tempat', g.y === 0 && h.y === 0, [g.y, h.y]);
  // Forward dari formula: videonya berhenti selagi Studio terbuka, lalu jalan lagi
  await p.evaluate(() => scrollTo({ top: __story.posOf(__story.f0 + .3), behavior: 'instant' })); await wait(5000); const v0 = (await look(p)).video; await p.evaluate(() => history.forward()); await opened(p); await wait(400); const v1 = (await look(p)).video;
  await p.evaluate(() => history.back()); await closed(p); await wait(800); const v2 = (await look(p)).video; check('Forward dari formula: video berhenti, lalu lanjut sesudah ditutup', v0 === 1 && v1 === 0 && v2 === 1, [v0, v1, v2]);
  // D-112 L-41: tombol "Add this ritual" di Studio dihapus; skenario penutupnya (menuju #collection) ikut dihapus.
  await toPortrait(p); await click(p); await opened(p); check('Studio tidak lagi punya tombol Add this ritual', await p.evaluate(() => !document.querySelector('.st-add') && !/Add this ritual/.test(document.querySelector('.studio').innerHTML))); await p.evaluate(() => document.querySelector('.st-close').click()); await closed(p); await wait(800);

  await p.close();
}
if (on('langsung')) for (const v of ['d1440', 'p390']) {
  const p = await newPage(v), req = []; p.on('request', (r) => req.push(r.url().replace(BASE, '')));
  const t0 = Date.now(); await p.goto(`${BASE}/studio`, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('.studio.show'); const t = Date.now() - t0; await wait(3000);
  const a = await look(p), heavy = req.filter((u) => /hero3d|\.mp4|\.webm|intro\//.test(u));
  check(`${v}: buka langsung: Studio tampil tanpa Intro, 3D, atau video`, a.studio && a.path === '/studio' && !/intro-on/.test(a.kelas) && !heavy.length, { ms: t, heavy });
  await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.studio.show'); await wait(1500); check(`${v}: muat ulang tetap di Studio`, (await look(p)).studio);
  await p.evaluate(() => document.querySelector('.st-close').click()); await closed(p); await wait(900); const c = await look(p);
  const full = await p.evaluate(() => { const q = document.querySelector('.hm-portrait'), r = q.getBoundingClientRect(), i = q.querySelector('img'); return [getComputedStyle(q).clipPath, Math.round(r.top), i.complete && i.naturalWidth > 0]; });
  await sharp(await p.screenshot()).webp({ quality: 76 }).toFile(`${OUT}/langsung-tutup-${v}.webp`);
  check(`${v}: ditutup: halaman utama di potret Human moment`, c.path === '/' && c.app === 'visible' && full[0] === 'none' && full[1] === 0 && full[2] && c.fokus === '/studio', [c.path, c.y, full, c.fokus]);
  await toPortrait(p); await click(p); await opened(p); await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.studio.show'); await wait(1500);
  await p.keyboard.press('Escape'); await closed(p); await wait(900); const e = await look(p); check(`${v}: dibuka dari halaman, dimuat ulang, lalu ditutup`, e.path === '/' && e.app === 'visible', [e.path, e.y, e.n]);
  await p.goto(`${BASE}/studio/`, { waitUntil: 'load' }); await p.waitForSelector('.studio.show'); check(`${v}: /studio/ juga terbuka`, true); await p.close();
}
if (on('cepat')) for (const v of ['d1440', 'p390']) {
  const p = await home(v), a = await look(p);
  await click(p); await opened(p); await p.evaluate(() => history.back()); await closed(p);
  for (const ms of [20, 90, 200, 350, 500, 700, 900, 60, 420]) { await click(p); await wait(ms); await p.keyboard.press('Escape'); await wait(ms); await click(p); await wait(ms / 2); await p.evaluate(() => document.querySelector('.st-close')?.click()); await p.keyboard.press('Escape'); await wait(ms); }
  await wait(1800); const c = await look(p); check(`${v}: buka-tutup cepat 18×: kembali bersih`, !c.studio && c.path === '/' && c.y === a.y && !c.inert && !/studio/.test(c.kelas) && c.n <= a.n + 1, c);
  await click(p); await opened(p); check(`${v}: masih bisa dibuka`, (await look(p)).studio); await p.close();
}
if (on('putar')) {
  const p = await home('p390'), a = await look(p); await click(p); await opened(p);
  await p.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await wait(1500); await sharp(await p.screenshot()).webp({ quality: 76 }).toFile(`${OUT}/putar-844x390.webp`);
  const m = await p.evaluate(() => { const s = document.querySelector('.st-in'); s.scrollTo(0, 9999); const r = { bottom: Math.max(...[...document.querySelectorAll('.st-play, .st-steps, .st-note')].map((e) => e.getBoundingClientRect().bottom)) }; /* D-112: .st-add dihapus; tombol terakhir kini Play / daftar langkah */ const x = { gulir: s.scrollTop, add: Math.round(r.bottom) }; s.scrollTo(0, 0); return x; });
  check('layar diputar: isi bisa digulir sampai tombol terakhir', m.gulir > 0 && m.add <= 390, m);
  await p.keyboard.press('Escape'); await closed(p); await wait(700); const l = await p.evaluate(() => Math.round(document.querySelector('.hm-stage').getBoundingClientRect().top)); check('ditutup mendatar: masih di potret', l === 0, [l, (await look(p)).t]);
  await click(p); await opened(p); await p.setViewport(V.p390); await wait(1500); await p.keyboard.press('Escape'); await closed(p); await wait(900); const c = await look(p);
  check('diputar kembali lalu ditutup: titik cerita sama', Math.abs(c.t - a.t) < .03, [a.t, c.t, a.y, c.y]); await p.close();
}
if (on('papan')) {
  const p = await home('d1440'); await p.evaluate(() => document.querySelector('.hm-ask a[href="/studio"]').focus({ preventScroll: true })); await p.keyboard.press('Enter'); await opened(p);
  const seq = []; for (let i = 0; i < 14; i++) { await p.keyboard.press('Tab'); seq.push(await p.evaluate(() => { const e = document.activeElement; return document.querySelector('#studio').contains(e) ? (e.value || e.getAttribute('aria-label') || e.textContent.trim().slice(0, 14)) : 'LUAR'; })); }
  check('Tab berputar di dalam Studio', !seq.includes('LUAR') && seq.filter((x) => x === seq[0]).length >= 2, seq);
  await p.focus('.line b'); const v = [], now = () => p.evaluate(() => [document.querySelector('.line b').getAttribute('aria-valuenow'), document.querySelector('.line b').getAttribute('aria-valuetext')]);
  for (const k of ['ArrowRight', 'ArrowLeft', 'Home', 'End']) { await p.keyboard.press(k); v.push((await now())[0]); } check('garis: panah, Home, End', v.join() === '55,50,0,100', v);
  await p.evaluate(() => document.querySelector('[value=am]').focus()); await p.keyboard.press('ArrowRight'); await wait(3200); const n = await p.evaluate(() => [document.querySelector('[value=pm]').checked, document.querySelector('.studio').dataset.ink, document.querySelector('.st-count').textContent, document.querySelectorAll('.st-steps button:disabled').length]); check('panah di Time of day: malam, empat langkah', n.join() === 'true,night,Four steps,0', n);
  await p.evaluate(() => document.querySelectorAll('.st-steps button')[2].focus()); await p.keyboard.press('Enter'); await wait(300); const s = await p.evaluate(() => [document.querySelectorAll('.st-steps button')[2].getAttribute('aria-pressed'), document.querySelector('.st-tip .how').textContent.slice(0, 30), document.querySelector('.tag.r').textContent]); check('Enter di langkah: aktif dan petunjuk diumumkan', s[0] === 'true' && s[1].startsWith('Apply two to three') && s[2] === 'Treat', s);
  // Play: berurutan, bisa dihentikan, pilihan baru menghentikan
  await p.focus('.st-play'); await p.keyboard.press('Enter'); const names = []; for (let i = 0; i < 85; i++) { const t = await p.evaluate(() => document.querySelector('.tag.r').textContent); if (t && t !== names.at(-1)) names.push(t); await wait(100); } check('Play: empat langkah berurutan', names.join() === 'Cleanse,Prep,Treat,Moisturize', names);
  await wait(800); await p.evaluate(() => document.querySelector('.st-play').click()); await wait(700); await p.evaluate(() => document.querySelector('[value=dry]').click()); await wait(2600); const q = await p.evaluate(() => [document.querySelector('.st-play').textContent.trim(), document.querySelector('.tag.r').textContent, document.querySelector('.st-sum h3').textContent]); check('pilihan baru menghentikan Play', q[0] === 'Play the ritual' && q[1] === 'Cleanse' && q[2] === 'Night, dry skin', q);
  // geser
  const r = await p.evaluate(() => { const r = document.querySelector('.st-stage').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }); await p.mouse.move(r[0] + r[2] / 2, r[1] + r[3] * .58); await p.mouse.down(); await p.mouse.move(r[0] + r[2] * .3, r[1] + 300, { steps: 8 }); await p.mouse.up(); await wait(400); check('geser mouse ke 30 %', Math.abs((await now())[0] - 30) <= 1, await now());
  await p.keyboard.press('Escape'); await closed(p); await p.close();
  const m = await home('p390'); await click(m); await opened(m); const y = await look(m), c = await m.evaluate(() => { const r = document.querySelector('.st-stage').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
  await m.touchscreen.touchStart(c[0] + c[2] / 2, c[1] + 150); for (let i = 1; i < 9; i++) { await m.touchscreen.touchMove(c[0] + c[2] * (.5 + i * .035), c[1] + 150 + i * 2); await wait(16); } await m.touchscreen.touchEnd(); await wait(400);
  const z = await look(m), w = await m.evaluate(() => +document.querySelector('.line b').getAttribute('aria-valuenow')); check('geser sentuh ke 78 %, halaman diam', Math.abs(w - 78) <= 2 && z.y === y.y && z.path === '/studio', [w]); await m.close();
}
if (on('kurang')) {
  const p = await home('d1440', { reduce: true }), a = await look(p); await click(p); await wait(60); const cur = await p.evaluate(() => !!document.querySelector('.curtain')); await opened(p); await p.evaluate(() => document.querySelectorAll('.st-steps button')[0].click()); await wait(250);
  const f = await p.evaluate(() => [...document.querySelectorAll('.foam s')].some((e) => +getComputedStyle(e).opacity > 0)); await p.evaluate(() => document.querySelector('[value=pm]').click()); await wait(700); const ink = await p.evaluate(() => document.querySelector('.studio').dataset.ink);
  await p.keyboard.press('Escape'); await closed(p); const c = await look(p); check('reduced motion: fade, tanpa tirai dan busa, malam ≤ 0,7 dtk, scroll sama', !cur && !f && ink === 'night' && c.y === a.y, { cur, f, ink, y: [a.y, c.y] }); await p.close();
}
if (on('berat')) for (const v of ['d1440', 'p390']) {
  const p = await newPage(v), c = await p.createCDPSession(), got = new Map(); await c.send('Network.enable'); const url = {}; c.on('Network.responseReceived', (e) => { url[e.requestId] = e.response.url.replace(BASE, ''); }); c.on('Network.loadingFinished', (e) => got.set(url[e.requestId], e.encodedDataLength));
  let first = null; await p.goto(`${BASE}/studio`); await p.waitForSelector('.studio.show'); first = [...got]; await wait(4500); const sum = (l, r) => +(l.filter(([u]) => r.test(u)).reduce((s, [, n]) => s + n, 0) / 1024).toFixed(1);
  info[`berat-${v}`] = { tampilanPertama: { potret: sum(first, /img\/studio/), tekstur: sum(first, /img\/tex/), jsCssStudio: sum(first, /assets\/studio/), gambarHero: sum(first, /img\/hero/) }, sesudahnya: { potret: sum([...got], /img\/studio/) }, berkas: [...got.keys()].filter((u) => /img\/studio/.test(u)) };
  console.log(v, JSON.stringify(info[`berat-${v}`])); check(`${v}: gambar Studio tampilan pertama ≤ 350 KB`, sum(first, /img\/(studio|tex)/) <= 350); await p.close();
}
if (on('nav')) { // D-107: tautan Studio di navbar dan menu
  const at = { hero: () => 0, about: () => __story.posOf(1.3), formula: () => __story.posOf(__story.f0 + .3), potret: () => __human.posOf(__human.full + .3), collection: () => document.querySelector('#collection').getBoundingClientRect().top + scrollY };
  const lin = (c) => ((c /= 255) <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4), lum = ([r, g, b]) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
  /** kontras terburuk (persentil 1) teks di q terhadap latar yang difoto tanpa teks */
  const contrast = async (p, q) => { const m = await p.evaluate((q) => { const e = document.querySelector(q), r = e.getBoundingClientRect(), x = document.createElement('canvas').getContext('2d'); x.fillStyle = getComputedStyle(e).color; x.fillRect(0, 0, 1, 1); const c = [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); e.style.visibility = 'hidden'; return { c, clip: ((d) => ({ left: Math.floor(r.x * d), top: Math.floor(r.y * d), width: Math.ceil(r.width * d), height: Math.ceil(r.height * d) }))(devicePixelRatio) }; }, q);
    const { data } = await sharp(await p.screenshot()).extract(m.clip).removeAlpha().raw().toBuffer({ resolveWithObject: true }); await p.evaluate((q) => { document.querySelector(q).style.visibility = ''; }, q);
    const L = lum(m.c), k = []; for (let i = 0; i < data.length; i += 3) { const b = lum([data[i], data[i + 1], data[i + 2]]); k.push((Math.max(L, b) + .05) / (Math.min(L, b) + .05)); } k.sort((a, b) => a - b); return +k[Math.floor(k.length * .01)].toFixed(2); };
  const fresh = async (v, hash = '', o) => { const p = await newPage(v, o); await p.goto(`${BASE}/?intro=0${hash}`, { waitUntil: 'load' }); await p.waitForFunction(() => window.__human); await wait(1500); return p; };
  const go = async (p, k) => { await p.evaluate((f) => scrollTo({ top: eval(f)(), behavior: 'instant' }), String(at[k])); await wait(k === 'formula' ? 5000 : 2200); };
  const LINK = '.nav-start a[href="/studio"]'; // D-111: ikon cermin (.studio-btn) di kiri navbar
  const p = await fresh('d1440'), kontras = {};
  for (const [i, k] of Object.keys(at).entries()) {
    await go(p, k); kontras[k] = await contrast(p, LINK); await sharp(await p.screenshot()).extract({ left: 0, top: 0, width: 1440, height: 130 }).webp({ quality: 84 }).toFile(`${OUT}/navbar-1440-${k}.webp`);
    const a = await look(p), how = ['tombol', 'Esc', 'Back'][i % 3];
    const gerak = await p.evaluate((q) => new Promise((r) => { const o = []; document.querySelector(q).click(); const t0 = performance.now(), f = () => { o.push(!!document.querySelector('.curtain')); performance.now() - t0 < 1500 ? requestAnimationFrame(f) : r(o.includes(true)); }; f(); }), LINK);
    await opened(p); const o = await look(p);
    if (how === 'tombol') await p.evaluate(() => document.querySelector('.st-close').click()); else if (how === 'Esc') await p.keyboard.press('Escape'); else await p.evaluate(() => history.back());
    await closed(p); const c = await look(p); await wait(400); const d = await look(p);
    check(`navbar dari ${k}, tutup lewat ${how}: /studio, ${k === 'potret' ? 'tirai' : 'fade'}, scroll dan fokus kembali`, o.path === '/studio' && o.n <= a.n + 1 && gerak === (k === 'potret') && c.y === a.y && d.y === a.y && c.path === '/' && c.fokus === '/studio' && await p.evaluate((q) => document.activeElement === document.querySelector(q), LINK), { y: [a.y, o.y, d.y], tirai: gerak, n: [a.n, o.n] });
  }
  await p.close();
  const D = await newPage('d1440'); await D.evaluateOnNewDocument(() => localStorage.setItem('luma-theme', 'dark')); await D.goto(`${BASE}/?intro=0`, { waitUntil: 'load' }); await D.waitForFunction(() => window.__human); await wait(1500);
  kontras['hero gelap'] = await contrast(D, LINK); await sharp(await D.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/navbar-1440-gelap.webp`); await D.click('.menu-btn'); await wait(900); kontras['menu gelap'] = await contrast(D, '#menu a[href="/studio"]'); await sharp(await D.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/menu-1440-gelap.webp`); await D.close();
  // keyboard, tautan # di alamat, klik dengan Cmd, buka pertama dengan jaringan lambat
  const q = await fresh('d1440', '#about'), a = await look(q); await q.focus(LINK); await q.keyboard.press('Enter'); await opened(q); await q.keyboard.press('Escape'); await closed(q); await wait(900); const c = await look(q);
  check('navbar: Enter, dari alamat /#about: kembali ke titik dan alamat semula', c.y === a.y && c.path === '/#about' && c.fokus === '/studio', [a.y, c.y, c.path]);
  const tabs = (await b.pages()).length; await q.keyboard.down('Meta'); await q.click(LINK); await q.keyboard.up('Meta'); await wait(1200); const s = await look(q); check('navbar: Cmd+klik tidak membuka Studio di halaman ini', !s.studio && s.path === '/#about', s.path); info.tabBaru = (await b.pages()).length - tabs; for (const x of await q.browserContext().pages()) await x.close();
  // menu, HP dan desktop
  for (const v of ['p390', 'd1440']) for (const k of ['hero', 'about']) {
    const m = await fresh(v); await go(m, k); const a = await look(m);
    await m.focus('.menu-btn'); await m.keyboard.press('Enter'); await wait(900); if (k === 'hero') { kontras[`menu ${v}`] = await contrast(m, '#menu a[href="/studio"]'); await sharp(await m.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/menu-${v}.webp`); }
    const r = await m.evaluate(() => new Promise((r) => { const t0 = performance.now(), o = { menu: null, studio: null, bareng: false }; document.querySelector('#menu a[href="/studio"]').click(); const f = () => { const h = document.getElementById('menu').hidden, s = !!document.querySelector('.studio.show'), t = Math.round(performance.now() - t0); if (h && o.menu === null) o.menu = t; if (s && o.studio === null) o.studio = t; if (s && !h) o.bareng = true; t < 2500 ? requestAnimationFrame(f) : r(o); }; f(); }));
    await opened(m); const o = await look(m); if (k === 'hero') await m.evaluate(() => document.querySelector('.st-close').click()); else await m.evaluate(() => history.back()); await closed(m); await wait(500); const c = await look(m);
    check(`menu ${v} dari ${k}: panel tertutup dulu, Studio terbuka, scroll kembali, fokus di tombol menu`, o.studio && o.path === '/studio' && !r.bareng && r.menu !== null && c.y === a.y && await m.evaluate(() => document.activeElement.matches('.menu-btn') && document.getElementById('menu').hidden && !document.querySelector('main').inert), { ...r, y: [a.y, c.y], fokus: c.fokus }); await m.close();
  }
  { const m = await fresh('p390'); await m.click('.menu-btn'); await wait(900); await m.evaluate(() => { document.querySelector('#menu a[href="/studio"]').click(); setTimeout(() => history.back(), 150); }); await wait(2500); const c = await look(m); check('menu: Back sebelum Studio sempat terbuka: kembali bersih', !c.studio && c.path === '/' && !/studio-/.test(c.kelas) && !c.inert, [c.path, c.kelas]); await m.close(); }
  { const m = await fresh('d1440', '', { reduce: true }), a = await look(m); await m.evaluate((q) => document.querySelector(q).click(), LINK); await opened(m); await m.keyboard.press('Escape'); await closed(m); const c = await look(m); check('navbar, reduced motion', c.y === a.y && c.fokus === '/studio', [a.y, c.y]); await m.close(); }
  // letak: tidak ada tautan yang bertabrakan atau keluar layar
  for (const [width, height, mob] of [[1920, 1080], [1440, 900], [1280, 720], [1024, 768], [390, 844, 1], [375, 667, 1]]) {
    const m = await fresh({ width, height, isMobile: !!mob, hasTouch: !!mob }); const r = await m.evaluate(() => { const R = [...document.querySelectorAll('.theme-btn, .studio-btn, .logo-svg, .nav-end > *')].filter((e) => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width).map((e) => [e.textContent.trim() || e.classList[0], e.getBoundingClientRect()]).sort((a, b) => a[1].left - b[1].left);
      return { isi: R.map(([t, r]) => [t, Math.round(r.left), Math.round(r.right)]), celah: Math.min(...R.slice(1).map(([, r], i) => r.left - R[i][1].right)), luar: R.some(([, r]) => r.left < 0 || r.right > innerWidth), logo: (() => { const l = document.querySelector('.logo-svg').getBoundingClientRect(); return Math.round((l.left + l.width / 2 - innerWidth / 2) * 10) / 10; })() }; });
    await m.click('.menu-btn'); await wait(900); const n = await m.evaluate(() => { const s = document.querySelector('.menu-sheet').getBoundingClientRect(); return { tautan: [...document.querySelectorAll('#menu nav a')].map((e) => e.textContent), muat: s.bottom <= innerHeight && s.left >= 0, tinggi: Math.round(Math.min(...[...document.querySelectorAll('#menu nav a')].map((e) => e.getBoundingClientRect().height))) }; });
    check(`letak ${width}×${height}: navbar dan menu tanpa tabrakan`, r.celah >= 0 && !r.luar && Math.abs(r.logo) <= 1 && n.muat && n.tautan.join() === 'The ritual,Studio,Collection,About', { ...r, ...n });
    if ([1024, 375].includes(width)) await sharp(await m.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/menu-${width}.webp`); await m.close();
  }
  info.kontras = kontras; check('kontras tautan Studio ≥ 4,5', Object.values(kontras).every((k) => k >= 4.5), kontras);
}
check('console 0 galat', !errors.length, [...new Set(errors)].slice(0, 5));
await writeFile(`${OUT}/cek${only ? '-' + only.join('-') : ''}.json`, JSON.stringify({ lulus: checks.filter((c) => c.ok).length, dari: checks.length, checks, info }, null, 1));
console.log(`${checks.filter((c) => c.ok).length}/${checks.length}`); await b.close();
