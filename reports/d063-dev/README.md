# D-063 Developer: Hero HP alternatif A "Poros"

Acuan: `design/f2/hp-hero/index.html` dan `reports/d062-vd/` di branch visual. Cek ringan, tanpa Lighthouse. Belum di-merge atau push.

## Yang diterapkan (HP dan tablet potret)

- Navbar: sakelar mode kiri, logo tengah, menu kanan, di bawah safe area atas.
- Judul berpusat di atas dengan baris HP baru (2 atau 3 baris), kata tidak berubah.
- Produk utuh di tengah, diapit dua tombol "+". Ukurannya dihitung di CSS dari tinggi yang tersisa, jadi benar sejak paint pertama.
- CTA "Meet the …" langsung terlihat di atas dok.
- Dok menempel di bawah layar (8 px + safe area), panah mengapit kapsul.
- Panel "+": kartu kaca di atas tombol. Kiri hanya teks langkah (CTA sudah di luar); kanan lensa dan tiga bahan dalam satu kartu.
- Cahaya mode gelap berpusat di bawah dengan warna produk, seperti mockup A.

Desktop tidak berubah: 0 piksel berbeda dari D-062 di 24 keadaan (`cek-desktop.txt`).

## Perlu diketahui PM

- **Cahaya HP mode gelap** (P-VD-4) diterapkan karena ada di gambar A, tetapi tidak disebut di D-063. Cahaya pojok kiri bawah D-062 kini hanya di desktop. Mohon dicatat atau dikoreksi.
- **Cahaya bawah lebih redup dari mockup**, supaya label CTA tetap ≥ 4,5:1 (terendah 4,56:1).
- **Jarak navbar ke judul** mengikuti mockup (± 30 px; 375×667 ± 18 px), di bawah batas lama 40 px (D-052). Batas di `nav-check.mjs` disesuaikan.
- **Urutan Tab di dok HP** adalah tab produk, lalu Previous, lalu Next, walau Previous tampil di kiri kapsul.
- **Sakelar tema** kini dua elemen (HP dan desktop), satu yang terlihat, agar urutan Tab cocok dengan tampilan.

## Cek

| Cek | Hasil |
|---|---|
| Build | lulus |
| `cek-d063.txt`: 390×844, 375×667, safe area 47/34, 768×1024; terang dan gelap; empat produk; keyboard; Intro | 33/33 |
| `cek-keyboard.txt` | 21/21 |
| `cek-hero.txt` | 82/82 |
| `cek-navbar.txt` | 41/41 |
| `cek-d061.txt` | 49/49 |
| Console | bersih |

Safe area diuji dengan emulasi Chrome. Belum diuji di iPhone atau Android asli, Safari, atau HP lanskap.
