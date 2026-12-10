// Cek sambungan klip Intro (D-046) di browser. Butuh `npm run preview` dan CLIPS dengan klip Masuk, Putar, Keluar.
// Pakai: BASE=http://localhost:4176/ node scripts/intro-seams.mjs [--vp=1440x900,390x844] [--runs=2]
// Per display frame (requestAnimationFrame) dicatat video mana yang di atas (.on) dan frame klip terakhir yang tersaji
// (requestVideoFrameCallback: mediaTime × 30 fps). Dari situ:
//  - frame kosong: ada display frame setelah lapisan tampil yang video teratasnya belum pernah menyajikan frame;
//  - pose di sambungan: frame klip terakhir sebelum dan pertama sesudah ganti klip (Masuk 44 → Putar 0, Putar 89/0 → Keluar 0);
//  - playbackRate: kemiringan mediaTime Putar terhadap waktu setelah 100 % (harus ± 3, di HP ± 3,75: klip 1,25×, D-056);
//  - piksel: screencast CDP; di sekitar tiap sambungan kotak logo di tengah layar harus berisi logo (bukan latar polos).
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
const BASE = process.env.BASE || 'http://localhost:4173/';
const args = process.argv.slice(2);
const VPS = (args.find(a => a.startsWith('--vp='))?.slice(5) || '1440x900,390x844').split(',');
const RUNS = +(args.find(a => a.startsWith('--runs='))?.slice(7) || 2);
const FPS = 30, BG = [61, 39, 43];
const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });

