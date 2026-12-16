// D-098: cek skenario section Human moment (tanpa Lighthouse, D-055). Butuh `npm run preview`.
// Pakai: node scripts/d098-check.mjs <out-dir>
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { launch, open, VP, wait, record, sheet, diffs } from './d092-lib.mjs';
const OUT = process.argv[2] || '../reports/d098-dev', only = process.argv[3], on = (k) => !only || only.split(',').includes(k);
await mkdir(OUT, { recursive: true });
const b = await launch(), errors = [], checks = [], info = {};
const check = (name, ok, d) => { checks.push({ name, ok: !!ok, d }); console.log(ok ? 'LULUS' : 'GAGAL', name, d === undefined ? '' : JSON.stringify(d)); };
const jump = (p, t) => p.evaluate((t) => scrollTo({ top: __human.posOf(t), behavior: 'instant' }), t);
/** keadaan yang terlihat: letak scroll, kata yang tampil di pil, jendela potret, navbar */
const look = (p) => p.evaluate(() => {
  const S = document.querySelector('.hm-slot').getBoundingClientRect(), stage = document.querySelector('.hm-stage').getBoundingClientRect(), P = document.querySelector('.hm-portrait');
  const w = [...document.querySelectorAll('.hm-w')].find((e) => Math.abs(e.getBoundingClientRect().top - S.top) < S.height * .2 && 1 && [...document.querySelectorAll('.hm-w')].filter((x) => Math.abs(x.getBoundingClientRect().top - S.top) < S.height * .2).pop() === e);
  return { t: +__human.t.toFixed(2), pos: +__human.pos.toFixed(2), y: Math.round(scrollY), kata: w?.textContent, atas: Math.round(stage.top), potret: getComputedStyle(P).visibility === 'visible' ? P.style.clipPath : 'sembunyi', baris: [...document.querySelectorAll('.hm-l:not(.hm-slotline)')].every((e) => e.getClientRects().length === 1 && e.scrollWidth <= innerWidth), meluber: document.documentElement.scrollWidth - innerWidth };
});
const ptsOf = (p) => p.evaluate(() => { const P = __human.plan, s = P.hold + P.roll, r0 = 1 + 4 * P.hold + 3 * P.roll; return { kata: [0, 1, 2, 3].map((i) => 1 + P.hold / 2 + i * s), tengah: r0 + P.rise, penuh: r0 + P.rise + P.grow + .1, akhir: __human.len + 1.6 }; });
const WORDS = ['Cleanse', 'Prep', 'Treat', 'Moisturize'];

