# D-050 · Dok pemilih produk Hero: bukti Visual Director

Luma adalah eksplorasi desain portofolio, bukan klien nyata. Branch `visual`, 2026-12-10.

Halaman pembanding: `design/f2/dok/index.html` (buka lewat server statis dari `design/f2/`, misalnya `python3 -m http.server` lalu `/dok/`; berkas juga terbuka langsung). Bisa diklik untuk berpindah produk di semua panggung sekaligus, dan tab dok bisa dipakai dengan keyboard (Tab, panah kiri/kanan, Home, End). `?solo=a&vp=desk&p=serum` menampilkan satu panggung ukuran asli (dipakai untuk screenshot di sini).

## Penyebab (keluhan pengguna, diukur dari build Developer)
Diukur di `dev-d045-intro-hero/web` (build `dist` 2026-12-10 11:38, dok sama dengan `fcea380`), 1440 × 900 dan 390 × 844, angka di `ukuran-sekarang.json`.

| Masalah | Angka sekarang |
| --- | --- |
| Tombol panah beda bahasa dengan pil aktif | panah lingkaran bergaris 48, pil dan tab 64 tanpa garis |
| Jarak ke tepi kapsul tidak sama | tab dan pil aktif 8 px dari tepi kapsul, panah 16 px |
| Aktif dan non-aktif beda gaya | aktif dua baris (Marcellus 17 + Inter 12), non-aktif satu baris (Inter 12 + Inter 14) |
| Tinggi thumbnail | 57,7 / 56,8 / 37,1 / 22,3 px (Cleanser, Toner, Serum, Moisturizer) |
| Lebar kolom tidak teratur | tab 137–275 px; lebar dok berubah 823–852 px tiap produk, sehingga seluruh dok bergeser saat berganti |
| HP | non-aktif hanya nomor Inter 12 berspasi lebar, aktif "03 Serum" Marcellus 16; tab 58 berbanding 151 |

## Perubahan: tiga alternatif, masing-masing satu sistem
Semua memakai kaca yang sama: `rgba(252,250,247,.74)` + `blur(24px) saturate(1.15)`, tepi `inset 0 0 0 1px rgba(61,39,43,.12)` (bukan border, jadi tidak menambah ukuran), hover `rgba(255,255,255,.72)`, fokus outline 2 px `#3D272B` offset 2, penanda aktif bergeser 0,5 s `power3.inOut` (tanpa animasi saat `prefers-reduced-motion`). Thumbnail dipotong ke `product_box_px` dari manifest 3D (`design/f2/dok/img/thumb-*.webp`) dan dimuat `object-fit: contain`, rata bawah, di kotak dengan ukuran tetap. Angka lengkap ada di tabel tiap alternatif di halaman pembanding.

| | A · Satu baris (rekomendasi) | B · Cakram | C · Ubin |
| --- | --- | --- | --- |
| Gagasan | satu kapsul, semua segmen 60/30, panah juga segmen | produk di cakram ivory, dua kapsul identik (tab dan panah) | ubin kotak membulat, label produk aktif tertulis sekali di kiri |
| Desktop | kapsul 72, pad 6, r 36; tab 4 × 184 × 60 r 30; panah 60 × 60 r 30; lebar 893 | kapsul 76, pad 6, r 38; tab 4 × 188 × 64 r 32; cakram 48; panah 64; lebar 920 | kapsul 84, pad 8, r 28; ubin 68 r 20; label 248; lebar 738 |
| Isi tab | thumbnail 24 × 40 + nomor Inter 12 + nama Inter 15, sama untuk aktif dan non-aktif | nama Marcellus 17 + "01 · Cleanse" Inter 12, sama untuk semua | thumbnail 40 × 52 saja; nama di label |
| Aktif | pil espresso | pil espresso, cakram tetap ivory | ubin kertas + cincin espresso 1,5 px |
| HP | kapsul 350 × 56, nama saja, tanpa panah; ruang teks 17 px di keempat tab | cakram 48 + kapsul panah 110 | 6 ubin 50 (4 produk + 2 panah) |
| Tinggi thumbnail desktop (botol / jar) | 40 / 24,6 | 36 / 30,8 | 52 / 41 |
| Target sentuh terkecil | desktop 60 × 60, HP 70 × 48 | 48 × 48 | 50 × 50 |

