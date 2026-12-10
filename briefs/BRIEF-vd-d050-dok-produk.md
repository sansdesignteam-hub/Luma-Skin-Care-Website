# Brief Visual Director: D-050 eksplorasi pemilih produk Hero

| | |
| --- | --- |
| Keputusan | **D-050**; tetap D-030, D-043 |
| Model | Claude Opus 5.5. Alasan: komponen kecil tetapi selera pengguna tinggi |
| Branch kerja | `visual` (perbarui dari `main` dulu) |
| Acuan | Keadaan sekarang `design/references/user/dock-2026-12-10/01-dock-sekarang.jpg`; selera `design/references/user/taste-2026-12-09/` (terutama 06); kode dok sekarang di `/Users/zaimmaulana/orca/workspaces/Luma/dev-d045-intro-hero/web/src/` (hero/ dan styles/), thumbnail produk di `web/public/img/thumb/` |

## Keluhan pengguna
"agak kurang konsisten dan rapi antara container dan icon button nya, antara tab active dan non active nya juga". Yang terlihat di gambar: tombol panah berupa lingkaran bergaris yang beda bahasa dengan pil aktif; jarak ke tepi container tidak sama antara tab, pil aktif, dan tombol panah; tab aktif dua baris dan non-aktif satu baris dengan ukuran huruf berbeda; tinggi thumbnail berbeda jauh (jar Moisturizer tenggelam); lebar kolom tidak teratur.

## Tugas
- Tiga alternatif dok yang berbeda secara nyata, masing-masing dengan satu sistem yang jelas: tinggi, radius konsentris, jarak ke tepi, ukuran thumbnail, gaya teks, dan tombol panah. Sertakan keadaan aktif, non-aktif, hover, dan fokus keyboard.
- Desktop 1440×900 dan HP 390×844 (versi sekarang di HP juga dicek), di atas latar Hero yang sebenarnya, termasuk saat botol berada di belakang dok.
- Satu halaman pembanding HTML `design/f2/dok/index.html` yang bisa diklik untuk berpindah produk, dengan angka ukuran tiap alternatif supaya Developer bisa membangunnya persis. Beri rekomendasi.
- Pakai `antislop-ui`. Kontras teks memenuhi WCAG AA; target sentuh minimal 44 px.

## Di luar lingkup
Bagian Hero lain, kode `web/`.

## Bukti: `reports/d050-vd/`
Screenshot tiap alternatif berdampingan dengan keadaan sekarang, di desktop dan HP.

## Batasan git
Commit di branch `visual`: `design(f2): D-050 …`. Jangan merge, push, atau deploy. Pertanyaan lewat `ask`.
