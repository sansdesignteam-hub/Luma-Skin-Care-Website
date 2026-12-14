// D-098: gambar section Human moment → public/img/human/ (berkas biasa, di-commit). Sumber hanya dibaca.
// Pakai: node scripts/prepare-human.mjs
// Foto produk: prototype-v3/campaign (900×1125) menjadi 360 dan 720 px. Olesan dan potret utama sudah diolah Visual: disalin
// apa adanya, kecuali potret desktop 1600 px yang dibuat dari versi 2560 untuk layar 1×.
import sharp from 'sharp';
import { mkdir, stat, copyFile, readdir } from 'node:fs/promises';
import path from 'node:path';
const MAIN = process.env.LUMA_MAIN || '/Users/zaimmaulana/Orca/projects/Luma';
const VIS = process.env.LUMA_VISUAL || '/Users/zaimmaulana/orca/workspaces/Luma/visual/design/assets';
const OUT = path.resolve(import.meta.dirname, '../public/img/human');
await mkdir(OUT, { recursive: true });
const both = async (img, f, qa, qw) => { await img.clone().avif({ quality: qa, effort: 7 }).toFile(f + '.avif'); await img.clone().webp({ quality: qw, effort: 6 }).toFile(f + '.webp'); };
for (const id of ['cleanser', 'toner', 'serum', 'moisturizer']) {
  for (const w of [360, 720]) await both(sharp(path.join(MAIN, `design/references/user/human-2026-12-14/prototype-v3/campaign/${id}.webp`)).resize({ width: w }), path.join(OUT, `photo-${id}-${w}`), 62, 82);
  for (const s of [600, 1200]) for (const e of ['avif', 'webp']) await copyFile(path.join(VIS, `d098-olesan/${id}-${s}.${e}`), path.join(OUT, `smear-${id}-${s}.${e}`));
}
for (const [a, b] of [['entry-d-rapi', 'portrait-d-2560'], ['entry-m-rapi', 'portrait-m-946']]) for (const e of ['avif', 'webp']) await copyFile(path.join(VIS, `d098-potret/${a}.${e}`), path.join(OUT, `${b}.${e}`));
await both(sharp(path.join(VIS, 'd098-potret/entry-d-rapi.webp')).resize({ width: 1600 }), path.join(OUT, 'portrait-d-1600'), 56, 80);
for (const f of (await readdir(OUT)).sort()) console.log(f, ((await stat(path.join(OUT, f))).size / 1024).toFixed(1), 'KB');
