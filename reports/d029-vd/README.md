# Laporan D-029 (Visual): tiga arah desain F2

Peran: Visual Director · Model: Claude Opus 5.5 · Branch: `visual` (dasar `4ed52f7`) · Tanggal: 2026-12-09
Brief: `briefs/BRIEF-vd-d029-f2-arah.md` · Naskah: `design/f2/strategy-arah.md` · Keputusan acuan: D-028 s.d. D-032, D-034

## Ringkasan
Sembilan frame selesai (Hero 1440, Hero 390, Treat 1440 untuk arah A Urutan, B Tekstur, C Kaca) beserta halaman pembanding `design/f2/index.html` yang bisa dibuka tanpa server. Semua produk adalah render dari salinan lokal preview 3D kita, bukan gambar AI. Rekomendasi saya **C Kaca**, dengan A sebagai cadangan; B tidak saya rekomendasikan sekarang karena aset utamanya terbukti buatan AI dan terlihat sintetis pada ukuran besar (rincian di bawah).

## Keluaran
| Path | Isi |
| --- | --- |
| `design/f2/index.html` | Pembanding tiga arah berdampingan per jenis frame, tombol filter per arah, ringkasan per arah (referensi V4, aturan komposisi, bahan, gerak) |
| `design/f2/arah-{a,b,c}/hero.png` · `hero-mobile.png` · `treat.png` | Frame, ukuran tepat 1440×900 / 390×844 (dicek dengan `sips`) |
| `design/f2/arah-{a,b,c}/*.html` | Sumber tiap frame (HTML/CSS statis, prototipe, bukan kode produksi) |
| `design/f2/arah-b/assets/`, `design/f2/arah-c/assets/` | Tekstur dan latar per arah (WebP) |
| `design/f2/assets/render/` | Render produk berlatar transparan (WebP alpha) |
| `design/f2/assets/base.css`, `place.js`, `fonts/`, `logo-*.svg` | Token, penempatan render menurut alas produk, font lokal (OFL), logo dari Handover V7 (versi Ivory = warna fill diganti) |

Halaman ringkas per arah ada di bagian bawah `index.html` (satu kolom per arah), bukan file terpisah.

## 1. Situs referensi (dibuka 2026-12-09, Chrome headless 1440×900, empat posisi scroll; screenshot tidak di-commit)
| Situs | Dipinjam (struktur) | Tidak dipinjam |
| --- | --- | --- |
| Agrumea Farm | Satu bidang warna senada produk aktif di belakangnya → set plum di Treat C, permukaan Treat A | Teks melingkar berputar dan toples miring melayang (pola ditolak) |
| Dialed | Produk naik dari tepi bawah dan terpotong frame, di depan judul besar → Hero B dan Treat B | Judul grotesk huruf kapital, kartu beli yang menutupi produk |
| SweetTape | Satu blok warna penuh per bagian → latar Treat A satu warna Palette B | Warna neon, stiker miring, kolase ramai |
| Palmo | Kanvas krem, produk sebagai titik warna, angka sebagai aksen tunggal → Hero A | Lengkung bergigi gelap, badge bulat "100%" yang mengorbit |
| True Kind | Makro formula/kulit penuh layar dengan judul serif → arah B | Kartu gambar melengkung, kartu putih berikon, satu kata italic di judul |
| Zeyra Glow | Makro bahan mengisi layar dengan teks kecil; produk di satu warna latar dengan satu kalimat tenang → B dan Treat C | Palet biru, wordmark raksasa di sudut |

Semua enam situs terbuka. Zeyra Glow perlu percobaan kedua (percobaan pertama gagal karena navigasi ulang saat loader). Polpharma, Duyu, dan Leandra Isler hanya dipakai dari teks moodboard (tidak dibuka).

## 2. Alasan per arah
**A Urutan.** Grid empat kolom setara; angka 01–04 (Marcellus 116 px) dibaca lebih dulu, lalu empat produk di satu skala fisik dan satu garis dasar, lalu judul yang dipecah satu kata per kolom. Di Treat grid tetap ada: serum berdiri di kolom 03 di bawah angkanya, penanda langkah di atas, bahan dari label sejajar garis dasar. Mobile disusun ulang: judul menjadi daftar bernomor, produk satu baris di bawahnya. Kekuatan: paling jujur (tanpa gambar AI), paling ringan, paling khas secara tipografi. Kelemahan: paling tidak "imersif"; tanpa gerak ia bisa terbaca seperti lembar spesifikasi.

**B Tekstur.** Gel Cleanser full-bleed, judul besar di bidang polos, botol masuk dari tepi bawah kanan. Treat: satu tetes di makro gelap, botol kecil di sudut. Kekuatan: paling memukau pada pandangan pertama. Kelemahan: lihat Risiko B di bawah; botol rose di atas gel rose kurang terpisah; perspektif makro (dari atas) dan botol (sejajar mata) berbeda, jadi terbaca sebagai kolase.

