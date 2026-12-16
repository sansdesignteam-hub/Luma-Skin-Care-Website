// D-112: screenshot bukti (maks. 8 JPEG ≤ 1440 px) ke reports/d112/. Butuh build baru di BASE (bawaan :4173) dan, untuk pembanding "sebelum",
// build a8b3c18 di BEFORE (bawaan :4174). Pakai: node scripts/d112-shots.mjs ../reports/d112
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { launch, open, VP, wait, wheel } from './d092-lib.mjs';

const OUT = process.argv[2] || '../reports/d112', AFTER = process.env.BASE || 'http://localhost:4173/', BEFORE = process.env.BEFORE || 'http://localhost:4174/';
await mkdir(OUT, { recursive: true });
const b = await launch();
const label = (w, h, text) => Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg"><rect width="${w}" height="${h}" fill="#3D272B"/><text x="12" y="${h * .68}" font-family="Helvetica, Arial, sans-serif" font-size="${h * .5}" fill="#F8F1E7">${text}</text></svg>`);
/** susun gambar secara vertikal (lebar sama) dengan label di atas tiap gambar */
async function stack(items, file, width = 1440) {
  const parts = []; let y = 0;
  for (const [text, buf] of items) {
    const img = await sharp(buf).resize({ width }).toBuffer(), m = await sharp(img).metadata();
    parts.push({ input: label(width, 26, text), top: y, left: 0 }); y += 26;
    parts.push({ input: img, top: y, left: 0 }); y += m.height;
  }
  await sharp({ create: { width, height: y, channels: 3, background: '#FFFFFF' } }).composite(parts).jpeg({ quality: 82 }).toFile(`${OUT}/${file}`);
}
async function side(items, file, w = 720) {
  const parts = []; let x = 0, h = 0;
  for (const [text, buf] of items) {
    const img = await sharp(buf).resize({ width: w }).toBuffer(), m = await sharp(img).metadata();
    parts.push({ input: label(w, 26, text), top: 0, left: x }); parts.push({ input: img, top: 26, left: x }); x += w; h = Math.max(h, m.height + 26);
  }
  await sharp({ create: { width: x, height: h, channels: 3, background: '#FFFFFF' } }).composite(parts).jpeg({ quality: 82 }).toFile(`${OUT}/${file}`);
}
const strip = (p, h = 96) => p.screenshot({ clip: { x: 0, y: 0, width: p.viewport().width, height: h } });

