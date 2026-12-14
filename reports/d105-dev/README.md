# Laporan D-105: Ritual Studio sebagai layar penuh di `/studio`

Peran: Developer · Model: Claude Opus 5.5 · Branch: `MZaimM/dev-d105-ritual-studio` @ `074eee8` (sudah memuat `dev@6b7234c`) · Tanggal: 2026-12-14

## Ringkasan
Ritual Studio jadi dan tersambung. Tombol "Open the studio" di potret Human moment membelah potret seperti tirai, dan Studio terbuka di `/studio`. Menutupnya lewat Close, Esc, atau Back mengembalikan pengguna ke titik scroll yang sama persis. Semua cek lulus di Chrome, dan alur utamanya juga jalan di mesin WebKit; HP sungguhan dan rewrite di Vercel belum diuji.

## Per poin
| Poin brief | Perubahan | File (`web/`) | Status |
| --- | --- | --- | --- |
| 1 Isi layar | Pilihan waktu dan jenis kulit, empat langkah, potret lengkung dengan garis geser, ringkasan, Play, dan Add. Pagi tiga langkah, malam empat. Langit, matahari, bulan, dan cahaya potret berganti halus. | `src/studio/{data,sky,studio}.ts`, `src/markup/studio.ts`, `src/styles/studio.css` | selesai |
| 2 Buka, tutup, URL | Tirai 1,15 dtk saat membuka dan 1,0 dtk saat menutup. Teks ajakan memudar sebelum potret terbelah. Satu entri riwayat, dilepas lagi saat ditutup. Dibuka langsung: tanpa Intro, 3D, atau video. | `src/studio/{gate,curtain}.ts`, `src/main.ts`, `index.html`, `vercel.json`, `src/story/human-data.ts` (`STUDIO_HREF`), `src/story/story.ts` | selesai |
| 3 Teks tanpa klaim | Petunjuk langkah diambil dari `how` di `story/data.ts`. Label "Bare skin" dan nama langkah. Catatan AI selalu terlihat. | `src/studio/data.ts` | selesai |
| 4 Interaksi, aksesibilitas | Slider dengan panah, Home, dan End; radio sungguhan; fokus terkurung; Play bisa dihentikan; versi reduced motion. | `src/studio/studio.ts` | selesai |
| 5 Pemuatan | Studio dimuat terpisah dan dipanaskan saat potret mendekat. Potret AVIF dengan cadangan WebP. | `src/studio/gate.ts`, `public/img/studio/` | selesai |

## Hasil cek
| Cek | Hasil | Target |
| --- | --- | --- |
| Build | lulus | lulus |
| Lighthouse | tidak dijalankan (D-055) | tidak diminta |
| `d105-check` (buka, riwayat, langsung, cepat, putar layar, keyboard, reduced motion, berat) | 50 / 50 ¹, lalu 33 / 33 untuk bagian yang diulang | semua |
| `d074-check` | 0 galat ¹ | lulus |
| `d092-check` | 72 / 72 | lulus |
| `d098-check` | 68 / 68 ¹ | lulus |
| `d099-check` | 55 / 55 ¹ | lulus |
| `d103-check` (tambahan) | 53 / 53 ² | semua |
| Console Chrome | 0 galat | 0 |
| WebKit (WKWebView macOS, 1440×900 dan 390×844) | buka, malam, Back, Forward, Close, buka langsung, tutup: benar, 0 galat | bila bisa |
| JS awal (gzip) | 77,32 → 78,49 KB (**+1,17 KB**); CSS awal +0,08 KB; HTML +0,15 KB | ≤ +2 KB |
| Berkas Studio, dimuat saat dibutuhkan (gzip) | JS 9,0 KB, CSS 4,4 KB | – |
| Gambar Studio di tampilan pertama, HP | **26,2 KB** (potret 13,6, tekstur 12,6); semua potret sesudahnya 100,1 KB | ≤ 350 KB |
| Waktu frame, CPU 4× lebih lambat, enam viewport | median 16,7 ms, p95 16,8 ms, terlama 33,4 ms (satu frame saat membuka, di 1440×900 dan 390×844); tidak ada frame > 50 ms | halus |

