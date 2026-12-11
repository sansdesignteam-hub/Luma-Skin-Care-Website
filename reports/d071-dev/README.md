# Laporan D-071 / D-072 / D-073: About, One line formula, mode gelap hanya Hero, navbar fixed

Peran: Developer · Model: Claude Opus 5.5 · Branch: `dev-d071-about-formula` (dari `dev@bb19f07`) · Tanggal: 2026-12-11

## Ringkasan
About (ring berputar, judul tiga baris membelah, portal yang melebar jadi layar penuh) dan One line formula (video pinned, empat perhentian produk dengan panel formula) dibangun dalam satu panggung GSAP ScrollTrigger yang di-pin. Video formula dibuat dalam dua versi, `?video=scrub` (A) dan `?video=segment` (B). B direkomendasikan dan sudah menjadi default. Mode gelap kini hanya berlaku di Hero (D-072), dan navbar fixed di semua section dengan warna yang ditentukan dari kecerahan latar (D-073).

## Per poin
| Poin | Perubahan | File | Status |
| --- | --- | --- | --- |
| D-071 (1) About | Panggung pin + scrub. Ring 3 lingkar (r, ketebalan, jumlah tick dan opacity sama dengan Figma) berputar 0→72°. Judul "Four boxes. / Four steps. / One ritual." muncul lalu membelah ke posisi Figma. Portal `clip-path: circle()` R 246,5u, lalu melebar ke layar penuh. Di HP, judul membelah ke atas dan bawah. | `src/story/story.ts`, `src/markup/story.ts`, `src/styles/story.css`, `src/story/plan.ts` | selesai |
| D-071 (2) formula | 4 perhentian (Cleanser 6,9 dtk, Toner 14,2, Serum 21,7, Moisturizer 29,0; diukur dari frame diam di video sumber), tombol × di atas produk, garis dan panel (copy dari Figma), panel terbuka otomatis saat tiba, Esc/×/scroll menutup, fokus keyboard, bottom sheet di HP (geser ke bawah untuk menutup). Fallback gambar diam untuk reduced motion, Save-Data, `?video=still` dan video gagal. | `src/story/*.ts`, `public/video/formula/*`, `public/img/formula/*`, `scripts/prepare-formula.mjs` | selesai |
| D-071 placeholder | Placeholder 02–07 dihapus (jawaban PM). Human moment, Collection dan footer tetap ada. `id=about` dan `id=boxes`. CTA Hero `#cleanse/#prep/#treat/#moisturize` menuju perhentian yang sesuai. | `src/markup/page.ts`, `src/story/story.ts` | selesai |
| D-072 | Halaman kembali terang saat About menutup ≥ 50 % layar (ScrollTrigger `top 50%`), dan gelap lagi saat kembali ke Hero. Pilihan pengguna disimpan di memori. Sakelar mode memudar dan mengecil (opacity 0, scale .6, `visibility:hidden`, tidak bisa difokus). | `src/theme.ts`, `src/main.ts`, `src/styles/nav.css` | selesai |
| D-073 | `.nav` jadi `position: fixed`. Warna ditentukan oleh tabel `NAV_TONE` (lihat bagian D-073). Hasil ukur: gelap di semua zona. | `src/styles/nav.css`, `src/story/data.ts`, `src/main.ts` | selesai |

Intro, Hero, Hero 3D dan dock tidak berubah. Uji regresi `hero3d-check.mjs` lulus 65/65.

## Video A/B
Sumber: 34,4 dtk, 30 fps dengan frame ganda (konten asli 25 fps), jadi di-`decimate` ke 25 fps (860 frame). Isi video tidak diedit (tanpa grade, tanpa potong). Audio dibuang. Video sumber tidak di-commit.

Pengukuran di Chrome headless dengan jaringan di-throttle: desktop 20 Mbps/40 ms, HP 10 Mbps/60 ms. Scroll maju dan mundur melewati semua perhentian. "fps video" adalah frame video yang benar-benar tampil (`requestVideoFrameCallback`) selama video bergerak.

