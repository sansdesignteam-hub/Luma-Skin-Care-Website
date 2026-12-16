// D-099: cek perilaku isi modal (carousel, produk 3D, formula). Butuh `vite preview`. Pakai: BASE=… node scripts/d099-check.mjs <out>
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { launch, open, VP, wait, phase, state } from './d092-lib.mjs';
const OUT = process.argv[2]; await mkdir(OUT, { recursive: true });
const b = await launch(), errors = [], checks = [], info = {};
const check = (name, ok, d) => { checks.push({ name, ok: !!ok, d }); console.log(ok ? 'LULUS' : 'GAGAL', name, d === undefined ? '' : JSON.stringify(d)); };
// menghitung konteks WebGL yang hidup dan jumlah gambar per kanvas modal
const spy = (p) => p.evaluateOnNewDocument(() => {
  window.__ctx = []; window.__draws = 0;
  const g = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, ...a) { const c = g.call(this, t, ...a); if (c && /webgl/.test(t) && !window.__ctx.includes(c)) window.__ctx.push(c); return c; };
  for (const k of ['drawElements', 'drawArrays']) { const f = WebGL2RenderingContext.prototype[k]; WebGL2RenderingContext.prototype[k] = function (...a) { if (this.canvas.classList?.contains('fp-3d')) window.__draws++; return f.apply(this, a); }; }
});
const alive = (p) => p.evaluate(() => window.__ctx.filter((c) => !c.isContextLost()).length);
const idle = async (p) => { await wait(700); await p.evaluate(() => document.querySelector('a[href="#boxes"]').click()); await phase(p, 'putaran'); await wait(700); };
const T = (p) => p.evaluate(() => { const t = window.__story.modal.turntable; return { state: t.state, why: t.why, product: t.api?.product, yaw: t.api ? Math.round(t.api.pose.yaw * 180 / Math.PI) : null, omega: t.api?.pose.omega, still: t.api?.still }; });
const sel = (p, id) => (p.viewport().height > p.viewport().width ? `.fm-list [data-p=${id}]` : `.fx[data-p=${id}]`);
const show = async (p, id, live = true) => { await p.click(sel(p, id)); if (live) await p.waitForFunction(() => ['live', 'still'].includes(window.__story.modal.turntable.state), { timeout: 30000 }); await wait(500); };
const close = async (p) => { await p.keyboard.press('Escape'); await wait(800); };
const slide = (p) => p.evaluate(() => +document.querySelector('.fm-slot:not([hidden]) .fc').dataset.slide);
const box = (p, q) => p.evaluate((q) => { const r = document.querySelector(`.fm-slot:not([hidden]) ${q}`).getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }, q);
const drag = async (p, dx, { steps = 20, gap = 16, hold = 0, dy = 0 } = {}) => { const r = await box(p, '.fc'), x = r.x + r.w / 2 - Math.sign(dx) * r.w * .25, y = r.y + r.h / 2; await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= steps; i++) { await p.mouse.move(x + dx * i / steps, y + dy * i / steps); await wait(gap); } if (hold) await wait(hold); await p.mouse.up(); };
const settle = (p) => p.waitForFunction(() => window.__story.modal.turntable.api.still, { timeout: 15000 });
const modalNet = (p) => p.evaluate(() => performance.getEntriesByType('resource').filter((r) => /modal\/|floor-ring|formula\/photo/.test(r.name)).map((r) => [r.name.split('/').pop(), r.transferSize]));

