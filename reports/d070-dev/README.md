# D-070 Developer: produk Hero 3D masuk ke situs

Branch `dev-d045-intro-hero`. Belum di-merge atau di-push. Keputusan: D-068, D-069, D-070. Sumber: prototipe 3D Designer di branch `3d`, commit `21708cd`, `design/3d/hero-3d/` (dibaca saja). Integrasi mengikuti bagian "Rekomendasi integrasi" dan "Risiko" di `reports/d068-3d/README.md` branch `3d`.

## Yang diubah

| Berkas | Isi |
| --- | --- |
| `web/public/img/hero/*`, `web/public/img/thumb/*` | Gambar diam Hero dan thumbnail dok diganti render material preview (`stills/`), nama dan ukuran piksel sama. Kotak produk di berkas baru sama dengan manifest lama (beda ≤ 1 px karena tepi alfa), jadi `hero-manifest.json` tidak diubah. |
| `web/public/hero3d/hero3d.js`, `chunks/` | Modul 3D hasil bundle prototipe (three.js 0.170.0), disalin apa adanya. Pemuat KTX2 dan transcoder Basis tidak disalin karena set WebP tidak memakainya. |
| `web/public/hero3d/webp/*.glb`, `light/*.png` | Set model WebP (rekomendasi 3D Designer, D-070) dan peta cahaya studio. File biasa, bukan LFS (`web/.gitattributes`). |
| `web/src/hero/stage3d.ts` (baru) | Keputusan situs di sekitar modul: gerbang, muat, tukar still ↔ kanvas, ganti produk, semua jalur cadangan. |
| `web/src/hero/hero.ts` | Ganti produk memakai `show(id)` saat 3D tampil; still di bawahnya tetap berganti. Gerak masuk setelah Intro. Usap dan panah di kanvas tidak mengganti produk. |
| `web/src/styles/hero.css` | Kotak still pada piksel CSS bulat (`round()`), kolom kanvas, still disembunyikan saat 3D tampil. |
| `web/src/flags.ts` | `HERO_3D_PHONE`: satu flag untuk mematikan 3D khusus HP. |
| `web/src/main.ts` | Memulai 3D saat Intro mulai. |
| `web/scripts/hero3d-check.mjs` (baru) | Cek ringan di laporan ini. |

## Perilaku, per butir tugas

1. **Still tetap elemen LCP.** Markup awal tidak berubah: `<picture>` AVIF lalu WebP, `fetchpriority="high"`, dirender saat build. Kanvas baru dibuat oleh JS. Kotak still kini pada piksel CSS bulat di keempat sisi (temuan 3D Designer: browser membulatkan kotak gambar, kanvas tidak). `round()` dibungkus `@supports`; browser lama memakai kotak pecahan seperti sebelumnya.
2. **Gerbang, lalu import dinamis saat Intro.** Gerbang: `?3d=0`, flag HP, memori ≤ 2 GB, inti ≤ 3, Save-Data, `prefers-reduced-data`, atau WebGL 2 tidak bisa dibuat. Gerbang tidak hanya memeriksa `WebGL2RenderingContext`, tetapi benar-benar membuat konteks uji lalu melepasnya, jadi browser dengan WebGL dimatikan tidak mengunduh modul sama sekali dan console tetap bersih. Lolos gerbang: tunggu still selesai dimuat, lalu `import('/hero3d/hero3d.js')`. Modul dibuat dengan `start: 'hidden'`.
   - Intro masih jalan saat 3D siap: produk 3D masuk (naik sambil berputar) tepat saat Hero mulai masuk di bawah belahan Intro, dan still disembunyikan di frame yang sama. Tombol "+" dan CTA HP menunggu produk hampir tiba (0,85 dtk setelah mulai masuk; reduced motion 0,15 dtk).
   - Intro selesai lebih dulu, Intro dilewati (Esc), atau tanpa Intro (reduced motion): still yang masuk; setelah geraknya selesai, `appear()` di tempat yang sama. Bila pengguna sempat berganti produk sebelum 3D siap, produk itu dipasang dulu tanpa terlihat, baru ditukar.
   - "Intro selesai" di situs = saat Hero mulai masuk di bawah belahan Intro (`hero.enter`), bukan saat lapisan Intro dibuang; di saat itulah produk terlihat naik.
