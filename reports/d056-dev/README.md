# D-056 Intro HP 4–5 dtk

Di HP (`(max-width: 599px), (max-height: 499px)`), Intro kini selesai **4,64–4,71 dtk** sejak navigasi tanpa throttling. Sebelumnya 6,85–6,94 dtk. Desktop dan tablet tidak berubah (6,83–6,91 dtk).

Semua tahap tetap ada dengan urutan yang sama. Cek ringan D-054 tanpa Lighthouse (D-055), Chromium headless, build produksi.

## Perubahan

Semua angka HP ada di `TIMING_PHONE` (`web/src/intro/media.ts`):

- Klip Masuk, Putar, dan Keluar diputar 1,25×. Ketiganya dipercepat sama, jadi kecepatan putar di tiap sambungan tetap cocok. Putar cepat menjadi 3 × 1,25 = 3,75×.
- Loading minimum dari 2,2 menjadi 1,3 dtk. Persentase tetap jujur: bila aset belum siap, angka menunggu (maxLoad tetap 6 dtk).
- Tahan 100 % dari 0,2 menjadi 0,05 dtk. Angka 100 tetap tampil selama logo berputar cepat ke pose depan.
- Wordmark: masuk 0,8 → 0,5 dtk, tahan 0,3 → 0,1 dtk.
- Garis: 0,5 → 0,35 dtk.
- Membuka:
  - belahan kanan 1,4 → 0,9 dtk
  - belahan kiri 0,9 → 0,62 dtk
  - gerak masuk Hero ×0,65, mulai 0,15 dtk setelah belahan naik
- Teks sudut keluar: 0,5 → 0,4 dtk.

## Durasi per tahap (dtk, 390x844, tanpa throttling)

| Tahap | Sebelum | Sesudah |
|---|---|---|
| Logo naik (navigasi → klip Masuk selesai) | 1,67–1,82 | 1,35–1,42 |
| Loading sampai 100 % | 0,47–0,63 | 0,07–0,15 |
| Tahan 100 % | 0,20 | 0,05 |
| Putar cepat ke pose depan | 0,73–0,82 | 0,75–0,81 |
| Logo keluar (sampai wordmark mulai) | 0,48 | 0,38–0,40 |
| Wordmark | 1,10 | 0,60 |
| Garis | 0,55 | 0,38–0,40 |
| Membuka | 1,50–1,51 | 0,95–0,97 |
| **Total sejak navigasi** | **6,88–6,94** | **4,64–4,71** |

375x667 hampir sama: sebelum 6,85–6,88 dtk, sesudah 4,64–4,68 dtk. Rincian per run ada di `intro/durasi.txt`.

Putar cepat tidak bisa dipangkas tanpa mengubah kecepatan putar klip Keluar. Klip Keluar harus mulai di pose depan, jadi loop perlu hampir satu putaran penuh pada 3,75× (sekitar 0,8 dtk).

## Cek

- **Sambungan klip** (`cek-sambungan.txt`):
  - Di 390x844 dan 375x667, 5 run per viewport, ditambah 768x1024 dan 1440x900 masing-masing 1 run.
  - Semua lulus: frame kosong 0, screencast di sekitar sambungan selalu berisi logo, console bersih.
  - Putar cepat di HP diset 3,75 dan terukur 3,79–3,95 dari mediaTime.
- **Urutan frame:** `lembar-390x844.png` dan `lembar-375x667.png`, frame per tahap di `intro/`.
- **LCP** tetap gambar Serum (`serum-443.avif`), dari PerformanceObserver pada run biasa: 64–224 ms tanpa throttling, 1976 ms di Slow 4G.
- **Slow 4G 390x844:** 9,42 dtk (`intro/durasi-slow4g.txt`). Intro lebih lama karena menunggu aset, sesuai aturan persentase jujur.
- **Kasus cadangan Intro:** 10/10 selesai (`cek-kasus-intro.txt`).
- **Keyboard:** 21/21.
- **Build dan tsc** lulus.

## Risiko dan belum terbukti

- Belum dicek di Safari/iOS dan perangkat nyata. Di HP nyata, JS dan frame pertama video bisa lebih lambat, jadi total bisa sedikit di atas angka headless.
- Pemutaran 1,25× di iOS belum diuji.
- Klip dan pemuatan tidak berubah (hanya waktu), jadi saya tidak memperkirakan dampak performa.
