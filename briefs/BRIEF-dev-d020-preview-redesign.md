# Brief Developer: D-020 Redesign halaman preview 3D

| | |
| --- | --- |
| Keputusan | **D-020** (`context/decisions.md`) |
| Model | Claude Opus 5.5, effort high. Alasan: desain ulang UI + motion dari halaman yang sudah ada, lintas file. |
| Commit dasar | `3d@ebb4c79` |
| Branch kerja | `zaim/dev-d020-preview-redesign` (worktree child) |
| Acuan | Halaman saat ini `design/3d/preview/` (screenshot di `reports/d016/*/pages/`), identitas brand Handover V7 (PDF hal. 1 dan 18) |

## Tujuan
Pengguna menilai halaman preview "masih slop": terasa seperti dashboard generik buatan AI. Desain ulang agar terasa dibuat desainer untuk brand Luma Beauté, tetap berfungsi sebagai alat review 3D vs referensi, dan layak ditunjukkan sebagai karya portofolio. Hasil akhir diserahkan ke pengguna sebagai **satu file `.html`**.

## Skill yang wajib dibaca dan diterapkan
Baca `SKILL.md` dan referensi yang relevan dari folder `~/.claude/skills/<nama>/` (jika tidak muncul di daftar skill-mu, baca file-nya langsung):
- `design-taste-frontend` (termasuk `references/gate.md`, `motion.md`, `system.md`, `perf.md`)
- `antislop` (inti) dan `antislop-ui`. Mode: terapkan penuh. Jangan bertanya ke pengguna soal mode; pertanyaan ke PM lewat `ask`.
- `frontend-design`
- `gsap-core`, `gsap-performance`, `cinematic-gsap-lenis-motion-system`

Catat di laporan aturan mana dari tiap skill yang dipakai dan bagaimana hasil "finish gate"/checker-nya.

## Yang harus tetap ada (fungsi)
Empat produk dengan pemilih produk; Orbit view; Compare (side by side, overlay, wipe + slider); 10 preset sudut + 4 detail (+ preset D-013 Cleanser); latar (Warm Ivory, putih, Rose Clay, Espresso Plum); toggle pompa (Cleanser) dan skala label (Toner); Parts; Reset camera; Measure FPS; panel Known differences, Validation status, Assumed sizes; label "Concept preview / not measured geometry"; URL `?product=`. Teks UI bahasa Inggris. Isi catatan diambil dari `products.js`, jangan ditulis ulang maknanya.

## Arsitektur yang dihormati
- **D-019 berjalan paralel** di branch `3d` oleh worker 3D. Jangan ubah render inti: material/shader, `looks.js`, pemuatan GLB, matematika kamera preset, GLB, dan aset referensi. Pindahkan kode UI ke modul baru (mis. `ui.js`, `motion.js`) dan buat diff di `app.js` sekecil mungkin (sambungan/hook), supaya PM bisa me-merge kedua branch.
- Brand: warna token dari Handover V7 hal. 18, EB Garamond + Inter. Logo dari `assets/brand/luma-logo.svg`, jangan digambar ulang.
- Script eksternal hanya dari cdnjs.cloudflare.com, cdn.jsdelivr.net/npm, atau unpkg.com dengan versi pasti (three@0.170.0 tetap). Font dari Google Fonts.

## Motion (GSAP + Lenis)
- Masuk halaman dan pergantian produk/mode boleh sinematik, tetapi alat review harus tetap cepat dipakai: interaksi berulang (preset, toggle) ≤ 300 ms dan tidak menghalangi input.
- Hanya animasikan transform/opacity; tidak ada render WebGL ekstra saat diam; motion tidak boleh menurunkan FPS orbit di bawah 50.
- Lenis tidak boleh mengganggu drag/zoom kanvas 3D (scroll di kanvas = zoom model).
- `prefers-reduced-motion`: motion dimatikan atau diganti fade singkat.

## Di luar lingkup
Model 3D, material, kualitas render, isi data produk, `design/references/`, kode `web/`.

## Cek wajib sebelum lapor
- [ ] 1440×900, 1280×800, 390×844: 0 error console, tanpa scroll horizontal, semua fungsi di atas bekerja untuk keempat produk.
- [ ] FPS orbit ≥ 50 di Chrome desktop dengan motion aktif; tidak ada shader baru saat interaksi.
- [ ] Keyboard bisa menjangkau semua kontrol, fokus terlihat, kontras teks AA, reduced motion dihormati.
- [ ] File tunggal: skrip `design/3d/tools/build_single_html.(py|mjs)` membuat satu `.html` mandiri dari folder preview (semua JS/CSS/gambar/GLB inline; GLB boleh gzip + `DecompressionStream`), output ke `dist/luma-3d-preview.html` (gitignored). File harus jalan dengan dibuka langsung (`file://`, double-click) di Chrome dan Safari desktop untuk keempat produk. Catat ukurannya (target ≤ 15 MB).

## Bukti: `reports/d020/`
Screenshot sebelum/sesudah di 1440 dan 390 (orbit, compare, tiap produk), rekaman atau rangkaian frame motion masuk halaman dan ganti produk, angka cek, README (template laporan) dengan "Belum terbukti" dan keputusan kecil.

## Batasan git
Commit kecil: `feat(preview): D-020 …` + `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Jangan merge ke `main`/`dev`/`3d`, jangan push, jangan publikasi. Tanya PM lewat `ask` jika ragu.
