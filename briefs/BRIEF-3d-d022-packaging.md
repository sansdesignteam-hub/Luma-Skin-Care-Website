# Brief 3D: D-022 Kemasan (karton) empat produk di halaman preview

| | |
| --- | --- |
| Keputusan | **D-022** (`context/decisions.md` di main) |
| Model | Claude Fable 5.2, effort high. Alasan: geometri lipat, engsel, material, dan integrasi viewer sekaligus. |
| Commit dasar | `3d@8c3a9c3` |
| Branch kerja | `3d` (worktree `/Users/zaimmaulana/orca/workspaces/Luma/3d`) |

## Tujuan
Klien membuka halaman preview dan langsung paham seperti apa produk Luma beserta kotaknya: karton tertutup, karton dibuka dengan warna dalam yang muncul, dan produk di samping atau keluar dari kartonnya. Ini pratinjau konsep, bukan bukti siap produksi.

## Acuan (hanya dibaca; belum di-commit, jadi pakai path absolut main)
`R=/Users/zaimmaulana/Orca/projects/Luma/design/references`
- `R/LUMA-Secondary-Packaging-Developer-Handover-V1/`
  - `05-3D-Source-Files/*.blend`: titik awal, status provisional
  - `04-Structural-Dielines/*/Structure-and-Hinges.json`: panel, engsel, sudut tutup
  - `06-Materials-and-Textures/*`: atlas luar, atlas dalam, mask emboss (4096)
  - `07-Visual-References/*`: acuan tampilan V5 Clean
  - `08-Technical-Documentation/Stage-3A-Issue-Register.json`: 7 masalah terbuka
- `R/LUMA-3D-Production-and-Interaction-Master-Brief-V2.pdf` hal. 8–11, 15–17, 21
- `R/LUMA-3D-Visual-QA-Checklist-V1.pdf` hal. 7–14, 21

Jangan ubah, pindahkan, atau commit folder acuan. Turunan yang dipakai web (tekstur terkompres, GLB, crop referensi) disimpan dan di-commit di `design/3d/`.

## Yang dibuat
1. **Satu karton per produk**, skrip Blender headless yang bisa diulang, sumber di `design/3d/<produk>/`.
   - Ukuran handover apa adanya (L × D × T mm): Cleanser 58×54×165, Toner 58×54×168, Serum 44×42×125, Moisturizer 82×78×76; tebal 0,45 mm. Skala sama dengan model produk (meter).
   - Tutup utama, lidah, dan dua dust flap atas punya pivot di garis lipat dan bisa digerakkan terpisah; lidah mengikuti tutup.
   - Warna, teks, QR, dan logo hanya dari atlas V8, tanpa digambar atau diketik ulang. Kertas matte; tepi potong warm ivory hanya di potongan asli.
   - Emboss timbul halus hanya di wordmark depan dan logogram atas, dari mask V8.
   - Perbaiki masalah yang terlihat mata: garis putih di lipatan (S3A-01), tepi ivory di tempat salah (S3A-02), celah sudut (S3A-03), dan tembus antarpanel saat bergerak (S3A-06).
2. **Halaman preview**, memakai sistem visual D-020 yang ada:
   - Pilihan tampilan **Product / Carton / Product + carton** untuk tiap produk. `?product=` tetap bekerja; tambah `?view=product|carton|both`. Default tetap Product.
   - Carton: kontrol buka–tutup (slider 0–100% yang bisa digeser bolak-balik, plus tombol Open/Close). Urutan gerak wajar: lidah dan tutup dulu, lalu dust flap; menutup kebalikannya.
   - Product + carton: produk berdiri di samping karton, dan slider terpisah untuk mengeluarkan atau memasukkan produk lewat bukaan atas. Produk tidak boleh bergerak menembus flap: buka karton otomatis sebelum keluar.
   - Preset sudut, latar, Reset, dan FPS berlaku di semua tampilan. Detail karton: front wordmark, top logo, inner flap, fold/edge.
   - Compare untuk karton memakai render V5 Clean yang punya sudut setara. Jika kamera acuan tidak bisa disamakan, tampilkan side by side saja dan sembunyikan Overlay/Wipe, bukan overlay yang meleset.
   - Kontrol yang tidak berlaku di suatu tampilan disembunyikan. Teks UI bahasa Inggris. Label "Concept preview / not measured geometry" tetap ada, dan catatan karton masuk ke Known differences / Validation status / Assumed sizes.
