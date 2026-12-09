# Catatan gerak (D-037 §3), belum diprototipekan

Satu kalimat per perpindahan, lalu rinciannya. Tanpa animasi di putaran ini; waktu dan easing adalah usulan untuk Developer.

## Varian Siang
**Hero berganti produk:** warna panel melebur ke warna produk berikutnya sementara botol lama turun keluar dari tepi bawah panel dan botol baru naik dari tepi yang sama, lalu kartu kanan mengganti isinya satu per satu.
- Pemicu: klik chip pemilih, panah kartu "Next", atau tombol panah keyboard. Tidak berganti otomatis.
- Urutan (± 700 ms): chip aktif berpindah (150 ms) → botol turun 120 px + pudar (250 ms, ease-in) bersamaan dengan lebur warna panel dan foto latar (400 ms) → botol baru naik (350 ms, ease-out) → judul berganti per baris (masker naik, 60 ms berselang) → kartu tekstur, How to use, dan Next lebur silang berurutan (80 ms berselang).
- Garis putus dari hotspot ke kartu tekstur digambar ulang terakhir (stroke-dashoffset, 300 ms).
- Gerak dikurangi: semua menjadi lebur silang 150 ms tanpa perpindahan posisi.

**Intro ke Hero:** logo kaca mengecil ke posisi logo di kiri atas panel sementara cahaya yang menyapu logo menjadi berkas cahaya diagonal di dinding panel.
- Video Intro berakhir pada logo kaca di tengah layar di atas Warm Ivory. Logo mengecil dan bergeser ke kiri atas (600 ms), lebur menjadi logo datar Espresso; panel Hero membuka dari tengah dengan radius 32 px (clip-path, 500 ms); botol naik terakhir.
- Kunjungan ulang dan gerak dikurangi: langsung Hero.

## Varian Malam
**Hero berganti produk:** cincin cahaya meredup dan berganti warna, botol lama tenggelam ke bawah dok sementara botol baru naik membelah judul baru yang masuk dari kiri dan kanan.
- Pemicu: segmen dok, panah dok, panah keyboard, geser di HP. Tidak otomatis.
- Urutan (± 900 ms): segmen aktif melebar (200 ms) → cahaya meredup ke 30% (200 ms) → setengah baris judul kiri bergeser keluar ke kiri dan kanan ke kanan (250 ms) sementara botol turun → warna cahaya berganti saat redup → botol baru naik (400 ms, ease-out) → judul baru masuk dari kedua sisi dan berhenti tepat di tepi botol → cahaya naik ke 100% (300 ms) → lensa tekstur lebur silang dan garisnya digambar ulang.
- Cairan di dalam botol boleh bergoyang sekali saat botol berhenti (D-024), hanya jika Hero memakai model 3D langsung; jika memakai gambar render, tidak ada goyangan.
- Gerak dikurangi: lebur silang 150 ms, cahaya tidak berkedip.

**Intro ke Hero:** pantulan cahaya di logo kaca melebar menjadi cincin cahaya panggung, logo mengecil ke kiri atas, dan botol naik ke tempat logo tadi berada.
- Video Intro berakhir pada logo kaca di atas hitam dengan satu kilau. Kilau itu membesar dan mengabur menjadi cincin (600 ms); logo mengecil ke kiri atas menjadi logo datar Ivory; botol naik dari bawah ke tengah; judul masuk dari kiri dan kanan.
- Perpindahan ini paling mulus dari keduanya karena Intro dan Hero berbagi latar gelap dan bahan kaca (D-035).

## Belum terbukti
Tidak ada yang diuji di browser. Lebur warna panel dan cincin cahaya memakai blur besar; biayanya di HP belum diukur. Anggaran video Intro (≤ 1 MB HP) belum diperiksa terhadap akhir video yang dibutuhkan perpindahan ini.
