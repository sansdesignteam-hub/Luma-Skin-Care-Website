// D-092: aset One line formula dari master PNG render final D-091 (24 fps, tidak di-commit, hanya dibaca).
// Pakai: LUMA_FORMULA_SRC="/path/d091-final" node scripts/prepare-formula.mjs [stills|video|check|all]
//   video:  desktop 1920×1080 dan hp 1080×1920 → public/video/formula/<layar>-<bagian>-{av1,h264}.mp4
//           bagian: masuk, putaran, maju, mundur. Mundur = maju terbalik, tiap frame kedua: 24 fps yang tampil dua kali
//           lebih cepat (5 dtk) dengan separuh frame. Maju dan mundur memakai keyframe tiap 2 dtk supaya pindah arah cepat.
//   stills: public/img/formula/<layar>-{awal,diam,akhir}-<lebar>.{avif,webp} dari master yang sama
//           (frame pertama Masuk, frame pertama Putaran, frame terakhir Maju).
//   check:  ukuran dan SSIM tiap berkas terhadap master.
// Warna: RGB → BT.709 rentang TV, matriks, primaries, dan transfer ditandai bt709.
// Foto bulat produk (photo-*.webp) berasal dari Figma (D-071) dan tidak dibuat ulang di sini; dipakai modal (D-090).
import sharp from 'sharp';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = process.env.LUMA_FORMULA_SRC || '/Users/zaimmaulana/orca/workspaces/Luma/_render-masters/d091-final';
const what = process.argv[2] || 'all';
const IMG = path.join(ROOT, 'public/img/formula'), VID = path.join(ROOT, 'public/video/formula');
await mkdir(IMG, { recursive: true }); await mkdir(VID, { recursive: true });

const FPS = 24;
const LAST = { masuk: 168, maju: 240 };
// CRF per berkas: [AV1, H.264]. Anggaran (D-008): Masuk + Putaran ≤ 2,5 MB desktop dan ≤ 1 MB HP; Maju sama.
const CRF = {
  desktop: { masuk: [24, 21], putaran: [24, 21], maju: [25, 24], mundur: [28, 26] },
  hp: { masuk: [33, 25], putaran: [33, 25], maju: [37, 26], mundur: [38, 28] },
};
// D-120 L-32: H.264 HP untuk bagian yang bergerak 720×1280: piksel 2,25× lebih sedikit untuk didekode, berkas lebih kecil, dan pada ukuran
// layar SSIM-nya di atas 1080 CRF 31. Masuk dan Putaran (label terbaca) tetap 1080.
const SMALL = { hp: { maju: 720, mundur: 720 } };
const env = { ...process.env, SVT_LOG: '1' };
const TO709 = 'scale=in_range=pc:out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int';
const TAG = 'setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709';
const input = (s, p) => ['-framerate', String(FPS), '-i', path.join(SRC, s, p === 'mundur' ? 'maju' : p, 'f%04d.png')];
const order = (p) => p === 'mundur' ? `reverse,select='not(mod(n,2))',setpts=N/(${FPS}*TB),` : '';

if (what === 'stills' || what === 'all') for (const [s, widths] of [['desktop', [960, 1920]], ['hp', [720, 1080]]])
  for (const [name, f] of [['awal', 'masuk/f0000.png'], ['diam', 'putaran/f0000.png'], ['akhir', `maju/f0${LAST.maju}.png`]]) for (const w of widths) {
    const img = sharp(path.join(SRC, s, f)).resize({ width: w }), q = name === 'akhir' ? -6 : 0;
    await img.clone().avif({ quality: 58 + q, effort: 6 }).toFile(path.join(IMG, `${s}-${name}-${w}.avif`));
    await img.clone().webp({ quality: 80 + q, effort: 6 }).toFile(path.join(IMG, `${s}-${name}-${w}.webp`));
  }

if (what === 'video' || what === 'all') for (const s of ['desktop', 'hp']) for (const p of ['masuk', 'putaran', 'maju', 'mundur']) {
  const [a, h] = CRF[s][p], g = p === 'maju' || p === 'mundur' ? 48 : 240;
  const enc = (fmt, codec, out, w) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...input(s, p), '-an', '-vf', `${order(p)}${w ? TO709.replace('scale=', `scale=${w}:-2:`) : TO709},format=${fmt},${TAG}`, '-r', String(FPS),
    ...codec, '-g', String(g), '-movflags', '+faststart', path.join(VID, `${s}-${p}-${out}.mp4`)], { stdio: 'inherit', env });
  enc('yuv420p10le', ['-c:v', 'libsvtav1', '-preset', '3', '-crf', String(a), '-svtav1-params', 'tune=0'], 'av1');
  enc('yuv420p', ['-c:v', 'libx264', '-preset', 'veryslow', '-profile:v', 'high', '-tune', 'animation', '-crf', String(h)], 'h264', SMALL[s]?.[p]);
}

for (const s of ['desktop', 'hp']) for (const c of ['av1', 'h264']) {
  const kb = {};
  for (const p of ['masuk', 'putaran', 'maju', 'mundur']) {
    const f = path.join(VID, `${s}-${p}-${c}.mp4`);
    kb[p] = (await stat(f)).size / 1024;
    let q = '';
    if (what === 'check') {
      const r = spawnSync('ffmpeg', ['-i', f, ...input(s, p), '-lavfi', `[1]${order(p)}${TO709},format=yuv420p10le[r];[0]scale=${s === 'hp' ? '1080:1920' : '1920:1080'},format=yuv420p10le[d];[d][r]ssim`, '-f', 'null', '-'], { encoding: 'utf8', env, maxBuffer: 1e8 });
      q = ' SSIM ' + (/All:([\d.]+)/.exec(r.stderr)?.[1] ?? '?');
    }
    console.log(path.basename(f), kb[p].toFixed(0), 'KB' + q);
  }
  console.log(`  ${s} ${c}: sampai diam ${(kb.masuk + kb.putaran).toFixed(0)} KB, semua ${Object.values(kb).reduce((x, y) => x + y).toFixed(0)} KB`);
}
