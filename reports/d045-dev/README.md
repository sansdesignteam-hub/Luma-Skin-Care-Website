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
| `4d9781f` | Video Intro logo kaca dari 3D (3d@7ee9157) menggantikan still: AV1 lalu H.264, versi potret, terbang ke navbar dari frame diam |
| (commit laporan ini) | Lighthouse ulang dengan video, screenshot dan frame baru, `cek-video-intro.txt`, README |

## Cek wajib

| Cek | Hasil |
| --- | --- |
| `npm run build` | Lulus (tsc + vite). Console: 0 error, 0 warning di 5 viewport (`shots/console.json`) |
| JS awal | 37,0 KB gzip (`index-*.js`, GSAP ± 28 KB). CSS 4,4 KB gzip. Worker glow 1,9 KB dimuat setelah paint pertama. Batas 200 KB. Video tidak termasuk JS: AV1 ± 255 KB (desktop) atau ± 251 KB (HP), hanya diunduh saat Intro tampil |
| Lighthouse, Intro aktif (video), mobile | Perf 99 · A11y 100 · BP 100 · LCP 1,36 s · TBT 0 ms · CLS 0 (run: 99, 99, 100) |
| Lighthouse, Intro aktif (video), desktop | Perf 99 · A11y 100 · BP 100 · LCP 0,36 s · TBT 0 ms · CLS 0 (run: 99, 99, 100) |
| Lighthouse, Intro dilewati, mobile | Perf 100 · A11y 100 · BP 100 · LCP 1,36 s · TBT 0 ms · CLS 0 (run: 100, 100, 100) |
| Lighthouse, Intro dilewati, desktop | Perf 100 · A11y 100 · BP 100 · LCP 0,35 s · TBT 0 ms · CLS 0 (run: 100, 100, 100) |
| Video Intro | `cek-video-intro.txt`: sumber yang diputar, waktu, elemen LCP, dan unduhan per kasus (lihat bagian Video Intro) |
| Keyboard, gerak dikurangi, kunjungan ulang | 17/17 lulus (`cek-keyboard.txt`, `node web/scripts/keys.mjs`) |
| Screenshot berdampingan dengan acuan 06 | `banding/serum-<viewport>.png`, 5 viewport |

Lighthouse dijalankan dengan `scripts/lighthouse-median.sh` pada build lokal (`vite preview` di port 4174, karena 4173 sedang dipakai server preview worktree `dev`), median 3 run, load average mesin ± 4. Ringkasan di `lighthouse/ringkasan.txt`; angka per run (FCP, LCP, elemen LCP, TBT, CLS, SI, unduhan video, long task) di `lighthouse/intro-aktif.json` dan `lighthouse/intro-dilewati.json`. Angka versi still (sebelum video) disimpan di `lighthouse/still/`.

**TBT mobile.** Pada pengukuran versi still, TBT mobile dengan Intro dilewati bervariasi 0, 559, dan 192 ms karena mesin sedang sibuk (load average ± 14; data di `lighthouse/still/`). Pengukuran ulang dengan video, di mesin yang lebih tenang, memberi TBT 0 ms di keenam run mobile (Intro aktif satu run 26 ms).

**Video Intro tidak menjadi LCP dan tidak menunda Hero.** Di keduabelas run, elemen LCP adalah `<img>` Serum Hero (`serum-443.avif`). LCP mobile 1,36 s sama dengan atau tanpa Intro. Gambar Hero dan judul sudah ada di HTML awal di bawah lapisan Intro, dengan `fetchpriority=high`, dan permintaannya berangkat sebelum skrip yang membuat `<video>`.

## Render Hero final (3d@830b190)

