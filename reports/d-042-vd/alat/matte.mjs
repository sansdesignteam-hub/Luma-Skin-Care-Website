// Difference matte dari pass tanpa bayangan lantai: alpha = 1 - mean(W - B); warna = B / alpha. Keluaran WebP beralpha + bbox badan (alpha > .25).
import { createRequire } from 'module'; const sharp = createRequire('/private/tmp/claude-501/-Users-zaimmaulana-Orca-workspaces-Luma-visual/15d63f82-abf6-45e4-92dc-3463bd255ffd/scratchpad/tools/')('sharp');
const [,, dir, name, out] = process.argv, pad = 40;
const rd = async k => sharp(`${dir}/${name}-${k}.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const B = await rd('nb'), W = await rd('nw'), w = B.info.width, h = B.info.height, o = Buffer.alloc(w * h * 4);
let x0 = w, y0 = h, x1 = 0, y1 = 0, sx0 = w, sy0 = h, sx1 = 0, sy1 = 0;
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 3, j = (y * w + x) * 4;
  let a = 1 - ((W.data[i] - B.data[i]) + (W.data[i + 1] - B.data[i + 1]) + (W.data[i + 2] - B.data[i + 2])) / 765; a = Math.min(1, Math.max(0, a)); if (a < .004) a = 0;
  for (let c = 0; c < 3; c++) o[j + c] = a > .001 ? Math.min(255, Math.round(B.data[i + c] / a)) : 0; o[j + 3] = Math.round(a * 255);
  if (a > .02) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (a > .25) { if (x < sx0) sx0 = x; if (x > sx1) sx1 = x; if (y < sy0) sy0 = y; if (y > sy1) sy1 = y; } }
x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w, x1 + pad); y1 = Math.min(h, y1 + pad);
await sharp(o, { raw: { width: w, height: h, channels: 4 } }).extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).webp({ quality: 92, alphaQuality: 100 }).toFile(out);
console.log(name, JSON.stringify({ w: x1 - x0, h: y1 - y0, s: [sx0 - x0, sy0 - y0, sx1 - x0, sy1 - y0] }));
