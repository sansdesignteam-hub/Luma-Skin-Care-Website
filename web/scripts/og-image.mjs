// D-114: membuat public/og-image.jpg (1200×630), favicon.svg, favicon.ico (16/32/48), dan apple-touch-icon.png (180).
// Jalankan dari web/: node scripts/og-image.mjs   (butuh Google Chrome; CHROME=<path> untuk lokasi lain)
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root));
const uri = (p, type) => `data:${type};base64,${read(p).toString('base64')}`;
const out = (p, data) => writeFileSync(new URL(p, root), data);
const manifest = JSON.parse(read('src/generated/hero-manifest.json')).products;
const logo = read('../design/f2/assets/logo-espresso.svg').toString().replace(/<\?xml[^>]*>/, '');
const LEAF = logo.match(/<path d="(M234 234[^"]+)"/)[1]; // daun = path pertama logo

// Tinggi produk di situs (products.ts mob.ph, Hero HP: satu-satunya tata letak yang menampilkan semua produk utuh)
const PH = { cleanser: 415, toner: 428, serum: 424, moisturizer: 244 };
const W = 1200, H = 630, FLOOR = 522, K = 0.92, GAP = 16, RIGHT = 1134;

const items = Object.entries(PH).map(([id, ph]) => {
  const d = manifest[id].files['desktop-webp'], [x0, y0, x1, y1] = d.product_box_px;
  const s = ph * K / (y1 - y0);
  return { id, d, s, box: [x0, y0, x1, y1], w: (x1 - x0) * s };
});
let x = RIGHT - items.reduce((a, i) => a + i.w, 0) - GAP * (items.length - 1);
const products = items.map(({ id, d, s, box: [x0], w }) => {
  const top = FLOOR - d.base_centre_px[1] * s; // titik alas (tengah elips) semua produk di garis lantai yang sama
  const bottom = top + d.product_box_px[3] * s; // tepi bawah badan: bayangan kontak menempel di sini
  const html = `<i class="sh" style="left:${x - w * .1}px;top:${bottom - 11}px;width:${w * 1.2}px"></i>`
    + `<i class="sh core" style="left:${x + w * .03}px;top:${bottom - 6}px;width:${w * .94}px"></i>`
    + `<img src="${uri(`public/img/hero/${id}-${d.px[0]}.webp`, 'image/webp')}" style="left:${x - x0 * s}px;top:${top}px;width:${d.px[0] * s}px">`;
  x += w + GAP;
  return html;
}).join('');

const font = (f, file) => `@font-face{font-family:'${f}';src:url(${uri(`public/fonts/${file}`, 'font/woff2')}) format('woff2')}`;
const page = `<!doctype html><meta charset="utf-8"><style>
${font('Marcellus', 'marcellus-400.woff2')}${font('Inter', 'inter-var.woff2')}
*{margin:0;padding:0} html{background:#F8F1E7} body{width:${W}px;height:${H}px;overflow:hidden;position:relative;color:#3D272B;
background:radial-gradient(ellipse 620px 440px at 68% 42%,#FFFDF9 0%,rgba(255,253,249,0) 100%),#F8F1E7}
img{position:absolute;display:block}
.sh{position:absolute;height:20px;border-radius:50%;background:rgba(61,39,43,.16);filter:blur(9px)}
.sh.core{height:9px;background:rgba(61,39,43,.42);filter:blur(3px)}
.copy{position:absolute;left:72px;top:0;height:${H}px;display:flex;flex-direction:column;justify-content:center}
.copy svg{width:330px;height:auto;display:block}
h1{font:400 35px/1.2 Marcellus;margin-top:44px;white-space:nowrap}
p{font:400 24px/1.2 Inter;margin-top:18px;opacity:.82}
</style>${products}<div class="copy">${logo}<h1>Skincare in four steps</h1><p>Design concept</p></div>`;

const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
const tab = await browser.newPage();
await tab.setViewport({ width: W, height: H, deviceScaleFactor: 2 });
await tab.setContent(page, { waitUntil: 'load' });
await tab.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())); });
const shot = await tab.screenshot({ type: 'png' });
await sharp(shot).resize(W, H).flatten({ background: '#F8F1E7' }).toColorspace('srgb')
  .jpeg({ quality: 92, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(new URL('public/og-image.jpg', root).pathname);

// Kotak daun yang sebenarnya, untuk kanvas persegi
await tab.setContent(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${LEAF}"/></svg>`);
const b = await tab.$eval('path', (p) => { const r = p.getBBox(); return [r.x, r.y, r.width, r.height]; });
await browser.close();

const r = (v) => Math.round(v * 10) / 10;
const square = (fill) => { const s = Math.max(b[2], b[3]) / fill; return [b[0] + b[2] / 2 - s / 2, b[1] + b[3] / 2 - s / 2, s].map(r); };
const [vx, vy, vs] = square(0.94);
out('public/favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vs} ${vs}"><style>path{fill:#3D272B}@media (prefers-color-scheme:dark){path{fill:#F8F1E7}}</style><path d="${LEAF}"/></svg>\n`);

// Cadangan: daun plum di atas kotak ivory
const tile = (size, fill) => {
  const [x0, y0, s] = square(fill);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${x0} ${y0} ${s} ${s}"><rect x="${x0}" y="${y0}" width="${s}" height="${s}" fill="#F8F1E7"/><path fill="#3D272B" d="${LEAF}"/></svg>`;
  return sharp(Buffer.from(svg)).resize(size, size).flatten({ background: '#F8F1E7' }).png().toBuffer();
};
out('public/apple-touch-icon.png', await tile(180, 0.68));

const sizes = [16, 32, 48], pngs = await Promise.all(sizes.map((n) => tile(n, 0.86)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((n, i) => {
  const e = 6 + 16 * i;
  head[e] = head[e + 1] = n; head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
  head.writeUInt32LE(pngs[i].length, e + 8); head.writeUInt32LE(offset, e + 12); offset += pngs[i].length;
});
out('public/favicon.ico', Buffer.concat([head, ...pngs]));
console.log('ok');
