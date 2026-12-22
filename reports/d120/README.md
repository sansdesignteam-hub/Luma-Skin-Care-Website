# D-120: beban scroll di HP Android (L-32)

Dasar `5724b39`. **Belum terbukti: target kartu (median ≥ 50 fps di Android).** Tidak ada HP Android di sini. Yang diukur hanya beban per frame dan jeda, di Chrome Mac dengan layar 412×915, DPR 2,625, sentuh, CPU 6× lebih lambat, cara ukur yang sama untuk kedua build.

## Hasil
Tiga pasangan bergantian (sebelum/sesudah). Angka per putaran, urut putaran 1, 2, 3.

| | Sebelum | Sesudah | Sasaran |
| --- | --- | --- | --- |
| Tugas > 50 ms, gulir biasa | 14, 13, 14 | 2, 3, 12 | |
| Tugas > 50 ms, gulir cepat | 6, 6, 9 | 0, 0, 0 | |
| Jumlah tugas > 50 ms | 62 | 17 (−73%) | −60%: tercapai |
| Tugas > 100 ms, biasa + cepat | 13, 11, 11 | 0, 0, **4** | 0: **tercapai di 2 dari 3 putaran** |
| Tugas terpanjang | 442 ms | 264 ms | ≤ 100 ms: idem |
| Frame ≥ 150 ms, biasa + cepat | 4, 4, 5 | 0, 0, 2 | |
| Unduhan HP | 5684 KB | 5479 KB | tidak naik: tercapai |
| JS awal (gzip) | 78,7 KB | 79,6 KB (+0,9) | ≤ +1,5: tercapai |

Dari empat tugas > 100 ms di putaran 3, tiga adalah persiapan 3D Collection dan satu frame biasa di Human (hitung gaya dan commit). Waktu CPU-nya 87 sampai 142 ms, jadi bukan semata karena mesin sibuk.

p95 frame (ms), median 3 putaran, dan luas lapisan saat diam (× luas layar, satu kali baca):

| Section | Biasa | Cepat | Lapisan |
| --- | --- | --- | --- |
| Hero | 50,1 → 16,8 | 33,4 → 16,8 | 25,4 → 27,0 |
| About | 16,8 → 16,8 | 16,7 → 16,7 | 24,6 → 26,2 |
| Formula | 16,8 → 16,8 | 16,7 → 16,8 | 40,4 → 33,1 |
| Human | 16,8 → 16,8 | 16,8 → 16,7 | 40,7 → 33,0 |
| Ajakan Studio | 16,8 → 16,8 | 16,8 → 16,8 | 52,5 → 35,1 |
| Collection | 16,8 → 16,8 | 33,4 → **50** | 52,4 → 35,0 |
| Karton | 16,8 → 16,8 | 16,8 → **33,3** | 47,9 → 29,4 |
| Footer | 16,8 → 16,7 | 50 → 16,8 | 48,9 → 29,7 |

**Yang memburuk:** Collection dan karton saat digulir cepat. Di build lama 3D baru tampil di footer, jadi bagian ini masih berupa gambar diam. Sekarang 3D sudah siap, dan skrip di karton naik dari 22 ke 345 ms per detik. Sasaran p95 ≤ 20 ms tidak tercapai di dua bagian itu.

Pengukuran sebelumnya (16.00) dibuang: CPU mesin hanya kosong 23 sampai 47%, dan hasilnya acak untuk kedua build (sebelum 18, 33, 75; sesudah 54, 64, 35 tugas > 50 ms). Sesudah itu, sebelum mengukur lagi, ditetapkan syarat: CPU kosong ≥ 50% di kedua build. Ketiga pasangan berikutnya sah, tidak ada yang gugur.

