# D-046 Developer: Intro dibangun ulang

Peran: Developer · Model: Claude Opus 5.5 · Branch: `dev-d045-intro-hero` · Tanggal: 2026-12-10
Brief: `briefs/BRIEF-dev-d046-intro-ulang.md`. Acuan: `design/references/user/intro-2026-12-10/` (01–05). Copy sudut: D-047 (pasangan 1). Wordmark: D-048. Tanpa tombol Skip: D-049. **Klip final: 3d@8f7e104** (`design/3d/intro/clips/`).

```sh
cd web && npm install && npm run build && npm run preview   # ?intro=1 paksa Intro, ?intro=0 lewati
```

## Ringkasan
Intro D-045 (video terbang ke navbar) diganti dengan alur pengguna: loading empat sudut di atas Espresso polos dengan logo kaca 3D, lalu logo keluar dan wordmark besar muncul, lalu garis tipis membelah layar dan dua belahan naik dengan kecepatan berbeda memperlihatkan Hero. Logo 3D sekarang memakai **tiga klip final dari 3d@8f7e104**: Masuk (1,5 dtk) → Putar (3,0 dtk, loop) → Keluar (0,8 dtk), 30 fps, versi 16:9 untuk layar lanskap dan 9:16 untuk layar potret. Gerak sementara (seluruh lapisan video yang digeser dengan transform) tidak dipakai lagi selama klip Keluar sudah siap. Hero tidak berubah dan tidak menunggu Intro; gambar Serum tetap elemen LCP di semua run, juga di Slow 4G.

**Durasi total Intro: 6,90–7,05 dtk sejak navigasi** (tanpa throttling, 5 viewport; satu run 1440×900 saat load average 34: 7,56 dtk). Slow 4G: 10,40 dtk (390×844 dan 375×667), 11,61 dtk (1440×900, kena maxLoad 6 dtk).

## Commit
| Commit | Isi |
| --- | --- |
| `e752e0b` | Intro D-046: markup empat sudut, dua belahan dengan wordmark, garis, logo; progres jujur; inert tanpa menghapus landmark main; angka persen lebar tetap (CLS 0); video D-045 dihapus dari `public/` |
| `d68f3ba` | Animasi masuk lewat CSS (tanpa menunggu JS), jalur klip diuji, pengurangan TBT, belahan membuka lebih kontras, skrip bukti |
| `167cdaa` | Klip Putar 3D pertama (3d@97b8be6); loop dipercepat 3× setelah 100 % |
| `deacf30` | LCP tetap gambar Serum dengan klip: tanpa poster, lapisan video naik setelah frame pertama tersaji |
| `f1b59f8` | Lapisan klip tetap di tengah setelah naik (GSAP `y: 0`) |
| `81ca1a2` | Tombol Skip keluar lewat sapuan `clip-path` (tombol kemudian dihapus di D-049) |
| `6e1e31e` | Laporan dengan klip Putar sementara; bukti mode still dipindah ke `still/` |
| `40dc4d7` | D-048: wordmark besar `clamp(180px, 20vw, 320px)`, potret `min(48vw, 280px)` |
| `fcea380` | D-049: tombol Skip intro dihapus; Esc tetap melewati; Intro tanpa elemen yang bisa difokus |
| **`f760af9`** | **Klip final Masuk, Putar, Keluar 16:9 dan 9:16 (3d@8f7e104) menggantikan gerak sementara**; skrip `intro-seams.mjs` |
| (commit laporan ini) | Bukti ulang dengan klip final |

## Klip final (`CLIPS` di `web/src/intro/media.ts`)
| Klip | 16:9 (1920×1080) AV1 / H.264 | 9:16 (1080×1920) AV1 / H.264 | Durasi |
| --- | --- | --- | --- |
| Masuk `enter-*` | 545 / 449 KB | 196 / 152 KB | 1,5 dtk (45 frame) |
| Putar `loop-*` | 760 / 734 KB | 514 / 472 KB | 3,0 dtk (90 frame), loop |
| Keluar `exit-*` | 134 / 263 KB | 87 / 224 KB | 0,8 dtk (24 frame) |
| Total unduhan Intro | **1.439 KB** AV1 / 1.446 KB H.264 | **797 KB** AV1 / 848 KB H.264 | |

