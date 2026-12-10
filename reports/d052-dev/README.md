# D-052 navbar, D-053 judul Moisturizer, klip 9:16 tanpa banding

Cabang `dev-d045-intro-hero`. Semua cek dijalankan pada build produksi (`npm run build`, preview di port 4176), Chromium headless.

## Commit

| Commit | Isi |
|---|---|
| `7198f14` | feat(web): D-052 navbar minimalis |
| `90704f3` | fix(web): D-053 judul Moisturizer dengan spasi kata biasa |
| `0b11ac3` | fix(web): D-046 sambungan klip Intro tanpa frame kosong |
| `b9dcc55` | feat(web): D-046 klip 9:16 tanpa banding (3d@9d8f2fd) |

## D-052 navbar

- Desktop: di kiri ada tiga tautan teks Inter 14 px (The ritual, Collection, About). Logo Luma Beauté ada tepat di tengah halaman (grid `1fr auto 1fr`). Di kanan ada tautan teks "Add to ritual" (tujuan sama dengan D-040, `#collection`) dan ikon menu tiga garis dengan garis 1,2 px. Navbar tidak memakai latar, garis, atau pil.
- HP: logo di tengah dan ikon menu di kanan. Tautan dan Add to ritual ada di dalam menu.
- Menu memakai panel kertas polos dengan satu bayangan untuk memisahkannya dari Hero. Esc menutup menu dan mengembalikan fokus ke tombol menu. Selama menu terbuka, fokus terjebak di dalam panel dan `main` dibuat inert.
- Margin kiri dan kanan navbar sama dengan grid Hero (`--pad`). Hasil ukur: selisih margin 0 dan pusat logo tepat di tengah di kelima viewport (`ukuran.json`).
- Tinggi navbar 44 px di HP (top 12) dan 48 px di desktop (top 24), satu baris.
- Jarak bawah navbar ke tinta judul Hero, diukur dari piksel, per produk:

| Viewport | Jarak (px) | Batas |
|---|---|---|
| 1440x900 | 96,5–111 | 64 |
| 1280x800 | 76,5–91,5 | 64 |
| 768x1024 | 67–68,5 | 40 |
| 390x844 | 45,5–47 | 40 |
| 375x667 | 44–46 | 40 |

- Konten Hero tidak keluar layar dan tidak menabrak dok, navbar, atau logo di 5 viewport × 4 produk.
- Untuk itu ada dua penyesuaian. Padding atas panel HP kini minimal 92 px; tanpa itu jarak di 375x667 hanya 25–27 px. Botol Cleanser di desktop diturunkan 50 px desain karena pompanya menabrak logo yang kini berada di tengah.
- Kontras teks navbar paling rendah 12,29:1 di keempat produk (persentil ke-5 piksel latar), jauh di atas AA 4,5:1.
- Intro berakhir dengan wordmark besar di tengah yang naik bersama kedua belahan dan membuka ke logo navbar di posisi yang sama. Frame 3d dan 3e di `intro/` menunjukkan navbar normal.
- Keputusan kecil yang saya ambil sendiri:
  - Logo tetap utuh (tanda + wordmark).
  - Urutan Tab dari kiri ke kanan: tautan, logo, Add to ritual, menu.
  - Target sentuh tombol menu 44×44.

## D-053 judul Moisturizer

- Baris judul Moisturizer kini satu frasa dengan spasi kata biasa, berpusat di jar (`gaps: [0, 0]`, `.row.one`), tanpa celah tengah dan tanpa justify.
- Celah buatan hanya muncul di Moisturizer. Jar-nya berada di bawah judul, jadi celah itu kosong.
- Di Cleanser, Toner, dan Serum celah itu terisi botol yang menembus judul, jadi saya tidak mengubahnya.
- Judul tidak bertabrakan dengan navbar atau dok di kelima viewport (`cek-navbar.txt`). Lembar perbandingan keempat produk per viewport ada di `judul-<viewport>.png`.
- Belum terbukti: jar Moisturizer tidak menembus judulnya, sama seperti sebelumnya, jadi efek "ditembus" tidak tampak pada produk ini.

## Klip 9:16 (3d@9d8f2fd)

- Ada enam file `*-mobile-*` dari commit 3d@9d8f2fd, dan sha256 tiap file cocok dengan oid LFS. Lima file berubah; `exit-mobile-h264` identik dengan sebelumnya.
- Angka KB di `media.ts`:
  - AV1: 197 + 506 + 87 KiB
  - H.264: 329 + 412 + 224 KiB
  - Satuannya KiB, jadi sama dengan 202/518/89 dan 337/422/230 KB di pesan 3D.
- Sambungan Masuk ke Putar di 390x844 diukur di file. Selisih frame terakhir ke frame pertama 1,52, sedangkan langkah antarframe normal 1,67–1,69, jadi tidak ada lompatan.
- Saat mengecek, saya menemukan satu frame tanpa logo sekitar 17 ms setelah sambungan, pada kira-kira 7 dari 24 run potret. Klip lama juga menunjukkannya, jadi penyebabnya bukan klip baru.
- Perbaikannya ada di `0b11ac3`: klip lama tetap terlihat di bawah sampai klip baru menyajikan frame. Setelah perbaikan, 20/20 run di 5 viewport bersih (`klip-9x16/cek-sambungan.txt`).
- LCP tetap gambar Serum (`serum-443.avif`). Di Slow 4G: 1988 ms di 390x844 dan 1968 ms di 375x667 (`klip-9x16/durasi-slow4g.txt`).

## Cek

- `cek-navbar.txt` 41/41 lulus. Isinya:
  - Posisi logo dan margin, jarak navbar ke judul, tabrakan, dan kontras.
  - Menu: buka, trap, Esc, dan target 44 px.
  - Console bersih.
- `cek-keyboard.txt` 21/21 lulus. Isinya urutan Tab navbar desktop, trap menu desktop dan HP, dok, dan Intro.
- Cek dok D-051 61/61 lulus di build ini.
- `cek-kasus-intro.txt` 10/10 kasus selesai, termasuk aset gagal, JS gagal, AV1 diblokir, dan semua klip gagal.
- Durasi Intro 6,84–7,03 dtk sejak navigasi (`intro/durasi.txt`).

Lighthouse, median 3 run (`lighthouse/ringkasan.txt`, mentah di `lighthouse/raw/`):

| Kasus | Perf | A11y | BP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|
| Intro aktif, mobile | 100 | 100 | 100 | 1,5 s | 0 ms | 0 |
| Intro aktif, desktop | 100 | 100 | 100 | 0,35 s | 0 ms | 0 |
| Intro dilewati, mobile | 100 | 100 | 100 | 1,51 s | 0 ms | 0 |
| Intro dilewati, desktop | 100 | 100 | 100 | 0,35 s | 0 ms | 0 |

Elemen LCP di semua kasus adalah gambar Serum.

## Isi folder

- Navbar dan Hero:
  - `hero-<viewport>-<produk>.png` (5 viewport × 4 produk)
  - `navbar-<viewport>.png`, `menu-<viewport>.png`
  - `keadaan-*` (hover tautan, fokus menu)
- `judul-<viewport>.png`: lembar judul keempat produk.
- `intro/`: frame Intro di 5 viewport, ditambah `lembar-1440x900.png` dan `lembar-390x844.png`.
- `klip-9x16/`: sambungan dan durasi Slow 4G.
- `ukuran.json`: angka mentah posisi, jarak, dan kontras.

## Belum terbukti

- Safari dan iOS, serta perangkat nyata. Semua cek di sini memakai Chromium headless.
- Efek ditembus pada Moisturizer (lihat D-053).