3. **Ganti produk** lewat `show(id)`. Still di bawah kanvas ikut berganti, jadi cadangan selalu produk aktif (dicek). Judul, cahaya, dan ring tetap memakai gerak situs. Tiga produk lain dimuat dengan `preload()` saat senggang setelah produk pertama tampil.
4. **Cadangan ke still**: gerbang, uji 8 frame (> 28 mdtk turun ke "rendah", masih lambat tetap still), frame gerak masuk pertama yang lambat (turun satu tingkat), galat muat modul atau GLB, galat membuat konteks, konteks grafis hilang. Semuanya mengembalikan still dan membuang kanvas; ganti produk tetap jalan dengan still.
5. **Set WebP**, `QUALITY.desktop` atau `QUALITY.phone` (lebar ≤ 720 px atau penunjuk kasar) dari modul.
6. **Drag sumbu Y.** Kanvas berupa kolom di sekitar produk (`touch-action: pan-y`), di bawah tombol "+", panel, CTA, dan dok (z-index), jadi semuanya tetap bisa diklik. Usap mendatar di kanvas memutar produk dan tidak mengganti produk (usap ganti produk di HP tetap jalan di luar kolom kanvas). Usap tegak menggulir halaman. Tombol "+" tidak bergerak karena produk berputar di tempat dan pose diam kanvas = still. Keyboard: kanvas bisa difokus (urutan: judul, kanvas, "+"), panah kiri/kanan memutar produk dan tidak mengganti produk; di luar kanvas panah tetap mengganti produk seperti sebelumnya.
7. **Flag HP**: `HERO_3D_PHONE` di `web/src/flags.ts`. `false` = tata letak HP tetap still dan tidak mengunduh 3D; desktop tidak terpengaruh.

Bayangan lembut CSS pada still Cleanser di mode terang juga dipasang pada kanvas, supaya pergantian tidak menghilangkan bayangannya.

## Cek ringan (D-054), tanpa Lighthouse (D-055)

`node web/scripts/hero3d-check.mjs reports/d070-dev` pada `vite preview` build ini. Chrome 158 headless, GPU aktif (ANGLE Metal), Mac M2. Hasil lengkap di `check.json` dan `check.log`. **65 dari 65 cek lulus, console 0 galat dan 0 peringatan.** Tangkapan layar dikonversi ke WebP setelah diukur.

| Cek | Desktop 1440×900 (2 px perangkat) | HP 390×844 (3 px perangkat, sentuh) |
| --- | --- | --- |
| 3D tampil, terang / gelap | ya / ya, uji frame 5,9 / 3,6 mdtk | ya / ya, 2,6 / 2,7 mdtk |
| Still → kanvas pada pose diam, beda rata-rata per kanal (0–255), empat produk | 0,8 sampai 1,4 | 1,6 sampai 2,7 |
| Piksel beda lebih dari 24 | 0,2% sampai 0,8% | 1,6% sampai 3,1% |
| Gambar diam cadangan = produk aktif | ya | ya |
| Tombol "+", tab, panah dok, CTA bisa diklik di atas kanvas | ya | ya |
| Drag | 200 px mouse = 110°, kembali ke depan | usap mendatar −96°, halaman tidak bergulir, produk tidak berganti |
| Usap tegak di atas produk | – | halaman bergulir ±300 px, produk 0° |
| Tombol "+" setelah drag | posisi sama | posisi sama |
| Frame selama drag | median 16,7 mdtk, 0% di atas 25 mdtk | median 16,7 mdtk, 0 sampai 0,7% di atas 25 mdtk |
| Keyboard | Shift+Tab dari "+" ke kanvas, cincin fokus tampil, → memutar 11°, Tab ke "+" | sama |
| Ganti produk cepat tiga kali | berakhir di produk terakhir, satu still, empat kotak ukur | sama |
| Reduced motion (tanpa Intro) | 3D tampil, ganti produk pudar tanpa naik dan putar | sama |
| Intro | 3D siap 0,78 dtk, masuk saat Hero masuk (5,7 dtk; belahan Intro membuka 5,4 dtk) | siap 0,38 dtk, masuk 3,9 dtk (membuka 3,7 dtk) |
| WebGL dimatikan (`--disable-3d-apis`, `--disable-webgl2`) | still, tanpa unduhan modul, console bersih | sama |
| Memori 2 GB | – | still, 0 berkas 3D |
| GLB 404 | still | still |
| Konteks grafis hilang | still, ganti produk tetap jalan | sama |
| CPU diperlambat 40× | uji 51 mdtk, "rendah" 49 mdtk → still | 50 → 63 mdtk → still |
| `?3d=0` | 0 berkas 3D | 0 berkas 3D |

Angka beda HP lebih besar karena kanvas dibatasi 1,25 px per px CSS sedangkan still tampil pada 3 px perangkat (sesuai laporan 3D Designer, 1,5 sampai 2,8 di sana).

Build: `npm run build` lulus (tsc + vite).

## Ukuran unduhan tambahan

Byte berkas dan brotli dihitung dari berkas di `web/public` (`check.json`, `files`). KB = 1000 byte.

