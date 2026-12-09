# Brief 3D Designer: D-045 render Hero empat produk dan video Intro logo kaca

| | |
| --- | --- |
| Keputusan | **D-041, D-043, D-044, D-045** |
| Model | Claude Fable 5.2. Alasan: render kaca dan video realistis |
| Commit dasar | `3d@5ccd9a1` (sudah berisi model logomark D-036) |
| Branch kerja | `3d` |
| Acuan | Hero terpilih `/Users/zaimmaulana/Orca/projects/Luma/design/references/user/taste-2026-12-09/06-hero-terpilih-terang.png`; kamera dan render sementara di `/Users/zaimmaulana/Orca/projects/Luma/design/f2/r3/` dan `reports/d-042-vd/alat/kamera.json` (el −14°, az 18°, FOV 46); catatan Intro di `/Users/zaimmaulana/Orca/projects/Luma/design/references/figma-2026-12-09/moodboard-style-color-type-layout-v4.txt` (bagian 00 Intro) dan `storyboard-v4.2.txt` (Section 00) |

Developer sedang membangun Intro dan Hero secara paralel dengan aset sementara. Kirim aset ke PM begitu satu bagian siap; jangan menunggu semuanya selesai.

## 1. Render Hero (prioritas pertama)
- Keempat produk dengan sudut kamera yang sama dengan render sementara (kamera rendah, sedikit berputar, alas terpotong di frame Hero). Render sungguhan dengan kualitas di atas tangkapan halaman preview: kaca, cairan, dan label tajam.
- Cahaya cocok dengan Hero terang: latar Warm Ivory dengan glow lembut. Satu set cahaya untuk keempatnya.
- Latar transparan. Ukuran master cukup untuk botol setinggi ± 900 px CSS pada DPR 2. Ekspor master PNG, lalu AVIF dan WebP berlatar transparan dalam dua lebar (desktop dan mobile), masing-masing ≤ 250 KB untuk desktop.
- Juga thumbnail untuk pemilih produk (sudut sama, ± 120 px tinggi pada DPR 2).
- Taruh di `design/3d/hero/` dengan `manifest.json` (nama, ukuran, titik alas, tinggi produk nyata dalam mm) supaya Developer bisa menyelaraskan alas dan skala.

## 2. Video Intro logo kaca bening
- Model D-036, bahan A bening (D-041). Kaca bening hilang di latar polos, jadi latar dan cahaya harus memberi sesuatu untuk dibiaskan: gradasi atau berkas cahaya lembut, tetap di palet brand.
- Alur dari catatan moodboard dan storyboard: kilau cahaya Champagne menyapu permukaan, logomark 3D berputar sedikit dan reliefnya terbaca, tertahan frontal, lalu berakhir di Warm Ivory supaya menyambung ke Hero terang. Durasi total ≤ 3 dtk; usulkan angkanya. Tanpa teks.
- Frame terakhir harus bisa disambung mulus oleh Developer: latar Warm Ivory #F8F1E7 polos di tepi, logo di tengah. Catat posisi dan ukuran logo di frame terakhir.
- Format: 16:9 1920×1080 dan 9:16 1080×1920 (atau satu format persegi jika tepinya polos dan kamu bisa membuktikan itu cukup untuk keduanya). Encode AV1 (WebM/MP4) dan H.264 MP4. Anggaran: ≤ 2,5 MB desktop, ≤ 1 MB HP. Sertakan poster frame pertama dan terakhir (AVIF). Simpan master urutan PNG di luar git jika besar dan catat lokasinya.
- Cek: tidak ada firefly atau kedipan antarframe (konsistensi denoiser), tidak ada banding di gradasi setelah encode.

## Di luar lingkup
Halaman preview yang sudah tayang, kode `web/`, model produk dan karton (kecuali pengaturan render), Moisturizer terbuka (D-033, F3).

## Bukti: `reports/d045-3d/`
README: pengaturan kamera dan cahaya, ukuran file, waktu render, hasil cek, posisi logo di frame akhir, **hal yang belum terbukti**.

## Batasan git
Commit kecil di branch `3d`: `feat(3d): D-045 …`, ikuti aturan Git LFS. Jangan push, merge, atau deploy. Pertanyaan lewat `ask`.
