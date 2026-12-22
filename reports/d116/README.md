# D-116: sisa QA 18 Des (L-05, L-42, L-37) dan ketajaman botol 3D HP (L-26)

Branch `MZaimM/dev-d116-sisa-qa`, dasar `origin/dev@2829c74`. Cek: `web/scripts/d116-check.mjs` (hasil `d116-check.log`/`.json`), `d116-live-intro.mjs`, `d116-sheet.mjs`. Tanpa Lighthouse (D-055).
Angka "sebelum" diambil dari build dasar yang sama (`dist` sebelum L-26 disajikan di port lain) atau dari cek lama (`before-*.json`/`.log`).

| Butir | Sebelum | Sesudah | Status |
| --- | --- | --- | --- |
| **L-05** ikon "+" tak terlihat saat ganti produk (opacity < 0,5), lewat dok, panah, keyboard | desktop 1440: **403 ms**; 768: 287 ms; 390: 301 ms. Kembali ke ≥ 0,9 dari < 0,5: 501 / 385 / 384 ms | 1440: **137 ms**; 768: 134 ms; 390: 134 ms. Kembali ≥ 0,9: 219 / 217 / 219 ms. Letak saat kembali sudah di tempat produk baru (selisih ke letak akhir 3 px = geser masuk 6 px → 0) | selesai |
| **L-42** "Open the studio" hover/fokus | ikon geser +3 px, ring teks berputar 60° | isi plum tumbuh dari tengah (0 → 1, 0,35 s, kurva D-112), ikon dan ring diam (geser 0,0 px, transform `none`), teks ring dan ikon krem di atas plum; fokus keyboard sama; 1440, 768, 390. Tombol lingkaran lain (`.dock-arrow`, `.menu-btn`, `.theme-btn`, `.studio-btn`): geser ikon 0 px | selesai |
| **L-37** "See detail" HP | tampilan 61×35; ketuk di tengahnya **mengenai `.cc-btn::after` (tombol kartu), bukan tautan**: kartu menutup, tidak pindah | area sentuh **70×46** (tampilan tetap 61×35) di 375 dan 768 untuk keempat kartu; ketuk di tengah kini mengenai tautan. Pindai 375 dan 768 (halaman, menu, pop-up lead dan lens, story, Collection dengan keempat kartu terbalik, akhir halaman, `/studio`): 140 dan 147 elemen, **0 di bawah 44×44** | selesai |
| **L-26** ketajaman botol 3D HP/tablet | kanvas 380×730 untuk 304×584 CSS (390), 500×905 untuk 400×724 (768): **1,25×** pada DPR 2 dan 3 | saat diam: 608×1168 (390, DPR 2 dan 3) dan 800×1448 (768, DPR 2) = **2×**. Saat bergerak: tetap 380×730 / 500×905. Desktop 1440 DPR 1: 584×760 sebelum dan sesudah | selesai |

## L-05: penyebab dan perubahan
`hero.ts` menunggu sampai timeline keluar (botol + semua kata judul, ± 0,55 s) selesai sebelum memasang isi baru dan menampilkan ikon, jadi di desktop ikon hilang ± 0,4 s (lensa juga ikut tunggu `closeNow`). Sekarang tombol "+" keluar lebih dulu (0,06–0,2 s), isi dan posisinya diganti saat tak terlihat (0,22 s), lalu kembali (0,24 s) di tempat produk baru tanpa menunggu botol baru; CTA HP tetap pada jalurnya. Gerak ikon hanya transform dan opacity.
Ukuran: tiap frame (`requestAnimationFrame`), opacity efektif (dikali induk), dua ikon, dok × 2, panah, keyboard, 1440/768/390.
**Dok vs headline di situs live** (`luma.sansbrothers.com`, 1440×900, peramban baru tanpa cache, 3 putaran, Chrome headless dari jaringan lokal; Intro tidak diubah): headline setengah jalan 6,28 s (5,98–6,47), selesai 6,66 s; dok ≥ 0,5 di 6,59 s (6,33–6,78); selisih headline → dok **0,31–0,35 s**. QA mencatat ± 5,3 s: **tidak terbukti** dengan cara ukur ini; angka mutlak kami lebih lambat (± 6,3 s) mungkin karena jaringan/CPU berbeda. Yang dilaporkan hanya angka; Intro tidak disentuh.

## L-42: perubahan
`human.css`: pola `.hm-ask .gdot::after` (plum dari tengah) dan `color` ke krem, mengikuti `base.css` D-112; translate ikon dan putaran ring dihapus; aturan geser ikon `.gcta` umum (`hero.css`) dianulir untuk tombol ini. `prefers-reduced-motion`: hanya ganti warna. **Belum diubah (bukan tombol lingkaran, tidak tercakup):** `.st-close` di `/studio` memutar ikon 90° di tempat (pil berlabel "Close"), `.pill:hover .dot` memutar 45°; keduanya berputar di tempat, tidak bergeser.

## L-37: perubahan
`outro.css`: `.cc-end a::after { inset: -5px -4px }` (70×46, tanpa mengubah tampilan) dan `.cc:is(.open, .turning) .cc-btn::after { pointer-events: none }`: lapisan tombol kartu menutupi seluruh kartu dan mencegat ketukan pada "See detail" saat kartu terbuka (di HP, ketuk di tengah tautan hanya menutup kartu). Pemeriksaan semua elemen interaktif lain: tidak ada yang < 44 px di 375 dan 768 (termasuk saat menu dan pop-up terbuka dan di `/studio`).