**C Kaca.** Still life empat benda di set plester dengan cahaya jendela dari kiri; dua baris kedalaman, benda depan hanya di celah sehingga tidak ada label yang tertutup; bayangan jatuh dibuat dari siluet render. Treat: serum tajam di depan, tiga produk lain kabur dan lebih gelap di belakang sehingga "the smallest bottle" terlihat, bukan hanya dikatakan. Kekuatan: yang dilihat mata adalah render kita sendiri. Kelemahan: risiko etalase e-commerce (Strategy juga menyebutnya); latar set masih gambar AI.

## 3. Rekomendasi: C Kaca (cadangan A)
1. Benda utama di setiap frame C adalah render 3D kita; tidak ada bagian penting yang bergantung pada gambar AI. Latar set bisa diganti render set 3D oleh 3D Designer tanpa mengubah komposisi.
2. C sudah terbukti bekerja di chapter (Treat C), bukan hanya di Hero: warna chapter menjadi warna set, dan klaim "terkecil" dibuktikan oleh benda.
3. Sesuai Intro kaca (D-035, D-036) dan kemampuan yang ingin dipamerkan ke calon klien (D-004): kaca, cairan, cahaya.
4. B ditolak untuk sekarang, bukan selamanya: aset gelnya buatan AI dan terlihat demikian (Risiko B). B layak dibuka lagi jika ada tekstur formula yang nyata (foto makro asli, atau cairan dari 3D/WebGL kita sendiri).

Usulan untuk PM (bukan keputusan):
- `P-VD-1`: pilih C untuk G2, dan pakai penanda langkah 01–04 dari A di chapter (bagian atas Treat A) sebagai navigasi chapter di C.
- `P-VD-2`: set latar C dibuat ulang sebagai render 3D (lantai dan dinding plester + cahaya jendela) oleh 3D Designer, supaya tidak ada gambar AI di Hero.
- `P-VD-3`: tekstur formula `06-Formula-Texture` tidak dipakai full-bleed di ukuran Hero sampai ada sumber nyata.

## Risiko B: asal-usul `06-Formula-Texture`
Asal-usulnya sekarang diketahui: keempat PNG (1254×1254) membawa manifest C2PA bertanda tangan OpenAI dengan `digitalSourceType: trainedAlgorithmicMedia`, generator `ChatGPT` / `gpt-image`, dibuat 2026-12-03. Jadi gambar ini buatan AI, bukan foto. Dilihat 1:1 di frame Hero B (setelah upscale Magnific 2×), tanda sintetisnya terlihat: gelembung terlalu bulat dan tersebar merata, tepi gel berupa pita kilap halus tanpa detail, permukaan terlalu bersih. Pada ukuran kecil masih meyakinkan; pada ukuran Hero mata terlatih akan melihatnya. Ini risiko nyata untuk arah B, dan bertentangan dengan catatan moodboard "Hindari CGI sintetis".

## Aset dan prompt
| Aset | Alat | Sumber / prompt | Dipakai di |
| --- | --- | --- | --- |
| `assets/render/*-d55.webp` (4 produk), `serum-d35`, `cleanser-big`, `serum-big` | Salinan lokal `luma-3d-preview-repo` di Chrome (Metal), kamera FOV 22°, elevasi 2–6°, jarak 0,34–0,55 m | Alpha dari difference matting (latar hitam vs putih); alas produk diukur dari pass tanpa bayangan lantai. Satu-satunya tambahan ke salinan preview: hook `setBg` dan `scene` di `window.__luma` | Semua frame |
| `arah-b/assets/gel.webp` (2508²) | Magnific upscale `ultra-sublime` 2×, grain 7, sharpness 7 | Input: `Cleanser-Sensory-Texture-V1.png` (Handover V7) | Hero B, Hero B mobile |
| `arah-b/assets/drop.webp` (3072×2048) | gpt-image-bridge (Codex) 1536×1024 + Magnific `ultra-sublime` 2× | "Macro photograph of a single drop of clear, very slightly plum-tinted silky serum hanging from the rounded tip of a clear glass pipette that enters from the top edge of the frame, just about to fall. The drop is backlit by a soft warm light source behind and slightly above it, so its edge glows and a tiny bright caustic sits inside the drop. Background is a deep, calm, dark muted plum (#3D272B to #5A3A48) with a soft out-of-focus warm glow behind the drop. The drop sits slightly left of centre at about 45% height, occupying about 18% of frame height; generous dark negative space on the right half. 100mm macro lens, f/4, shallow depth of field, real photographic micro detail, faint natural grain, no text, no logos, no bottle, no hands, no sparkles, no bokeh balls." Kilau bintang di dalam tetes diredam lokal dengan blur (PIL) | Treat B |
| `arah-c/assets/set-ivory.webp` (3072×2048) | gpt-image-bridge 1536×1024 + Magnific `ultra-sublime` 2× | "Empty still-life photography set, no objects, no products, no text. A matte warm ivory plaster wall meeting a matte warm ivory tabletop (colour close to #F8F1E7, slightly warmer in shadow toward #E9DCCB). Soft late-morning window light enters from the far left at a low angle and falls across the tabletop and the lower wall as a broad diffused band with a gentle, soft-edged shadow of a single window mullion; the right third of the frame falls off into a calm warm shade. Horizon line where wall meets table sits at about 62% of frame height. Shot on medium format, 80mm lens, eye level, deep depth of field on the empty surface, very fine natural film grain, no vignette, no plants, no props, no reflections, no gradients that look digital. Quiet, tactile, premium editorial." Di frame: CSS `saturate(.72) brightness(1.04)` agar mendekati Warm Ivory | Hero C, Hero C mobile |
| `arah-c/assets/set-plum.webp` (3072×2048) | gpt-image-bridge 1536×1024 + Magnific `ultra-sublime` 2× | Prompt sama dengan set Ivory, warna "dusty muted-plum … #906074 on the wall, #A57F90 where light lands, #6E4A5C in shade", horizon 64% | Treat C |
| `assets/fonts/*` | Google Fonts (OFL), subset latin | Marcellus, Instrument Serif italic, Inter variable | Semua |

