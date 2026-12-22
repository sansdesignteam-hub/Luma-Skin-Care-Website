// D-116 L-05: waktu headline dan dok muncul sejak muat, kunjungan pertama tanpa cache (peramban baru tiap putaran). Hanya mengukur, tidak mengubah Intro.
// Pakai: BASE=https://luma.sansbrothers.com/ node scripts/d116-live-intro.mjs [putaran]
import { launch, wait, BASE } from './d092-lib.mjs';
const N = +(process.argv[2] || 3), out = [];
for (let i = 0; i < N; i++) {
  const b = await launch(), p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await p.evaluateOnNewDocument(() => {
    const T = window.__t = { head: null, dock: null, hot: null, h0: false, d0: false, o0: false };
    const op = (e) => { let o = 1; for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const c = getComputedStyle(x); o *= +c.opacity; if (c.visibility === 'hidden') return 0; } return o; };
    const tick = () => { const now = Math.round(performance.now());
      const w = document.querySelector('.rows.desk .w'), d = document.querySelector('.dock'), hot = [...document.querySelectorAll('.hot')].find((e) => getComputedStyle(e).display !== 'none');
      if (w) { const m = new DOMMatrixReadOnly(getComputedStyle(w).transform), y = Math.abs(m.m42), pw = w.parentElement.getBoundingClientRect(); T.my = Math.max(T.my || 0, y); if (T.my > 10 && T.head === null && y <= T.my / 2 && pw.height > 0) T.head = now; if (T.my > 10 && T.headDone === undefined && y < 1) T.headDone = now; }
      if (d) { const o = op(d); if (o < .1) T.d0 = true; if (T.d0 && T.dock === null && o >= .5) T.dock = now; }
      if (hot) { const o = op(hot); if (o < .1) T.o0 = true; if (T.o0 && T.hot === null && o >= .5) T.hot = now; }
      requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  await p.goto(BASE, { waitUntil: 'load' }); await wait(12000);
  out.push(await p.evaluate(() => ({ ...window.__t, introOn: document.documentElement.classList.contains('intro-on') }))); await b.close();
}
console.log(BASE, JSON.stringify(out));
for (const k of ['head', 'headDone', 'dock', 'hot']) { const v = out.map((o) => o[k]).filter((x) => x != null); console.log(k, v, 'median', v.slice().sort((a, b) => a - b)[v.length >> 1]); }
console.log('dock - headline (ms):', out.map((o) => o.dock != null && o.head != null ? o.dock - o.head : null));
