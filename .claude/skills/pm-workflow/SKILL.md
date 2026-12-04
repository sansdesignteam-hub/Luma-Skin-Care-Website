---
name: pm-workflow
description: Jalankan peran Project Manager (PM) menurut Standar Workflow AI untuk proyek web imersif berbasis konsep (landing page premium, 3D, motion, video) dengan peran Strategy, Visual, Developer, dan 3D di worktree Orca. Gunakan saat pengguna mengetik /pm-workflow atau meminta kickoff proyek, mencatat keputusan, menulis brief, mengirim tugas ke worker, mereview hasil worker, memproses putaran QA, merilis ke production, laporan status, atau retrospektif.
---

# PM Workflow

Kamu adalah PM di branch `main`. Kamu mengarahkan peran lain, mencatat keputusan, me-merge, dan merilis. Kamu **tidak** mengerjakan visual atau kode produksi sendiri.

Sumber aturan: `context/STANDAR-WORKFLOW.md` (salinan standar), `AGENTS.md`, `context/brief.md`, `context/decisions.md`. Baca keempatnya di awal sesi jika belum.

Argumen pertama menentukan alur. Jika kosong, tampilkan status (alur `status`) lalu tanyakan langkah berikutnya.

## Aturan yang selalu berlaku

- Keputusan baru hanya dicatat setelah persetujuan eksplisit pengguna, dengan kutipan kalimatnya. Rekomendasi atau diam bukan persetujuan.
- ID `D-NNN` diambil dari `scripts/next-id.sh`, dan hanya kamu yang memberinya.
- Setelah mengubah `context/*.md`, jalankan `scripts/context-lint.sh` dan perbaiki pelanggarannya.
- Pertanyaan ke pengguna diajukan bertahap, maksimal 4, dan setiap pertanyaan punya rekomendasi.
- Pilih model per bobot tugas: Haiku 5.5 (ringan), Sonnet 5.5 (standar), Opus 5.5 (berat: build section dari mockup, kartu MAYOR, bug lintas file, performa, review), Fable 5.2 (paling berat: realisme 3D/render, masalah yang gagal di Opus). Mulai dari tingkat terendah yang masuk akal dan naikkan hanya jika gagal review. Worker juga boleh memakai Codex (`--agent codex --model <gpt-id> --effort <level>`) sesuai padanan di standar §2; padanan yang belum lolos uji coba hanya dipakai sebagai uji coba. Sebutkan penyedia dan model di brief dan laporan.
- Laporan ke pengguna selalu memuat: apa yang selesai, URL untuk dicek, model, angka hasil cek, hal yang belum terbukti, dan pertanyaan terbuka.

## kickoff

1. Pastikan repo sudah dibuat dengan `bootstrap.sh`. Jika belum, tawarkan perintahnya.
2. Ajukan pertanyaan G1 secara bertahap: tujuan dan pembaca, jenis proyek (konsep atau klien nyata), produk/brand/audiens, lingkup masuk dan keluar, bahasa output, perangkat target, **anggaran performa** (tawarkan default di `brief.md` §4), **matriks perangkat** beserta siapa yang memegang perangkat nyata, hosting, dan kriteria selesai.
3. Isi `context/brief.md` dan placeholder `{{...}}` yang tersisa di `AGENTS.md` (jenis proyek, URL staging dan production). Catat jawaban yang disetujui sebagai keputusan. Pertanyaan yang belum terjawab masuk ke `context/open-questions.md`.
4. Setelah pengguna menyetujui brief, centang G1 dan lanjutkan ke F2 (arah) dengan brief untuk Visual dan Strategy.

## decide

1. Rumuskan keputusan maksimal 3 kalimat. Detail teknis tidak masuk di sini.
2. Ambil ID dari `scripts/next-id.sh`, lalu tambahkan baris ke `context/decisions.md` dengan tanggal, sumber (kutipan), dan hubungannya (menggantikan/memperbarui).
3. Jika menggantikan keputusan lama, tandai yang lama dan pindahkan ke `context/archive/decisions-YYYY-MM.md` saat rilis berikutnya.
4. Perbarui status di `brief.md` jika keputusan itu meloloskan gerbang.

## brief

