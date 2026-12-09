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
src/intro/media.ts         titik pemasangan video Intro dan waktu koreografi (TIMING)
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

**Video Intro.** Isi `VIDEO` di `src/intro/media.ts` (contoh ada di komentar). Taruh berkas di `public/video/`. Intro lalu memutar video sebagai ganti still, dengan progres muat, tombol lewati, dan penerbangan logo ke navbar yang sama. Frame akhir harus berlatar Warm Ivory polos di tepi; `mark` adalah posisi logomark di frame akhir.

## Aset dan sumber

- Font: Marcellus, Instrument Serif italic, Inter (SIL OFL), dari `design/f2/assets/fonts`, di-subset Latin dasar + Latin-1 + tanda baca.
- Render Hero dan thumbnail dok keempat produk: render final 3D Designer (D-045, 3d@830b190, kamera rendah elevasi −14°).
- Logo kaca Intro: still bahan A dari `3d/reports/d036/stills/` (sementara, sampai video datang).
- Gambar dikelola Git LFS (`.gitattributes`); aktifkan LFS di pengaturan project hosting saat deploy.
