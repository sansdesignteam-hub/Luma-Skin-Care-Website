# D-119: penutup Collection (L-39, L-30, L-31)

Dasar `787d1cd`. Angka lengkap: jalankan `web/scripts/d119-check.mjs`. Acuan: luma-3d-preview (Product + carton → Open).

## Sebab
- **L-39, flap abu-abu:** bug model, bukan kamera. `meshopt()` saat kompresi D-108 mengabaikan `pattern`, ikut membulatkan posisi, dan memindahkan titik asal node ke tengah panel. Flap berputar di tengah badannya, masuk ke dalam kotak, dan memperlihatkan sisi luarnya.
- **L-39, bagian dalam dan logo tutup:** dugaan PM benar. Kamera 7° hampir sejajar bibir karton. Botol juga menunggu hanya 25 mm di atas karton, tepat di depan logo.
- **L-39, tambahan:** karton bergeser ≤ 1 piksel begitu botolnya hilang (three.js membulatkan viewport dengan dua cara).
- **L-30:** letak karton dari koordinat prototipe, tiap karton punya skala dan miring sendiri, dan judul hilang di p 0,74 sebelum footer (0,76–0,90).
- **L-31:** karton kecil dan 3D tetap 1,5× di layar DPR 3.

## Perubahan
- **L-39:** model karton dibangun ulang dengan engsel di lipatannya (generator kini berhenti bila engsel bergeser). Kamera naik halus 7° → 30° selama karton terbuka, lalu 9° di barisan. Botol menunggu di atas logo. Tidak ada perubahan pada `BOX.closed`; `BOX.set` ditinggikan.
- **L-30:** empat karton satu skala, sisi depan sebidang, satu alas dan bayangan, berputar sekali dari 14° ke −18° lalu diam total. Judul tetap bersama barisan; footer naik sejauh barisan naik. Panjang pin tetap.
- **L-30 di HP:** judul diperbesar (48 → 68 px di 390). Selama karton terbuka, barisan lebih lebar dari layar dan bergeser mengikuti botol yang masuk, supaya logo tutup terbaca.
- **L-31:** 3D karton saat diam `min(DPR, 2)`, saat bergerak 1,5. Gambar diam dirender ulang pada sudut barisan, dengan urutan tumpuk yang sama dengan 3D.
- Reduced motion memakai susunan yang sama dengan gambar diam.

## Angka
| Target | 1440×900 | 768×1024 | 390×844 |
| --- | --- | --- | --- |
| Logo tutup utuh ≥ 0,04 p (terpendek) | 0,105 | 0,105 | 0,055 |
| Titik dinding depan yang tertembus botol | 0 | 0 | 0 |
| Lebar barisan (≥ 60% / – / ≥ 85%) | 61,9% | 82,6% | 90,8% |
| Jarak kosong terbesar, judul / footer (≤ 18%) | 11,2 / 6,6% | 11,1 / 16,3% | 17,4 / 17,3% |
| Teks bertumpuk dengan karton, p 0,60–1 | 0 | 0 | 0 |
| Kanvas diam / DPR | – | 2 / 2 | 2 / 3 |
| Gambar diam ÷ ukuran tampil | 2,48× | 2,93× | 4,11× |
| Geseran gambar diam ↔ 3D | 0 px | 0 px | 0 px |
| Frame p95, CPU 4× (≤ 20 ms) | 16,8 ms | – | 16,8 ms |

- Logo tutup di 390: cleanser 0,105, toner 0,175, serum 0,1, moisturizer 0,055 p.
- 1920×1080 dan 375×667: tidak ada tumpang tindih; barisan 55,7% dan 90,8% lebar.
- Tebal tepi karton 0,45 mm = 0,68 px CSS di 1440. Terlihat sebagai garis terang, tidak lebih.
- Tekstur tetap 5 px/mm: ukuran terbesar yang digambar ± 4,1 px/mm.
- Aset +26,4 KB. JS awal tetap 79,02 KB gzip.
- Kartu Collection di 1440, depan dan belakang: identik per piksel dengan build dasar. Di 390 sisi belakang identik; sisi depan punya dua keadaan yang juga berganti di build dasar sendiri.

## Cek lain
- `d119-check`, `d116-check` (L-37), `d108-check` bagian kartu dan frame, `d112-check` tanpa L-41: lulus.
- `d108-check` bagian teks (42) dan tautan (2), serta `d112-check` L-41 (galat "detached Frame"): gagal **dengan cara yang sama di build dasar**. L-41 jadi belum terbukti.
- `d108-check` sebelumnya berhenti di tengah jalan; empat baris yang merujuk elemen yang sudah dihapus D-112 diperbaiki.

## Belum terbukti
- HP sungguhan: ketajaman, kelancaran, dan panas perangkat. Semua angka dari Chrome headless di Mac.
- Modal formula tidak dipotret ulang; kode dan sudutnya tidak disentuh.

## Gambar
`strip-1440-*`, `strip-390-*` (sebelum/sesudah), `karton-terbuka` (menunggu dan di mulut karton), `footer-1440|768|390`.
