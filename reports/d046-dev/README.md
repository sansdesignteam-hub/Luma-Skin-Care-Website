# D-046 Developer: Intro dibangun ulang

Peran: Developer · Model: Claude Opus 5.5 · Branch: `dev-d045-intro-hero` · Tanggal: 2026-12-10
Brief: `briefs/BRIEF-dev-d046-intro-ulang.md`. Acuan: `design/references/user/intro-2026-12-10/` (01–05). Copy sudut: D-047 (pasangan 1). Klip: 3d@97b8be6.

```sh
cd web && npm install && npm run build && npm run preview   # ?intro=1 paksa Intro, ?intro=0 lewati
```

## Ringkasan
Intro D-045 (video terbang ke navbar) diganti dengan alur pengguna: loading empat sudut di atas Espresso polos dengan logo kaca yang naik sambil berputar, lalu logo keluar ke atas dan wordmark besar muncul, lalu garis tipis membelah layar dan dua belahan naik dengan kecepatan berbeda memperlihatkan Hero. Logo 3D memakai **klip Putar (loop) 16:9 asli dari 3d@97b8be6**. Klip Masuk, Keluar, dan Putar 9:16 belum ada; sampai saat itu gerak naik masuk dan naik keluar dibuat dengan transform pada seluruh lapisan video, dan layar potret memakai klip 16:9. Hero tidak berubah dan tetap tidak menunggu Intro; gambar Serum tetap elemen LCP, juga di Slow 4G.

## Commit
| Commit | Isi |
| --- | --- |
| `e752e0b` | Intro D-046: markup empat sudut, dua belahan dengan wordmark, garis, logo; progres jujur; titik pemasangan klip; inert tanpa menghapus landmark main; angka persen lebar tetap (CLS 0); video D-045 dihapus dari `public/` |
| `d68f3ba` | Animasi masuk lewat CSS (tanpa menunggu JS), jalur klip diperbaiki dan diuji, pengurangan TBT, belahan membuka lebih kontras, skrip bukti, README web |
| `167cdaa` | Klip Putar 3D terpasang (`CLIPS`); Masuk dan Keluar opsional; setelah 100 % loop dipercepat 3× sampai pose depan lalu sambung ke Keluar; potret memakai klip 16:9 sementara |
| `deacf30` | LCP tetap gambar Serum dengan klip: tanpa poster, lapisan video baru naik setelah frame pertama tersaji |
| `f1b59f8` | Perbaikan: lapisan klip tetap di tengah setelah naik (GSAP mengambil alih dengan `y: 0`) |
| `81ca1a2` | Tombol "Skip intro" keluar lewat sapuan `clip-path`, bukan fade (satu run Lighthouse desktop memberi A11y 91: color-contrast saat audit jatuh di tengah fade) |
| (commit laporan ini) | Bukti dengan klip Putar asli; bukti mode still dipindah ke `still/` |

## Alur dan durasi
Durasi diukur dari tanda waktu yang dicatat `intro.ts` (`window.__intro`), tanpa screenshot, Chrome headless, build dengan klip. Rincian: `durasi.txt`, `durasi.json`, `durasi-slow4g.json`. Satu run 390×844 tanpa throttling tersendat di mesin sibuk (keluar+wordmark 1,81 s, garis 0,31 s; total tetap 6,15 s) dan tidak dimasukkan ke rentang.

| Tahap | Isi | Minimum (tanpa throttling, 5 viewport) | Slow 4G (1440×900, 390×844, 375×667) |
| --- | --- | --- | --- |
| 0. Sebelum JS | Latar Espresso, sudut mulai masuk lewat animasi CSS; skrip sebaris memasang video loop | JS mulai 0,07–0,34 s | JS mulai 2,02–2,13 s |
| 1. Loading | Lapisan video naik dari bawah (1,4 s) setelah frame pertama loop tersaji, loop berputar; sudut naik dari masker; persentase 0 → 100 % | 1,98–2,22 s sejak JS | 1,76–2,26 s sejak JS |
| 2. Setelah 100 % | Tahan 0,2 s; loop dipercepat 3×, lapisan video naik keluar (0,75 s, power3.in); sudut naik keluar; wordmark naik masuk (0,8 s) lalu diam 0,3 s | 0,2 + 1,55–1,57 s | 0,2 + 1,55–1,57 s |
| 3a. Garis | Garis tipis tergambar dari atas (0,5 s) | 0,55 s | 0,55–0,56 s |
| 3b. Membuka | Belahan kanan naik lebih dulu dan pelan (1,4 s power2.inOut), belahan kiri menyusul cepat dan menyalip (0,9 s power3.inOut, +0,12 s); Hero masuk dari +0,25 s | 1,50–1,57 s | 1,50–1,57 s |
| Total | | 6,11–6,19 s sejak navigasi | 7,59–8,22 s sejak navigasi; LCP Serum 2,06–2,11 s |

