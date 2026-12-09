# Brief: Luma

Diperbarui: 2026-12-09

## Status (≤ 15 baris, diperbarui di setiap gerbang)
- Fase: F5 Build Intro + Hero (D-045, tanpa G3); section lain masuk F3
- Gerbang: [x] G1 Brief & lingkup · [x] G2 Arah (D-043) · [ ] G3 Mockup section berat · [ ] G4 Fondasi · [ ] G5 Rilis pertama
- Production: belum ada
- Staging: belum ada
- Fokus minggu ini: Developer membangun fondasi web, Intro, dan Hero; 3D menyiapkan video logo kaca dan render Hero; Strategy melengkapi copy Hero

## 1. Tujuan
- Pembaca utama: calon klien (D-004)
- Kemampuan / pesan yang ingin dibuktikan: landing page premium yang imersif dan tetap cepat (D-004)
- Jenis proyek (konsep / klien nyata): konsep portofolio, bukan klien nyata (D-002)

## 2. Produk, brand, audiens
- Konsep: Luma, skincare: cleanser, toner, serum, moisturizer (D-003). Referensi produk: `design/references/LUMA-Developer-Handover-V7/` (D-011).
- Audiens (asumsi atau hasil riset? sebutkan): belum ditetapkan; Strategy mengusulkan di F2 sebagai asumsi (D-010)
- Karakter brand: mengacu Handover V7 (D-006, D-011). Nama pada logo: Luma Beauté. Font website: Marcellus + Instrument Serif italic + Inter (D-030); label dan karton tetap EB Garamond + Inter. Warna: Espresso Plum #3D272B, Warm Ivory #F8F1E7, Champagne #C5A083, Rose Clay #C77E73, Honey Amber #BA8242, Muted Plum #906074, Olive Sage #85876A.
- Status handover: edisi review; geometri fisik, UV final, dan scan QR belum divalidasi. Referensi sudut 045–315° adalah komposit 2D, bukan foto putar.
- Produk: Purifying Gel Cleanser 120 mL · Hydrating Essence Toner 150 mL · Brightening Serum 30 mL · Barrier Repair Moisturizer 50 mL
- Harga / paket (ilustratif?): harga ilustratif USD, berlabel (D-007); angka belum ditetapkan

## 3. Lingkup
- Masuk lingkup: satu landing page; alur Storyboard V4.2, layout dari Moodboard Layout V4, 11 section termasuk Intro video dengan logo kaca 3D, tanpa Ritual Studio (D-029, D-032, D-035)
- Di luar lingkup: checkout, CMS, akun, multi-bahasa (D-005)
- Bahasa output website: English (D-005)
- Perangkat target: desktop 1440 · mobile 390 (D-008)

## 4. Anggaran performa (ditetapkan di G1)
| Ukuran | Target |
| --- | --- |
| Lighthouse Performance mobile / desktop (median 3) | ≥ 90 / ≥ 90 |
| Accessibility / Best Practices | 100 / 100 |
| LCP mobile · TBT mobile · CLS | ≤ 2,5 s · ≤ 200 ms · ≤ 0,05 |
| JS awal (gzip) | ≤ 200 KB; 3D/video dimuat malas |
| Video per section | ≤ 1 MB HP · ≤ 2,5 MB desktop |

## 5. Matriks perangkat
| Perangkat | Browser | Siapa yang menguji | Di mana |
| --- | --- | --- | --- |
| Mac desktop | Chrome, Safari | Agen | build lokal + production |
| Android | Chrome | Pengguna | production |
| iPhone | Safari, Chrome | Pengguna | production |

## 6. Hosting dan rilis
- Production: Vercel, dari `main`; URL belum ada (D-009)
- Staging: Vercel, dari `dev`; URL belum ada (D-009)
- Catatan: jika memakai Git LFS, aktifkan dukungan LFS di pengaturan project hosting.

## 7. Kriteria selesai proyek
- Semua section tayang, anggaran performa lolos, studi kasus ditulis (D-009)
