// D-092/D-093: cek skenario section formula dan tangkapan layar (tanpa Lighthouse, D-055). Butuh `npm run preview`.
// Pakai: node scripts/d092-check.mjs <out-dir> [shots|cases|idle]   (kosong = semua)
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { launch, open, VP, wait, wheel, wheelTo, phase, state } from './d092-lib.mjs';
const OUT = process.argv[2] || '../reports/d092-dev', only = process.argv[3];
const on = (k) => !only || only === k;
await mkdir(`${OUT}/shots`, { recursive: true });
const b = await launch(), errors = [], checks = [], info = {};
const check = (name, ok, d) => { checks.push({ name, ok: !!ok, d }); console.log(ok ? 'LULUS' : 'GAGAL', name, d === undefined ? '' : JSON.stringify(d)); };
const F0 = 3.5;
const idle = async (p) => { await p.evaluate(() => document.querySelector('a[href="#boxes"]').click()); await phase(p, 'putaran'); await wait(700); };
const modal = (p) => p.evaluate(() => ({ open: window.__story.modal.open, hidden: document.querySelector('.fm-dialog').hidden, label: document.querySelector('.fm-dialog').getAttribute('aria-label'), focus: document.activeElement.dataset.p || document.activeElement.className || document.activeElement.tagName }));