- `npm run assets` menyalin `<produk>-desktop|mobile|thumb.{avif,webp}` dari `3d/design/3d/hero/` ke `web/public/img/` tanpa encode ulang. `manifest.json` disalin ke `web/src/generated/hero-manifest.json`.
- Penempatan botol membaca `base_centre_px` dan `product_height_px` dari manifest. Tata letak per produk sekarang memakai `ph` (tinggi tampil produk dalam px desain), bukan skala gambar, jadi render baru dengan resolusi lain tidak mengubah tata letak.
- `ph` dipertahankan sama dengan tinggi tampil render sementara: Cleanser 1007, Toner 881, Serum 892, Moisturizer 539 (desktop, kanvas 1440×900); 516, 505, 523, 248 (mobile, kanvas 390×844).
- Thumbnail dok memakai berkas thumb dari 3D apa adanya, termasuk ruang di sekeliling produk. Tingginya dihitung dari tinggi tampak dalam mm (`product_height_px ÷ px_per_mm_at_axis`) dikali satu skala bersama, jadi keempatnya tetap berskala fisik sama.
- Serum 1440×900 dibandingkan dengan acuan 06 (`banding/serum-1440x900.png`): lebar badan botol 142 px di build dan 144 px di acuan (pada lebar 720 px). Ujung pipet di build ± 10 px desain lebih rendah. Jaraknya ke acuan sekitar 1 %, jadi tidak saya ubah.
- Untuk Toner dan Moisturizer, render sementara sebelumnya memakai kamera setinggi mata. Render final memakai kamera rendah yang sama dengan Cleanser dan Serum, jadi keempatnya kini konsisten.

## Video Intro (3d@7ee9157)

