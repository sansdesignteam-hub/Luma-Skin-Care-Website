# Bedah selera: acuan pengguna vs putaran 1 (D-037)

Visual Director · Claude Fable 5.2 · 2026-12-09. Dokumen internal; angka diukur dari piksel gambar acuan (koordinat dibaca pada resolusi asli, ketelitian ± 2% lebar frame), sebaran nada diukur dengan skrip (luminans relatif per piksel).

## Sumber yang dibuka
| Acuan | Cara dibuka | Catatan |
| --- | --- | --- |
| UAAYU Skin Care (Dribbble 26238390) | Chrome headless; halaman terbuka (HTTP 202). Shot berupa **video 800×600, 15,5 detik**, bukan gambar diam. Saya mengekstrak 16 frame (1 per detik) dan membaca semuanya. | Hanya resolusi 800×600 yang tersedia tanpa login; berkas asli ditolak (XML error). Frame disimpan di luar repo. |
| 01 Celesté bento (2048×1536) | Berkas di `design/references/user/taste-2026-12-09/` | |
| 02 Kuawii hero (1199×899) | idem | Hero = 688 px teratas |
| 03 Silea panggung gelap (736×414) | idem | |

## Sebelas ciri terukur
| # | Ciri | UAAYU | Celesté | Kuawii | Silea | Putaran 1 (B / C) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **Rentang nada** (gelap L<0,03 / tengah / terang L>0,5) | 4 / 21 / 75% | 9 / 48 / 43% | 6 / 34 / 60% | 59 / 23 / 17% | Hero B 2 / **91** / 7%; Treat C 0 / **99** / 1%. Hampir semuanya nada tengah: tidak ada putih, tidak ada gelap. |
| 2 | **Skala produk** terhadap tinggi frame | (wajah 100%, swatch 55%) | produk kartu 46% tinggi kartu | jar 65% tinggi hero, 37% lebar | botol ≥ 82%, terpotong | B: 84% tetapi di tepi; C: 4 benda 25–62%, tak ada yang dominan |
| 3 | **Terpotong tepi** | wajah terpotong 3 sisi | swatch terpotong 2 sisi | alas jar hilang di lumut; benda keluar dari kartu (kelapa, kayu) | alas botol terpotong tepi bawah, ditutup tab kaca | B: botol terpotong bawah (ya); C: semua benda utuh, berjarak dari tepi |
| 4 | **Hubungan teks dan produk** | judul menimpa foto | judul menimpa foto tekstur | judul di samping, garis hotspot melintasi produk | produk menembus 4 baris judul, menutup ± 20% tiap baris | Teks dan produk tidak pernah bersentuhan; dua zona terpisah |
| 5 | **Radius panel / kartu** | kartu luar 2,0% lebar; ubin 1,5% | 2,3% lebar (48 px) | 3,7% lebar (44 px) | tab bawah ± 5% | 0–2 px; tidak ada panel sama sekali |
| 6 | **Celah dan margin** | margin luar 7% | celah 1,0%, margin 2,0% | full-bleed, kartu inset 5% | full-bleed, inset teks 4% | margin 5%, tanpa kisi |
| 7 | **Cahaya / glow** | datar, tanpa glow | berkas cahaya kabur diagonal di panel hijau | gradien udara + embun | satu cincin cahaya besar kabur, ± 17% frame terang, sisanya hitam | C: cahaya jendela AI di dinding; B: tidak ada. Tidak ada sumber cahaya yang menjadi bagian komposisi |
| 8 | **Label mikro** | "(1) Eye make up", ± 1,1% lebar | "• HOW TO USE", 0,8% lebar, kapital tebal | 12 px putih di ujung garis | "//" + kapital 0,8% lebar | tidak ada label mikro; hanya judul, subteks, tombol |
| 9 | **Kepadatan UI** (jumlah elemen UI di luar judul, subteks, tombol) | 3 hotspot, 3 chip bernomor + thumbnail, 3 pil tag, 3 pil nav | 2 pil, 1 chip kaca, daftar 3 baris bergaris, 7 ubin | nav 4 butir, 2 hotspot bergaris, 3 kartu, pil + lingkaran panah | 2 blok mikro, 1 tombol bola kaca, 1 tab kaca, cincin titik | 0 (hanya logo) |
| 10 | **Tombol** | pil gelap + ikon; lingkaran chevron | pil putih + panah | pil putih 165×52 + lingkaran hitam 48 | bola kaca Ø 8% lebar | persegi, radius 2 px, tanpa ikon |
| 11 | **Ruang kosong dan warna** | ± 55–75% kanvas terang kosong; satu keluarga warna (8 swatch semuanya hangat) | tiap ubin satu warna bahan | satu warna (hijau) + putih + hitam | hitam + satu warna cahaya + warna botol | B: nol ruang kosong (tekstur penuh); C: kosong tetapi tanpa struktur |

