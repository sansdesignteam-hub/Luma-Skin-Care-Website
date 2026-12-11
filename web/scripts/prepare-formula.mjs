// D-071: aset One line formula dari video sumber (tidak di-commit) dan foto panel dari Figma.
// Pakai: LUMA_FORMULA_SRC="/path/Luma Skincare Portal.mp4" node scripts/prepare-formula.mjs [stills|video|all]
//   stills: poster (frame pertama), gambar diam per perhentian dan akhir → public/img/formula/<nama>-{960,1920}.{avif,webp}
//           foto bulat panel (Figma, 104 px) dari LUMA_FORMULA_PHOTOS → public/img/formula/photo-<produk>.webp
//   video:  dua versi (D-071) → public/video/formula/. Isi video tidak diedit: hanya encode ulang, audio dibuang, dan frame
//           duplikat dibuang (sumber 30 fps berisi gambar 25 fps: tiap frame ke-6 kembar, decimate=cycle=6).
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = process.env.LUMA_FORMULA_SRC || '/Users/zaimmaulana/Sans Brothers/Luma/Luma Skincare Portal.mp4';
const PHOTOS = process.env.LUMA_FORMULA_PHOTOS;
const what = process.argv[2] || 'all';
const IMG = path.join(ROOT, 'public/img/formula'), VID = path.join(ROOT, 'public/video/formula');
await mkdir(IMG, { recursive: true }); await mkdir(VID, { recursive: true });
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' });

// waktu harus sama dengan src/story/data.ts (STOPS[].t, VIDEO_END)
const STILLS = { env: 0, cleanser: 6.9, toner: 14.2, serum: 21.7, moisturizer: 29.0, end: 34.3 };

if (what === 'stills' || what === 'all') {
  const tmp = path.join(os.tmpdir(), 'luma-formula-still.png');
  for (const [name, t] of Object.entries(STILLS)) {
    ff('-ss', String(t), '-i', SRC, '-frames:v', '1', tmp);
    const buf = await readFile(tmp);
    for (const w of [960, 1920]) {
      const img = sharp(buf).resize({ width: w });
      await img.clone().avif({ quality: 52, effort: 6 }).toFile(path.join(IMG, `${name}-${w}.avif`));
      await img.clone().webp({ quality: 78, effort: 6 }).toFile(path.join(IMG, `${name}-${w}.webp`));
    }
  }
  if (PHOTOS && existsSync(PHOTOS)) for (const p of ['cleanser', 'toner', 'serum', 'moisturizer'])
    await sharp(path.join(PHOTOS, `photo-${p}.png`)).webp({ quality: 86, alphaQuality: 90 }).toFile(path.join(IMG, `photo-${p}.webp`));
}

if (what === 'video' || what === 'all') {
  const base = ['-i', SRC, '-an', '-movflags', '+faststart'];
  const av1 = (vf, crf, out) => ff(...base, '-vf', `decimate=cycle=6,${vf}`, '-c:v', 'libsvtav1', '-preset', '4', '-crf', String(crf), '-g', '125', '-pix_fmt', 'yuv420p10le', path.join(VID, out));
  const h264 = (vf, crf, g, out) => ff(...base, '-vf', `decimate=cycle=6,${vf}`, '-c:v', 'libx264', '-preset', 'veryslow', '-profile:v', 'high', '-crf', String(crf),
    '-g', String(g), ...(g <= 10 ? ['-bf', '0'] : []), '-pix_fmt', 'yuv420p', path.join(VID, out));
  // B. putar per segmen: GOP biasa (5 dtk), AV1 + H.264 cadangan, maju dan terbalik
  for (const [dir, rv] of [['', ''], ['-rev', ',reverse']]) {
    av1(`scale=1920:1080${rv}`, 48, `seg-desktop${dir}-av1.mp4`);
    av1(`scale=1280:720${rv}`, 52, `seg-mobile${dir}-av1.mp4`);
    h264(`scale=1280:720${rv}`, 33, 50, `seg-desktop${dir}-h264.mp4`);
    h264(`scale=960:540${rv}`, 34, 50, `seg-mobile${dir}-h264.mp4`);
  }
  // A. scrub penuh: H.264, keyframe tiap 5 frame (0,2 dtk), tanpa B-frame: seek cepat dan mulus di Chrome dan Safari
  h264('scale=1280:720', 34, 5, 'scrub-desktop-h264.mp4');
  h264('scale=960:540', 34, 5, 'scrub-mobile-h264.mp4');
}
for (const d of [IMG, VID]) if (existsSync(d)) {
  const { readdirSync } = await import('node:fs');
  for (const f of readdirSync(d)) console.log(path.relative(ROOT, path.join(d, f)), ((await stat(path.join(d, f))).size / 1024).toFixed(0), 'KB');
}