| | A scrub desktop | A scrub HP | **B segment desktop** | **B segment HP** |
| --- | --- | --- | --- | --- |
| Berkas | H.264 720p GOP 5, tanpa B-frame | H.264 540p GOP 5 | AV1 1080p crf48 (+ H.264 720p cadangan) | AV1 720p crf52 (+ H.264 540p cadangan) |
| Ukuran maju | **3,42 MB** (melewati 2,5 MB) | **2,17 MB** (melewati 1 MB) | 2,16 MB (H.264: 1,65 MB) | 0,90 MB (H.264: 0,91 MB) |
| Berkas terbalik (untuk mundur) | — | — | 2,13 MB (H.264: 1,69 MB) | 0,88 MB (H.264: 0,94 MB) |
| Siap dipakai | 2,6 dtk (harus diunduh utuh) | 2,0 dtk | 0,24 dtk (canplaythrough) | 0,23 dtk |
| Unduh penuh | 2,4 dtk | 1,9 dtk | 1,7 dtk (terbalik siap +0,18 dtk) | 1,45 dtk (+0,20 dtk) |
| Frame halaman > 25 ms | 0 % (median 16,7 ms, p95 16,7) | 0 % (p95 16,8) | 0 % (p95 16,8) | 0 % (p95 16,8) |
| fps video tampil | ~17 (250 seek) | ~17 (235 seek) | ~18 (3 seek) | ~19 (3 seek) |
| SSIM vs sumber (640×360) | 0,977 | 0,968 | 0,990 (H.264 0,980) | 0,985 |

Cara kerja:
- A mengunduh berkas utuh sebagai blob, lalu `currentTime` mengikuti scroll. Seek baru menunggu seek sebelumnya selesai, dan satu seek butuh 2–7 ms. Video mengikuti jari secara persis, termasuk berhenti di tengah perjalanan.
- B: scroll melewati batas zona memicu putar dari perhentian ke perhentian (1,6×). Untuk mundur dipakai berkas terbalik; kalau berkas itu belum siap, video langsung seek.

**Rekomendasi: B (segment).** Berkas maju masuk anggaran di desktop dan HP, mulai 10× lebih cepat dan tidak butuh ratusan seek. Gambarnya juga paling tajam. Kekurangannya: total transfer dua kali lipat jika pengunjung scroll mundur (berkas terbalik diunduh setelah berkas maju selesai), dan video tidak berhenti di tengah perjalanan bila pengguna berhenti scroll. A hanya bisa masuk anggaran dengan menurunkan kualitas (GOP pendek membuat berkas besar). Kedua versi dipilih lewat `?video=scrub` / `?video=segment`, defaultnya `segment`.

Strip frame: `strip-video-A-scrub.webp` (8 posisi scroll Cleanser→Toner) dan `strip-video-B-segment.webp` (8 frame berselang 0,6 dtk setelah satu scroll).

## D-073: cara menentukan warna navbar
1. Pita di bawah navbar (tinggi 0–90 px, lebar penuh) diambil dari frame video di setiap perhentian, perjalanan dan white-out akhir, lalu dihitung luminans relatifnya (WCAG).
2. Hasilnya: luminans 0,44–0,57 di sepanjang video dan 0,97 saat white-out. Teks putih hanya mencapai kontras 1,7–2,1:1 (gagal), sedangkan espresso `#3D272B` mencapai 6,5–13:1.
3. Dengan aturan "pilih yang terbaca", navbar tetap gelap di seluruh video, About (latar krem) dan white-out. Tidak perlu bayangan tambahan.
4. Mekanismenya tabel `NAV_TONE` di `src/story/data.ts` (waktu video → `dark`/`light`). `story.ts` memasang `data-tone` pada `.nav`, dan `.nav[data-tone=light]` mengubah `--ink` ke putih dengan transisi warna. Jika video diganti dengan yang lebih gelap, cukup isi tabelnya tanpa perlu mengubah kode.

Bukti: `navbar-d1440.webp` dan `navbar-p390.webp` (pita navbar di 4 keadaan About dan 6 keadaan formula: env, 4 produk, akhir). Hasil ini sudah dilaporkan ke PM (msg_f405a1a9e68a). Jika PM tetap ingin navbar putih di atas video, cukup isi `NAV_TONE`, tetapi bayangan lembut tidak akan cukup untuk kontras 4,5:1.

## Hasil cek
| Cek | Hasil | Target |
| --- | --- | --- |
| `npm run build` | lulus. JS 181,6 KB (69,9 KB gzip; dasar 45,1 KB, +24,8 KB terutama ScrollTrigger). CSS 8,7 KB gzip (dasar 7,5). | lulus |
| `scripts/d071-check.mjs` (fungsi + video) | 24/24, 0 error konsol | semua |
| `scripts/hero3d-check.mjs` (regresi Hero 3D) | 65/65, 0 error konsol | semua |
| Posisi judul About vs Figma (1440×778, 1440×900, 1280×800) | ≤ 1 px (tepi kanan kiri 233/295/286, tepi kiri kanan 1155/1158/1147, baris 212/314/417). Diameter portal 493 pada u = 1. | sama |
| Ukuran video | B: 2,16 MB desktop / 0,90 MB HP (masuk). A: 3,42 / 2,17 MB (melewati) | ≤ 2,5 / ≤ 1 MB |
| Lighthouse | tidak dijalankan (sesuai brief) | — |

