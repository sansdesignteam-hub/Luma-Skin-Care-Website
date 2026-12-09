// Titik pemasangan aset Intro. Saat ini: still logo kaca bahan A (D-041) dengan sapuan cahaya CSS.
// Saat video dari 3D Designer datang (BRIEF-3d-d045 §2), isi VIDEO di bawah; intro.ts lalu memutar video
// sebagai ganti koreografi still, dan tetap memakai progres muat, tombol lewati, dan penerbangan logo ke navbar yang sama.
//
// Syarat video (dari brief 3D): frame akhir latar Warm Ivory #F8F1E7 polos di tepi, logo di tengah;
// `mark` = posisi logomark di frame akhir sebagai pecahan [x0, y0, x1, y1] dari lebar/tinggi frame.

export interface IntroVideoSet {
  sources: { src: string; type: string; kb: number }[]; // urutan = prioritas: AV1 dulu, lalu H.264; kb untuk bobot progres
  poster: string;                            // frame pertama (AVIF)
  width: number; height: number;
  mark: [number, number, number, number];    // logomark di frame akhir
}
export interface IntroVideo {
  landscape: IntroVideoSet;                  // 16:9, 1920×1080
  portrait?: IntroVideoSet;                  // 9:16, 1080×1920 (opsional bila satu format cukup)
  startBg: string;                           // warna tepi frame pertama (latar overlay sebelum video mulai)
}

/** Video logo kaca bening dari 3D Designer (3d@7ee9157, laporan 3d: reports/d045-3d/README.md). 2,8 dtk, 30 fps, 84 frame.
 *  Kotak logo di frame akhir: desktop 700,2 · 258,0 · 1219,8 · 822,0 dari 1920×1080; HP 280,2 · 678,0 · 799,8 · 1242,0 dari 1080×1920.
 *  AV1 (MP4, Main 10 bit, level 4.0) dipilih lebih dulu; H.264 High 5.1 sebagai cadangan (Safari tanpa dekoder AV1).
 *  Isi null untuk kembali ke koreografi still. */
const av1 = 'video/mp4; codecs="av01.0.08M.10"', h264 = 'video/mp4; codecs="avc1.640033"';
export const VIDEO: IntroVideo | null = {
  landscape: {
    sources: [{ src: '/video/intro-desktop-av1.mp4', type: av1, kb: 261 }, { src: '/video/intro-desktop-h264.mp4', type: h264, kb: 1270 }],
    poster: '/video/poster-desktop-first.avif', width: 1920, height: 1080,
    mark: [700.2 / 1920, 258 / 1080, 1219.8 / 1920, 822 / 1080],
  },
  portrait: {
    sources: [{ src: '/video/intro-mobile-av1.mp4', type: av1, kb: 257 }, { src: '/video/intro-mobile-h264.mp4', type: h264, kb: 809 }],
    poster: '/video/poster-mobile-first.avif', width: 1080, height: 1920,
    mark: [280.2 / 1080, 678 / 1920, 799.8 / 1080, 1242 / 1920],
  },
  startBg: '#3D272B',
};

/** Waktu video (detik, waktu video). Diukur dari frame: tepi frame menjadi Warm Ivory pada 1,3–1,5 dtk; gambar diam total mulai 2,07 dtk. */
export const VIDEO_TIMING = {
  lit: 1.3,         // tombol lewati dan progres berganti ke warna gelap (tepi frame sudah gading)
  flyAt: 2.1,       // logo mulai terbang ke navbar; frame sudah diam, jadi sisa video (2,1–2,8) tidak perlu ditonton
  startMax: 1.6,    // bila video belum berputar sekian detik sejak Intro mulai (jaringan lambat, autoplay diblokir), Intro dilewati
  stallMax: 1.2,    // bila video macet lebih dari ini setelah mulai berputar, Intro dilewati
};

/** Waktu koreografi still (detik). Total ± 1,85 dtk bila aset siap; selesai pada max(waktu ini, aset Hero termuat), paling lama maxWait. */
export const TIMING = {  // juga dipakai jalur video: fly dan maxWait
  reveal: .6,       // sapuan cahaya membuka logomark kaca di atas espresso
  holdMin: .1,      // tahan frontal paling sedikit
  bloom: .6,        // Warm Ivory mekar dari sorot logo
  fly: .7,          // logo mengecil ke logomark navbar
  maxWait: 4.5,     // batas tunggu aset; sesudahnya Intro tetap selesai dan Hero tampil dengan apa yang sudah ada
};
