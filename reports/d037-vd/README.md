# Laporan D-037 (Visual): F2 putaran 2, gabungan B + C dengan selera acuan pengguna

Peran: Visual Director · Model: Claude Fable 5.2 · Branch: `visual` · Tanggal: 2026-12-09
Brief: `briefs/BRIEF-vd-d037-f2-putaran2.md` · Keputusan acuan: D-037 s.d. D-040, D-028, D-030, D-031, D-034, D-035
Status isi: **usulan**, belum disetujui pengguna. Luma adalah konsep portofolio; isi ilustratif.

## Ringkasan
Delapan frame selesai dalam dua varian: **Siang** (bento terang; acuan UAAYU, Celesté, Kuawii) dan **Malam** (panggung gelap; acuan Silea). Keduanya memakai render 3D kita untuk produk, naskah Strategy arah B dan C, dan pemilih empat produk di Hero. Pembanding: `design/f2/r2/index.html` (dibuka langsung dari berkas).

## Keluaran
| Path | Isi |
| --- | --- |
| `design/f2/r2/index.html` | Pembanding dua varian, filter per varian, ringkasan, rekomendasi, gambar banding |
| `design/f2/r2/{siang,malam}/hero-cleanser.png` · `hero-serum.png` · `treat.png` (1440×900) · `hero-mobile.png` (390×844) | Delapan frame |
| `design/f2/r2/{siang,malam}/hero.html?p=cleanser|serum` · `hero-mobile.html` · `treat.html` + `.css` `.js` | Sumber. Hero adalah satu berkas; produk berganti lewat data (`assets/data.js`) |
| `design/f2/r2/selera.md` | Bedah selera: 11 ciri terukur, banding dengan putaran 1 |
| `design/f2/r2/kritik.md` | Tiga kekalahan per frame Hero, dua putaran, dan yang tersisa |
| `design/f2/r2/gerak.md` | Catatan gerak per varian (ganti produk, Intro ke Hero) |
| `design/f2/r2/teks-baru.md` | Semua teks baru, berstatus draf, dengan sumber label |
| `design/f2/r2/banding/` | Enam gambar berdampingan dengan acuan (tinggi sama) + empat keadaan putaran 0 |
| `design/f2/r2/assets/` | Token dan komponen (`r2.css`), data produk, dua latar AI, empat tekstur formula |
| `reports/d037-vd/kontras.txt` · `alat/` | Hasil ukur kontras tiap teks; skrip screenshot, kontras, ukur nada, banding |

## 1. Bedah selera (singkat; lengkap di `selera.md`)
Shot UAAYU terbuka; isinya video 800×600, saya ekstrak 16 frame di luar repo. Temuan paling terukur: **putaran 1 hampir seluruhnya nada tengah** (Hero B 91%, Treat C 99% piksel di antara gelap dan terang), sedangkan semua acuan punya puncak terang dan dasar gelap (Silea 59% hitam; UAAYU 75% terang). Lima sebab lain: teks dan produk tidak pernah bertumpuk; nol elemen antarmuka selain logo dan satu tombol persegi; produk tidak memimpin; tidak ada sistem yang berulang; cahaya hanya foto latar.

Hasil ukur frame baru: Siang Hero 8 / 28 / 64% (gelap / tengah / terang; Kuawii 6 / 34 / 60), Malam Hero 53–60 / 33–38 / 7–9% (Silea 59 / 23 / 17). Malam masih kurang terang di puncaknya dibanding Silea.

## 2. Alasan per varian
**Siang.** Kanvas Warm Ivory, margin 20 px, celah 16 px, radius 32 px. Panel Hero berwarna produk aktif (blush untuk Cleanser, mauve untuk Serum) dengan botol setinggi ± 94% frame, terpotong tepi bawah. Garis putus menyeberang dari hotspot di botol kaca (C) ke kartu tekstur formulanya (B): inilah gabungan B + C dalam satu gerak mata. Judul Marcellus huruf kecil dengan satu kata Instrument Serif italic. Pemilih: empat chip bernomor di dasar panel + kartu "Next". Treat: botol berdiri di depan tekstur serumnya sendiri, dan kartu rak (empat produk pada skala sama) membuktikan "the smallest bottle".

