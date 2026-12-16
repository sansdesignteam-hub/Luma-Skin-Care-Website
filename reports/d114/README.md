# D-114: meta tag, gambar share, favicon

**Penyebab:** tidak ada tag Open Graph, jadi LinkedIn mengambil gambar sendiri (foto serum).

## Perubahan
- `web/index.html`: description baru, canonical, Open Graph, Twitter Card, tiga `<link>` ikon (ico `32x32`, svg, apple-touch). Isi `<script>` inline dan tampilan halaman tidak diubah.
- `web/public/`: `og-image.jpg` (1200×630, sRGB, 82 KB), `favicon.svg` (mengikuti `prefers-color-scheme`), `favicon.ico` (16/32/48), `apple-touch-icon.png` (180).
- `web/scripts/og-image.mjs`: membuat keempat aset di atas (`node scripts/og-image.mjs`). `web/scripts/d114-check.mjs`: cek hasil build.

## Skala produk
Memakai tinggi produk Hero HP (`products.ts` `mob.ph`: 415 / 428 / 424 / 244), satu-satunya tata letak Hero yang menampilkan semua produk utuh. Hero desktop memakai skala lain (Cleanser lebih besar, botolnya terpotong di bawah).

## Cek
- `npm run build` lulus.
- `BASE=http://localhost:<port>/ node scripts/d114-check.mjs` pada `vite preview`: SEMUA LULUS (tag tepat satu kali di HTML mentah `/` dan `/studio`, berkas sesuai ukuran dan tipe, 0 error console).
- Dilihat sendiri: `og-image.jpg` pada 1200 dan 400 px (`og-image-400.png`), favicon 16/32 px terang dan gelap (`favicon-sheet.png`, diperbesar 4× tanpa penghalusan).

## Belum terbukti
- Tampilan kartu di LinkedIn: perlu deploy, lalu LinkedIn Post Inspector (sekaligus menyegarkan cache lama).
- Ikon di tab browser sungguhan (Chrome, Safari, Firefox) dan di layar utama iOS. Lembar favicon adalah simulasi tab di Chrome headless.
- Teks label pada botol tidak terbaca pada lebar 400 px; logo, tagline, dan keempat produk terbaca.