¹ **Tidak diulang sesudah perubahan terakhir** (D-106). Perubahan itu satu baris di `story.ts`: video formula berhenti selagi Studio terbuka. Yang diulang sesudahnya: build, `d105-check` bagian buka, riwayat, dan langsung, `d092-check`, serta `d103-check`. Kontras, waktu frame, strip, screenshot, dan WebKit juga berasal dari sebelum perubahan itu.

² Pertama kali 47 / 53. Enam kegagalannya karena skrip masih mengharapkan tujuan tombol lama (`#collection`); skripnya disesuaikan ke `/studio`.

### Skenario
- **Letak scroll:** selisih 0 px sesudah ditutup lewat Close, Esc, dan Back, di desktop dan HP.
- **Riwayat:** 4× buka-tutup menambah satu entri, bukan empat. Forward membuka lagi.
- **Buka langsung:** Studio tampil 87–88 ms sesudah alamat dibuka di server lokal. Menutupnya mendarat di potret Human moment dengan fokus di tombol "Open the studio".
- **Rewrite:** `scripts/d105-serve.mjs` membaca `vercel.json`. `/studio` dan `/studio/` menjawab 200; alamat lain yang tidak ada tetap 404.
- **Tirai menimpa potret:** gambarnya sama persis di 768×1024 (selisih terbesar 1 dari 255). Di viewport lain yang dibandingkan, bedanya hanya penghalusan tepi huruf di tombol bulat, yang langsung memudar.

### Kontras terendah, dari piksel
| | 1440×900 | 1280×720 | 390×844 | 375×667 | Target |
| --- | --- | --- | --- | --- | --- |
| Siang | 6,21 | 6,21 | 6,29 | 6,29 | 4,5 |
| Malam | 6,73 | 6,70 | 5,86 | 5,89 | 4,5 |
| Selama berganti (25 titik) | 4,60 | 4,60 | 4,65 | 4,65 | 4,5 |

1920×1080 dan 768×1024 tidak diukur kontrasnya.

## Gambar
- Tirai buka dan tutup: `tirai-{1440x900,1280x720,1920x1080,768x1024,390x844,375x667}.webp`
- Siang ke malam: `malam-{1440x900,390x844}.webp`
- Keadaan awal, tiap langkah, dan malam: `lembar-*.webp` (enam viewport)
- Berdampingan dengan prototipe: `prototipe-1440x900.webp` (atas prototipe, bawah situs) dan `prototipe-390x844.webp` (berpasangan, prototipe di kiri)
- WebKit: `webkit-*.webp` · Data: `cek.json`, `cek-ulang.json`, `gerak.json`, `kontras.json`

## Cacat yang ditemukan saat menyambung, sudah diperbaiki
- Saat menutup, potret sempat berkedip penuh di atas Studio sebelum tirainya bergerak.
- Di HP, kalimat ajakan terpenggal di tempat lain pada salinan tirai, sehingga terlihat melompat.
- Bila Studio dibuka lewat Forward dari formula, videonya tetap berputar di belakang. Sekarang berhenti dan lanjut lagi sesudah ditutup.

## Belum terbukti
- **HP sungguhan** (pengguna atau PM): gestur kembali di iPhone dan Android, bilah alamat yang mengecil, rasa menggeser garis, dan kelancaran tirai. WKWebView memakai mesin Safari, tetapi bukan Safari iOS.
- **Rewrite di Vercel** (PM saat rilis): baru ditiru server lokal. Buka `/studio` langsung di preview sebelum rilis.
- **Pembaca layar** (VoiceOver, TalkBack): peran, nama, dan keadaan sudah dipasang, tetapi belum didengarkan.