for (const n of ['d1440', 'p390']) {
  const p = await open(b, VP[n], { errors, tag: n, setup: spy }); await idle(p); await wait(1500);
  check(`${n}: unduhan modal sebelum dibuka = 0`, !(await modalNet(p)).length, await modalNet(p));
  const c0 = await alive(p), y0 = (await state(p)).y, n0 = await p.evaluate(() => performance.getEntriesByType('resource').length);
  await p.click(sel(p, 'cleanser')); const t0 = Date.now(); await p.waitForFunction(() => window.__story.modal.turntable.state === 'live', { timeout: 30000 }); info[`${n}-3D siap sesudah diklik (ms)`] = Date.now() - t0; await wait(600);
  info[`${n}-unduhan saat dibuka`] = await p.evaluate((k) => performance.getEntriesByType('resource').slice(k).filter((r) => !/video/.test(r.name)).map((r) => [r.name.split('/').slice(-2).join('/'), r.transferSize]), n0);
  check(`${n}: carousel mulai di slide 1, satu konteks tambahan`, (await slide(p)) === 1 && (await alive(p)) === c0 + 1, { c0, c: await alive(p) });
  // diam = tidak menggambar, walau video berjalan
  await settle(p); let d0 = await p.evaluate(() => window.__draws); await wait(1500); check(`${n}: diam = 0 gambar`, (await p.evaluate(() => window.__draws)) === d0);
  // gambar diam vs kanvas
  const r = await box(p, '.fc'), q = await box(p, '.fp-still'), dpr = VP[n].dpr, clip = { left: Math.round(q.x * dpr), top: Math.round(q.y * dpr), width: Math.round(q.w * dpr), height: Math.round(q.h * dpr) };
  const A = await p.screenshot(); await p.evaluate(() => document.querySelector('.fp.is-3d').classList.replace('is-3d', 'x')); const B = await p.screenshot(); await p.evaluate(() => document.querySelector('.fp.x').classList.replace('x', 'is-3d'));
  const [ra, rb] = await Promise.all([A, B].map((x) => sharp(x).extract(clip).removeAlpha().raw().toBuffer())); let s = 0; for (let i = 0; i < ra.length; i++) s += Math.abs(ra[i] - rb[i]);
  info[`${n}-selisih gambar diam vs kanvas`] = +(s / ra.length).toFixed(2); check(`${n}: kanvas menggantikan gambar diam tanpa lompatan (selisih < 3)`, s / ra.length < 3, info[`${n}-selisih gambar diam vs kanvas`]);
  // putar: seret tidak memindah slide, berhenti di tempat
  await drag(p, 200, { hold: 200 }); await settle(p); let t = await T(p); check(`${n}: seret memutar, slide tetap, petunjuk hilang`, (await slide(p)) === 1 && t.yaw > 80 && await p.evaluate(() => !document.querySelector('.fm-slot.hint')), t);
  await drag(p, 130, { hold: 200 }); await settle(p); t = await T(p); const at = t.yaw; await wait(2500); t = await T(p); check(`${n}: berhenti di tempat dilepas (belakang)`, Math.abs(t.yaw - at) <= 1 && at > 120, { at, t });
  await sharp(await p.screenshot()).webp({ quality: 82 }).toFile(`${OUT}/${n}-belakang.webp`);
  for (let i = 0; i < 3; i++) await drag(p, 240, { steps: 8 }); await settle(p); t = await T(p); check(`${n}: inersia dan lebih dari satu putaran penuh`, t.yaw > 400, t);
  for (let i = 0; i < 5; i++) await drag(p, -240, { steps: 8 }); await settle(p); const back = (await T(p)).yaw; check(`${n}: balik arah lewat 360°`, back < t.yaw - 400, { dari: t.yaw, ke: back });
  // keyboard
  await p.focus('.fm-slot:not([hidden]) .fp-3d'); await p.keyboard.press('ArrowRight'); await settle(p); const k = (await T(p)).yaw; check(`${n}: panah keyboard memutar, slide tetap`, k > back && (await slide(p)) === 1, { back, k });
  // pindah slide: panah, putar balik, titik, geser; kanvas tidak menggambar di slide lain
  await p.click('.fm-slot:not([hidden]) .prev'); await wait(600); const s3 = await slide(p); await p.click('.fm-slot:not([hidden]) .next'); await wait(600); const s1 = await slide(p); check(`${n}: panah berputar 1 → 3 → 1`, s3 === 3 && s1 === 1, { s3, s1 });
  check(`${n}: sudut putar bertahan saat kembali ke slide 1`, (await T(p)).yaw === k);
  await p.evaluate(() => window.__story.modal.turntable.api.spin(8)); await p.click('.fm-slot:not([hidden]) .fc-dots button:nth-child(2)'); await wait(800); d0 = await p.evaluate(() => window.__draws); await wait(700); const d1 = await p.evaluate(() => window.__draws);
  check(`${n}: titik ke slide 2, kanvas berhenti menggambar`, (await slide(p)) === 2 && d1 === d0, { gambar: d1 - d0 });
  await drag(p, -r.w * .4, { steps: 10 }); await wait(600); const g3 = await slide(p); await drag(p, r.w * .4, { steps: 10 }); await wait(600); const g2 = await slide(p); await drag(p, 12, { steps: 4, hold: 150 }); await wait(500); check(`${n}: geser foto 2 → 3 → 2, geser kecil kembali`, g3 === 3 && g2 === 2 && (await slide(p)) === 2, { g3, g2 });
  const a11y = await p.evaluate(() => { const q = [...document.querySelectorAll('.fm-slot:not([hidden]) .fs')]; return { inert: q.map((e) => e.inert), vis: q.map((e) => e.style.visibility), say: document.querySelector('.fm-slot:not([hidden]) .fc-say').textContent, dot: [...document.querySelectorAll('.fm-slot:not([hidden]) .fc-dots button')].map((e) => [e.offsetWidth, e.offsetHeight, e.getAttribute('aria-current')]), arrow: document.querySelector('.fm-slot:not([hidden]) .next').offsetWidth }; });
  check(`${n}: slide lain inert, status diumumkan, area tekan cukup`, a11y.inert.join() === 'true,false,true' && /Picture 2 of 3/.test(a11y.say) && a11y.dot.every((d) => d[0] >= 24 && d[1] >= 24) && a11y.arrow >= 44, a11y);
  check(`${n}: halaman tidak bergeser`, (await state(p)).y === y0);
  await close(p); await show(p, 'toner'); check(`${n}: produk lain mulai dari slide 1, menghadap depan`, (await slide(p)) === 1 && (await T(p)).yaw === 0 && (await T(p)).product === 'toner', await T(p));
  if (VP[n].mobile) { // usap tegak di atas 3D menggulir isi; usap mendatar memutar
    const c = await p.createCDPSession(), q = await box(p, '.fc'), top = () => p.evaluate(() => document.querySelector('.fm-slot:not([hidden])').scrollTop);
    await c.send('Input.synthesizeScrollGesture', { x: q.x + q.w / 2, y: q.y + q.h * .8, yDistance: -200, speed: 700, gestureSourceType: 'touch' }); await wait(500); const st = await top(), yw = (await T(p)).yaw, maxSt = await p.evaluate(() => { const e = document.querySelector('.fm-slot:not([hidden])'); return e.scrollHeight - e.clientHeight; }); // D-112: tanpa tombol Add to ritual isi hanya bisa digulir 85 px; yang diuji: tergulir sampai ujung (atau > 100)
    await p.evaluate(() => { document.querySelector('.fm-slot:not([hidden])').scrollTop = 0; }); await wait(200);
    await c.send('Input.synthesizeScrollGesture', { x: q.x + q.w * .3, y: q.y + q.h / 2, xDistance: 140, yDistance: 0, speed: 500, gestureSourceType: 'touch' }); await settle(p);
    check(`${n}: usap tegak di atas 3D menggulir isi, usap mendatar memutar`, st > 40 && (st > 100 || st >= maxSt - 2) && Math.abs(yw) < 12 && (await T(p)).yaw > 40 && (await top()) === 0, { st, maxSt, yw, sesudah: await T(p) });
    const xb = await p.evaluate(() => { document.querySelector('.fm-slot:not([hidden])').scrollTop = 9999; const r = document.querySelector('.fm-x').getBoundingClientRect(); return document.elementFromPoint(r.left + 22, r.top + 22)?.closest('button')?.className; }); check(`${n}: × tetap terjangkau setelah digulir`, /fm-x/.test(xb));
    await sharp(await p.screenshot()).webp({ quality: 82 }).toFile(`${OUT}/${n}-digulir.webp`);
  }
  await close(p);
  // 20 kali ganti produk
  const mem = async () => { await p.evaluate(() => window.gc?.()); const m = await p.evaluate(() => window.__story.modal.turntable.api.memory().info); return { geometries: m.geometries, textures: m.textures, programs: m.programs }; };
  for (const id of ['serum', 'moisturizer', 'cleanser', 'toner']) { await show(p, id); await close(p); } const m0 = await mem(), cA = await alive(p);
  for (let i = 0; i < 20; i++) { const id = ['cleanser', 'toner', 'serum', 'moisturizer'][i % 4]; await show(p, id); const u = await T(p); if (u.state !== 'live' || u.product !== id) check(`${n}: ganti ${i}`, false, u); await close(p); }
  const m1 = await mem(), cB = await alive(p); check(`${n}: 20 kali ganti produk, memori dan konteks tetap`, JSON.stringify(m0) === JSON.stringify(m1) && cA === cB, { m0, m1, cA, cB });
  // buka-tutup dan ganti cepat
  for (let i = 0; i < 16; i++) { await p.evaluate((q) => { const M = window.__story.modal; M.open ? document.querySelector('.fm-x').click() : document.querySelector(q).click(); }, sel(p, ['serum', 'cleanser', 'toner'][i % 3])); await wait(50 + (i * 97) % 900); }
  if (await p.evaluate(() => window.__story.modal.open)) await close(p); await wait(900); await show(p, 'serum'); t = await T(p); check(`${n}: buka-tutup cepat lalu Serum`, t.state === 'live' && t.product === 'serum' && t.yaw === 0, t);
  // putar orientasi
  await drag(p, 100, { hold: 150 }); await settle(p); const before = (await T(p)).yaw, v = p.viewport(); await p.setViewport({ ...v, width: v.height, height: v.width }); await wait(1600); t = await T(p);
  const fit = await p.evaluate(() => [document.querySelector('.fp-3d'), document.querySelector('.fm-slot:not([hidden]) .fp-still')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }));
  check(`${n}: orientasi diputar saat terbuka`, t.state === 'live' && t.yaw === before && JSON.stringify(fit[0]) === JSON.stringify(fit[1]), { before, t, fit }); await sharp(await p.screenshot()).webp({ quality: 82 }).toFile(`${OUT}/${n}-diputar.webp`);
  await p.setViewport(v); await wait(1200); await close(p);
  await wait(16000); check(`${n}: konteks dilepas setelah tertutup`, (await alive(p)) === c0 && (await T(p)).state === 'off', { c: await alive(p), c0 }); await show(p, 'toner'); check(`${n}: dibuka lagi setelah dilepas`, (await T(p)).state === 'live');
  // D-112 L-41: tombol "Add to ritual" di pop-up dihapus; modal tetap menutup dengan Esc dan halaman tetap di tempatnya
  const e0 = await p.evaluate(() => ({ add: !!document.querySelector('.fd-add'), y: Math.round(scrollY) })); await p.keyboard.press('Escape'); await wait(1500);
  const e = await p.evaluate(() => ({ open: window.__story.modal.open, y: Math.round(scrollY) })); check(`${n}: tanpa Add to ritual; Esc menutup modal di tempat`, !e0.add && !e.open && Math.abs(e.y - e0.y) <= 2, { e0, e });
  await p.close();
}
for (const [tag, o, why] of [['3D gagal dimuat', { setup: async (p) => { await p.setRequestInterception(true); p.on('request', (r) => (/hero3d\/.*glb/.test(r.url()) ? r.respond({ status: 404 }) : r.continue())); } }, /load/],
  ['Save-Data', { setup: (p) => p.evaluateOnNewDocument(() => { Object.defineProperty(navigator, 'connection', { value: { saveData: true } }); }) }, /Save-Data/], ['tanpa WebGL 2', { setup: (p) => p.evaluateOnNewDocument(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return t === 'webgl2' ? null : g.call(this, t, ...a); }; }) }, /WebGL/]]) {
  const er = [], p = await open(b, VP.p390, { errors: er, tag, ...o }); await idle(p); await show(p, 'toner'); const t = await T(p), h = await p.evaluate(() => ({ hint: !!document.querySelector('.fm-slot.hint'), canvas: document.querySelectorAll('.fp-3d').length, img: document.querySelector('.fm-slot:not([hidden]) .fp-still').complete })); await drag(p, -150, { steps: 8 }); await wait(600);
  check(`${tag}: gambar diam, tanpa petunjuk, slide 1 bisa digeser`, t.state === 'still' && why.test(t.why) && !h.hint && !h.canvas && h.img && (await slide(p)) === 2, { t, h }); errors.push(...er.filter((x) => !/404/.test(x.text))); await p.close();
}
{ const p = await open(b, VP.d1440, { errors, tag: 'reduced', reduce: true }); await idle(p); await show(p, 'cleanser'); await p.click('.fm-slot:not([hidden]) .next'); await wait(120); const mid = await p.evaluate(() => [...document.querySelectorAll('.fm-slot:not([hidden]) .fs')].map((e) => [e.style.transform, +(+e.style.opacity).toFixed(2)])); await wait(400);
  check('reduced motion: slide berganti dengan pudar, tanpa geser', mid.every((m) => !m[0]) && mid.some((m) => m[1] > 0 && m[1] < 1) && (await slide(p)) === 2, mid); await p.click('.fm-slot:not([hidden]) .prev'); await wait(500); await drag(p, 200, { steps: 8 }); await wait(200); const a = (await T(p)).yaw; await wait(600); check('reduced motion: memutar tanpa inersia', a > 60 && (await T(p)).yaw === a, a); await p.close(); }
