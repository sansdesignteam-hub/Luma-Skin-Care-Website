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
- Tanpa parameter, Intro tampil setiap kali halaman dimuat (D-066) dan tidak pernah tampil bila `prefers-reduced-motion: reduce`.
- `?video=still` memakai gambar diam di section formula (cadangan D-092).
- `?3d=0` mematikan produk Hero 3D (gambar diam saja). `HERO_3D_PHONE` di `src/flags.ts` mematikan 3D khusus HP.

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
node scripts/intro-cases.mjs                               # Intro: muat dua kali, reduced motion, ?intro=0, aset gagal, elemen LCP
node scripts/intro-seams.mjs                               # Intro: sambungan klip di browser (frame kosong, pose, playbackRate)
node scripts/hero3d-check.mjs ../reports/d070-dev            # produk Hero 3D (D-070): empat produk, drag, keyboard, cadangan, unduhan
```

Section formula (D-092, D-093), dengan `BASE` menunjuk ke preview:

```sh
node scripts/prepare-formula.mjs video|stills|check|all     # video dan gambar diam dari master D-091 (tidak di git)
node scripts/build-set3d.mjs [cartons]                     # D-108: bundel public/hero3d/ (dan model karton); butuh branch 3d di git
node scripts/d108-stills.mjs                                # D-108: gambar diam karton tertutup
BASE=http://localhost:4185/ node scripts/d108-check.mjs [layout,kartu,tautan,diam,perf,aset]   # Collection, penutup, footer (lewat scripts/d105-serve.mjs)
node scripts/d092-check.mjs ../reports/d092-dev cases|shots|idle
node scripts/d092-strips.mjs ../reports/d092-dev            # strip frame di tiap pergantian video + selisih antarframe
node scripts/d092-navtone.mjs                               # kontras navbar di atas video
OLD=<url build lama> node scripts/d092-regress.mjs <out.json> # Hero, About, navbar dibandingkan build lama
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
src/hero/stage3d.ts        produk Hero 3D (D-068, D-070): gerbang, muat saat Intro, tukar gambar diam ↔ kanvas, cadangan
public/hero3d/             modul 3D: hero3d.js (Hero, modal) dan set3d.js (Collection, D-108), satu three.js 0.170 bersama; model WebP; karton terkompres di carton/. Dibangun ulang scripts/build-set3d.mjs dari branch 3d @71055f2 + set3d/
src/markup/                markup HTML (logo, navbar, Hero, Intro, penanda section)
src/hero/products.ts       data empat produk: copy, tata letak desktop/mobile, render, warna glow
src/hero/hero.ts           pergantian produk (klik, panah, keyboard, geser) dan angka gerak (MOTION)
src/hero/glow*.ts          cahaya panggung ber-dither (worker)
src/intro/media.ts         titik pemasangan klip logo 3D (CLIPS) dan semua angka waktu Intro (TIMING)
src/intro/copy.ts          teks dua sudut bawah Intro (D-047)
src/intro/intro.ts         Intro D-046: loading empat sudut, logo, wordmark, garis, dua belahan membuka
src/story/plan.ts          panjang pin dan ambang scroll section formula (D-092)
src/story/story.ts         timeline Hero → About → portal, dan niat pengguna (diam atau maju) untuk video
src/story/gesture.ts       membedakan scroll baru dari sisa inersia
src/story/video.ts         mesin keadaan empat video: masuk, putaran, maju, mundur; gambar cadangan
src/story/modal.ts         modal kosong, tombol + (desktop), kartu daftar (potret) (D-093)
src/story/data.ts          data bahan empat formula, belum ditampilkan (D-090)
public/video/formula/      {desktop,hp}-{masuk,putaran,maju,mundur}-{av1,h264}.mp4, 24 fps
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
- thumbnail dok (D-051): titik tengah `product_box_px` ditaruh tepat di tengah cakram. Botol: kotak produk setinggi 36 px di cakram 48 (HP: cakram 38, skala `--k` .7917). Jar Moisturizer disamakan bobot optiknya, bukan tingginya: bobot = luas piksel produk × kontras terhadap cakram (`node scripts/thumb-weight.mjs`, salin angkanya ke `WEIGHT` di `products.ts` bila thumbnail berganti), tinggi = 36 × √(bobot rata-rata botol ÷ bobot jar) ≈ 19,7 px. Cek dok: `node scripts/dock-check.mjs` lalu `node scripts/dock-center-pixels.mjs`.
Render baru dengan nama berkas yang sama cukup dipasang dengan `npm run assets`, lalu `npm run build`.

