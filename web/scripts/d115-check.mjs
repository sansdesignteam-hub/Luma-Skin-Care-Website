// D-115 (L-16): foto "A Moment to" di layar potret. Butuh `npm run preview`.
// Pakai: BASE=<url> [LAMA=<url build dasar>] node scripts/d115-check.mjs <out-dir>
import { mkdir, writeFile } from 'node:fs/promises';
import { launch, open, VP, wait, sheet } from './d092-lib.mjs';
const OUT = process.argv[2], LAMA = process.env.LAMA; await mkdir(OUT, { recursive: true });
const b = await launch(), errors = [], checks = [], info = {};
const check = (n, ok, d) => { checks.push({ n, ok: !!ok, d }); console.log(ok ? 'lulus' : 'GAGAL', n, d === undefined ? '' : JSON.stringify(d)); };
const raf = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

/** di halaman: kotak yang terlihat (dipotong ruang foto dan layar) dan irisannya dengan tiap baris kalimat */
const probe = () => {
  window.__m = () => {
    const stage = document.querySelector('.hm-stage'), W = stage.clientWidth, H = innerHeight, back = document.querySelector('.hm-back');
    const cut = parseFloat(/inset\(([\d.]+)px/.exec(back.style.clipPath)?.[1] ?? 0);
    const linesEl = document.querySelector('.hm-lines'), textOn = getComputedStyle(linesEl).visibility !== 'hidden';
    const L = [...document.querySelectorAll('.hm-l')].map((e) => ({ r: e.getBoundingClientRect(), o: +getComputedStyle(e).opacity })).filter((l) => textOn && l.o > .01).map((l) => l.r);
    const objs = [...document.querySelectorAll('.hm-ph, .hm-sm')].map((e) => {
      const r = e.getBoundingClientRect(), s = getComputedStyle(e), o = +s.opacity * +getComputedStyle(back).opacity;
      return { k: (e.classList.contains('hm-ph') ? 'ph-' : 'sm-') + e.dataset.w, on: s.visibility === 'visible' && o > .01, o: +o.toFixed(3), l: r.left, r: r.right, t: r.top, b: r.bottom, vt: Math.max(r.top, cut), vb: Math.min(r.bottom, H) };
    });
    const p = document.querySelector('.hm-portrait'), pr = p.getBoundingClientRect(), m = /inset\(([\d.]+)px(?: ([\d.]+)px)?(?: ([\d.]+)px)?/.exec(p.style.clipPath);
    if (getComputedStyle(p).visibility === 'visible' && m) objs.push({ k: 'potret', on: true, o: 1, l: +m[2], r: W - m[2], t: pr.top + +m[1], b: pr.bottom - m[3], vt: pr.top + +m[1], vb: Math.min(H, pr.bottom - m[3]) });
    const hit = [];
    for (const x of objs) if (x.on && x.vb > x.vt) L.forEach((l, i) => { const w = Math.min(x.r, l.right) - Math.max(x.l, l.left), h = Math.min(x.vb, l.bottom) - Math.max(x.vt, l.top); if (w > .5 && h > .5) hit.push({ k: x.k, line: i, w: Math.round(w), h: Math.round(h) }); });
    const slot = document.querySelector('.hm-slot').getBoundingClientRect();
    const word = [...document.querySelectorAll('.hm-w')].filter((w) => getComputedStyle(w).visibility === 'visible' && Math.abs(w.getBoundingClientRect().top - slot.top) < 2).map((w) => w.textContent);
    return { W, H, cut, textTop: L.length ? L[0].top : null, textBottom: L.length ? L.at(-1).bottom : null, objs, hit, word };
  };
};
const at = (p, t) => p.evaluate(async (t, raf) => { scrollTo({ top: __human.posOf(t), behavior: 'instant' }); await new Promise((r) => setTimeout(r, 40)); for (let i = 0; i < 120; i++) { await new Promise((r) => requestAnimationFrame(r)); if (i > 2 && Math.abs(__human.t - __human.pos) < .00005 && Math.abs(__human.t - t) < .003) break; } await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); return { t: +__human.t.toFixed(3), ...__m() }; }, t);

const VPS = { p360: { w: 360, h: 740, dpr: 2, mobile: true }, p390: VP.p390, t768: VP.t768 };
const ID = ['cleanser', 'toner', 'serum', 'moisturizer'], WORD = ['Cleanse', 'Prep', 'Treat', 'Moisturize'];
for (const [n, vp] of Object.entries(VPS)) {
  const p = await open(b, vp, { errors, tag: n }); await p.evaluate(probe);
  // kemunculan (berjalan dengan waktu): rekam tiap frame
  const enter = await p.evaluate(async () => { scrollTo({ top: __human.posOf(1), behavior: 'instant' }); const rows = [], start = performance.now(); while (performance.now() - start < 7000) { await new Promise((r) => requestAnimationFrame(r)); if (__human.lit) { const m = __m(); rows.push({ hit: m.hit, top: m.textTop, p: __human.enter.progress() }); if (__human.enter.progress() === 1) break; } } return rows; });
  const tops = enter.filter((r) => r.p > .25 && r.top !== null).map((r) => r.top), jump = Math.max(0, ...tops.slice(1).map((v, i) => Math.abs(v - tops[i])));
  check(`${n}: saat muncul, tanpa irisan foto/olesan dengan kalimat`, enter.length > 20 && enter.every((r) => !r.hit.length), { frame: enter.length, hit: enter.find((r) => r.hit.length)?.hit });
  check(`${n}: kalimat naik ke atas tanpa lompat (langkah maks per frame px)`, tops[0] - tops.at(-1) > 40 && jump < (tops[0] - tops.at(-1)) * .15, { dari: Math.round(tops[0]), ke: Math.round(tops.at(-1)), maks: +jump.toFixed(1) });
  await wait(300);
  const P = await p.evaluate(() => __human.plan), st = P.hold + P.roll, r0 = 1 + 4 * P.hold + 3 * P.roll, r1 = r0 + P.rise;
  const T = Array.from({ length: 61 }, (_, i) => +(1 + (r1 - 1) * i / 60).toFixed(3));
  const fwd = []; for (const t of T) fwd.push(await at(p, t));
  const bwd = []; for (const t of [...T].reverse()) bwd.unshift(await at(p, t));
  const bad = [...fwd, ...bwd].filter((s) => s.hit.length);
  check(`${n}: irisan dengan tiap baris kalimat = 0 (${T.length} letak, maju dan mundur)`, !bad.length, { gagal: bad.length, contoh: bad.slice(0, 2).map((s) => ({ t: s.t, hit: s.hit })) });
  const out = [...fwd, ...bwd].flatMap((s) => s.objs.filter((o) => o.on && o.k.startsWith('sm-') && (o.l < 0 || o.r > s.W)).map((o) => ({ t: s.t, ...o })));
  const minEdge = Math.min(...fwd.flatMap((s) => s.objs.filter((o) => o.on && o.k.startsWith('sm-')).map((o) => Math.min(o.l, s.W - o.r))));
  check(`${n}: olesan di dalam lebar layar (jarak tepi terkecil px)`, !out.length, { min: +minEdge.toFixed(1), gagal: out.length });
  const rest = [];
  for (let i = 0; i < 4; i++) {
    const s = await at(p, +(1 + P.hold / 2 + i * st).toFixed(3)), on = s.objs.filter((o) => o.on), ph = on.find((o) => o.k === `ph-${ID[i]}`), sm = on.find((o) => o.k === `sm-${ID[i]}`);
    rest.push({ kata: s.word.join(), tampil: on.map((o) => o.k), o: ph?.o, pusat: ph && +((ph.l + ph.r) / 2 - s.W / 2).toFixed(1), foto: ph && [Math.round(ph.r - ph.l), Math.round(ph.b - ph.t)], utuh: !!(ph && sm) && ph.t >= s.cut - .5 && ph.b <= s.H && sm.t >= s.cut - .5 && sm.b <= s.H, jarak: ph && Math.round(Math.min(ph.t, sm?.t) - s.textBottom), ok: s.word.join() === WORD[i] && on.length === 2 && ph?.o > .99 });
  }
  check(`${n}: foto yang tampil sesuai kata pil, satu per kata, opacity 1, di tengah`, rest.every((r) => r.ok && Math.abs(r.pusat) < 1), rest);
  check(`${n}: saat diam, foto dan olesan utuh di ruang bawah`, rest.every((r) => r.utuh), rest.map((r) => r.jarak));
  const key = (s) => s.objs.filter((o) => o.on).map((o) => [o.k, o.o, o.l, o.t].map((v) => typeof v === 'number' ? Math.round(v) : v).join(':')).join('|') + s.word;
  const same = (x, y) => x.word.join() === y.word.join() && x.objs.every((o, j) => { const q = y.objs[j]; return o.k === q?.k && o.on === q.on && (!o.on || (Math.abs(o.o - q.o) < .03 && Math.abs(o.l - q.l) <= 4 && Math.abs(o.t - q.t) <= 4)); });
  const diff = T.map((t, i) => ({ t, ok: same(fwd[i], bwd[i]), a: key(fwd[i]), b: key(bwd[i]) })).filter((q) => !q.ok);
  check(`${n}: maju dan mundur sama (toleransi 4 px)`, !diff.length, { beda: diff.length, contoh: diff.slice(0, 2) });
  const gone = await at(p, +(r0 + .11).toFixed(3));
  check(`${n}: potret naik sesudah foto Moisturize pergi`, !gone.objs.some((o) => o.on && o.k !== 'potret'), gone.objs.filter((o) => o.on).map((o) => o.k));
  const full = await at(p, +(r1 + P.grow + .2).toFixed(3));
  check(`${n}: sesudah membesar: potret selayar penuh, kalimat tersembunyi`, full.textTop === null && await p.evaluate(() => document.querySelector('.hm-portrait').style.clipPath === 'none'));
  // lembar kontak
  const steps = [['1-cleanse', 1 + P.hold / 2], ['2-gulir', 1 + P.hold + P.roll / 2], ['3-prep', 1 + P.hold / 2 + st], ['4-treat', 1 + P.hold / 2 + 2 * st], ['5-moisturize', 1 + P.hold / 2 + 3 * st], ['6-potret-naik', r0 + P.rise * .4], ['7-potret', r1], ['8-membesar', r1 + P.grow * .55], ['9-penuh', r1 + P.grow + .4]];
  if (n !== 'p360') { const im = []; for (const [, t] of steps) { await at(p, +t.toFixed(3)); await wait(700); im.push(await p.screenshot()); }
    if (n === 'p390') await sheet(im, `${OUT}/lembar-p390.webp`, { w: 260, cols: 5, labels: steps.map((s) => s[0]) });
    else await (await import('sharp')).default(im[0]).webp({ quality: 74 }).toFile(`${OUT}/tablet-t768.webp`); }
  await p.close();
}
if (LAMA) { // desktop sama dengan build dasar
  const box = async (base) => { const p = await open(b, VP.d1440, { errors, tag: 'desktop', setup: base ? async (p) => { const go = p.goto.bind(p); p.goto = (u, o) => go(u.replace(/^https?:\/\/[^/]+\//, base), o); } : undefined });
    await p.evaluate(() => scrollTo({ top: __human.posOf(1), behavior: 'instant' })); await wait(4000); const r = [];
    const P = await p.evaluate(() => __human.plan), r0 = 1 + 4 * P.hold + 3 * P.roll;
    for (const t of [1.17, 1 + P.hold * 1.5 + P.roll, 1 + P.hold * 2.5 + 2 * P.roll + .15, r0 + P.rise * .5, r0 + P.rise + P.grow * .5]) { await p.evaluate((t) => scrollTo({ top: __human.posOf(t), behavior: 'instant' }), t); await wait(1500);
      r.push(await p.evaluate(() => [...document.querySelectorAll('.hm-lines, .hm-l, .hm-ph, .hm-sm, .hm-portrait, .hm-portrait img')].map((e) => { const q = e.getBoundingClientRect(), s = getComputedStyle(e); return [q.x, q.y, q.width, q.height].map((v) => Math.round(v)).join() + ` ${s.visibility} ${(+s.opacity).toFixed(2)} ${s.clipPath}`; }))); }
    await p.close(); return r; };
  const a = await box(), c = await box(LAMA), diff = a.flatMap((r, i) => r.map((v, j) => v === c[i][j] ? null : { letak: i, el: j, baru: v, dasar: c[i][j] })).filter(Boolean);
  check('1440×900: kotak elemen sama dengan build dasar di 5 letak', !diff.length, { elemen: a[0].length, beda: diff.slice(0, 3) });
}
check('console tanpa galat', !errors.length, errors.slice(0, 5));
console.log(`${checks.filter((c) => c.ok).length}/${checks.length} lulus`); await writeFile(`${OUT}/check.json`, JSON.stringify({ lulus: checks.filter((c) => c.ok).length, dari: checks.length, checks, errors }, null, 1)); await b.close();
