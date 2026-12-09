# Laporan D-042: F2 putaran 3 (Visual Director)

Enam frame Hero sudah jadi dan lolos kedua ukuran: tidak ada lompatan luminans di atas 2 tingkat antarpiksel pada cahaya latar (1x dan 2x), dan tidak ada teks yang gagal kontras. Chapter Treat Siang tidak disentuh.

Buka `design/f2/r3/index.html` untuk melihat semuanya berdampingan.

## Yang dikerjakan

| Frame | Berkas |
| --- | --- |
| Malam, Serum, 1440 × 900 | `design/f2/r3/frames/hero-malam-serum.png` |
| Malam, Cleanser, 1440 × 900 | `design/f2/r3/frames/hero-malam-cleanser.png` |
| Malam, Serum, 390 × 844 | `design/f2/r3/frames/hero-malam-serum-mobile.png` |
| Terang, Serum, 1440 × 900 | `design/f2/r3/frames/hero-terang-serum.png` |
| Terang, Cleanser, 1440 × 900 | `design/f2/r3/frames/hero-terang-cleanser.png` |
| Terang, Serum, 390 × 844 | `design/f2/r3/frames/hero-terang-serum-mobile.png` |
| Contoh tafsir lain "miring" | `design/f2/r3/frames/contoh-tafsir-putar-layar.png` |

Sumbernya satu: `design/f2/r3/hero/desk.html` dan `mobile.html`, dengan `?p=serum|cleanser` dan `?t=malam|terang`.

1. **Cahaya.** Cincin ber-blur dan lapisan grain dibuang. Cahaya sekarang dihitung per piksel di kanvas (`design/f2/r3/assets/glow.js`): kurva Gauss lebar dari tepi sebuah elips besar, dua lobus arah (kiri bawah yang kuat, kanan yang lemah, seperti Silea), dan cahaya belakang halus di balik botol. Nilai dibulatkan dengan dither ±0,5 tingkat, noise yang sama di tiga kanal.
2. **Versi terang.** Komposisi, tipografi, dan dok yang sama di atas Warm Ivory. Dibuang: tautan navigasi, lensa tekstur, garis dan titik hotspot, daftar bahan. Tersisa: logo, Add to ritual, judul, satu paragraf dengan CTA, dok.
3. **Botol kamera rendah** (tambahan dari PM). Serum dan Cleanser dirender ulang dari model 3D kita, bukan gambar 2D yang dimiringkan. Piksel render tidak diubah sesudahnya; kesan diterangi panggung datang dari cahaya di belakang botol dan `drop-shadow`.

Teks tidak ada yang baru: judul dan paragraf sama dengan Hero Malam putaran 2 (strategy-arah.md arah B, fakta Label V4). Di mobile, judul Serum disusun lima baris pada 64 px karena enam kata tidak muat pada 80 px.

## Kamera

| | FOV tegak | Elevasi | Azimut | Jarak | Tinggi sasaran |
| --- | --- | --- | --- | --- | --- |
| Putaran 2, Serum | 22° | +6° | 0° | 0,34 | 0,050 |
| **Putaran 3, Serum** | **46°** | **−14°** | **18°** | **0,18** | 0,058 |
| Putaran 2, Cleanser | 22° | +2° | 0° | 0,45 | 0,074 |
| **Putaran 3, Cleanser** | **46°** | **−14°** | **18°** | **0,25** | 0,085 |

Jarak dan tinggi dalam satuan adegan pratinjau 3D. Elevasi negatif berarti kamera di bawah sasaran dan menengadah. Parameter persisnya ada di `alat/kamera.json`. Keluaran 2400 × 3450 piksel, lalu di-matte dari pasangan latar hitam dan putih (`alat/matte.mjs`) menjadi `design/f2/r3/assets/serum-low.webp` dan `cleanser-low.webp`.

Di frame, alas botol terpotong tepi bawah dan tulisan ukuran (30 mL, 120 mL) jatuh di luar frame. Baris kedua tagline label Serum tertutup dok.

**Tafsir "miring".** Saya membaca Silea sama dengan PM: botol tegak, kamera dekat dari bawah, sedikit diputar. Tafsir lain (botol condong di bidang layar) saya buat satu contoh bertanda, tidak dipakai.

## Profil luminans, sebelum dan sesudah

Diukur pada latar saja (teks, produk, dok disembunyikan), dari tangkapan Chrome headless sRGB. L = 0,2126 R + 0,7152 G + 0,0722 B pada nilai 8-bit. "Lompatan" adalah selisih L dua piksel bersebelahan, mendatar dan tegak, seluruh frame. "Tepi 40 px" adalah perubahan L terbesar dalam 40 px CSS sepanjang profil. Keluaran lengkap: `luminans.txt`.

