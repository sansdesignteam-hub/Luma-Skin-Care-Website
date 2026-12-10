// Menyiapkan aset gambar Intro dan Hero ke web/public/img.
// Pakai: npm run assets   (sumber di luar web/ hanya dibaca; hasil di-commit supaya build tidak bergantung pada sumber)
// Hero dan thumbnail dok: render final 3D Designer (3d@830b190, design/3d/hero/) disalin apa adanya (sudah AVIF/WebP),
// manifest.json disalin ke src/generated/hero-manifest.json dan dibaca src/hero/products.ts (titik alas, tinggi produk).
import sharp from 'sharp';
import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'public/img');
const LUMA3D = process.env.LUMA_3D || '/Users/zaimmaulana/orca/workspaces/Luma/3d';
const HERO_DIR = process.env.LUMA_HERO || path.join(LUMA3D, 'design/3d/hero');
// Still logo kaca bahan A (D-041) dari worktree 3D, dipakai sementara sampai klip Intro D-046 datang.
const STILLS = process.env.LUMA_STILLS || path.join(LUMA3D, 'reports/d036/stills');

const manifest = { intro: {} };
const enc = async (img, file) => {
  await img.clone().avif({ quality: 58, effort: 6 }).toFile(file + '.avif');
  await img.clone().webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(file + '.webp');
};

await mkdir(path.join(OUT, 'hero'), { recursive: true });
await mkdir(path.join(OUT, 'thumb'), { recursive: true });
await mkdir(path.join(OUT, 'intro'), { recursive: true });

// Hero: <produk>-desktop|mobile → hero/<produk>-<lebar px>.{avif,webp}; thumbnail → thumb/<produk>.{avif,webp}
if (existsSync(path.join(HERO_DIR, 'manifest.json'))) {
  const hm = JSON.parse(await readFile(path.join(HERO_DIR, 'manifest.json'), 'utf8'));
  for (const [name, prod] of Object.entries(hm.products)) {
    for (const v of ['desktop', 'mobile']) for (const ext of ['avif', 'webp'])
      await copyFile(path.join(HERO_DIR, `${name}-${v}.${ext}`), path.join(OUT, 'hero', `${name}-${prod.files[`${v}-${ext}`].px[0]}.${ext}`));
    for (const ext of ['avif', 'webp']) await copyFile(path.join(HERO_DIR, `${name}-thumb.${ext}`), path.join(OUT, 'thumb', `${name}.${ext}`));
  }
  await writeFile(path.join(ROOT, 'src/generated/hero-manifest.json'), JSON.stringify(hm, null, 2) + '\n');
} else console.warn('Manifest Hero tidak ditemukan di', HERO_DIR, '— lewati (pakai yang sudah ada di public/img).');

// Klip logo Intro D-046 (masuk, putar, keluar; BRIEF-3d-d046): bila folder klip ada, semua .mp4 dan .avif di dalamnya disalin apa adanya
// ke public/video/. Path dan durasinya lalu diisi di CLIPS (src/intro/media.ts). Video D-045 tidak dipakai lagi (D-046).
const CLIP_DIR = process.env.LUMA_INTRO_CLIPS || path.join(LUMA3D, 'design/3d/intro/clips');
if (existsSync(CLIP_DIR)) {
  await mkdir(path.join(ROOT, 'public/video'), { recursive: true });
  for (const f of (await readdir(CLIP_DIR)).filter(f => /\.(mp4|avif)$/.test(f))) await copyFile(path.join(CLIP_DIR, f), path.join(ROOT, 'public/video', f));
} else console.warn('Klip Intro D-046 tidak ditemukan di', CLIP_DIR, '— lewati (Intro memakai still).');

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
