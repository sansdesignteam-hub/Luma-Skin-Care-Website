# Brief <Peran>: D-NNN <judul singkat>

| | |
| --- | --- |
| Keputusan | **D-NNN** (`context/decisions.md`) |
| Model | Claude: Haiku 5.5 / Sonnet 5.5 / Opus 5.5 / Fable 5.2 · atau Codex: `gpt-…` + effort. Alasan: … |
| Commit dasar | `main@<sha>` |
| Branch kerja | `<user>/dev-dNNN-<slug>` (worktree child; bukan worktree peran) |
| Acuan | Figma `<fileKey>` node `<id>` / `design/mockups/<...>` / kartu QA `G-xx` |

## Arsitektur yang wajib dihormati
- D-xxx: …
- D-xxx: …

## Di luar lingkup (jangan disentuh)
- Copy, timing animasi, dan section lain selain yang disebut.
- …

## 1. <ID kartu / poin>: <judul>
**Sekarang:** kondisi saat ini dengan angka (px, ms, skor) dan viewport.
**Target:** hasil terukur.
**Uji di:** 1440×900, 1280, 768, 390×844, 375×667, Safari desktop …
**Petunjuk mulai:** file yang relevan (opsional, bukan solusi wajib).

## Cek wajib sebelum lapor
- [ ] Build lulus.
- [ ] Cek fungsi yang ada: `<perintah>`.
- [ ] Anggaran performa: Lighthouse median 3 (mobile/desktop) ≥ target di `context/brief.md` §4.
- [ ] Tidak ada kompilasi shader baru saat scroll (jika 3D).
- [ ] Bandingkan dengan acuan (selisih ≤ … px).

## Bukti: `reports/dNNN/`
- Screenshot sebelum/sesudah per poin dan per viewport.
- `README.md`: penyebab, perubahan, file yang diubah, hasil cek (angka), **hal yang belum terbukti**.

## Batasan git
- Commit kecil per poin: `fix(web): D-NNN (n) …` + Co-Authored-By sesuai model.
- Push branch untuk preview. **Jangan merge ke `main`/`dev` dan jangan deploy production.**
- Jika ada yang tidak jelas, tanya PM lewat `ask`. Jangan menebak.
