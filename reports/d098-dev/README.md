# Laporan D-098 + D-100: section Human moment

Peran: Developer · Model: Claude Opus 5.5 · Branch: `MZaimM/dev-d098-human-moment` (dari `dev@866d32a`; sha di pesan `worker_done`) · Tanggal: 2026-12-14

## Ringkasan
Section Human moment menggantikan penampung `#human`: kalimat besar menempel di tengah, kata di dalam pil berganti empat kali mengikuti scroll, foto dan olesan lewat di tepi, lalu potret naik ke tengah dan membesar selayar penuh sebelum Collection naik di atasnya. Tweak Figma (D-100) sudah dipasang; di 1440×778 selisih terbesarnya 2,5 px. Semua cek otomatis lulus. **Safari asli, iPhone, dan Android belum diuji.**

## Cara menjalankan
```sh
cd web && npm install && npm run build
npx vite preview --port 4198 --strictPort   # http://localhost:4198/?intro=0#human
```
Tidak ada yang di-push, di-merge, atau di-deploy.

## Bukti
| Berkas | Isi |
| --- | --- |
| `strip-d1440.webp`, `strip-p390.webp` | 24 frame gerak, dari masuk sampai Collection |
| `banding-figma.webp` | 1440×778 saat Cleanse aktif: Figma (kiri), situs (kanan) |
| `banding-acuan.webp` | True Kind dan Palmo (kiri), situs (kanan) |
| `lembar-*.webp`, `shots/` | 11 titik di 6 viewport |
| `reduced-*.webp`, `orientasi-844x390.webp` | reduced motion; HP diputar |

## Per poin
| Poin | Perubahan | File | Status |
| --- | --- | --- | --- |
| §1 Komposisi, D-100 | Huruf, ukuran, pil, jarak foto, dan latar menurut Figma. Kalimat dan kata di satu berkas data | `human-data.ts`, `human.css`, `markup/human.ts` | selesai |
| §2 Gerak | Satu timeline, satu ScrollTrigger, di-scrub; scroll naik membalik semuanya | `human.ts` | selesai |
| §2 Sambungan | Section sesudahnya memakai kelas `.over`. Ritual Studio nanti disisipkan sebelum Collection dengan memindahkan kelas itu | `human.css`, `markup/page.ts` | selesai |
| §2 Reduced motion | Tanpa pin: empat kata sekaligus, empat foto, lalu potret penuh | `human.css` | selesai |
| §3 HP | Teks 52 px di 390×844; potret memakai potongan HP, wajah dan label botol tetap di layar | `human.ts`, `human.css` | selesai |
| §4 Pemuatan | Sembilan gambar dimuat saat section berjarak ± 3 layar; tidak ada yang diunduh di Hero atau saat formula diam | `human.ts`, `prepare-human.mjs` | selesai |
| D-072 | Ikon mode gelap saat dibuka langsung atau dimuat ulang (bagian di bawah) | `story.ts`, `main.ts`, `base.css` | selesai |

**Panjang scroll:** panggung menempel 4,05 layar di desktop dan 3,52 di HP sampai akhir potret penuh, lalu 1,6 layar lagi selagi Collection naik. Durasi, jarak scroll, dan easing tidak diubah sejak pengguna menyetujui gerak di `db2e7ba`.

## Selisih terhadap Figma (1440×778, Cleanse aktif)
| Ukuran (px) | Situs | Figma | Selisih |
| --- | --- | --- | --- |
| Teks Marcellus dan Instrument Serif | 112,03 | 112 | 0,03 |
| Tinggi baris Marcellus / Instrument | 118,04 / 124,03 | 118 / 124 | 0,04 / 0,03 |
| Blok kalimat: atas, tinggi | 147,94 · 482,11 | 148 · 482 | −0,06 · 0,11 |
| Pil: lebar × tinggi | 458,57 × 118,03 | 458 × 118 | 0,57 × 0,03 |
| Foto cleanser: ukuran, atas | 252 × 315 · 258,1 | 252 × 315 · 258 | 0 · 0,1 |
| Foto cleanser: jarak kanan | 36,5 | 35 | **1,5** |
| Foto toner: ukuran, atas | 244,8 × 306 · 492,9 | 245 × 306 · 493 | −0,2 · −0,1 |
| Foto toner: jarak kiri | 36,5 | 39 | **−2,5** |
| Olesan: ukuran, kotak luar | 389 × 267 · −118,9, 81,4 | 389 × 267 · −119, 81 | ≤ 0,44 |

Jarak foto sengaja memakai `--pad` (36,5 px), sesuai arahan "sejajar tepi isi navbar". Daftar lengkap: `ukuran-figma.json`.

