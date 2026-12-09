# Brief Visual Director: D-029 tiga arah desain F2

| | |
| --- | --- |
| Keputusan | **D-028, D-029, D-030, D-031, D-032, D-034** (`context/decisions.md`) |
| Model | Claude Opus 5.5, effort high. Alasan: komposisi visual berat yang menentukan arah seluruh website |
| Commit dasar | `main` terbaru (berisi hasil Strategy D-029) |
| Branch kerja | `visual` (worktree peran) |
| Acuan layout | Moodboard Layout V4: teks di `design/references/figma-2026-12-09/`, gambar di `/Users/zaimmaulana/Orca/projects/Luma/.share/figma-2026-12-09/`, Figma `Wy5a4VeehJjW1bcGawDBD6` node `40007196:50` (baca saja) |
| Acuan pesan | `design/f2/strategy-arah.md` (Strategy) |

## Tujuan
Tiga arah desain yang jelas berbeda dan bisa dipilih pengguna di G2. Pengguna sudah dua kali menolak hasil yang "slop", jadi kualitas komposisi lebih penting daripada jumlah frame.

## Yang wajib dihormati
- Layout mengambil dari referensi Layout V4. Storyboard hanya alur; **jangan** membuka atau meniru frame desain storyboard (`40007266:50`, `40007266:3478`).
- Font: Marcellus (judul), Instrument Serif italic (aksen, hanya di beberapa momen, paling banyak satu per frame), Inter (teks) (D-030).
- Warna dari Guidelines V5 dan style guide: Warm Ivory #F8F1E7, Espresso Plum #3D272B, Champagne #C5A083 (garis tipis saja), Rose Clay #C77E73, Honey Amber #BA8242, Muted Plum #906074, Olive Sage #85876A. Satu warna chapter per layar. Token Serum di Figma tertukar (Q-14): highlight #906074, reveal #946D80, ink #70465E.
- **Produk dan karton harus render asli dari model 3D kita**, bukan gambar AI. Sumber: `/Users/zaimmaulana/Orca/projects/Luma/.share/luma-3d-preview-repo/` (jalankan salinannya secara lokal, ambil render resolusi tinggi berlatar transparan). Alat tangkap contoh ada di `/Users/zaimmaulana/orca/workspaces/Luma/3d/design/3d/tools/` (baca saja). Label harus terbaca dan tidak digambar ulang.
- Tutup jar Moisturizer polos, tanpa logo, sesuai product master.
- Teks frame hanya dari `design/f2/strategy-arah.md` (D-031). Jangan menambah klaim, angka, testimoni, badge, atau logo pers.

## Pola yang ditolak
Teks melingkar sebagai hiasan, gradien pastel di semua layar, kartu berbentuk lengkung, pil klaim mengorbit, kata raksasa pudar di latar, tombol bulat gelap berpanah, kartu putih melayang menutupi produk, satu kata italic di setiap judul, grid kartu seragam. Layout V4 memakai ring portal di section 02; itu satu-satunya tempat lingkaran bertulisan boleh muncul dan tidak termasuk frame F2 ini.

## Di luar lingkup
Intro (logo kaca dibuat 3D Designer, D-036), semua section lain, animasi, kode produksi di `web/`, Ritual Studio, foto model, menulis ke file Figma tim.

## 1. Baca referensinya di situs asli
Buka situs referensi Hero dan empat chapter di Layout V4 (Agrumea, Dialed, SweetTape, Palmo, True Kind, Zeyra Glow). Per situs, catat satu hal konkret yang dipinjam (proporsi, posisi produk terhadap judul, cara warna berganti) dan satu yang tidak. Pinjam struktur, bukan aset atau identitasnya. Screenshot situs tidak di-commit. Situs yang gagal dibuka ditulis apa adanya.

## 2. Tiga arah
Satu arah visual untuk tiap arah pesan Strategy. Tiga arah harus berbeda pada komposisi, skala produk, perlakuan latar/cahaya, dan peran tipografi; mengganti warna saja tidak dihitung. Per arah:

| Frame | Ukuran |
| --- | --- |
| Hero | 1440×900 |
| Hero mobile | 390×844, disusun ulang, bukan diperkecil |
| Chapter Treat (Serum) | 1440×900 |

Ditambah satu halaman ringkas per arah: referensi V4 yang dipakai, aturan komposisi, bahan/tekstur, dan satu kalimat tentang gerak yang dibayangkan. Semua harus mungkin dibangun dalam anggaran `context/brief.md` §4.

Cara membuat frame bebas. Yang disarankan: HTML/CSS statis dengan font asli dan render produk asli, lalu screenshot. Ini prototipe desain, bukan kode produksi.

## 3. Aset pendukung
Untuk tekstur formula, latar, atau cahaya boleh memakai skill `/gpt-image-bridge` dan Magnific (D-034). Tekstur formula yang sudah ada di `design/references/LUMA-Developer-Handover-V7/*/06-Formula-Texture/` dipakai lebih dulu. Kirim ke layanan luar hanya prompt dan gambar yang perlu, tanpa nama atau data pribadi. Magnific memakai kredit akun pengguna: cek biaya sebelum membuat, catat pemakaian, dan tanya PM sebelum memakai lebih dari ± 10 gambar atau fitur video. Jika konektornya tidak tersedia di sesi ini, lanjutkan tanpa Magnific dan laporkan. Catat prompt dan alat per aset.

## 4. Kritik sendiri sebelum lapor
Lihat setiap frame pada ukuran penuh. Pakai skill `antislop-ui` dan `design-taste-frontend` bila tersedia. Jawab per frame: apa yang dilihat pertama, apakah masih dikenali tanpa logo, apakah ada elemen yang bisa dihapus. Perbaiki minimal satu putaran dan simpan catatan perubahannya.

## Cek wajib
- [ ] Sembilan frame, ukuran tepat, tidak ada teks terpotong atau menumpuk.
- [ ] Kontras teks ≥ 4,5:1 (teks besar ≥ 3:1), diukur termasuk di atas gambar.
- [ ] Teks sama persis dengan naskah Strategy.
- [ ] Warna dan bentuk produk sama dengan render 3D (tidak diubah AI).

## Keluaran
- `design/f2/arah-a|b|c/` (PNG atau WebP tiap frame, sumber HTML, aset) dan `design/f2/index.html`: satu halaman lokal untuk membandingkan ketiga arah berdampingan, bisa dibuka tanpa server.
- `reports/d029-vd/README.md`: alasan per arah, rekomendasi satu arah, daftar aset dan prompt, hasil cek, keputusan kecil, **hal yang belum terbukti**. Usulan keputusan memakai `P-VD-n`.

## Batasan git
- Commit kecil di branch `visual`: `design(f2): D-029 …` + Co-Authored-By sesuai model. Gambar besar mengikuti aturan Git LFS yang ada. Jangan push, merge, deploy, atau mengubah `context/`.
- Jika ada yang tidak jelas, tanya PM lewat `ask`. Jangan menebak.
