// Titik pemasangan aset Intro. Saat ini: still logo kaca bahan A (D-041) dengan sapuan cahaya CSS.
// Saat video dari 3D Designer datang (BRIEF-3d-d045 §2), isi VIDEO di bawah; intro.ts lalu memutar video
// sebagai ganti koreografi still, dan tetap memakai progres muat, tombol lewati, dan penerbangan logo ke navbar yang sama.
//
// Syarat video (dari brief 3D): frame akhir latar Warm Ivory #F8F1E7 polos di tepi, logo di tengah;
// `mark` = posisi logomark di frame akhir sebagai pecahan [x0, y0, x1, y1] dari lebar/tinggi frame.

export interface IntroVideoSet {
  sources: { src: string; type: string }[]; // urutan = prioritas: AV1 dulu, lalu H.264
  poster: string;                            // frame pertama (AVIF)
  width: number; height: number;
  mark: [number, number, number, number];    // logomark di frame akhir
}
export interface IntroVideo {
  landscape: IntroVideoSet;                  // 16:9, 1920×1080
  portrait?: IntroVideoSet;                  // 9:16, 1080×1920 (opsional bila satu format cukup)
  startBg: string;                           // warna tepi frame pertama (latar overlay sebelum video mulai)
}

/** null = pakai still. Contoh isian:
 * {
 *   landscape: { sources: [{ src: '/video/intro-16x9.av1.mp4', type: 'video/mp4; codecs="av01.0.08M.08"' },
 *                          { src: '/video/intro-16x9.h264.mp4', type: 'video/mp4; codecs="avc1.640028"' }],
 *                poster: '/video/intro-16x9-first.avif', width: 1920, height: 1080, mark: [.41, .35, .59, .65] },
 *   portrait:  { ... 1080×1920 ... },
 *   startBg: '#3D272B',
 * }
 */
export const VIDEO: IntroVideo | null = null;

/** Waktu koreografi still (detik). Total ± 1,85 dtk bila aset siap; selesai pada max(waktu ini, aset Hero termuat), paling lama maxWait. */
export const TIMING = {
  reveal: .6,       // sapuan cahaya membuka logomark kaca di atas espresso
  holdMin: .1,      // tahan frontal paling sedikit
  bloom: .6,        // Warm Ivory mekar dari sorot logo
  fly: .7,          // logo mengecil ke logomark navbar
  maxWait: 4.5,     // batas tunggu aset; sesudahnya Intro tetap selesai dan Hero tampil dengan apa yang sudah ada
};
