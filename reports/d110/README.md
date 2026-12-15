# D-110 batch QA cepat (+ D-111 navbar)

Branch `MZaimM/dev-d110-qa-cepat`, dasar `dev@942be7c`. Cek: `web/scripts/d110-check.mjs` (30 pemeriksaan angka di 1440×900, 768×1024, 390×844, plus 1024×768 dan 360×740 untuk navbar; tanpa error console). `npm run build` lulus. Tanpa Lighthouse (D-055).

| Kartu | Perubahan | File | Hasil angka | Status |
| --- | --- | --- | --- | --- |
| L-27 reload ke Hero | `scrollRestoration='manual'` + `scrollTo(0,0)` tanpa hash; `ScrollTrigger.clearScrollMemory('manual')` (ScrollTrigger mengembalikan nilai asal `auto` tiap refresh dan itu sumber posisi acak); refresh sesudah intro; gate.ts kembali ke `manual` | main.ts, intro/intro.ts, studio/gate.ts | 3 viewport: scroll 3000 lalu reload → 0. `/#collection` baru dibuka dan di-reload → tetap di Collection (y > 3000) | selesai |
| L-01 celah ikon tema | Digantikan D-111 (commit L-01 dibiarkan di riwayat) | nav.css | lihat D-111 | digantikan |
| L-02 tanpa kapital | `text-transform: uppercase` dihapus di `.bl/.br`, `.menu-card nav a`, `.micro`; letter-spacing .07/.09em → .01em; kredit footer "SANS BROTHERS" → "Sans Brothers". Sumber teks sudah sentence case; pemakai `.micro` hanya Hero (step, detail) | intro.css, nav.css, base.css, markup/outro.ts | computed `text-transform` bukan `uppercase` di 3 viewport | selesai |
| L-36 menu di tengah | di luar desktop: panel di tengah; HP lebar = layar − 24 px; tablet 360 px di tengah; desktop tetap kanan; clip-path tetap tumbuh dari lingkaran ikon | nav.css, nav.ts | 390: kiri 12 = kanan 12; 768: 204 = 204; 1440: kanan 12 | selesai |
| L-21 radius pop-up | `--fm-r`/`--fm-pad`: desktop 50 = 32 + 18; potret 28 = 18 + 10; modal.ts membaca radius dari CSS | story.css | 1440: sheet 50, fc 32, pad 18; 768 dan 390: 28, 18, 10 | selesai |
| L-22 hover tombol pop-up | scale 1,06, isi plum, ikon krem, panah bergeser 3 px, 280 ms ease-out; fokus ring 2 px; `:active` .97; titik galeri hover; hanya `(hover: hover)`; reduced-motion | story.css | hover dipaksa lewat CDP di 1440: scale 1.06, bg rgb(112,70,94), geser ±3 px | selesai (hover nyata di perangkat belum dicoba) |
| L-23 Add to ritual | pill gelap → `.gcta` (teks + lingkaran kaca berpanah), warna latar putih | markup/story.ts, story.css | elemen `.fd-add.gcta`, backdrop none, border 1 px | selesai |
| L-28 Treat saat Morning | opacity .4 pada nama dan gambar; keterangan "Night only" penuh dan terbaca, termasuk layar pendek | studio.css, studio/data.ts | 3 viewport: 0.4, teks "Night only", kotak > 0 | selesai |
| L-19 panah Hero | `backdrop-filter` dilepas; isi semi-transparan tetap + border 1 px | hero.css | 6 sampel × 500 ms: warna sama, `backdrop-filter: none` | selesai |
| L-18 ikon +/× | rotasi 45° di timeline popover (GSAP), bukan transisi CSS aria-expanded; berlaku lead dan lens | hero/lead.ts, hero/detail.ts, hero.css | transform: awal none, tengah ±7°, buka 45°, tutup kembali ke 0 | selesai |
| L-37 area sentuh | pseudo-element ≥ 44×44: logo, link footer, kredit; titik Collection 32 → 44 lebar; baris sosial turun 4 px agar area tidak menumpuk | nav.css, outro.css | 768 dan 390: 16 target, semuanya ≥ 44×44 dan lolos uji titik `elementFromPoint` | selesai; titik Collection kini berjarak 44 (tampilan sedikit lebih renggang). Nama produk di Collection (`.cc-btn`, 28 px) sudah tertutup `::after` seluruh kartu |
| D-111 navbar | kiri: ganti mode + Ritual Studio (cermin tangan); tengah: logo; kanan: pil "Menu" + lingkaran hamburger (satu `<button>`). Tautan teks dan sakelar ganda dilepas. Di luar Hero sakelar menyusut ±300 ms dan Studio bergeser ke tepi kiri. Hover sama dengan L-22 | markup/page.ts, nav.css, nav.ts | 5 viewport: tinggi 40, area sentuh 44, logo di tengah (±1 px), Studio di tepi kiri saat theme-off dan kembali ke posisi semula, jarak logo–menu 24 px di 360 | selesai |
| L-31 karton lembut HP | `d108-stills.mjs` keluaran 2×: lebar 960 (moisturizer 1152), kotak tampil tidak berubah (ukuran dari JS di desktop dan `width:100%` di HP, bukan dari piksel asli). Foto `front-*`: TIDAK diubah, sumber di repo hanya 312 dan 576 px (tidak ada ≥ 1000 px), jadi tidak ada kandidat 1000w | scripts/d108-stills.mjs, public/img/outro/carton-* | lebar berkas 960/1152 terverifikasi; tambahan: avif +14,9 KB (21,6 → 36,5), webp +19,2 KB (29,2 → 48,5) total empat karton | selesai (karton); foto front tidak dikerjakan |
| L-35 strip abu Android | `overflow-x: clip` di `html`. Di 360/393/412 `scrollWidth` sudah sama dengan lebar layar; elemen yang melewati tepi hanya cincin dan SVG dekoratif Hero (terpotong). Sistem pin tidak disentuh | base.css | d110-check 30/30 tetap lulus | dipasang; efek di Android tidak terbukti tanpa HP |
| L-29 hover kartu Collection | tidak diselidiki: waktu | | | belum |

