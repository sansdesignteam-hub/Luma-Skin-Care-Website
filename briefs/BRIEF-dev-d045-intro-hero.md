# Brief Developer: D-045 fondasi web, Intro, dan Hero

| | |
| --- | --- |
| Keputusan | **D-043, D-044, D-045**; tetap D-008, D-030, D-031, D-034, D-040, D-041 |
| Model | Claude Opus 5.5, effort high. Alasan: membangun section berat dari desain yang disetujui, termasuk fondasi |
| Commit dasar | `main` terbaru |
| Branch kerja | `dev-d045-intro-hero` (worktree child dari main) |
| Acuan Hero | `design/references/user/taste-2026-12-09/06-hero-terpilih-terang.png` (desktop dan mobile, versi terang); prototipe `design/f2/r3/hero/` (`desk.html`, `mobile.html`, `hero.css`, `hero.js`), `design/f2/r3/assets/glow.js`, data produk `design/f2/r2/assets/data.js`; navbar dari `design/f2/r2/` (varian Siang); catatan gerak `design/f2/r2/gerak.md` |
| Acuan Intro | Moodboard Layout V4 section 00 di `design/references/figma-2026-12-09/moodboard-style-color-type-layout-v4.txt`, Storyboard Section 00 di `storyboard-v4.2.txt`, gambar papan `/Users/zaimmaulana/Orca/projects/Luma/.share/figma-2026-12-09/moodboard-layout-v4.png` |

Pengguna meminta Intro dan Hero langsung dibangun tanpa mockup per state (D-045). Karena itu keputusan gerak yang tidak ada di acuan kamu ambil sendiri, catat sebagai keputusan kecil di laporan, dan buat mudah diubah.

## Skill
Pakai `/gsap-core`, `/gsap-performance`, `/gsap-scrolltrigger` (D-034). Pakai `antislop-ui` untuk mengecek hasil.

## 1. Fondasi (seperlunya untuk Intro dan Hero)
- Proyek di `web/`: Vite, JavaScript atau TypeScript tanpa framework UI kecuali ada alasan kuat, GSAP. Tulis alasan pilihannya.
- Token dari style guide (`design/references/figma-2026-12-09/style-guide-variables.txt`), dengan tiga token Serum yang dikoreksi (Q-14): highlight #906074, reveal #946D80, ink #70465E.
- Font dihosting sendiri dan di-subset: Marcellus, Instrument Serif italic, Inter (D-030). Hindari pergeseran layout saat font dimuat.
- Struktur yang siap menerima section berikutnya (11 section, D-035). Section lain cukup berupa penanda kosong.
- `npm run build`, `npm run preview`, dan cara menjalankan `scripts/lighthouse-median.sh` pada build lokal, ditulis di `web/README.md`.

## 2. Intro
- Buka ketiga situs acuan (Bright Biotech, True Kind, Duyu) dan catat yang dipinjam per situs: interaksi, waktu, cara selesai. Catatan moodboard: mulai dari identitas, bukan layar loading; hanya logomark, tanpa wordmark atau copy; espresso ke Warm Ivory; ± 1,8 dtk; bisa dilewati; progres preload jujur.
- Aset utama video logo kaca bening dari 3D Designer (sedang dibuat). Sampai video datang, pakai still sementara `/Users/zaimmaulana/orca/workspaces/Luma/3d/reports/d036/stills/` (bahan A), dan buat titik pemasangan video yang mudah diganti (AV1 + H.264, poster, frame akhir di Warm Ivory).
- Wajib: tombol lewati yang bisa dijangkau keyboard; `prefers-reduced-motion` dan kunjungan ulang langsung ke Hero; Intro tidak boleh menahan halaman lebih lama dari yang diperlukan, dan progresnya mengikuti pemuatan aset Hero yang sebenarnya.
- Perpindahan Intro ke Hero: logo mengecil ke posisi logo navbar dan Hero muncul (lihat `gerak.md` varian Siang/Malam untuk gagasan). Usulkan sendiri bentuk akhirnya.

## 3. Hero
- Bangun ulang versi terang dari prototipe r3 dengan kualitas produksi: judul Marcellus yang ditembus botol, glow halus (D-042: tidak ada lompatan luminans lebih dari 2 tingkat antarpiksel; pakai pendekatan dither di `glow.js` atau yang setara), pemilih empat produk di dok bawah dengan panah, CTA "Meet the …".
- **Tambahkan navbar** (D-043): logo, The ritual, Collection, About, dan pil "Add to ritual" (D-040; belum ada keranjang, jadi beri perilaku yang jujur, mis. menggulir ke Collection). Versi mobile memakai tombol menu seperti di acuan.
- Berganti produk: klik dok, panah, tombol panah keyboard, geser di HP. Tidak berganti otomatis. Usulkan gerak berdasarkan `gerak.md`; botol lama keluar ke bawah, botol baru naik, judul berganti per baris, warna glow berganti ke warna produk.
- Copy dari `context/copy.md` dan `design/f2/r3/hero/hero.js`. Cleanser dan Serum sudah ada; Toner dan Moisturizer sedang ditulis Strategy, jadi pakai penanda `TODO copy` yang jelas sampai PM mengirim teksnya.
- Render produk: pakai `design/f2/r3/assets/*-low.webp` untuk Cleanser dan Serum; untuk Toner dan Moisturizer pakai render sementara dari `design/f2/r2/` atau `design/f2/assets/render/`. 3D Designer sedang membuat render final keempatnya dengan `manifest.json` (titik alas dan skala); buat pemasangan gambar yang mengikuti manifest itu.
- Gambar produk Hero adalah kandidat LCP: muat dengan prioritas, ukuran tetap (tanpa CLS), AVIF/WebP.

## Di luar lingkup
Section lain, Ritual Studio, checkout, deploy, mengubah file di `design/` atau `context/`.

## Uji di
1440×900, 1280×800, 768×1024, 390×844, 375×667; Chrome dan Safari desktop.

## Cek wajib sebelum lapor
- [ ] `npm run build` lulus, tanpa error console.
- [ ] Lighthouse median 3 run, mobile dan desktop, pada build lokal: Performance ≥ 90, Accessibility 100, Best Practices 100, LCP ≤ 2,5 s, TBT ≤ 200 ms, CLS ≤ 0,05 (`context/brief.md` §4). Ukur dengan Intro aktif dan dengan Intro dilewati; jika Intro membuat LCP gagal, laporkan angkanya dan usulkan jalan keluar, jangan diam-diam mematikan Intro.
- [ ] JS awal ≤ 200 KB gzip.
- [ ] Keyboard: Intro bisa dilewati, dok produk bisa dipakai dengan Tab dan panah, fokus terlihat.
- [ ] Screenshot tiap viewport dibandingkan dengan acuan Hero terpilih, berdampingan.

## Bukti: `reports/d045-dev/`
Screenshot per viewport (Intro awal, Intro akhir, Hero empat produk), rekaman layar pendek atau urutan frame perpindahan, hasil Lighthouse, catatan situs acuan Intro, keputusan kecil, **hal yang belum terbukti**.

## Batasan git
Commit kecil: `feat(web): D-045 …` + Co-Authored-By sesuai model. Jangan merge ke `main`/`dev`, jangan push, jangan deploy. Pertanyaan lewat `ask`; jangan menebak.
