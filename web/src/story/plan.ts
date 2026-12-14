// Peta scroll Hero → About → formula dalam satuan tinggi layar (1 = 100svh). Satu timeline GSAP sepanjang TOTAL, di-scrub
// ScrollTrigger dengan pin (story.ts). Semua bagian membaca posisi s (0..TOTAL) dari timeline itu.

/** D-074: transisi Hero → About di tempat (Hero lengket di bawah panggung). Satu gerak yang di-scrub:
 *  produk 3D, dok, "+" dan CTA turun keluar; judul Hero lebur silang ke judul About; ring Hero pindah dan mengecil menjadi
 *  ring About (pola tick ikut lebur silang); cahaya Hero lebur ke Warm Ivory; tema terang (D-072) saat Ivory sudah penuh. */
export const HERO = {
  len: 1,
  out: [0, .62],        // produk 3D dan dok turun keluar layar
  textOut: [.06, .46],  // judul Hero memudar naik
  textIn: [.4, .86],    // judul About muncul (keadaan awal Figma 40007401:1502)
  ring: [0, .92],       // ring pindah ke tengah dan mengecil
  swap: [.36, .82],     // pola tick Hero → pola About
  bg: [.1, .6],         // cahaya Hero → Warm Ivory
  theme: .58,           // tema terang (D-072): Ivory hampir penuh (navbar langsung gelap di atas Ivory), isi Hero sudah pergi
  away: .3,             // Hero tidak lagi menerima panah keyboard
} as const;
const H = HERO.len;
export const ABOUT = {
  split: [H + .4, H + 1.2],     // kata kiri ke kiri, kanan ke kanan (HP: ke atas dan ke bawah)
  portal: [H + .95, H + 1.55],  // portal lingkaran muncul berisi frame pertama Masuk (karton tertutup)
  expand: [H + 1.7, H + 2.5],   // portal melebar menutup layar
} as const;
/** awal formula: portal menutup layar */
export const F0 = ABOUT.expand[1];

/** D-092: di formula, posisi scroll tidak menggerakkan video. Ia hanya menentukan niat pengguna (diam atau maju, story.ts)
 *  dan batas tempat keadaan akhir harus sudah terlihat. Satuan = tinggi layar, dihitung dari F0. */
export const FORMULA = {
  len: 6.2,        // panjang pin sesudah portal penuh; ekornya di bawah Human moment yang sudah menutup layar (D-103)
  restIdle: .3,    // letak scroll saat diam (Putaran); tautan #boxes, #cleanse, … menuju ke sini
  restWhite: 4.7,  // letak scroll saat cahaya putih sudah tercapai = awal Human moment (t = 1 di human.ts)
  force: 2,        // dorongan yang membuka portal boleh sejauh ini tanpa memicu Maju
  white: 4.4,      // lewat sini ke bawah, cahaya putih langsung dimunculkan supaya terlihat sebelum pin lepas
  melt: .45,       // detik sebelum Maju habis: latar mulai melebur menjadi latar Human moment (D-103)
  idle: .1,        // lewat sini ke atas, state diam langsung dimunculkan supaya portal menutup dengan produk berdiri
} as const;
export const TOTAL = F0 + FORMULA.len;
/** Masuk mulai saat portal sudah melebar sejauh ini (lingkaran ± 2/3 dari ukuran penuh) */
export const PLAY_AT = ABOUT.expand[0] + .88 * (ABOUT.expand[1] - ABOUT.expand[0]);

/** halaman ini hasil muat ulang (bukan dibuka lewat tautan) */
export const reloaded = () => (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload';