- Dua belas berkas di `web/public/video/` diambil dari 3d@8f7e104 (`git show 8f7e104:<path> | git lfs smudge`); sha256 tiap berkas sama dengan oid LFS di commit itu. Poster tidak dipakai (lihat LCP).
- **Orientasi** dipilih sekali di skrip sebaris (`matchMedia('(orientation: portrait)')`), 9:16 untuk potret.
- **Urutan unduh**: Masuk dulu (autoplay), lalu Putar, lalu Keluar; berkas berikutnya baru diminta setelah `canplaythrough` (cadangan 2,5 dtk setelah `canplay`, atau saat error), supaya klip Masuk tidak berebut jalur.
- **Masuk → Putar**: saat Masuk `ended`, Putar (sudah dijeda di frame 0 di belakang, `.next`) ditampilkan setelah frame pertamanya tersaji (`requestVideoFrameCallback`). Pose sambungan = pose depan, 12°/dtk di kedua sisi.
- **Putar → Keluar**: setelah 100 % dan tahan 0,2 dtk, `playbackRate` Putar = 3 (`loopRush`; 12 → 36°/dtk). Klip Keluar dijeda di frame 0 di belakang. Saat Putar melingkar kembali ke frame 0 (pose depan), Keluar dimainkan dan ditukar dalam frame yang sama. Paling lama menunggu 1 dtk (3 dtk ÷ 3).
- **Cadangan**: bila Keluar belum siap (`readyState < 3`) saat waktunya keluar (contoh: Slow 4G desktop kena maxLoad), lapisan video naik keluar dengan transform sambil Putar berputar 3×, seperti gerak sementara lama. Klip berikutnya yang tidak punya frame dalam 1,8 dtk, klip pertama yang tidak mulai dalam 1,6 dtk, macet 1,2 dtk, atau gagal → Intro dilewati, Hero tampil.
- **Mudah ditukar** (klip Masuk dan Putar 9:16 mungkin dirender ulang untuk banding): salin berkas baru dengan `npm run assets` (bawaan: `<worktree 3d>/design/3d/intro/clips/`, nama berkas sama), lalu bila ukurannya berubah perbarui angka KB di `clip('enter-mobile', 1.5, kbAv1, kbH264)` (dipakai untuk bobot progres). Tidak ada kode lain yang perlu diubah selama durasi dan pose sambungan tetap.

## Cek wajib
| Cek | Hasil | Target |
| --- | --- | --- |
| `npm run build` | Lulus (tsc + vite). Console bersih di 5 viewport dan semua kasus tanpa pemblokiran | lulus |
| JS awal | 37,6 KB gzip (`index-*.js`, GSAP ± 28 KB) | ≤ 200 KB |
| Sambungan antarfile (`cek-sambungan.txt`) | **10/10 run lulus** (5 viewport × 2): 0 frame kosong, tidak pernah lebih dari satu video `.on`, console bersih. Masuk:44 → Putar:1, Putar:85–89 → Keluar:0. Screencast CDP ±250 ms di sekitar tiap sambungan: 36–39 frame per run, logo terlihat di semuanya | tanpa kedip / frame kosong |
| `playbackRate` 3 | Diset 3 di semua run; terukur dari `mediaTime` Putar antara tanda `rush` dan `clipExit`: 2,96–3,19. Rush → Keluar 679–927 ms | 3 |
| Lighthouse, Intro aktif, mobile | Perf 100 (100/100/100) · A11y 100 · BP 100 · LCP 1,43 s · **TBT 0 ms (45/0/0)** · CLS 0 | Perf ≥ 90 |
| Lighthouse, Intro aktif, desktop | Perf 100 (100/100/100) · A11y 100 · BP 100 · LCP 0,36 s · TBT 0 ms (4/0/0) · CLS 0 | Perf ≥ 90 |
| Lighthouse, Intro dilewati, mobile | Perf 100 (100/100/100) · A11y 100 · BP 100 · LCP 1,37 s · TBT 0 ms (0/0/0) · CLS 0 | Perf ≥ 90 |
| Lighthouse, Intro dilewati, desktop | Perf 100 (100/100/100) · A11y 100 · BP 100 · LCP 0,35 s · TBT 0 ms (0/0/0) · CLS 0 | Perf ≥ 90 |
| Elemen LCP | `<img>` Serum Hero (`serum-443.avif` / `serum-739.avif`) di semua 12 run Lighthouse, semua kasus, semua viewport, dan ketiga run Slow 4G | gambar Serum |
| Keyboard (`cek-keyboard.txt`) | 19/19 lulus: Intro tanpa elemen yang bisa difokus, Esc melewati, Tab berikutnya ke logo navbar | lulus |
| Kasus Intro (`cek-kasus-intro.txt`) | 10/10 lulus (lihat bawah) | lulus |
| Urutan frame | `frames/` (5 viewport × 12 tahap, termasuk `1e-putar-cepat`), `lembar-<viewport>.png`, `banding-acuan.png` | ada |

