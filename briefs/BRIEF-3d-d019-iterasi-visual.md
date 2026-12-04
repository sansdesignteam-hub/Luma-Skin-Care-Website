# Brief 3D: D-019 Iterasi visual empat produk

| | |
| --- | --- |
| Keputusan | **D-019** (`context/decisions.md`) |
| Model | Claude Fable 5.2, effort high (worker 3D yang sama; sudah memegang konteks D-012 s.d. D-016) |
| Commit dasar | `3d@ebb4c79` |
| Branch kerja | `3d` |
| Acuan | Master 0° dan detail crop tiap produk di `design/references/LUMA-Developer-Handover-V7/` |

## Tujuan
Pengguna menilai visual produk "masih perlu iterasi lagi biar hasilnya perfect". Target: dilihat berdampingan dengan master 0° di latar putih, model sulit dibedakan dari referensi untuk badan, tutup, cairan, gelembung, dan dasar kaca.

## Bekerja paralel dengan D-020 (penting)
Worker Developer sedang mendesain ulang tampilan halaman preview di branch lain (D-020). Agar merge mudah:
- **Boleh diubah:** skrip Blender, GLB, `*.meta.json`, `looks.js`, kode material/shader, pemuatan model, dan matematika kamera preset di `app.js`, aset referensi.
- **Jangan diubah:** `index.html`, `styles.css`, kode pembuat UI dan layout di `app.js` (tombol, panel, segmen, teks catatan di luar isi data `products.js`). Jika perlu menambah kontrol UI, tanya PM lewat `ask`.
- Isi data `products.js` (catatan, status, ukuran) boleh diubah.

## Poin (selisih dari review PM dan laporan worker)
| Produk | Sekarang | Target |
| --- | --- | --- |
| Semua | Selisih warna badan 7,9–11,6; dasar kaca 10–17 | Badan ≤ 7 dan tiap wilayah ≤ 10 (cara ukur D-015), IoU garis luar tetap ≥ 0,995 |
| Cleanser | Pita busa di garis gel lebih kecil dan jarang; kilau bahu lebih lembut | Pita busa sepadat dan seukuran master (detail shoulder/rim); kilau bahu setara |
| Toner | Dasar kaca hanya gradasi halus | Pita buram berpola horizontal dan garis oranye tajam di tepi bawah seperti master |
| Serum | Gelembung di garis serum jarang; bulb datar dari atas | Kepadatan gelembung seperti master; bulb berbentuk kubah di tampilan atas |
| Moisturizer | Tutup terlalu halus; tampilan atas hanya cakram; tampilan bawah gelap pekat | Butiran matte/satin pada tutup seperti master; tepi jar sage terlihat di tampilan atas jika geometri master mendukung; dasar lebih translusen dan terang |

Gelembung dan busa boleh memakai mesh baru, instancing, atau tekstur; render ray-traced tidak dipakai di web.

## Batas (tidak berubah)
FPS orbit ≥ 50, 0 error console di 1440 dan 390, tanpa shader baru saat interaksi atau sesudah produk dimuat, GLB ≤ 3 MB per produk, folder preview ≤ 15 MB, label tetap D-014, arah pompa tetap D-013.

## Bukti: `reports/d019/`
Contact sheet sebelum (`ebb4c79`) / sesudah / referensi per produk untuk 0°, 45°, atas, bawah, dan 4 detail; tabel selisih warna per wilayah sebelum → sesudah; README dengan "Belum terbukti" dan keputusan kecil.

## Batasan git
Satu commit per produk: `feat(3d): D-019 <produk> …` + `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`. Jangan push, merge, deploy, atau publikasi.