for (const [tag, n, cpu] of [['desktop', 'd1440', 1], ['desktop CPU 4×', 'd1440', 4], ['HP CPU 4×', 'p390', 4]]) { // waktu frame saat memutar, video tetap berjalan
  const p = await open(b, VP[n], { errors, tag }); await idle(p); await show(p, 'cleanser'); if (cpu > 1) await p.emulateCPUThrottling(cpu); await wait(500);
  const run = p.evaluate(() => new Promise((ok) => { const f = []; let l = performance.now(); const t0 = l, v = window.__story.video.el(), q0 = v.getVideoPlaybackQuality(); const k = (t) => { f.push(t - l); l = t; if (t - t0 < 4000) requestAnimationFrame(k); else { const q = v.getVideoPlaybackQuality(), s = f.slice(2).sort((a, b) => a - b); ok({ median: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1), maks: +s.at(-1).toFixed(1), videoFrame: q.totalVideoFrames - q0.totalVideoFrames, videoHilang: q.droppedVideoFrames - q0.droppedVideoFrames }); } }; requestAnimationFrame(k); }));
  for (let i = 0; i < 4; i++) await drag(p, i % 2 ? -240 : 240, { steps: 45, gap: 12 }); const ft = await run; info[`frame ${tag}`] = ft; check(`waktu frame saat memutar, ${tag}: p95 < 34 ms`, ft.p95 < 34, ft); await p.close();
}
check('console 0 galat', !errors.length, errors); await b.close();
await writeFile(`${OUT}/check.json`, JSON.stringify({ lulus: checks.filter((c) => c.ok).length, total: checks.length, checks, info }, null, 1));
console.log(JSON.stringify(info, null, 1)); console.log(`${checks.filter((c) => c.ok).length}/${checks.length} lulus`);