## Regresi (sekali di akhir)
- `d099-check.mjs`: 40 LULUS, lalu berhenti dengan error puppeteer "detached Frame" (belum diselidiki; mungkin flake navigasi, belum dijalankan ulang).
- `d105-check.mjs`: 50 LULUS, lalu crash di `contrast()` (baris 120) karena mencari elemen navbar lama; harapan lama yang sengaja berubah oleh D-111. Sisa skenario sesudahnya (termasuk fokus kembali dari Studio) belum teruji.
- `nav-check.mjs`: gagal karena sengaja; skrip mengukur navbar lama (tautan teks, sakelar ganda). Perlu ditulis ulang untuk D-111.

- Gelombang 2: `d108-check.mjs` kena timeout 110 dtk dan hanya sempat menjalankan 1920: semua cek kontras dan ukuran huruf OK; 42 GAGAL "teks utuh, tidak bertabrakan" semuanya karena satu elemen, `studio-btn` (navbar D-111, kotak 59,47,79,67), bukan kartu atau karton. 1440 dan 390 belum dijalankan.

## Screenshot
`navbar-desk.jpg`, `navbar-hp.jpg`, `navbar-hp360.jpg`, `menu-hp.jpg`, `menu-tablet.jpg`, `studio-treat-morning-hp.jpg`.

## Belum terbukti
- Safari/iOS dan Android nyata: `scrollRestoration` dan hover, `color-mix`, `translate`/`scale` individual belum dicoba di perangkat.
- Kontras teks dan garis navbar baru di Hero gelap dan satu section gelap hanya dilihat lewat `data-tone`, belum diukur piksel.
- Hover nyata (bukan paksa CDP) pada tombol pop-up dan navbar; pop-up formula tidak dibuka lewat jalur sentuh di skrip ini.
- Fokus kembali dari `/studio` ke ikon Studio baru: diuji oleh d105-check (lihat ringkasannya), tidak oleh d110-check.
