# Standar Workflow AI: proyek web imersif berbasis konsep

Versi 1.0, 4 Desember 2026. **Status: disetujui pengguna, 4 Desember 2026**, dengan catatan bahwa batas putaran arah (§3) belum bisa dipastikan karena arah bisa berubah mengikuti feedback klien. Disusun dari evaluasi Stillway (`01-evaluasi-stillway.md`).

Cocok untuk: landing page atau website produk premium, proyek portofolio/konsep, dan website dengan banyak storytelling, motion, 3D, atau video. Tim inti terdiri dari satu manusia pemilik keputusan (pengguna) dan beberapa agen AI yang bekerja di worktree Orca.

---

## 1. Tujuh prinsip

1. **Satu sumber kebenaran yang kecil.** Semua agen membaca file konteks yang sama, dan file itu harus muat dibaca sekali jalan.
2. **Tidak ada keputusan tanpa persetujuan eksplisit.** Rekomendasi atau diamnya pengguna bukan persetujuan. Kutip kalimat persetujuannya.
3. **Bahan termurah dulu.** Uji selera dengan referensi, lalu mockup statis, lalu prototipe kecil, baru kemudian kode produksi.
4. **Anggaran performa sejak hari pertama.** Performa adalah syarat selesai, bukan putaran QA terpisah di akhir.
5. **Bukti, bukan klaim.** Setiap hasil kerja membawa bukti yang bisa dicek ulang, ditambah daftar hal yang belum terbukti.
6. **Satu pemilik untuk setiap hal bersama.** Hanya PM yang memberi ID keputusan, me-merge ke main, dan merilis.
7. **Arsipkan sebelum mengganti.** Section yang akan dirombak diberi tag arsip dan langkah rollback lebih dulu.

---

## 2. Peran dan pemilihan model

| Peran | Worktree / branch | Memiliki | Output utama |
| --- | --- | --- | --- |
| **PM** | `main` | Keputusan, ID, brief, review, merge, rilis, laporan | `context/*`, `briefs/*`, laporan status |
| **Strategy Director** | `strategy` | Pesan, struktur konten, copy | `context/copy.md` |
| **Visual Director** | `visual` | Arah visual, moodboard, storyboard, mockup, aset gambar | `design/mockups/`, `design/assets/` |
| **3D Designer** | `3d` | Model, material, render, plate | `design/3d/` |
| **Developer** | `dev` (staging) + `<user>/dev-dNNN-slug` per tugas | Kode website | `web/` |
| **QA (opsional)** | worker sekali pakai | Cek terhadap acuan, matriks perangkat | `reports/qa-*/` |

PM tidak mengerjakan visual atau kode produksi sendiri. PM boleh membuat prototipe kecil untuk menguji kelayakan, dan prototipe itu ditandai sebagai prototipe.

### Pemilihan model per tugas

| Tingkat | Model default | Harga API input/output per 1 juta token | Contoh tugas |
| --- | --- | --- | --- |
| Ringan | Haiku 5.5 | $0,10 / $0,50 | Lint konteks, ganti teks pendek, cek tautan, merapikan laporan |
| Standar | Sonnet 5.5 | $2 / $10 | Perbaikan bug terlokalisasi, ganti aset, batch kartu QA MINOR, penyesuaian layout |
| Berat | Opus 5.5 | $4 / $20 | Membangun section dari mockup yang disetujui, kartu QA MAYOR, bug lintas file, optimasi performa, review kode, brief teknis yang rumit |
| Paling berat | Fable 5.2 | $8 / $40 | Realisme 3D dan render, masalah yang gagal diselesaikan Opus, pekerjaan panjang lintas sistem (mis. arsitektur performa 3D seperti D-191) |
| PM | Opus 5.5 (sesi main) | $4 / $20 | Perencanaan, review hasil, keputusan rilis |

Aturan:

- Mulai dari tingkat terendah yang masuk akal. Naikkan satu tingkat hanya jika hasilnya gagal lolos review atau tugasnya memang termasuk tingkat di atasnya.
- Fable 5.2 harganya dua kali Opus 5.5. Pakai Fable hanya untuk tugas di baris "Paling berat" atau saat pengguna memintanya.
- Atur juga tingkat usaha (effort) sebelum menaikkan model. Untuk tugas rutin, model yang sama dengan effort lebih rendah sering sudah cukup.
- Sebutkan model di brief dan laporan. Pengguna boleh mengganti model kapan saja.
- Jangan memindah model worker yang hampir selesai. Jika model perlu diganti, mulai worker baru, karena `send` lanjutan memakai model dispatch awal.
- Harga di atas adalah tarif API Anthropic per November 2026. Di langganan Claude Code, perbandingan yang sama berlaku untuk pemakaian kuota.

