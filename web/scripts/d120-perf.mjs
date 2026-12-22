// D-120 (L-32): beban scroll di HP per section, dari Hero sampai footer. 412×915, DPR 2,625, sentuh, CPU 6× lebih lambat.
//   node scripts/d120-perf.mjs [putaran] [url sebelum] [url sesudah]     membandingkan dua build bergantian (sebelum, sesudah, sesudah, sebelum, …)
//   ONLY=1 node scripts/d120-perf.mjs 1 http://localhost:4173/           satu build
// Gulir memakai usapan sentuh sungguhan (Input.synthesizeScrollGesture), kecepatan tetap, lalu satu kali cepat dari puncak.
// Trace dikirim langsung ke memori dan disaring di sini: tidak ada berkas trace di disk.
// Batas: GPU dan pendekode video milik Mac. Yang bisa dibandingkan: kerja main thread, jumlah raster, piksel kanvas dan video, dan jeda.
import { writeFile } from 'node:fs/promises';
import os from 'node:os';
import { launch, wait } from './d092-lib.mjs';

const N = +(process.argv[2] || 3), URLS = [process.argv[3] || 'http://localhost:4174/', process.argv[4] || 'http://localhost:4173/'].slice(0, process.env.ONLY ? 1 : 2);
const VPT = { width: 412, height: 915, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true }, CPU = +(process.env.CPU || 6), SPEED = +(process.env.SPEED || 1000);
const SECTIONS = ['hero', 'about', 'formula', 'human', 'studio-cta', 'collection', 'karton', 'footer'];
const KEEP = new Set(['RunTask', 'FunctionCall', 'EvaluateScript', 'v8.compile', 'FireAnimationFrame', 'TimerFire', 'EventDispatch', 'Layout', 'UpdateLayoutTree', 'PrePaint', 'Paint', 'Layerize', 'Commit', 'Decode Image', 'ImageDecodeTask', 'Decode LazyPixelRef', 'RasterTask', 'GPUTask', 'ParseHTML', 'MajorGC', 'MinorGC', 'V8.GC_MARK_COMPACTOR', 'IntersectionObserverController::computeIntersections', 'RunMicrotasks', 'thread_name']);
const pct = (a, p) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(1); };
const med = (a) => pct(a, .5);

/** dipasang sebelum skrip halaman: frame rAF per section, dan lama panggilan yang memblokir (WebGL, video, decode) */
function probe() {
  const P = (window.__p = { on: false, f: [], slow: [], mb: 0 });
  P.sec = () => {
    const S = window.__story, H = window.__human, O = window.__outro; if (!S) return 'hero';
    if (O && O.pinned && O.goal > 0) return O.p > .6 ? 'footer' : O.p > .06 ? 'karton' : 'collection';
    const c = document.getElementById('collection').getBoundingClientRect().top; if (c < innerHeight) return 'collection';
    if (S.lit) return H.t >= H.full - .02 ? 'studio-cta' : 'human';
    return S.s >= S.f0 - .8 ? 'formula' : S.s > 1 ? 'about' : 'hero';
  };
  let last = 0; const tick = (t) => { if (P.on) { const c = [...document.querySelectorAll('canvas')].reduce((n, e) => n + (e.matches('.stage3d,.ot-gl') && e.isConnected ? e.width * e.height : 0), 0); if (!P.live && window.__outro?.live) P.live = P.sec(); if (last) P.f.push([t, t - last, P.sec(), c]); last = t; } else last = 0; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  const wrap = (o, k) => { const f = o[k]; if (!f) return; o[k] = function (...a) { const t = performance.now(), r = f.apply(this, a), d = performance.now() - t; if (P.on && d > 4) P.slow.push([t, +d.toFixed(1), k]); return r; }; };
  for (const k of ['linkProgram', 'compileShader', 'getProgramParameter', 'getShaderParameter', 'getProgramInfoLog', 'getShaderInfoLog', 'texImage2D', 'texSubImage2D', 'generateMipmap', 'readPixels', 'bufferData', 'drawElements', 'getUniformLocation', 'getActiveUniform']) wrap(WebGL2RenderingContext.prototype, k);
  wrap(HTMLCanvasElement.prototype, 'getContext'); wrap(HTMLMediaElement.prototype, 'play'); wrap(HTMLMediaElement.prototype, 'load');
}

/** STACK=1: siapa yang memaksa layout/style (nama fungsi; pakai build tanpa minify: npx vite build --minify false) */
const stackOf = (e) => { const s = process.env.STACK && (e.args?.beginData?.stackTrace || e.args?.data?.stackTrace); return s?.length ? s.slice(0, 3).map((q) => `${q.functionName || '?'}:${q.lineNumber}`).join('<') : ''; };
const MODES = (process.env.MODES || 'biasa,cepat').split(',');

async function trace(c) {
  const ev = []; const on = (m) => { for (const e of m.value) if (KEEP.has(e.name)) ev.push({ n: e.name, ph: e.ph, ts: e.ts / 1000, d: (e.dur || 0) / 1000, c: (e.tdur ?? e.dur ?? 0) / 1000, p: e.pid, t: e.tid, src: e.n === 'x' ? '' : e.args?.src_func, a: e.name === 'thread_name' ? e.args?.name : stackOf(e) || e.args?.data?.functionName || e.args?.data?.type || e.args?.data?.url?.split('/').pop() || '' }); };
  c.on('Tracing.dataCollected', on);
  await c.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { recordMode: 'recordContinuously', includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'v8', 'blink.user_timing', 'cc', ...(process.env.STACK ? ['disabled-by-default-devtools.timeline.stack'] : [])], excludedCategories: ['*'] } });
  return async () => { const done = new Promise((r) => c.once('Tracing.tracingComplete', r)); await c.send('Tracing.end'); await done; c.off('Tracing.dataCollected', on); return ev; };
}