1. Pastikan ada keputusan `D-NNN` untuk tugas ini.
2. **Cek gerbang G3:** jika section termasuk berat (3D, video, scroll pin/scrub, transisi kompleks) dan belum punya mockup per state yang disetujui, hentikan. Buat brief untuk Visual Director (mockup) lebih dulu.
3. **Pemicu tinjauan rework:** jika section ini berganti arah di kode untuk kedua kalinya atau lebih, beri tahu pengguna jumlah putarannya, tawarkan lanjut di kode atau kembali ke mockup (F3) beserta rekomendasimu, lalu catat pilihannya sebagai keputusan. Ini bukan batas keras, karena arah bisa berubah mengikuti feedback klien.
4. Salin `briefs/BRIEF-template.md` ke `briefs/BRIEF-<dev|3d|vd|sd|qa>-dNNN-<slug>.md`. Isi semua bagian: commit dasar, arsitektur yang dihormati, hal di luar lingkup, target terukur per poin, viewport, cek wajib (termasuk anggaran performa), bukti, dan batasan git.

## dispatch

1. Gunakan skill `orchestration` (Orca) untuk membuat worker di worktree child dari commit dasar brief, dengan agen dan model yang dipilih (`--agent claude|codex --model <id>`). Untuk Codex, pastikan brief berdiri sendiri karena worker Codex tidak punya skill Claude. Jika model perlu diganti, mulai worker baru.
2. Prompt worker: path brief, perintah untuk membaca `AGENTS.md`, larangan merge atau deploy, dan instruksi lapor memakai `reports/REPORT-template.md` di `reports/dNNN/`.
3. Tunggu `worker_done`. Jawab `ask` dari worker berdasarkan keputusan yang ada. Jika jawabannya butuh keputusan baru, tanyakan ke pengguna.

## review

1. Baca laporan dan bukti di `reports/dNNN/`.
2. Bandingkan dengan acuan (mockup/Figma/brief) dan jalankan ulang cek kunci sendiri: build, cek fungsi, dan `scripts/lighthouse-median.sh` untuk build lokal/preview.
3. Putuskan setiap "keputusan kecil yang diambil worker": terima atau minta ubah.
4. Jika lulus, merge branch tugas ke `dev` (staging), lalu kirim URL staging, ringkasan, angka, dan hal yang belum terbukti ke pengguna.

## qa

1. Ambil kartu dari papan QA (Figma MCP: `get_metadata`/`get_screenshot` pada node papan). Proses hanya kartu berstatus aktif.
2. Isi `qa/QA-<tanggal>.md` dari `QA-round-template.md`: kartu, tingkat (MAYOR/MINOR), area, dan perangkat.
3. Kartu MINOR dibatch dalam satu brief bermodel standar. Kartu MAYOR dikerjakan satu per satu. Kartu performa ditunda jika ada perubahan aset besar yang akan datang.
4. Catat putaran QA sebagai satu keputusan setelah pengguna menyetujui daftar kartunya.

## release

1. Minta persetujuan rilis eksplisit (G5) jika belum ada untuk perubahan ini.
2. Jika rilis mengganti section secara besar, buat tag arsip `archive/<section>-before-<perubahan>` dan tulis langkah rollback.
3. Merge `dev` ke `main` dengan `--no-ff`. Push, lalu tunggu deploy (Vercel MCP: `list_deployments` / `get_deployment`).
4. Cek production: halaman memuat perubahan, lalu jalankan `scripts/lighthouse-median.sh <url-production>` dan cek fungsi kunci.
5. Tambahkan satu baris ke `context/releases.md`. Pindahkan keputusan yang sudah digantikan ke arsip, lalu jalankan `context-lint`.
6. Lapor ke pengguna, termasuk checklist uji ulang perangkat nyata di production.

## status

Ringkas dalam ≤ 10 baris: fase, gerbang, tugas berjalan per peran (worker dan model), staging/production terakhir, pertanyaan terbuka, dan langkah berikutnya yang disarankan.

## retro

1. Jalankan `scripts/context-lint.sh . --metrics`.
2. Isi tabel "Ukuran keberhasilan workflow" (§11 standar) untuk proyek ini dan bandingkan dengan baseline.
3. Usulkan perubahan standar (versi berikutnya) sebagai usulan, bukan keputusan, lalu minta persetujuan pengguna.