## L-26: penyebab dan perubahan
**Kenapa 1,25×:** `QUALITY.phone.pixelRatio` yang dipakai Hero adalah **1,25** di `config.js` branch 3d (`hero3d.js`, `QUALITY` di REF 71055f2), bukan 1,5. Angka 1,5 di `set3d.js` adalah `QUALITY` modul Collection, terpisah. Tidak ada batas piksel lain (`min(devicePixelRatio, q.pixelRatio)`, layout ukuran kanvas = CSS).
**Perubahan (`stage3d.ts`, `gate3d.ts`):** dua tingkat. Saat `still` (modul memberi tahu tak ada yang bergerak atau digambar) satu frame digambar pada `min(DPR, 2)`; saat `enter`/`exit` (masuk, ganti produk) dan `pointerdown`/`keydown` di kanvas (diputar) kembali ke rasio gerak (1,25). Pergantian lewat `manual(true) → setQuality → manual(false)`: `layout()` menggambar sinkron, jadi tak ada frame kosong. Pengaman: saat siap `bench` pada rasio gerak (> `SLOW` → low → gambar diam, seperti dulu) lalu satu frame diam dibandingkan: 2× (≤ 56 ms), jika lebih lambat 1,5×, jika masih lebih lambat tanpa dua tingkat (rasio gerak). Peringatan masuk lambat (`entranceMs`) tetap menurunkan ke low (1×) dan mematikan dua tingkat. Anisotropi label: `hero3d.js` dan `build-set3d.mjs` ditambal `min(maks, 8)` hanya di HP (desktop tetap maksimum perangkat); mipmap sudah aktif dari glTF dan label sudah memakai bias LOD −0,35 di shader modul. Ukuran `hero3d.js`: +72 byte (18745 → 18817).

| Ukuran (CPU throttle 4×, Chrome headless, GPU Apple) | sebelum | sesudah |
| --- | --- | --- |
| canvas diam, 390 DPR 2 | 380×730 (1,25×) | 608×1168 (2×) |
| canvas diam, 390 DPR 3 | 380×730 | 608×1168 (2×, bukan 3×: dibatasi 2×) |
| canvas diam, 768 DPR 2 | 500×905 | 800×1448 (2×) |
| canvas saat ganti produk / diputar | sama dengan diam | 380×730 / 500×905 (tetap 1,25×) |
| kembali tajam setelah ganti produk | n/a | ± 0,6 s setelah gerak masuk selesai; setelah diputar tangan ± 5,4 s (menunggu putaran berhenti sendiri, bagian dari gerak) |
| frame gerak, median (cap 60 fps) | 16,7 ms | 16,7 ms (tak berubah; rasio gerak sama) |
| satu frame diam, bench 6 frame, 390 DPR 2 | 5,5 ms (1,25×) | 6,7 ms (2×) |
| warna kanvas antar tingkat (selisih RGB rata-rata 0–255, pose sama) | n/a | ≤ 0,12 |
| selisih antarframe tertinggi saat pergantian (rekam layar) | 0,78 | 0,78 (sama; tidak ada frame kosong) |

Bukti 1:1 piksel perangkat (label serum dan moisturizer, atas = sebelum, bawah = sesudah): `l26-label-p390-dpr2.png`, `l26-label-p390-dpr3.png`, `l26-label-t768-dpr2.png`.

## Cek regresi (sekali di akhir, satu per satu)
`hero3d-check`: 65/65 lulus, console 0 (`regresi-hero3d-check.log`). `d112-check`: semua lulus (`regresi-d112-check.log`). `d113-check`: 75 lulus, 0 gagal, acuan = build `995ad60~1` (sebelum D-113) di :4174 (`regresi-d113-check.log`). `npm run build` lulus. Catatan: percobaan pertama d113 memakai build saya sendiri sebagai acuan dan gagal enam kali karena acuannya sudah tanpa panah; itu salah acuan, bukan regresi.

## Keputusan kecil
- Rasio diam dibatasi 2× walau DPR 3 (sesuai brief: `min(DPR, 2)`).
- Dua tingkat hanya untuk kualitas "phone" (lebar ≤ 720 atau pointer kasar); desktop tidak disentuh.
- Setelah diputar tangan, tajam kembali menunggu putaran berhenti (± 5 s); tidak mempercepat supaya tidak menggambar ulang di tengah gerak.
- Label bukti memakai potongan kanvas, bukan seluruh botol (gambar ≤ 6: 3 lembar).

## Belum terbukti
- Perangkat nyata: semua angka dari Chrome headless di Mac (GPU Apple, `--use-angle=metal`). Android menengah (L-32) belum diuji; biaya satu frame 2× di GPU lemah belum diketahui. Pengaman bench hanya menilai frame diam saat siap, bukan setelahnya.
- Memori GPU: kanvas diam 2× ≈ 2,5× piksel dari 1,25× (608×1168 vs 380×730 ×4 byte × MSAA); tidak diukur di perangkat.
- Safari iOS: kedipan saat ganti resolusi tidak diuji di iOS; cek rekam layar Chrome saja.
- Waktu dok live ± 6,6 s dari jaringan lokal; angka 5,3 s QA tidak direproduksi.
- Tabrakan lama: `page.screenshot` Puppeteer (`captureBeyondViewport`) membuat loop gambar modul macet di `exit` (terjadi juga pada build sebelum perubahan, hanya muncul di uji, bukan di penggunaan biasa); cek memakai `captureBeyondViewport: false`.
