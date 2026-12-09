// Menyiapkan aset gambar Intro dan Hero dari sumber desain ke web/public/img (AVIF + WebP, beberapa lebar).
// Pakai: npm run assets   (sumber di luar web/ hanya dibaca; hasil di-commit supaya build tidak bergantung pada sumber)
// Geometri render (bbox produk tanpa bayangan lantai) dicatat di src/hero/products.ts, dalam piksel sumber.
// Saat render final 3D datang (design/3d/hero/manifest.json), tambah entri di HERO dan perbarui products.ts.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const REPO = path.resolve(ROOT, '..');
const OUT = path.join(ROOT, 'public/img');
// Still logo kaca bahan A (D-041) dari worktree 3D, dipakai sementara sampai video Intro datang.
const STILLS = process.env.LUMA_STILLS || '/Users/zaimmaulana/orca/workspaces/Luma/3d/reports/d036/stills';

const HERO = [
  // name, sumber, lebar keluaran (tidak pernah memperbesar)
  ['serum', 'design/f2/r3/assets/serum-low.webp', [400, 607]],
  ['cleanser', 'design/f2/r3/assets/cleanser-low.webp', [400, 623]],
  ['toner', 'design/f2/assets/render/toner-d55.webp', [480, 800, 1100]],
  ['moisturizer', 'design/f2/assets/render/moisturizer-d55.webp', [600, 900, 1217]],
];
// Thumbnail dok: dipotong ke bbox produk, tinggi 112 px (56 px CSS pada DPR 2).
const THUMB = {
  cleanser: ['design/f2/assets/render/cleanser-d55.webp', [194, 40, 625, 1433]],
  toner: ['design/f2/assets/render/toner-d55.webp', [209, 40, 668, 1461]],
  serum: ['design/f2/assets/render/serum-d55.webp', [158, 40, 459, 1001]],
  moisturizer: ['design/f2/assets/render/moisturizer-d55.webp', [254, 40, 779, 568]],
};

const manifest = { hero: {}, thumb: {}, intro: {} };
const enc = async (img, file) => {
  await img.clone().avif({ quality: 58, effort: 6 }).toFile(file + '.avif');
  await img.clone().webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(file + '.webp');
};

await mkdir(path.join(OUT, 'hero'), { recursive: true });
await mkdir(path.join(OUT, 'thumb'), { recursive: true });
await mkdir(path.join(OUT, 'intro'), { recursive: true });

for (const [name, src, widths] of HERO) {
  const file = path.join(REPO, src), meta = await sharp(file).metadata();
  const ws = widths.filter(w => w <= meta.width);
  for (const w of ws) await enc(sharp(file).resize({ width: w }), path.join(OUT, 'hero', `${name}-${w}`));
  manifest.hero[name] = { w: meta.width, h: meta.height, widths: ws };
}

for (const [name, [src, [x0, y0, x1, y1]]] of Object.entries(THUMB)) {
  const img = sharp(path.join(REPO, src)).extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).resize({ height: 112 });
  const { info } = await img.clone().webp().toBuffer({ resolveWithObject: true });
  await enc(img, path.join(OUT, 'thumb', name));
  manifest.thumb[name] = { w: info.width, h: info.height };
}

// Intro: potong ke logomark + ruang, samakan warna latar dengan token (Espresso #3D272B, Warm Ivory #F8F1E7).
// Logomark di still espresso: bbox [391,314,1633,1689] dari 2000 px (diukur dari selisih terhadap warna latar).
const CROP = { left: 250, top: 180, width: 1520, height: 1640 };
const MARK = [391, 314, 1633, 1689];
const tint = async (file, target) => {
  const { data } = await sharp(file).removeAlpha().extract({ left: 980, top: 120, width: 40, height: 40 }).raw().toBuffer({ resolveWithObject: true });
  const avg = [0, 1, 2].map(c => { let s = 0; for (let i = c; i < data.length; i += 3) s += data[i]; return s / (data.length / 3); });
  return sharp(file).removeAlpha().linear(target.map((t, c) => t / avg[c]), [0, 0, 0]);
};
if (existsSync(STILLS)) {
  for (const [variant, target] of [['espresso', [61, 39, 43]], ['ivory', [248, 241, 231]]]) {
    const base = (await tint(path.join(STILLS, `A-${variant}.png`), target)).extract(CROP);
    const buf = await base.png().toBuffer();
    for (const w of [480, 760]) await enc(sharp(buf).resize({ width: w }), path.join(OUT, 'intro', `glass-${variant}-${w}`));
  }
  manifest.intro = {
    w: CROP.width, h: CROP.height, widths: [480, 760],
    // posisi logomark di dalam gambar, pecahan 0–1 (untuk menerbangkan logo ke logo navbar)
    mark: [(MARK[0] - CROP.left) / CROP.width, (MARK[1] - CROP.top) / CROP.height, (MARK[2] - CROP.left) / CROP.width, (MARK[3] - CROP.top) / CROP.height].map(v => +v.toFixed(4)),
    source: 'reports/d036/stills/A-{espresso,ivory}.png (3d worktree, bahan A)',
  };
} else console.warn('Still Intro tidak ditemukan di', STILLS, '— lewati.');

await writeFile(path.join(ROOT, 'src/generated/assets.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify(manifest, null, 1));
