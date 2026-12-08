# Brief 3D: D-025 bukti Stage 3A (S3A-01 sampai S3A-07)

| | |
| --- | --- |
| Keputusan | **D-025**. Pengguna, 2026-12-08: "Ini ada 7 isu di Stage 3A, kalau ternyata ada yang sudah benar, kamu update saja di dokumen QA" |
| Model | Claude Opus 5.5, effort high (D-023) |
| Dasar | `3d@699a4a3` (D-023 diterima dan tayang) |
| Acuan | Master Brief V2 hal. 11 (emboss) dan 21 (tujuh isu); QA Checklist V1 hal. 11–12; review `design/references/user/d025-review-stage-3a.jpg`. Reviewer menilai versi tayang `02b0293`, bukan hasil D-023. |

Tujuan: bukti yang cukup agar PM bisa menilai tiap isu di checklist. Worker **tidak** menetapkan PASS. Laporkan angka, gambar, dan apa yang belum terbukti. Semua bukti untuk keempat SKU, di `reports/d025-s3a/`.

| Isu | Yang dibutuhkan |
| --- | --- |
| S3A-01 | Reviewer melihat **garis terang tipis di bagian dalam Moisturizer terbuka**. Temukan asalnya (tepi potong asli, pantulan, jahitan UV, atau cacat) dan buktikan dengan ID material. Jika cacat, perbaiki. Makro pangkal lid, lidah, dan kedua dust flap, dari luar dan dalam, di 25/50/75/100 %. |
| S3A-02 | Overlay ID material tepi di atas garis cut dan crease dieline, luar dan dalam. Sebut jumlah muka Warm Ivory di luar garis cut dan garis cut tanpa Warm Ivory. |
| S3A-03 | Makro sudut berlampu dan potongan melintang dengan lebar celah terukur per sudut (mm). Jelaskan sebabnya dari dieline. Usulkan koreksi beserta akibatnya; jangan ubah geometri sebelum PM setuju. |
| S3A-04 | Daftar kontak yang disengaja per tahap tutup dan buka, jarak terukurnya, dan bukti gerak balik identik. |
| S3A-05 | Overlay cut dan crease model yang dibentangkan terhadap dieline, selisih maksimum per panel, termasuk dust flap yang dipasang satu tebal karton lebih rendah dan kelonggaran lipat. |
| S3A-06 | Jarak bertanda terkecil per tahap gerak dan jalur produk (bukan hanya "0 penetrasi"), beda antara menyentuh dan menembus, serta resolusi ukur. |
| S3A-07 | Makro wordmark dan logogram pada cahaya soft dan grazing, profil relief terukur, overlay mask V8 (cakupan di luar mask = 0), dan perbandingan model asal terhadap GLB web. Master Brief meminta uji **0,10–0,20 mm**, sedangkan halaman memakai **0,40 mm**: sertakan pembanding 0,20 mm pada tampilan awal dan makro. |

## Perbaikan kecil sebelum bukti S3A-07
Pinggiran terang di sekeliling wordmark terlalu tebal saat karton dilihat dari sisi teduh atau miring, sehingga huruf tampak seperti stiker bergaris tepi. Bukti: `/private/tmp/claude-501/-Users-zaimmaulana-Orca-projects-Luma/5be3cbe4-8012-4125-9d3c-3487ecb91001/scratchpad/r24/g.png` (kolom -28 dan 55) dan `r24/b.png` (kolom 4). Highlight harus tipis, hanya di sisi yang menghadap cahaya, dan melemah saat panel depan teduh atau miring. Kekuatan di tampilan awal tidak berubah.

Petunjuk S3A-01: garis terang di dalam karton terbuka tampaknya tepi potong lidah lem (`r24/b.png` kolom 4). Pastikan lewat ID material.

Batas: tampilan yang diterima tidak berubah kecuali perbaikan di atas dan cacat S3A-01. Tidak ada merge, push, deploy, atau publikasi. D-024 menunggu setelah ini.
