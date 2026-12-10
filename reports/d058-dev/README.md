# D-058 Developer: CTA kaca, mode gelap, tombol "+" dan detail

Cabang `dev-d045-intro-hero`, tiga commit terpisah:

| Commit | Isi |
|---|---|
| `93bbea5` | CTA kaca: label + lingkaran kaca bening dengan panah ↗, kilap mengikuti penunjuk (`gsap.quickTo`), panah bergeser saat hover. Varian tanpa label: `CTA_VARIANT = 'circle'` di `web/src/flags.ts` (atau `?cta=circle` untuk mencoba). |
| `8bdaba3` | Mode gelap: sakelar bulan/matahari di navbar (`aria-pressed`, label "Dark mode"), pilihan disimpan di `localStorage` (`luma-theme`, try/catch), default terang. Skrip kecil di `<head>` memasang tema sebelum render, jadi tidak ada kedip. Transisi warna 0,5 dtk; kanvas glow dilukis ulang dengan dasar Espresso dan cahaya warna produk lalu di-crossfade. Hero, navbar, dok, CTA, dan panel menu ikut; Intro tidak berubah. |
| `5873a34` | Tombol "+" dan detail lensa tekstur (lihat bawah). |

## Tombol "+" dan detail

- **Posisi tombol.** Satu tombol kaca 44 px per produk, posisinya diambil dari `hot` di `products.ts`.
  - Desktop: tombol di tepi kanan produk.
  - HP: produk menempel di tepi kanan layar, sehingga titik ditaruh di tepi kiri siluet (diukur dari kanal alfa render). Dengan begitu garis ke lensa tidak melintasi label botol.
- **Membuka.** Di desktop detail terbuka dengan hover atau fokus keyboard, dan klik menyematkannya. Di HP detail dibuka dan ditutup dengan ketuk, dan ketuk di luar menutupnya.
- **Isi detail.**
  - Desktop: lensa di kanan, teks rata kanan di tikungan garis (acuan 04).
  - HP: lensa di kiri setinggi titik, label dan tiga bahan di atasnya. Lebar teks dibatasi sampai sebelum titik, jadi tidak menimpa produk. Teks pengantar memudar selama detail terbuka.
- **Gerak.** Satu timeline GSAP:
  1. garis tergambar (0,45 dtk);
  2. lensa tumbuh dari ujung garis (0,55 dtk, mulai 0,28);
  3. label dan bahan masuk berurutan (mulai 0,4).
  - Menutup memakai timeline yang sama dibalik 2× lebih cepat.
  - Dengan reduced motion, detail hanya fade 0,2 dtk.
- **Ketahanan.** Hover keluar-masuk cepat dan ketuk cepat berakhir di keadaan yang konsisten. Berganti produk menutup detail dulu, baru isinya diganti. Esc menutup, dan `aria-expanded` mengikuti keadaan.
- **Tekstur.** Diambil dari `design/f2/r2/assets/tex-*.webp`, diperkecil ke 240/440 px AVIF+WebP (2–12 KB per berkas, total 120 KB untuk 16 berkas). Dimuat saat dibutuhkan (hover, fokus, atau ketuk) atau saat browser idle.

## Cek ringan (tanpa Lighthouse)

| Cek | Hasil |
|---|---|
| Hero, 4 produk × terang/gelap × 1440x900 dan 390x844 (`cek-hero.txt`) | **82/82** |
| Keyboard (`cek-keyboard.txt`), urutan Tab desktop kini termasuk sakelar tema | **21/21** |
| Navbar (`cek-navbar.txt`) | **41/41** |
| `npm run build` | lulus |
| Console | bersih di semua viewport dan interaksi |

- **Kontras** (teks disembunyikan, latar diambil dari persentil ke-5 piksel di bawahnya):
  - Label CTA: 6,5–11,5:1.
  - Teks detail: 7,2–9,8:1.
  - Semua di atas AA untuk keempat produk, terang dan gelap.
- **Tanpa kedip:** setelah muat ulang, latar sudah gelap (`rgb(19,10,13)`) saat `DOMContentLoaded`.
- **Tepi render di latar gelap:** tidak ada pinggiran putih. Pinggiran render menyatu dengan cahaya warna produk (`shots/hero-*-dark-*.jpg`).
- **Screenshot** ada di `shots/`:
  - `hero-<vp>-<tema>-<produk>.jpg`: keadaan awal.
  - `detail-<vp>-<tema>-<produk>.jpg`: detail terbuka.