Lighthouse: `web/scripts/lighthouse-d046.sh` (Lighthouse 13.8, median 3 run, `vite preview`, throttling simulasi). Ringkasan di `lighthouse/ringkasan.txt`, JSON per run di `lighthouse/raw/`. A11y dan BP 100 di **semua 12 run**. Run Intro aktif berjalan saat mesin tenang (load ± 2, render 3D selesai). Saat konfigurasi terakhir (Intro dilewati) Blender kembali berjalan (± 565 % CPU, load 10–13); hasilnya tetap 100.

Kasus: Intro aktif 1440 dan 390, kunjungan pertama tanpa parameter → Intro tampil dan selesai, ketiga klip diunduh; kunjungan ulang (cookie), reduced motion, `?intro=0` → Intro tidak tampil, tidak ada unduhan Intro; aset logo gagal dan semua `.mp4` gagal → Intro dilewati ± 0,01 dtk setelah JS; bundel JS gagal → pengaman 12 dtk melepas Intro; AV1 diblokir → H.264, alur lengkap. Error console hanya `net::ERR_FAILED` dari permintaan yang sengaja diblokir.

## Sambungan pose: 9:16 vs 16:9
Laporan 3D menyebut selisih piksel sambungan 9:16 lebih besar daripada 16:9. Diperiksa langsung di berkas AV1 (ffmpeg, rata-rata selisih absolut per piksel di kotak logo, skala 0–255):

| Sambungan | 16:9 | 9:16 | Gerak normal antarframe di sekitarnya |
| --- | --- | --- | --- |
| Masuk[44] → Putar[0] | 0,59 | **1,06** | 16:9 0,93–1,13 · 9:16 0,94–1,03 |
| Putar[89] → Putar[0] (loop) | 1,20 | 1,35 | ± 1,0–1,4 |
| Putar[0] → Keluar[0] | 1,37 | 1,65 | Keluar sendiri 2,6 per frame |

Benar, sambungan 9:16 lebih besar (1,06 vs 0,59), tetapi besarnya sama dengan satu langkah frame biasa di klip itu sendiri, jadi terbaca sebagai gerak, bukan lompatan. Di browser, Masuk:44 langsung disusul Putar:1 (frame 0 Putar adalah pose yang sama dengan frame terakhir Masuk), dan screencast tidak menunjukkan frame tanpa logo. Dengan klip ini tidak ada yang perlu diubah di kode; bila 3D merender ulang 9:16, cek yang sama bisa diulang dengan `intro-seams.mjs`.

## Alur dan durasi
Durasi diukur dari tanda waktu `intro.ts` (`window.__intro`), tanpa screenshot, Chrome headless, build final. Rincian: `durasi.txt`, `durasi.json`, `durasi-slow4g.json`.

