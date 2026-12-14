# Laporan D-092 + D-093: section formula baru dan modal kosong

Peran: Developer · Model: Opus 5.5 · Branch: `dev-d092-formula-baru` (dari `dev@5cbf345`; sha di pesan `worker_done`) · Tanggal: 2026-12-14

## Ringkasan
Section formula kini memakai render final D-091: portal terbuka, Masuk berputar sendiri, Putaran berulang, scroll berikutnya menjalankan Maju sampai putih, dan scroll naik memundurkannya. Pembuka modal terpasang (tombol + di desktop, kartu daftar yang membesar di layar potret); modalnya masih kosong. Semua cek di Chrome lulus, dan alur dasarnya juga jalan di mesin WebKit macOS. **Safari asli, iPhone, dan Android belum diuji.**

## Cara menjalankan
```sh
cd web && npm install && npm run build
npx vite preview --port 4192 --strictPort   # http://localhost:4192/?intro=0#boxes
```
`?video=still` menampilkan versi cadangan gambar diam.

## Per poin
| Poin | Perubahan | File | Status |
| --- | --- | --- | --- |
| §1 Arsip | Tag lokal `arsip/formula-v1` = `5cbf345` (belum di-push). Video, mode, dan panel lama keluar dari build; data bahan dan foto bulat disimpan | `data.ts`, `img/formula/photo-*` | selesai |
| §2 Interaksi | Scroll hanya menyampaikan niat (diam atau maju), tidak menggerakkan video. Sisa inersia tidak memicu Maju. Scroll saat Masuk mempercepatnya, tidak melompatinya | `story.ts`, `gesture.ts`, `video.ts`, `plan.ts` | selesai |
| §2 Panjang pin | 5 layar sesudah portal penuh; seluruh cerita 8,5 layar, sebelumnya ± 14 | `plan.ts` | selesai |
| §2 Navbar | Diukur ulang: gelap sepanjang section | `navtone.ts` | selesai |
| §3 Video | Berkas mendatar atau potret menurut orientasi, 24 fps, AV1 + H.264, tag bt709, dimuat berurutan setelah Hero ditinggalkan | `video.ts`, `prepare-formula.mjs` | selesai |
| §3 Cadangan | Reduced motion, Save-Data, video gagal, autoplay ditolak: gambar diam → putih | `video.ts` | selesai |
| §4 Modal | Tombol + muncul setelah tiap produk berdiri; kartu daftar potret membesar menjadi modal; modal hanya berisi ×; label = nama produk; tempat isi per produk tersedia | `modal.ts`, `markup/story.ts`, `story.css` | selesai |

Membuka arsip lagi: `git worktree add ../formula-v1 arsip/formula-v1`, lalu `cd ../formula-v1/web && npm install && npm run dev`.

## Hasil cek
| Cek | Hasil | Target |
| --- | --- | --- |
| Build | lulus; JS 70,9 KB gzip, CSS 8,7 KB | lulus |
| Lighthouse | tidak dijalankan (D-055) | - |
| Skenario interaksi, modal, cadangan | 59/59 (`check-cases.json`) | semua |
| Tata letak di 6 viewport | 13/13 (`check-shots.json`, `shots/`) | semua |
| Console | 0 galat | 0 |
| Diam 60 dtk | 9 putaran, jeda terlama 50 ms, Maju tidak terpicu, Hero 3D tidak dirender | tidak berhenti |
| Pergantian video | tidak ada frame kosong atau hitam (tabel di bawah, `strip-*.webp`) | tanpa kedip |
| Hero, About, dark, navbar vs `5cbf345` | 48 pasangan: selisih rata-rata ≤ 0,019, navbar sama persis | tidak berubah |
| Hero 3D | `hero3d-check` 65/65 | semua |
| Transisi Hero → About | `d074-check` 10 konfigurasi lulus (dijalankan sebelum perbaikan terakhir di `video.ts`) | semua |
| Intro | kodenya tidak diubah; tidak dites khusus | tidak berubah |
| Kontras navbar | teks gelap minimal 8,02:1 desktop, 6,99:1 HP (rata-rata area) | ≥ 4,5 |
| WebKit (WKWebView macOS, H.264) | Masuk → Putaran → Maju → mundur → Putaran jalan di 1280×800 dan 390×844; 0 galat | jalan |