**Klip logo Intro (3D Designer, BRIEF-3d-d046).** Terpasang: klip final dari 3d@8f7e104 (`public/video/<enter|loop|exit>-<desktop|mobile>-<av1|h264>.mp4`, 30 fps): Masuk 1,5 dtk, Putar 3,0 dtk (berulang), Keluar 0,8 dtk; 16:9 untuk layar lanskap, 9:16 untuk potret. Pose sambungan = pose depan.
- Urutan: Masuk berputar sejak HTML diurai → Putar selama loading → setelah 100 % Putar dipercepat 3× (`loopRush`, 12 → 36°/dtk) sampai melingkar ke frame 0 → Keluar (awalnya 36°/dtk). Klip Keluar disiapkan tepat di belakang Putar dengan frame 0 sudah tersaji, jadi pergantiannya di frame yang sama.
- LCP: video tanpa poster, dan lapisan video menunggu di bawah layar sampai frame pertama klip pertama tersaji (`.lift`); tanpa itu video penuh layar menjadi elemen LCP di jaringan lambat (diukur di Slow 4G). Frame 0 klip Masuk polos, jadi penempatannya tidak terlihat.
- Unduhan berurutan: Masuk dulu, Putar setelah Masuk `canplaythrough`, Keluar setelah Putar (skrip sebaris), supaya di jaringan lambat klip pertama tidak berbagi bandwidth.
- Bila klip Keluar belum cukup termuat saat Intro berlanjut (maxLoad 6 dtk di jaringan lambat), lapisan video naik keluar layar sambil Putar berputar cepat. Tanpa klip Masuk (`.rise`) lapisan naik dari bawah layar lewat CSS.
- Cek sambungan di browser: `node scripts/intro-seams.mjs` (frame kosong, frame klip di tiap sambungan, playbackRate terukur, piksel screencast).

Bila `CLIPS = null`, Intro memakai still logo kaca bahan A (D-041, `public/img/intro/glass-espresso-*`) yang digerakkan transform.

Memasang atau mengganti klip:
1. `npm run assets` menyalin semua `.mp4` dan `.avif` dari `<worktree 3d>/design/3d/intro/clips/` (atau `LUMA_INTRO_CLIPS=<folder>`) ke `public/video/`. Ambil dari commit 3D, bukan berkas yang belum di-commit.
2. Di `src/intro/media.ts` isi `CLIPS`: per orientasi `loop` (wajib), `enter` dan `exit` (opsional), lewat `clip(nama, durasi, kbAv1, kbH264)`; `kb` = ukuran berkas untuk bobot progres. Tanpa poster (lihat LCP di atas). Klip yang hanya diganti berkasnya (nama dan durasi sama) cukup disalin ulang dan angka KB diperbarui. `exitFromFront: true`: klip Keluar mulai dari pose depan, jadi `intro.ts` mempercepat loop dengan `loopRush` sampai frame 0 lalu menyambung ke Keluar.
3. `npm run build`. Skrip sebaris (`page.ts`) membuat `<video>` hanya untuk klip yang ada dan hanya bila Intro aktif; `intro.ts` menyambungnya (masuk → loop selama loading → keluar). Klip berikutnya baru ditampilkan setelah frame pertamanya tersaji (`requestVideoFrameCallback`), jadi sambungan tidak berkedip.
4. Klip pertama tidak mulai dalam 1,6 dtk, klip macet 1,2 dtk, klip berikutnya tidak punya frame dalam 1,8 dtk, atau gagal dimuat: Intro dilewati dan Hero langsung tampil.

## Aset dan sumber

- Font: Marcellus, Instrument Serif italic, Inter (SIL OFL), dari `design/f2/assets/fonts`, di-subset Latin dasar + Latin-1 + tanda baca.
- Render Hero dan thumbnail dok keempat produk: render final 3D Designer (D-045, 3d@830b190, kamera rendah elevasi −14°).
- Logo kaca Intro: klip Masuk, Putar, Keluar 16:9 dan 9:16 dari 3d@8f7e104 (D-046); cadangan bila `CLIPS = null`: still bahan A dari `3d/reports/d036/stills/` (D-041). Video D-045 tidak dipakai lagi dan dihapus dari `public/` (tetap ada di riwayat git).
- Gambar dikelola Git LFS (`.gitattributes`); aktifkan LFS di pengaturan project hosting saat deploy.
