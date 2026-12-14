# Laporan D-099 (+ D-101, D-102): isi modal "Inside the formula"

Peran: Developer · Model: Claude Opus 5.5 · Branch: `MZaimM/dev-d099-isi-modal` (dasar `dev@866d32a`) · Tanggal: 2026-12-14

Konsep portofolio, bukan produk nyata (D-002). Persentase bahan ilustratif (D-102).

## Ringkasan
Modal keempat produk kini berisi carousel tiga slide di kiri (produk 3D yang bisa diputar 360°, produk dipakai, tekstur) dan formula di kanan, mengikuti Figma `40007413:1088`. Teks formula memakai isi label (D-101) dengan persentase (D-102). Semua cek di Chrome lulus. **HP sungguhan dan Safari belum diuji.**

```sh
cd web && npm install && npm run build
npx vite preview --port 4199 --strictPort   # http://localhost:4199/?intro=0#boxes
```

## Yang berubah
| Bagian | File |
| --- | --- |
| Isi modal: carousel, formula, "Add to ritual" | `markup/story.ts`, `styles/story.css`, `story/data.ts`, `story/slides.ts` (hanya dipakai saat build) |
| Carousel: panah, titik, geser, keyboard | `story/carousel.ts` (baru) |
| Produk 3D di modal | `story/turntable.ts` (baru) |
| Modal: isi muncul setelah lembar cukup besar, bagian yang menggulir, menuju Collection | `story/modal.ts` |
| Gerbang perangkat yang dipakai bersama Hero | `hero/gate3d.ts` (dipindah dari `stage3d.ts`, isinya sama) |
| Modul 3D baru dari `3d@71055f2`, tanpa perubahan | `public/hero3d/` |
| Foto pompa dari `77c7255`, foto campaign, tekstur, gambar diam depan | `public/img/modal/`, `scripts/prepare-modal.mjs` |

## Hasil cek
| Cek | Hasil |
| --- | --- |
| Build, console | lulus, 0 galat |
| Isi modal (`scripts/d099-check.mjs`, `check.json`) | 55/55 |
| Modal dan section formula (`d092-check.mjs`) | 59/59, 13/13, dan 2/2 (diam 60 dtk) |
| Hero 3D dengan bundle baru (`hero3d-check.mjs`) | 65/65, termasuk konteks hilang → gambar diam, jadi `stay()` tidak terganggu `dispose()` baru |
| Muat tanpa scroll | 1280×720, 1440×778, 1440×900, 1920×1080, 1024×768: keempat produk |
| Gambar diam → kanvas | beda rata-rata 0,9 (desktop) dan 1,7 (HP) dari 255 |
| 20 kali ganti produk | geometri, tekstur, program, dan jumlah konteks WebGL tetap |
| Konteks WebGL modal | dilepas 15 dtk setelah modal tertutup |
| Produk diam atau di slide lain | 0 gambar |
| Lighthouse | tidak dijalankan (D-055) |

Waktu frame saat memutar, video formula tetap berjalan:

| Profil | Median | p95 | Maks | Frame video hilang |
| --- | --- | --- | --- | --- |
| Desktop | 16,7 ms | 16,8 ms | 16,8 ms | 0 |
| Desktop, CPU 4× lebih lambat | 16,7 ms | 16,8 ms | 33,3 ms | 0 |
| HP simulasi, CPU 4× lebih lambat | 16,7 ms | 16,8 ms | 50 ms | 0 |

Dari angka ini video tidak perlu dijeda. GPU-nya tetap GPU Mac; bila di HP nyata berat, jeda video selama memutar adalah langkah pertama.

| Unduhan | Ukuran |
| --- | --- |
| Sebelum modal dibuka | 0 |
| Saat Cleanser dibuka (1440) | ± 154 KB gambar; modul dan model 3D sudah di cache Hero |
| Selisih JS / CSS / HTML awal, gzip | +2,5 / +1,3 / +2,9 KB |
| 3D siap setelah diklik | 0,8 sampai 1,0 dtk, termasuk animasi buka 0,6 sampai 0,7 dtk |

## Bukti
`cleanser-1440-vs-figma.webp` (situs | Figma), `semua-slide-d1440.webp`, `semua-slide-p390.webp`, `viewport-lain.webp` (Serum, teks terpanjang), `strip-buka-*.webp`, `*-belakang.webp`, `p390-digulir.webp`. Lingkar gelap di × pada sebagian gambar adalah tanda fokus karena modal dibuka lewat skrip.

## Perlu dilihat PM
- **Foto Serum:** karet pipet di tepi atas terpotong di panel, supaya botol, label, dan tetesan utuh. Foto 4:5 tidak muat penuh di panel hampir persegi.
- **Ketajaman:** foto campaign hanya 900 px lebar dan foto pompa aslinya 1254 px, jadi agak lembut di desktop layar 2×.
- **Ruang kosong di 1440×900:** daftar kini tiga baris, bukan empat seperti Figma. Baris dibuat lebih tinggi dan "How to use" tetap di bawah, tetapi masih ada jeda di antaranya.
- **Di HP "Add to ritual" perlu digulir.** "How to use" terlihat terpotong di bawah sebagai petunjuk, kecuali di 375×667, di mana batas bawahnya jatuh tepat setelah daftar bahan.
- Hero masih memakai teks bahannya sendiri (`hero/products.ts`, di luar lingkup); cocokkan dengan D-101 bila perlu.

## Belum terbukti
- iPhone, Android, dan Safari: rasa memutar, gulir di atas produk, dan waktu frame GPU HP.
- Pembaca layar sungguhan; yang dicek hanya atribut, fokus, dan teks status.
- Penilaian pengguna atas tampak belakang produk, kepala pompa yang menghadap kiri, dan foto pompa.

## Keputusan kecil
- Produk, cincin, dan titik dipusatkan di panel; di Figma bergeser ± 14 px ke kiri.
- Warna volume digelapkan ke `#7F6C6B` (± 5:1). Titik tidak aktif juga digelapkan dan sedikit lebih kecil, dan di atas foto titik mendapat latar putih.
- Seluruh panel slide 1 bisa diseret, bukan hanya kotak kanvas, karena di HP kotak itu hanya ± 165 px.
- Bila 3D tidak dipakai, slide 1 bisa digeser seperti foto.
- Potongan foto pompa yang mendatar dipakai juga di HP: panel HP hampir persegi, jadi potongan tegaknya justru terpotong lebih banyak.
- Di layar yang lebih pendek dari 560 px modal kini berakhir di dalam layar; sebelumnya bagian bawahnya di luar layar.
- Satu cek lama "tidak ada teks terlihat" di `d092-check.mjs` diganti menjadi "hanya isi Serum yang tampil", dan cek Tab disesuaikan karena modal kini berisi.
