# D-045 Developer: fondasi web, Intro, dan Hero

Branch `dev-d045-intro-hero` (dari main `eaa5cb1`). Brief: `briefs/BRIEF-dev-d045-intro-hero.md`. Cara menjalankan dan struktur kode: `web/README.md`.

```sh
cd web && npm install && npm run build && npm run preview   # http://localhost:4173  (?intro=1 paksa Intro, ?intro=0 lewati)
```

## Commit

| Commit | Isi |
| --- | --- |
| `d0e8342` | Fondasi Vite + TypeScript + GSAP, token (koreksi Serum Q-14), font subset, navbar, penanda 11 section |
| `22e2839` | Hero terang empat produk, glow ber-dither di worker, dok dan pergantian produk |
| `f7e3c60` | Intro logo kaca, progres muat jujur, lewati, terbang ke logo navbar |
| `5dbee42` | Optimasi: inisialisasi setelah paint pertama, bitmap glow dari worker, preload saat idle, cookie Intro |
| `b2c4e48` | Angka progres Intro hanya ditulis bila berubah; skrip cek keyboard dan rekam situs acuan |
| `290d4e0` | Render Hero final dari 3D (3d@830b190) dipasang mengikuti manifest; thumbnail dok dari 3D |
| `057178c` | README: cara memasang render dari manifest |

## Cek wajib

| Cek | Hasil |
| --- | --- |
| `npm run build` | Lulus (tsc + vite). Console: 0 error, 0 warning di 5 viewport (`shots/console.json`) |
| JS awal | 36,1 KB gzip (`index-*.js`, GSAP ± 28 KB). CSS 4,3 KB gzip. Worker glow 1,9 KB dimuat setelah paint pertama. Batas 200 KB |
| Lighthouse, Intro aktif, mobile | Perf 99 · A11y 100 · BP 100 · LCP 1,44 s · TBT 72 ms · CLS 0 (run: 94, 99, 100) |
| Lighthouse, Intro aktif, desktop | Perf 100 · A11y 100 · BP 100 · LCP 0,37 s · TBT 0 ms · CLS 0 (run: 99, 100, 100) |
| Lighthouse, Intro dilewati, mobile | Perf 97 · A11y 100 · BP 100 · LCP 1,55 s · TBT 192 ms · CLS 0 (run: 86, 97, 100) |
| Lighthouse, Intro dilewati, desktop | Perf 100 · A11y 100 · BP 100 · LCP 0,39 s · TBT 17 ms · CLS 0 (run: 100, 100, 100) |
| Keyboard, gerak dikurangi, kunjungan ulang | 17/17 lulus (`cek-keyboard.txt`, `node web/scripts/keys.mjs`) |
| Screenshot berdampingan dengan acuan 06 | `banding/serum-<viewport>.png`, 5 viewport |

Lighthouse dijalankan dengan `scripts/lighthouse-median.sh` pada `npm run preview` (median 3 run). Ringkasan di `lighthouse/ringkasan.txt`, angka per run (FCP, LCP, TBT, CLS, SI, long task) di `lighthouse/intro-aktif.json` dan `lighthouse/intro-dilewati.json`.

**Catatan TBT mobile.** Intro dilewati di mobile memberi TBT 0, 559, dan 192 ms pada tiga run. Total kerja main thread berbeda hampir delapan kali antar-run (± 320 ms dan ± 2.400 ms) dengan kode yang sama, dan sebagian besar masuk ke "Other". Saat diukur, mesin juga menjalankan worker lain (load average ± 14). Ulangan 5 run untuk URL yang sama memberi median Perf 100, TBT 87 ms (run: 74, 100, 100, 100, 100; `lighthouse/ulang-5run-intro-dilewati.txt`; bagian desktop terpotong batas waktu). Median memenuhi ambang, tetapi selisihnya ke 200 ms pada satu set run kecil. Sebaiknya diukur ulang di mesin yang tidak sedang dipakai sebelum rilis.

**Intro tidak menggagalkan LCP.** Dengan Intro aktif, LCP mobile 1,44 s dan desktop 0,37 s. Gambar Hero dan judul sudah ada di HTML awal (dirender saat build) di bawah lapisan Intro, jadi LCP tidak menunggu Intro selesai.

## Render Hero final (3d@830b190)

- `npm run assets` menyalin `<produk>-desktop|mobile|thumb.{avif,webp}` dari `3d/design/3d/hero/` ke `web/public/img/` tanpa encode ulang. `manifest.json` disalin ke `web/src/generated/hero-manifest.json`.
- Penempatan botol membaca `base_centre_px` dan `product_height_px` dari manifest. Tata letak per produk sekarang memakai `ph` (tinggi tampil produk dalam px desain), bukan skala gambar, jadi render baru dengan resolusi lain tidak mengubah tata letak.
- `ph` dipertahankan sama dengan tinggi tampil render sementara: Cleanser 1007, Toner 881, Serum 892, Moisturizer 539 (desktop, kanvas 1440×900); 516, 505, 523, 248 (mobile, kanvas 390×844).
- Thumbnail dok memakai berkas thumb dari 3D apa adanya, termasuk ruang di sekeliling produk. Tingginya dihitung dari tinggi tampak dalam mm (`product_height_px ÷ px_per_mm_at_axis`) dikali satu skala bersama, jadi keempatnya tetap berskala fisik sama.
- Serum 1440×900 dibandingkan dengan acuan 06 (`banding/serum-1440x900.png`): lebar badan botol 142 px di build dan 144 px di acuan (pada lebar 720 px). Ujung pipet di build ± 10 px desain lebih rendah. Jaraknya ke acuan sekitar 1 %, jadi tidak saya ubah.
- Untuk Toner dan Moisturizer, render sementara sebelumnya memakai kamera setinggi mata. Render final memakai kamera rendah yang sama dengan Cleanser dan Serum, jadi keempatnya kini konsisten.

