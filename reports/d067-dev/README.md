# D-067 Developer: Hero mengikuti Figma "Hero Section Tweak 1" dan perbaikan tombol "+"

Branch `dev-d045-intro-hero`. Belum di-merge atau di-push. Acuan: `design/references/user/figma-hero-2026-12-11/` dan Figma section `40007388:74` (hanya dibaca).

## Tugas 1: Hero mengikuti Figma

- Judul baru empat produk, Title Case: baris atas Marcellus, baris terakhir Instrument Serif italic. Desktop 112 px, HP 54 px (piksel desain).
- Desktop memakai kanvas desain 1440×778 seperti Figma. Di layar yang lebih tinggi, sisa tinggi dibagi atas dan bawah.
- Tombol "+" desktop 48 px dengan tanda tambah tipis (HP sudah 29 px seperti Figma). Posisinya mengikuti Figma per produk.
- Logo desktop 66 px; navbar 66 px dengan margin kiri-kanan 36,5 px.
- HP: ring pindah ke bawah (busur tampil di antara judul dan produk), ukuran dan posisi produk serta "+" mengikuti Figma, cahaya pojok kiri bawah di mode gelap.
- Tab aktif mode gelap: desktop pil putih, HP lingkaran cahaya lembut; cakramnya berwarna permukaan chapter.
- Garis tepi dok dan cakram dihapus (di Figma 0 px).

## Tugas 2: tombol "+"

Penyebab kedip: area hover hanya tombol, garis, dan panel yang terpisah, jadi jalur serong ke teks, lensa, atau daftar bahan melewati ruang kosong, panel menutup lalu membuka lagi. Perilaku ini terulang di skrip sebelum diperbaiki (4 kasus gagal).

- Satu zona hover mencakup tombol, garis, dan panel (juga lensa dan bahan di kanan). Membuka tetap hanya dari tombol.
- Tutup setelah jeda 220 ms; kembali sebelum jeda habis membatalkannya.
- Ikon + ke × berputar 135° selama 0,5 dtk dengan ease simetris.

## Beda dari Figma (mohon diputuskan PM bila perlu)

1. **Label CTA di HP gelap diberi halo gelap tipis.** Tanpa halo, kontrasnya 1,76 sampai 2,42:1 di atas cahaya pojok Figma; dengan halo 7,6:1 ke atas (`cek-kontras-cta.txt`, diukur di piksel huruf).
2. Judul Cleanser HP memakai titik ("Gel Cleanse.") sesuai teks tugas; di Figma HP tanpa titik.
3. Frame gelap desktop di Figma punya margin navbar tidak simetris (48 kiri, 25 kanan). Dipakai versi simetris dari frame terang.
4. Di frame gelap desktop Figma, judul di dekat botol tampak lebih bercahaya. Cahaya produk situs tidak diubah.

## Cek ringan (D-054), tanpa Lighthouse (D-055)

| Cek | Hasil | Berkas |
|---|---|---|
| Build (`tsc` + `vite`) | lulus | |
| Console, empat produk terang dan gelap | bersih | `shots/console.json` |
| Tombol "+" (hover, klik, keyboard, ketuk) | 15/15 | `cek-tombol-plus.txt` |
| Keyboard, menu, Intro | 21/21 | `cek-keyboard.txt` |
| Desktop 1440×778, 1440×900, 1280×800, 1920×1080, 1024×768, 1280×620 | 6/6 | `cek-desktop.txt` |
| HP 390×844, 375×667, safe area, 768×1024 | 29/33 | `cek-hp.txt` |

Empat "GAGAL" di `cek-hp.txt` adalah kontras CTA HP gelap menurut skrip lama D-063, yang mengukur seluruh kotak label, termasuk piksel jauh dari huruf yang tidak tertutup halo. Ukuran di piksel huruf ada di `cek-kontras-cta.txt`.

Screenshot banding (kiri acuan, kanan hasil): `shots/banding-{d,m}-{light,dark}.jpg`; 1440×900: `shots/lembar-1440x900.jpg`.

Risiko performa (tidak diukur): Instrument Serif italic kini di-preload pada setiap muat karena dipakai judul Hero.

## Untuk PM

`context/copy.md` § S01 Hero belum diperbarui. Judul yang dipakai: "Begin With This Gentle Gel Cleanse." · "Pour Gently, Press Lightly, Let It Sink In." · "One Drop, Held to The Light." · "Finish With The Cream".
