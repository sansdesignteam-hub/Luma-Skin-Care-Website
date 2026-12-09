# Brief Strategy Director: D-029 arah pesan dan alur F2

| | |
| --- | --- |
| Keputusan | **D-029, D-030, D-031, D-032** (`context/decisions.md`) |
| Model | Claude Sonnet 5.5, effort high. Alasan: tugas tulis yang terbatas; naik ke Opus 5.5 hanya jika gagal review |
| Commit dasar | `main` terbaru (branch `strategy` sudah disamakan PM) |
| Branch kerja | `strategy` (worktree peran) |
| Acuan | `design/references/figma-2026-12-09/` (baca README-nya dulu), Label V4 di `design/references/LUMA-Developer-Handover-V7/*/03-Label-Artwork-V4/*Editable.svg` |

## Tujuan
Memberi Visual Director bahan untuk membuat 3 arah desain yang benar-benar berbeda, dan memberi pengguna bahan untuk memilih satu arah di G2.

## Yang wajib dihormati
- Konsep portofolio; pembaca utamanya calon klien studio (D-002, D-004). Audiens yang diusulkan adalah audiens brand Luma di dalam cerita, dan ditulis sebagai asumsi (D-010).
- Urutan section mengikuti Storyboard V4.2, tanpa Intro (nonaktif) dan tanpa Ritual Studio (D-032): Hero · Four boxes + ring portal · About · Cleanse · Prep · Treat · Moisturize · Human moment · Collection → Finale · Footer. Jangan menggabung, menghapus, atau menambah section.
- Bahan dan cara pakai hanya dari Label V4 (D-031). Bahan utama pada label: Cleanser Amino Acid Surfactants, Centella Asiatica, Panthenol · Toner Hyaluronic Acid, Betaine, Trehalose · Serum Niacinamide, Alpha Arbutin, Licorice (pagi dan malam) · Moisturizer Ceramide Complex, Squalane, Panthenol. Periksa sendiri ke SVG label; jika berbeda, label yang benar dan catat bedanya.
- Tidak ada persentase, pH, klaim durasi, klaim hasil, testimoni, nama orang rekaan, riset, atau penghargaan.
- Copy website berbahasa Inggris. Dokumen internal berbahasa Indonesia.
- Checkout di luar lingkup (D-005), jadi CTA tidak boleh menjanjikan pembelian ("Add to ritual", "Buy"). Usulkan CTA yang tujuannya ada di halaman ini.

## Di luar lingkup
Desain visual, kode, harga (G3), copy penuh semua section (setelah G2), mengubah Figma.

## 1. Audiens
Satu audiens utama dan paling banyak satu audiens sekunder: situasi, kebutuhan, hal yang membuat mereka ragu. Ditandai asumsi, beserta apa yang akan mengubahnya.

## 2. Tiga arah pesan
Ketiganya memakai alur, produk, warna brand, dan font yang sama. Bedanya ada pada gagasan utama, bukan pada kata sifat. Per arah:
- Nama arah dan satu kalimat gagasan.
- Headline Hero (maks. 6 kata), subteks (maks. 18 kata), CTA.
- Judul dan satu kalimat isi untuk chapter **Treat** (Serum), karena Visual akan membuat frame chapter ini.
- Nada: tiga contoh kalimat yang cocok dan tiga yang ditolak.
- Alasan arah ini cocok untuk audiens dan untuk calon klien, serta risikonya.
- Petunjuk untuk Visual: apa yang harus terasa dominan (mis. tekstur formula, objek kemasan, ritme waktu), tanpa mendikte layout.

Headline storyboard "Beauty in every ritual." boleh menjadi salah satu arah hanya jika memang yang terkuat. Tutup dengan rekomendasi satu arah dan alasannya.

## 3. Peta alur 10 section
Satu tabel: section · satu pesan yang harus diingat · yang dilihat pembaca · yang mengantar ke section berikutnya. Tandai section yang pesannya berulang. Keempat produk diperkenalkan empat kali di storyboard (Hero, Four boxes, chapter, Collection), jadi beri tiap kemunculan tugas yang berbeda.

Usulkan jawaban untuk Q-16: karton Cleanser terbuka dua kali di storyboard (section 02 dan 03), sedangkan Layout V4 menetapkan satu kali unboxing.

## 4. Baca ulang sebagai pembaca asing
Tiap headline diuji: apakah masih bermakna jika nama Luma diganti brand skincare lain? Jika ya, perbaiki. Pakai skill `antislop` bila tersedia. Hindari pola "bukan X, tapi Y", tiga kata sifat berderet, dan kata seperti elevate, unlock, transform, journey, glow.

## Keluaran
- `design/f2/strategy-arah.md` (bagian 1–3, maks. ± 4 halaman).
- `context/copy.md`: hanya headline Hero dan Treat dari ketiga arah, status `draf`.
- `reports/d029-sd/README.md` singkat: yang dicek, keputusan kecil yang diambil, hal yang belum terbukti. Usulan keputusan memakai `P-SD-n`.

## Batasan git
- Commit kecil di branch `strategy`: `docs(strategy): D-029 …` + Co-Authored-By sesuai model. Jangan push, jangan merge, jangan deploy, jangan mengubah `context/decisions.md`, `brief.md`, atau `open-questions.md`.
- Jika ada yang tidak jelas, tanya PM lewat `ask`. Jangan menebak.
