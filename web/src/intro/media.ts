// Titik pemasangan aset Intro (D-046) dan semua angka waktunya.
//
// Logo 3D: tiga klip dari 3D Designer (BRIEF-3d-d046): masuk, putar (loop), keluar, di latar Espresso #3D272B polos.
// Sampai klip datang, CLIPS = null dan intro.ts memakai still logo kaca D-041 (STILL) yang digerakkan dengan transform:
// naik dari bawah sambil berputar pada sumbu Y, bergoyang pelan selama loading, lalu naik cepat keluar layar.
//
// Memasang klip: isi CLIPS di bawah (path, codec, ukuran berkas dalam KB untuk bobot progres, durasi, poster).
// Tidak ada kode lain yang perlu diubah: page.ts membuat elemen <video> dari CLIPS, intro.ts menyambung ketiganya.

export interface ClipSrc { src: string; type: string; kb: number }
export interface Clip { sources: ClipSrc[]; poster?: string; duration: number }
export interface ClipSet {
  enter: Clip;   // logo naik dari bawah frame ke tengah sambil berputar, berhenti di tengah
  loop: Clip;    // berputar pelan di tengah, frame akhir menyambung ke frame pertama
  exit: Clip;    // naik cepat keluar dari atas frame, berakhir di latar polos
  width: number; height: number;
}
export interface IntroClips {
  landscape: ClipSet;
  portrait?: ClipSet;        // 9:16; tanpa ini layar potret memakai landscape (object-fit: cover)
  exitFromFront?: boolean;   // true: klip keluar hanya mulai dari pose depan, jadi intro.ts menunggu loop kembali ke frame 0
}

// Contoh isi (nama berkas menyusul dari 3D Designer):
// const av1 = 'video/mp4; codecs="av01.0.08M.10"', h264 = 'video/mp4; codecs="avc1.640033"';
// export const CLIPS: IntroClips | null = {
//   landscape: {
//     enter: { sources: [{ src: '/video/d046-enter-desktop-av1.mp4', type: av1, kb: 120 }, { src: '/video/d046-enter-desktop-h264.mp4', type: h264, kb: 420 }], poster: '/video/d046-enter-desktop.avif', duration: 1.4 },
//     loop:  { sources: [...], duration: 2.4 },
//     exit:  { sources: [...], duration: .8 },
//     width: 1920, height: 1080,
//   },
//   portrait: { ... 1080×1920 ... },
// };
export const CLIPS: IntroClips | null = null;

/** Pengganti sementara: still logo kaca bahan A (D-041) di atas Espresso, dari prepare-assets.mjs (assets.json → intro). */
export const STILL = {
  markHeight: .30,   // tinggi logomark ≈ 30 % tinggi layar (sama dengan permintaan ukuran klip, 28–32 %)
};

/** Waktu (detik). Usulan Developer, lihat reports/d046-dev/README.md. */
export const TIMING = {
  // 1. Loading
  logoIn: 1.4,        // still: logo naik dari bawah ke tengah sambil berputar (animasi CSS di intro.css; klip: durasi klip masuk)
  minLoad: 2.2,       // persentase paling cepat mencapai 100 %, dihitung dari awal navigasi (tidak melompat walau aset sudah di cache)
  maxLoad: 6,         // batas tunggu aset Hero; sesudahnya Intro tetap berlanjut dengan angka apa adanya (tidak dipalsukan ke 100)
  hold100: .2,        // 100 % ditahan sebentar sebelum logo keluar
  // 2. Setelah 100 %
  logoOut: .75,       // still: logo naik cepat keluar layar (klip: durasi klip keluar)
  wordIn: .8,         // wordmark naik dari maskernya, mulai saat logo melewati tengah atas
  wordHold: .3,       // wordmark diam sebelum garis
  // 3. Membuka
  line: .5,           // garis tipis tergambar dari atas ke bawah
  openR: 1.4,         // belahan kanan mulai naik lebih dulu, pelan (acuan 04: potongan kanan sedikit lebih tinggi)
  openL: .9,          // belahan kiri menyusul lebih cepat dan menyalip; selisih terbesar ± 35 % tinggi layar (acuan 05)
  openLDelay: .12,
  // Klip video
  startMax: 1.6,      // klip masuk belum berputar sekian detik → Intro dilewati, Hero tampil
  stallMax: 1.2,      // klip macet lebih dari ini → Intro dilewati
};

/** Elemen yang dibuat inert selama Intro (skrip sebaris page.ts) dan dilepas intro.ts. <main> sendiri tidak, supaya landmark main tetap ada. */
export const INERT_SEL = '#app > :not(main), #main > *';
