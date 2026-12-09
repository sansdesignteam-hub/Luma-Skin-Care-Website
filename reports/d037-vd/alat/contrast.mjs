// Kontras teks terhadap latar sebenarnya (termasuk gambar). Per teks: persentil ke-5 (kasus terburuk) dan median.
// Latar diambil dari screenshot dengan teks transparan; untuk judul yang sengaja di belakang produk, produk disembunyikan.
import puppeteer from 'puppeteer-core'; import sharp from 'sharp'; import path from 'path';
const R = '/Users/zaimmaulana/Orca/workspaces/Luma/visual/design/f2/r2/';
const frames = [['siang/hero.html?p=cleanser', 1440, 900], ['siang/hero.html?p=serum', 1440, 900], ['siang/hero-mobile.html?p=cleanser', 390, 844], ['siang/treat.html', 1440, 900],
  ['malam/hero.html?p=cleanser', 1440, 900], ['malam/hero.html?p=serum', 1440, 900], ['malam/hero-mobile.html?p=cleanser', 390, 844], ['malam/treat.html', 1440, 900]];
const lin = c => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }, L = (r, g, b) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files', '--force-color-profile=srgb'] });
let fails = 0;
for (const [f, w, h] of frames) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  const [file, q] = f.split('?'); await p.goto('file://' + path.resolve(R + file) + (q ? '?' + q : ''), { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await new Promise(r => setTimeout(r, 300));
  const items = await p.evaluate((W, H) => { const o = []; const tw = document.createTreeWalker(document.querySelector('.frame'), NodeFilter.SHOW_TEXT); let n;
    while (n = tw.nextNode()) { const t = n.textContent.trim(); if (!t) continue; const el = n.parentElement, cs = getComputedStyle(el); const r = document.createRange(); r.selectNodeContents(n);
      const rects = [...r.getClientRects()].map(c => [Math.max(0, Math.floor(c.left)), Math.max(0, Math.floor(c.top)), Math.min(W, Math.ceil(c.right)), Math.min(H, Math.ceil(c.bottom))]).filter(c => c[2] > c[0] && c[3] > c[1]);
      if (!rects.length) continue; let op = 1, e = el; while (e) { op *= +getComputedStyle(e).opacity; e = e.parentElement; }
      o.push({ t: t.slice(0, 34), color: cs.color, op, size: parseFloat(cs.fontSize), weight: +cs.fontWeight, head: !!el.closest('h1,h2'), rects }); } return o; }, w, h);
  await p.addStyleTag({ content: '.frame, .frame * { color: transparent !important; } svg.lines, .hot { visibility: hidden !important }' });
  const A = await sharp(await p.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })).removeAlpha().raw().toBuffer();
  await p.addStyleTag({ content: 'img.prod, img.shadow { visibility: hidden !important }' });
  const B = await sharp(await p.screenshot({ clip: { x: 0, y: 0, width: w, height: h } })).removeAlpha().raw().toBuffer();
  console.log('\n== ' + f);
  for (const it of items) { const m = it.color.match(/[\d.]+/g).map(Number), a = (m[3] ?? 1) * it.op, buf = it.head ? B : A, cr = [];
    for (const [x0, y0, x1, y1] of it.rects) for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) { const i = (y * w + x) * 3, br = buf[i], bg = buf[i + 1], bb = buf[i + 2];
      const tr = m[0] * a + br * (1 - a), tg = m[1] * a + bg * (1 - a), tb = m[2] * a + bb * (1 - a); const l1 = L(tr, tg, tb), l2 = L(br, bg, bb); cr.push((Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05)); }
    cr.sort((x, y) => x - y); const p5 = cr[Math.floor(cr.length * .05)], med = cr[cr.length >> 1], big = it.size >= 24 || (it.size >= 18.66 && it.weight >= 700), need = big ? 3 : 4.5, ok = p5 >= need; if (!ok) fails++;
    if (!ok || process.argv[2] === '-v') console.log((ok ? 'ok  ' : 'FAIL') + ' p5 ' + p5.toFixed(2) + ' med ' + med.toFixed(2) + ' need ' + need + ' | ' + it.size + 'px | ' + it.t); }
  await p.close();
}
await b.close(); console.log('\nfails:', fails);
