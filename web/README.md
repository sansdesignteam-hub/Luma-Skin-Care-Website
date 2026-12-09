# Luma web

Landing page konsep Luma Beauté (D-002: design exploration untuk portofolio, bukan toko nyata). Saat ini berisi fondasi, Intro, dan Hero (D-045); sembilan section lain masih penanda kosong (D-035).

## Menjalankan

```sh
cd web
npm install
npm run dev        # server pengembangan, http://localhost:5173
npm run build      # cek tipe (tsc) lalu build produksi ke dist/
npm run preview    # sajikan dist/ di http://localhost:4173
```

Parameter URL untuk pengujian:
- `?intro=1` memaksa Intro tampil, `?intro=0` melewatinya.
- Tanpa parameter, Intro tampil sekali per browser (cookie `luma_intro`, 1 tahun) dan tidak pernah tampil bila `prefers-reduced-motion: reduce`.

## Lighthouse (build lokal)

Jalankan dari akar repo, dengan `npm run preview` berjalan:

```sh
scripts/lighthouse-median.sh "http://localhost:4173/"          # Intro aktif (profil Lighthouse selalu baru)
scripts/lighthouse-median.sh "http://localhost:4173/?intro=0"  # Intro dilewati
```

Butuh `npx lighthouse`, Chrome, dan `jq`. Skrip mencetak median 3 run untuk mobile dan desktop.

Bila port 4173 sudah dipakai worktree lain, jalankan `npx vite preview --port 4174 --strictPort` dan ganti port di URL. Skrip `shots.mjs`, `keys.mjs`, dan `intro-video.mjs` membaca variabel `BASE` (mis. `BASE=http://localhost:4174/`).

## Bukti visual

```sh
npm run preview &
node scripts/shots.mjs ../reports/d045-dev/shots          # semua viewport: Hero empat produk, Intro, urutan frame
node scripts/sheet.mjs <dir> <prefix-frame> <out.png>      # lembar kontak dari urutan frame
```

`shots.mjs` memakai Chrome terpasang lewat `puppeteer-core` (variabel `CHROME` untuk path lain) dan mencatat error/warning console ke `console.json`.

## Pilihan teknologi

- **Vite + TypeScript tanpa framework UI.** Halaman ini satu dokumen dengan sedikit keadaan (produk aktif, Intro). Framework UI menambah JS awal tanpa memberi apa-apa di sini; anggaran JS awal 200 KB gzip lebih baik dipakai untuk 3D dan scroll di section berikutnya. Saat ini JS awal ± 36 KB gzip (GSAP ± 28 KB).
- **GSAP** (core) untuk semua gerak (D-034). ScrollTrigger belum dipakai karena Intro dan Hero tidak bergantung pada scroll; dipasang saat section berikutnya membutuhkannya.
- **Markup awal dirender saat build.** `vite.config.ts` memanggil `src/markup/page.ts`, modul yang sama dengan yang dipakai browser saat berganti produk. HTML awal sudah berisi judul dan gambar Hero (kandidat LCP), jadi tidak menunggu JS.
- **Glow Hero di Web Worker** (`src/hero/glow-paint.ts`): porting `design/f2/r3/assets/glow.js` dengan dither yang sama; medan dihitung pada grid kasar lalu diinterpolasi, sehingga tidak menambah Total Blocking Time.

## Struktur

```
index.html                 kerangka + skrip sebaris yang memutuskan Intro sebelum render pertama
vite.config.ts             menyuntikkan markup halaman saat build
src/main.ts                titik masuk
src/markup/                markup HTML (logo, navbar, Hero, Intro, penanda section)
src/hero/products.ts       data empat produk: copy, tata letak desktop/mobile, render, warna glow
src/hero/hero.ts           pergantian produk (klik, panah, keyboard, geser) dan angka gerak (MOTION)
src/hero/glow*.ts          cahaya panggung ber-dither (worker)
src/intro/media.ts         video Intro (VIDEO, VIDEO_TIMING) dan waktu koreografi still (TIMING)
src/intro/intro.ts         Intro: progres muat, lewati, terbang ke logo navbar
src/styles/                token (style guide + koreksi Q-14), dasar, navbar, Hero, Intro
public/fonts/              font subset (scripts/subset-fonts.sh, scripts/fallback-metrics.py)
public/img/                gambar AVIF + WebP hasil scripts/prepare-assets.mjs
```