**Persentase jujur (usulan angka).** Angka tampil = min(muat sebenarnya, kurva waktu). Muat sebenarnya = bobot berkas (KB) yang selesai: font Marcellus 14, Inter 24, Instrument Serif 12, gambar Serum Hero 60 (decode), cahaya Hero 12, dan klip yang ada (loop: 315 KB AV1 atau 734 KB H.264, selesai saat `canplaythrough`). Kurva waktu: `power1.inOut` sepanjang **minLoad 2,2 s dihitung dari awal navigasi**, paling sedikit 1,2 s setelah JS tiba, supaya tidak melompat ke 100 % saat semuanya sudah di cache dan tidak memanjang bila JS terlambat. 100 % juga menunggu logo selesai naik. **maxLoad 6 s**: bila aset belum selesai, Intro tetap berlanjut dengan angka apa adanya (tidak dipalsukan ke 100 %). Semua angka di `TIMING` (`web/src/intro/media.ts`).

## Cek wajib
| Cek | Hasil | Target |
| --- | --- | --- |
| `npm run build` | Lulus (tsc + vite). Console bersih di 5 viewport dan semua kasus tanpa pemblokiran | lulus |
| JS awal | 37,6 KB gzip (`index-*.js`, GSAP ± 28 KB); CSS 4,7 KB gzip; HTML 5,2 KB gzip | ≤ 200 KB |
| Unduhan Intro | Klip loop 315 KB (AV1) atau 734 KB (H.264), satu berkas; tidak diunduh pada kunjungan ulang, reduced motion, `?intro=0` | – |
| Lighthouse, Intro aktif, mobile | Perf 100 (run 99/100/100) · A11y 100 · BP 100 · LCP 1,48 s · TBT 0 ms (run 106/0/80) · CLS 0 | Perf ≥ 90 |
| Lighthouse, Intro aktif, desktop | Perf 100 (100/100/100) · A11y 100 · BP 100 · LCP 0,35 s · TBT 0 ms (0/0/0) · CLS 0 | Perf ≥ 90 |
| Lighthouse, Intro dilewati, mobile | Perf 100 (73/100/100) · A11y 100 · BP 100 · LCP 1,38 s · TBT 73 ms (1.647/73/0) · CLS 0 | Perf ≥ 90 |
| Lighthouse, Intro dilewati, desktop | Perf 100 (86/100/100) · A11y 100 · BP 100 · LCP 0,40 s · TBT 0 ms (338/0/43) · CLS 0 | Perf ≥ 90 |
| Elemen LCP | `<img>` Serum Hero (`serum-443.avif` / `serum-739.avif`, `fetchpriority=high`) di semua run Lighthouse, semua kasus, semua viewport, dan Slow 4G | gambar Serum |
| Keyboard | 17/17 lulus (`cek-keyboard.txt`): Tab pertama ke "Skip intro", Enter dan Esc melewati, fokus pindah ke `main`, fokus terlihat (`shots/`) | lulus |
| Kasus Intro | `cek-kasus-intro.txt` (lihat bawah) | lulus |
| Urutan frame | `frames/` (5 viewport × 11 tahap), `lembar-<viewport>.png`, `banding-acuan.png` (acuan 01–05 berdampingan dengan 1440×900 dan 390×844) | ada |
| Warna tepi video | Piksel tepi frame klip di Chrome (AV1): 61,39,43 = #3D272B, sama dengan latar CSS (rata-rata 9×9 piksel di 5 titik 1440×900 dan 2 titik 390×844) | #3D272B |