## Keputusan kecil yang diambil worker
- **Tirai hanya selagi potret menutup seluruh layar.** Bila tombol diklik saat gradasi Collection sudah mulai naik, Studio terbuka dengan fade 0,4 dtk, karena salinan potret tidak akan cocok dengan layar.
- Forward dari tempat lain juga memakai fade, dan halaman di belakang tidak dipindah.
- Keadaan awal belum memilih langkah, jadi label kanan potret kosong sampai sebuah langkah diketuk. Prototipe menampilkan "After" sejak awal.
- Matahari dan bulan di desktop pindah ke bahu kanan potret, supaya logo di atasnya tetap bersih.
- Di HP, kalimat pengantar dan judul kelompok pilihan hanya untuk pembaca layar, mengikuti prototipe.
- Di pagi hari, Treat memakai tekstur abu-abu dengan ikon bulan dan label "Evening".
- Catatan "Adds three products · concept only" dari prototipe tidak dipakai.
- Saat langit berganti, teks sementara menjadi hitam lalu putih supaya kontrasnya tidak turun di bawah 4,5.
- HP mendatar (844×390) menggulir di dalam Studio; semua tombol tetap terjangkau.
- Gambar Hero (18,7 KB) masih diunduh saat `/studio` dibuka langsung, karena ada di HTML yang sama.

**Usul untuk PM:** tautan "Studio" di navbar atau menu. Sudah disetujui dan dikerjakan, lihat D-107 di bawah.

## Cara menjalankan
```
cd web && npm run build
node scripts/d105-serve.mjs            # http://localhost:4185 dan http://localhost:4185/studio
node scripts/d105-check.mjs <out>      # skenario
node scripts/d105-strip.mjs <out>      # strip tirai dan waktu frame
node scripts/d105-contrast.mjs <out>   # kontras
node scripts/d105-shots.mjs <out>      # screenshot
```
`vite preview` juga melayani `/studio`, tetapi tidak membuktikan rewrite-nya.

---

# D-107: tautan "Studio" di navbar dan menu

Branch: `MZaimM/dev-d105-ritual-studio` @ `f632149` (dasar `dev@438b3ed`) · Tanggal: 2026-12-14

## Ringkasan
Tautan "Studio" ada di navbar desktop dan panel menu, dengan urutan The ritual, Studio, Collection, About. Klik membuka Ritual Studio tanpa muat ulang dari bagian mana pun di halaman, dan menutupnya kembali ke titik scroll yang sama. Semua skenario baru lulus di Chrome.

## Perubahan
| Bagian | Perubahan | File (`web/`) |
| --- | --- | --- |
| Tautan | `<a href="/studio">` di navbar dan menu, dari satu daftar yang sama | `src/markup/page.ts` |
| Transisi | Fade 0,4 dtk. Tirai hanya bila potret Human moment sedang memenuhi layar | (perilaku D-105) |
| Menu | Panel menutup dulu, baru Studio terbuka. Sesudah Studio ditutup, fokus ke tombol menu | `src/studio/gate.ts` |
| Pemuatan | Studio mulai dimuat saat tautannya didekati atau difokus, dan menunggu potret siap paling lama 0,8 dtk, supaya tidak terbuka dengan potret kosong | `src/studio/gate.ts` |
| Fokus | Navbar langsung terlihat lagi saat Studio ditutup, supaya fokus bisa kembali ke tautannya | `src/styles/nav.css` |

## Hasil cek
| Cek | Hasil |
| --- | --- |
| Build | lulus |
| `d105-check` bagian `nav` (baru) | 21 / 21, console 0 galat |
| `d105-check` bagian buka, riwayat, langsung | 33 / 33 |
| `keys.mjs` (urutan Tab disesuaikan) | 20 / 21 ¹ |
| JS awal (gzip) | 78,49 → 78,62 KB (+0,13 KB) |

¹ Yang gagal: "Hero: dua tekanan cepat berakhir di produk yang benar tanpa botol tertinggal" (`pics: 5`). Hasilnya sama di `dev@438b3ed`, jadi bukan dari perubahan ini. Saya tidak memperbaikinya karena di luar lingkup.