| Latar | Skala | Lompatan terbesar | Pasangan piksel > 2 tingkat | Tepi 40 px, kolom / baris |
| --- | --- | --- | --- | --- |
| Putaran 2 Malam Serum (dengan grain) | 1x | 56,8 | 490.405 dari 2.589.660 | 59,9 / 61,1 |
| | 2x | 58,8 | 1.255.499 dari 10.363.320 | 61,1 / 62,2 |
| Putaran 2 Malam Serum (grain dimatikan) | 1x | 55,9 | 9.266 | 61,0 / 56,3 |
| | 2x | 55,3 | 11.183 | 61,6 / 56,6 |
| **Putaran 3 Malam Serum** | 1x | **2,0** | **0** | 29,9 / 15,5 |
| | 2x | **2,0** | **0** | 30,2 / 15,8 |
| Putaran 3 Malam Cleanser | 1x / 2x | 2,0 / 2,0 | 0 / 0 | 30,6 / 15,4 |
| Putaran 3 Terang Serum | 1x / 2x | 1,9 / 1,7 | 0 / 0 | 5,5 / 4,3 |
| Putaran 3 Terang Cleanser | 1x / 2x | 1,8 / 1,8 | 0 / 0 | 5,5 / 4,5 |
| Putaran 3 Malam Serum 390 | 1x / 2x | 2,0 / 2,0 | 0 / 0 | 9,6 / 22,4 |
| Putaran 3 Terang Serum 390 | 1x / 2x | 1,8 / 1,7 | 0 / 0 | 3,0 / 3,1 |

Profil Malam Serum 1440, 13 titik berjarak sama (nilai L 0–255):

| Profil | Putaran 2 | Putaran 3 |
| --- | --- | --- |
| Kolom x = 202, atas ke bawah | 9 9 9 9 9 10 11 16 33 76 **170 126 160** | 9 9 9 10 11 12 15 28 52 89 141 177 183 |
| Baris y = 864, kiri ke kanan | 158 157 **134 167 130** 95 83 83 92 **116 114 9** 9 | 211 200 174 134 93 67 47 34 26 20 18 18 21 |

Di putaran 2 profilnya naik-turun (170 → 126 → 160 adalah cincin itu sendiri) dan baris bawah jatuh dari 114 ke 9 di ujung busur. Di putaran 3 kedua profil monoton.

Lompatan terbesar putaran 3 tepat di batas, 2,0. Itu bawaan cara kerjanya: kemiringan cahaya dijaga di bawah 1 tingkat per piksel, dan dither menambah paling banyak 1.

## Kontras

`alat/contrast.mjs`, persentil ke-5 per teks terhadap latar sebenarnya (judul diukur dengan produk disembunyikan). 116 teks di enam frame, **0 gagal**. Keluaran lengkap: `kontras.txt`.

| Paling rendah | Frame | Hasil | Batas |
| --- | --- | --- | --- |
| Paragraf utama | Malam, Cleanser, 1440 | 4,70 : 1 | 4,5 |
| Paragraf utama | Malam, Serum, 1440 | 6,19 : 1 | 4,5 |
| Nomor dok "04" | Terang, Serum, 390 | 6,41 : 1 | 4,5 |
| Nama dok "Serum" | Terang, Cleanser, 1440 | 6,76 : 1 | 4,5 |

Tidak ada teks keluar frame (dicek `alat/shoot.mjs`).

## Belum terbukti

- **Layar fisik.** Semua ukuran dari Chrome headless sRGB. Belum dilihat di panel 6-bit, layar wide-gamut, Safari, atau Firefox.
- **Kontras 4,70 : 1** pada paragraf Malam Cleanser lolos dengan jarak tipis; ujung kiri paragraf berada di kaki cahaya.
- **Biaya kanvas.** Cahaya dihitung di JavaScript per piksel (sekitar 5 juta piksel pada 1440 × 900 di 2x). Waktu gambar, perilaku saat jendela diubah ukurannya, dan gerak cahaya belum diukur atau dirancang. Jika cahaya diekspor menjadi gambar terkompresi, banding bisa kembali.
- **Kualitas render.** Botol kamera rendah berasal dari pratinjau 3D, bukan render akhir 3D Designer. Thumbnail di dok masih render tampak depan lama.
- **Tafsir "miring"** belum dikonfirmasi pengguna.
- **Lingkup.** Mobile hanya untuk Serum (sesuai tugas). Chapter Treat dan state hover, fokus, serta pergantian produk tidak dikerjakan putaran ini. `backdrop-filter` pada dok belum punya fallback.

## Usulan (perlu persetujuan)

- **P-VD-8.** Pakai kamera rendah (FOV 46°, elevasi −14°, azimut 18°) sebagai sudut Hero, dan minta 3D Designer merender ulang keempat produk dengan sudut itu pada kualitas akhir.
- **P-VD-9.** Di produksi, cahaya panggung dibuat dengan rumus dan dither yang sama di shader, bukan gambar latar.

## Layanan luar

Tidak ada. Putaran ini tidak memakai Magnific, gpt-image, atau layanan lain; semua gambar dari model 3D dan kode sendiri.

## Menjalankan ulang alat

`alat/` butuh `puppeteer-core` dan `sharp` (`npm i puppeteer-core sharp` di folder itu) serta Chrome. `node luminans.mjs`, `node contrast.mjs -v`, `node shoot.mjs <html?query> <out.png> <w> <h>`. `capture.mjs` butuh salinan lokal pratinjau 3D dengan hook `window.__luma` dan path modulnya disesuaikan.