## Hasil cek
- **Kontras WCAG AA** (`kontras.json`): latar di belakang tiap teks direkam dari piksel (teks dibuat transparan lalu di-screenshot pada DPR 2), lalu warna teks CSS dikomposit di atas tiap piksel. Angka = persentil 5 terendah per elemen, empat produk, desktop dan HP. Terendah: A 6,84:1, B 6,76:1, C 7,66:1 (teks), ikon panah ≥ 9,1:1. Sekarang: 6,44 (desktop) dan 6,23 (HP, "04" di atas botol Serum). Semua lolos 4,5:1; tidak ada yang gagal. Cincin fokus dan penanda aktif memakai `#3D272B` di atas latar kaca yang sama, jadi jauh di atas 3:1 (tidak diukur terpisah).
- **Ukuran** (`ukuran.json`): diukur di browser per alternatif, viewport, dan produk. Tidak ada teks yang meluap (`scrollWidth` ≤ `clientWidth`), termasuk "Barrier Repair Moisturizer" di label C. Lebar dok tetap sama untuk keempat produk di ketiga alternatif.
- **Interaksi** (Chrome headless): panah kanan, End, putar balik dari akhir ke awal, klik panah, dan klik area tab screenshot "Sekarang" mengganti produk di semua panggung; satu tab stop per daftar tab (roving tabindex) + dua tombol panah. Konsol bersih.
- Halaman pembanding tidak menggulir ke samping di lebar 390.

## Screenshot
- `dok-desktop-<produk>.png`: Sekarang, A, B, C ditumpuk, potongan 1200 × 190 CSS di sekitar dok, DPR 2.
- `dok-hp-<produk>.png`: Sekarang, A, B, C berdampingan, 390 × 300 CSS bagian bawah, DPR 2.
- `penuh-desktop-serum.webp`, `penuh-hp-serum.png`: bingkai penuh dengan botol Serum di belakang dok.
- `keadaan-a|b|c.png`: aktif, hover Toner, fokus keyboard tab aktif, fokus panah; desktop dan HP. `keadaan-sekarang.png`: hover dan fokus dok sekarang.
- `halaman-pembanding.webp`: seluruh halaman pembanding pada 1480 px.

## Rekomendasi
A · Satu baris. Ia memperbaiki semua butir keluhan dengan satu aturan (semua yang bisa diklik 60/30 di kapsul 72/36, jarak ke tepi 6) dan tetap memakai pil espresso bergeser dari Hero yang disetujui (D-043). B paling kaya rasa produk, tetapi dua kapsul dan nama hilang di HP. C paling rapi sebagai grid dan menjaga warna produk saat aktif, tetapi sudut kotaknya berbeda bahasa dengan pil navbar dan CTA.

## Belum terbukti
- Belum dibangun di `web/` (di luar lingkup); latar panggung adalah screenshot diam, jadi cahaya glow yang bergerak dan transisi botol saat berganti produk belum terlihat bersama dok baru.
- Kaca `backdrop-filter` hanya dicek di Chrome desktop headless; Safari dan iPhone/Android nyata belum.
- Hanya 1440 × 900 dan 390 × 844; 1280, 768, dan 375 belum dicek.
- Animasi masuk dok saat Intro selesai dan gerak penanda di HP tidak dirancang ulang; ikut yang sekarang.
- Pilihan HP tanpa nama (B) dan tanpa label (C) belum diuji dengan pembaca; nama tetap ada di `aria-label` tiap tab.