| Tahap | Isi | Tanpa throttling (5 viewport) | Slow 4G 390×844 / 375×667 | Slow 4G 1440×900 |
| --- | --- | --- | --- | --- |
| 0. Sebelum JS | Latar Espresso, sudut masuk lewat CSS; skrip sebaris memutar klip Masuk | JS mulai 0,08–0,34 s | JS mulai 1,93–1,94 s | 1,95 s |
| 1. Loading | Masuk 1,5 dtk lalu Putar berulang; persentase 0 → 100 % | 1,97–2,21 s sejak JS | 3,55–3,56 s | maxLoad 6,00 s (aset belum selesai) |
| 2. Setelah 100 % | Tahan 0,2 s; Putar 3× sampai pose depan, klip Keluar 0,8 dtk; wordmark naik masuk lalu diam | 2,31–2,48 s | 2,65–2,68 s | 1,56 s (cadangan transform) |
| 3a. Garis | Garis tipis tergambar dari atas | 0,55 s | 0,55 s | 0,55 s |
| 3b. Membuka | Belahan kanan naik pelan, kiri menyusul cepat dan menyalip; Hero masuk | 1,51–1,62 s | 1,50–1,51 s | 1,56 s |
| **Total** | | **6,90–7,05 s sejak navigasi** (1440×900 di bawah load 34: 7,56 s) | **10,40–10,41 s**; LCP Serum 2,00–2,02 s | **11,61 s**; LCP Serum 1,96 s |

**Slow 4G desktop**: klip 16:9 AV1 berjumlah 1,44 MB (Masuk 545 KB dan Putar 760 KB lebih besar daripada versi H.264-nya), jadi pada 1,6 Mbps progres belum 100 % saat maxLoad 6 dtk. Intro tetap berlanjut dengan angka apa adanya, dan karena Keluar belum siap dipakai cadangan transform (tanpa itu Putar dipercepat 2,4 dtk menunggu Keluar, total 14 dtk). Bila 3D bisa mengecilkan AV1 16:9, Slow 4G desktop akan memakai klip Keluar juga.

**Persentase jujur.** Angka tampil = min(muat sebenarnya, kurva waktu). Muat sebenarnya = bobot berkas (KB) yang selesai: font, gambar Serum Hero (decode), cahaya Hero, dan ketiga klip (selesai saat `canplaythrough`). Kurva waktu: `power1.inOut` sepanjang minLoad 2,2 dtk dari awal navigasi, paling sedikit 1,2 dtk setelah JS. maxLoad 6 dtk. Semua angka di `TIMING` (`web/src/intro/media.ts`).

## LCP dengan klip Masuk penuh layar
Klip Masuk memenuhi layar sejak frame pertama, jadi berisiko menjadi elemen LCP. Yang dilakukan: tanpa poster, dan lapisan video `.intro-logo` menunggu di `translateY(100%)` (di luar layar) sampai frame pertama klip pertama tersaji (`requestVideoFrameCallback` → `requestAnimationFrame` → `.lift`; cadangan `playing` + 100 ms). Chrome mencatat entri LCP video pada paint pertama itu, saat luas terlihatnya 0, sehingga entri berikutnya yang lebih besar adalah gambar Serum. Penempatan ini tidak terlihat karena frame 0 klip Masuk polos #3D272B, sama dengan latar. Hasil: LCP = Serum di ketiga run Slow 4G, semua kasus, dan semua run Lighthouse.

