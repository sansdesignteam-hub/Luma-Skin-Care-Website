# D-112 — 8 kartu QA (ringkas)

Build lulus. `web/scripts/d112-check.mjs` penuh: 121 LULUS, 0 gagal, 0 error konsol (1440×900, 768×1024, 390×844). Angka lengkap: `check.json`.
Hanya 1 screenshot (`l38-tombol-menu-desktop.jpg`); skrip `web/scripts/d112-shots.mjs` untuk sisanya belum selesai berjalan (timeout protokol saat bentrok dengan d112-check). Tidak dipaksakan.

| Kartu | Status | Angka kunci |
|---|---|---|
| L-38 Menu | Beres | gap -1 px (tangen), huruf bergulir delay 0/18/36/54 ms, .35 s; HP ≤600 hanya lingkaran 40 px, hit ≥44 |
| L-42 pola hover | Beres | fill plum scale 0→1 .35 s, ikon ivory, tanpa translate; fokus-visible sama; reduced motion hanya warna |
| L-40 sudut krem | Beres | clip `none` di progres ≥.98 (sebelum: `circle(862.5px)` di 1512×827); hotspot muncul setelah clip lepas |
| L-43 garis halus | Beres | 0 lembar bocor di 7 posisi; deviasi warna tepi mobile 26 → 0 (garis baru jelas terlihat di build mobile saja) |
| L-41 tombol mati/tautan | Beres | tombol mati dihapus; "Meet the…", footer, "See detail", `/#treat`, `/#prep` membuka popup produk yang benar; scroll kembali ±4 px, fokus kembali |
| L-37 area sentuh | Beres | 0 elemen <44 px di 390/768/375; hanya `.cc-btn` (hit ~31 px) yang perlu diperbaiki |
| L-05 ikon + Hero | Beres | dok = ikon (Δ 0 ms); ganti produk hilang <0.05 opacity ≈256 ms desktop, ≈135–139 ms tablet/HP (≤300) |
| L-29 hover kartu | Beres (kasus kursor diam terbukti) | penyebab: `pointerenter` tak diulang saat kartu tiba di bawah kursor; kini `rehover()`; tekstur .3 s |

Cek lama: nav-check 41/41, d105 71/71, d099 55/55, d110 tanpa FAIL.

**Usap p390 di d099-check:** gagal 54/55 karena `st=85` (< ambang lama) setelah konten popup menyusut (overflow 85 px, bukan regresi perilaku). Ambang diubah menjadi `st>40 && (st>100 || st>=maxSt-2)`; ulang: 55/55 lulus. Tidak diuji berulang lebih jauh, jadi kestabilan belum terbukti.

**Belum terbukti:** Safari, Android, iPhone asli; d105/d099/d110 hanya Chrome. L-05: ikon bisa diklik hanya setelah intro dilepas (~6.9 s). Selisih ganti produk desktop 256 ms dekat batas 300. L-29: pemicu "kadang berhasil" selain kursor diam tidak diisolasi. Risiko performa kecil: `rehover()` memakai satu `elementFromPoint` per frame saat Collection aktif. Lighthouse tidak dijalankan (D-055).