Kasus (`cek-kasus-intro.txt`): Intro aktif 1440 dan 390, kunjungan pertama tanpa parameter → Intro tampil dan selesai; kunjungan ulang (cookie), reduced motion, `?intro=0` → Intro tidak tampil, tidak ada unduhan Intro; AV1 diblokir → H.264 dipakai, alur lengkap; semua `.mp4` gagal → Intro dilewati dalam ± 0,02 s setelah JS, Hero tampil. Error console di dua kasus terakhir hanya `net::ERR_FAILED` dari permintaan yang sengaja diblokir.

Lighthouse: `web/scripts/lighthouse-d046.sh` (Lighthouse 13.8, median 3 run, `vite preview`). Ringkasan di `lighthouse/ringkasan.txt`, JSON per run di `lighthouse/raw/`. Median = run dengan Perf tengah. A11y dan BP 100 di **semua 12 run**. Run pertama yang rendah (73, 86, TBT 1.647 ms) terjadi saat load average 19–27; lihat catatan mesin sibuk.

**Mesin sibuk.** Selama semua pengukuran ini Blender (3D Designer) berjalan; load average 10–20 pada 8 inti. Durasi dan TBT bisa melonjak di satu run (contoh: satu run Slow 4G 390×844 dengan JS mulai 2,73 s dan LCP 2,76 s; tiga run ulangan berturut-turut: LCP 1,97 / 2,00 / 1,98 s). `lighthouse-beban-tinggi/` berisi run lama saat beban lebih tinggi dan perbandingan A/B dengan D-045.