async function run(vpStr, n) {
  const [w, h] = vpStr.split('x').map(Number), mobile = w < 900;
  const ctx = await b.createBrowserContext(), p = await ctx.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  const logs = [];
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()); });
  p.on('pageerror', e => logs.push(String(e)));
  await p.evaluateOnNewDocument(() => {
    const L = window.__seam = { raf: [], vf: [], cls: [], origin: performance.timeOrigin };
    document.addEventListener('DOMContentLoaded', () => {
      const intro = document.getElementById('intro'); if (!intro) return;
      const vids = [...intro.querySelectorAll('video')];
      vids.forEach(v => {
        const cb = (now, md) => { L.vf.push({ t: now, c: v.dataset.c, mt: md.mediaTime, pf: md.presentedFrames }); if (document.getElementById('intro')) v.requestVideoFrameCallback(cb); };
        v.requestVideoFrameCallback(cb);
        new MutationObserver(() => L.cls.push({ t: performance.now(), c: v.dataset.c, cls: v.className })).observe(v, { attributes: true, attributeFilter: ['class'] });
      });
      const loop = vids.find(v => v.dataset.c === 'loop');
      const tick = now => {
        const i = document.getElementById('intro');
        if (!i || i.style.display === 'none') return;
        const on = vids.filter(v => v.classList.contains('on')).map(v => v.dataset.c);
        L.raf.push({ t: now, on, lift: i.classList.contains('lift'), split: i.classList.contains('split'), rate: loop?.playbackRate });
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  });
  // screencast: frame layar nyata (komposit), dengan waktu epoch
  const cdp = await p.createCDPSession(), shots = [];
  cdp.on('Page.screencastFrame', async f => { shots.push({ t: f.metadata.timestamp * 1000, data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: w, maxHeight: h, everyNthFrame: 1 });
  await p.goto(BASE + '?intro=1', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__intro?.done != null || window.__intro?.skip != null, { timeout: 20000, polling: 50 }).catch(() => {});
  await cdp.send('Page.stopScreencast');
  const L = await p.evaluate(() => window.__seam), M = await p.evaluate(() => window.__intro);
  const jsStart = M.jsStart; // ms sejak navigasi; tanda lain relatif terhadap runIntro (≈ jsStart)
  await ctx.close();

  // urutan tampil: untuk tiap display frame, video teratas dan frame terakhir yang sudah disajikannya
  const lastVf = {}; let vi = 0;
  const vf = L.vf.sort((a, b) => a.t - b.t);
  const seq = [];
  for (const r of L.raf) {
    while (vi < vf.length && vf[vi].t <= r.t) { lastVf[vf[vi].c] = vf[vi]; vi++; }
    if (!r.lift || r.split) continue;
    const top = r.on.includes('exit') ? 'exit' : r.on.includes('loop') ? 'loop' : r.on.includes('enter') ? 'enter' : null;
    const f = top && lastVf[top];
    seq.push({ t: r.t, top, fr: f ? Math.round(f.mt * FPS) : null, rate: r.rate, nOn: r.on.length });
  }
  const blanks = seq.filter(s => !s.top || s.fr == null);
  const multi = seq.filter(s => s.nOn > 1);
  const seams = [];
  for (let i = 1; i < seq.length; i++) if (seq[i].top !== seq[i - 1].top) seams.push(i);
  const around = i => seq.slice(Math.max(0, i - 4), i + 4).map(s => `${s.top}:${s.fr}`).join(' ');
  // playbackRate: kemiringan mediaTime loop antara tanda rush dan pergantian ke Keluar (tanpa titik lingkar)
  const loopVf = vf.filter(x => x.c === 'loop');
  let rateMeas = null;
  if (M.rush != null) {
    // tanda __intro relatif terhadap runIntro; ubah ke waktu halaman lewat jsStart (performance.now saat runIntro)
    const rushT = jsStart + M.rush, exitT = jsStart + (M.clipExit ?? M.rush + 1000);
    const seg = loopVf.filter(x => x.t > rushT + 60 && x.t < exitT - 10);
    let best = [];
    for (let i = 0, cur = []; i < seg.length; i++) { if (cur.length && seg[i].mt < cur.at(-1).mt) { if (cur.length > best.length) best = cur; cur = []; } cur.push(seg[i]); if (i === seg.length - 1 && cur.length > best.length) best = cur; }
    if (best.length > 2) rateMeas = (best.at(-1).mt - best[0].mt) / ((best.at(-1).t - best[0].t) / 1000);
  }
  // piksel: tiap screencast frame dalam ±250 ms dari sambungan harus berisi logo di kotak tengah
  const seamTimes = seams.map(i => L.origin + seq[i].t);
  const box = mobile ? 70 : 90; // setengah sisi kotak tengah (px CSS)
  const pix = [];
  for (const s of shots) {
    const near = seamTimes.find(t => Math.abs(s.t - t) < 250);
    if (near == null) continue;
    const img = sharp(Buffer.from(s.data, 'base64')), meta = await img.metadata();
    const sc = meta.width / w, cx = meta.width / 2, cy = meta.height / 2, r = Math.round(box * sc);
    const { data, info } = await img.extract({ left: Math.round(cx - r), top: Math.round(cy - r), width: 2 * r, height: 2 * r }).raw().toBuffer({ resolveWithObject: true });
    let lit = 0; for (let i = 0; i < data.length; i += info.channels) if (Math.abs(data[i] - BG[0]) + Math.abs(data[i + 1] - BG[1]) + Math.abs(data[i + 2] - BG[2]) > 60) lit++;
    const seam = seamTimes.indexOf(near) + 1;
    pix.push({ seam, dt: Math.round(s.t - near), lit });
    // SAVE=<dir>: simpan frame screencast tanpa logo untuk diperiksa
    if (lit < 30 && process.env.SAVE) await sharp(Buffer.from(s.data, 'base64')).toFile(`${process.env.SAVE}/kosong-${vpStr}-run${n}-sambungan${seam}-dt${Math.round(s.t - near)}.png`);
  }
  const emptyPix = pix.filter(x => x.lit < 30);
  const ok = !blanks.length && !emptyPix.length && seams.length >= 2 && !logs.length;
  console.log(`${vpStr} run ${n}: ${ok ? 'LULUS' : 'PERIKSA'}  display frame dicatat=${seq.length}  frame kosong=${blanks.length}  >1 video .on=${multi.length}  console=${logs.length ? logs.join(' | ') : 'bersih'}`);
  seams.forEach((i, k) => console.log(`   sambungan ${k + 1} (${seq[i - 1].top} → ${seq[i].top}): ${around(i)}`));
  console.log(`   playbackRate loop setelah 100 %: diset ${seq.filter(s => s.top === 'loop').at(-1)?.rate}, terukur dari mediaTime ${rateMeas != null ? rateMeas.toFixed(2) : '-'}  (rush→Keluar ${M.clipExit != null && M.rush != null ? M.clipExit - M.rush : '-'} ms)`);
  console.log(`   screencast di ±250 ms sambungan: ${pix.length} frame, tanpa logo di kotak tengah: ${emptyPix.length}${emptyPix.length ? ' ' + JSON.stringify(emptyPix) : ''}  (piksel logo per frame min ${pix.length ? Math.min(...pix.map(x => x.lit)) : '-'})`);
  return ok;
}
let all = true;
for (const vp of VPS) for (let n = 1; n <= RUNS; n++) all = (await run(vp, n)) && all;
console.log(all ? 'Semua lulus' : 'Ada yang perlu diperiksa');
await b.close();
