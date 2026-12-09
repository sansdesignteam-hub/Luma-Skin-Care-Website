# Brief 3D Designer: D-036 logomark kaca 3D untuk Intro

| | |
| --- | --- |
| Keputusan | **D-035, D-036** (`context/decisions.md` di main) |
| Model | Claude Fable 5.2. Alasan: realisme bahan kaca dan render termasuk tingkat paling berat (standar §2) |
| Commit dasar | `3d@cae73c4` |
| Branch kerja | `3d` (worktree peran, `/Users/zaimmaulana/orca/workspaces/Luma/3d`) |
| Acuan | Logo: `/Users/zaimmaulana/Orca/projects/Luma/design/references/LUMA-Secondary-Packaging-Developer-Handover-V1/01-Brand-and-Color-System/LUMA-Master-Logo-Refined-V2.svg` (path pertama = logomark tiga kelopak). Brand: `.../LUMA-Brand-Guidelines-V5.pdf` di folder yang sama. Kaca botol: model produk di `design/3d/` |

## Tujuan
Satu model logomark kaca yang siap dipakai untuk video Intro, plus tiga pilihan bahan kaca sebagai gambar uji untuk dipilih pengguna. Video belum dibuat.

## Yang wajib dihormati
- Hanya logomark tiga kelopak, tanpa wordmark. Bentuk diambil langsung dari path SVG, tidak digambar ulang. Proporsi dan jarak antarkelopak harus sama dengan SVG.
- Warna dan palet hanya dari Guidelines V5: Espresso Plum #3D272B, Warm Ivory #F8F1E7, Champagne #C5A083.
- Storyboard Intro (acuan alur saja): logomark di latar espresso, cahaya Champagne menyapu dan memperlihatkan reliefnya, lalu menuju Warm Ivory. Tanpa copy.
- Ini konsep portofolio; logo tidak boleh diubah bentuknya demi efek.

## Di luar lingkup
Video, animasi, halaman preview, kode `web/`, model produk dan karton, mengubah file referensi.

## 1. Model
- Extrude path logomark dengan tebal dan bevel yang membuat kaca terbaca (pantulan tepi, pembiasan). Usulkan angkanya sendiri dan tulis alasannya. Tepi harus halus pada close-up 4K, tanpa faset atau artefak di lengkungan.
- Simpan sumber yang bisa diulang (skrip pembangun seperti produk lain) dan `.blend`, ditambah GLB terkompresi sebagai cadangan jika nanti Intro dirender langsung di browser. Catat ukuran file dan jumlah segitiga.
- Ukur kecocokan siluet terhadap SVG: render ortografis dari depan dibandingkan dengan rasterisasi SVG; target selisih tepi ≤ 1 px pada lebar 2000 px.

## 2. Tiga pilihan kaca
Satu model, tiga bahan yang jelas berbeda, misalnya bening, frosted seperti kaca botol Luma, dan bening dengan rona Champagne. Boleh mengusulkan varian lain jika lebih kuat, asalkan alasannya ditulis.
Untuk tiap bahan:
- Still 2000×2000 di latar Espresso Plum dengan cahaya samping Champagne (keadaan utama Intro).
- Still 2000×2000 di latar Warm Ivory (keadaan akhir Intro).
- Satu close-up tepi kelopak.
Pencahayaan, kamera, dan lingkungan sama untuk ketiganya supaya yang dibandingkan hanya bahannya. Kaca harus tetap terbaca sebagai logo Luma di thumbnail 200 px.

## 3. Lembar banding
Satu `contact-sheet.webp` yang memuat ketiga pilihan berdampingan di kedua latar, dengan label A/B/C dan nama bahan, untuk dikirim PM ke pengguna.

## Cek wajib
- [ ] Siluet cocok dengan SVG (angka selisih tercatat).
- [ ] Tidak ada noise render, firefly, atau banding yang terlihat di 100%.
- [ ] Logo terbaca di thumbnail 200 px untuk keenam still.
- [ ] Kontras logo terhadap latar dicatat per still (tepi terang dan bagian badan).

## Bukti: `reports/d036/`
`README.md`: angka tebal/bevel dan alasannya, pengaturan bahan dan render, hasil cek, waktu render per still, ukuran file, rekomendasi satu bahan, **hal yang belum terbukti** (mis. perilaku kaca saat bergerak, beban render video). Gambar di `reports/d036/`.

## Batasan git
- Commit kecil di branch `3d`: `feat(3d): D-036 …` + Co-Authored-By sesuai model. Ikuti aturan Git LFS yang ada. Jangan push, merge, atau deploy, dan jangan mengubah halaman preview yang sudah tayang.
- Jika ada yang tidak jelas, tanya PM lewat `ask`. Jangan menebak.
