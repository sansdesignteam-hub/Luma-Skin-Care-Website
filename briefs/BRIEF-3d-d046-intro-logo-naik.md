# Brief 3D Designer: D-046 video logo kaca naik, berputar, dan keluar

| | |
| --- | --- |
| Keputusan | **D-046**; tetap D-036, D-041 |
| Model | Claude Fable 5.2. Alasan: kaca bening bergerak, harus tetap terbaca di latar gelap polos |
| Commit dasar | `3d` terbaru (`7ee9157`) |
| Branch kerja | `3d` |
| Acuan | `/Users/zaimmaulana/Orca/projects/Luma/design/references/user/intro-2026-12-10/01-bright-biotech-logo-naik-berputar.jpg` (objek kristal naik dan berputar di tengah layar gelap), situs https://www.brightbiotech.co.uk/ ; layout keseluruhan `/Users/zaimmaulana/Orca/projects/Luma/design/references/user/intro-2026-12-10/02-duyu-layout-empat-sudut.jpg` |

Pengguna mengganti alur Intro (D-046). Video D-045 tidak dipakai lagi. Logo kaca kini tampil di latar coklat polos, naik dari bawah ke tengah sambil berputar, berputar pelan selama loading, lalu naik keluar layar.

## Yang dibuat
Tiga klip yang disambung Developer, semuanya di latar **Espresso Plum #3D272B polos** sampai ke tepi frame (tanpa gradasi latar; boleh pendar halus di sekitar logo seperti acuan, tetapi tepi frame harus persis #3D272B setelah encode):
1. **Masuk** (± 1,2–1,6 dtk): logomark mulai di bawah frame (tak terlihat), naik ke tengah sambil berputar pada sumbu vertikal, melambat dan berhenti di tengah.
2. **Putar** (loop mulus, ± 2–3 dtk): logo di tengah berputar pelan. Frame terakhir menyambung ke frame pertama tanpa lompatan. Diputar berulang selama loading.
3. **Keluar** (± 0,6–0,9 dtk): dari posisi tengah, logo naik cepat sampai keluar dari atas frame. Klip berakhir dengan frame latar polos.

Klip 1 berakhir di pose yang sama dengan frame pertama klip 2, dan klip 3 bisa dimulai dari frame mana pun di klip 2. Jika itu sulit, usulkan cara lain, misalnya klip 3 dimulai dari pose depan dan Developer menunggu loop mencapai pose itu. Catat pilihanmu.

- Kaca bening D-041 harus tetap terbaca di latar gelap: rim light, pantulan, dan pembiasan cahaya Champagne. Sudut terbaik untuk membaca tiga kelopak ada di pose depan.
- Ukuran logo di tengah: tingginya ± 28–32% tinggi frame landscape. Catat posisi dan ukurannya.
- Format: 16:9 1920×1080 dan 9:16 1080×1920. Encode AV1 dan H.264 MP4. Total ketiga klip ≤ 2,5 MB untuk desktop dan ≤ 1 MB untuk HP. Sertakan poster frame pertama tiap klip (AVIF).
- Cek: warna tepi frame #3D272B di AV1 dan H.264 (ukur pikselnya, jangan perkiraan), sambungan loop tanpa lompatan, tidak ada kedipan antarframe, tidak ada banding pada pendar.
- Master urutan PNG simpan di luar git (`/Users/zaimmaulana/Orca/workspaces/Luma/_render-masters/d046-intro/`).

## Di luar lingkup
Kode `web/`, wordmark, render Hero.

## Bukti: `reports/d046-3d/`
README: durasi tiap klip, pose sambungan, posisi dan ukuran logo, ukuran file, hasil ukur warna tepi, contact sheet tiap klip, **hal yang belum terbukti**.

## Batasan git
Commit kecil di branch `3d`: `feat(3d): D-046 …`, ikuti aturan Git LFS. Jangan push, merge, atau deploy. Pertanyaan lewat `ask`.
