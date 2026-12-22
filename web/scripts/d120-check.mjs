// D-120 (L-32): perilaku yang tidak boleh berubah atau yang baru. node scripts/d120-check.mjs   (BASE; preview build)
//   bilah alamat Android, resolusi yang menyesuaikan diri, kerja di luar layar, Collection 3D di build produksi, dan Studio.
import { BASE, launch, open, wait } from './d092-lib.mjs';
const P = { w: 412, h: 915, dpr: 2.625, mobile: true }, D = { w: 1440, h: 900, dpr: 1 }; let bad = 0; const errors = [];
const say = (ok, t, v = '') => { if (!ok) bad++; console.log(ok ? 'LULUS' : 'GAGAL', t, v === '' ? '' : JSON.stringify(v)); };
const to = (p, f) => p.evaluate(`scrollTo({ top: (${f})(), behavior: 'instant' })`);
const live = (p) => p.waitForFunction(() => window.__outro?.live, { timeout: 40000 }).then(() => true, () => false);
const vp = (p, h) => p.setViewport({ width: P.w, height: h, deviceScaleFactor: P.dpr, isMobile: true, hasTouch: true });
const b = await launch();

async function phone() {
  const p = await open(b, P, { errors, tag: 'hp' });
  await p.waitForFunction(() => window.__h3d?.marks.all, { timeout: 40000 }); await wait(1200);
  // bilah alamat: tinggi 915 ↔ 859 di tiap section. Letak scroll, panjang halaman, dan ukuran kanvas Hero tidak berubah
  const at = { hero: '() => 0', formula: '() => __story.posOf(__story.f0 + 1)', human: '() => __human.posOf(1.5)' };
  const see = () => p.evaluate(() => ({ y: Math.round(scrollY), max: document.documentElement.scrollHeight, w: document.querySelector('canvas.stage3d')?.width, hh: document.querySelector('canvas.stage3d')?.height, pos: +window.__story.pos.toFixed(3) }));
  for (const [k, f] of Object.entries(at)) {
    await to(p, f); await wait(1800); const a = await see(); await vp(p, 859); await wait(700); const c = await see(); await vp(p, 915); await wait(700); const d = await see();
    say(Math.abs(a.y - c.y) <= 1 && Math.abs(a.y - d.y) <= 1 && a.hh === c.hh && a.w === c.w && Math.abs(a.pos - c.pos) < .02, `bilah alamat, ${k}: tidak melompat`, [a, c]);
  }
  // Hero di luar layar: tidak ada gambar WebGL maupun video yang berjalan
  await to(p, '() => __human.posOf(1.5)'); await wait(2500);
  const n = await p.evaluate(async () => { const q = WebGL2RenderingContext.prototype, k = 'drawElements', f = q[k]; let n = 0; q[k] = function (...a) { if (this.canvas.matches?.('.stage3d')) n++; return f.apply(this, a); }; await new Promise((r) => setTimeout(r, 1500)); q[k] = f; return { n, main: [...document.querySelectorAll('video')].filter((v) => !v.paused).length, anim: document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.animationName || a.id || a.effect?.target?.className) }; });
  say(n.n === 0 && n.main === 0, 'Hero dan video formula berhenti di luar layar', n);
  await to(p, '() => __human.posOf(__human.full)'); say(await live(p), 'Collection 3D tampil di HP (build produksi)');
  await to(p, '() => __outro.posOf(.5)'); await wait(1500);
  say(await p.evaluate(() => window.__outro.idle && window.__outro.ratio === 2), 'karton diam: gambar 2×, jam berhenti', await p.evaluate(() => [window.__outro.idle, window.__outro.ratio]));
  await to(p, '() => __human.posOf(__human.full + .3)'); await wait(1200); await p.evaluate(() => document.querySelector('.studio-btn').click()); await wait(3500);
  say(await p.evaluate(() => !!document.querySelector('.studio.show') && getComputedStyle(document.querySelector('.studio')).contentVisibility !== 'hidden'), 'Studio terbuka di HP'); await p.screenshot({ path: '/tmp/d120-studio-hp.png' });
  await p.close();
}
async function slow() { // perangkat lambat: frame saat digulir > 24 ms, jadi rasio turun bertahap, tidak pernah naik lagi, dan gambar diam tetap tajam
  const p = await open(b, P, { errors, tag: 'lambat' }); await p.waitForFunction(() => window.__human, { timeout: 20000 });
  await to(p, '() => __human.posOf(__human.full)'); say(await live(p), 'HP lambat: 3D tampil');
  const r = await p.evaluate(async () => {
    const O = window.__outro, seen = [], raf = () => new Promise((r) => requestAnimationFrame(r)); const pass = async (hold) => { for (let i = 0; i < 260; i++) { scrollTo({ top: O.posOf(.15 + .7 * i / 260), behavior: 'instant' }); if (hold) { const t = performance.now(); while (performance.now() - t < 30); } await raf(); if (O.ratio !== seen.at(-1)) seen.push(O.ratio); } };
    await pass(false); const cepat = [...seen]; seen.length = 0; await pass(true); const lambat = [...seen]; seen.length = 0; await pass(false); return { cepat, lambat, lagi: [...seen] };
  });
  await wait(1500); const still = await p.evaluate(() => window.__outro.ratio);
  say(r.cepat.every((x) => x >= 1.5) && r.lambat.filter((x) => x < 2).join() === '1.5,1.25,1' && r.lagi.filter((x) => x < 2).join() === '1' && still === 2, 'resolusi saat bergerak 1,5 → 1,25 → 1, tidak naik lagi, diam tetap 2', { ...r, still });
  await p.close();
}
async function desktop() {
  const p = await open(b, D, { errors, tag: 'desktop' }); await p.waitForFunction(() => window.__human && window.__h3d?.marks.all, { timeout: 40000 });
  await to(p, '() => __human.posOf(__human.full)'); say(await live(p), 'Collection 3D tampil di desktop');
  await to(p, '() => __human.posOf(__human.full + .3)'); await wait(1200); await p.evaluate(() => document.querySelector('.studio-btn').click()); await wait(3500);
  say(await p.evaluate(() => !!document.querySelector('.studio.show')), 'Studio terbuka di desktop'); await p.screenshot({ path: '/tmp/d120-studio-d.png' }); await p.close();
}
for (const f of [phone, slow, desktop].filter((f) => !process.env.V || f.name === process.env.V)) await f().catch((e) => say(false, f.name, String(e)));
say(!errors.length, 'tidak ada galat konsol', errors.slice(0, 5));
await b.close(); console.log(bad ? `${bad} GAGAL` : 'semua lulus', BASE); process.exit(bad ? 1 : 0);
