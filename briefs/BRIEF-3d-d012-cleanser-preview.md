# Brief 3D: D-012 Halaman preview 3D, tahap 1 Cleanser

| | |
| --- | --- |
| Keputusan | **D-012** (`context/decisions.md`) |
| Model | Claude Fable 5.2, effort high. Alasan: realisme 3D dan material kaca (baris "Paling berat" di standar §2). |
| Commit dasar | `main@4e1054e (brief ini); sha penuh: `git log -1 --format=%H main`` |
| Branch kerja | `3d` (worktree peran 3D Designer) |
| Acuan | `design/references/LUMA-Developer-Handover-V7/` (baca `START-HERE.txt` dan PDF V7, terutama hal. 2–5, 18–20) |

## Tujuan
Pengguna ingin melihat apakah model 3D Cleanser **sama detailnya dengan referensi**. Hasilnya adalah satu halaman preview yang bisa dibuka di browser, dengan model 3D yang bisa diputar dan mode banding terhadap gambar referensi. Halaman ini prototipe untuk review, bukan bagian website `web/`. Strukturnya harus siap menampung empat produk, tetapi hanya Cleanser yang dikerjakan sekarang.

## Arsitektur yang wajib dihormati
- D-002/D-003: proyek konsep portofolio, produk skincare Luma (Purifying Gel Cleanser 120 mL, LM-CL-120, Rose Clay #C77E73).
- D-006/D-011: identitas mengacu Handover V7. Front master `01-Cleanser/01-Cleanser-Product-Master.png` (0°) adalah **satu-satunya** acuan tampilan. Sudut 045–315° adalah komposit proyeksi 2D, bukan foto putar; top/bottom adalah konsep AI.
- Label: pakai `03-Label-Artwork-V4/Cleanser-V4-UV-Transparent.png` (3600×2100) atau SVG outlined **apa adanya**. Pemetaan silindris kontinu, depan di U = 0,25, belakang di U = 0,75, seam di U = 0/1. Jangan mirror, regenerate, menggeser panel, atau menyalin teks dari foto.
- Material (PDF hal. 3, 19): pompa warm ivory membulat dengan actuator melengkung dan arah nozzle sesuai master; kaca rose frosted (roughness, transmission, mikrotekstur realistis, bukan plastik mengilap atau abu-abu keruh); gel translusen sebagai mesh terpisah dengan meniskus halus; ketebalan dasar kaca terlihat; dip tube.

## Di luar lingkup
- Toner, serum, moisturizer (cukup slot "segera" di pemilih produk).
- Kode `web/`, copy website, deploy, dan turntable 72 frame.
- Mengubah file di `design/references/`.

## 1. Model 3D Cleanser
**Sekarang:** belum ada model. Tidak ada ukuran fisik terukur.
**Target:** model dibuat di Blender 5.3 (`/Applications/Blender.app/Contents/MacOS/Blender`, boleh headless lewat skrip Python), diekspor ke GLB untuk web. Siluet cocok dengan master 0° (1024×1536). Ukuran fisik diasumsikan dari volume 120 mL dan proporsi master; catat semua asumsi ukuran (tinggi, diameter, tebal dinding, tebal dasar) di laporan. Simpan sumber (`.blend` dan skrip) di `design/3d/cleanser/`. GLB untuk web ≤ 3 MB.

## 2. Halaman preview
Lokasi: `design/3d/preview/index.html` dengan file pendukung di folder yang sama (path relatif, tanpa server khusus; harus jalan dari `npx serve` atau server statis apa pun).
- **Viewer:** three.js versi pasti (pin, mis. `three@0.170.0`) lewat `cdn.jsdelivr.net/npm/` atau `cdnjs`; orbit, zoom, pencahayaan studio terkendali yang mendekati master, latar Warm Ivory #F8F1E7 dan satu latar berwarna (glass harus diuji di latar berwarna, PDF hal. 19).
- **Mode banding (inti):** 10 preset kamera 0°, 45°, 90°, 135°, 180°, 225°, 270°, 315°, top, bottom. Tiap preset menampilkan render 3D di samping gambar referensinya, plus mode overlay dengan slider opacity atau wipe agar siluet dan posisi label bisa dicek. Kamera dan framing preset dicocokkan dengan gambar referensi.
- **Detail:** banding 4 detail crop (closure, shoulder/rim, label & surface, glass base) dengan close-up 3D.
- **Pemilih produk:** Cleanser aktif; Toner, Serum, Moisturizer tampil nonaktif ("segera").
- **Catatan selisih:** panel singkat di halaman berisi selisih yang diketahui terhadap referensi dan status validasi (mis. geometri tidak terukur, QR belum di-scan).
- **Aset referensi:** salinan WebP terkompresi di folder preview (jangan rujuk langsung ke `design/references/`). Total folder preview ≤ 15 MB.
- **Syarat publikasi** (halaman akan dipublikasikan PM sebagai halaman privat): script eksternal hanya dari cdnjs.cloudflare.com, cdn.jsdelivr.net/npm, atau unpkg.com dengan versi pasti; font hanya dari Google Fonts (EB Garamond + Inter); semua lainnya lokal. `<title>` 2–4 kata. Warna sebagai token di `:root`. Layout jalan di 390 px tanpa scroll horizontal (gutter 16 px) dan di 1440 px.
- Teks UI dalam bahasa Inggris. Beri label kecil "Concept preview / not measured geometry".

## Cek wajib sebelum lapor
- [ ] Halaman terbuka tanpa error console di Chrome desktop (1440×900) dan viewport 390×844.
- [ ] Semua 10 preset dan 4 detail berfungsi.
- [ ] Label tampil benar: depan di U = 0,25, tidak mirror, tidak meregang.
- [ ] Ukuran GLB dan total folder preview dicatat (target ≤ 3 MB dan ≤ 15 MB).
- [ ] Waktu muat dan FPS kasar di Chrome desktop dicatat (target ≥ 50 FPS saat orbit).

## Bukti: `reports/d012/`
- Contact sheet: render 3D vs referensi untuk 10 sudut dan 4 detail (gambar, boleh WebP/PNG).
- Screenshot halaman di 1440 dan 390.
- `README.md` mengikuti `reports/REPORT-template.md`: asumsi ukuran, selisih per sudut (siluet, pompa, label, warna kaca, gel), hasil cek, **belum terbukti** (Safari, perangkat nyata, scan QR, ukuran fisik), dan keputusan kecil yang diambil.

## Batasan git
- Kerja di branch `3d`. Commit kecil: `feat(3d): D-012 …` + `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- Gambar, GLB, dan `.blend` lewat Git LFS (sudah diatur di `.gitattributes`).
- **Jangan merge ke `main`/`dev`, jangan push, jangan deploy, jangan publikasikan halaman.**
- Jika ada yang tidak jelas (mis. arah nozzle ambigu, gaya pencahayaan), tanya PM lewat `ask`. Jangan menebak.
