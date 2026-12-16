# D-115: foto "A Moment to" di layar potret (L-16)

## Penyebab
Di tata letak potret (D-103) foto dan olesan naik lurus di belakang kalimat yang menempel di tengah, dengan opacity 0,33–0,42.

## Perubahan (hanya layar potret; desktop sama)
- `story/human.ts`: saat muncul, kalimat tampil di tengah lalu naik ke bawah navbar (puncak 104 px + safe area); foto pertama muncul sesudahnya. Satu foto + olesan diam per kata; berganti selagi pil bergulir (scrub). Foto baru naik dari bawah layar, foto lama naik sedikit dan memudar; `.hm-back` dipotong di batas ruang foto. Potret akhir naik ke ruang yang sama sesudah foto Moisturize pergi, lalu membesar.
- `styles/human.css`: letak puncak kalimat (`scroll-margin-top`), foto di depan olesan.
- `markup/human.ts`: `sizes` foto potret 38vw → 62vw (foto kini lebih besar).
- PLAN dan panjang scroll tidak berubah.

## Keputusan kecil (boleh diubah)
- Lebar foto: HP 62 % layar, tablet 46 %, dibatasi tinggi ruang.
- Olesan 10 px dari tepi, pusatnya di 92 % tinggi foto, sebagian di belakang foto.
- Foto Moisturize pergi 0,04 layar sebelum potret; potret mulai naik 0,1 layar lebih lambat.

## Hasil cek
- `npm run build`: lulus.
- `node scripts/d115-check.mjs` (360×740, 390×844, 768×1024; desktop 1440×900 dibanding `35d8d8d`): 29/29 lulus, angka di `check.json`. Irisan diukur dari kotak elemen di 61 letak maju dan mundur serta tiap frame kemunculan.
- Cek lama disesuaikan: `d103-check` (blok "gerak HP: lurus, ≤ 2× kecepatan, satu di belakang kalimat" dihapus; sampel warna dasar layar kini menyembunyikan foto); `d098-check` kelompok `tepi` (layar potret: foto di tengah, bukan sejajar tepi).
- `d103-check`: 40/44. Gagal: "muat ulang di t=1 / t=1.3" pada d1440 dan p390; keempatnya juga gagal di build dasar `35d8d8d`.
- `d098-check ... tepi,berat`: lulus (gambar section p390 283 KB). `d112-check`: 0 gagal.
- Putar layar 390×844 → 844×390 → 390×844 di tengah section: tata letak berganti dan kembali, tanpa galat.

## Belum terbukti
- HP fisik (Android/iOS), termasuk bilah browser yang menyusut dan kelancaran frame.
- Lighthouse tidak dijalankan (brief).
- Cek lama lain (d092, d099, d105, d108, d110, kelompok d098 selain `tepi`/`berat`) tidak dijalankan.
- Landscape HP memakai tata letak desktop, jadi tidak diubah.

Bukti: `lembar-p390.webp` (9 langkah), `tablet-t768.webp`.