### Penyedia kedua: OpenAI lewat Codex

Worker boleh memakai model GPT lewat Codex (`orca orchestration worker-start --agent codex --model <id> --effort <level>`). Claude tetap default. Padanan di bawah berasal dari deskripsi katalog Codex (`codex debug models`, 4 Desember 2026) dan **masih kandidat**: setiap baris baru dianggap setara setelah lolos satu uji coba dengan brief dan kriteria review yang sama seperti model Claude di tingkat itu.

| Tingkat | Kandidat GPT | Deskripsi katalog |
| --- | --- | --- |
| Ringan | `gpt-6-luna`, effort `low`/`medium` | Fast and affordable model for easier tasks |
| Standar | `gpt-6.2-sol`, effort `medium` | Fast, go-to model for coding and everyday work |
| Berat | `gpt-6.2-astra`, effort `high` | Most capable model for complex coding and professional work |
| Paling berat | `gpt-6.2-astra`, effort `xhigh`/`max` | Sama; realisme 3D/render tetap di Fable 5.2 sampai terbukti lain |
| Khusus visual | `gpt-6.1-terra` | Excels at visual understanding and computer use (kandidat QA visual terhadap mockup) |

Kapan memakai Codex:

- **Review silang sebelum rilis:** hasil worker Claude direview model GPT, atau sebaliknya.
- **Membagi kuota:** tugas standar dialihkan ke langganan ChatGPT saat kuota Claude menipis.
- **Gambar:** `gpt-image-bridge` (sudah memakai langganan ChatGPT).

Batasan: worker Codex membaca `AGENTS.md` dan brief, tetapi tidak memiliki skill dan konektor Claude (mis. `/pm-workflow`, skill Figma, skill GSAP). Brief untuk Codex harus berdiri sendiri, dan tugas yang butuh membaca Figma tetap dikerjakan Claude. Sebutkan penyedia dan model di brief dan laporan.

---

## 3. Fase dan gerbang persetujuan

Setiap gerbang (G) hanya lolos dengan persetujuan eksplisit pengguna, dan persetujuan itu dicatat sebagai keputusan `D-`.

| Fase | Pelaku | Output | Gerbang |
| --- | --- | --- | --- |
| **F0 Kickoff** | PM | Repo dari templat, worktree per peran, `AGENTS.md` terisi | — |
| **F1 Brief** | PM + Strategy | Tujuan, audiens, batas lingkup, bahasa output, **anggaran performa**, **matriks perangkat**, target hosting, kriteria selesai | **G1 Brief & lingkup** |
| **F2 Arah** | Visual + Strategy | 2–3 arah (moodboard + headline + 1 frame kunci per arah) | **G2 Arah dipilih** |
| **F3 Storyboard & mockup** | Visual (+3D untuk uji kelayakan) | Storyboard semua section, mockup statis per state untuk section berat, spesifikasi motion, anggaran berat per section | **G3 Mockup per section** |
| **F4 Fondasi** | Developer | Token, scaffolding, pipeline staging/production, cek performa otomatis, kerangka arsip | **G4 Fondasi di staging** |
| **F5 Build per section** | Developer, 3D | Siklus brief → worker → bukti → review PM → staging | Review staging per section |
| **F6 Putaran QA** | PM + QA | Papan QA, kartu berlabel, batch per tingkat | Review staging per batch |
| **F7 Rilis** | PM | Merge, deploy, cek production, tag, log | **G5 Rilis** (persetujuan per rilis) |
| **F8 Penutupan** | PM + Strategy | Studi kasus, retrospektif, pembaruan standar ini | — |

### Kapan section wajib lolos G3 sebelum dikodekan

Section disebut **berat** jika memuat salah satu dari: objek 3D, video, scroll yang di-pin atau di-scrub, transisi antarsection yang kompleks, atau aset yang dibuat khusus. Section berat **wajib** punya mockup statis per state yang disetujui. Section ringan boleh langsung dikodekan dari storyboard.

### Pemicu tinjauan rework (bukan batas keras)

Arah section bisa berubah mengikuti feedback klien, sehingga tidak ada batas jumlah putaran yang mengikat. Sebagai gantinya, **setiap kali section yang sama berganti arah di kode untuk kedua kalinya atau lebih** (bukan perbaikan detail), PM wajib:

