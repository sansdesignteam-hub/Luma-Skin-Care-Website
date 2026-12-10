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
  enter?: Clip;  // logo naik dari bawah frame ke tengah sambil berputar, berhenti di pose depan.
                 // Tanpa klip ini: loop langsung berputar dan seluruh lapisan video naik dari bawah layar (animasi CSS).
  loop: Clip;    // berputar di tengah, frame akhir menyambung ke frame pertama (pose depan di frame 0)
  exit?: Clip;   // dari pose depan naik cepat keluar dari atas frame, berakhir di latar polos.
                 // Tanpa klip ini: seluruh lapisan video naik keluar layar (transform, TIMING.logoOut).
  width: number; height: number;
}
export interface IntroClips {
  landscape: ClipSet;
  portrait?: ClipSet;        // 9:16; tanpa ini layar potret memakai landscape (object-fit: cover)
  exitFromFront?: boolean;   // true: klip keluar mulai dari pose depan, jadi intro.ts menunggu loop mencapai akhir putarannya
  loopRush?: number;         // playbackRate loop sambil menunggu pose depan setelah 100 % (default 3)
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
// Klip dari 3D Designer (3d@97b8be6, design/3d/intro/clips/, data di clips.json). Latar AV1 tepat #3D272B; H.264 bisa meleset
// satu tingkat, jadi video menutup seluruh layar. Masuk dan Keluar menyusul; klip HP akan dirender ulang dengan logo lebih besar
// (cukup ganti berkas dan angka kb di sini).
const av1 = 'video/mp4; codecs="av01.0.08M.10"', h264 = 'video/mp4; codecs="avc1.640033"';
const clip = (name: string, duration: number, kbAv1: number, kbH264: number): Clip => ({
  sources: [{ src: `/video/${name}-av1.mp4`, type: av1, kb: kbAv1 }, { src: `/video/${name}-h264.mp4`, type: h264, kb: kbH264 }],
  poster: `/video/${name}-poster.avif`, duration,
});
export const CLIPS: IntroClips | null = {
  landscape: { loop: clip('loop-desktop', 3, 315, 734), width: 1920, height: 1080 },
  // 9:16 menyusul (logo 40 % lebar frame). Sampai tiba, layar potret memakai klip 16:9 (object-fit: cover, logo tetap di tengah).
  // portrait: { loop: clip('loop-mobile', 3, KB_AV1, KB_H264), width: 1080, height: 1920 },
  exitFromFront: true,   // Masuk berakhir dan Keluar mulai di pose depan (frame 0 loop)
  loopRush: 3,           // setelah 100 %: loop dipercepat 3× sampai pose depan (12 → 36°/dtk); awal klip Keluar berputar 36°/dtk
};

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