## Keputusan kecil yang diambil Developer
PM yang memutuskan diterima atau tidak. Butir yang tidak berlaku lagi dicoret di sini, bukan dihapus.
1. **Wordmark** di kiri atas dan di tengah: hanya "Luma BEAUTÉ" (tanpa logomark daun), karena logomark sudah diwakili logo 3D. Ukuran tengah sesuai D-048.
2. **Persentase**: Instrument Serif italic `clamp(60px, 7,4vw, 112px)`, kotak lebar tetap 2,3 em rata kanan (tanpa ini CLS 0,003–0,005). Font di-`preload` hanya bila Intro tampil.
3. **Teks sudut bawah**: Inter 500 kapital, `clamp(12px, 1,15vw, 17px)`, 11 px di HP; teks di `web/src/intro/copy.ts`.
4. ~~Tombol Skip intro~~ dihapus (D-049).
5. **Belahan membuka**: kanan mulai lebih dulu dan pelan, kiri menyusul cepat dan menyalip (acuan 04 dan 05).
6. **Lapisan**: selama loading latar Espresso ada di lapisan Intro dan belahan transparan; tepat sebelum garis, latar pindah ke belahan dan lapisan video disembunyikan.
7. **Animasi masuk lewat CSS**: sudut bergerak sejak paint pertama, tidak menunggu bundel JS.
8. **Inert**: anak `#app` dan anak `<main>` yang dibuat inert, bukan `#app` (menjaga landmark main untuk A11y).
9. **TBT**: cache transform GSAP dihangatkan saat idle, tinggi logo dibaca sekali, `finish()` dipecah.
10. **`theme-color`** Espresso selama Intro, kembali Warm Ivory saat membuka.
11. **Video D-045 dihapus** dari `web/public/video/` (tetap di riwayat git).
12. **Pengaman tanpa JS**: bila bundel JS tidak berjalan dalam 12 dtk, skrip sebaris melepas Intro dan inert.
13. **Klip tanpa poster**, lapisan naik dari luar layar setelah frame pertama (lihat LCP).
14. ~~Gerak sementara tanpa klip Masuk/Keluar~~ diganti klip asli; tetap ada hanya sebagai cadangan bila klip Keluar belum siap.
15. **Unduhan berurutan** Masuk → Putar → Keluar (baru di klip final), supaya klip yang tampil pertama mendapat jalur penuh.
16. **Keluar dipicu saat Putar melingkar**, bukan diprediksi satu frame lebih awal: keduanya diuji dan hasilnya sama (Putar 85–89 → Keluar 0), jadi dipilih yang lebih sederhana.
17. **Still D-041** tetap ada sebagai cadangan bila `CLIPS = null`; buktinya di `still/`.

## Belum terbukti
- **Safari dan iOS.** Safari belum diuji: WebDriver Safari menolak sesi ("Allow remote automation" di Safari › Settings › Developer belum aktif, pengaturan pengguna). Belum terbukti: pemilihan H.264 di Safari tanpa AV1 hardware, sambungan antarfile dengan H.264 (H.264 bisa meleset satu tingkat warna, kata 3D), warna tepi H.264, `requestVideoFrameCallback` (Safari 15.4+), pancingan unduh di iOS (play lalu jeda di frame 0), autoplay di mode hemat daya iOS (bila `play()` ditolak, Intro dilewati).
- **Perangkat nyata.** Sambungan diuji di Chrome headless (log per frame dan screencast CDP), bukan pada 60/120 Hz di layar nyata. iPhone dan Android diuji pengguna di production (D-009).
- **Jaringan lambat nyata.** Slow 4G diemulasi lewat CDP (1,6 Mbps, RTT 562 ms); Lighthouse memakai throttling simulasi. Slow 4G desktop memakai cadangan transform, bukan klip Keluar (lihat atas).
- **Klip 9:16 Masuk dan Putar** mungkin diganti lagi untuk banding; sambungan dan LCP perlu dicek ulang dengan `intro-seams.mjs` dan `intro-frames.mjs` saat itu.
- **Durasi total ± 7 dtk** belum dinilai pengguna atau Visual; naik ± 0,8 dtk dari versi gerak sementara karena klip Keluar dan putaran cepat menunggu pose depan.
- **Mesin sibuk**: sebagian bukti frame diambil saat Blender berjalan; frame dengan screenshot bisa tertangkap sedikit terlambat.

## Berkas
| Path | Isi |
| --- | --- |
| `frames/`, `lembar-<viewport>.png` | 12 tahap × 5 viewport, build klip final |
| `banding-acuan.png` | Acuan 01–05 berdampingan dengan frame 1440×900 dan 390×844 |
| `cek-sambungan.txt` | Sambungan antarfile, frame kosong, `playbackRate`, screencast (`web/scripts/intro-seams.mjs`) |
| `durasi.txt`, `durasi.json`, `durasi-slow4g.json` | Durasi per tahap tanpa screenshot; Slow 4G |
| `durasi-dengan-screenshot.*` | Durasi saat frame diambil (screenshot memperlambat) |
| `lighthouse/` | Ringkasan dan JSON per run |
| `cek-kasus-intro.txt`, `cek-keyboard.txt`, `shots/` | Kasus Intro, keyboard, screenshot fokus |
| `d049/` | Bukti D-049 (sebelum klip final) |
| `still/`, `lighthouse-beban-tinggi/`, `klip-uji/` | Riwayat: mode still, run saat beban tinggi, uji jalur tiga klip dengan klip sintetis |