- **Navbar (1440×900):** dibuka dari Hero, About, formula, potret, dan Collection. Selisih scroll sesudah ditutup 0 px, dan fokus kembali ke tautan.
- **Menu (390×844 dan 1440×900):** panel hilang ± 0,46 dtk sesudah tautan dipilih, lalu Studio muncul. Keduanya tidak pernah tampil bersamaan.
- **Kasus lain:** Enter di keyboard, alamat `/#about` yang kembali utuh, Cmd+klik tidak membuka Studio di halaman ini, Back sebelum Studio sempat terbuka, dan reduced motion.
- **Letak:** tidak ada yang bertabrakan atau keluar layar di 1920, 1440, 1280, 1024, 390, dan 375. Logo tetap tepat di tengah. Paling sempit di 1024: 162 px antara "About" dan logo.

### Kontras tautan "Studio", dari piksel (1440×900 kecuali disebut)
| Hero terang | Hero gelap | About | Formula | Potret | Collection | Menu terang (HP dan desktop) | Menu gelap |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 12,30 | 16,96 | 12,29 | 9,51 | 8,21 | 12,29 | 12,29 | 15,73 |

## Gambar
`d107-navbar.webp` (Hero, About, formula, potret, Collection) · `d107-navbar-gelap.webp` · `d107-menu.webp` (390, 375, 1440, 1440 gelap, 1024) · data `d107-cek.json`

## Tidak diulang (D-106)
Bagian lain `d105-check` (cepat, putar layar, keyboard di dalam Studio, reduced motion dari potret, berat), kontras dan waktu frame Studio, WebKit, serta cek `d074`, `d092`, `d098`, `d099`, dan `d103`.

## Belum terbukti
- HP sungguhan dan Safari untuk jalur baru ini.
- Jaringan lambat: bila Studio belum termuat, klik menunggu tanpa tanda apa pun sampai berkasnya tiba. Waktunya belum diukur.
- Tab baru dan tanpa JS: tautannya biasa, dan Cmd+klik dibiarkan ke browser, tetapi keduanya tidak diuji sampai selesai. Tanpa JS, `/studio` menampilkan halaman utama, bukan Studio.

## Keputusan kecil yang diambil worker
- Di desktop, membuka Studio lewat panel menu juga mengembalikan fokus ke tombol menu, sama seperti di HP.
- Dari navbar saat potret memenuhi layar, yang dipakai tirai, bukan fade, supaya sama dengan tombol "Open the studio".

---

# D-109: tautan "Studio" di sisi kanan navbar

Branch: `MZaimM/dev-d105-ritual-studio` @ `083f837` (dasar `dev@f1447a7`) · Tanggal: 2026-12-14

Di navbar desktop, kiri sekarang The ritual, Collection, About; kanan Add to ritual, Studio, tombol tema, menu. Jarak Add to ritual ke Studio 26 px, sama dengan jarak tautan kiri. Panel menu dan perilaku klik tidak berubah. Berkas: `web/src/markup/page.ts`, `web/src/styles/nav.css`.

| Cek | Hasil |
| --- | --- |
| Build | lulus |
| `d105-check` bagian `nav` | 21 / 21, console 0 galat |
| Letak di 1920, 1440, 1280, 1024 | tidak ada tabrakan, logo tetap tepat di tengah; paling sempit di 1024: 198 px dari logo ke "Add to ritual" |
| Kontras tautan "Studio" | Hero terang 12,30 · Hero gelap 16,92 · About 12,29 · formula 8,14 · potret 9,33 · Collection 12,29 |

Gambar: `d109-navbar.webp` (Hero, About, formula, potret, Collection) · `d109-navbar-gelap.webp` · data `d109-cek.json`. Letak tautan di `d107-navbar*.webp` sudah tidak berlaku.

Cek lain tidak diulang (D-106). Urutan Tab di `keys.mjs` sudah disesuaikan, tetapi skripnya belum dijalankan lagi. Cek dijalankan di port 4195 karena 4185 sedang dipakai worker D-108.