Pemakaian layanan luar: **gpt-image-bridge 3 gambar** (kuota ChatGPT, tanpa biaya API). **Magnific 4 upscale × 180 kredit = 720 kredit** (saldo sebelum 141.728; biaya dicek dengan `simulate_cost` sebelum tiap jenis pekerjaan; di bawah batas ± 10 gambar, tanpa video). Yang dikirim ke luar hanya prompt di atas dan empat gambar tekstur/latar; tanpa nama atau data pribadi. Upload Magnific disimpan tidak terlihat di library (personal).

## Hasil cek
| Cek | Hasil | Cara |
| --- | --- | --- |
| Sembilan frame, ukuran tepat | 9/9, 1440×900 dan 390×844 | `sips` pada PNG |
| Teks tidak terpotong / keluar frame | 0 temuan | `shoot.mjs` membandingkan kotak setiap teks dengan frame; dicek juga visual ukuran penuh |
| Kontras teks ≥ 4,5:1 (besar ≥ 3:1), di atas gambar | Semua lulus setelah perbaikan (lihat di bawah) | Screenshot kedua dengan teks transparan; untuk setiap teks diambil persentil ke-5 luminans latar yang paling dekat warna teks (kasus terburuk, bukan rata-rata) |
| Teks sama dengan naskah Strategy | Semua string frame ditemukan verbatim di `strategy-arah.md` | Skrip mengambil teks DOM tiap frame dan mencarinya di naskah |
| Warna dan bentuk produk = render 3D | Produk utama tanpa filter apa pun; hanya diskalakan seragam | `grep filter` di sumber: filter hanya pada latar (B mobile, C) dan pada tiga produk belakang Treat C (`blur(5px) brightness(.66)`, efek kedalaman) |

Kontras terendah (persentil terburuk): Hero B mobile judul 4,15 (teks besar, butuh 3) dan subteks 4,77; Hero C judul 4,80; Treat C eyebrow 5,84; teks di Ivory polos 12,29. Dua yang semula gagal diperbaiki: subteks Hero B mobile 4,18 → 4,77 (latar gel dicerahkan 7%), tombol Hero C 4,41 → 12,29 (tombol garis diganti tombol berisi Ivory).

## Kritik sendiri (ukuran penuh) dan putaran perbaikan
| Frame | Dilihat pertama | Dikenali tanpa logo? | Bisa dihapus | Perubahan putaran 1 |
| --- | --- | --- | --- | --- |
| A Hero | Angka 01–04 | Ya, lewat empat label produk dan urutannya | Garis kolom vertikal Champagne (sudah dihapus) | Garis kolom dihapus (terlihat seperti tabel), produk diperbesar 0,262 → 0,30, alas produk dipasang tepat di garis dasar (render ulang dengan pass tanpa bayangan) |
| A mobile | Daftar bernomor | Ya | Tidak ada | Spasi DOM antar kata judul (pembaca layar membaca "Cleanse,prep,") |
| A Treat | Judul, lalu angka 03 | Ya, label serum | Angka 03 besar di kiri menduplikasi penanda langkah | Angka 03 dipindah ke kolom 3 di atas serum (sama dengan Hero), daftar bahan disejajarkan ke garis dasar |
| B Hero | Judul, lalu gel | Lemah: gel bisa milik brand mana pun; label botol yang menolong | Tidak ada | Gel diperbesar dan digeser supaya judul, subteks, dan tombol tidak di atas gelembung |
| B mobile | Judul | Lemah, sama | Tidak ada | Latar ditata ulang agar teks di bidang polos; dicerahkan untuk kontras |
| B Treat | Tetes | Lewat botol di sudut | Tidak ada | Botol diperkecil dan diturunkan karena menabrak teks; kilau bintang AI diredam |
| C Hero | Empat warna kaca | Ya | Tidak ada | Susunan diubah: semula serum menutupi label Toner; sekarang tidak ada label tertutup; produk diperbesar; teks pindah ke sisi teduh; bayangan dilunakkan |
| C mobile | Empat benda | Ya | Tidak ada | Tiga susunan dicoba; dua pertama menutupi teks atau "120 mL"; versi akhir benda di atas, teks di bawah |
| C Treat | Serum | Ya | Tidak ada | Judul tiga baris menabrak isi; dilebarkan jadi dua baris; saturasi produk belakang tidak lagi diubah (hanya blur dan redup) |

