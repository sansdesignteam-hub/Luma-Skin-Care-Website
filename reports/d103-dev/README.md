# Laporan D-103 dan D-104: putaran feedback formula dan Human moment

Peran: Developer · Model: Opus 5.5 · Branch: `MZaimM/dev-d103-feedback-moment` (dasar `c3890bf`) · Tanggal: 2026-12-14

## Ringkasan
Keempat poin selesai dan lulus cek di Chrome. Begitu video mencapai cahaya, latar meleleh ke latar Human moment dan kalimatnya muncul sendiri: layar kosong turun dari ± 4 dtk menjadi paling lama ± 0,17 dtk. Safari dan iPhone asli belum diuji.

## Per poin
| Poin | Penyebab | Perubahan | File (`web/src/`) | Status |
| --- | --- | --- | --- | --- |
| (1) Sambungan formula → Human | Human moment baru mulai setelah pin formula lepas. Sesudah video habis, pengguna harus menggulir lagi hampir satu layar yang kosong. | Panggung Human berada di balik panggung formula dan muncul dengan waktu, 0,45 dtk sebelum video habis. Baris kalimat muncul satu per satu. Scroll berikutnya langsung menggerakkan foto. Scroll naik membalik semuanya. Latar #F8F1E7 dibuat lebih tinggi dari layar supaya dasar layar tetap satu warna saat bilah browser mengecil. | `story/{plan,story,video,human}.ts`, `styles/human.css` | selesai |
| (2) Gerak HP dan tablet tegak | Foto menghindar ke samping lalu melompat cepat melewati kalimat. | Foto dan tekstur naik lurus dengan kecepatan tetap, dan melembut ke warna latar hanya saat di belakang huruf. Desktop lanskap tidak berubah. | `story/human.ts` | selesai |
| (3) Daftar formula HP | Tidak ada gambar di daftar. | Gambar bulat 38 px dengan jarak 12 px, dipotong dari tekstur produk yang sama dengan modal. | `markup/story.ts`, `styles/story.css`, `story/modal.ts` | selesai |
| (4) Ajakan di atas potret (D-104) | Belum ada. | Label, judul, kalimat, dan tombol bulat "Open the studio" muncul berurutan setelah potret penuh, dan bisa dibalik. | `markup/human.ts`, `story/{human-data,human}.ts`, `styles/human.css` | selesai, tujuan tombol masih `#collection` |

Tujuan tombol ada di satu konstanta: `STUDIO_HREF` di `web/src/story/human-data.ts`. Worker D-105 cukup mengubah itu.

## Angka sambungan
Diukur dari rekaman layar, dihitung dari akhir video (`strip-sebelum.json`, `strip-sesudah.json`).

| | Desktop sebelum | Desktop sesudah | HP sebelum | HP sesudah | Target |
| --- | --- | --- | --- | --- | --- |
| Layar kosong | 4083 ms | 0–150 ms | 4350 ms | 167 ms | ≤ 300 ms |
| Baris pertama terlihat | 4183 ms | 189 ms | 4417 ms | 196 ms | ≤ 300 ms |
| Kalimat utuh | 6133 ms | 937 ms | 6083 ms | 979 ms | ± 1–1,2 dtk |

Layar kosong desktop berasal dari dua rekaman (150 dan 0 ms). Strip yang disertakan adalah yang 0 ms. Rekamannya melewatkan beberapa frame sekitar 134–367 ms, jadi pegang angka 150 ms.

Angka "sebelum" mencakup jeda 1,5 dtk yang dibuat skrip sebelum menggulir lagi, untuk meniru pengguna yang mengira halamannya habis. Tanpa jeda itu, layar kosongnya masih ± 2,6–2,9 dtk.

## Hasil cek
| Cek | Hasil | Target |
| --- | --- | --- |
| Build | lulus | lulus |
| Lighthouse | tidak dijalankan (D-055) | tidak diminta |
| `d103-check` (baru) | 53 / 53 | semua |
| `d098-check` | 68 / 68 ¹ | semua |
| `d092-check` | 72 / 72 ¹ | semua |
| `d099-check` | 55 / 55 ¹ | semua |
| `d074-check` | 10 / 10, 0 galat ¹ | semua |
| Console Chrome | 0 galat | 0 |
| Frame di sambungan, CPU 4× | median 16,7 ms, p95 16,8 ms, terlama 16,8 ms (desktop dan HP) | p95 ≤ 20 ms |

¹ **Tidak diulang sesudah perubahan terakhir**, sesuai arahan PM. Perubahan terakhir hanya dua baris: titik awal Human moment saat letak scroll dirapikan di frame yang sama (`story.ts`), dan tekstur HP dibuat lebih lembut di belakang huruf (`human.ts`). Sesudah itu yang dijalankan: build, `d103-check`, kontras 390×844, dan gambar HP serta tablet. Strip sambungan serta kontras lima viewport lain juga berasal dari sebelum perubahan itu.

Satu kali `d098-check` dijalankan lebih awal mencatat satu frame 50 ms di HP dengan CPU 4×. Saat dijalankan lagi, hal itu tidak muncul.

`d103-check` mencakup satu dorongan, bolak-balik di sambungan, scroll sangat cepat, usapan jari, PageDown, muat ulang di sambungan, perubahan tinggi layar, warna dasar layar, gerak HP, daftar di 390, 375, dan 360 px, modal dari daftar, reduced motion, video gagal, dan save-data.

