# Brief 3D: D-023 revisi kemasan, D-024 gerak cairan

| | |
| --- | --- |
| Keputusan | **D-023**, **D-024** (`context/decisions.md` di main) |
| Model | Claude Opus 5.5, effort high. Alasan: shader, geometri, dan simulasi ringan di viewer yang sama. |
| Model revisi | Opus 5.5 dulu. PM boleh menaikkan ke Fable 5.2 jika review menemukan kekurangan yang memang butuh model itu. Pengguna, 2026-12-08: "jika ada yang belum sesuai dan ternyata tugasnya perlu model AI Fable, bisa kamu arahkan 3D designer-nya buat merevisinya menggunakan Fable. Kalau ternyata revisinya bisa diatasi dengan Opus malah bagus." |
| Commit dasar | `3d@02b0293` |
| Branch kerja | `3d` |

Kerjakan **D-023 dulu**, lapor `worker_done`, dan PM menerbitkannya. D-024 dikirim sebagai tugas lanjutan.

## D-023 Revisi kemasan

### 1. Gelembung tembus karton (bug)
Bukti: `/Users/zaimmaulana/Orca/projects/Luma/design/references/user/d023-gelembung-tembus-karton.png`. Saat produk di dalam karton, gelembung terlihat di muka luar panel. Dugaan PM dari kode: shader gelembung menarik kedalaman ke arah kamera (`bubblePull` 7,5 mm) agar lolos dari dinding kaca, dan jarak itu lebih besar dari sela produk ke panel (Cleanser 3,5 mm, Toner 2,1 mm). Pastikan sebabnya dulu.
- Gelembung hanya terlihat lewat kaca produknya, tidak pernah lewat karton, flap, atau benda lain di depannya. Perbaiki urutan atau kedalamannya, jangan sekadar menyembunyikan gelembung saat produk di dalam: produk setengah keluar juga harus benar.
- Periksa bagian lain yang memakai trik serupa (label `polygonOffset`, bayangan, cairan).
- Cek otomatis baru: untuk tiap produk, di dalam karton tertutup, render dengan dan tanpa produk dari banyak sudut dan jarak (termasuk zoom terdekat). Piksel karton harus identik. Untuk posisi setengah keluar, bandingkan bagian yang tertutup karton.

### 2. Ketajaman teks
Temuan PM: teks di produk dan di karton sama-sama tekstur gambar, bukan vektor, dan kerapatannya berbeda.

| | Karton | Label produk |
| --- | --- | --- |
| Cleanser | ± 13,6 px/mm | ± 25 px/mm |
| Moisturizer | ± 12 px/mm | ± 39 px/mm |

- Teks, logo, QR, dan barcode di **karton dan label produk** harus tetap bertepi tajam pada zoom terdekat di DPR 1 dan 2, tanpa tepi kabur atau bergerigi. Sumber wajib SVG outline asli: atlas karton V8 (`06-Materials-and-Textures/*/Exterior-Atlas.svg`, `Interior-Reverse-Atlas.svg`) dan Label V4 (`*-360-V4-Editable.svg`). Jangan mengetik ulang atau menggambar ulang.
- Cara bebas (geometri dari path SVG, MSDF, kurva di shader, atau campuran dengan tekstur untuk jarak jauh). Uji dua cara di Cleanser, pilih berdasarkan mutu dan FPS, lalu terapkan ke semua. Dari jauh tidak boleh berkedip atau lebih kasar dari sekarang.
- Posisi, ukuran, warna, dan lilitan label (D-014) tidak berubah. Ukur geseran terhadap SVG (≤ 0,1 mm) dan lebar transisi tepi dalam piksel layar pada zoom terdekat, sebelum → sesudah.

### 3. Emboss logogram dan wordmark
Pengguna menilai masih kurang terlihat. Target: di tampilan awal Carton dan Product + carton, orang awam langsung melihat wordmark "Luma" depan dan logogram atas sebagai bentuk timbul, tanpa harus memakai preset detail.
- Relief sungguhan (geometri atau displacement yang tervalidasi) dari mask V8 atau path SVG yang sama dengan teks, dengan tepi membulat, highlight tipis di sisi terang, dan bayangan mikro di sisi gelap. Peta emboss sekarang hanya ± 6,8 px/mm, jadi naikkan mutunya.
- Mulai dari 0,20 mm. Jika belum terbaca di tampilan awal, boleh dilebihkan secara visual sampai sekitar 0,4 mm; catat nilai akhirnya di Known differences sebagai penguatan untuk layar, bukan spesifikasi cetak.
- Tetap matte dan tetap warna tinta yang sama. Tanpa foil, kilap, bevel tajam, atau huruf yang tampak melayang. Hanya wordmark depan dan logogram atas.
- Preset Front wordmark dan Top logo memakai sudut yang menonjolkan relief. Bandingkan sebelum/sesudah dan dengan `11-Matte-Emboss-*` di handover.

