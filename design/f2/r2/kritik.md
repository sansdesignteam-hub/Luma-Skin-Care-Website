# Kritik terhadap acuan, per putaran (D-037 §4)

Cara: tiap frame Hero ditaruh berdampingan dengan acuan terdekat pada tinggi yang sama (`banding/`), lalu saya menulis tiga hal yang masih kalah, memperbaiki, dan mengulang. Dua putaran perbaikan dijalankan; putaran ketiga tidak dipakai karena kekalahan yang tersisa tidak bisa diperbaiki di HTML/CSS (lihat akhir dokumen). Pembanding dengan UAAYU dibuat tetapi tidak di-commit (aturan brief: screenshot Dribbble di luar repo).

Pasangan: Siang Hero Cleanser ↔ Kuawii · Siang Hero Serum ↔ Celesté · Siang mobile ↔ Celesté · Malam (ketiga Hero) ↔ Silea. Keadaan awal (putaran 0) ada di `banding/putaran-0-*.jpg`.

## Putaran 1
| Frame | Tiga hal yang kalah dari acuan | Perbaikan |
| --- | --- | --- |
| Siang Hero Cleanser ↔ Kuawii | (1) Rose di atas rose: botol tidak lepas dari panel, sedangkan jar Kuawii punya putih dan hijau tua. (2) Botol menempel di dinding, tanpa kedalaman; Kuawii punya lapisan depan dan belakang. (3) Huruf "h" judul separuh hilang di balik pompa tanpa terlihat disengaja. | (1) Panel diterangkan: warna dasar `#EBCFC6` → `#F6E3D9`, foto latar 60%; hasil ukur terang 64% (Kuawii 60%). (2) Bayangan botol di dinding dari siluet render (blur 26 px, 17%). (3) Botol digeser ke kanan (x tengah 604 → 736), judul 110 → 122 px dan utuh. |
| Siang Hero Serum ↔ Celesté | (1) Judul "A dropper," dan "drops." tertutup botol. (2) Teks label "& Radiant Glow" dan "30 mL" terpotong oleh baris chip. (3) Kartu "Next": botol toner menutupi labelnya sendiri. | (1) Ukuran judul per produk (106 px) dan botol di kanan. (2) Skala 0,545 → 0,53, alas 892; "30 mL" jatuh di balik chip aktif. (3) Label dua baris, toner keluar dari tepi atas kartu (seperti kelapa Kuawii), bayangan lantai bawaan render dipotong. |
| Siang mobile ↔ Celesté | (1) Judul tertutup botol ("Start wi"). (2) Subteks di luar panel membuat panel hanya berisi judul. (3) Dua kartu bawah hanya terlihat 100 px. | (1) Botol diperkecil dan diturunkan (k 0,232 → 0,19), judul utuh. (2) Subteks masuk panel di kolom kiri. (3) Kartu naik ke y 632, terlihat 196 px. |
| Malam Hero Cleanser ↔ Silea | (1) Cahaya kusam merah-cokelat menutupi hampir seluruh frame; Silea 59% hitam murni dengan cahaya hampir putih. (2) Botol sewarna cahaya di bagian bawah, siluet hilang. (3) Dok kecil dan teksnya terbelah dua baris. | (1) Cincin dipersempit, inti diterangkan (`#FFF0E4`), hanya busur bawah yang tampil; hasil ukur gelap 53%. (2) Inti cahaya tipis di belakang botol + pendar tepi warna produk. (3) Dok 72 → 80 px, thumbnail 48 → 56 px, tanpa patah baris. |
| Malam Hero Serum ↔ Silea | (1) Titik di "LIGHT." tertutup lensa tekstur. (2) Hotspot menimpa huruf "a" pada logo botol. (3) "30 mL" mengintip di bawah dok. | (1) Judul 138 → 130 px, lensa turun ke y 530. (2) Hotspot pindah ke sisi kanan badan botol. (3) Alas botol 930 → 902. |
| Malam mobile ↔ Silea | (1) "120 mL" terpotong di antara dok dan tombol. (2) Garis hotspot menimpa nama produk. (3) Cahaya hampir tidak terlihat. | (1) Skala 0,31 → 0,28, alas 818. (2) Garis siku dari lensa ke tepi kiri botol. (3) Cincin mobile tersendiri (900×1010). |

## Putaran 2
| Frame | Tiga hal yang kalah dari acuan | Perbaikan |
| --- | --- | --- |
| Siang (ketiga Hero) | (1) 21 label mikro gagal kontras (1,6–4,2:1) karena opasitas 70% dan karena label langkah melayang di atas botol. (2) Chip kaca terlalu tembus, teks keterangan 4,2:1. (3) Chip pemilih dan labelnya dua benda terpisah; UAAYU menyatukannya. | (1) Opasitas indeks dihapus, tinta sekunder 78% → 92%. (2) Kaca 50% → 72%. (3) Label langkah masuk ke dalam chip (dua baris: "(01) Cleanse" + "Cleanser"). |
| Malam (ketiga Hero) | (1) Lampu sudut kiri bawah menjadi kabut abu-abu dan menabrak subteks (3,97:1). (2) Teks dok tidak terbaca di atas cahaya (1,9–3,8:1). (3) Cincin miring membuat sisi kiri lebih tinggi daripada teks. | (1) Lampu sudut diturunkan ke y 770 dan diberi warna produk; blok teks naik ke y 482. (2) Dok menjadi kaca gelap (64%). (3) Kemiringan dihapus, cincin turun 96 px. |

Hasil setelah putaran 2: kontras 0 gagal dari semua teks di delapan frame (terendah 5,71:1), tidak ada teks keluar frame.

## Yang masih kalah dan tidak saya perbaiki
Saya masih bisa menyebut kekalahan berikut; semuanya butuh aset baru, bukan tata letak, jadi putaran ketiga di HTML tidak akan mengubahnya.
1. **Botol tidak diterangi oleh panggungnya (Malam).** Botol Silea menyala dari belakang; render kita memakai cahaya studio depan dan hanya saya beri pendar tepi CSS. Perlu render 3D dengan cahaya belakang per warna (`P-VD-6`).
2. **Tidak ada benda di depan produk (Siang).** Kuawii punya lumut dan tetes air di depan jar. Di frame kita satu-satunya lapisan depan adalah chip kaca. Perlu set 3D atau tekstur formula ber-alpha.
3. **Tekstur formula masih gambar AI** (C2PA OpenAI, laporan D-029). Pada ukuran kartu 512 px terlihat meyakinkan; ini lebih kecil dari pemakaian full-bleed putaran 1, tetapi asal-usulnya sama.
4. **Kekayaan warna antar-ubin (Siang).** Celesté memakai hijau, cokelat, hitam, putih sekaligus. Saya sengaja menahan satu warna per produk supaya perpindahan produk terbaca sebagai pergantian warna; ini pilihan, tetapi pengguna bisa menilainya kurang ramai.
5. **Resolusi acuan UAAYU** hanya 800×600 dari video; detail kecilnya saya baca dari frame yang agak kabur.