### Kontras terendah, diukur dari piksel sepanjang scroll
| | 1440×900 | 1280×800 | 1920×1080 | 390×844 | 375×667 | 768×1024 |
| --- | --- | --- | --- | --- | --- | --- |
| Kalimat utama | 12,29 | 12,29 | 12,29 | 5,29 | 5,25 | 5,88 |
| Teks ajakan | 5,60 | 5,61 | 5,63 | 7,61 | 6,44 | 6,71 |
| Navbar | 4,00 | 3,88 | 4,31 | 6,17 | 4,09 | 6,36 |

- Semua teks ajakan ≥ 4,5. Kalimat utama juga ≥ 4,5 selagi foto lewat di belakangnya.
- **Navbar turun di bawah 4,5 pada satu jendela pendek**, ± 0,05–0,1 layar scroll, saat gradasi krem Collection sampai di navbar dan warnanya berganti. Terendah 3,88 ("About", 1280×800).
- Dengan reduced motion, teks ajakan ≥ 4,5 di keenam viewport (terendah 4,52 di 375×667).

### Gerak HP dan daftar
- Geser mendatar 0 px dan kecepatan terbesar dibanding terkecil 1 : 1 di 390, 375, dan 768 px. Paling banyak satu foto dan satu tekstur di belakang kalimat.
- Semua nama produk satu baris di 390, 375, dan 360 px, dengan baris ≥ 44 px. Tinggi kartu turun 3 px: 243 → 240 (390), 195 → 192 (375), 219 → 216 (360).

### Berat (gzip)
| | Sebelum | Sesudah | Selisih |
| --- | --- | --- | --- |
| JS | 76,29 KB | 77,32 KB | +1,03 KB |
| CSS | 10,91 KB | 11,66 KB | +0,75 KB |
| HTML | 10,34 KB | 10,62 KB | +0,28 KB |
| Gambar | | 4 gambar bulat, 15,7 KB | hanya dimuat di layar tegak |

## Gambar
- Sambungan: `strip-sebelum-{d1440,p390}.webp` dan `strip-sesudah-{d1440,p390}.webp`.
- Semua tahap per viewport: `lembar-{d1440,d1280,d1920,t768,p390,p375}.webp`. Ukuran penuhnya ada di `shots/`.
- Jalur cadangan: `lembar-cadangan.webp` (reduced motion, video gagal, save-data).

## Cek lama yang diubah karena perilakunya memang berubah
1. `d092-check`, "putih: pin masih terpasang, letak scroll dekat akhir" → letak scroll di awal Human moment dan kalimat tampil.
2. `d092-check`, "scroll berikutnya melepas pin" → scroll berikutnya menggerakkan Human moment.
3. `d092-check`, batas pin lepas 5 → 6,2 layar.
4. `d098-check`, titik awal uji t = 0,1 / 0,2 / 0,3 / 0,5 → 1, karena kalimat kini sudah utuh di t = 1.
5. `d098-check`, "tidak ada elemen fokus di section" → tombol ajakan hanya bisa difokus saat potret penuh.
6. `d098-contrast`, ditambah teks ajakan, warna teks dibaca dari halaman, mulai dari t = 1.

## Belum terbukti
- **Safari dan iPhone asli.** WebKit tidak tersedia untuk diuji di mesin ini. Yang perlu dilihat pengguna di iPhone: bilah browser yang mengecil saat scroll, sambungan dengan inersia jari, dan potret sampai dasar layar.
- **Inersia trackpad sungguhan.** Sesudah pengguna berhenti, halaman merapikan letak scroll tanpa perubahan gambar. Di Chrome dengan scroll buatan ini tidak terlihat.
- **HP Android kelas bawah.** Hanya diuji dengan CPU diperlambat 4×.

## Keputusan kecil yang diambil worker
- Titik awal Human moment mengikuti letak scroll pengguna saat cahaya tercapai, lalu dirapikan ke letak bakunya setelah diam 0,3 dtk. Scroll tidak dikunci.
- Panjang pin formula 5 → 6,2 layar. Tambahannya tertutup Human moment, jadi tidak terasa sebagai scroll kosong.
- Tablet tegak memakai gerak yang sama dengan HP.
- Pelembutan foto memakai opacity (foto 33 %, tekstur 42 %), tanpa blur atau bayangan.
- Teks ajakan dan warna navbar berubah dengan waktu, bukan mengikuti scroll. Navbar menjadi putih di atas potret penuh.
- Potret digelapkan di sisi teks: kanan di desktop, kiri bawah di HP dan tablet. Di HP pendek potongan foto digeser ke atas supaya label botol tetap terlihat.
- Garis pemisah daftar formula dimulai dari tepi nama, bukan dari gambar.
- Muat ulang tidak lagi menjalankan tautan lama di alamat, misalnya `#boxes`. Sebelumnya pengguna terlempar ke section itu walau sudah menggulir jauh.
- Poin (1), (2), dan (4) berada dalam satu commit karena memakai mesin yang sama di `human.ts`. Memisahkannya akan menghasilkan commit yang rusak.

## Menjalankan di lokal
```
cd web && npm ci && npm run build && npm run preview
node scripts/d103-check.mjs <folder-keluaran>
```
Buka `http://localhost:4173/?intro=0`, klik "The ritual", lalu gulir sekali.
