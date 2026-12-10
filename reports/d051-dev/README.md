# D-051 Developer: dok produk Hero alternatif B

Peran: Developer · Model: Claude Opus 5.5 · Branch: `dev-d045-intro-hero` · Tanggal: 2026-12-10
Acuan: alternatif B di `design/f2/dok/index.html` dan `reports/d050-vd/ukuran.json` (Visual, D-050), dengan dua perubahan pengguna (D-051). Commit kode: `2eb2e7b` (dok) dan `f73d8d6` (nama aksesibel tab).

## Yang dibangun
- **Kapsul tab** (B): kaca `rgba(252,250,247,.74)` + `blur(24px) saturate(1.15)`, garis dalam `rgba(61,39,43,.12)`. Desktop: tinggi 76, padding 6, radius 38, empat tab 188 × 64 radius 32 dengan celah 2, cakram ivory 48 dengan garis dalam `rgba(61,39,43,.06)`, nama Marcellus 17 dan "01 · Cleanse" Inter 12. Penanda aktif espresso 64 bergeser 0,5 dtk `power3.inOut`, tanpa animasi saat reduced motion. Lebar dok 938, sama untuk keempat produk.
- **Perubahan 1, thumbnail.** Tiap thumbnail ditaruh dengan titik tengah kotak produknya (`product_box_px` dari manifest 3D) tepat di tengah cakram, horizontal dan vertikal, bukan rata bawah lagi. Botol: kotak produk setinggi 36 px di cakram 48. Jar Moisturizer disamakan **bobot optiknya**, bukan tingginya: bobot = luas piksel produk × kontras luminans terhadap cakram (`web/scripts/thumb-weight.mjs`). Pada tinggi kotak 36 bobotnya Cleanser 198, Toner 211, Serum 237, Moisturizer 720. Jar diskalakan ke √(215 ÷ 720) = 0,547, jadi kotaknya 19,7 px tinggi (B lama: 30,8), dan bobotnya menjadi 216, sama dengan rata-rata botol 215. Piksel jar yang terlihat 19 × 20 px, botol 12 × 36 px.
- **Perubahan 2, panah.** Dua tombol bulat terpisah, masing-masing lingkaran sendiri dengan kaca dan garis yang sama dengan kapsul. Diameternya sama dengan tinggi kapsul (76 desktop, 56 HP), dan celahnya 8 px dari kapsul ke panah pertama dan antarpanah. Hover: lingkaran putih `.72` di dalam padding 6, sama dengan hover tab (64 desktop, 44 HP). Fokus keyboard: outline 2 px espresso, offset 2.
- **HP**: hanya cakram, seperti B. Supaya 4 cakram + 2 panah bulat muat di 375 px dengan target sentuh ≥ 44, ukuran HP menjadi kapsul 56, padding 6, tab 44, cakram 38, panah 56, celah 8. B memakai 60/48, tetapi dengan dua panah bulat setinggi 60 sisa ruang untuk tab di 375 px tidak cukup (187 px untuk 192). Lebar dok `min(100% − 40px, 350px)`, di tengah. Celah antartab otomatis: 11,3 px di 390, 6,3 px di 375. Penanda aktif espresso 44 terlihat sebagai cincin 3 px di sekeliling cakram.
- **Aria dan keyboard tetap**: `role=tablist` "Choose a product", tab dengan `aria-label` nama lengkap, `aria-selected`, `aria-controls`, roving tabindex, panah kiri/kanan, Home dan End. Tombol "Previous product" dan "Next product" ada di urutan Tab setelah tablist. Teks di tab `aria-hidden`; `aria-label` = nama lengkap + nomor dan langkah ("Purifying Gel Cleanser, 01 · Cleanse"), jadi teks yang terlihat di desktop ada di nama aksesibel (WCAG 2.5.3). Dok D-046 gagal audit Lighthouse `label-content-name-mismatch` (tidak dibobot, jadi A11y tetap 100); sekarang lulus.
- **Pemusatan dok** sekarang memakai `margin-inline: auto`, bukan `translateX(-50%)`, jadi gerak masuk sesudah Intro (GSAP `y`) tidak perlu menjaga `xPercent`. Posisi dok dan penanda sesudah Intro sama persis dengan Intro dilewati (diukur di 1440 × 900 dan 390 × 844).