**Malam.** Latar `#0B0607`, satu cincin cahaya berwarna produk, botol di tengah membelah judul Marcellus kapital di spasi kata (setiap kata tetap terbaca; Silea kehilangan 2–3 huruf per baris). Lensa bundar memperlihatkan makro formula (B) yang terhubung garis ke botol (C). Pemilih: dok kaca gelap, segmen aktif melebar. Treat: tiga bahan label sebagai daftar bergaris, tetes serum di panel kaca.

**Marcellus (D-030).** Menurut saya selera acuan tercapai dengan Marcellus: kapitalnya berproporsi Romawi dan kuat pada 130–184 px (Malam), huruf kecilnya cukup hangat untuk bento (Siang). Saya **tidak** membuat frame pembanding Inter karena tidak melihat kebutuhannya; tidak ada usulan ganti font.

## 3. Rekomendasi
`P-VD-4`: **Malam untuk Intro, Hero, dan empat chapter produk; Siang untuk section isi** (Four boxes, Collection, Human moment). Jika harus satu, Malam. Alasan: (1) paling dekat dengan acuan yang paling berbeda dari putaran 1; (2) menyambung dengan Intro logo kaca tanpa pergantian latar; (3) kaca dan warna produk tampil paling kuat. Risiko: botol belum diterangi panggungnya, dan blur besar belum diuji di HP.

Usulan lain (PM yang memutuskan):
- `P-VD-5`: saat Hero berganti produk, judulnya ikut berganti. Untuk Serum saya memakai judul Treat dari naskah; Strategy perlu menulis judul Hero untuk Toner dan Moisturizer.
- `P-VD-6`: 3D Designer merender keempat produk dengan cahaya belakang berwarna (untuk Malam) dan render besar Toner serta Moisturizer (sekarang hanya Cleanser dan Serum yang punya render besar).
- `P-VD-7`: tekstur formula dibuat dari 3D/WebGL kita atau foto makro asli sebelum G3; gambar AI sekarang hanya penanda tempat.

## 4. Aset dan prompt
| Aset | Alat | Sumber / prompt | Dipakai di |
| --- | --- | --- | --- |
| Render produk (`design/f2/assets/render/*.webp`) | Dari putaran 1 (preview 3D kita), tidak diubah | Lihat `reports/d029-vd/README.md` | Semua frame |
| `r2/assets/tex-{cleanser,toner,serum,moisturizer}.webp` | Konversi WebP q88 dari Handover V7 `06-Formula-Texture` (1254², buatan AI menurut C2PA) | Tanpa upscale | Kartu tekstur, lensa, panel Treat Siang |
| `design/f2/arah-b/assets/drop.webp` | Dari putaran 1 (gpt-image + Magnific) | Lihat laporan D-029 | Treat kedua varian |
| `r2/assets/bg-blush.webp` (1254²) | gpt-image-bridge (Codex), 1 gambar | "Empty studio backdrop photograph, no objects, no products, no text. A smooth matte plaster wall in pale blush rose (close to #EBCFC6, lit areas #F4E1DA, shaded areas #DDB3A8). Soft warm sunlight passes through ribbed frosted glass that is out of frame and falls on the wall as several broad, very soft, out-of-focus diagonal bands of light running from upper left to lower right, with faint glass caustic ripples inside the bands. Light is brightest in the upper-left third and falls off to a calm, even shade toward the lower right. Very fine paper-like surface grain, medium format camera, 80mm lens, no vignette, no props, no plants, no floor line, no horizon, no gradients that look digital. Quiet premium editorial beauty campaign backdrop." | Panel Hero Siang, Cleanser |
| `r2/assets/bg-mauve.webp` (1254²) | gpt-image-bridge, 1 gambar | Prompt sama, warna "pale dusty mauve plum (close to #DCC6D0, lit areas #EBDDE4, shaded areas #C2A3B2)", "cool-warm daylight" | Panel Hero Siang, Serum |
| Cahaya panggung Malam, butir film, bayangan botol | CSS (cincin blur, mask, noise SVG; bayangan dari siluet render) | Bukan gambar | Malam; bayangan di Siang |

