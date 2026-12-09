# Brief Strategy Director: D-045 copy Hero untuk Toner dan Moisturizer

| | |
| --- | --- |
| Keputusan | **D-043, D-045**; tetap D-031 |
| Model | Claude Sonnet 5.5, effort high. Alasan: copy pendek dengan pola yang sudah ada |
| Commit dasar | `main` terbaru |
| Branch kerja | `strategy` |
| Acuan | Hero terpilih `design/references/user/taste-2026-12-09/06-hero-terpilih-terang.png`, sumber `design/f2/r3/hero/hero.js` (objek `M`), `design/f2/strategy-arah.md` arah B |

## Tugas
Hero bisa berganti ke empat produk. Cleanser ("Start with the gel.") dan Serum ("One drop, held to the light.") sudah ada; Toner dan Moisturizer belum. Untuk keduanya, dengan nada arah B dan pola yang sama:
- Headline (maks. 6 kata), dibuat supaya bisa dipecah 2–3 baris kiri-kanan di sekitar botol seperti dua headline yang ada.
- Subteks (maks. 22 kata) dan CTA ("Meet the …").
- Label lensa tekstur ("The essence, close" dsb.) dan tiga bahan utama dari Label V4.

Lalu tinjau keempat Hero sebagai satu set: ritme, panjang, dan apakah terasa satu suara. Ubah Cleanser atau Serum hanya jika ada alasan kuat, dan tulis alasannya.

## Aturan
Sama seperti brief D-029: hanya fakta Label V4, tanpa angka, klaim hasil, atau testimoni; bahasa Inggris; uji pembaca asing; hindari kata elevate, unlock, transform, journey, glow.

## Keluaran
- `context/copy.md` bagian S01 Hero: tabel empat produk (headline, pemecahan baris desktop dan mobile, subteks, CTA, label lensa, bahan), status `draf`. Hapus arah A dan C dari bagian Hero karena G2 memilih B.
- Laporan singkat di `reports/d045-sd/README.md`.

## Batasan git
Commit di branch `strategy`: `docs(strategy): D-045 …`. Jangan push, merge, deploy, atau mengubah file `context/` lain. Pertanyaan lewat `ask`.
