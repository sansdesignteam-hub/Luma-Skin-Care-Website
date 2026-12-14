# Laporan D-108: Collection, penutup karton, dan footer

Peran: Developer · Model: Claude Opus 5.5 · Branch: `MZaimM/dev-d108-collection` @ `daa7a64` (sudah memuat `dev@f9c7c0a`, termasuk D-107 dan D-109) · Tanggal: 2026-12-14

## Ringkasan
Collection, penutup karton, dan footer jadi dan menyatu dalam satu panggung. Empat produk di kartu turun ke kartonnya, tutup menutup, "Back to the ritual." muncul, lalu karton terangkat dan melayang di footer. Semua cek lulus di Chrome pada build final atau satu commit sebelumnya (lihat ¹). HP sungguhan, Safari, pembaca layar, dan Vercel belum diuji.

## Per poin
| Poin brief | Perubahan | File (`web/`) | Status |
| --- | --- | --- | --- |
| 1 Collection | Empat kartu dengan produk 3D. Klik atau Enter membalik kartu ke sisi formula. Isi dari `story/data.ts`, tanpa harga dan tanpa klaim hasil. Baris geser di HP dan tablet. | `src/outro/`, `src/markup/outro.ts`, `src/styles/outro.css` | selesai |
| 2 Penutup | Botol masuk ke karton, tutup menutup satu per satu, lalu teks penutup. Semuanya mengikuti scroll, maju dan mundur. | `src/outro/outro.ts`, `set3d/set3d.js`, `public/hero3d/carton/` | selesai |
| 3 Footer | Karton terangkat dan melayang di atas email, tautan, dan catatan konsep. | sama | selesai |
| Cadangan | Reduced motion, Save-Data, tanpa WebGL, model gagal dimuat, dan context hilang: gambar diam, semua isi tetap terjangkau. | `src/outro/gate.ts`, `public/img/outro/` | selesai |
| Q-7 Cleanser | **Tidak terlihat menembus karton.** Geometri tidak diubah. Pump diputar 90°, sehingga botol masih punya sisa 0,29 mm per sisi. | `q7-cleanser.webp` | selesai |

## Hasil cek
| Cek | Hasil | Target |
| --- | --- | --- |
| Build | lulus | lulus |
| Lighthouse | tidak dijalankan (D-055) | tidak diminta |
| `d108-check` (baru; enam viewport) | 176 / 176 | semua |
| `d092-check` | 72 / 72 ¹ | lulus |
| `d098-check` | 68 / 68 ¹ ² | lulus |
| `d103-check` | 53 / 53 ¹ | lulus |
| `d105-check` | 71 / 71 ¹ | lulus |
| `hero3d-check` (tambahan; bundel Hero dibangun ulang) | 65 / 65 ¹ | lulus |
| Console | 0 galat | 0 |
| Kontras terendah, dari piksel | 5,61 | ≥ 4,5 |
| Waktu frame p95, CPU 4× lebih lambat | 16,7–16,8 ms; frame terlama 83,3 ms, satu kali saat hover di 1440×900 (putaran sebelumnya 33,3) | ≤ 20 ms |
| Aset tambahan | 440 KB (karton 362, mesin 29, gambar diam 50), dimuat hanya saat mendekati bagian ini | ≤ 1,2 MB |
| JS awal (gzip) | 78,49 → 78,78 KB (+0,29 KB, termasuk D-107) | ≤ +3 KB |

¹ **Tidak diulang sesudah perubahan terakhir** (D-106). Perubahan itu satu baris di `outro.ts`: titik indikator HP turun bersama kartu supaya tidak menimpa caption. Sesudahnya diulang: build dan `d108-check` lengkap.

² **Empat cek frame Human moment hasilnya naik turun selama pengerjaan**, juga di build `dev` tanpa D-108 (pembanding, dijalankan bergantian). Saat Mac sibuk, keduanya sama-sama gagal; `dev` mencapai tugas 284 ms, D-108 pernah 799 ms di satu putaran. Saat baterai 20%, keduanya terkunci di 30 fps. Putaran akhir, sambil mengisi daya: 4 / 4 lulus, tanpa tugas panjang.

## Perbaikan di luar tiga bagian
- **Logo dan "Back to top"** dulu berhenti di akhir cerita bila ditekan dari bawah. Sekarang sampai ke puncak (`story.ts`).
- **Human moment tetap halus:** berkas 3D diunduh dulu, dan pekerjaan beratnya menunggu sampai scroll diam 220 ms.
- **`/studio` yang dibuka langsung** tidak memuat 3D Collection di belakangnya.

## Gambar
- Strip Human moment sampai footer: `strip-d1440.webp`, `strip-p390.webp`
- Delapan momen per viewport: `layar-{d1920,d1440,d1280,t768,p390,p375}.webp`
- Cleanser masuk karton (Q-7): `q7-cleanser.webp` · Data: `d108-check.txt`

## Belum terbukti
- HP dan tablet sungguhan, Safari, pembaca layar, dan preview Vercel.
- HP mendatar (tinggi < 500 px) memakai versi mengalir dengan gambar diam; tata letak ini tidak termasuk enam viewport brief.

## Keputusan kecil yang diambil worker
- **Commit tidak terpisah per bagian.** Kartu, penutup, dan footer berbagi satu canvas dan satu pengendali scroll, jadi masuk dalam satu commit (`4f5c76b`). Mesin 3D dan perbaikan punya commit sendiri.
- Huruf timbul di karton diratakan, karena tidak terbaca di ukuran ini dan memperbesar berkas.
- Tombol bulat "Explore the ritual" disembunyikan di HP, sama seperti prototipe.

## Usulan
- Di layar sentuh belum ada petunjuk bahwa kartu bisa dibalik. Prototipe juga tidak punya; perlu keputusan Visual Director.