- **Ukuran dan posisi:** `ukuran.json`.

## Risiko performa

- `backdrop-filter: blur()` kini dipakai di lingkaran CTA, tombol "+", dan dok: tiga lapisan kaca kecil di atas kanvas glow. Di HP kelas bawah ini bisa menambah biaya komposit saat produk berganti. Bila terasa berat, blur dapat diturunkan atau diganti latar semi-transparan tanpa blur.
- Mengganti tema melukis ulang kanvas glow sekali di worker, lalu crossfade. Biaya hanya muncul saat sakelar ditekan, tidak saat gulir.
- Tekstur detail kecil (≤12 KB) dan tidak ikut muatan awal, jadi tidak memengaruhi LCP.

## Catatan

- HP 375x667: lensa otomatis mengecil (R 34–50 px) agar muat di antara judul dan dok. Tata letak HP akan dirapikan lagi di D-059 (logo kiri, Moisturizer naik), termasuk posisi "+".

---

# D-059 Developer: Hero HP (logo kiri, Moisturizer naik)

Commit terpisah `fix(web): D-059 ...`. Bukti ada di `d059/`.

## Perubahan

- **Logo navbar HP di kiri.**
  - Di HP dan tablet potret, logo berada di kiri dan sejajar margin teks Hero (tepi kiri 20 px = `--pad` = teks pengantar).
  - Sakelar tema dan ikon menu tetap di kanan. Desktop tetap logo di tengah.
- **Akhir Intro menyambung ke logo tanpa mengubah Intro.** Wordmark sudut kiri atas di Intro sudah berada di margin yang sama. Saat belahan naik, logo navbar terlihat di tempat yang sama (`d059/intro-akhir-390x844.jpg`).
- **Moisturizer HP naik.**
  - Alas jar dipindah dari 836 ke 764 px desain, dan judul mengecil dari 78 ke 70 px desain.
  - Tutup, logo, dan nama produk kini utuh di atas dok. Hanya alas jar yang tertutup dok dan CTA.
  - Jar tetap 248 px tinggi desain, jadi kesan close-up terjaga (`d059/banding-moisturizer.jpg`).
- **Posisi tegak produk HP diukur dari tepi atas dok.**
  - Dok dan CTA berukuran px tetap. Dulu di 375x667 (skala 0,79) botol turun relatif terhadap dok, sehingga nama produk cleanser, toner, dan serum ikut tertutup.
  - Sekarang bagian yang tertutup dok sama di 390x844 dan 375x667. Di 390x844 posisi ketiga produk itu tidak berubah; di 375x667 ketiganya naik ±30 px dan namanya kini utuh di atas dok (`d059/banding-375x667-tiga-produk.jpg`).
- **Subteks HP sedikit lebih sempit** (44vw → 42vw), supaya ada jarak ke tutup jar di 375x667.
- **Tombol "+" mengikuti posisi baru.**
  - Moisturizer: di sudut kiri tutup jar.
  - Detail HP: di layar pendek teks dipadatkan (tanpa indeks formula, bahan 12 px) dan lensa mengecil sampai R 30–50 px, supaya muat di antara judul dan dok. Sebelumnya di 375x667 lensa menabrak dok pada cleanser dan serum.

## Cek ringan (tanpa Lighthouse)

| Cek | Sebelum | Sesudah |
|---|---|---|
| Hero 390x844 dan 375x667, 4 produk, terang dan gelap, termasuk detail terbuka (`sebelum-cek-hero.txt`, `sesudah-cek-hero.txt`) | 78/82, lensa menabrak dok di 375x667 | **123/123** (termasuk 1440x900) |
| Navbar (`cek-navbar.txt`): logo HP di kiri sejajar margin, desktop di tengah, tanpa tabrakan | – | **41/41** |
| Keyboard (`cek-keyboard.txt`) | – | **21/21** |
| Intro HP: 4,96 dtk sejak navigasi, LCP tetap Serum, console bersih | – | lulus |
| Build | – | lulus |

- **Screenshot:** `d059/sebelum/` dan `d059/sesudah/`, per viewport, tema, dan produk, masing-masing dalam keadaan awal dan detail terbuka.
- **Lembar ringkas:** `d059/lembar-*.jpg`.

## Risiko performa

Tidak ada risiko baru. Perubahan hanya pada posisi CSS dan geometri detail yang dihitung saat dibuka.
