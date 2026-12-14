// D-105: potret Ritual Studio → public/img/studio/ (berkas biasa, di-commit). Sumber prototipe hanya dibaca; gambar hanya diubah
// ukuran dan formatnya, kulit dan wajah tidak disunting. Pakai: node scripts/prepare-studio.mjs
import sharp from 'sharp';
import { mkdir, stat, readdir } from 'node:fs/promises';
import path from 'node:path';
const MAIN = process.env.LUMA_MAIN || '/Users/zaimmaulana/Orca/projects/Luma';
const SRC = path.join(MAIN, 'design/references/user/human-2026-12-14/prototype-v3/studio');
const OUT = path.resolve(import.meta.dirname, '../public/img/studio');
await mkdir(OUT, { recursive: true });
for (const f of ['base', 'cleanse', 'prep', 'treat', 'moisturize', 'base-night', 'final-night']) for (const w of [640, 1104]) {
  const img = sharp(path.join(SRC, `face-${f}.webp`)).resize({ width: w }), o = path.join(OUT, `face-${f}-${w}`);
  await img.clone().avif({ quality: 62, effort: 7 }).toFile(o + '.avif');
  await img.clone().webp({ quality: 84, effort: 6 }).toFile(o + '.webp');
}
for (const f of (await readdir(OUT)).sort()) console.log(f, ((await stat(path.join(OUT, f))).size / 1024).toFixed(1), 'KB');