// mesin yang sibuk merusak ukuran: tunggu sampai CPU cukup kosong (paling lama 2 menit), dan catat sisa CPU selama putaran
const cpu = () => os.cpus().reduce((a, c) => { const t = c.times; a[0] += t.idle; a[1] += t.idle + t.user + t.sys + t.nice; return a; }, [0, 0]);
const idle = (a, b) => Math.round(100 * (b[0] - a[0]) / (b[1] - a[1]));
async function calm() { for (let i = 0; i < 40; i++) { const a = cpu(); await wait(3000); if (idle(a, cpu()) >= 70) return; } console.log('mesin tetap sibuk'); }

async function run(url) {
  await calm(); const c0 = cpu();
  const b = await launch(), p = await b.newPage(), c = await p.createCDPSession();
  let bytes = 0; const files = {}; const net = await p.createCDPSession(); await net.send('Network.enable'); const urls = new Map();
  net.on('Network.responseReceived', (e) => urls.set(e.requestId, e.response.url)); net.on('Network.dataReceived', (e) => { const k = e.encodedDataLength || 0; bytes += k; const u = urls.get(e.requestId)?.replace(url, ''); files[u] = (files[u] || 0) + k; });
  await p.setViewport(VPT); await p.evaluateOnNewDocument(probe);
  await p.evaluateOnNewDocument(() => { try { localStorage.setItem('luma-theme', 'light'); } catch { /* */ } });
  await c.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await p.goto(`${url}?intro=0`, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__outro || window.__story, { timeout: 60000 });
  await p.waitForFunction(() => window.__h3d?.marks.all || window.__h3d?.state === 'still', { timeout: 60000 }).catch(() => {});
  await wait(3000);
  const out = {};
  for (const [mode, speed] of [['biasa', SPEED], ['cepat', 5000]].filter(([m]) => MODES.includes(m))) {
    if (mode === 'cepat') { await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await wait(4000); }
    const stop = await trace(c);
    // waktu halaman ↔ waktu trace: performance.timeOrigin dipasangkan lewat jam monotonik yang sama (performance.mark)
    await p.evaluate(() => { __p.f = []; __p.slow = []; __p.on = true; });
    const t0 = await p.evaluate(() => performance.now()), mono = (await c.send('Performance.enable'), (await c.send('Performance.getMetrics')).metrics.find((m) => m.name === 'Timestamp').value * 1000), t1 = await p.evaluate(() => performance.now()), off = mono - (t0 + t1) / 2;
    const t = Date.now();
    for (let n = 0; n < 90 && Date.now() - t < 110000; n++) {
      const end = await p.evaluate(() => scrollY >= document.documentElement.scrollHeight - innerHeight - 2); if (end) break;
      await c.send('Input.synthesizeScrollGesture', { x: 206, y: 720, yDistance: mode === 'cepat' ? -1800 : -560, speed, gestureSourceType: 'touch', preventFling: mode !== 'cepat' });
      await wait(mode === 'cepat' ? 120 : 260);
    }
    await wait(1200);
    const rec = await p.evaluate(() => { __p.on = false; return { f: __p.f, slow: __p.slow, end: scrollY, max: document.documentElement.scrollHeight - innerHeight, h3d: window.__h3d?.state, live: window.__p.live || false, fb: document.getElementById('story').dataset.fallback || '' }; });
    out[mode] = digest(await stop(), rec, off); Object.assign(out[mode], { sampai: `${Math.round(rec.end)}/${rec.max}`, h3d: rec.h3d, set3d: rec.live, gambarDiam: rec.fb });
  }
  out.kb = Math.round(bytes / 1024); out.files = Object.entries(files).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, Math.round(v / 1024)]);
  if (process.env.LAYERS !== '0') out.layers = await layers(p, c);
  await b.close(); out.sisaCpu = idle(c0, cpu());
  return out;
}