- Berkas dari `3d/design/3d/intro/video/` disalin apa adanya ke `web/public/video/` (`npm run assets`): AV1 dan H.264 untuk desktop (1920×1080) dan HP (1080×1920), plus poster frame pertama. Poster frame terakhir tidak dipakai.
- `<video>` dibuat skrip sebaris di akhir `<body>` hanya bila Intro aktif (kunjungan pertama, tanpa reduced motion), jadi video mulai dimuat dan berputar saat HTML diurai tanpa menunggu bundel JS. Layar potret memakai versi HP. Urutan sumber: AV1 (`av01.0.08M.10`) lalu H.264 (`avc1.640033`). Poster = frame pertama (Espresso, 3 KB).
- Waktu (`VIDEO_TIMING` di `web/src/intro/media.ts`), diukur dari frame video: tepi frame menjadi gading pada 1,3–1,5 dtk, jadi pada 1,3 dtk tombol lewati dan progres berganti gelap. Gambar diam total mulai 2,07 dtk, jadi pada 2,1 dtk (bila aset Hero siap) logo mulai terbang. Sisa video 2,1–2,8 dtk adalah frame diam yang sama dan tidak perlu ditonton.
- Sambungan ke navbar: pada 2,1 dtk latar Intro diganti Warm Ivory (sama dengan tepi frame #F8F1E7, jadi tidak terlihat), video di-mask radial ke 1,25 × kotak logo dari laporan 3D (desktop 700,2 · 258,0 · 1219,8 · 822,0; HP 280,2 · 678,0 · 799,8 · 1242,0, dihitung ulang untuk `object-fit: cover`), latar memudar memperlihatkan Hero, dan lapisan video mengecil ke logomark navbar dalam 0,7 dtk. Logomark navbar muncul di 0,28 dtk terakhir, wordmark menyusul.
- Lama Intro: logo mendarat ± 2,7–2,8 dtk setelah video mulai (frame 2849 ms di `frames/frames-intro-390x844.png`) (video mulai 0,1–0,26 dtk setelah `domcontentloaded`); Intro dilepas penuh setelah Hero selesai masuk, ± 3,5–3,7 dtk. Versi still sebelumnya ± 1,85 dtk dan ± 2,55 dtk.
- Progres jujur: bobot ≈ KB berkas: font Marcellus 14, Inter 24, gambar Hero 60, glow 12, dan video sesuai sumber yang dipilih (AV1 ± 260, H.264 1.270 desktop atau 809 HP). Garis dan angka tampil dari 0,15 dtk; setelah 100 % ditahan sebentar lalu memudar.
- Pengaman: video tidak berputar dalam 1,6 dtk (jaringan lambat, autoplay diblokir), macet lebih dari 1,2 dtk, atau semua sumber gagal → Intro dilewati dan Hero langsung tampil. Aset Hero belum siap pada 2,1 dtk → frame diam ditahan sampai siap, paling lama 4,5 dtk.
- Lewati, Esc, reduced motion, dan kunjungan ulang tetap seperti sebelumnya (17/17 cek keyboard lulus). Lewati juga menjeda video, dan lapisan Intro dihapus dari DOM setelah selesai, jadi unduhan yang tersisa dibatalkan.
- Still bahan A tetap ada sebagai cadangan (`VIDEO = null`), tetapi tidak dimuat selama video terpasang.

Hasil `node web/scripts/intro-video.mjs` (`cek-video-intro.txt`):

| Kasus | Sumber yang diputar | Video mulai | Intro dilepas | Elemen LCP | Unduhan video |
| --- | --- | --- | --- | --- | --- |
| 1440×900, 1280×800 | `intro-desktop-av1.mp4` | 0,15–0,26 dtk | ± 3,65–3,73 dtk | `<img>` Serum Hero | poster + AV1 desktop |
| 768×1024, 390×844, 375×667 (potret) | `intro-mobile-av1.mp4` | ± 0,1 dtk | ± 3,5 dtk | `<img>` Serum Hero | poster + AV1 HP |
| `?intro=0` dan reduced motion | tidak ada | tidak ada | langsung | `<img>` Serum Hero | tidak ada |
| AV1 diblokir | `intro-desktop-h264.mp4` | 0,18 dtk | 3,67 dtk | `<img>` Serum Hero | poster, AV1 (gagal), H.264 |
| Semua video diblokir | tidak ada | tidak ada | 0,3 dtk (dilewati) | `<img>` Serum Hero | poster, AV1 dan H.264 (gagal) |

## Bukti

| Berkas | Isi |
| --- | --- |
| `shots/hero-<produk>-<vp>.png` | Hero empat produk × 5 viewport (1440×900, 1280×800, 768×1024, 390×844, 375×667) |
| `shots/intro-awal\|tengah\|akhir-<vp>.png` | Intro video pada ± 0,7 s (logo berputar di Espresso), ± 2,1 s (frame diam di Warm Ivory), ± 2,6 s (logo terbang atau Hero masuk), 5 viewport |
| `frames/frames-intro-<vp>.png` | Urutan frame Intro video → Hero (screencast 4,2 dtk, cap waktu ms), 1440 dan 390 |
| `frames/frames-switch-<vp>.png` | Urutan frame berganti produk Serum → Toner, 1440 dan 390 |
| `banding/serum-<vp>.png` | Acuan 06 berdampingan dengan build; viewport lanskap ≥ 1000 px dibanding versi desktop, sisanya dibanding versi mobile |
| `shots/fokus-*.png`, `shots/menu-390x844.png` | Fokus terlihat pada Skip intro dan dok; menu mobile terbuka |
| `acuan-intro/<situs>.png` | Lembar frame 0–12 dtk pertama ketiga situs acuan Intro (1440×900) |
| `lighthouse/` | Ringkasan dan angka per run |
| `cek-keyboard.txt` | Hasil 17 cek keyboard, gerak dikurangi, dan kunjungan ulang |
| `cek-video-intro.txt` | Cek video Intro: sumber, waktu, elemen LCP, unduhan, cadangan H.264, video gagal |

Rekaman ulang: `node web/scripts/shots.mjs`, `node web/scripts/keys.mjs`, `node web/scripts/intro-video.mjs`, `node web/scripts/ref-intro.mjs <dir>`, `node web/scripts/sheet.mjs` (lihat `web/README.md`).

## Situs acuan Intro (moodboard Layout V4 section 00)

Rekaman 9,5 detik pertama setiap situs ada di `acuan-intro/`.

| Situs | Yang terjadi | Waktu | Cara selesai | Yang dipinjam | Yang tidak dipinjam |
| --- | --- | --- | --- | --- | --- |
| Bright Biotech | Lencana logomark muncul sendirian di layar hijau polos, lalu halaman masuk dengan judul yang naik per baris di balik masker | Logo ± 0,9 s, judul utuh ± 3,4 s | Lapisan pembuka disapu, Hero langsung hidup | Mulai dari logomark saja (identitas, bukan layar loading); judul Hero masuk per baris | Kilasan halaman lain sebelum Hero (± 1,7 s) terasa seperti kedipan |
| True Kind | Layar gelap dengan angka serif besar 00 → 99, lalu wordmark dibuka garis tipis, lalu disapu ke Hero foto | Angka 0–3,9 s, wordmark ± 4,5–5,8 s, Hero ± 6,4 s | Garis tipis membuka wordmark, lalu sapuan | Progres berupa angka dan garis tipis yang tenang | Durasi lebih dari 6 s dan wordmark (moodboard: hanya logomark, ± 1,8 s) |
| Duyu | Latar putih, wordmark kecil di kiri atas dan persen kecil di kanan atas, produk berputar di tengah | 0 → 100 % ± 0,5–3,5 s, judul Hero ± 4,9 s | Objek tengah menghilang, judul naik per baris, navbar muncul | Objek tunggal di tengah dengan progres kecil di tepi; progres mengikuti pemuatan; navbar muncul setelah objek pergi | Latar putih (moodboard: espresso ke Warm Ivory) |

Bentuk akhir Luma dari ketiganya: logomark kaca berputar ke frontal di atas Espresso dengan kilau cahaya (video 3D; Bright Biotech). Garis tipis dan angka tiga digit di tepi bawah mengikuti pemuatan yang sebenarnya (True Kind, Duyu). Warm Ivory terbuka dari kilau di belakang logo, logo mengecil ke posisi logomark navbar, lalu Hero masuk per baris (Duyu, Bright Biotech). Logo mendarat ± 2,7–2,8 dtk setelah video mulai, mengikuti durasi video 2,8 dtk dari 3D (moodboard awalnya ± 1,8 dtk).

## Keputusan kecil

Semua angka gerak bisa diubah di satu tempat: `VIDEO_TIMING` dan `TIMING` di `web/src/intro/media.ts`, dan `MOTION` di `web/src/hero/hero.ts`.

1. **Teknologi:** Vite + TypeScript tanpa framework UI, GSAP core. ScrollTrigger belum dipakai karena Intro dan Hero tidak bergantung pada scroll. Alasannya ada di `web/README.md`.
2. **Markup dirender saat build:** judul dan gambar Hero (kandidat LCP) sudah ada di HTML awal. Modul yang sama dipakai browser saat berganti produk.
3. **Kapan Intro tampil:** hanya pada kunjungan pertama, dicatat dengan cookie `luma_intro` (1 tahun). Cookie dipilih karena skrip sebaris di `<head>` bisa membacanya sebelum render pertama tanpa berkedip. Intro tidak pernah tampil bila `prefers-reduced-motion: reduce`. `?intro=1` dan `?intro=0` tersedia untuk pengujian.
4. **Urutan Intro (video):** video berputar sejak HTML diurai; pada 1,3 dtk warna tombol lewati dan progres berganti gelap; pada 2,1 dtk (frame diam) logo terbang ke navbar dalam 0,7 dtk. Bila aset Hero belum siap, frame diam ditahan, paling lama 4,5 s (`maxWait`). Urutan still lama (sapuan 0,6 s, mekar 0,6 s, terbang 0,7 s) tetap ada sebagai cadangan.
5. **Progres jujur:** bobot tugas kira-kira mengikuti ukuran berkas: font Marcellus, font Inter, decode gambar Hero, bitmap glow, dan video Intro yang dipilih. Angkanya tidak pernah dipalsukan dengan pengatur waktu.
6. **Lewati:** tombol "Skip intro" adalah elemen pertama yang dijangkau Tab, dan Esc juga melewati Intro. Fokus lalu pindah ke `<main>`. Hero tetap masuk dengan versi singkat.
7. **Video Intro dimuat lewat skrip sebaris, bukan dari bundel JS:** video mulai ± 0,1 dtk setelah HTML diurai. Bila menunggu bundel JS (yang berjalan setelah paint pertama), di HP lambat layar Espresso polos akan bertahan lebih lama. Gambar Hero tetap berangkat lebih dulu karena berada lebih awal di dokumen dengan `fetchpriority=high`.
8. **Berganti produk:** penanda dok bergeser 0,5 s. Botol lama turun dan memudar, sementara kata judul lama naik keluar dari maskernya per baris (0,34 s, jeda 0,04 s). Cahaya lalu berganti ke warna produk baru, botol baru naik (0,7 s), kata judul baru masuk per baris (jeda 0,06 s), dan teks pengantar lebur. Bila pengguna menekan beberapa kali dengan cepat, animasi dipercepat 1,6× dan berakhir di pilihan terakhir.
9. **Cara berganti:** klik dok, tombol panah, tombol panah keyboard (di dok, dan di mana pun selama Hero terlihat dan fokus tidak sedang di tautan atau tombol lain), Home/End, dan geser horizontal di layar sentuh (`touch-action: pan-y` supaya gulir vertikal tetap jalan). Tidak ada pergantian otomatis.
10. **"Add to ritual":** menggulir ke `#collection` karena keranjang belum ada (D-040).
11. **Tata letak:** desktop memakai kanvas 1440×900 dan mobile kanvas 390×844, keduanya diskalakan dengan `--u`. Tablet potret (768×1024) memakai kanvas mobile. Batasnya `min-aspect-ratio: 6/5` dan lebar minimal 1000 px.
12. **Ukuran judul Toner di desktop:** 144 px (produk lain 130–184 px), dengan botol digeser 50 px ke kiri, karena "A LITTLE," pada 184 px tidak muat di kanan botol.
13. **Render 3D dipasang tanpa encode ulang:** berkas dari 3D (AVIF/WebP q88–92) dipakai apa adanya. Gambar LCP Serum di desktop 76 KB (AVIF).
14. **Batas video:** mulai paling lambat 1,6 dtk dan macet paling lama 1,2 dtk; lewat dari itu Intro dilewati. Angka ini pilihan saya; di jaringan lambat pengguna lebih mungkin langsung melihat Hero daripada video.

## Belum terbukti

- **Safari desktop belum diuji.** `safaridriver` terpasang, tetapi Remote Automation belum aktif dan pengaktifannya butuh izin pengguna. Semua bukti berasal dari Chrome (puppeteer-core). Yang paling perlu dicek di Safari: pemilihan H.264 bila Safari tidak punya dekoder AV1, autoplay video ber-`muted` dan `playsinline` (di iPhone dengan Mode Daya Rendah autoplay bisa diblokir, sehingga Intro akan dilewati), `mask-image` radial pada video saat terbang, `inert`, `requestIdleCallback` (sudah ada fallback), dan `OffscreenCanvas` di worker glow.
- **Cadangan H.264 hanya diuji dengan memblokir AV1 di Chrome,** bukan di browser tanpa AV1. Tepi frame akhir H.264 menurut 3D menyimpang sampai 4 tingkat per piksel karena dither, jadi sambungan ke latar Ivory saat mask dipasang bisa sedikit terlihat; belum ditonton.
- **Lighthouse tidak memperlambat unduhan video sungguhan** (throttling disimulasikan). Perilaku di 3G/4G lambat nyata, termasuk berapa sering Intro dilewati oleh batas 1,6 dtk, belum diukur.
- **Halo Champagne di sekitar logo ikut terbang** di atas Hero (mask 1,25 × kotak logo). Terlihat sebagai bercak hangat yang mengecil selama 0,7 dtk; belum dinilai Visual.
- **Gerak hanya dicek lewat urutan frame headless,** bukan dilihat langsung pada 60 fps di perangkat nyata. Rasa sentuh di HP sungguhan (geser) juga belum dicoba di perangkat; yang ada hanya emulasi sentuh di Chrome.
- **Cek `antislop-ui` tidak dijalankan pada sesi lanjutan ini.** Perbandingan dengan acuan 06 dilakukan lewat screenshot berdampingan.
- **Perbandingan dengan acuan hanya ada untuk Serum,** karena acuan 06 hanya memuat Serum. Tata letak Cleanser, Toner, dan Moisturizer mengikuti prototipe r3/r2 dan belum disetujui Visual.
- **Moisturizer di 390×844 cukup mepet ke tepi kanan:** tepi kanan stoples berada ± 16 px dari tepi layar. Masih di dalam layar, tetapi belum dinilai Visual.
- Copy Toner dan Moisturizer yang terpasang mengikuti `context/copy.md` di main. Tidak ada penanda `TODO copy` yang tersisa.
