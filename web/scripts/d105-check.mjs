// D-105: cek skenario Ritual Studio (tanpa Lighthouse, D-055). Butuh `node scripts/d105-serve.mjs` (meniru rewrites Vercel).
// Pakai: node scripts/d105-check.mjs <out-dir> [bagian,…]   bagian: buka, riwayat, langsung, cepat, putar, papan, kurang, berat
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
const toPortrait = async (p) => { await p.evaluate(() => { const h = window.__human, k = h.plan; if (!document.querySelector('a[href="/studio"]')) { const a = document.createElement('a'); a.href = '/studio'; a.textContent = 'Open the studio'; a.style.cssText = 'position:absolute;z-index:9;right:10%;bottom:20%'; document.querySelector('.hm-portrait').append(a); }
  if (h.posOf) scrollTo({ top: h.posOf(h.full + .3), behavior: 'instant' }); else document.querySelector('.hm-portrait').scrollIntoView({ behavior: 'instant' }); }); await wait(1600); };
const click = (p) => p.evaluate(() => { const a = document.querySelector('a[href="/studio"]'); a.focus({ preventScroll: true }); a.click(); });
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
  // Add this ritual
  await toPortrait(p); await click(p); await opened(p); await p.evaluate(() => document.querySelector('.st-add').click()); await closed(p); await wait(2500);
  const c = await p.evaluate(() => [Math.round(document.getElementById('collection').getBoundingClientRect().top), location.pathname + location.hash, document.activeElement.id]); check('Add this ritual: menutup lalu ke #collection', Math.abs(c[0]) < 4 && c[1] === '/#collection', c);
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
  const m = await p.evaluate(() => { const s = document.querySelector('.st-in'); s.scrollTo(0, 9999); const r = document.querySelector('.st-add').getBoundingClientRect(); const x = { gulir: s.scrollTop, add: Math.round(r.bottom) }; s.scrollTo(0, 0); return x; });
  check('layar diputar: isi bisa digulir sampai tombol terakhir', m.gulir > 0 && m.add <= 390, m);
  await p.keyboard.press('Escape'); await closed(p); await wait(700); const l = await p.evaluate(() => Math.round(document.querySelector('.hm-stage').getBoundingClientRect().top)); check('ditutup mendatar: masih di potret', l === 0, [l, (await look(p)).t]);
  await click(p); await opened(p); await p.setViewport(V.p390); await wait(1500); await p.keyboard.press('Escape'); await closed(p); await wait(900); const c = await look(p);
  check('diputar kembali lalu ditutup: titik cerita sama', Math.abs(c.t - a.t) < .03, [a.t, c.t, a.y, c.y]); await p.close();
}
if (on('papan')) {
  const p = await home('d1440'); await p.evaluate(() => document.querySelector('a[href="/studio"]').focus({ preventScroll: true })); await p.keyboard.press('Enter'); await opened(p);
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
check('console 0 galat', !errors.length, [...new Set(errors)].slice(0, 5));
await writeFile(`${OUT}/cek${only ? '-' + only.join('-') : ''}.json`, JSON.stringify({ lulus: checks.filter((c) => c.ok).length, dari: checks.length, checks, info }, null, 1));
console.log(`${checks.filter((c) => c.ok).length}/${checks.length}`); await b.close();