## Bukti

| Berkas | Isi |
| --- | --- |
| `shots/hero-<produk>-<vp>.png` | Hero empat produk × 5 viewport (1440×900, 1280×800, 768×1024, 390×844, 375×667) |
| `shots/intro-awal\|tengah\|akhir-<vp>.png` | Intro pada 0,45 s, 1,1 s, dan 1,55 s, 5 viewport |
| `frames/frames-intro-<vp>.png` | Urutan frame Intro → Hero (screencast, cap waktu ms), 1440 dan 390 |
| `frames/frames-switch-<vp>.png` | Urutan frame berganti produk Serum → Toner, 1440 dan 390 |
| `banding/serum-<vp>.png` | Acuan 06 berdampingan dengan build; viewport lanskap ≥ 1000 px dibanding versi desktop, sisanya dibanding versi mobile |
| `shots/fokus-*.png`, `shots/menu-390x844.png` | Fokus terlihat pada Skip intro dan dok; menu mobile terbuka |
| `acuan-intro/<situs>.png` | Lembar frame 0–12 dtk pertama ketiga situs acuan Intro (1440×900) |
| `lighthouse/` | Ringkasan dan angka per run |
| `cek-keyboard.txt` | Hasil 17 cek keyboard, gerak dikurangi, dan kunjungan ulang |

Rekaman ulang: `node web/scripts/shots.mjs`, `node web/scripts/keys.mjs`, `node web/scripts/ref-intro.mjs <dir>`, `node web/scripts/sheet.mjs` (lihat `web/README.md`).

## Situs acuan Intro (moodboard Layout V4 section 00)

Rekaman 9,5 detik pertama setiap situs ada di `acuan-intro/`.

| Situs | Yang terjadi | Waktu | Cara selesai | Yang dipinjam | Yang tidak dipinjam |
| --- | --- | --- | --- | --- | --- |
| Bright Biotech | Lencana logomark muncul sendirian di layar hijau polos, lalu halaman masuk dengan judul yang naik per baris di balik masker | Logo ± 0,9 s, judul utuh ± 3,4 s | Lapisan pembuka disapu, Hero langsung hidup | Mulai dari logomark saja (identitas, bukan layar loading); judul Hero masuk per baris | Kilasan halaman lain sebelum Hero (± 1,7 s) terasa seperti kedipan |
| True Kind | Layar gelap dengan angka serif besar 00 → 99, lalu wordmark dibuka garis tipis, lalu disapu ke Hero foto | Angka 0–3,9 s, wordmark ± 4,5–5,8 s, Hero ± 6,4 s | Garis tipis membuka wordmark, lalu sapuan | Progres berupa angka dan garis tipis yang tenang | Durasi lebih dari 6 s dan wordmark (moodboard: hanya logomark, ± 1,8 s) |
| Duyu | Latar putih, wordmark kecil di kiri atas dan persen kecil di kanan atas, produk berputar di tengah | 0 → 100 % ± 0,5–3,5 s, judul Hero ± 4,9 s | Objek tengah menghilang, judul naik per baris, navbar muncul | Objek tunggal di tengah dengan progres kecil di tepi; progres mengikuti pemuatan; navbar muncul setelah objek pergi | Latar putih (moodboard: espresso ke Warm Ivory) |

Bentuk akhir Luma dari ketiganya: logomark kaca dibuka sapuan cahaya di atas Espresso (Bright Biotech). Garis tipis dan angka tiga digit di tepi bawah mengikuti pemuatan aset Hero yang sebenarnya (True Kind, Duyu). Warm Ivory mekar dari sorot logo, logo mengecil ke posisi logomark navbar, lalu Hero masuk per baris (Duyu, Bright Biotech). Total ± 1,85 s bila aset sudah siap.

## Keputusan kecil

Semua angka gerak bisa diubah di satu tempat: `TIMING` di `web/src/intro/media.ts` dan `MOTION` di `web/src/hero/hero.ts`.

