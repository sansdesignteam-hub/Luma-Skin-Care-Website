# D-057 animasi buka-tutup panel menu

Gerak ada di `web/src/nav.ts` dan angkanya di `MENU_MOTION`. Gerak dibuat dengan prinsip gsap-core, gsap-performance, dan cinematic motion: hanya transform, opacity, dan clip-path singkat, dengan ease power3. Lenis tidak dipasang karena tidak dibutuhkan.

## Gerak

**Buka, ± 0,65 dtk:**

| Waktu | Yang bergerak |
|---|---|
| 0–0,45 dtk | Latar halaman meredup (`.menu-dim`, opacity, rgba Espresso 0,2). |
| 0–0,55 dtk | Panel tumbuh dari lingkaran seukuran tombol menu tepat di ikon menu ke bentuk penuhnya (clip-path `inset(... round ...)` pada `.menu-sheet`, power3.inOut; tanpa width/height). |
| mulai 0,12 dtk, jeda 0,05 | Tiga tautan per baris, lalu CTA: naik 18 px dan muncul, masing-masing 0,38 dtk, power3.out. |
| sesudahnya | Tombol tutup membesar dari 0,82 dan muncul. |

**Tutup, ± 0,41 dtk:** timeline yang sama diputar mundur 1,6× lebih cepat. Isi keluar dulu, lalu panel mengecil kembali ke ikon menu dan latar kembali terang.

**prefers-reduced-motion:** seluruh lapisan hanya fade 0,16 dtk, tanpa clip-path dan geser.

## Perilaku

- Satu timeline dipakai untuk buka (play) dan tutup (reverse). Menekan tombol berulang kali di tengah gerak hanya membalik arah dari posisi saat itu, tanpa tween bertumpuk.
- Selama menutup, lapisan menu tidak menangkap klik, jadi tombol menu bisa langsung ditekan lagi.
- Posisi ikon diukur ulang setiap kali menu dibuka dari keadaan tertutup penuh, termasuk sesudah ukuran layar berubah.
- Isi hanya memakai opacity (tidak pernah `visibility: hidden`). Karena itu fokus langsung bisa pindah ke tautan pertama saat menu dibuka.
- Fokus tetap terjebak di dalam panel. Esc, tombol tutup, dan klik di luar panel menutup menu dan mengembalikan fokus ke ikon menu. `main` inert selama menu terbuka.
- Bayangan panel dipindah ke drop-shadow pada `.menu-card`, supaya mengikuti bentuk yang dipotong selama tumbuh.

## Cek

- `cek-menu.txt` 12/12 lulus di 1440x900 dan 390x844. Isinya:
  - buka penuh
  - tutup dengan Esc dan fokus kembali
  - tutup di tengah buka lalu buka lagi dari tengah tutup
  - 7 klik cepat di posisi ikon (keadaan akhir konsisten)
  - reduced motion
  - console bersih
- Urutan frame buka dan tutup, dengan waktu sejak klik atau Esc:
  - `lembar-buka-1440x900.png`, `lembar-tutup-1440x900.png`
  - `lembar-buka-390x844.png`, `lembar-tutup-390x844.png`
  - frame tunggal di `frames/`
- `cek-keyboard.txt` 21/21 dan `cek-navbar.txt` 41/41 lulus. Waktu tunggu tutup di skrip disesuaikan dengan animasi.
- Screenshot navbar dan menu tiap viewport ada di `nav/`.
- Build dan tsc lulus. Lighthouse tidak dijalankan (D-055).

## Catatan teknis

- GSAP hanya menginterpolasi clip-path bila bentuk string-nya sama dengan yang dinormalkan browser. Jadi angka ditulis tanpa nol di belakang, dan keempat nilai inset selalu berbeda (selisih 0,01 px).

## Risiko performa

- clip-path dan drop-shadow memaksa repaint panel (± 360×400 px) selama ± 0,6 dtk. Areanya kecil dan geraknya singkat, jadi risikonya rendah.
- Belum diuji di Safari/iOS dan perangkat nyata.