// 1. tombol Menu desktop: diam, hover (huruf bergulir), hover gelap
{
  process.env.BASE = AFTER;
  const out = [];
  for (const theme of ['light', 'dark']) {
    const p = await open(b, { ...VP.d1440, dpr: 1, mobile: false }, { theme }); await wait(1500);
    const r = await p.evaluate(() => { const e = document.querySelector('.menu-btn').getBoundingClientRect(); return { x: e.left - 30, y: 0, width: e.width + 60, height: 96 }; });
    const clip = { ...r, x: Math.max(0, r.x) };
    out.push([`Menu rest, ${theme}`, await p.screenshot({ clip })]);
    await p.hover('.menu-ic'); await wait(120); out.push([`hover +120 ms (huruf mulai bergulir), ${theme}`, await p.screenshot({ clip })]); await wait(700);
    out.push([`hover selesai, ${theme}`, await p.screenshot({ clip })]);
    await p.close();
  }
  const m = await Promise.all(out.map(async ([t, bf]) => [t, await sharp(bf).resize({ height: 192 }).toBuffer()]));
  await stack(m, 'l38-tombol-menu-desktop.jpg', 600);
}
// 2. tombol Menu HP/tablet
{
  const p1 = await open(b, VP.p390, {}), p2 = await open(b, { ...VP.t768, mobile: false }, {}); await wait(1500);
  const a = await p1.screenshot({ clip: { x: 0, y: 0, width: 390, height: 90 } }), t = await p2.screenshot({ clip: { x: 0, y: 0, width: 768, height: 90 } });
  await p1.click('.menu-btn'); await wait(1300);
  const m = await p1.screenshot();
  await side([['HP 390: hanya hamburger 40 px', await sharp(m).resize({ width: 390 }).toBuffer()]], 'l38-tombol-menu-hp.jpg', 390).catch(() => {});
  const strips = await sharp({ create: { width: 768, height: 90 * 2 + 4, channels: 3, background: '#FFFFFF' } }).composite([{ input: t, top: 0, left: 0 }, { input: a, top: 94, left: 0 }]).jpeg({ quality: 82 }).toBuffer();
  await side([['768 (pil + lingkaran) dan 390 (lingkaran)', strips], ['390: panel tumbuh dari ikon (menu terbuka)', m]], 'l38-tombol-menu-hp.jpg', 390);
  await p1.close(); await p2.close();
}
// 3. pola hover bersama: sebelum (D-110) dan sesudah (D-112)
{
  const run = async (base) => {
    process.env.BASE = base; const cells = [];
    const shot = async (p, sel, pad = 10) => { const r = await p.evaluate((s) => { const e = document.querySelector(s).getBoundingClientRect(); return { x: e.left, y: e.top, width: e.width, height: e.height }; }, sel);
      return p.screenshot({ clip: { x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad), width: r.width + pad * 2, height: r.height + pad * 2 } }); };
    const p = await open(b, { ...VP.d1440, mobile: false }, {}); await wait(1500);
    for (const [name, sel, pre] of [['panah produk Hero', '[data-step="1"]'], ['menu', '.menu-ic'], ['Meet the …', '.cta .gdot', async () => { await p.click('.hot-lead'); await wait(1300); }]]) {
      if (pre) await pre(); await p.mouse.move(3, 3); await wait(500); const a = await shot(p, sel); await p.hover(sel.includes('.cta') ? '.cta' : sel); await wait(900); cells.push([name, a, await shot(p, sel)]); await p.mouse.move(3, 3);
    }
    await p.close();
    const q = await open(b, { ...VP.d1440, mobile: false, dpr: 1 }, { query: '?intro=0#treat' }); await q.waitForFunction(() => document.querySelector('.fm.open'), { timeout: 30000 }); await wait(2500);
    for (const [name, sel] of [['panah galeri', '.fm-slot:not([hidden]) .fc-arrow.next'], ['× pop-up', '.fm-x']]) { await q.mouse.move(3, 3); await wait(500); const a = await shot(q, sel); await q.hover(sel); await wait(900); cells.push([name, a, await shot(q, sel)]); }
    await q.close(); return cells;
  };
  const rows = [];
  for (const [tag, base] of [['sebelum (a8b3c18)', BEFORE], ['sesudah', AFTER]]) {
    const cells = await run(base), size = 120, parts = [];
    let x = 0;
    for (const [name, a, h] of cells) { for (const [i, bf] of [a, h].entries()) { parts.push({ input: await sharp(bf).resize({ width: size, height: size, fit: 'contain', background: '#F8F1E7' }).png().toBuffer(), left: x + i * (size + 4), top: 0 }); } x += 2 * (size + 4) + 14; }
    rows.push([tag + ': diam | hover untuk Hero-panah, menu, Meet the, panah galeri, ×', await sharp({ create: { width: x, height: size, channels: 3, background: '#FFFFFF' }}).composite(parts).png().toBuffer()]);
  }
  await stack(rows, 'l42-hover-lingkaran.jpg', 1100);
}
// 4. L-40 sudut krem 1512×827
{
  const grab = async (base) => { process.env.BASE = base; const p = await open(b, { w: 1512, h: 827, dpr: 1 }, {}); await wait(700);
    await p.evaluate(() => { const S = window.__story; scrollTo({ top: S.posOf(S.f0 - 2.5 + 1.7 + .8 * .98), behavior: 'instant' }); }); await wait(1500);
    const c = await p.evaluate(() => document.querySelector('.f-media').style.clipPath); const s = await p.screenshot(); await p.close(); return [c, s]; };
  const [cb, sb] = await grab(BEFORE), [ca, sa] = await grab(AFTER);
  const crop = (s) => sharp(s).extract({ left: 1512 - 420, top: 0, width: 420, height: 300 }).resize({ width: 560 }).toBuffer();
  await side([[`sebelum, progres 98 %: ${cb}`, await crop(sb)], [`sesudah, progres 98 %: ${ca}`, await crop(sa)]], 'l40-sudut-adegan-formula.jpg', 560);
}
// 5. L-43 slot "A Moment to"
{
  const out = [];
  for (const [tag, base] of [['sebelum', BEFORE], ['sesudah', AFTER]]) {
    process.env.BASE = base; const p = await open(b, { ...VP.d1440, dpr: 2 }, {}); await wait(700);
    await p.evaluate(() => scrollTo({ top: __human.posOf(1), behavior: 'instant' })); await wait(1500);
    const pl = await p.evaluate(() => __human.plan);
    for (const [k, t] of [['jeda kata 1', 1 + pl.hold * .5], ['di antara kata 1 dan 2', 1 + pl.hold + pl.roll * .5]]) {
      await p.evaluate((t) => scrollTo({ top: __human.posOf(t), behavior: 'instant' }), t); await wait(900);
      const r = await p.evaluate(() => { const s = document.querySelector('.hm-slot').getBoundingClientRect(); return { x: s.left - 40, y: s.top - 24, width: s.width + 80, height: s.height + 48 }; });
      out.push([`${tag}: ${k}`, await sharp(await p.screenshot({ clip: r })).resize({ width: 520 }).toBuffer()]);
    }
    await p.close();
  }
  await side(out, 'l43-slot-a-moment-to.jpg', 520);
}
// 6. L-41: Meet the serum membuka pop-up Inside the formula (desktop)
{
  process.env.BASE = AFTER; const p = await open(b, { ...VP.d1440, dpr: 1 }, {}); await wait(1500);
  await p.click('#tab-serum'); await wait(3500); await p.click('.hot-lead'); await wait(1300);
  await p.evaluate(() => document.querySelector('.cta').click()); await p.waitForFunction(() => document.querySelector('.fm.open'), { timeout: 20000 }); await wait(2500);
  await p.screenshot({ path: `${OUT}/l41-meet-the-serum-popup.jpg`, type: 'jpeg', quality: 82 }); await p.close();
}
// 7. L-41: kartu Collection (See detail, tanpa Add to ritual) dan Studio tanpa Add this ritual
{
  process.env.BASE = AFTER; const p = await open(b, { ...VP.d1440, dpr: 1 }, {}); await wait(800);
  await p.evaluate(() => document.getElementById('collection').scrollIntoView({ behavior: 'instant' })); await p.waitForFunction(() => window.__outro, { timeout: 20000 }); await wait(1500);
  await p.evaluate(() => __outro.posOf && scrollTo({ top: __outro.posOf(0), behavior: 'instant' })); await wait(1500);
  await p.evaluate(() => document.querySelectorAll('.cc-btn')[2].click()); await wait(1800);
  const a = await p.screenshot(); await p.keyboard.press('Escape'); await wait(800);
  await p.click('.studio-btn'); await wait(3500); const s = await p.screenshot(); await p.close();
  await side([['Collection: sisi belakang kartu, "See detail" saja', a], ['Ritual Studio: tanpa "Add this ritual"', s]], 'l41-collection-dan-studio.jpg', 720);
}
// 8. L-29 hover kartu Collection
{
  process.env.BASE = AFTER; const p = await open(b, { ...VP.d1440, dpr: 1 }, {}); await wait(800);
  await p.evaluate(() => document.getElementById('collection').scrollIntoView({ behavior: 'instant' })); await p.waitForFunction(() => window.__outro, { timeout: 20000 }); await wait(800);
  await p.evaluate(() => scrollTo({ top: __outro.posOf(.3), behavior: 'instant' })); await wait(1200);
  const c = await p.evaluate(() => { const r = document.querySelectorAll('.cc-turn')[2].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .4]; });
  await p.mouse.move(c[0], 426); await wait(300);
  const tgt = await p.evaluate(() => __outro.posOf(0)), y0 = await p.evaluate(() => scrollY);
  await wheel(p, tgt - y0, { steps: 30, gap: 30 }); await wait(2500);
  await p.screenshot({ path: `${OUT}/l29-hover-kartu-collection.jpg`, type: 'jpeg', quality: 82 }); await p.close();
}
await b.close();