if (on('alur')) for (const n of ['d1440', 'p390']) {
  const p = await open(b, VP[n], { errors, tag: n }); await wait(600);
  const K = await ptsOf(p); await jump(p, 1); await wait(1200);
  // bolak-balik: keadaan di titik yang sama harus identik saat turun dan naik
  const down = [], up = [], T = [...K.kata, K.tengah, K.penuh];
  for (const t of T) { await jump(p, t); await wait(700); down.push(await look(p)); }
  for (const t of [...T].reverse()) { await jump(p, t); await wait(700); up.unshift(await look(p)); }
  check(`${n}: empat kata tampil berurutan`, down.slice(0, 4).map((x) => x.kata).join() === WORDS.join(), down.map((x) => x.kata));
  check(`${n}: naik = kebalikan turun`, down.every((d, i) => d.kata === up[i].kata && d.potret === up[i].potret && d.atas === up[i].atas));
  check(`${n}: panggung menempel di 0`, down.every((x) => Math.abs(x.atas) < 1), down.map((x) => x.atas));
  check(`${n}: tanpa baris pecah atau halaman melebar`, down.every((x) => x.baris && x.meluber <= 0));
  check(`${n}: potret selayar penuh tanpa potongan`, down[5].potret === 'none', down[5].potret);
  // sekali dorong dari awal ke akhir, lalu balik
  await jump(p, 1); await wait(500); await jump(p, K.akhir + .3); await wait(900); const e = await look(p);
  check(`${n}: lompat cepat ke akhir: pin lepas, Collection di layar`, e.atas < 0 && await p.evaluate(() => Math.abs(document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('section,footer')?.id.length) > 0 && document.elementFromPoint(innerWidth / 2, innerHeight * .4).closest('section')?.id === 'collection'), e);
  for (let i = 0; i < 12; i++) { await jump(p, i % 2 ? K.kata[0] : K.tengah); await wait(40); } await jump(p, K.kata[2]); await wait(900);
  check(`${n}: bolak-balik 12× cepat lalu berhenti di kata 3`, (await look(p)).kata === 'Treat');
  // keyboard
  await jump(p, K.kata[0]); await wait(500); const y0 = (await look(p)).y; await p.evaluate(() => document.getElementById('main').focus({ preventScroll: true }));
  await p.keyboard.press('PageDown'); await wait(900); const k1 = await look(p); await p.keyboard.press('PageUp'); await wait(900); const k2 = await look(p);
  check(`${n}: PageDown dan PageUp`, k1.y > y0 && Math.abs(k2.y - y0) < 3, [y0, k1.y, k2.y]);
  // D-104: tombol ajakan hanya bisa difokus selagi terlihat
  const fokus = () => p.evaluate(() => { const a = document.querySelector('.hm-ask a'); a.focus({ preventScroll: true }); const ok = document.activeElement === a; a.blur(); return ok; });
  const f0 = await fokus(); await jump(p, K.penuh + .2); await wait(1600); const f1 = await fokus(), o1 = await p.evaluate(() => [...document.querySelectorAll('.hm-ask > *')].every((e) => +getComputedStyle(e).opacity > .98));
  await p.screenshot(); await jump(p, K.tengah); await wait(900); const f2 = await fokus(); await jump(p, K.akhir + .2); await wait(900); const f3 = await fokus();
  check(`${n}: tombol ajakan: tidak bisa difokus saat tersembunyi, bisa saat potret penuh`, !f0 && f1 && o1 && !f2 && !f3, { f0, f1, o1, f2, f3 });
  // muat ulang di tengah
  for (const [k, t] of [['kata 3', K.kata[2]], ['potret penuh', K.penuh]]) {
    await jump(p, t); await wait(700); const a = await look(p); await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.__human); await wait(1500); const c = await look(p);
    check(`${n}: muat ulang di ${k}`, Math.abs(a.pos - c.pos) < .03 && a.kata === c.kata && a.potret === c.potret, [a.pos, c.pos, c.kata]);
  }
  await p.close();
}
if (on('ukuran')) { // ubah ukuran dan orientasi di tengah section
  const p = await open(b, VP.d1440, { errors, tag: 'ukuran' }); await wait(600); const K = await ptsOf(p);
  await jump(p, K.kata[2]); await wait(900); const a = await look(p), r = [];
  for (const [w, h] of [[1280, 800], [1920, 1080], [1100, 700], [1440, 900]]) { await p.setViewport({ width: w, height: h }); await wait(900); r.push(await look(p)); }
  check('ubah ukuran jendela: tetap di kata 3', r.every((x) => x.kata === 'Treat' && Math.abs(x.pos - a.pos) < .03 && Math.abs(x.atas) < 1 && x.baris && x.meluber <= 0), r.map((x) => [x.pos, x.kata, x.atas]));
  await p.close();
  const q = await open(b, VP.p390, { errors, tag: 'orientasi' }); await wait(600); const Q = await ptsOf(q);
  await jump(q, Q.kata[1]); await wait(900); const v = await look(q);
  await q.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await wait(1300); const l = await look(q); await sharp(await q.screenshot()).webp({ quality: 74 }).toFile(`${OUT}/orientasi-844x390.webp`);
  await q.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); await wait(1300); const v2 = await look(q);
  check('putar HP lalu kembali: tetap di sekitar kata 2', v.kata === 'Prep' && l.kata === 'Prep' && v2.kata === 'Prep' && Math.abs(v2.pos - v.pos) < .03, [v.pos, l.pos, v2.pos, l.kata]);
  await q.close();
}
if (on('tautan')) for (const n of ['d1440', 'p390']) {
  for (const h of ['#human', '#collection', '#boxes', '#about']) {
    const p = await open(b, VP[n], { errors, tag: n + h, query: '?intro=0' + h }); await wait(1800);
    const r = await p.evaluate(() => ({ pos: +__human.pos.toFixed(2), c: Math.round(document.getElementById('collection').getBoundingClientRect().top), s: +__story.s.toFixed(2), f: +(__story.pos - __story.f0).toFixed(2) })), x = await look(p);
    check(`${n}: buka langsung ${h}`, h === '#human' ? x.kata === 'Cleanse' && Math.abs(x.atas) < 1 && r.pos < 1.3 : h === '#collection' ? Math.abs(r.c) < 3 : h === '#boxes' ? r.f > 0 && r.f < 1 : r.s > 1 && r.s < 3, r);
    await p.close();
  }
  const p = await open(b, VP[n], { errors, tag: n + 'klik' }); await wait(800);
  await p.evaluate(() => document.querySelector('.nl.add, a[href="#collection"]').click()); await p.waitForFunction(() => Math.abs(document.getElementById('collection').getBoundingClientRect().top) < 3, { timeout: 15000 }).then(() => check(`${n}: klik tautan Collection mendarat tepat`, true)).catch(() => check(`${n}: klik tautan Collection mendarat tepat`, false));
  await p.close();
}
if (on('muat')) for (const n of ['d1440', 'p390']) for (const q of ['', '?intro=0']) { // D-072: sakelar mode gelap hanya di Hero, juga saat dibuka langsung atau dimuat ulang; letak scroll kembali tepat
  const lama = q ? 2200 : 6000, N = n + (q ? '' : ' dengan Intro');
  const st = (p) => p.evaluate(() => { const e = [...document.querySelectorAll('.theme-btn')].find((x) => getComputedStyle(x).display !== 'none'); return { y: Math.round(scrollY), s: +__story.s.toFixed(1), ikon: getComputedStyle(e).visibility === 'visible' }; });
  const r = {}; for (const h of ['#about', '#boxes', '#human', '#collection']) { const p = await open(b, VP[n], { errors, tag: N + h, query: q + h }); await wait(lama); r[h] = await st(p); await p.close(); }
  check(`${N}: tautan langsung: ikon mode gelap hilang`, Object.values(r).every((x) => !x.ikon && x.s > 1), r);
  const p = await open(b, VP[n], { errors, tag: N + 'muat', query: q }), m = []; await wait(lama);
  for (const u of q ? [1.5, 2.4, 4.5, 9, 9.5, 12, 15] : [4.5, 9.3, 12]) { await p.evaluate((u) => scrollTo({ top: __story.posOf(u), behavior: 'instant' }), u); await wait(1500); const y = (await st(p)).y; await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.__story); await wait(lama); const x = await st(p); m.push([y, x.y, x.ikon]); }
  check(`${N}: muat ulang: letak sama, ikon mode gelap hilang`, m.every(([a, z, i]) => Math.abs(a - z) < 3 && !i), m);
  await p.evaluate(() => scrollTo(0, 0)); await wait(1500); check(`${N}: kembali ke Hero: ikon muncul lagi`, (await st(p)).ikon); await p.close();
}
if (on('muat')) { // tautan tetap menggulir halus
  const p = await open(b, VP.d1440, { errors, tag: 'halus' }); await wait(800);
  const v = await p.evaluate(() => new Promise((res) => { const a = [], t0 = performance.now(), f = () => { a.push(Math.round(scrollY)); performance.now() - t0 < 2500 ? requestAnimationFrame(f) : res([...new Set(a)]); }; document.querySelector('.nav a[href="#collection"], a[href="#collection"]').click(); f(); }));
  check('klik tautan: menggulir halus, bukan lompat', v.length > 20, { letakBerbeda: v.length, akhir: v.at(-1) }); await p.close();
}
if (on('reduce')) for (const n of ['d1440', 'p390']) {
  const p = await open(b, VP[n], { errors, tag: n + 'reduce', reduce: true }); await wait(600);
  const top = await p.evaluate(() => { const e = document.getElementById('human'); return [e.getBoundingClientRect().top + scrollY, e.offsetHeight]; });
  await p.evaluate((y) => scrollTo(0, y), top[0]); await wait(1200);
  const im = []; for (let y = 0; y <= top[1]; y += VP[n].h * .8) { await p.evaluate((y) => scrollTo(0, y), top[0] + y); await wait(350); im.push(await p.screenshot()); }
  await sheet(im, `${OUT}/reduced-${n}.webp`, { w: n[0] === 'p' ? 260 : 480, cols: 5 });
  check(`${n}: reduced motion tanpa pin, empat kata terbaca`, await p.evaluate(() => getComputedStyle(document.querySelector('.hm-stage')).position === 'relative' && [...document.querySelectorAll('.hm-w')].every((e) => { const r = e.getBoundingClientRect(); return r.width > 20 && r.left >= 0 && r.right <= innerWidth && getComputedStyle(e).transform === 'none'; }) && document.documentElement.scrollWidth <= innerWidth));
  await p.close();
}
if (on('tepi')) for (const n of Object.keys(VP)) { // D-100: foto berjarak --pad dari tepi dan tidak menyentuh kalimat saat katanya terbaca
  const p = await open(b, VP[n], { errors, tag: n }); await wait(600); const K = await ptsOf(p), r = []; await jump(p, 1); await wait(1500);
  for (let i = 0; i < 4; i++) { await jump(p, K.kata[i]); await wait(900); r.push(await p.evaluate((i) => {
    const e = document.querySelectorAll('.hm-ph')[i], a = e.getBoundingClientRect(), v = document.querySelector('.nav').getBoundingClientRect(), L = e.classList.contains('side-l');
    const kena = [...document.querySelectorAll('.hm-l')].some((l) => { const q = l.getBoundingClientRect(); return a.left < q.right && q.left < a.right && a.top < q.bottom && q.top < a.bottom; });
    return [+(innerHeight > innerWidth ? (a.left + a.right - innerWidth) / 2 : L ? a.left - v.left : v.right - a.right).toFixed(1), /* D-115: layar potret = di tengah */ Math.round(a.top), Math.round(innerHeight - a.bottom), kena];
  }, i)); }
  check(`${n}: foto sejajar tepi isi navbar (layar potret: di tengah, D-115), utuh, tidak menyentuh kalimat`, r.every(([d, t, u, k]) => Math.abs(d) < 1 && t >= 0 && u >= 0 && !k), r); await p.close();
}
if (on('berat')) for (const n of Object.keys(VP)) { // berat gambar section, dan tidak diunduh di Hero
  const p = await open(b, VP[n], { errors, tag: n }); await wait(2500);
  const kb = () => p.evaluate(() => { const r = performance.getEntriesByType('resource').filter((x) => x.name.includes('/img/human/')); return [r.length, Math.round(r.reduce((s, x) => s + x.encodedBodySize, 0) / 1024)]; });
  const a = await kb(); await p.evaluate(() => scrollTo({ top: __story.posOf(__story.f0 + .3), behavior: 'instant' })); await wait(1200); const d = await kb();
  await jump(p, 1); await wait(2000); const c = await kb();
  info['berat-' + n] = { hero: a, formulaDiam: d, human: c }; check(`${n}: gambar dimuat malas, anggaran`, !a[0] && !d[0] && c[0] === 9 && c[1] <= (VP[n].w < 600 ? 350 : 700), info['berat-' + n]); await p.close();
}
if (on('frame')) for (const [n, cpu] of [['d1440', 1], ['d1440', 4], ['p390', 1], ['p390', 4]]) {
  const p = await open(b, VP[n], { errors, tag: n }), c = await p.createCDPSession(); await wait(600); await jump(p, 1); await wait(2500);
  if (cpu > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  const r = await p.evaluate(async () => {
    const lt = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => lt.push(Math.round(e.duration)))).observe({ type: 'longtask' });
    const cls = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => cls.push(e.value))).observe({ type: 'layout-shift' });
    const a = __human.posOf(1), z = __human.posOf(__human.len + 1.6), T = 9000, d = []; let was;
    await new Promise((res) => { const t0 = performance.now(); const f = (t) => { if (was) d.push(t - was); was = t; const k = (t - t0) / T; scrollTo({ top: a + (z - a) * Math.max(0, Math.min(1, k)), behavior: 'instant' }); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
    d.sort((x, y) => x - y); const q = (x) => +d[Math.floor(d.length * x)].toFixed(1);
    return { frame: d.length, median: q(.5), p95: q(.95), p99: q(.99), maks: +d.at(-1).toFixed(1), lewat33: d.filter((x) => x > 33.4).length, tugasPanjang: lt, cls: +cls.reduce((s, v) => s + v, 0).toFixed(4) };
  });
  info[`frame-${n}-${cpu}x`] = r; check(`${n}: frame saat scrub, CPU ${cpu}×`, r.p95 < (cpu > 1 ? 34 : 20) && r.tugasPanjang.length === 0 && r.cls <= .05, r); await p.close();
}
if (on('strip')) for (const n of ['d1440', 'p390']) { // strip gerak: 24 frame merata, direkam saat scroll halus
  const p = await open(b, VP[n], { errors, tag: n }); await wait(600); await jump(p, 1); await wait(1800);
  const run = () => p.evaluate(() => new Promise((res) => { const a = __human.posOf(1), z = __human.posOf(__human.len + 1.6), T = 14000, t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / T); scrollTo({ top: a + (z - a) * Math.max(0, k), behavior: 'instant' }); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); }));
  const fr = await record(p, run, { w: n[0] === 'p' ? 390 : 960, q: 88 }), N = 24, pick = Array.from({ length: N }, (_, i) => fr[Math.round(i * (fr.length - 1) / (N - 1))]);
  await sheet(pick.map((f) => f.data), `${OUT}/strip-${n}.webp`, { w: n[0] === 'p' ? 200 : 400, cols: n[0] === 'p' ? 12 : 6 });
  // selisih antarframe per 16,7 ms: perekam kadang melewatkan satu frame, jadi dua langkah tercatat sebagai satu
  const d = await diffs(fr), v = d.map((x, i) => i ? x.d / Math.max(1, (x.t - d[i - 1].t) / 16.7) : 0), j = v.indexOf(Math.max(...v));
  info['lompatan-' + n] = { frame: fr.length, maksPer16ms: +v[j].toFixed(2), sekitar: v.slice(Math.max(0, j - 2), j + 3).map((x) => +x.toFixed(1)), jarakFrameTerlama: Math.max(...d.map((x, i) => i ? x.t - d[i - 1].t : 0)) };
  check(`${n}: tidak ada frame melompat`, v[j] < 15, info['lompatan-' + n]);
  await p.close();
}
check('console tanpa galat', errors.length === 0, errors.slice(0, 5));
await writeFile(`${OUT}/check${only ? '-' + only.replace(/,/g, '-') : ''}.json`, JSON.stringify({ lulus: checks.filter((c) => c.ok).length, dari: checks.length, checks, info, errors }, null, 1));
console.log(`${checks.filter((c) => c.ok).length}/${checks.length}`); await b.close();