### Selisih antarframe di pergantian (0–255, median / maksimum)
| Pergantian | 1440×900 | 390×844 | Keterangan |
| --- | --- | --- | --- |
| Masuk → Putaran | 0,33 / 0,95 | 0,14 / 0,65 | |
| Titik ulang Putaran | 0,34 / 0,68 | 0,14 / 0,37 | |
| Putaran → Maju | 0,36 / 0,85 | 2,27 / 3,13 | HP: termasuk kartu daftar yang memudar |
| Maju → mundur | 8,54 / 9,33 | 6,48 / 10,25 | gerak kamera 2×, bukan lompatan |
| Mundur → Putaran | 0,38 / 0,82 | 2,07 / 3,33 | HP: termasuk kartu yang muncul |
| Maju → putih | 3,71 / 5,87 | 4,07 / 6,04 | layar memutih |
| Putih → mundur | 2,18 / 6,91 | 1,99 / 8,58 | layar kembali dari putih |

### Ukuran unduhan video (KB)
| | Masuk | Putaran | Maju | Mundur | Sampai diam | Semua | Batas sampai diam |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Desktop AV1 | 1356 | 962 | 1996 | 1165 | **2318** | 5479 | 2,5 MB |
| Desktop H.264 | 1266 | 916 | 2232 | 1233 | **2182** | 5648 | 2,5 MB |
| HP AV1 | 506 | 371 | 905 | 561 | **877** | 2344 | 1 MB |
| HP H.264 | 455 | 312 | 1020 | 603 | **767** | 2390 | 1 MB |

Gambar diam menambah ± 195 KB (desktop) atau ± 157 KB (HP) dalam AVIF. SSIM terhadap master: AV1 ≥ 0,990, H.264 ≥ 0,979; teks label terbaca jelas di keduanya pada 100 %.

## Perlu dilihat PM
- **Cleanser terpotong tepi atas layar** di titik tertingginya pada desktop. Ini ada di render: situs menampilkan tinggi video penuh, jadi navbar tidak menutup lebih banyak dari itu. Di layar potret Cleanser utuh.
- **Toner melewati tulisan "Add to ritual"** sesaat di titik tertingginya (`shots/d1280-2-masuk.webp`).
- **WebKit menampilkan video 4–8 tingkat (dari 255) lebih terang** daripada gambar diam. Karena itu awal Masuk dibaurkan 0,3 dtk, tidak dipotong.
- Di WebKit sempat ditemukan video yang mulai beberapa detik terlambat. Sudah diperbaiki: setiap bagian kini dicari ke frame awalnya sebelum tampil (10 putaran ulang, semuanya benar).

## Belum terbukti
- Safari asli, iPhone, iPad, dan Android. WKWebView memakai mesin yang sama dengan Safari, tetapi tidak menguji mode hemat daya atau bilah alamat iOS.
- Inersia trackpad dan layar sentuh sungguhan; di sini disimulasikan. Ini yang paling perlu dirasakan langsung: apakah Maju terpicu saat dimaksud, tidak lebih awal.
- Jaringan nyata yang lambat, dan rasa tempo geraknya.
- WCAG 2.2.2: air bergerak terus tanpa tombol jeda. Reduced motion sudah dihormati.

## Keputusan kecil yang diambil worker
- Mundur memakai berkas sendiri: Maju dibalik, satu dari dua frame, jadi 5 dtk (2× lebih cepat). Memutar video mundur langsung tidak mulus di browser.
- Saat video berpindah keadaan dan pengguna berhenti, letak scroll digeser diam-diam di dalam pin supaya selalu sesuai keadaan. Gambar tidak berubah.
- Pengguna yang terus men-scroll mendapat video dipercepat (maks. 4×). Bila tetap sampai di batas, putih dibaurkan 0,35 dtk; pada scroll ekstrem (9.900 px dalam 2 dtk) baur itu masih berjalan saat pin lepas.
- Modal berada di bawah navbar; navbar tetap terlihat.
- Video mulai diunduh saat pengguna meninggalkan Hero, bukan saat halaman dimuat.
- Di layar potret gambar digeser supaya kartu daftar tidak menutupi batu Cleanser.
- Skrip cek lama `d071-*` dihapus karena menguji section yang sudah tidak ada.