## Ikon mode gelap (temuan PM)
- **Sebab:** saat halaman dibuka di bawah cerita, ScrollTrigger memajukan timeline tanpa memicu `onUpdate`. Kode Hero mengira masih di puncak, jadi ikon tetap tampil. Karena sebab yang sama, video formula kadang tidak mulai setelah dimuat ulang.
- **Sudah ada di `dev@866d32a`: ya.** Di sana, muat ulang dengan Intro di bagian formula menampilkan ikon pada 2 dari 3 percobaan (1440×900), dan di section Human pada 5 dari 6. Tautan langsung `#human` dan `#collection` di sana malah mendarat di puncak halaman, jadi ikonnya memang tampil.
- **Perbaikan:** keadaan cerita disamakan dengan timeline pada tiap frame.
- **Ditemukan sekalian:** muat ulang di awal section Human mendarat di Hero atau About. Sebabnya pemulihan letak scroll terganggu scroll anchoring Chrome dan `scroll-behavior: smooth`, juga sudah ada di `866d32a`. Sekarang anchoring dimatikan dan scroll halus hanya dipasang saat tautan diklik. Dari 72 muat ulang di 9 letak × 2 ukuran layar, semuanya kembali tepat. Klik tautan tetap menggulir halus.

## Hasil cek
| Cek | Hasil | Target |
| --- | --- | --- |
| Build | lulus | lulus |
| Lighthouse | tidak dijalankan (D-054, D-055) | - |
| `d098-check.mjs` | 68/68 (`check.json`) | semua |
| `d092-check.mjs` | 72/72 | semua |
| `d074-check.mjs` | 10/10 konfigurasi, 0 galat | semua |
| Console Chrome | 0 galat | 0 |
| WebKit (WKWebView macOS, 1440×900 dan 390×844) | semua titik benar, 9 gambar termuat, 0 galat | jalan |
| JS / CSS gzip | 73,4 KB (+2,9) / 9,6 KB (+1,0) | - |
| Berat gambar (AVIF) | 159 KB di 1440 dan 1280, 318 di 1920, 237 di tablet, 202 di HP | ≤ 700 / ≤ 350 KB |
| Frame saat scrub, CPU 1× dan 4× | median 16,7 ms, terlama 16,8 ms, 0 tugas panjang, CLS 0 | tanpa tersendat |
| Skenario | scroll cepat, bolak-balik 12×, PageDown/Up, muat ulang, ubah ukuran, putar HP, tautan langsung: lulus | lulus |

Kontras terburuk di sepanjang scroll (tiap 0,05 layar, 6 viewport, petak 8 px di bawah huruf):

| Teks | Terburuk | Ambang |
| --- | --- | --- |
| Navbar | 5,79 (logo, 1280×800, saat potret membesar) | 4,5 |
| Kalimat besar | 12,29 | 3 |
| Pil (dari token) | Cleanse 6,15 · Prep 5,80 · Treat 6,18 · Moisturize 6,15 | 3 |

Screenshot dan kontras diambil di `db2e7ba`. Perbaikan sesudahnya tidak mengubah tampilan section, jadi keduanya tidak diulang.

**Percobaan yang gagal:** `d092-check` gagal dua kali sebelum hasil akhir. Yang pertama macet saat mesin menjalankan tiga pemeriksaan sekaligus. Yang kedua karena bug muat ulang di atas, dan lulus setelah diperbaiki.

## Dibandingkan dengan acuan
- **Palmo:** kata berganti mengikuti scroll, bukan waktu. Kata naik di dalam slot yang dipotong, tiap kata satu lembar warna, dan terbalik saat scroll naik. Benda di tepi bergerak ± 0,8–1,25× laju scroll. Cara ini dipinjam, dengan jeda baca lebih jelas dan easing halus.
- **True Kind:** empat baris besar diam dengan satu baris serif italic; olesan ikut halaman dan menyentuh huruf. Dipinjam: satu baris italic dan olesan sebagai benda nyata. Setelah D-100, olesan tidak lagi menyentuh huruf dan teks tidak memenuhi lebar layar (46% di desktop, 80% di HP).

## Belum terbukti
- Safari asli, iPhone, iPad, dan Android. WKWebView memakai mesin Safari, tetapi tidak menguji bilah alamat iOS yang menyusut. Perlu dicoba pengguna atau PM di perangkat nyata.
- Inersia trackpad dan layar sentuh sungguhan; di sini scroll disimulasikan.
- Komposisi HP dan tablet belum digambar di Figma; ukurannya pilihan saya dengan prinsip yang sama.
- Kalimat masih draf (Strategy), dan Collection masih penampung dengan teks "Section placeholder".

## Keputusan kecil yang diambil worker
- **Panggung menempel dengan `position: sticky`, bukan pin GSAP.** Pin sempat membuat lompatan awal dan CLS 1,0; sekarang CLS 0. Scroll tetap digerakkan satu ScrollTrigger.
- **"Prep" 8% lebih kecil dan sedikit naik** di dalam pil, karena ekor huruf p terpotong pada tinggi pil Figma.
- **Di HP dan tablet, foto bergeser keluar tepi saat melewati kalimat**, karena tidak ada ruang di sampingnya. Saat katanya terbaca, foto kembali berjarak `--pad` dan tidak menyentuh kalimat.
- **Foto di desktop bergerak lebih pelan** daripada versi pertama, supaya foto toner sudah terlihat saat Cleanse aktif seperti di Figma. Ini sudah termasuk dalam `db2e7ba` yang disetujui pengguna.
- **Foto dan olesan larut di balik tirai terang di navbar**, dan potret diberi cahaya tipis di tepi atas. Dengan begitu teks navbar tetap gelap dan terbaca (D-073); navbar tidak diubah.
- **Warna pil memakai token `ink` dan `surface` tiap chapter.**
- **Ikon mode gelap di gambar Figma tidak ditiru**, sesuai D-072.
