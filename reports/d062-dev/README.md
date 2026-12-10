# D-062 Developer: cahaya per produk, "+" lebih besar, hover menu

Cek ringan, tanpa Lighthouse. Belum di-merge atau push.

| Poin | Hasil | Commit |
|---|---|---|
| 1. Cahaya pojok | Cleanser koral, Toner amber, Serum merah muda, Moisturizer sage; inti hampir putih dengan rona produk. Warna di `products.ts` (`glowDark.corner`). Lebur silang saat ganti produk, dither tetap. | `3dde9bf` |
| 2. Tombol "+" | Inti 22 → 29 px, halo 40 → 52 px, target 44 → 56 px (1,3×). | `c8a49ac` |
| 3. Hover menu | Teks bergeser 10 px dengan garis bawah, tautan lain meredup. Sama untuk fokus keyboard. Tanpa gerak saat reduced motion. | `b89c9f6` |

Perubahan berlaku di desktop dan HP.

Cek: build lulus; `cek-d062.txt` 13/13; `cek-d061.txt` 49/49; keyboard 21/21; navbar 41/41; Hero 82/82; console bersih. Belum diuji di Safari atau HP asli.

Screenshot di `shots/`.