1. Memberi tahu pengguna jumlah putaran arah section itu sejauh ini.
2. Menawarkan dua jalur: lanjut langsung di kode, atau kembali ke mockup (F3) dulu. Sertakan rekomendasi PM dan perkiraan biayanya.
3. Mencatat pilihan pengguna sebagai keputusan `D-`.

Contoh yang mendasari aturan ini: S06 Stillway berganti arah enam kali di kode. Angka 2 putaran dipakai sebagai acuan awal dan dievaluasi ulang di retrospektif setiap proyek.

---

## 4. Siklus kerja per tugas (F5 dan F6)

```
Permintaan pengguna
  → PM: klarifikasi, lalu catat keputusan D-NNN (kutip persetujuan)
  → PM: tulis brief briefs/BRIEF-<peran>-dNNN-<slug>.md, pilih model
  → PM: buat worker Orca di branch tugas dari commit dasar yang disebut di brief
  → Worker: kerjakan, commit kecil, jalankan cek wajib, tulis laporan + bukti
  → PM: review terhadap acuan (mockup/brief), jalankan ulang cek kunci
  → PM: merge ke staging, kirim URL staging + ringkasan ke pengguna
  → Pengguna: setuju / revisi
  → PM: rilis (F7), catat di releases.md
```

Aturan siklus:

- Satu brief untuk satu keputusan. Kartu QA yang sejenis boleh dikelompokkan dalam satu brief.
- Worker tidak me-merge ke `main` atau `dev` dan tidak me-deploy production.
- Worker bertanya ke PM lewat `ask` jika ada hal yang tidak ada di brief. Worker tidak menebak.
- Laporan worker mengikuti `templates/reports/REPORT-template.md`.

---

## 5. Sistem konteks

### Struktur file

```
AGENTS.md                 aturan untuk semua agen (Codex & Claude), ≤ 2 halaman
CLAUDE.md                 penunjuk ke AGENTS.md + peran PM
context/
  brief.md                status proyek ≤ 15 baris + ringkasan brief
  decisions.md            HANYA keputusan aktif, ≤ 40 KB
  open-questions.md       pertanyaan terbuka + pemiliknya
  releases.md             log rilis: tanggal, D-ID, commit, deploy, hasil cek
  copy.md                 copy website (milik Strategy)
  archive/decisions-YYYY-MM.md   keputusan yang sudah digantikan / selesai
briefs/                   BRIEF-<peran>-dNNN-<slug>.md
reports/dNNN/             bukti per tugas (screenshot, angka, README)
design/                   mockups/, assets/, 3d/, references/
web/                      kode website
```

### Format keputusan

| Kolom | Isi |
| --- | --- |
| ID | `D-NNN`, diberikan **hanya oleh PM di main** (`scripts/next-id.sh`) |
| Tanggal | Tanggal persetujuan |
| Keputusan | Maksimal 3 kalimat. Detail teknis masuk ke brief. |
| Sumber | Kutipan persetujuan pengguna |
| Hubungan | `menggantikan D-xxx` / `memperbarui D-xxx` / brief terkait |

Yang **tidak** masuk `decisions.md`: hash commit, ID deployment, angka Lighthouse, dan daftar cek. Semua itu masuk ke `releases.md` atau `reports/`.

### ID dari peran lain

Worktree peran yang ingin mengusulkan keputusan memakai ID sementara `P-<PERAN>-<n>` (mis. `P-VD-3`). PM mengganti ID itu menjadi `D-NNN` saat menyetujui dan me-merge.

### Pemeliharaan

- Setelah setiap rilis, PM memindahkan keputusan yang sudah digantikan atau selesai ke `context/archive/`.
- `brief.md` dan `open-questions.md` diperbarui di setiap gerbang.
- `scripts/context-lint.sh` dijalankan sebelum commit: ID ganda, ukuran file, tanggal "Diperbarui", dan baris yang terlalu panjang.

---

## 6. Standar brief

Nama file: `briefs/BRIEF-<peran>-dNNN-<slug>.md`. Peran: `dev`, `3d`, `vd`, `sd`, `qa`. Templat: `templates/briefs/BRIEF-template.md`.

Isi wajib:

1. Header: keputusan, model, commit dasar, branch kerja, dan acuan (node Figma/mockup).
2. Arsitektur yang wajib dihormati (keputusan teknis sebelumnya).
3. Di luar lingkup: apa yang tidak boleh disentuh.
4. Per poin: kondisi sekarang (dengan angka), target terukur, viewport atau perangkat uji.
5. Cek wajib: perintah yang harus dijalankan, termasuk anggaran performa.
6. Bukti: isi `reports/dNNN/`, termasuk bagian **"belum terbukti"**.
7. Batasan git: format commit, larangan merge atau deploy.