3. Perbarui `build_single_html.mjs` bila perlu agar file tunggal tetap lengkap.

## Batas yang sudah diketahui
- **Cleanser:** dengan pompa searah logo (D-013), kedalaman 56,5 mm tidak muat menghadap depan (ruang dalam ± 53,1 mm). Jangan ubah karton, model botol, atau D-013. Di dalam karton, putar seluruh botol 90° sehingga nozzle searah lebar (sisa ± 0,3 mm per sisi; geser pusatnya sesuai). Saat sudah keluar, botol berputar kembali menghadap depan. Tulis di Known differences.
- **Moisturizer:** jar kita 56,6 mm di karton 82×78 mm, jadi longgar. Letakkan di tengah dasar, jangan diperbesar, dan jangan menambah insert. Catat.
- Pencahayaan produk memakai peta cahaya D-019; jangan mengubah tampilan produk yang sudah ada. Karton harus terlihat seruangan dengan produk: arah cahaya, bayangan kontak, dan skala sama.

## Di luar lingkup
Mekanik pompa, tutup, pipet, dan lid; cairan; `web/`; validasi manufaktur; perubahan artwork.

## Urutan kerja
**Tahap 1: Cleanser saja**, lengkap sampai halaman (model, tiga tampilan, buka–tutup, keluar–masuk). Lapor `worker_done` agar PM mereview. **Tahap 2: tiga produk lain** dikirim sebagai tugas lanjutan setelah review.

## Cek wajib
- [ ] 1440, 1280, dan 390: 0 error console, tanpa scroll horizontal, semua kontrol lama dan baru bekerja (perluas `check_d020.mjs`).
- [ ] FPS ≥ 50 saat orbit dan saat karton bergerak; nol render saat diam; reduced motion dan keyboard tetap bekerja.
- [ ] Karton dimuat hanya saat dipilih. GLB karton termasuk tekstur ≤ 2,5 MB per produk; folder preview total ≤ 20 MB. Teks kecil di panel tetap terbaca saat zoom detail.
- [ ] Sapuan buka–tutup dan keluar–masuk diperiksa di 0/25/50/75/100% dan di antaranya: ukur tembus antarpanel dan produk–karton, laporkan angkanya. Kontak yang disengaja dibedakan dari tembus.
- [ ] Warna panel luar, dalam, dan tinta diukur dari piksel render terhadap acuan V5 Clean atau nilai HEX di cahaya netral; jangan hanya dilihat.
- [ ] QR karton dari render detail bisa di-decode.
- [ ] Tampilan Product tidak berubah dari `8c3a9c3` (bandingkan piksel untuk keempat produk).

## Bukti: `reports/d022/<produk>/`
Contact sheet model vs V5 Clean (tertutup, atas, belakang, terbuka, inner flap, emboss, lipatan), rangkaian frame buka–tutup dan keluar–masuk, screenshot halaman 1440 dan 390, angka cek, README dengan status tiap S3A-01–07 (jangan menulis PASS tanpa bukti), "Belum terbukti", dan keputusan kecil.

## Batasan git
Commit kecil `feat(3d): D-022 …` + `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`. `design/3d/tools/node_modules` di worktree adalah symlink lokal; jangan di-commit, begitu juga `.agents/` dan `.codex/`. Jangan merge, push, deploy, atau publikasi; PM yang menerbitkan. Jika ragu, tanya PM lewat `ask`.
