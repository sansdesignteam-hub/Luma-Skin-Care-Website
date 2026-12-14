// D-099: foto slide 2 (produk dipakai) dan 3 (tekstur) modal formula. Sumber hanya dibaca; hasil di public/img/modal/ di-commit.
// Pakai: node scripts/prepare-modal.mjs   (LUMA = folder repo main, POMPA = foto memompa Cleanser dari Visual)
import sharp from 'sharp';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';

const MAIN = process.env.LUMA || '/Users/zaimmaulana/Orca/projects/Luma';
const USE = path.join(MAIN, 'design/references/user/human-2026-12-14/prototype-v3/campaign');
const TEX = path.join(MAIN, 'design/f2/r2/assets');
const POMPA = process.env.POMPA || '/Users/zaimmaulana/orca/workspaces/Luma/vd-d099-foto-pompa/design/assets/d099-pompa/pompa-1428x1284.webp';
const OUT = path.resolve(import.meta.dirname, '../public/img/modal');
await mkdir(OUT, { recursive: true });
for (const id of ['cleanser', 'toner', 'serum', 'moisturizer']) {
  const use = id === 'cleanser' ? POMPA : path.join(USE, `${id}.webp`);
  for (const [kind, src, widths] of [['use', use, id === 'cleanser' ? [640, 1254] : [640, 900]], ['tex', path.join(TEX, `tex-${id}.webp`), [640, 1254]]]) {
    const max = (await sharp(src).metadata()).width;
    for (const w of widths.filter(w => w <= max)) { // tidak pernah diperbesar
      const f = path.join(OUT, `${kind}-${id}-${w}`), img = sharp(src).resize({ width: w });
      await img.clone().avif({ quality: 58, effort: 6 }).toFile(`${f}.avif`);
      await img.clone().webp({ quality: 80, effort: 6 }).toFile(`${f}.webp`);
      console.log(path.basename(f), `avif ${Math.round((await stat(`${f}.avif`)).size / 1024)} KB, webp ${Math.round((await stat(`${f}.webp`)).size / 1024)} KB`);
    }
  }
}