### Batas dan cek D-023
Batas D-022 tetap: FPS ≥ 50, nol render saat diam, 0 error console di 1440/1280/390, GLB karton ≤ 2,5 MB, folder preview ≤ 20 MB, pemuatan malas, penetrasi 0, warna kertas dan tinta ΔE seperti D-022, QR ter-decode. Tampilan Product hanya boleh berubah di tepi cetakan label; buktikan dengan selisih piksel di luar label = 0. Build ulang file tunggal dan jalankan cek penuh.
Bukti di `reports/d023/`: sebelum/sesudah untuk tiap poin dan tiap produk pada ukuran layar asli, angka cek, README.

## D-024 Gerak cairan (tahap berikutnya)
Acuan: `/Users/zaimmaulana/Orca/projects/Luma/design/references/LUMA-3D-Liquid-Dynamics-Addendum-V1.pdf` (4 halaman, baca utuh).

- **Masukan gerak:** transform dunia produk yang sebenarnya (percepatan, putaran, kemiringan), gravitasi diubah ke koordinat lokal botol. Memutar kamera saja tidak boleh menggoyangkan cairan.
- **Kontrol baru:** sekarang menyeret di halaman hanya memutar kamera. Tambahkan cara menggerakkan produk: pilihan seret "Camera / Product" (default Camera) di Product dan di Product + carton saat produk di luar, plus slider Tilt dan Turn yang bisa dipakai lewat keyboard, dan Reset yang mengembalikan produk tegak. Interaksi yang ada tidak berubah. Di dalam atau di jalur keluar-masuk karton, produk tidak bisa dimiringkan.
- **Keluar-masuk karton** memicu respons saat naik, bergeser, berhenti, dan turun.
- **Karakter per varian:**

| Varian | Gerak |
| --- | --- |
| Cleanser | Gel kental: respons tertunda, perubahan kecil, redaman kuat, tanpa gelombang |
| Toner | Paling terlihat: permukaan miring lembut, gelombang kecil, reda alami |
| Serum | Lebih lambat dan terkendali, osilasi kecil, gelembung tidak bertambah |
| Moisturizer | Krim hampir diam; deformasi tipis hanya jika jar terbuka (Lid dimatikan) |

- Volume dan tinggi isi tetap, cairan tidak keluar dari rongga dalam (termasuk bahu dan leher), warna serta kebeningan kaca tidak diubah demi memperlihatkan efek.
- Pita gelembung, meniskus, dan garis isi ikut bergerak bersama permukaan. Perhatikan peta cahaya D-019 yang diukur dari foto master: garis cairan lama tidak boleh tertinggal sebagai bayangan diam.
- Langkah waktu stabil, masukan ekstrem dibatasi, slider yang digeser cepat atau dibalik tidak membuat loncatan. Simulasi dan render berhenti saat cairan tenang atau halaman tidak terlihat.
- Reduced motion dan perangkat lemah: permukaan statis. Saat diam dan tegak, tampilan harus sama piksel dengan hasil D-023.

**Cek dan bukti (`reports/d024/`):** ikuti tabel uji hal. 4 addendum. Ukur galat volume (≤ 2 %), cairan di luar rongga (0), waktu reda per varian, nol gerak saat hanya kamera berputar, FPS ≥ 50 di 1440 dan 390 dibanding sebelum, nol render setelah reda. Sertakan rekaman layar pendek per varian (diam vs bergerak) dan catatan implementasi serta fallback.

## Batasan git
Commit kecil `feat(3d): D-023 …` / `D-024 …` + `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Jangan commit folder acuan, `node_modules`, `.agents/`, `.codex/`. Jangan merge, push, deploy, atau publikasi. Jika ragu, tanya PM lewat `ask`.