if (on('shots')) for (const n of Object.keys(VP)) {
  const p = await open(b, VP[n], { errors, tag: n }), m = VP[n].mobile;
  const shot = async (k) => sharp(await p.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/shots/${n}-${k}.webp`);
  await wait(800); await wheelTo(p, 2.6); await wait(900); await shot('1-portal');
  await wheelTo(p, F0 + .2); await p.waitForFunction(() => window.__story.video.phase === 'masuk' && window.__story.video.time() > 2.45, { polling: 15 }); await shot('2-masuk');
  await phase(p, 'putaran'); await wait(900); await shot('3-diam');
  const geo = await p.evaluate(() => {
    const R = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map((v) => +v.toFixed(1)); }, M = document.querySelector('.f-media'), W = M.clientWidth, H = M.clientHeight;
    const port = innerHeight >= innerWidth, w = port ? 1080 : 1920, h = port ? 1920 : 1080, k = Math.max(W / w, H / h), vy = parseFloat(M.style.getPropertyValue('--vy') || '50') / 100;
    const x0 = (W - w * k) / 2, y0 = (H - h * k) * vy;
    // kotak produk + karton dan tepi bawah batu Cleanser di state diam, dalam piksel master
    const prod = port ? [195, 815, 900, 1200] : [370, 262, 1590, 782];
    return { produk: [prod[0] * k + x0, prod[1] * k + y0, prod[2] * k + x0, prod[3] * k + y0].map(Math.round), layar: [innerWidth, innerHeight], batuBawah: port ? Math.round(1269 * k + y0) : undefined, daftar: port ? R(document.querySelector('.fm-list')) : undefined, baris: port ? document.querySelector('.fm-list button').offsetHeight : undefined, plus: port ? undefined : [...document.querySelectorAll('.fx-core')].map(R) };
  });
  check(`${n}: produk dan karton utuh di state diam`, geo.produk[0] >= 0 && geo.produk[1] >= 0 && geo.produk[2] <= geo.layar[0] && geo.produk[3] <= geo.layar[1], geo);
  if (m) check(`${n}: kartu di bawah batu Cleanser, baris ≥ 44 px`, geo.daftar[1] >= geo.batuBawah && geo.daftar[3] <= geo.layar[1] && geo.baris >= 44);
  else check(`${n}: tombol + tidak bertumpuk`, geo.plus.every((a, i) => geo.plus.every((c, j) => i === j || a[2] < c[0] || c[2] < a[0] || a[3] < c[1] || c[3] < a[1])));
  await p.click(m ? '.fm-list [data-p=moisturizer]' : '.fx[data-p=moisturizer]'); await wait(1000); await shot('4-modal');
  await p.keyboard.press('Escape'); await wait(800);
  await wheel(p, 120, { steps: 4 }); await p.waitForFunction(() => window.__story.video.phase === 'maju' && window.__story.video.time() > 5, { polling: 15 }); await shot('5-maju');
  await phase(p, 'putih'); await wait(700); await shot('6-putih');
  info[n] = await p.evaluate(() => performance.getEntriesByType('resource').filter((r) => r.name.includes('/formula/')).map((r) => [r.name.split('/').pop(), Math.round(r.encodedBodySize / 1024)]));
  await p.close();
}

if (on('cases')) {
  { // inersia, pemicu, berhenti, pembuka, kembali, portal
    const p = await open(b, VP.d1440, { errors, tag: 'alur' }); await wait(600);
    await wheelTo(p, 2.7); await wheel(p, 1700, { steps: 8, tail: .75 }); await wait(1600);
    let s = await state(p); check('inersia yang membuka portal tidak memicu Maju', s.want === 'diam' && ['masuk', 'putaran'].includes(s.phase) && s.f > 0, s);
    await wheel(p, 120, { steps: 4 }); await wait(60); s = await state(p);
    check('scroll saat Masuk: Masuk dipercepat, tidak dilompati', s.phase === 'masuk' && s.want === 'maju', { ...s, rate: await p.evaluate(() => window.__story.video.el().playbackRate) });
    await phase(p, 'maju'); const l = await p.evaluate(() => window.__story.video.log.slice(-3).map((x) => [x.phase, x.t])); check('sesudah Masuk selesai langsung Maju', l.map((x) => x[0]).join() === 'masuk,putaran,maju' && l[2][1] - l[1][1] < 300, l);
    await phase(p, 'putih'); await wait(700); s = await state(p); check('putih: letak scroll di awal Human moment, kalimat tampil (D-103)', Math.abs(s.f - 4.7) < .02 && await p.evaluate(() => __human.lit && Math.abs(__human.pos - 1) < .01 && [...document.querySelectorAll('.hm-l')][0].checkVisibility({ opacityProperty: true })), s);
    await wheel(p, 500); await wait(500); s = await state(p); check('scroll berikutnya langsung menggerakkan Human moment (D-103)', s.f > 5 && await p.evaluate(() => __human.pos > 1.4), s);
    await wheel(p, -700); await phase(p, 'putaran'); await wait(900); s = await state(p); check('scroll naik: mundur lalu Putaran', s.want === 'diam' && s.playing.join() === 'putaran', s);
    await wheelTo(p, 2.9); await wait(700); s = await state(p); check('portal setengah menutup: produk tetap berdiri', s.phase === 'putaran', s);
    await wheelTo(p, F0 + .1); await wait(700); s = await state(p); check('dibuka lagi tanpa tertutup penuh: Masuk tidak diulang', s.phase === 'putaran', s);
    await wheelTo(p, 1.7); await wait(700); s = await state(p); check('portal tertutup penuh: kembali ke awal, video berhenti', s.phase === 'awal' && !s.playing.length, s);
    await wheelTo(p, F0 + .1); await wait(500); s = await state(p); check('dibuka lagi: Masuk dari awal', s.phase === 'masuk' && s.t < 2, s);
    await p.close();
  }
  { // scroll cepat sekaligus dari Hero sampai akhir
    const p = await open(b, VP.d1440, { errors, tag: 'cepat' }); await wait(1500);
    await p.evaluate(() => { window.__w = null; const t = () => { const S = window.__story; if (!window.__w && S.pos - S.f0 > 6.2) window.__w = { phase: S.video.phase, busy: S.video.busy, latar: getComputedStyle(document.querySelector('.hm-bg')).opacity }; requestAnimationFrame(t); }; t(); });
    for (let i = 0; i < 90; i++) { await p.mouse.wheel({ deltaY: 110 }); await wait(16); }
    await wait(900); const w = await p.evaluate(() => window.__w), s = await state(p);
    check('scroll sekaligus Hero → akhir (9.900 px dalam ± 2 dtk): putih sudah tampil saat pin lepas', w?.phase === 'putih', { saatLepas: w, s }); await p.close();
  }
  { // terus di-scroll dengan kecepatan wajar
    const p = await open(b, VP.d1440, { errors, tag: 'wajar' }); await wait(1000); await idle(p);
    const log = []; const t0 = Date.now(); for (let i = 0; i < 400; i++) { await p.mouse.wheel({ deltaY: 16 }); await wait(12); if (i % 25 === 0) log.push(await p.evaluate(() => [+(window.__story.pos - 3.5).toFixed(2), window.__story.video.phase, +(window.__story.video.el().playbackRate ?? 0).toFixed(2)])); if ((await state(p)).phase === 'putih') break; }
    const s = await state(p); const L = await p.evaluate(() => window.__story.video.log.at(-1)); check('terus di-scroll: video dipercepat, putih tiba sebelum pin lepas', s.phase === 'putih' && s.f < 6.2, { detik: (Date.now() - t0) / 1000, s, log, L }); await p.close();
  }
  { // bolak-balik cepat
    const p = await open(b, VP.d1440, { errors, tag: 'bolak-balik' }); await wait(1000); await idle(p);
    for (let i = 0; i < 14; i++) { await wheel(p, i % 2 ? -260 : 300, { steps: 5 }); await wait(90 + (i * 137) % 500); }
    await wait(300); await wheel(p, -60, { steps: 3 }); await phase(p, 'putaran'); await wait(500); let s = await state(p);
    check('bolak-balik cepat berakhir di Putaran yang berjalan', s.playing.join() === 'putaran' && !s.busy, { s, log: await p.evaluate(() => window.__story.video.log.map((x) => x.phase).join(' ')) }); await p.close();
  }
  { // keyboard
    const p = await open(b, VP.d1440, { errors, tag: 'keyboard' }); await wait(1000);
    for (let i = 0; i < 4; i++) { await p.keyboard.press('PageDown'); await wait(900); }
    await p.keyboard.press('ArrowDown'); await wait(500); const s = await state(p), n0 = s;
    check('keyboard: tekan berikutnya sesudah portal penuh memicu Maju', s.want === 'maju', n0);
    await phase(p, 'putih'); await p.keyboard.press('PageUp'); await phase(p, 'putaran'); check('keyboard: PageUp kembali ke diam', true); await p.close();
  }
  { // muat ulang di tengah, tautan, tab tersembunyi, ukuran layar
    const p = await open(b, VP.d1440, { errors, tag: 'muat' }); await wait(800); await wheelTo(p, F0 + .2); await phase(p, 'putaran');
    await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.__story); await wait(1200); let s = await state(p); check('muat ulang di state diam', ['masuk', 'putaran'].includes(s.phase) && s.want === 'diam', s);
    await phase(p, 'putaran'); await p.mouse.move(700, 500); await wheel(p, 120, { steps: 4 }); await phase(p, 'putih'); await wait(3000); await p.evaluate(() => history.replaceState(null, '', location.pathname + location.search));
    await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.__story); await wait(1800); s = await state(p); check('muat ulang di putih', s.phase === 'putih', s);
    for (const h of ['#cleanse', '#prep', '#treat', '#moisturize']) { await p.evaluate((h) => { const a = document.createElement('a'); a.href = h; document.body.append(a); a.click(); a.remove(); }, h); await phase(p, 'putaran'); await wait(900); s = await state(p); check(`${h} menuju state diam`, s.want === 'diam' && Math.abs(s.f - .3) < .06 && !(await modal(p)).open, s); if (h !== '#moisturize') { await wheel(p, 120, { steps: 4 }); await wait(1500); } }
    await p.setViewport({ width: 1100, height: 700, deviceScaleFactor: 1 }); await wait(1200); s = await state(p); check('ukuran jendela berubah: tetap diam, video berjalan', s.phase === 'putaran' && s.playing.join() === 'putaran' && s.want === 'diam', s);
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); }); await wait(200); s = await state(p); check('tab tersembunyi: video berhenti', !s.playing.length, s);
    await p.evaluate(() => { delete document.hidden; }); await wait(300); s = await state(p); check('tab kembali: video lanjut', s.playing.join() === 'putaran'); await p.close();
  }
  { // orientasi dan modal, 3D Hero diam
    const t = VP.t768, p = await open(b, t, { errors, tag: 'orientasi' }); await wait(1000); await idle(p);
    const rot = async (w, h) => { await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); await wait(1800); };
    const src = () => p.evaluate(() => window.__story.video.el().currentSrc?.split('/').pop());
    const a = await src(); await rot(1024, 768); const c = await src(); let s = await state(p); check('diputar saat diam: berkas mendatar, tetap diam', /^hp-putaran/.test(a) && /^desktop-putaran/.test(c) && s.want === 'diam' && s.playing.join() === 'putaran', { a, c, s });
    await p.click('.fx[data-p=toner]'); await wait(900); await rot(768, 1024); let m = await modal(p); check('diputar saat modal terbuka: modal tetap terbuka, fokus di dalam', m.open && /fm-x/.test(m.focus), m);
    await sharp(await p.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/shots/t768-modal-sesudah-diputar.webp`);
    await p.click('.fm-x'); await wait(900); m = await modal(p); check('ditutup: kembali ke kartu daftar, fokus ke baris Toner', !m.open && m.hidden && m.focus === 'toner', m);
    await wheel(p, 120, { steps: 4 }); await wait(2500); await rot(1024, 768); s = await state(p); check('diputar saat Maju: berakhir di putih', s.phase === 'putih', s); await p.close();
  }
  for (const n of ['d1440', 'p390']) { // modal
    const p = await open(b, VP[n], { errors, tag: `modal ${n}` }), sel = VP[n].mobile ? '.fm-list [data-p=serum]' : '.fx[data-p=serum]'; await wait(1000); await idle(p);
    await p.focus(sel); await p.keyboard.press('Enter'); await wait(900); let m = await modal(p); check(`${n} modal: Enter membuka, label nama produk, fokus di ×`, m.open && m.label === 'Brightening Serum' && /fm-x/.test(m.focus), m);
    { const seen = []; for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); seen.push(await p.evaluate(() => document.querySelector('.fm-dialog').contains(document.activeElement) && !document.activeElement.closest('[inert]') && document.activeElement.className)); } check(`${n} modal: Tab tetap di dalam dan kembali ke ×`, !seen.includes(false) && seen.some((c) => /fm-x/.test(c)), seen); }
    check(`${n} modal: hanya isi Serum yang tampil (D-099)`, await p.evaluate(() => { const t = document.querySelector('.fm-dialog').innerText; return /Niacinamide/.test(t) && !/Centella|Betaine|Squalane/.test(t); }));
    const y0 = (await state(p)).y; await wheel(p, 900); await p.keyboard.press('PageDown'); await p.keyboard.press('ArrowDown'); await wait(500); let s = await state(p); check(`${n} modal: halaman tidak menggulir, Maju tidak terpicu, air bergerak`, s.y === y0 && s.want === 'diam' && s.playing.join() === 'putaran', s);
    await wheel(p, 700, { steps: 6, tail: .8, gap: 8 }); await p.keyboard.press('Escape'); await wheel(p, 30, { steps: 6 }); await wait(250); s = await state(p); check(`${n} modal: sisa dorongan sesudah ditutup tidak memicu Maju`, s.want === 'diam', s);
    await wait(700); m = await modal(p); check(`${n} modal: Esc menutup, fokus kembali ke pembuka`, !m.open && m.hidden && m.focus === 'serum', m);
    for (let i = 0; i < 9; i++) { await p.evaluate((q) => { const S = window.__story.modal; S.open ? document.querySelector('.fm-x').click() : document.querySelector(q).click(); }, sel); await wait(60 + (i * 83) % 240); }
    m = await modal(p); await wait(900); check(`${n} modal: buka-tutup cepat`, m.open && (await modal(p)).open, m);
    await p.mouse.click(VP[n].w / 2, VP[n].h - 6); await wait(900); m = await modal(p); check(`${n} modal: klik di luar menutup`, !m.open && m.hidden, m);
    await wait(300); await wheel(p, 120, { steps: 4 }); await wait(500); s = await state(p); const vis = await p.evaluate((q) => { const e = document.querySelector(q); return getComputedStyle(e).visibility; }, sel);
    check(`${n}: scroll sesudah menutup memicu Maju, pembuka hilang`, s.want === 'maju' && vis === 'hidden', { s, vis });
    await wait(1500); await wheel(p, -120, { steps: 4 }); await phase(p, 'putaran'); await wait(700); check(`${n}: pembuka muncul lagi di state diam`, (await p.evaluate((q) => getComputedStyle(document.querySelector(q)).visibility, sel)) === 'visible'); await p.close();
  }
  { // usap di atas kartu menggulir halaman
    const p = await open(b, VP.p390, { errors, tag: 'usap' }); await wait(800); await idle(p); const c = await p.createCDPSession();
    const y0 = (await state(p)).y; await c.send('Input.synthesizeScrollGesture', { x: 195, y: 720, yDistance: -300, speed: 900, gestureSourceType: 'touch' }); await wait(500); const s = await state(p);
    check('mengusap kartu menggulir halaman dan memicu Maju', s.y > y0 && s.want === 'maju' && !(await modal(p)).open, { y0, s }); await p.close();
  }
  { // HP pendek (bilah browser terlihat)
    const p = await open(b, { w: 375, h: 560, dpr: 2, mobile: true }, { errors, tag: 'pendek' }); await wait(800); await idle(p); await sharp(await p.screenshot()).webp({ quality: 80 }).toFile(`${OUT}/shots/p375x560-diam.webp`);
    const r = await p.evaluate(() => { const M = document.querySelector('.f-media'), W = M.clientWidth, H = M.clientHeight, k = Math.max(W / 1080, H / 1920), vy = parseFloat(M.style.getPropertyValue('--vy') || 50) / 100; return { batu: 1269 * k + (H - 1920 * k) * vy, kartu: document.querySelector('.fm-list').getBoundingClientRect().top, baris: document.querySelector('.fm-list button').offsetHeight }; });
    check('375×560: kartu tidak menutupi batu Cleanser', r.kartu >= r.batu && r.baris >= 44, r); await p.close();
  }
  for (const [tag, o] of [['reduced motion', { reduce: true }], ['video 404', { setup: async (p) => { await p.setRequestInterception(true); p.on('request', (r) => /video\/formula/.test(r.url()) ? r.respond({ status: 404 }) : r.continue()); } }],
    ['autoplay ditolak', { setup: (p) => p.evaluateOnNewDocument(() => { HTMLMediaElement.prototype.play = () => Promise.reject(new DOMException('x', 'NotAllowedError')); }) }],
    ['Save-Data', { setup: (p) => p.evaluateOnNewDocument(() => { Object.defineProperty(navigator, 'connection', { value: { saveData: true } }); }) }]]) for (const n of ['d1440', 'p390']) {
    const er = [], p = await open(b, VP[n], { errors: er, tag, ...o }); await wait(600); await idle(p); let s = await state(p); const pic = await p.evaluate(() => { const i = window.__story.video.el().querySelector('img'); return i && i.complete && i.naturalWidth > 0 && i.currentSrc.split('/').pop(); });
    await sharp(await p.screenshot()).webp({ quality: 78 }).toFile(`${OUT}/shots/cadangan-${tag.replace(/ /g, '-')}-${n}.webp`);
    const q = VP[n].mobile ? '.fm-list [data-p=toner]' : '.fx[data-p=toner]'; await p.click(q); await wait(500); const m = await modal(p); await p.keyboard.press('Escape'); await wait(800);
    await wheel(p, 120, { steps: 4 }); await wait(1200); const e = await state(p); await wheel(p, -120, { steps: 4 }); await wait(1200); const f = await state(p);
    check(`cadangan ${tag} (${n}): gambar diam → putih → diam, modal bisa dibuka`, s.fallback && /diam/.test(pic) && m.open && e.phase === 'putih' && f.phase === 'putaran', { s, pic, e: e.phase, f: f.phase, vids: await p.evaluate(() => document.querySelectorAll('.f-media video').length) });
    errors.push(...er.filter((x) => !/404/.test(x.text))); await p.close();
  }
}
if (on('idle')) {
  const p = await open(b, VP.d1440, { errors, tag: 'diam', setup: (p) => p.evaluateOnNewDocument(() => { window.__draw = 0; for (const C of [WebGL2RenderingContext, WebGLRenderingContext]) for (const k of ['drawElements', 'drawArrays']) { const f = C.prototype[k]; C.prototype[k] = function (...a) { window.__draw++; return f.apply(this, a); }; } }) });
  await wait(1000); await idle(p); await wait(2500);
  const r = await p.evaluate(() => new Promise((done) => { const v = window.__story.video, d0 = window.__draw, n0 = v.log.length, t0 = performance.now(); let loops = 0, last = v.time(), stall = 0, worst = 0, seen = performance.now(), long = 0, prev = t0, frames = 0;
    const k = (now) => { const t = v.time(); frames++; if (now - prev > 25) long++; prev = now; if (t !== last) { if (t < last) loops++; last = t; seen = now; } else { stall = now - seen; worst = Math.max(worst, stall); } if (now - t0 < 60000) requestAnimationFrame(k); else done({ detik: 60, putaran: loops, terlamaDiamMs: Math.round(worst), fase: v.phase, niat: v.want, perubahanFase: v.log.length - n0, draw3D: window.__draw - d0, frame: frames, frameLambat: long }); }; requestAnimationFrame(k); }));
  check('diam 60 detik: Putaran terus, Maju tidak terpicu, 3D Hero tidak dirender', r.fase === 'putaran' && r.niat === 'diam' && r.perubahanFase === 0 && r.putaran >= 8 && r.draw3D === 0, r); await p.close();
}
check('console 0 galat', !errors.length, errors);
await b.close();
await writeFile(`${OUT}/check${only ? '-' + only : ''}.json`, JSON.stringify({ lulus: checks.filter((c) => c.ok).length, total: checks.length, checks, info }, null, 1));
console.log(`${checks.filter((c) => c.ok).length}/${checks.length} lulus`);
