# Log rilis

Satu baris per rilis ke production. Detail bukti ada di `reports/dNNN/`.

| Tanggal | Keputusan | Merge ke main | Deploy | Cek production | Belum terbukti |
| --- | --- | --- | --- | --- | --- |
| | D-NNN | `<sha>` | `<url / id>` | Lighthouse m/d median: · fungsi: | |
| 2026-12-04 | D-021 | — (repo terpisah dari 3d@8c3a9c3; main tidak berubah) | https://luma-3d-preview.vercel.app (dpl_EwzrJfknsdUaPvWSWrX6PHzUmSyj, repo github.com/sansdesignteam-hub/Luma-3D-Preview@6cee522 terhubung ke Vercel, project Vercel `luma-3d-preview`, tim Sans Brothers) | Lighthouse belum diukur · fungsi: 4 produk dimuat 1,6–2,0 dtk di Chrome, 0 error console | Safari; HP nyata; Lighthouse |
| 2026-12-07 | D-022 | — (repo terpisah dari 3d@02b0293; main tidak berubah) | https://luma-3d-preview.vercel.app (repo github.com/sansdesignteam-hub/Luma-3D-Preview@c2d19de) | 12 kombinasi (4 produk × product/carton/both) dimuat dari URL production di Chrome, 0 error; di branch 3d: 970/970 cek halaman, penetrasi 0, regresi Product 72/72 identik | Safari; HP nyata; QR dengan kamera HP; celah sudut penutup 2,65–3,17 mm²; emboss hanya normal map; S3A-03/04/05/07 terbuka; Lighthouse |
| 2026-12-08 | D-023 | — (repo terpisah dari 3d@699a4a3; main tidak berubah) | https://luma-3d-preview.vercel.app (repo github.com/sansdesignteam-hub/Luma-3D-Preview@cd4485b) | 12 kombinasi dimuat dari URL production di Chrome, 0 error; di branch 3d: tembus karton 0 di 4 produk, 970/970 cek halaman, penetrasi 0, FPS terendah 56,9, Product view 72/72 sama di luar label | Safari; HP nyata; GPU lemah; QR dengan kamera HP; pinggiran terang wordmark terlalu tebal dari sisi teduh; emboss 0,40 mm di atas rentang uji Master Brief 0,10–0,20 mm; S3A belum dinilai ulang (D-025) |
