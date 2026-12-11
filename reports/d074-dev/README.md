# Laporan D-074: transisi Hero → About satu gerak, ring Hero dipakai ulang

Peran: Developer · Model: Claude Opus 5.5 · Branch: `dev-d071-about-formula` (dari `origin/dev` 0187777) · Tanggal: 2026-12-11

## Ringkasan
Hero dan About kini satu gerak yang di-scrub di tempat. Hero lengket (sticky) di bawah panggung About. Produk 3D, dok, tombol "+", panel dan CTA turun keluar layar. Judul Hero lebur silang ke judul About. Ring Hero yang sama pindah dan mengecil menjadi ring About, dan cahaya Hero lebur ke Warm Ivory. Setelah itu urutan About D-071 (belah, portal, formula) berjalan tanpa perubahan. Ring About yang terpisah dihapus, jadi di setiap posisi yang diuji hanya ada satu ring yang terlihat.

## Per poin
| Poin | Penyebab / cara | Perubahan | File | Status |
| --- | --- | --- | --- | --- |
| 1. Produk 3D dan dok turun keluar | Variabel `--drop` di `.hero` (GSAP, ease power2.in, s 0 → 0,62) menggerakkan `.bottles` (kanvas 3D, gambar diam cadangan, kotak ukur), `.dock`, `.hot`, `.lead`, `.detail` dan `.cta-hp` lewat properti CSS `translate`. Jadi tidak berebut `transform`/`opacity` yang dipakai `hero.ts` saat berganti produk. "+", panel dan CTA ikut turun bersama produk. | `story.ts`, `hero.css` | selesai |
| 2. Teks lebur silang | Judul Hero memudar dan naik 28u (`filter: opacity` + `translate`, s 0,06 → 0,46). Judul About muncul dalam keadaan awal Figma 40007401:1502 (opacity 0 → 1, skala .96 → 1, s 0,40 → 0,86). Posisi judul About sama dengan D-071 (≤ 1 px dari Figma). | `story.ts`, `plan.ts` | selesai |
| 3. Ring Hero menjadi ring About | Satu elemen `.ring-move` berisi dua lapisan SVG: pola Hero dan pola About (jari-jari 396/346/302, tick 32/10/10, jumlah 144/180/204, Espresso 24/24/20 %, sama dengan ring About D-071). Pola About digambar dengan skala 580/396 sehingga jari-jarinya jatuh tepat di jari-jari pola Hero (580/396 ≈ 506/346 ≈ 442/302). `.ring-move` digeser ke pusat About dan diskalakan (desktop ×0,790, HP ×0,656), lalu pola Hero dilebur ke pola About (s 0,36 → 0,82). Ring terus berputar mengikuti scroll (0 → 72° sampai portal penuh), lalu membesar ×1,5 dan memudar bersama portal seperti D-071. `ring.ts` tetap memutar lapisan dalam saat produk berganti. | `markup/hero.ts`, `hero.css`, `story.ts`, `markup/story.ts` (ring About dihapus) | selesai |
| 4. Gradien Hero → Warm Ivory | Lapisan `.hero-fade` (#F8F1E7) di atas kanvas cahaya Hero dan di bawah ring, opacity 0 → 1 (s 0,10 → 0,60). Panggung About transparan, jadi tidak ada sambungan section. | `hero.css`, `markup/hero.ts`, `story.css` | selesai |
| 5. About lanjut tanpa perubahan | Semua fase About dan formula digeser +1 layar. Durasi dan gerak sama. | `plan.ts` | selesai |
| Mundur | Timeline yang sama di-scrub mundur. Hero kembali dengan produk, keadaan 3D, ring dan tema yang sama (lihat "kembali sama" di tabel). | — | selesai |
| Gelap (D-072) | Tema terang dipicu dari posisi transisi yang sama, s 0,58: Ivory hampir penuh dan isi Hero sudah pergi, jadi pergantian warna dan lukis ulang cahaya Hero tertutup Ivory. Navbar langsung gelap di atas Ivory. Kembali ke s < 0,58: tema pilihan pengguna dipulihkan. ScrollTrigger `top 50%` yang lama dihapus. | `story.ts`, `main.ts` | selesai |
| 3D tidak dilukis di luar Hero | Loop render 3D sudah berbasis permintaan dan berhenti saat kanvas tidak berpotongan layar (IntersectionObserver modul 3D). Kanvas hanya digeser (komposit), tidak dilukis ulang. Setelah portal menutup layar, `.hero.gone` = `visibility: hidden`. | `story.css`, `story.ts` | selesai |
| Keyboard dan fokus | Setelah s > 0,3 Hero `inert` dan panah kiri/kanan tidak lagi mengganti produk (`.hero.away`). Kembali ke Hero: dipulihkan. | `story.ts`, `hero.ts` | selesai |
| Reduced motion | Tanpa gerak. Isi Hero dan dok memudar, ring memudar di tempat Hero lalu muncul di tempat About, judul About memudar masuk, latar dilebur. Belah dan portal tetap fade seperti D-071. | `story.ts` | selesai |
| Klik Hero | Panggung About ada di atas Hero. `.story` dan wadah pin GSAP diberi `pointer-events: none` (panel dan tombol formula menyalakan pointer sendiri), jadi "+", dok, CTA dan drag kanvas tetap bisa dipakai. | `story.css` | selesai |

## Hasil cek
| Cek | Hasil | Target |
| --- | --- | --- |
| Build | lulus. JS 183,3 KB (70,4 KB gzip, +0,5 KB dari D-071), CSS 8,8 KB gzip | lulus |
| `scripts/d074-check.mjs` | 10 konfigurasi, 0 galat konsol (rincian di bawah dan `d074-check.json`) | semua |
| `scripts/d071-check.mjs` (posisi digeser +1) | 24/24, 0 galat konsol (`d071-check/`) | semua |
| `scripts/hero3d-check.mjs` | 65/65, 0 galat konsol (`hero3d-check/`) | semua |
| Lighthouse | tidak dijalankan (D-054/D-055) | — |

Satu run `hero3d-check` sebelumnya berhenti karena navigasi melewati batas waktu pada uji CPU 40× ketika mesin sedang sibuk menjalankan cek lain. Run ulang tanpa beban lain lulus 65/65.

### d074-check per konfigurasi
Ring About diukur dari `getScreenCTM` lingkar luar (tidak terpengaruh putaran) pada s = 1,0. Target D-071: pusat (W/2, oy + 380,5u), jari-jari 396u (desktop) atau 2·150u·396/493 (HP). Waktu frame diukur dari rAF selama scroll halus s 0 → 1,3 dalam 2,6 dtk. Shader dihitung lewat `compileShader`/`linkProgram`, dan render 3D lewat `drawElements`/`drawArrays`.

| Konfigurasi | Kembali sama | Pusat ring (px) | Jari-jari (target) | Tick | Ring terlihat (min–maks) | Frame median / p95 / > 25 ms | Shader baru | Draw 3D selama / di luar layar |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1440×900 Cleanser terang | ya | 720, 441 (441,5) | 396 (396) | 144/180/204 | 1–1 | 16,7 / 16,7 / 0 % | 0 | 0 / 0 |
| 1440×900 Serum terang | ya | 720, 441 | 396 | 144/180/204 | 1–1 | 16,7 / 16,8 / 0 % | 0 | 0 / 0 |
| 1440×900 Toner gelap | ya | 720, 441 | 396 | 144/180/204 | 1–1 | 16,7 / 16,8 / 0 % | 0 | 0 / 0 |
| 1440×900 Moisturizer terang | ya | 720, 441 | 396 | 144/180/204 | 1–1 | 16,7 / 16,7 / 0,6 % | 0 | 0 / 0 |
| 1440×778 Toner terang | ya | 720, 380 (380,5) | 396 (396) | 144/180/204 | 1–1 | 16,7 / 16,7 / 0 % | 0 | 0 / 0 |
| 390×844 Cleanser terang | ya | 195, 422,1 (422) | 241 (241) | 144/180/204 | 1–1 | 16,7 / 16,7 / 0 % | 0 | 0 / 0 |
| 390×844 Moisturizer terang | ya | 195, 422,1 | 241 | 144/180/204 | 1–1 | 16,7 / 16,7 / 0 % | 0 | 0 / 0 |
| 390×844 Serum gelap | ya | 195, 422,1 | 241 | 144/180/204 | 1–1 | 16,7 / 16,8 / 0 % | 0 | 0 / 0 |
| 375×667 Toner terang | ya | 187,5, 333,3 (333,5) | 190,3 (190,3) | 144/180/204 | 1–1 | 16,7 / 16,8 / 0 % | 0 | 0 / 0 |
| 1440×900 reduced motion | ya | 720, 441 | 396 | 144/180/204 | 1–1 | 16,7 / 16,7 / 0 % | 0 | 0 / 0 |

- Selisih ring dengan ring About D-071: ≤ 0,5 px (syarat ≤ 8 px).
- **Ring terlihat:** dihitung di 24 posisi per konfigurasi: 12 turun (s 0 → 1,3), 7 naik dan 5 di About (s 1,6–3,6). Yang dihitung adalah setiap akar pola tick yang punya ukuran di layar, tidak tersembunyi dan opacity efektifnya > 0,02. Hasilnya tepat 1 dari Hero sampai portal menutup layar, lalu 0.
- **"Kembali sama":** sebelum turun dan setelah naik kembali, nilai berikut identik: produk aktif, produk 3D, transform ring, opacity pola About, opacity Ivory, tema dan `inert`.
- **3D:** dalam keadaan live di semua konfigurasi, termasuk HP. Selama transisi tidak ada draw call, karena kanvas hanya digeser. Di luar layar juga tidak ada loop. Cek tambahan: `invalidate()` paksa saat kanvas di luar layar menggambar satu frame lalu berhenti (tidak ada loop terus-menerus).
- **Frame time:** satu run sebelumnya mencatat lonjakan (p95 133–350 ms, 15–19 % > 25 ms) pada Toner gelap dan Moisturizer. Penyebabnya: pengukuran dimulai saat 3D masih memuat produk lain di latar (preload) dan masuk (13 draw tercatat). Skrip kini menunggu 3D diam dan preload selesai. Hasil di tabel berasal dari run itu.

## Bukti
- `strip-<konfigurasi>-down.webp`: 12 frame turun, s 0; 0,1 … 1,0; 1,3. Tersedia untuk 1440 (Cleanser, Serum, Moisturizer terang; Toner gelap), 1440×778 (Toner), 390 (Cleanser, Moisturizer terang; Serum gelap), 375 (Toner) dan reduced motion.
- `strip-<konfigurasi>-up.webp`: strip scroll mundur, s 1,3 → 0, untuk semua konfigurasi di atas.
- `frames/<konfigurasi>-s0.5.webp` dan `-s1.0.webp`: frame penuh di tengah dan di akhir transisi.
- `d074-check.json`: semua angka, termasuk jumlah ring per posisi. Log ada di `d074-check.log`.
- `d071-check/`, `hero3d-check/`: hasil regresi (`check.json` dan log; tangkapan PNG hero3d-check, 77 MB, tidak disimpan).

## Belum terbukti
- Safari Mac dan iOS belum diuji. Ini mencakup `position: sticky` di bawah pin GSAP, `translate` + `filter: opacity` selama scroll, dan pergantian tema di tengah transisi. Perlu diuji QA di perangkat nyata.
- HP nyata dan scroll sentuhan dengan inersia belum diuji. Waktu frame di sini berasal dari Chrome headless di Mac dengan scroll terprogram.
- Lebur pola tick Hero → About terjadi pada jari-jari yang sama, jadi terlihat sebagai satu ring yang berubah pola. Selama ±0,4 layar, kedua pola memang terlihat samar bersamaan di elemen yang sama. Perlu dinilai VD apakah ini sudah "bukan dua ring".
- Sesudah tema kembali gelap saat menggulir naik, cahaya Hero dilukis ulang di worker (±0,5–0,8 dtk). Bila pengguna menggulir naik sangat cepat, pergantian cahaya ini bisa terlihat sesaat sebelum Ivory hilang.
- Viewport di bawah 560 px tinggi (min-height Hero) tidak diuji.

## Keputusan kecil yang diambil worker
- **Struktur:** Hero lengket di dalam `.hs` bersama `.story` (margin-top −1 layar), dan pin About dimulai di puncak halaman. Ini satu-satunya cara agar Hero berubah di tempat tanpa Hero menggulir keluar terlebih dulu. Sesudah pin selesai, Hero ikut menggulir keluar bersama panggung.
- **Panjang scroll:** transisi Hero → About = 1 layar, ditambahkan di depan timeline. Halaman menjadi 1 layar lebih panjang. Fase muncul About yang lama (0,45 layar) digantikan oleh lebur silang ini.
- **Ring:** pola About dimasukkan ke elemen ring Hero (dua lapisan SVG di satu `.ring-move`). Pola Hero tidak dimorf secara geometris, karena jumlah tick-nya berbeda (180/144/108 vs 144/180/204).
- **Tombol:** "+", panel terbuka dan CTA ikut turun bersama produk (tidak dipudarkan lebih dulu). Panel yang terbuka tetap terbuka saat kembali ke Hero.
- **Tema:** tema terang dipicu di s 0,58 (bukan "About ≥ 50 %" seperti D-072). Pada titik itu Ivory sudah 98 % dan isi Hero sudah pergi.
- **Interaksi:** Hero `inert` setelah s 0,3, supaya Tab dan panah tidak menyentuh Hero yang tidak terlihat.
- **Skrip lama:** `d071-check.mjs` dan `d071-shots.mjs` disesuaikan ke posisi baru (+1).
