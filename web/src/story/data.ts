// D-071: About + One line formula. Isi panel dibaca dari Figma Wy5a4VeehJjW1bcGawDBD6 (frame 02 Zoom Cleanser 40007401:1743,
// 03 Zoom Toner :1834, 04 Zoom Serum :1948, 05 Zoom Moisturizer :2052), termasuk persentase, tanpa label ilustratif.
// Waktu henti diukur dari video sumber (selisih piksel antar-frame, skala 96×54): tiap produk punya rentang diam
// (Cleanser 5,9–7,3 dtk, Toner 13,0–14,6, Serum 21,3–21,9, Moisturizer 28,6–29,2), lalu potongan adegan. Titik henti =
// frame diam di dalam rentang itu. Video berakhir putih di ±34,4 dtk.

export type StopId = 'cleanser' | 'toner' | 'serum' | 'moisturizer';
export interface Ingredient { name: string; does: string; pct?: string }
export interface Stop {
  id: StopId;
  /** hash lama dari CTA Hero ("Meet the …") yang dibawa ke perhentian ini */
  hash: string;
  /** detik di video sumber */
  t: number;
  /** tombol × di dekat produk, dalam koordinat video (0–1), di frame henti */
  ax: number; ay: number;
  /** sisi panel di desktop (Figma: Cleanser dan Serum kanan, Toner dan Moisturizer kiri) */
  side: 'left' | 'right';
  /** HP: titik tengah potongan horizontal (0–1 lebar video) supaya produk dan kartonnya terlihat */
  fx: number;
  name: string; volume: string; ink: string;
  items: Ingredient[]; how: string;
}

export const STOPS: Stop[] = [
  {
    id: 'cleanser', hash: '#cleanse', t: 6.9, ax: .383, ay: .615, side: 'right', fx: .275,
    name: 'Purifying Gel Cleanser', volume: '120 mL · step one', ink: 'var(--cleanse-ink)',
    items: [
      { name: 'Rice water ferment', does: 'softens', pct: '5%' },
      { name: 'Green tea leaf', does: 'calms redness', pct: '2%' },
      { name: 'Glycerin', does: 'keeps water in', pct: '3%' },
      { name: 'pH 5.5', does: 'no added fragrance' },
    ],
    how: 'Two pumps on damp skin, sixty seconds, then rinse.',
  },
  {
    id: 'toner', hash: '#prep', t: 14.2, ax: .607, ay: .62, side: 'left', fx: .70,
    name: 'Hydrating Essence Toner', volume: '150 mL · step two', ink: 'var(--prep-ink)',
    items: [
      { name: 'Hyaluronic acid', does: 'three weights, three depths', pct: '1.5%' },
      { name: 'Aloe leaf water', does: 'cools', pct: '40%' },
      { name: 'Panthenol', does: 'soothes', pct: '1%' },
    ],
    how: 'Pour into palms and press in. Never rub.',
  },
  {
    id: 'serum', hash: '#treat', t: 21.7, ax: .412, ay: .61, side: 'right', fx: .31,
    name: 'Brightening Serum', volume: '30 mL · step three', ink: 'var(--muted-plum-800)',
    items: [
      { name: 'Niacinamide', does: 'evens tone', pct: '5%' },
      { name: 'Licorice root', does: 'fades dark spots', pct: '1%' },
      { name: 'Zinc PCA', does: 'balances oil', pct: '0.5%' },
    ],
    how: 'Three drops at night, warmed between fingertips.',
  },
  {
    id: 'moisturizer', hash: '#moisturize', t: 29.0, ax: .528, ay: .585, side: 'left', fx: .65,
    name: 'Barrier Moisturizer', volume: '50 mL · step four', ink: 'var(--moisturize-ink)',
    items: [
      { name: 'Ceramide NP', does: 'rebuilds the barrier', pct: '1%' },
      { name: 'Shea butter', does: 'softens', pct: '4%' },
      { name: 'Squalane', does: 'locks water in', pct: '3%' },
      { name: 'Olive leaf', does: 'calms' },
    ],
    how: 'A pea-size amount, morning and night.',
  },
];

/** akhir video (cahaya putih) */
export const VIDEO_END = 34.36;

/** Warna navbar di atas video (D-073: menyesuaikan latar). Diukur dari video sumber: pita 130 px teratas (di bawah navbar),
 *  lebar penuh, tiap 0,5 dtk. Langit merah muda terang di seluruh video: luminans relatif 0,44–0,57, lalu naik ke 0,97 saat
 *  cahaya putih akhir. Kontras teks putih hanya 1,7–2,1 : 1, teks Espresso #3D272B 6,5–13 : 1. Aturan: putih hanya bila teks
 *  putih ≥ 4,5 : 1 (luminans latar ≤ 0,18), dengan jeda minimal 1 dtk antar-pergantian. Untuk video ini hasilnya gelap di
 *  seluruh durasi. Format: [detik mulai, nada]. */
export const NAV_TONE: [number, 'dark' | 'light'][] = [[0, 'dark']];
