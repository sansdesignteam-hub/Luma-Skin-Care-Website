// Titik pemasangan aset Intro (D-046) dan semua angka waktunya.
//
// Logo 3D: tiga klip dari 3D Designer (BRIEF-3d-d046): masuk, putar (loop), keluar, di latar Espresso #3D272B polos.
// Sampai klip datang, CLIPS = null dan intro.ts memakai still logo kaca D-041 (STILL) yang digerakkan dengan transform:
// naik dari bawah sambil berputar pada sumbu Y, bergoyang pelan selama loading, lalu naik cepat keluar layar.
//
// Memasang klip: isi CLIPS di bawah (path, codec, ukuran berkas dalam KB untuk bobot progres, durasi). Poster tidak dipakai: poster yang menutup layar menjadi elemen LCP di jaringan lambat.
// Tidak ada kode lain yang perlu diubah: page.ts membuat elemen <video> dari CLIPS, intro.ts menyambung ketiganya.

export interface ClipSrc { src: string; type: string; kb: number }
export interface Clip { sources: ClipSrc[]; duration: number }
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
//     enter: { sources: [{ src: '/video/d046-enter-desktop-av1.mp4', type: av1, kb: 120 }, { src: '/video/d046-enter-desktop-h264.mp4', type: h264, kb: 420 }], duration: 1.4 },
//     loop:  { sources: [...], duration: 2.4 },
//     exit:  { sources: [...], duration: .8 },
//     width: 1920, height: 1080,
//   },
//   portrait: { ... 1080×1920 ... },
// };
// Klip final dari 3D Designer (3d@8f7e104, design/3d/intro/clips/, data di clips.json), 30 fps. Latar AV1 tepat #3D272B;
// H.264 bisa meleset satu tingkat, jadi video menutup seluruh layar. Pose sambungan = pose depan: Masuk berakhir di sana
// (12°/dtk), Putar mulai dan melingkar di sana, Keluar mulai di sana (36°/dtk = Putar dengan playbackRate 3).
// Menukar klip: salin berkas baru (`npm run assets`), lalu ganti durasi dan ukuran KB (AV1, H.264) di baris clip() di bawah.
// Klip Masuk dan Putar 9:16 mungkin diganti lagi (banding); cukup ganti berkasnya bila nama dan durasi sama.
const av1 = 'video/mp4; codecs="av01.0.08M.10"', h264 = 'video/mp4; codecs="avc1.640033"';
const clip = (name: string, duration: number, kbAv1: number, kbH264: number): Clip => ({
  sources: [{ src: `/video/${name}-av1.mp4`, type: av1, kb: kbAv1 }, { src: `/video/${name}-h264.mp4`, type: h264, kb: kbH264 }],
  duration,
});
export const CLIPS: IntroClips | null = {
  landscape: {
    enter: clip('enter-desktop', 1.5, 545, 449),
    loop: clip('loop-desktop', 3, 760, 734),
    exit: clip('exit-desktop', .8, 134, 263),
    width: 1920, height: 1080,
  },
  portrait: { // 9:16, logo 40 % lebar frame; Masuk, Putar, Keluar AV1 dan Masuk, Putar H.264 dari 3d@9d8f2fd (banding diperbaiki)
    enter: clip('enter-mobile', 1.5, 197, 329),
    loop: clip('loop-mobile', 3, 506, 412),
    exit: clip('exit-mobile', .8, 87, 224),
    width: 1080, height: 1920,
  },
  exitFromFront: true,   // Keluar mulai di pose depan: intro.ts menunggu loop melingkar ke frame 0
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
  clipRate: 1,        // playbackRate klip Masuk, Putar, Keluar (putar cepat = loopRush × clipRate)
  cornersOut: .5,     // teks sudut naik keluar dari maskernya
  heroAt: .25,        // Hero mulai masuk sekian detik setelah belahan mulai naik
  heroK: 1,           // pengali durasi gerak masuk Hero (hero.enter)
};

/** HP (D-056): total Intro 4–5 dtk sejak navigasi tanpa throttling; desktop dan tablet memakai TIMING apa adanya.
 *  Semua tahap tetap ada, hanya lebih rapat. Klip diputar 1,25× (Masuk, Putar, Keluar sama, jadi kecepatan putar di
 *  sambungan tetap sama). Dengan klip, 100 % tidak perlu ditahan: angka 100 tetap tampil selama loop berputar cepat ke
 *  pose depan. Persentase tetap jujur; bila aset belum siap, Intro menunggu seperti biasa (maxLoad sama). */
export const PHONE_MQ = '(max-width: 599px), (max-height: 499px)';
export const TIMING_PHONE: Partial<typeof TIMING> = {
  clipRate: 1.25,
  minLoad: 1.3,
  hold100: .05,
  wordIn: .5,
  wordHold: .1,
  line: .35,
  openR: .9,
  openL: .62,
  openLDelay: .1,
  cornersOut: .4,
  heroAt: .15,
  heroK: .65,
};

/** Elemen yang dibuat inert selama Intro (skrip sebaris page.ts) dan dilepas intro.ts. <main> sendiri tidak, supaya landmark main tetap ada. */
export const INERT_SEL = '#app > :not(main), #main > *';
