// D-092/D-073: kontras navbar terhadap video formula, diukur dari master PNG (render final D-091) di letak teks navbar.
// Pakai: node scripts/d092-navtone.mjs [out.json]. Tiap frame kedua; potongan cover 1440×900 dan 390×844.
import sharp from 'sharp';
import { readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const SRC = process.env.LUMA_FORMULA_SRC || '/Users/zaimmaulana/orca/workspaces/Luma/_render-masters/d091-final';
const lin = (c) => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
const lum = (r, g, b) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
const INK = lum(0x3d, 0x27, 0x2b), cr = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
// kotak teks navbar [x, y, w, h] dalam piksel layar
const VIEWS = {
  desktop: { W: 1440, H: 900, boxes: { tautan: [36, 45, 222, 24], logo: [682, 24, 74, 66], kanan: [1218, 45, 186, 24] } },
  hp: { W: 390, H: 844, boxes: { logo: [174, 15, 42, 38], menu: [348, 22, 22, 24] } },
};
const out = {};
for (const [s, v] of Object.entries(VIEWS)) for (const part of ['masuk', 'putaran', 'maju']) {
  const dir = path.join(SRC, s, part), files = (await readdir(dir)).filter((f) => f.endsWith('.png')).sort(), rows = [];
  for (let i = 0; i < files.length; i += 2) {
    const img = await sharp(path.join(dir, files[i])).resize(v.W, v.H, { fit: 'cover' }).removeAlpha().raw().toBuffer();
    for (const [k, [x, y, w, h]] of Object.entries(v.boxes)) {
      const L = []; for (let b = y; b < y + h; b += 2) for (let a = x; a < x + w; a += 2) { const o = (b * v.W + a) * 3; L.push(lum(img[o], img[o + 1], img[o + 2])); }
      L.sort((a, b) => a - b);
      const lo = L[Math.floor(L.length * .05)], hi = L[Math.floor(L.length * .95)];
      rows.push({ i, k, dark: cr(lo, INK), light: cr(hi, 1) }); // terburuk: 5 % piksel tergelap untuk teks gelap, 5 % terterang untuk putih
    }
  }
  const min = (k) => rows.reduce((a, r) => r[k] < a[k] ? r : a), max = (k) => rows.reduce((a, r) => r[k] > a[k] ? r : a), f = (r, k) => `${r[k].toFixed(2)} (frame ${r.i}, ${r.k})`;
  out[`${s}-${part}`] = { gelapTerendah: f(min('dark'), 'dark'), putihTerendah: f(min('light'), 'light'), putihTertinggi: f(max('light'), 'light') };
}
console.table(out);
if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify(out, null, 1));