## Klip 3D (`CLIPS` di `web/src/intro/media.ts`)
- **Terpasang**: `loop-desktop-av1.mp4` (315 KB) dan `loop-desktop-h264.mp4` (734 KB) dari 3d@97b8be6, sama persis per byte (sha256 = oid LFS di commit 3D). 3,0 s, 30 fps, pose depan di frame 0.
- **Satu tempat untuk mengganti**: `CLIPS` lewat `clip(nama, durasi, kbAv1, kbH264)`. `enter` dan `exit` opsional, `portrait` opsional. Salin berkas dengan `npm run assets` (bawaan: `<worktree 3d>/design/3d/intro/clips/`).
- **Sementara tanpa klip Masuk**: skrip sebaris langsung memutar loop; seluruh lapisan video (latarnya #3D272B, jadi tepinya tidak terlihat) naik dari bawah layar (`.rise`, 1,4 s).
- **Sementara tanpa klip Keluar**: setelah 100 % loop dipercepat (`loopRush` 3) dan lapisan video naik keluar layar (0,75 s).
- **Dengan klip Keluar (siap, belum teruji dengan klip asli)**: `exitFromFront: true` sudah diset. Setelah 100 % `playbackRate` loop = 3 (12 → 36°/s di pose depan, sama dengan awal klip Keluar menurut 3D), lalu saat loop melingkar ke frame 0 klip Keluar ditampilkan setelah frame pertamanya tersaji. Paling lama menunggu 1 s (3 s ÷ 3).
- **Potret**: klip 9:16 dihapus dari worktree 3D untuk dirender ulang, jadi `portrait` belum diisi; layar potret memakai klip 16:9 dengan `object-fit: cover` (logo di tengah, tampil lebih besar: ± 60 % lebar layar di 390×844).
- **LCP**: video yang menutup layar menjadi elemen LCP di Slow 4G (diukur: poster di 390×844, frame pertama loop di 375×667 dan 1440×900), padahal LCP harus Serum. Diperbaiki: tanpa poster, dan lapisan video menunggu di bawah layar sampai frame pertama loop tersaji (`requestVideoFrameCallback`, cadangan `playing` + 100 ms), baru naik (`.lift`). Chrome mencatat LCP video pada paint pertama itu, saat luas terlihatnya 0.
- Klip pertama tidak mulai dalam 1,6 s setelah JS, macet 1,2 s, atau gagal → Intro dilewati, Hero tampil.
- Uji jalur tiga klip (masuk → loop → keluar) dengan klip sintetis tetap ada di `klip-uji/` (dari sebelum klip asli datang).

## Keputusan kecil yang diambil Developer
PM yang memutuskan diterima atau tidak.
1. **Wordmark** di kiri atas dan di tengah: hanya "Luma BEAUTÉ" (`wordSvg`, tanpa logomark daun), karena logomark sudah diwakili logo 3D. Lebar wordmark tengah `clamp(240px, 34vw, 540px)`, potret `min(66vw, 440px)`.
2. **Persentase**: Instrument Serif italic `clamp(60px, 7,4vw, 112px)`, kotak lebar tetap 2,3 em rata kanan (tanpa ini angka yang melebar memberi CLS 0,003–0,005). Font ini dimuat dini lewat `preload` hanya bila Intro tampil.
3. **Teks sudut bawah**: Inter 500 huruf kapital, `clamp(12px, 1,15vw, 17px)`, 11 px di HP; teks di `web/src/intro/copy.ts` (satu tempat).
4. **Tombol "Skip intro"** di tengah bawah (keempat sudut sudah terisi), keluar 0,15 s sebelum garis karena tombol berada di garis tengah, disapu `clip-path` 0,2 s (bukan fade: teks setengah transparan gagal color-contrast bila audit jatuh di tengah fade).
5. **Belahan membuka**: kanan mulai lebih dulu dan pelan, kiri menyusul cepat dan menyalip (acuan 04: potongan kanan sedikit lebih tinggi di awal; acuan 05: kiri jauh di atas). Selisih terbesar ± 35 % tinggi layar.
6. **Lapisan**: selama loading latar Espresso ada di lapisan Intro dan belahan transparan (supaya video terlihat di bawah wordmark); tepat sebelum garis, latar pindah ke belahan dan lapisan video disembunyikan.
7. **Animasi masuk lewat CSS**: sudut mulai bergerak sejak paint pertama, tidak menunggu bundel JS (di Slow 4G JS baru jalan ± 2 s). GSAP mengambil alih setelahnya.
8. **Inert**: selama Intro yang dibuat inert adalah anak `#app` dan anak `<main>`, bukan `#app`; dengan `#app` inert, Lighthouse menandai "Document does not have a main landmark" (A11y 96).
9. **TBT**: cache transform GSAP dihangatkan saat idle selama loading, tinggi logo dibaca sekali di awal, dan `finish()` dipecah menjadi beberapa tugas.
10. **`theme-color`** diganti Espresso selama Intro dan kembali Warm Ivory saat membuka.
11. **Video D-045 dihapus** dari `web/public/video/` (tetap ada di riwayat git). Skrip `intro-video.mjs` diganti `intro-cases.mjs` dan `intro-frames.mjs`.
12. **Pengaman tanpa JS**: bila bundel JS tidak pernah berjalan dalam 12 s, skrip sebaris melepas Intro dan inert.
13. **Klip tanpa poster** dan **lapisan naik setelah frame pertama** (lihat LCP di atas). Akibatnya di jaringan lambat logo muncul sedikit lebih lambat (loading Slow 4G naik dari 1,39 s ke 1,55–2,26 s di empat run terakhir).
14. **Gerak sementara tanpa klip Masuk/Keluar**: seluruh lapisan video yang digeser, bukan logonya, karena video menutup layar (permintaan 3D: H.264 bisa meleset 1 tingkat). Saat keluar, loop tetap berputar 3× supaya logo tidak terlihat diam.
15. **Still D-041** tetap ada sebagai cadangan bila `CLIPS = null`; buktinya dipindah ke `still/`.

## Belum terbukti
- **Klip Masuk dan Keluar asli belum ada.** Sambungan Masuk → loop dan loop (3×) → Keluar hanya diuji dengan klip sintetis. Belum terbukti: tidak ada lompatan pose dan kecepatan di sambungan. **Risiko LCP**: klip Masuk akan terlihat penuh layar sejak frame pertamanya; trik `.lift` hanya berlaku untuk loop tanpa klip Masuk. Saat klip Masuk datang, LCP di Slow 4G perlu diukur ulang (bila frame pertamanya polos, ambang entropi rendah Chrome mungkin mengabaikannya).
- **Klip 9:16** belum ada; potret memakai 16:9 (logo lebih besar dari rencana 40 % lebar).
- **H.264 dan Safari.** Warna tepi hanya diukur untuk AV1 di Chrome. Safari desktop belum diuji: WebDriver Safari menolak sesi ("Allow remote automation" di Safari › Settings › Developer belum aktif, pengaturan pengguna). Belum terbukti di Safari: pemilihan sumber (Safari tanpa AV1 hardware memakai H.264), warna tepi H.264, `requestVideoFrameCallback` (Safari 15.4+), pancingan unduh video di iOS, autoplay di mode hemat daya iOS (bila `play()` ditolak, Intro langsung dilewati).
- **Perangkat nyata dan HP.** Gerak hanya dilihat lewat urutan frame headless, bukan pada 60 fps di layar nyata; iPhone dan Android diuji pengguna di production (D-009).
- **Jaringan lambat nyata.** Slow 4G diemulasi lewat CDP (1,6 Mbps, RTT 562 ms). Lighthouse memakai throttling simulasi.
- **Mesin sibuk** selama semua pengukuran (Blender). Frame dengan screenshot bisa tertangkap sedikit terlambat (mis. `390x844-3c-membuka` sudah memperlihatkan sebagian besar Hero).
- **Durasi total ± 6,1 s** (minimum) belum dinilai pengguna atau Visual; semua angka ada di `TIMING`.
- **Hero di bawah belahan** masuk dengan gerak D-045 (`hero.enter`); kecocokannya dengan kecepatan belahan belum dinilai Visual.

## Berkas
| Path | Isi |
| --- | --- |
| `frames/`, `lembar-<viewport>.png` | 11 tahap × 5 viewport, build dengan klip Putar |
| `banding-acuan.png` | Acuan 01–05 berdampingan dengan frame 1440×900 dan 390×844 |
| `durasi.txt`, `durasi.json`, `durasi-slow4g.json` | Durasi per tahap tanpa screenshot; Slow 4G |
| `durasi-dengan-screenshot.*` | Durasi saat frame diambil (screenshot memperlambat) |
| `lighthouse/` | Ringkasan dan JSON per run |
| `cek-kasus-intro.txt`, `cek-keyboard.txt`, `shots/` | Kasus Intro (termasuk kasus klip), keyboard, screenshot fokus |
| `still/` | Bukti mode still (sebelum klip): frame, lembar, banding, durasi, kasus, Lighthouse |
| `lighthouse-beban-tinggi/` | Run mode still saat beban mesin lebih tinggi, A/B dengan D-045 |
| `klip-uji/` | Uji jalur tiga klip dengan klip sintetis |

## Pembaruan sesudah D-046
- **D-048** (`40dc4d7`): wordmark besar di tengah dikecilkan atas permintaan pengguna: `clamp(180px, 20vw, 320px)`, potret `min(48vw, 280px)` (keputusan kecil 1 di atas memakai angka lama). Garis dan belahan tetap memotong tepat di tengah karena wordmark berpusat di 50 % dan belahan dipotong di 50 %.
- **D-049** (commit ini): tombol "Skip intro" dihapus beserta gaya dan logikanya (keputusan kecil 4 dan baris keyboard di tabel Cek wajib tidak berlaku lagi). Esc tetap melewati; reduced motion, kunjungan ulang, video gagal, dan pengaman JS 12 dtk tidak berubah. Selama Intro tidak ada elemen yang bisa difokus (halaman di bawah inert), jadi Tab tidak memfokus apa pun; setelah Esc atau setelah Intro selesai, Tab pertama ke logo navbar. Bukti di `d049/`: `cek-keyboard.txt` 19/19 lulus, `cek-kasus-intro.txt` 10 kasus lulus (ditambah kasus bundel JS gagal → pengaman 12 dtk melepas Intro; kolom "fokus di Intro" = 0), Lighthouse Intro aktif median 3 run: mobile Perf 98 · A11y 100 · BP 100 · LCP 1,38 s · TBT 170 ms (934/170/59, mesin sibuk) · CLS 0; desktop Perf 100 · A11y 100 · BP 100 · LCP 0,35 s · TBT 0 ms · CLS 0. A11y 100 di keenam run; elemen LCP tetap gambar Serum.
