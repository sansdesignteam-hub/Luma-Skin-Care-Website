# D-113: hirarki tombol Hero di HP dan tablet (L-24)

Dasar: `origin/dev@35d8d8d`. Hanya berlaku di luar desktop. Konten produk ilustratif.

## Penyebab
Sekitar 11 elemen bulat krem bergaya sama (panah, thumbnail, "+", CTA), jadi aksi utama tidak terlihat.

## Perubahan (`web/src/styles/hero.css` saja)
- CTA "Meet the …": satu pil `--muted-plum-800`, teks ivory, tinggi 52 px, panah di dalam pil. `text-shadow` CTA mode gelap dihapus karena latar pil sudah pekat.
- Panah `.dock-arrow`: `display: none`. Kapsul thumbnail selebar isinya, di tengah, celah 14 px, thumbnail 44 px.
- "+": inti 28 px semi-transparan bertepi 1 px, tanpa halo dan cahaya. Area sentuh tetap 56 px. Posisi dan panel tidak diubah.

## Hasil cek
- `npm run build`: lulus.
- `node scripts/d113-check.mjs` (360×740, 390×844, 768×1024, terang dan gelap): semua lulus, angka di `d113-check.json`.
  - Kontras terburuk teks CTA 8,16; ikon "+" 6,61.
  - Desktop 1440×900 terang dan gelap: kotak elemen sama, 0 piksel berbeda dari build dasar (reduced motion).
- `d112-check`: 117 lulus, 0 gagal. `d110-check`: 27 lulus, 0 gagal, tanpa error console.
- Satu kali pada run awal, "CTA membuka pop-up" di 768×1024 gelap gagal (pop-up tidak terbuka dalam 20 detik). Run ulang penuh lulus; penyebabnya belum ditemukan.

## Cek lama yang disesuaikan
`d112-check` (panah hanya desktop; HP/tablet ganti produk lewat thumbnail), `d061-check`, `d063-check`, `dock-check`, `hero-check`. Empat yang terakhir hanya disesuaikan dan lolos `node --check`, **tidak dijalankan**.

## Belum terbukti
- Belum diuji di HP atau tablet fisik (hanya Chrome headless).
- Kontras "+" diukur pada gambar diam/kanvas di headless, bukan saat produk 3D diputar ke sudut lain.
- Tanpa Lighthouse (D-055).

## Bukti
`hp-terang.png`, `hp-gelap.png`, `tablet.png`, `sebelum-sesudah.png` (dibuat `scripts/d113-shots.mjs`).
