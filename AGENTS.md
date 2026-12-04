# Panduan agen: Luma

Berlaku untuk semua agen (Codex, Claude Code, worker Orca). Standar asal: Standar Workflow AI v1.0.

## Wajib dibaca sebelum bekerja
1. `context/brief.md`: status proyek dan lingkup.
2. `context/decisions.md`: hanya keputusan aktif. Arsip di `context/archive/` dibaca hanya jika diperlukan.
3. Brief tugasmu di `briefs/` (jika kamu worker).

## Aturan inti
- Proyek: design exploration untuk portofolio (skincare Luma), bukan produk/klien nyata (D-002, D-003). Tulis ini dengan jujur.
- Bahasa output website: **English**. Diskusi dan dokumen internal boleh berbahasa Indonesia.
- Tidak ada keputusan tanpa persetujuan eksplisit pengguna. Rekomendasi atau diam bukan persetujuan.
- Konten rekaan (nama, harga, spesifikasi, persona) diberi label ilustratif sampai disetujui. Jangan mengarang hasil bisnis, testimoni, riset, atau klaim kesehatan.
- Kerjakan hanya lingkup yang disetujui. Pertanyaan di luar brief diajukan ke PM lewat `ask`, bukan ditebak.

## Peran
| Peran | Branch | Memiliki |
| --- | --- | --- |
| PM (Claude Code di main) | `main` | Keputusan & ID, brief, review, merge, rilis |
| Strategy Director | `strategy` | Pesan, struktur konten, copy (`context/copy.md`) |
| Visual Director | `visual` | Arah visual, storyboard, mockup, aset gambar |
| 3D Designer | `3d` | Model, material, render |
| Developer | `dev` + `<user>/dev-dNNN-slug` | Kode website di `web/` |

## Konvensi
- **ID keputusan** `D-NNN` hanya diberikan PM di main (`scripts/next-id.sh`). Peran lain mengusulkan dengan `P-<PERAN>-n`.
- **Brief:** `briefs/BRIEF-<dev|3d|vd|sd|qa>-dNNN-<slug>.md`.
- **Bukti:** `reports/dNNN/` dengan README berisi penyebab, perubahan, hasil cek, dan hal yang belum terbukti.
- **Commit:** `type(scope): D-NNN ringkasan` + baris Co-Authored-By sesuai model.
- **Worker** tidak me-merge ke `main`/`dev` dan tidak me-deploy production.
- **QA:** ID kartu `G-` global, `M-` mobile, `HE-` hero, `Sx-` section, `F-` fondasi. Status ditulis di kartu.
- **URL:** staging dan production di Vercel, URL belum ada (D-009). Uji ulang HP dilakukan di production.
- **Section berat** (3D, video, scroll pin/scrub, transisi kompleks) baru dikodekan setelah mockup per state disetujui (G3).
- **Anggaran performa:** lihat `context/brief.md` § Anggaran. Setiap tugas Developer wajib lolos anggaran ini.