function digest(ev, rec, off) {
  // main thread halaman = CrRendererMain dengan peristiwa terbanyak
  const mains = ev.filter((e) => e.n === 'thread_name' && e.a === 'CrRendererMain'), cnt = (m) => ev.reduce((n, e) => n + (e.p === m.p && e.t === m.t), 0), m = mains.sort((a, b) => cnt(b) - cnt(a))[0];
  const names = Object.fromEntries(ev.filter((e) => e.n === 'thread_name').map((e) => [`${e.p}/${e.t}`, e.a]));
  const X = ev.filter((e) => e.ph === 'X').map((e) => ({ ...e, ts: e.ts - off })), M = X.filter((e) => e.p === m.p && e.t === m.t).sort((a, b) => a.ts - b.ts), F = rec.f;
  const at = (t) => { let lo = 0, hi = F.length - 1; while (lo < hi) { const k = (lo + hi) >> 1; if (F[k][0] < t) lo = k + 1; else hi = k; } return F[lo]?.[2]; };
  const t0 = F[0][0] - F[0][1], t1 = F[F.length - 1][0], S = Object.fromEntries(SECTIONS.map((k) => [k, { ms: [], busy: 0, script: 0, layout: 0, paint: 0, raster: 0, nraster: 0, gpu: 0, mpx: [], long: [] }]));
  for (const f of F) { S[f[2]].ms.push(f[1]); S[f[2]].mpx.push(f[3] / 1e6); }
  for (const e of X) {
    if (e.ts < t0 || e.ts > t1) continue; const s = S[at(e.ts)]; if (!s) continue;
    if (e.n === 'RasterTask') { s.raster += e.d; s.nraster++; } else if (e.n === 'GPUTask') s.gpu += e.d;
    if (e.p !== m.p || e.t !== m.t) continue;
    if (e.n === 'RunTask') { s.busy += e.d; } else if (e.n === 'UpdateLayoutTree' || e.n === 'Layout') s.layout += e.d; else if (['PrePaint', 'Paint', 'Layerize', 'Commit'].includes(e.n)) s.paint += e.d; else if (['FireAnimationFrame', 'EventDispatch', 'TimerFire', 'FunctionCall', 'RunMicrotasks'].includes(e.n)) s.script += e.n === 'FireAnimationFrame' ? e.d : 0;
    if (e.n === 'RunTask' && e.d > 50) {
      const kids = {}; for (const k of M) { if (k.ts > e.ts + e.d) break; if (k.ts >= e.ts && k.n !== 'RunTask' && k.ts + k.d <= e.ts + e.d + .1) { const q = k.n + (k.a ? `:${k.a}` : ''); kids[q] = (kids[q] || 0) + k.d; } }
      for (const [t, d, k] of rec.slow) if (t >= e.ts - 1 && t < e.ts + e.d) kids[`»${k}`] = (kids[`»${k}`] || 0) + d;
      s.long.push({ t: Math.round(e.ts - t0), d: Math.round(e.d), c: Math.round(e.c), why: Object.entries(kids).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, v]) => `${k} ${Math.round(v)}`).join(' | ') });
    }
  }
  // jeda: frame ≥ 100 ms, dengan kerja terbesar di semua proses selama itu (GPU, raster, main thread)
  for (const f of F) if (f[1] >= 100) { const a = f[0] - f[1], z = f[0], w = {}; for (const e of X) if (e.ts < z && e.ts + e.d > a && !['FunctionCall', 'RunMicrotasks'].includes(e.n)) { const k = (e.p === m.p && e.t === m.t ? 'main' : names[`${e.p}/${e.t}`] || 'lain').replace(/^Cr|Main$/g, '') + ' ' + e.n + (e.d > 40 && e.src ? `(${e.src})` : ''); w[k] = (w[k] || 0) + Math.min(z, e.ts + e.d) - Math.max(a, e.ts); }
    (S[f[2]].gap ??= []).push({ t: Math.round(a - t0), d: Math.round(f[1]), why: Object.entries(w).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([k, v]) => `${k} ${Math.round(v)}`).join(' | ') + (rec.slow.filter((q) => q[0] > a - 20 && q[0] < z).map((q) => ` »${q[2]} ${q[1]}`).join('')) }); }
  const sec = {};
  for (const [k, s] of Object.entries(S)) { const n = s.ms.length; if (!n) continue; const T = s.ms.reduce((a, b) => a + b, 0) / 1000;
    sec[k] = { dtk: +T.toFixed(1), p50: pct(s.ms, .5), p75: pct(s.ms, .75), p95: pct(s.ms, .95), max: pct(s.ms, 1), sibuk: Math.round(s.busy / T), skrip: Math.round(s.script / T), layout: Math.round(s.layout / T), paint: Math.round(s.paint / T), raster: Math.round(s.raster / T), nraster: Math.round(s.nraster / T), gpu: Math.round(s.gpu / T), mpx: med(s.mpx), long: s.long, gap: s.gap || [] }; }
  return { sec, long50: Object.values(sec).reduce((n, s) => n + s.long.length, 0), long100: Object.values(sec).reduce((n, s) => n + s.long.filter((l) => l.d > 100).length, 0), cpu50: Object.values(sec).reduce((n, s) => n + s.long.filter((l) => l.c > 50).length, 0), cpu100: Object.values(sec).reduce((n, s) => n + s.long.filter((l) => l.c > 100).length, 0), maxCpu: Math.max(0, ...Object.values(sec).flatMap((s) => s.long.map((l) => l.c))), jeda100: Object.values(sec).reduce((n, s) => n + s.gap.length, 0), jeda150: Object.values(sec).reduce((n, s) => n + s.gap.filter((g) => g.d >= 150).length, 0), maxTask: Math.max(0, ...Object.values(sec).flatMap((s) => s.long.map((l) => l.d))) };
}

