# D-061 Developer: revisi Hero

Cek ringan (D-054), tanpa Lighthouse. Belum di-merge, push, atau deploy.

## Perubahan

| Poin | Hasil | Commit |
|---|---|---|
| 1. Dua tombol "+" | Kiri membuka label langkah, deskripsi, dan CTA. Kanan membuka detail lensa. Hanya satu panel terbuka. | `9444d8d` |
| 2. Cahaya "+" | Titik bercahaya dengan halo berdenyut 2,6 dtk (transform dan opacity). Diam saat reduced motion. | `acc5ee3` |
| 3. Mode gelap | Cahaya merah muda ke putih di pojok kiri bawah, dilukis dengan dither di kanvas glow, jadi tanpa banding. | `4fba98b` |
| 4. Menu | Teks dan ikon tutup ikut tema. "Add to ritual" memakai CTA kaca Hero. | `73b354d` |
| 5. Cincin | Berputar 36° per pergantian produk, selang-seling arah. ScrollTrigger dihapus dari bundel. | `7ae4c2e` |

## Keputusan kecil yang perlu diketahui PM

- **Panel kiri di HP** berupa kartu kaca di atas tombol, karena ruang di samping tombol terlalu sempit. Kartu menutup sebagian judul selama terbuka.
- **Tombol "+" di HP:** tombol lama (tepi kiri produk) menjadi tombol kiri; tombol lensa pindah ke tepi kanan produk. Detail lensa di HP kini tanpa garis penunjuk, karena garisnya akan melintasi label botol.
- **CTA bawah kiri di HP** sudah tidak ada (pindah ke panel). Posisi dok dan produk tidak diubah.
- **Cahaya pojok** merah muda untuk keempat produk, sesuai brief, termasuk Toner (amber) dan Moisturizer (sage).
- **Peredup lembut** muncul di belakang panel kiri desktop mode gelap. Tanpa itu kontras teks turun sampai 3,86:1.
- **Sudut putar cincin** dibuat kecil (36°). Jarak antar-garis hanya 2°, jadi putaran besar tampak berkedip atau terbalik.
- **CTA "Meet the …"** tidak lagi terlihat sebelum "+" kiri dibuka. Ini sesuai D-061, tetapi CTA utama Hero jadi kurang menonjol.

## Cek

| Cek | Hasil |
|---|---|
| Build (`tsc` + Vite) | lulus |
| `cek-d061.txt` (1440×900, 390×844, 375×667, 1280×800; terang dan gelap) | 49/49 |
| `cek-keyboard.txt` | 21/21 |
| `cek-hero.txt` | 82/82 |
| `cek-navbar.txt` | 41/41 |
| Console | bersih |

`scripts/ring-check.mjs` (putaran saat gulir) dihapus; penggantinya `scripts/d061-check.mjs`.

Belum diuji di perangkat HP asli atau Safari.

## Screenshot (`shots/`)

`hero-*` tertutup, `kiri-*` dan `kanan-*` panel terbuka, `menu-*` panel menu.