Cek fungsi 24 butir: D-072 gelap/terang/sakelar hilang dan kembali; navbar fixed tanpa bergeser; panel otomatis, Esc, fokus keyboard ke judul panel, fokus kembali, ×, panel berikutnya otomatis, scroll menutup (1440 dan 390); hash `#prep` mendarat di Toner dengan panel terbuka; reduced motion dan video 404 jatuh ke gambar diam dengan panel tetap berfungsi (1440 dan 390). Rincian ada di `check.json`.

## Bukti
- `shots/`: 73 tangkapan. Mode segment di 5 viewport (1440×900, 1440×778, 1280×800, 390×844 dpr 2, 375×667), mode scrub di 1440 dan 390, untuk 10 keadaan (a1–a4 About, f0 env, f1–f4 produk, f5 akhir).
- `compare/`: Figma vs build (judul, split, env, 4 produk) dan strip HP 390/375.
- `strip-about-1440.webp`: About s 0→2,5 setiap 0,25.
- `strip-theme-btn-desktop.webp`, `strip-theme-btn-phone.webp`: sakelar mode memudar (frame tiap ±70 ms) saat About menutup Hero.
- `navbar-d1440.webp`, `navbar-p390.webp`: D-073.
- Skrip: `web/scripts/d071-check.mjs`, `d071-shots.mjs`, `d071-strips.mjs`, `d071-navstrip.mjs`, `prepare-formula.mjs` (butuh `npm run preview`).

## Belum terbukti
- Safari Mac dan iOS belum diuji (safaridriver tidak aktif di mesin ini). Yang perlu diuji di sana: pemutaran AV1 (iOS < 17 jatuh ke H.264), pemutaran berkas terbalik, `play()`/`pause()` untuk memancing unduhan di iOS, dan perilaku pin dengan address bar yang menyusut. Perlu diuji QA di perangkat nyata.
- HP nyata dan jaringan nyata belum diuji. Timing frame di Chrome headless tidak sepenuhnya mewakili decode hardware.
- 375×667: bottom sheet (maks. 58svh) memotong teks cara pakai dan tombol "Add to ritual" di bawah lipatan. Isi sheet bisa di-scroll, tetapi tombol tidak langsung terlihat. Perlu keputusan VD: sheet dibuat lebih ringkas di layar pendek, atau dibiarkan.
- Foto produk di panel berasal dari aset Figma yang hanya 104 px. Versi resolusi tinggi tidak tersedia, jadi bisa terlihat lunak di layar retina.

## Keputusan kecil yang diambil worker
- HP: judul membelah ke atas dan bawah portal (bukan kiri-kanan), karena Figma HP tidak punya frame split.
- HP: video 16:9 di-crop dan digeser (`fx` per produk) supaya produk berada di tengah. Saat sheet terbuka, video naik agar produk tidak tertutup.
- Skala panel diseragamkan ke Cleanser (×1,515; skala di Figma bervariasi 1,515–1,662) lalu diperkecil bila perlu agar muat di bawah navbar fixed.
- Setelah ditutup, tombol × berubah menjadi + untuk membuka lagi. Panel yang ditutup pengguna tidak terbuka otomatis lagi di perhentian yang sama.
- B diputar 1,6× dan memakai berkas terbalik untuk mundur. A memakai preload blob utuh.
- Tidak ada zoom tambahan di perhentian. Frame Figma adalah still yang di-zoom, sedangkan video sumber tidak diedit.
- Navbar tetap gelap di atas video berdasarkan aturan kontras (lihat D-073).
- Ring About memakai ukuran tick Figma. Celah sambungan dash ditutup dengan `stroke-dashoffset`.
- Reduced motion: pin tetap, tetapi semua gerak diganti pudar (tanpa geser, putar atau skala), dan video diganti gambar diam per perhentian.
- Durasi scroll: About 2,5 layar, tiap produk 1,3 layar perjalanan + 1,0 layar diam, total ±13 layar.
