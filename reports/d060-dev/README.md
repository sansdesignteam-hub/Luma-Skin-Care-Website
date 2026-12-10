# D-060 Developer: pola lingkar tick di Hero

Acuan: `06-pola-lingkar-silea.jpg` (satu cincin titik di belakang botol) dan `07-pola-lingkar-osmo.jpg` (beberapa cincin tick).

## Bentuk

- **Satu SVG, tiga cincin tick.** Cincin berada di `web/src/markup/hero.ts` (`RINGS`, `ring()`) dan dirender saat build.
  - Ukuran cincin dari luar ke dalam: r 580 dengan 180 tick panjang 18; r 506 dengan 144 tick panjang 10; r 442 dengan 108 tick panjang 6.
  - Opasitas cincin: 1, 0,75, dan 0,5.
  - Tiap cincin hanya satu `<circle>` dengan `stroke-dasharray` dan `pathLength` = jumlah tick, jadi markup kecil (±0,5 KB).
- **Letak.** Cincin di belakang judul dan produk, di depan cahaya glow.
  - Desktop: diameter 1200 px desain, berpusat di (720, 560), di belakang botol.
  - HP: diameter 820 px desain, berpusat di belakang botol (x 300 dari kiri 390). Posisi tegaknya dihitung dari tepi atas dok, sama seperti produk (D-059).
- **Warna.** Token `--ring` dibuat sangat halus:
  - terang: Espresso dengan alfa 0,10;
  - gelap: Ivory dengan alfa 0,09.
  - Warna ikut transisi tema D-058.
  - Kontras judul, CTA, dan teks detail tidak berubah: `cek-hero.txt` 123/123, kontras teks detail masih ≥ 7:1.

## Gerak

- **Putaran mengikuti gulir.** `web/src/hero/ring.ts` memakai `gsap.fromTo(rotation 0 → 72°)` dengan ScrollTrigger `scrub: 1`, dari atas Hero sampai Hero keluar layar.
  - Yang berubah hanya `transform: rotate` pada satu elemen SVG.
  - Elemen itu punya lapisan sendiri (`will-change: transform`), jadi berputar tanpa layout dan tanpa melukis ulang.
- **Reduced motion.** Dengan `prefers-reduced-motion` cincin diam. Ini lewat `gsap.matchMedia`, jadi juga berlaku bila preferensi berubah saat halaman terbuka.
- **Pemuatan ScrollTrigger.** ScrollTrigger dimuat sebagai chunk terpisah setelah event `load`, karena cincin diam sampai pengguna menggulir. Bundel awal dan LCP tidak berubah.

## Cek ringan (tanpa Lighthouse)

| Cek | Hasil |
|---|---|
| `cek-cincin.txt`: 1440x900, 390x844, 375x667 × terang/gelap | **25/25** |
| `cek-hero.txt`: semua cek D-058/D-059 diulang dengan cincin terpasang | **123/123** |
| Navbar | **41/41** |
| Keyboard | **21/21** |
| Build | lulus |

- **Isi `cek-cincin.txt`:**
  - Putaran 0° → 28,8° di 40 % tinggi Hero, lalu kembali ke 0° saat digulir ke atas.
  - Hanya transform yang berubah; left, top, dan lebar tetap.
  - Pusat cincin berada di belakang produk.
  - Reduced motion: cincin diam.
  - Console bersih.
- **Screenshot:** `shots/cincin-<vp>-<tema>-0.jpg` (posisi gulir 0) dan `-40.jpg` (40 % Hero). Lembar ringkas HP: `lembar-hp.jpg`.

## Risiko performa

- **Memori GPU.** Lapisan cincin cukup besar, sehingga butuh memori GPU sekitar 1200² px × DPR² di desktop (±23 MB pada DPR 2) dan ±11 MB di HP 390 px DPR 2. Bila perlu ditekan, `will-change` bisa dipasang hanya selama Hero terlihat, atau diameter dikecilkan.
- **Unduhan tambahan.** ScrollTrigger menambah unduhan 44 KB (18 KB gzip). Unduhan ini terjadi setelah `load`, jadi tidak memengaruhi LCP.