## Tata letak Hero

Semua ukuran tampilan Hero dinyatakan dalam piksel desain dan dikalikan `--u`:
- Desktop (`min-aspect-ratio: 6/5` dan lebar ≥ 1000 px): kanvas 1440×900, `--u = min(100vw/1440, 100svh/900)`. Botol diukur dari tengah layar, alas dari tepi bawah.
- Selain itu (HP, tablet potret): kanvas 390×844, `--u = min(100vw/390, 100svh/844)`. Botol diukur dari tepi kanan dan bawah; judul dan teks mengalir dari atas.

Angka per produk ada di `src/hero/products.ts` (`desk`, `mob`).

## Mengganti aset sementara

**Render Hero (3D Designer, `design/3d/hero/` di worktree 3D, 3d@830b190).** Sudah terpasang untuk keempat produk. `npm run assets` menyalin `<produk>-desktop|mobile.{avif,webp}` ke `public/img/hero/<produk>-<lebar>.<ext>`, `<produk>-thumb.*` ke `public/img/thumb/`, dan `manifest.json` ke `src/generated/hero-manifest.json` (lokasi sumber bisa diganti dengan `LUMA_3D` atau `LUMA_HERO`). `src/hero/products.ts` membaca dari manifest:
- `base_centre_px` (titik alas) dan `product_height_px` berkas desktop → penempatan botol; `ph` per produk = tinggi tampil dalam px desain, jadi resolusi render boleh berubah tanpa mengubah tata letak.
- thumbnail dok: tinggi tampak (mm) = `product_height_px ÷ px_per_mm_at_axis`, dikali satu skala bersama (`THUMB_PX_PER_MM`) supaya keempatnya berskala fisik sama.
Render baru dengan nama berkas yang sama cukup dipasang dengan `npm run assets`, lalu `npm run build`.

**Video Intro (3D Designer, 3d@7ee9157, `design/3d/intro/video/`).** Sudah terpasang. `npm run assets` menyalin video dan poster frame pertama ke `public/video/`; konfigurasinya `VIDEO` dan `VIDEO_TIMING` di `src/intro/media.ts`.
- Skrip sebaris di akhir `<body>` (dari `src/markup/page.ts`) membuat `<video>` hanya bila Intro aktif: versi HP (1080×1920) untuk layar potret, desktop (1920×1080) selain itu; AV1 lebih dulu, H.264 sebagai cadangan; poster frame pertama. Kunjungan ulang, `?intro=0`, dan reduced motion tidak mengunduh video.
- `intro.ts` membaca waktu video: pada 1,3 dtk tombol lewati dan progres berganti gelap; pada 2,1 dtk (frame sudah diam) dan bila aset Hero siap, tepi frame di-mask ke sekitar logo (`mark`) lalu lapisan video mengecil ke logomark navbar.
- Video tidak mulai dalam 1,6 dtk, macet 1,2 dtk, atau gagal dimuat: Intro dilewati dan Hero langsung tampil.
- `VIDEO = null` mengembalikan koreografi still (cadangan, aset `public/img/intro/`).
- Cek: `node scripts/intro-video.mjs` (sumber yang diputar, waktu, elemen LCP, unduhan saat Intro tidak tampil, cadangan H.264, video gagal).

## Aset dan sumber

- Font: Marcellus, Instrument Serif italic, Inter (SIL OFL), dari `design/f2/assets/fonts`, di-subset Latin dasar + Latin-1 + tanda baca.
- Render Hero dan thumbnail dok keempat produk: render final 3D Designer (D-045, 3d@830b190, kamera rendah elevasi −14°).
- Logo kaca Intro: video 3D Designer (3d@7ee9157), 2,8 dtk, 30 fps. Still bahan A dari `3d/reports/d036/stills/` tetap ada sebagai cadangan.
- Gambar dikelola Git LFS (`.gitattributes`); aktifkan LFS di pengaturan project hosting saat deploy.