---

## 7. Standar QA

- **Papan QA** (Figma atau alat lain): satu kartu untuk satu masalah. ID kartu memakai prefix area: `G-` global, `M-` mobile, `HE-` hero, `Sx-` section, `F-` fondasi.
- **Status kartu** ditulis di kartu (`baru`, `dikerjakan`, `review`, `selesai`, `ditunda`), bukan lewat opacity. Jika opacity tetap dipakai, tulis aturannya di `AGENTS.md`.
- **Tingkat kartu:** MAYOR (perilaku/layout salah) dan MINOR (detail visual). Kartu MINOR boleh dibatch, sedangkan kartu MAYOR dikerjakan satu per satu.
- **Matriks perangkat** ditetapkan di G1. Minimal: desktop Chrome dan Safari, Android Chrome, iPhone Safari dan Chrome, serta siapa yang memegang perangkat nyata.
- **Uji ulang di HP** dilakukan di production setelah rilis, dengan checklist manual. Preview hanya untuk cek cepat. Hanya ada satu URL staging resmi.
- **Performa:** Lighthouse dijalankan 3 kali dan median-nya dipakai, mobile dan desktop, di build lokal dan di production setelah rilis.

---

## 8. Anggaran performa (ditetapkan di G1)

Usulan default, disesuaikan per proyek:

| Ukuran | Target |
| --- | --- |
| Lighthouse Performance | ≥ 90 mobile dan desktop (median 3 run) |
| Accessibility / Best Practices | 100 / 100 |
| LCP mobile | ≤ 2,5 s |
| TBT mobile | ≤ 200 ms |
| CLS | ≤ 0,05 |
| JS awal | ≤ 200 KB gzip, 3D dan video dimuat malas |
| Kompilasi shader saat scroll | 0 program baru |
| Video per section | ≤ 1 MB (HP), ≤ 2,5 MB (desktop), AV1 + H.264 |

Setiap brief section berat menyebutkan bagian anggarannya. Fitur yang melewati anggaran butuh keputusan `D-` tersendiri.

---

## 9. Git, rilis, dan rollback

| Branch | Fungsi |
| --- | --- |
| `main` | Production (deploy otomatis). Hanya PM yang me-merge. |
| `dev` | Staging, satu URL preview tetap |
| `strategy`, `visual`, `3d` | Worktree peran |
| `<user>/dev-dNNN-slug` | Tugas Developer per keputusan |
| `archive/<section>-before-<perubahan>` | Tag atau branch arsip sebelum perombakan |

- Merge memakai `--no-ff` supaya setiap rilis bisa di-revert sebagai satu unit.
- Format commit: `type(scope): D-NNN ringkasan`, dengan baris Co-Authored-By sesuai model.
- Setiap rilis menghasilkan satu baris di `context/releases.md`: tanggal, D-ID, commit merge, URL deploy, hasil cek production, dan hal yang belum terbukti.
- Repo memakai **Git LFS** untuk `*.png *.jpg *.webp *.avif *.exr *.hdr *.glb *.blend *.mp4 *.webm *.mov *.psd *.pdf` sejak commit pertama.

---

## 10. Komunikasi dengan pengguna

- Laporan PM selalu memuat: apa yang selesai, URL untuk dicek, model yang dipakai, hasil cek (angka), hal yang belum terbukti, dan pertanyaan yang butuh jawaban.
- Pertanyaan diajukan bertahap, maksimal 3–4 per giliran, dan setiap pertanyaan punya rekomendasi.
- Dokumen strategi internal boleh berbahasa Indonesia. Bahasa output website ditetapkan di G1.

---

## 11. Ukuran keberhasilan workflow

Dihitung PM di setiap penutupan proyek, lalu dibandingkan dengan Stillway:

| Ukuran | Stillway (baseline) | Target proyek berikutnya |
| --- | --- | --- |
| Rasio commit `fix` : `feat` di kode website | 1,24 (`web-v2`) | ≤ 0,8 |
| Putaran arah di kode per section berat (maks) | ≥ 6 (S06) | Dipantau, tanpa target tetap (dibahas di retrospektif) |
| Ukuran `decisions.md` | 155 KB | ≤ 40 KB |
| ID keputusan ganda | 3 | 0 |
| Hari sampai anggaran performa ditetapkan | hari ke-11 | hari ke-1 (G1) |
| Skor mobile di rilis production pertama | 50 | ≥ 90 |