## Sebab jeda dan perbaikannya
- **Ajakan Studio, Collection, footer:** persiapan 3D berisi tugas 100 sampai 270 ms (mengurai model, kompilasi shader yang ditunggu, pembacaan piksel kanvas). Kini dipecah, sebagian di worker, dan dimulai 7 layar sebelum Collection (dulu 2,2).
- **Hero:** seluruh isi Hero dihitung ulang tiap frame karena variabel CSS turunan, ditambah bayangan kanvas dan kaca dok. Kini gerak ditulis langsung di elemennya. Di layar sentuh bayangannya dari gambar diam dan dok tanpa blur (`hero-sebelum-sesudah.webp`).
- **Formula:** video dimuat di jeda scroll dan lapisan yang tertutup dilepas. HP yang tidak bisa memutar AV1 dengan lancar dan hemat memakai H.264; Maju dan Mundur menjadi 720×1280 (`video-av1-h264.webp`: AV1, H.264 CRF 31, CRF 32, 720p).
- **Human:** isi Studio disiapkan bertahap dan tidak ditata selama tertutup.
- **Bilah alamat:** perubahan tinggi ≤ 120 px tidak lagi mengukur ulang Hero; halaman tidak melompat di Hero, formula, dan Human.
- **Resolusi 3D Collection saat bergerak:** 1,5 → 1,25 → 1 bila p75 > 24 ms selama 1 detik, dan tidak naik lagi. Hanya untuk Collection; Hero tetap memakai pintu lamanya.
- **Bug lama D-119 yang ikut diperbaiki:** karton di HP kadang tidak ditajamkan saat diam, karena posisi gulir dibulatkan GSAP (`karton-diam.webp`).

## Tidak membantu, tidak dipakai
- Menghapus bayangan kartu formula: beda terlalu kecil untuk diukur. Navbar ternyata tidak memakai kaca.
- Menyiapkan langit Studio lebih awal: memaksa penataan 380 ms.
- Putaran 720p: teks label melunak, jadi tetap 1080p.

## Belum terbukti
- fps, suhu, dan dekoder video di Android. Jeda GPU 350 sampai 975 ms saat video pertama tampil kadang muncul di Mac pada kedua build; tidak diketahui apakah ada di Android.
- **Warna H.264:** di Mac, dekoder perangkat keras menampilkannya 6 sampai 9 tingkat (dari 255) lebih terang daripada AV1; dengan dekoder perangkat lunak ≤ 2. Lihat apakah ada lompatan terang di Android saat gambar diam berganti ke video.
- **Angka 25–36 fps di formula:** videonya 24 fps. Perekam yang menghitung frame unik akan melihat ± 24 walau halaman berjalan 60. Itu bisa menjelaskan sebagian, tidak seluruhnya.

## Tampilan
- 1440×900, 8 titik: Hero berbeda di 0,004% nilai piksel, ajakan Studio 0,06%, sisanya nol.
- 412×915 saat diam: Hero 0,07%, karton 1,2%, footer 1,4% (kini lebih tajam); formula berbeda karena codec, lihat di atas.

## Pemeriksaan
- Lulus: `npm run build`, `d120-check` (baru), `d112-check`, `d116-check`.
- `d119-check`: dijalankan dua kali. Pertama gagal di satu butir (375, kanvas karton 1× bukan 1,5×) saat lima browser berjalan bersamaan; ulangan bagian layar lulus. Resolusinya lalu diuji 8 kali di tiap build: selalu 1,5 bergerak, 2 diam. Bagian waktu lulus (p95 16,8 ms), tetapi satu frame mencapai 217 ms.
- `d115-check`: satu butir gagal di 390 (lompatan kalimat 35 px) saat tiga cek berjalan bersamaan; dua ulangan sendirian lulus semua.
- `d113-check`: **masih 6 GAGAL, bukan dari D-120.** Butir itu mensyaratkan build acuan masih punya panah, padahal di `5724b39` lebarnya sudah 0. Semua kotak yang dibandingkan sama. Skripnya diubah: gambar di bawah 3D kini sengaja digeser, jadi yang diukur letak sebelum digeser. CTA gagal membuka pop-up 4 kali saat tiga cek berjalan bersamaan; sendirian lulus semua, dan 16 dari 16 percobaan terpisah di kedua build berhasil.
- Tanpa Lighthouse (D-055).

## Merekam ulang di Android
1. Isi baterai > 50%, mode hemat daya mati, tutup aplikasi lain, diamkan HP 5 menit.
2. Chrome biasa, tab baru, buka situs, tunggu 10 detik di Hero.
3. Rekam layar pada 60 fps, 1080p.
4. Gulir dari Hero ke footer dengan usapan biasa ± 40 detik, lalu sekali lagi dengan cepat.
5. Ulangi 3 kali, muat ulang halaman di antaranya.
6. Hitung fps per section seperti rekaman pertama. Di formula, nilai dari teks dan kartu yang bergerak, bukan dari videonya.