| Bagian | Berkas | Brotli |
| --- | --- | --- |
| Modul 3D (`hero3d.js` + 2 chunk, three.js) | 646 KB | 145 KB |
| Model produk pertama (Serum, default) + peta cahaya | 472 + 23 KB | 294 + 23 KB |
| **Sampai produk pertama siap** | **1.140 KB** | **461 KB** |
| Tiga produk lain (dimuat saat senggang setelah 3D tampil) | 1.334 + 53 KB | 877 + 53 KB |
| **Keempat produk** | **2.527 KB** | **1.391 KB** |
| JS awal situs (`index-*.js`, gzip) | 113,0 → 119,7 KB | 42,4 → 45,0 KB gzip (+2,6) |
| CSS situs (gzip) | 27,8 → 28,7 KB | 7,3 → 7,5 KB gzip |

Gambar diam baru (yang dipakai browser modern adalah AVIF, urutan pertama di `<picture>`):

| Still | Lama | Baru |
| --- | --- | --- |
| Serum desktop AVIF (LCP desktop) | 76,4 KB | 38,8 KB |
| Serum HP AVIF | 38,8 KB | 19,0 KB |
| Keempat produk, desktop + HP, AVIF | 713 KB | 367 KB |
| Keempat produk, desktop + HP, WebP (cadangan) | 612 KB | 766 KB (Moisturizer desktop 190 → 306 KB) |
| Thumbnail dok AVIF / WebP | 31,9 / 27,3 KB | 21,3 / 30,2 KB |

Jadi LCP desktop dan HP menjadi lebih ringan. Browser tanpa AVIF mengunduh lebih banyak untuk Moisturizer.

Kapan diunduh (cek Intro): modul mulai 90 sampai 230 mdtk setelah navigasi (setelah still dimuat), model Serum sekitar 100 mdtk kemudian; tiga produk lain setelah 3D tampil (3,9 dtk HP, 5,7 dtk desktop).

## Belum terbukti dan risiko

- **Kompresi GLB di Vercel belum dicek.** Angka brotli di atas mengandaikan host mengompresi `.glb` (`model/gltf-binary`). Bila tidak, sampai produk pertama siap 640 KB (bukan 461 KB) dan keempat produk 2,03 MB. Perlu dicek di staging lewat header `content-encoding`.
- **HP sungguhan belum diukur** (risiko utama dari laporan 3D). Semua angka HP di sini adalah emulasi Chrome dengan GPU Mac. Ambang 28 mdtk dan tingkat "rendah" adalah jaring pengamannya; flag `HERO_3D_PHONE` tersedia bila HP terasa berat.
- **Safari dan Firefox belum diuji.** `round()` di CSS butuh Safari 15.4 / Firefox 118 / Chrome 125; browser lebih lama memakai kotak pecahan (pergantian bisa bergeser satu piksel perangkat).
- **Kompilasi shader pertama di browser baru** sekitar 3 dtk menurut laporan 3D; Intro menutupinya. Di cek ini 3D siap 0,3 sampai 0,8 dtk karena Chrome headless memakai cache shader antar-halaman. Tanpa Intro (reduced motion, `?intro=0`) still tampil dulu lalu kanvas mengambil alih.
- **3D berebut jaringan dengan klip Intro** di jaringan lambat. Modul dan model pertama (±460 KB brotli) dimuat bersamaan dengan video Intro; persentase Intro tidak menghitungnya. Tidak diukur di jaringan lambat (cek ringan saja).
- **Perangkat yang gagal uji frame sudah mengunduh modul dan satu model** (±460 KB) sebelum kembali ke still, seperti di prototipe.
- **Usap ganti produk di HP** kini hanya di luar kolom kanvas (di atas produk usap memutar). Dok dan panah tetap jalan. Mohon dinilai PM bila perlu.
- **`camera.viewport` terikat three.js 0.170** (dari laporan 3D); naik versi three.js berarti bundle ulang dari branch `3d`.
- **Material disalin dari preview saat bundle.** Bila preview berubah: bundle ulang dan render ulang still di branch `3d`, lalu salin lagi ke sini (`public/hero3d/`, `public/img/hero/`, `public/img/thumb/`).
- **Risiko performa (tanpa Lighthouse, D-055):** JS awal hanya +2,6 KB gzip dan still LCP lebih kecil, jadi LCP dan TBT awal kemungkinan tidak memburuk. Yang mungkin bertambah: TBT selama 3D disiapkan (laporan 3D: 65 mdtk desktop, 310 mdtk simulasi HP, tugas terpanjang 115 dan 251 mdtk) karena jatuh di jendela ukur Lighthouse saat Intro berjalan.