**Layanan luar:** gpt-image-bridge 2 gambar (kuota ChatGPT). **Magnific: tidak dipakai di putaran ini** (0 gambar, 0 kredit; saldo tidak dicek). Yang dikirim ke luar hanya dua prompt di atas; tanpa gambar, nama, atau data pribadi. Dribbble dibuka dengan Chrome headless tanpa login.

## 5. Hasil cek
| Cek | Hasil | Cara |
| --- | --- | --- |
| Delapan frame, ukuran tepat | 8/8: enam 1440×900, dua 390×844 | `sips` |
| Teks tidak keluar frame | 0 temuan | `alat/shoot.mjs` membandingkan kotak tiap teks dengan frame. Dua kartu bawah mobile Siang sengaja terpotong lipatan (ditandai `data-bleed`) |
| Teks terpotong atau menumpuk tak disengaja | Tidak ada yang saya temukan saat melihat tiap frame ukuran penuh. Judul Malam sengaja diselipkan di balik botol; setiap kata utuh kecuali tepi huruf terdekat (T, E, D, G) | Mata; tidak ada cek otomatis untuk tumpang tindih |
| Kontras ≥ 4,5:1 (besar ≥ 3:1), termasuk di atas gambar | **0 gagal**; terendah 5,71:1 (subteks Hero Malam Cleanser) | `alat/contrast.mjs`: latar dari screenshot dengan teks transparan, persentil ke-5 per teks; rincian di `kontras.txt`. Sebelum perbaikan: 48 gagal |
| Tanpa klaim, angka hasil, bukti sosial | Tidak ada di teks halaman | Dibaca ulang; lihat `teks-baru.md` |
| Teks utama = naskah Strategy | 9/9 string ditemukan verbatim di `strategy-arah.md` | Skrip |
| Produk dan label = render 3D | Render tidak diubah; hanya diskalakan seragam, diberi `drop-shadow`, dan dipotong tepi frame | `grep filter`: satu-satunya filter warna ada pada tiga produk non-aktif di kartu rak Treat Siang (opasitas 62%, saturasi 80%), disengaja |
| Pembanding terbuka tanpa server | Ya; 0 tautan rusak | Chrome headless dari `file://` |

Catatan cek: frasa pada botol ("Gentle Cleanse & Balance", "Even Skin Tone & Radiant Glow") adalah artwork label di render, bukan teks halaman. Jika PM menganggapnya klaim, itu urusan label, bukan frame ini.

## 6. Belum terbukti
- **Selera.** Saya menilai kedua varian jauh lebih dekat ke acuan daripada putaran 1, tetapi itu penilaian saya; pengguna belum melihatnya.
- **Kekalahan tersisa terhadap acuan** (rinci di `kritik.md`): botol Malam tidak diterangi panggungnya; tidak ada benda di depan produk pada Siang; puncak terang Malam 7–9% vs Silea 17%.
- **Hanya dua dari empat keadaan Hero** yang dibuat (Cleanser, Serum). Toner dan Moisturizer belum punya judul maupun render besar; jar yang lebar dan pendek belum diuji di komposisi botol tinggi, terutama judul terbelah di Malam.
- **Gerak.** Hanya tertulis (`gerak.md`), tidak diprototipekan.
- **Performa.** Tidak diukur. `backdrop-filter` dan blur 80–95 px di Malam berpotensi mahal di HP; latar 1254² belum dikompres untuk LCP.
- **HP nyata, Safari, Firefox.** Frame hanya dirender di Chrome headless; `color-mix` dan `mask-composite` belum dicek di Safari.
- **Nada warna produk terhadap master** tidak diukur ulang; render sama dengan putaran 1. Di Malam, pendar tepi dan latar gelap mengubah kesan warna walau piksel produk tidak diubah.
- **Tekstur dan latar masih gambar AI** (D-038 mengizinkan untuk eksplorasi).
- **Acuan UAAYU** hanya dibaca dari video 800×600.
- **Skill.** `antislop-ui` dan `design-taste-frontend` dipakai sebagai daftar periksa; pipeline dan gate `design-taste-frontend` tidak dijalankan karena keluaran ini frame statis, bukan halaman. Dua aturannya (tanpa hero gelap di luar situs teknologi, tanpa ungu) sengaja dilanggar karena acuan pengguna dan palet brand.