1. **Teknologi:** Vite + TypeScript tanpa framework UI, GSAP core. ScrollTrigger belum dipakai karena Intro dan Hero tidak bergantung pada scroll. Alasannya ada di `web/README.md`.
2. **Markup dirender saat build:** judul dan gambar Hero (kandidat LCP) sudah ada di HTML awal. Modul yang sama dipakai browser saat berganti produk.
3. **Kapan Intro tampil:** hanya pada kunjungan pertama, dicatat dengan cookie `luma_intro` (1 tahun). Cookie dipilih karena skrip sebaris di `<head>` bisa membacanya sebelum render pertama tanpa berkedip. Intro tidak pernah tampil bila `prefers-reduced-motion: reduce`. `?intro=1` dan `?intro=0` tersedia untuk pengujian.
4. **Urutan Intro (still):** sapuan cahaya 0,6 s, tahan minimal 0,1 s, Ivory mekar 0,6 s, terbang ke navbar 0,7 s. Bila aset Hero belum siap, Intro berhenti sebelum Ivory mekar dan menunggu, paling lama 4,5 s (`maxWait`). Setelah itu Intro tetap selesai.
5. **Progres jujur:** bobot tugas kira-kira mengikuti ukuran berkas: font Marcellus, font Inter, decode gambar Hero, bitmap glow, dan gambar Intro. Angkanya tidak pernah dipalsukan dengan pengatur waktu.
6. **Lewati:** tombol "Skip intro" adalah elemen pertama yang dijangkau Tab, dan Esc juga melewati Intro. Fokus lalu pindah ke `<main>`. Hero tetap masuk dengan versi singkat.
7. **Video Intro:** titik pasang `VIDEO` di `media.ts` sudah siap untuk AV1 + H.264, poster, versi lanskap dan potret, serta posisi `mark` di frame akhir. Saat video diisi, Intro memutarnya penuh layar, lalu tepi Ivory di-mask ke sekitar logo dan logo diterbangkan ke navbar seperti versi still.
8. **Berganti produk:** penanda dok bergeser 0,5 s. Botol lama turun dan memudar, sementara kata judul lama naik keluar dari maskernya per baris (0,34 s, jeda 0,04 s). Cahaya lalu berganti ke warna produk baru, botol baru naik (0,7 s), kata judul baru masuk per baris (jeda 0,06 s), dan teks pengantar lebur. Bila pengguna menekan beberapa kali dengan cepat, animasi dipercepat 1,6× dan berakhir di pilihan terakhir.
9. **Cara berganti:** klik dok, tombol panah, tombol panah keyboard (di dok, dan di mana pun selama Hero terlihat dan fokus tidak sedang di tautan atau tombol lain), Home/End, dan geser horizontal di layar sentuh (`touch-action: pan-y` supaya gulir vertikal tetap jalan). Tidak ada pergantian otomatis.
10. **"Add to ritual":** menggulir ke `#collection` karena keranjang belum ada (D-040).
11. **Tata letak:** desktop memakai kanvas 1440×900 dan mobile kanvas 390×844, keduanya diskalakan dengan `--u`. Tablet potret (768×1024) memakai kanvas mobile. Batasnya `min-aspect-ratio: 6/5` dan lebar minimal 1000 px.
12. **Ukuran judul Toner di desktop:** 144 px (produk lain 130–184 px), dengan botol digeser 50 px ke kiri, karena "A LITTLE," pada 184 px tidak muat di kanan botol.
13. **Render 3D dipasang tanpa encode ulang:** berkas dari 3D (AVIF/WebP q88–92) dipakai apa adanya. Gambar LCP Serum di desktop 76 KB (AVIF).

## Belum terbukti

- **Safari desktop belum diuji.** `safaridriver` terpasang, tetapi Remote Automation belum aktif dan pengaktifannya butuh izin pengguna. Semua bukti berasal dari Chrome (puppeteer-core). Yang paling perlu dicek di Safari: `mask-image` dengan custom property `--m` pada sapuan Intro, `inert`, `requestIdleCallback` (sudah ada fallback), dan `OffscreenCanvas` di worker glow.
- **Video Intro belum ada.** Jalur video di `intro.ts` sudah ditulis tetapi belum pernah diputar dengan berkas sungguhan. Intro saat ini masih memakai still bahan A.
- **TBT mobile dengan Intro dilewati bervariasi** antara 0 dan 559 ms per run di mesin yang sedang sibuk (lihat catatan di atas). Median lulus, tetapi angka di mesin yang tenang belum diukur.
- **Gerak hanya dicek lewat urutan frame headless,** bukan dilihat langsung pada 60 fps di perangkat nyata. Rasa sentuh di HP sungguhan (geser) juga belum dicoba di perangkat; yang ada hanya emulasi sentuh di Chrome.
- **Cek `antislop-ui` tidak dijalankan pada sesi lanjutan ini.** Perbandingan dengan acuan 06 dilakukan lewat screenshot berdampingan.
- **Perbandingan dengan acuan hanya ada untuk Serum,** karena acuan 06 hanya memuat Serum. Tata letak Cleanser, Toner, dan Moisturizer mengikuti prototipe r3/r2 dan belum disetujui Visual.
- **Moisturizer di 390×844 cukup mepet ke tepi kanan:** tepi kanan stoples berada ± 16 px dari tepi layar. Masih di dalam layar, tetapi belum dinilai Visual.
- Copy Toner dan Moisturizer yang terpasang mengikuti `context/copy.md` di main. Tidak ada penanda `TODO copy` yang tersisa.
