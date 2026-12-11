# Copy website (milik Strategy Director)

Status per section: `draf` / `disetujui (D-NNN)`.

## S00 Intro
Status: disetujui (D-047, pasangan 1)

Dua kalimat sudut tampil selama loading, huruf kapital, dua baris ("/" memisahkan baris). Kiri bawah rata kiri, kanan bawah rata kanan.

| Pasangan | Kiri bawah | Kanan bawah | Catatan |
| --- | --- | --- | --- |
| **1 (rekomendasi)** | FOUR FORMULAS, / ONE RITUAL | CLOSE ENOUGH / TO SEE TEXTURE | Kiri menyebut isi rangkaian, kanan arah B Tekstur; senada dengan subteks Hero Cleanser. |
| 2 | ONE FORMULA / AT A TIME | FROM GEL / TO CREAM | Menekankan urutan, bukan tekstur. |
| 3 | START WITH / THE GEL | FINISH WITH / THE CREAM | Paling konkret, tetapi mengulang headline Hero Cleanser dan Moisturizer. |

Jumlah kata kiri / kanan: 4 / 5, 5 / 4, 4 / 4 (batas 5). Tidak ada klaim hasil pada kulit (D-031).

## S01 Hero
Status: draf (D-045; arah B Tekstur dipilih di G2, D-043)

Hero berganti di antara empat produk (default Serum). Bahan dan cara pakai hanya dari Label V4 (D-031). Pemecahan baris: "|" memisahkan kiri dan kanan botol, "/" memisahkan baris. Cleanser dan Serum memakai teks yang sudah ada di `design/f2/r3/hero/hero.js`; Toner dan Moisturizer baru.

| | Cleanser (01) | Toner (02) | Serum (03) | Moisturizer (04) |
| --- | --- | --- | --- | --- |
| Headline | Start with the gel. | Pour a little, press it in. | One drop, held to the light. | Finish with the cream. |
| Desktop | Start \| with / the \| gel. | Pour \| a little, / press \| it in. | One \| drop, / held \| to / the \| light. | Finish \| with / the \| cream. |
| Mobile | Start / with / the / gel. | Pour / a little, / press / it in. | One / drop, / held to / the / light. | Finish / with / the / cream. |
| Subteks | Gel, essence, serum, cream. Four formulas, one at a time, close enough to see the texture. | Hyaluronic acid, betaine and trehalose in a lightweight essence, used after cleansing. | Niacinamide, alpha arbutin and licorice root extract in a silky serum, two to three drops at a time. | Ceramide complex, squalane and panthenol in a soft cream, massaged in after serum until absorbed. |
| CTA | Meet the gel | Meet the essence | Meet the serum | Meet the cream |
| Label lensa | The gel, close | The essence, close | The serum, close | The cream, close |
| Bahan (Label V4) | Amino Acid Surfactants · Centella Asiatica · Panthenol | Hyaluronic Acid · Betaine · Trehalose | Niacinamide · Alpha Arbutin · Licorice Root Extract | Ceramide Complex · Squalane · Panthenol |

Jumlah kata headline 4 / 6 / 6 / 4; subteks 16 / 13 / 17 / 15 (batas 6 dan 22). CTA menuju chapter produk masing-masing (Cleanse, Prep, Treat, Moisturize). Pemecahan desktop Toner memberi kata kanan lebih panjang ("a little,", "it in."), jadi ukuran font dan celah baris perlu disetel Developer; mobile empat baris seperti Cleanser.

Arah A dan C tidak dipakai lagi (G2 memilih B); teksnya tetap di `design/f2/strategy-arah.md`.

## S06 Treat
Status: draf

| Arah | Judul Treat utama | Cadangan |
| --- | --- | --- |
| A Urutan | Then, a few drops. | The third step is a few drops. |
| B Tekstur | One drop, held to the light. | Three ingredients, one drop. |
| C Kaca | The smallest bottle on the shelf. | A dropper, a few drops. |

## Headline Hero (D-067, dari Figma pengguna 2026-12-11)

| Produk | Headline | Status |
| --- | --- | --- |
| Cleanser | Begin With This Gentle *Gel Cleanse.* | disetujui (D-067) |
| Toner | Pour Gently, Press Lightly, *Let It Sink In.* | disetujui (D-067) |
| Serum | One Drop, Held to *The Light.* | disetujui (D-067) |
| Moisturizer | Finish With *The Cream* | disetujui (D-067) |

Baris miring memakai Instrument Serif italic; sisanya Marcellus.