Skill `antislop-ui` dipakai sebagai daftar periksa: tidak ada gradien default, badge pil, panah di tombol, titik status, atau kartu seragam; tidak ada pola yang ditolak brief. `design-taste-frontend` tidak dimuat (waktu).

## Keputusan kecil (PM memutuskan diterima atau tidak)
- Frame chapter tidak memakai logo/nav; frame Hero memakai logo Handover V7 di kiri atas tanpa tautan nav lain (supaya tidak ada teks di luar naskah).
- Label langkah "Treat" dan "01 Cleanse … 04 Moisturize" dipakai sebagai penanda di frame Treat; kata-katanya dari peta alur Strategy. Nama bahan Treat A ditulis seperti di peta alur ("Niacinamide, Alpha Arbutin, Licorice Root Extract").
- Instrument Serif italic tidak dipakai di sembilan frame ini (aturan "paling banyak satu per frame" juga membolehkan nol). Tidak ada kata yang perlu aksen di naskah ini.
- Nomor di judul mobile A (01–04) bersifat dekoratif (`aria-hidden`); teks judul tetap sama dengan naskah.
- Skala produk: di setiap frame keempat produk diskalakan dengan faktor yang sama (skala fisik relatif benar); di C ada faktor kedalaman 1,05–1,06 untuk benda depan dan 0,985 untuk benda belakang.
- Tiga botol belakang di Treat C diredupkan dan diburamkan. Warna mereka tidak diubah di sumber, tetapi tampil lebih gelap dari render (efek bayangan dan kedalaman).

## Belum terbukti
- **Anggaran performa.** Belum diukur. Taksiran: A paling ringan (render produk ± 80 KB WebP masing-masing); latar B dan C saat ini 1,2–1,9 MB WebP pada 2–3K dan harus dikompres (AVIF 1440 px) untuk LCP ≤ 2,5 s di HP. Belum diuji.
- **Gerak.** Kalimat gerak per arah belum diprototipekan; pin/scrub dan anchor CTA C ke Collection (catatan Strategy) belum diuji.
- **Kesesuaian cahaya.** Render produk memakai studio preview (key depan-kiri), sedangkan latar C bercahaya jendela dari kiri. Saya mencoba varian cahaya samping di salinan preview, tetapi material produk sebagian besar membawa peta cahaya bawaan sehingga hasilnya hampir sama; varian itu tidak dipakai. Pencahayaan yang benar-benar menyatu butuh render 3D di set yang sama (`P-VD-2`).
- **Nada warna produk di frame.** Tidak ada filter pada produk utama, tetapi kecocokan nada terhadap master tidak saya ukur ulang dengan sampel piksel di frame ini; render-nya sama dengan preview fase 1.
- **Tekstur B nyata.** Tidak ada sumber tekstur formula yang bukan AI. Upscale Magnific `creative` (yang menambah detail) tidak dicoba.
- **Botol di Treat B.** Tetes keluar dari pipet AI, sementara botol di sudut masih berpipet; secara fisik keduanya tidak bisa terjadi bersamaan. Render serum terbuka (tanpa dropper) sudah dibuat di scratchpad tetapi leher terbukanya kurang meyakinkan, jadi tidak dipakai.
- **HP nyata dan Safari.** Frame hanya dilihat di Chrome headless.
- Model 3D sendiri berstatus konsep (handover edisi review, geometri belum diukur).

## Alat (tidak di-commit, ada di scratchpad sesi)
`capture.mjs` (render + matting), `matte.py`, `shoot.mjs` (screenshot frame + cek teks keluar), `contrast.mjs` + `contrast.py`, `texts.mjs`, `sites.mjs`. Bisa dipindah ke repo jika PM ingin cek ini bisa diulang.
