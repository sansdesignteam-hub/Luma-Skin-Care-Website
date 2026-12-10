# Brief Developer: D-046 Intro dibangun ulang

| | |
| --- | --- |
| Keputusan | **D-046** (memperbarui D-044); tetap D-030, D-035, D-041, D-045 |
| Model | Claude Opus 5.5, effort high. Alasan: urutan gerak berlapis yang menyambung ke Hero, dengan anggaran performa |
| Commit dasar | `dev-d045-intro-hero` terbaru (`d73c294`) |
| Branch kerja | `dev-d045-intro-hero` (lanjutkan di worktree yang sama) |
| Acuan | Gambar di `/Users/zaimmaulana/Orca/projects/Luma/design/references/user/intro-2026-12-10/` (01–05), situs https://www.brightbiotech.co.uk/ , https://duyucare.dops.agency/ , https://truekindskincare.com/ |

Pengguna menulis alur Intro sendiri (D-046). Ganti alur D-045 dengan alur ini. Hero tidak berubah.

## Alur
**1. Loading** (latar Espresso Plum #3D272B polos)
- Logo kaca 3D naik dari bawah ke tengah sambil berputar, lalu terus berputar pelan di tengah (`01`).
- Layout empat sudut seperti Duyu (`02`): kiri atas wordmark Luma Beauté (dari `src/markup/logo.ts`); kanan atas angka persentase besar, Instrument Serif italic, naik dari 0% ke 100%; kiri bawah dan kanan bawah kalimat pendek dua baris. Warna teks Warm Ivory.
- Persentase tetap jujur: mengikuti pemuatan aset Hero yang sebenarnya, dengan durasi minimum supaya tidak melompat ke 100%. Usulkan angkanya.

**2. Setelah 100%**
- Logo 3D naik cepat sampai keluar dari atas layar. Teks sudut dan persentase keluar.
- Wordmark Luma muncul di tengah, besar, Warm Ivory di atas Espresso (`03`).

**3. Membuka**
- Garis tipis vertikal tergambar di tengah layar, membelah layar dan wordmark (`04`).
- Kedua belahan bergeser ke atas dengan kecepatan berbeda, membawa potongan wordmark masing-masing, dan Hero terang terlihat di bawahnya (`05`). Pada akhir gerak, navbar dan Hero dalam keadaan normal.

## Aset logo 3D
3D Designer sedang membuat tiga klip baru: masuk, putar (loop), dan keluar, di latar #3D272B polos. Sampai klip datang, buat titik pemasangan yang mudah diganti dan pakai pengganti sementara (misalnya still kaca D-036 atau frame video D-045 yang digerakkan dengan transform). PM akan mengirim path klip setelah siap.

## Tetap wajib
- Tombol lewati yang bisa dijangkau keyboard dan Esc; `prefers-reduced-motion` dan kunjungan ulang langsung ke Hero; video gagal atau macet → lanjut ke Hero.
- Hero tidak menunggu Intro: gambar Serum tetap elemen LCP dan dimuat dengan prioritas.
- Skill: `/gsap-core`, `/gsap-performance`, `antislop-ui`.

## Copy
Kalimat dua sudut bawah sedang ditulis Strategy. Pakai penanda `TODO copy` sampai PM mengirim teksnya.

## Uji di
1440×900, 1280×800, 768×1024, 390×844, 375×667; Chrome dan Safari desktop.

## Cek wajib sebelum lapor
- [ ] `npm run build` lulus, tanpa error console.
- [ ] Lighthouse median 3 run, mobile dan desktop, Intro aktif dan dilewati: Performance ≥ 90, Accessibility 100, Best Practices 100, LCP ≤ 2,5 s, TBT ≤ 200 ms, CLS ≤ 0,05. JS awal ≤ 200 KB gzip.
- [ ] Keyboard: Intro bisa dilewati, fokus terlihat.
- [ ] Urutan frame tiap tahap di 1440×900 dan 390×844, berdampingan dengan acuan 01–05.

## Bukti: `reports/d046-dev/`
Urutan frame, durasi tiap tahap (minimum dan saat jaringan lambat, misalnya Slow 4G), Lighthouse, keputusan kecil, **hal yang belum terbukti**.

## Batasan git
Commit kecil: `feat(web): D-046 …` + Co-Authored-By sesuai model. Jangan merge, push, atau deploy. Pertanyaan lewat `ask`.
