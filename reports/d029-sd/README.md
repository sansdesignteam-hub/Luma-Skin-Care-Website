# Laporan D-029 Strategy: arah pesan dan alur F2

Keluaran: `design/f2/strategy-arah.md` (bagian 1 s.d. 4), `context/copy.md` (headline Hero dan Treat, status `draf`). Semua usulan, belum ada yang disetujui pengguna.

## Yang dicek
- **Label V4 vs brief (D-031):** keempat `*-360-V4-Editable.svg` dibaca. Bahan utama, cara pakai, dan penanda "Daily Ritual 01 s.d. 04 · Morning & Evening" sama dengan brief. Tidak ada beda bahan; tidak ada koreksi.
- **Beda storyboard vs label (label menang, tidak dipakai):** Ritual Studio menulis serum "night only", label serum "Morning & Evening" dan menyebut sunscreen di siang hari; "Two pumps, sixty seconds", "72h", "pH 5.5", "rice water", "no added fragrance", "3 drops a night", dan semua persentase tidak ada di label; storyboard menyebut "Ceramide NP 1%", label hanya "Ceramide Complex".
- **Urutan 11 section** (Intro + 10, D-035) dicocokkan dengan Storyboard V4.2 tanpa Ritual Studio (D-032); tidak ada section digabung, dihapus, atau ditambah.
- **Tekstur formula** keempat produk ada di `06-Formula-Texture` (satu gambar per produk; moisturizer dilihat langsung, berupa krim). Dasar pemilihan kata "cream" di Arah B.
- **Jumlah kata:** headline Hero 4, 4, 6 (maks. 6); subteks 11, 17, 13 (maks. 18); dihitung dengan skrip.
- **Pola copy:** tidak ada em dash, "bukan X, tapi Y", tiga kata sifat berderet, atau kata elevate/unlock/transform/journey/glow di copy usulan. Skill `antislop` dipakai hanya untuk aturan copy (tidak ada UI yang dibuat).

## Keputusan kecil yang saya ambil
- Audiens utama "orang yang punya rak produk tapi tidak punya urutan", sekunder "pembaca label"; keduanya ditandai asumsi.
- Tiga arah: A Urutan, B Tekstur, C Pagi dan malam. Rekomendasi B dengan A sebagai cadangan aman.
- CTA tiap arah menuju section di halaman ini (A ke Four boxes, B dan C ke Cleanse).
- Kata sensori dibatasi pada yang ada di label atau gambar referensi (gel, essence, silky, lightweight, cream).
- Headline storyboard "Beauty in every ritual." dan "Skincare in four calm steps" tidak dipakai (gagal uji pembaca asing).

## Usulan keputusan
- `P-SD-1` (jawaban Q-16): satu pembukaan karton, di section Four boxes; di About karton Cleanser tampil tertutup, dan Cleanser masuk chapter Cleanse lewat masuk diagonal (State 1 chapter Cleanse).
- `P-SD-2`: CTA Collection memakai tujuan di halaman ini ("Read the four labels") dan menggantikan "Explore the ritual", "Add to ritual", dan "Add this ritual" dari storyboard (D-005).
- `P-SD-3`: Ritual Studio, saat dikerjakan, mengikuti label (serum pagi dan malam), bukan "night only".

## Belum terbukti
- Audiens adalah asumsi; tidak ada riset atau masukan pemilik brand.
- Rekomendasi B belum diuji secara visual: apakah tekstur bisa tampak nyata dan muat anggaran performa (video ≤ 1 MB HP, JS ≤ 200 KB) adalah pekerjaan Visual dan Developer.
- Dampak P-SD-1 pada kontinuitas 3D (karton muncul tertutup di About setelah terbuka di Four boxes) belum diperiksa 3D Designer.
- Uji "pembaca asing" saya lakukan sendiri tanpa pembaca lain; B dan A hanya "lulus bersyarat".
- Kalimat tugas satu baris di section Four boxes belum ditulis (copy penuh setelah G2); hanya disyaratkan berasal dari teks "About the Product" label.
- Bahasa copy belum diuji dengan penutur asli bahasa Inggris.

## Putaran 2 (review PM)
Perubahan pada bagian 2 `strategy-arah.md`, `context/copy.md`, dan laporan ini:
- **Headline A dan B tidak lagi kembar:** hanya A yang berbentuk daftar. B menjadi "Start with the gel."; daftar gel, essence, serum, cream pindah ke subteks.
- **C diganti** dari "Pagi dan malam" ke **Kaca** ("Four colors, kept in glass."). Dasarnya terlihat pada master produk yang saya buka (Cleanser, Toner, Serum, Moisturizer): keempatnya kaca frosted berwarna dengan tutup rose-gold. "Pagi dan malam" pindah menjadi catatan untuk Ritual Studio di akhir `strategy-arah.md`.
- **Treat:** tiap arah punya judul utama dan cadangan; instruksi datar pindah ke kalimat isi. A "Then, a few drops." / "The third step is a few drops."; B "One drop, held to the light." / "Three ingredients, one drop."; C "The smallest bottle on the shelf." / "A dropper, a few drops."
- **Frame kunci Hero** ditambahkan per arah (A angka 01 sampai 04 dan urutan, B makro gel, C empat benda kaca berwarna).
- **Rekomendasi tetap B**, dengan cadangan visual C dan cadangan copy A.
- **Intro (D-035)** ditambahkan sebagai baris 0 peta alur, tanpa copy dan tanpa headline; alur menjadi 11 section.
- Jumlah kata dihitung ulang: Hero 4, 4, 5 (maks. 6); subteks 11, 16, 17 (maks. 18). Tidak ada em dash.

Belum terbukti (tambahan putaran 2):
- Asal-usul gambar `06-Formula-Texture` (fotorealistis, kemungkinan AI) belum diperiksa; menentukan risiko arah B.
- Headline C bergantung pada render yang memperlihatkan keempat warna kaca; fisik kemasan belum divalidasi (Q-5, Q-7).
- Perilaku anchor CTA C ("See the four bottles", ke Collection) pada layout berpin.
- Video Intro kaca terhadap anggaran performa; bahan logo di storyboard (Champagne satin) berbeda dari D-035 (kaca).
- Judul Treat B utama lemah sebagai judul tunggal; lulus hanya sebagai pasangan dengan kalimat isi.