/** jumlah dan luas lapisan compositor saat diam di tiap section (× luas layar) */
async function layers(p, c) {
  let last = []; c.on('LayerTree.layerTreeDidChange', (e) => { if (e.layers) last = e.layers; }); await c.send('LayerTree.enable');
  const res = {}, stops = { hero: () => 0, about: () => __story.posOf(1.6), formula: () => __story.posOf(__story.f0 + .3), human: () => __human.posOf(1.5), 'studio-cta': () => __human.posOf(__human.full + .3), collection: () => __outro.posOf(0), karton: () => __outro.posOf(.45), footer: () => __outro.posOf(1) };
  for (const [k, f] of Object.entries(stops)) { await p.evaluate(`scrollTo({ top: (${f})(), behavior: 'instant' })`).catch(() => {}); await wait(2500); const d = last.filter((l) => l.drawsContent && !l.invisible); res[k] = [d.length, +(d.reduce((n, l) => n + l.width * l.height, 0) / (412 * 915)).toFixed(1)]; }
  await c.send('LayerTree.disable'); return res;
}

// Sepasang putaran sah hanya bila CPU mesin rata-rata kosong ≥ MIN% di kedua build; syaratnya tidak melihat hasil. Yang gugur dicetak dan diulang.
const all = URLS.map(() => []), MIN = +(process.env.MIN || 50); let gugur = 0;
for (let i = 0; all[0].length < N && i < N + 6; i++) { const pair = []; for (const k of (i % 2 ? [1, 0] : [0, 1]).filter((k) => k < URLS.length)) {
  const r = await run(URLS[k]); pair[k] = r;
  console.log(`putaran ${i + 1} ${URLS[k]}`, JSON.stringify(Object.fromEntries(MODES.map((m) => [m, { long50: r[m].long50, long100: r[m].long100, maks: r[m].maxTask, cpu50: r[m].cpu50, cpu100: r[m].cpu100, maksCpu: r[m].maxCpu, jeda100: r[m].jeda100, jeda150: r[m].jeda150, sampai: r[m].sampai, set3d: r[m].set3d, h3d: r[m].h3d, diam: r[m].gambarDiam }]))), `${r.kb} KB, CPU mesin kosong ${r.sisaCpu}%`);
  if (process.env.LONG) for (const m of MODES) for (const [s, v] of Object.entries(r[m].sec)) for (const l of v.long) console.log(`  ${m} ${s} @${l.t} ${l.d} ms (cpu ${l.c})  ${l.why}`);
  if (process.env.LONG) for (const m of MODES) for (const [s, v] of Object.entries(r[m].sec)) for (const l of v.gap) console.log(`  JEDA ${m} ${s} @${l.t} ${l.d} ms  ${l.why}`);
}
  if (pair.every((r) => r.sisaCpu >= MIN)) pair.forEach((r, k) => all[k].push(r)); else { gugur++; console.log(`pasangan ${i + 1} gugur: mesin sibuk`); }
}
console.log(`${all[0].length} pasangan sah, ${gugur} gugur`); if (!all[0].length) process.exit(1);
const sum = all.map((rs) => Object.fromEntries(MODES.map((m) => [m, Object.fromEntries(SECTIONS.filter((s) => rs.some((r) => r[m].sec[s])).map((s) => { const v = rs.map((r) => r[m].sec[s]).filter(Boolean), q = (k) => med(v.map((x) => x[k])); return [s, { ...Object.fromEntries(['p50', 'p75', 'p95', 'max', 'sibuk', 'skrip', 'layout', 'paint', 'raster', 'nraster', 'gpu', 'mpx'].map((k) => [k, q(k)])), long: +(v.reduce((n, x) => n + x.long.length, 0) / v.length).toFixed(1), jeda: +(v.reduce((n, x) => n + x.gap.length, 0) / v.length).toFixed(1) }]; }))])));
for (const m of MODES) { console.log(`\n${m} (median ${N} putaran; sibuk … gpu = ms per detik)`); sum.forEach((s, k) => { console.log(URLS[k]); console.table(s[m]); }); }
const per = (r, k) => JSON.stringify(Object.fromEntries(MODES.map((m) => [m, r.map((x) => x[m][k])])));
URLS.forEach((u, k) => { const r = all[k]; console.log(u, 'tugas > 50 ms per putaran', per(r, 'long50'), '> 100 ms', per(r, 'long100'), 'terpanjang', per(r, 'maxTask'), 'waktu CPU > 50', per(r, 'cpu50'), '> 100', per(r, 'cpu100'), 'terpanjang', per(r, 'maxCpu'), 'frame ≥ 100 ms', per(r, 'jeda100'), '≥ 150 ms', per(r, 'jeda150'), 'KB', JSON.stringify(r.map((x) => x.kb)), 'lapisan', JSON.stringify(r[0].layers)); });
if (process.env.OUT) await writeFile(process.env.OUT, JSON.stringify(all.map((rs, k) => ({ url: URLS[k], rs }))));
