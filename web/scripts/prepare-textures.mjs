// Tekstur lensa detail produk Hero (D-058): tex-<produk>.webp dari F2 r2 (design/f2/r2/assets, 1254 px persegi) diperkecil untuk web.
// Pakai: node scripts/prepare-textures.mjs   (sumber hanya dibaca; hasil di public/img/tex/ di-commit)
// Lebar 240 (lensa HP ± 112 px CSS × 2) dan 440 (lensa desktop ± 208 px CSS × 2), AVIF dan WebP.
import sharp from 'sharp';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = process.env.LUMA_TEX || '/Users/zaimmaulana/Orca/projects/Luma/design/f2/r2/assets';
const OUT = path.join(ROOT, 'public/img/tex');
await mkdir(OUT, { recursive: true });
for (const id of ['cleanser', 'toner', 'serum', 'moisturizer']) {
  for (const w of [240, 440]) {
    const img = sharp(path.join(SRC, `tex-${id}.webp`)).resize({ width: w, height: w, fit: 'cover' });
    const f = path.join(OUT, `${id}-${w}`);
    await img.clone().avif({ quality: 55, effort: 6 }).toFile(f + '.avif');
    await img.clone().webp({ quality: 80, effort: 6 }).toFile(f + '.webp');
    console.log(`${id}-${w}: avif ${((await stat(f + '.avif')).size / 1024).toFixed(1)} KB, webp ${((await stat(f + '.webp')).size / 1024).toFixed(1)} KB`);
  }
}