## Cek
| Cek | Hasil |
| --- | --- |
| Ukuran dan tata letak (`cek-dok.txt`, `web/scripts/dock-check.mjs`) | **61/61 lulus** di 1440×900, 1280×800, 768×1024, 390×844, 375×667: lebar dok sama untuk keempat produk; muat tanpa gulir samping; panah bulat setinggi kapsul; jarak kapsul → panah = antarpanah (8); kaca, garis, dan blur panah identik dengan kapsul; target sentuh terkecil 64 (desktop) dan 44 (HP); teks tidak meluap; penanda aktif tepat di atas tab terpilih (selisih < 0,05 px); thumbnail termuat; console bersih |
| Tengah thumbnail dari piksel (`cek-tengah-piksel.txt`, `web/scripts/dock-center-pixels.mjs`) | Kotak piksel produk di screenshot DPR 2 dibandingkan dengan tengah cakram: selisih Cleanser 0,00, Toner ≤ 0,17, Moisturizer ≤ 0,5 (vertikal, desktop), Serum 0,33 horizontal (HP) dan 0,75 vertikal. Selisih Serum muncul karena ujung pipet putih hampir sewarna cakram dan tidak terhitung (tinggi terdeteksi 34,5, bukan 36). Menurut CSS, tengah kotak produk ada tepat di tengah cakram (0,01 px) |
| Keyboard (`cek-keyboard.txt`, `web/scripts/keys.mjs`) | **19/19 lulus**: tab aktif terjangkau dengan Tab, ArrowRight dan Home memilih produk dan memindah fokus, Tab berikutnya ke tombol panah, Previous berputar ke produk terakhir, fokus terlihat (outline solid), geser di HP, Intro, menu |
| Lighthouse (`lighthouse/`) | Median 3 run (Lighthouse 13.8, `web/scripts/lighthouse-d046.sh`). Intro aktif mobile: Perf 100 (98/100/100) · A11y 100 · BP 100 · LCP 1,66 s · TBT 46 ms (175/46/46) · CLS 0. Intro aktif desktop: Perf 100 · A11y 100 · BP 100 · LCP 0,37 s · TBT 0 ms · CLS 0. Intro dilewati mobile: Perf 100 · A11y 100 · BP 100 · LCP 1,51 s · TBT 0 ms · CLS 0. Intro dilewati desktop: Perf 100 · A11y 100 · BP 100 · LCP 0,36 s · TBT 0 ms · CLS 0. **A11y 100 di semua 12 run**; `label-content-name-mismatch` lulus di desktop (di HP tidak berlaku karena tab tanpa teks terlihat). Elemen LCP tetap gambar Serum. Load average mesin 9–30 selama run (Blender berjalan) |

## Screenshot
- `dok-<viewport>-<produk>.png`: dok per produk aktif, DPR 2, potongan di sekitar dok. Desktop 1440×900 dan 1280×800, tablet 768×1024, HP 390×844 dan 375×667.
- `penuh-<viewport>-<produk>.png`: layar penuh 1440×900, 390×844, 375×667 per produk.
- `keadaan-<viewport>-hover-toner|hover-panah|fokus-tab|fokus-panah.png`: hover tab non-aktif, hover panah (desktop), fokus keyboard pada tab aktif dan pada panah Next.
- `shots/`: screenshot fokus dari `keys.mjs`.
- `ukuran.json`: semua kotak (dok, kapsul, tab, cakram, gambar, panah, penanda) per viewport dan produk.

## Keputusan kecil yang diambil Developer
PM yang memutuskan diterima atau tidak.
1. **Ukuran HP 56/44** (B: 60/48), supaya panah bulat setinggi dok tetap muat di 375 px dengan target 44.
2. **Bobot optik = luas × kontras luminans**, disamakan dengan rata-rata ketiga botol. Ketiga botol tetap setinggi 36 (tidak saling disamakan bobotnya, selisihnya 198–237), supaya barisnya rata.
3. **Tengah = tengah kotak produk** dari manifest 3D, bukan pusat massa piksel. Pusat massa botol sedikit lebih rendah (bahu lebar), jadi botol akan tampak naik bila dipusatkan dengan pusat massa.
4. **Hover panah** berupa lingkaran di dalam padding, sama dengan hover tab, bukan mengganti seluruh kaca. Putih `.72` di atas kaca `.74` hampir tidak terlihat bila dipakai untuk seluruh lingkaran.
5. Dok di tablet potret (768) memakai susunan HP dengan lebar 350 di tengah.

## Belum terbukti
- Safari dan iPhone/Android nyata: `backdrop-filter` pada tiga elemen kaca dan ketajaman thumbnail kecil (jar 15 × 15 px di HP) hanya dilihat di Chrome headless.
- Bobot optik diukur dengan rumus, bukan diuji ke orang; Visual dan pengguna perlu melihat `dok-1440x900-*.png` dan `dok-390x844-*.png`.
- Gerak penanda di HP sekarang bergeser seperti desktop (sebelumnya pil HP melebar); belum dinilai Visual.
- HP lanskap (lebar < 1000) memakai susunan HP seperti sebelumnya; tidak diperiksa ulang.
