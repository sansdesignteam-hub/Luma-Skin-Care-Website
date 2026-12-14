// Isi formula empat produk: bahan, persentase, cara pakai (Figma Wy5a4VeehJjW1bcGawDBD6, frame 40007401:1743, :1834, :1948,
// :2052; tanpa label ilustratif, D-071). Panel lamanya dihapus di D-092; data ini dan foto bulat public/img/formula/photo-<id>.webp
// disimpan untuk modal "Inside the formula" (D-090, Q-20). Saat ini hanya nama dan ukurannya yang dipakai (markup/story.ts).
export type FormulaId = 'cleanser' | 'toner' | 'serum' | 'moisturizer';
export interface Ingredient { name: string; does: string; pct?: string }
export interface Formula { id: FormulaId; name: string; volume: string; ink: string; items: Ingredient[]; how: string }

export const FORMULAS: Formula[] = [
  {
    id: 'cleanser', name: 'Purifying Gel Cleanser', volume: '120 mL · step one', ink: 'var(--cleanse-ink)',
    items: [
      { name: 'Rice water ferment', does: 'softens', pct: '5%' },
      { name: 'Green tea leaf', does: 'calms redness', pct: '2%' },
      { name: 'Glycerin', does: 'keeps water in', pct: '3%' },
      { name: 'pH 5.5', does: 'no added fragrance' },
    ],
    how: 'Two pumps on damp skin, sixty seconds, then rinse.',
  },
  {
    id: 'toner', name: 'Hydrating Essence Toner', volume: '150 mL · step two', ink: 'var(--prep-ink)',
    items: [
      { name: 'Hyaluronic acid', does: 'three weights, three depths', pct: '1.5%' },
      { name: 'Aloe leaf water', does: 'cools', pct: '40%' },
      { name: 'Panthenol', does: 'soothes', pct: '1%' },
    ],
    how: 'Pour into palms and press in. Never rub.',
  },
  {
    id: 'serum', name: 'Brightening Serum', volume: '30 mL · step three', ink: 'var(--muted-plum-800)',
    items: [
      { name: 'Niacinamide', does: 'evens tone', pct: '5%' },
      { name: 'Licorice root', does: 'fades dark spots', pct: '1%' },
      { name: 'Zinc PCA', does: 'balances oil', pct: '0.5%' },
    ],
    how: 'Three drops at night, warmed between fingertips.',
  },
  {
    id: 'moisturizer', name: 'Barrier Moisturizer', volume: '50 mL · step four', ink: 'var(--moisturize-ink)',
    items: [
      { name: 'Ceramide NP', does: 'rebuilds the barrier', pct: '1%' },
      { name: 'Shea butter', does: 'softens', pct: '4%' },
      { name: 'Squalane', does: 'locks water in', pct: '3%' },
      { name: 'Olive leaf', does: 'calms' },
    ],
    how: 'A pea-size amount, morning and night.',
  },
];
