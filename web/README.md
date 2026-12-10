# Luma web

Landing page konsep Luma Beauté (D-002: design exploration untuk portofolio, bukan toko nyata). Saat ini berisi fondasi, Intro (D-046), dan Hero (D-045); sembilan section lain masih penanda kosong (D-035).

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
# atau dari web/: keduanya sekaligus, JSON mentah dan ringkasan disimpan
web/scripts/lighthouse-d046.sh http://localhost:4173/ reports/d046-dev/lighthouse
```

Butuh `npx lighthouse`, Chrome, dan `jq`. Skrip mencetak median 3 run untuk mobile dan desktop.

Bila port 4173 sudah dipakai worktree lain, jalankan `npx vite preview --port 4174 --strictPort` dan ganti port di URL. Skrip `shots.mjs`, `keys.mjs`, `intro-frames.mjs`, dan `intro-cases.mjs` membaca variabel `BASE` (mis. `BASE=http://localhost:4174/`).

## Bukti visual

```sh
npm run preview &
node scripts/shots.mjs ../reports/d045-dev/shots          # semua viewport: Hero empat produk, Intro, urutan frame
node scripts/sheet.mjs <dir> <prefix-frame> <out.png>      # lembar kontak dari urutan frame
node scripts/intro-frames.mjs ../reports/d046-dev/frames   # Intro D-046: frame per tahap + durasi tiap tahap (--net=slow4g, --vp=...)
node scripts/frames-sheet.mjs <dir> <prefix> <out.png>     # lembar kontak frame bernama (opsional --ref=acuan.jpg,...)
node scripts/intro-cases.mjs                               # Intro: kunjungan ulang, reduced motion, ?intro=0, aset gagal, elemen LCP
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
src/intro/media.ts         titik pemasangan klip logo 3D (CLIPS) dan semua angka waktu Intro (TIMING)
src/intro/copy.ts          teks dua sudut bawah Intro (D-047)
src/intro/intro.ts         Intro D-046: loading empat sudut, logo, wordmark, garis, dua belahan membuka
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

**Klip logo Intro (3D Designer, BRIEF-3d-d046): belum datang.** Sampai klip datang, `CLIPS = null` dan Intro memakai still logo kaca bahan A (D-041, `public/img/intro/glass-espresso-*`) yang digerakkan transform: naik dari bawah sambil berputar pada sumbu Y, bergoyang pelan, lalu naik keluar.
Memasang klip:
1. `LUMA_INTRO_CLIPS=<folder klip> npm run assets` menyalin semua `.mp4` dan `.avif` di folder itu ke `public/video/`.
2. Isi `CLIPS` di `src/intro/media.ts`: untuk `landscape` (1920×1080) dan `portrait` (1080×1920), tiap klip `enter`, `loop`, `exit` dengan sumber (AV1 dulu, lalu H.264; `kb` = ukuran berkas untuk bobot progres), poster, dan `duration`. Bila klip keluar hanya bisa mulai dari pose depan, set `exitFromFront: true`.
3. `npm run build`. Tidak ada kode lain yang perlu diubah: skrip sebaris (`page.ts`) membuat tiga `<video>` hanya bila Intro aktif, `intro.ts` menyambungnya (masuk → loop berulang selama loading → keluar). Klip berikutnya baru ditampilkan setelah frame pertamanya tersaji (`requestVideoFrameCallback`), jadi sambungan tidak berkedip.
4. Klip masuk tidak mulai dalam 1,6 dtk, klip macet 1,2 dtk, atau gagal dimuat: Intro dilewati dan Hero langsung tampil.

## Aset dan sumber

- Font: Marcellus, Instrument Serif italic, Inter (SIL OFL), dari `design/f2/assets/fonts`, di-subset Latin dasar + Latin-1 + tanda baca.
- Render Hero dan thumbnail dok keempat produk: render final 3D Designer (D-045, 3d@830b190, kamera rendah elevasi −14°).
- Logo kaca Intro: sementara still bahan A dari `3d/reports/d036/stills/` (D-041); klip D-046 menyusul. Video D-045 tidak dipakai lagi dan dihapus dari `public/` (tetap ada di riwayat git).
- Gambar dikelola Git LFS (`.gitattributes`); aktifkan LFS di pengaturan project hosting saat deploy.