Ciri tipografi tambahan: UAAYU mencampur huruf awal serif italic dengan sans; Celesté membuat satu kata italic tipis di tengah judul. Keduanya memberi satu aksen per judul. Putaran 1 memakai nol aksen (Instrument Serif tidak dipakai).

## Kenapa putaran 1 terasa di bawah standar ini
1. **Datar secara nada.** Ini temuan paling terukur: 91–99% piksel nada tengah. Semua acuan punya puncak terang dan dasar gelap yang jelas. Rose di atas rose, plum di atas plum.
2. **Tidak berlapis.** Di semua acuan sesuatu menimpa sesuatu: judul di atas foto, produk menembus judul, chip kaca di atas gambar, benda keluar dari kartu. Putaran 1 menaruh teks dan produk di dua zona yang tidak bersentuhan, jadi terbaca sebagai poster, bukan antarmuka.
3. **Kosong dari UI.** Nol elemen antarmuka selain logo dan satu tombol persegi. Acuan terasa "produk digital sungguhan" karena ada nav, chip, hotspot, pemilih, kartu. Larangan putaran 1 (tanpa pil, tanpa panah, tanpa kartu) membuang persis hal yang disukai pengguna.
4. **Produk tidak memimpin.** C membagi perhatian ke empat benda sedang; B menaruh botol di sudut. Acuan selalu satu benda sangat besar yang terpotong tepi.
5. **Tidak ada sistem.** Tidak ada kisi, radius, atau label berulang yang bisa dikenali dari satu frame ke frame berikutnya; Hero juga tidak menunjukkan bahwa ia bisa berganti produk.
6. **Cahaya hanya gambar latar.** Di Silea dan Celesté cahaya adalah elemen komposisi. Di putaran 1 ia tempelan foto AI di belakang.

## Yang saya ambil, dan yang tidak
Diambil (struktur): satu produk raksasa terpotong tepi; panel dan kartu radius 32 px (2,2% lebar); celah 16 px dan margin 20 px; pil + lingkaran panah; chip kaca di atas gambar; hotspot dengan garis; label mikro "(01) Kata" 12 px kapital; daftar bernomor bergaris 1 px; satu kata aksen Instrument Serif italic per judul (varian Siang); judul kapital yang dibelah produk dan satu cincin cahaya (varian Malam).

Tidak diambil: angka klaim ("3X", "2k+"), deretan avatar, tag klaim di swatch ("Sensitive Friendly"), wajah model, penanda "//" dan cincin titik Silea (tanda khas mereka), lumut dan properti alam Kuawii, judul sans-serif.

Catatan jujur: skill `design-taste-frontend` melarang hero gelap dan efek cahaya untuk situs produk non-teknologi, dan melarang ungu. Acuan pengguna (Silea) dan palet brand (Muted Plum) menang atas aturan skill itu; saya pakai skill tersebut hanya sebagai daftar periksa (satu sistem tombol, satu skala radius, kontras, tanpa keterangan di bawah gambar).
