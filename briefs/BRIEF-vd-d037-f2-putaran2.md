# Brief Visual Director: D-037 F2 putaran 2, gabungan B + C dengan selera acuan pengguna

| | |
| --- | --- |
| Keputusan | **D-037, D-038, D-039, D-040**; tetap berlaku D-028, D-030, D-031, D-034, D-035 |
| Model | Claude Fable 5.2. Alasan: putaran 1 (Opus 5.5) lolos cek teknis tetapi ditolak pengguna karena selera; standar §2 menaikkan satu tingkat |
| Commit dasar | `main` terbaru (berisi putaran 1 di `design/f2/`) |
| Branch kerja | `visual` (worktree peran) |
| Acuan selera (utama) | Dribbble https://dribbble.com/shots/26238390-UAAYU-Skin-Care-Beauty-Clinic dan `design/references/user/taste-2026-12-09/` (01 bento Celesté, 02 hero Kuawii, 03 panggung gelap Silea) |
| Acuan isi | `design/f2/strategy-arah.md` arah B dan C, putaran 1 di `design/f2/arah-b|c/` dan `reports/d029-vd/README.md` |

## Kata pengguna
"Saya suka gabungan B dan C. tetapi untuk taste design nya masih belum memenuhi standard saya. Saya suka taste design seperti ini [UAAYU] dan seperti gambar. Jadi tetap ada intro dan hero masih bisa switch-switch ke 4 product."

## 1. Bedah selera dulu (wajib, sebelum membuat frame)
Buka shot UAAYU di browser (semua gambar di halaman shot, bukan hanya thumbnail) dan pelajari ketiga gambar. Jika Dribbble menolak akses otomatis, tulis apa adanya dan lanjut dengan tiga gambar. Tulis `design/f2/r2/selera.md`: 8–12 ciri **terukur**, misalnya skala produk terhadap tinggi frame, seberapa jauh produk terpotong tepi, hubungan teks dengan produk (di belakang, di depan, menembus), radius panel, cara cahaya/glow dipakai, ukuran dan gaya label mikro, kepadatan UI (chip kaca, hotspot bergaris, tombol pil), rasio ruang kosong. Lalu bandingkan dengan putaran 1: kenapa frame putaran 1 terasa di bawah standar ini. Ini dasar kritikmu nanti.

## 2. Aturan yang berubah dari putaran 1
- **Sekarang boleh** jika memang dari acuan: panel dan kartu bersudut membulat, tata bento, tombol pil dengan lingkaran panah, chip/panel kaca frosted di atas foto, hotspot dengan garis, teks besar yang ditembus atau ditimpa produk, glow dan bocoran cahaya, panggung gelap.
- **Tetap dilarang:** klaim dan bukti sosial (angka seperti "3X", "2k+ reviews", deretan avatar, rating), testimoni, persentase; teks melingkar; pil klaim mengorbit; gradien pastel di semua layar.
- Font tetap Marcellus + Instrument Serif italic + Inter (D-030). Acuan memakai sans-serif untuk judul; buktikan selera itu bisa dicapai dengan Marcellus. Jika menurutmu tidak bisa, buat **satu** frame pembanding dengan judul Inter dan tandai sebagai usulan `P-VD-n`, bukan pengganti.
- Produk tetap render 3D kita, labelnya tidak diubah. Latar, tekstur, cahaya, dan foto suasana boleh gambar AI selama eksplorasi (D-038), lewat `/gpt-image-bridge` atau Magnific (D-034). Tanpa foto wajah atau model manusia di putaran ini.
- Teks: headline dan isi dari arah B atau C di `strategy-arah.md`. Label mikro, nama chip, dan teks kartu baru boleh kamu tulis, tetapi hanya dari fakta Label V4 (bahan, ukuran, cara pakai, langkah 01–04) dan ditandai `draf` di `design/f2/r2/teks-baru.md`. "Add to ritual" boleh tampil (D-040). Harga belum ada; jika kartu butuh harga, tulis `$—` dan tandai ilustratif.

## 3. Frame
Dua varian gabungan B + C, keduanya berangkat dari bedah selera; misalnya satu terang editorial (UAAYU, Celesté, Kuawii) dan satu panggung gelap (Silea). Varian ditentukan olehmu, asal berbeda jelas. Per varian:

| Frame | Ukuran | Isi |
| --- | --- | --- |
| Hero, Cleanser aktif | 1440×900 | Terlihat jelas bahwa Hero bisa berganti ke empat produk (penanda/selector) |
| Hero, Serum aktif | 1440×900 | Komposisi sama, warna dan produk berganti; menunjukkan sistem perpindahan |
| Hero mobile, Cleanser aktif | 390×844 | Disusun ulang, bukan diperkecil |
| Chapter Treat | 1440×900 | Tekstur (B) dan kaca/warna (C) menyatu |

Tambahkan satu catatan gerak per varian: bagaimana Hero berpindah produk dan bagaimana Intro (logo kaca) berpindah ke Hero. Tidak perlu animasi.

## 4. Kritik terhadap acuan, bukan hanya terhadap diri sendiri
Untuk setiap frame Hero, buat gambar berdampingan: frame-mu dan acuan paling dekat, sama tingginya. Tulis per frame tiga hal yang masih kalah dari acuan, perbaiki, lalu ulangi sampai kamu sendiri tidak bisa menyebut kekalahan yang jelas, maksimal tiga putaran. Simpan catatan tiap putaran. Pakai skill `design-taste-frontend` dan `antislop-ui` bila tersedia.

## Cek wajib
- [ ] Delapan frame, ukuran tepat, tidak ada teks terpotong atau menumpuk yang tidak disengaja.
- [ ] Kontras teks ≥ 4,5:1 (besar ≥ 3:1), diukur termasuk di atas gambar.
- [ ] Tidak ada klaim, angka hasil, atau bukti sosial.
- [ ] Produk dan label sama dengan render 3D.

## Keluaran
- `design/f2/r2/` (frame PNG, sumber HTML, aset, `selera.md`, `teks-baru.md`, gambar banding dengan acuan) dan `design/f2/r2/index.html`: pembanding dua varian, bisa dibuka tanpa server.
- `reports/d037-vd/README.md`: bedah selera singkat, alasan per varian, rekomendasi, aset dan prompt, pemakaian Magnific, hasil cek, **hal yang belum terbukti**. Usulan keputusan memakai `P-VD-n`.

## Batasan
- Kirim ke layanan luar hanya prompt dan gambar yang perlu, tanpa nama atau data pribadi. Magnific: cek biaya dulu; tanya PM sebelum lebih dari ± 15 gambar atau fitur video.
- Screenshot situs atau Dribbble tidak di-commit; simpan di luar repo.
- Commit kecil di branch `visual`: `design(f2): D-037 …` + Co-Authored-By sesuai model. Jangan push, merge, deploy, atau mengubah `context/`.
- Jika ada yang tidak jelas, tanya PM lewat `ask`. Jangan menebak.
