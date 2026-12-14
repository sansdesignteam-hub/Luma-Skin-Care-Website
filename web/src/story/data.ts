// Isi formula empat produk di modal "Inside the formula" (markup/story.ts). D-101: nama produk, bahan, dan cara pakai disalin dari
// Label V4; kalimat manfaat dari "About the Product" di label. D-102: persentase tidak ada di label; angkanya ilustratif (teks: brief D-099 §6).
export type FormulaId = 'cleanser' | 'toner' | 'serum' | 'moisturizer';
export interface Ingredient { name: string; does: string; pct?: string }
export interface Formula { id: FormulaId; name: string; volume: string; ink: string; items: Ingredient[]; how: string }

export const FORMULAS: Formula[] = [
  {
    id: 'cleanser', name: 'Purifying Gel Cleanser', volume: '120 mL · step one', ink: 'var(--cleanse-ink)',
    items: [
      { name: 'Amino Acid Surfactants', does: 'lift away excess oil', pct: '12%' },
      { name: 'Centella Asiatica', does: 'keeps skin comfortable', pct: '0.5%' },
      { name: 'Panthenol', does: 'leaves skin soft', pct: '1%' },
    ],
    how: 'Apply to damp skin and gently massage in circular motions. Rinse thoroughly with water.',
  },
  {
    id: 'toner', name: 'Hydrating Essence Toner', volume: '150 mL · step two', ink: 'var(--prep-ink)',
    items: [
      { name: 'Hyaluronic Acid', does: 'replenishes moisture', pct: '1.5%' },
      { name: 'Betaine', does: 'keeps skin comfortable', pct: '3%' },
      { name: 'Trehalose', does: 'helps hold water', pct: '2%' },
    ],
    how: 'After cleansing, pour a small amount into the palms and gently press onto the face and neck.',
  },
  {
    id: 'serum', name: 'Brightening Serum', volume: '30 mL · step three', ink: 'var(--muted-plum-800)',
    items: [
      { name: 'Niacinamide', does: 'for a more even look', pct: '5%' },
      { name: 'Alpha Arbutin', does: 'for a brighter look', pct: '2%' },
      { name: 'Licorice Root Extract', does: 'for a radiant look', pct: '1%' },
    ],
    how: 'Apply two to three drops to clean skin after toner. Gently press onto the face and neck. Follow with moisturizer and use sunscreen during the day.',
  },
  {
    id: 'moisturizer', name: 'Barrier Repair Moisturizer', volume: '50 mL · step four', ink: 'var(--moisturize-ink)',
    items: [
      { name: 'Ceramide Complex', does: 'supports the skin barrier', pct: '1%' },
      { name: 'Squalane', does: 'leaves skin supple', pct: '3%' },
      { name: 'Panthenol', does: 'leaves skin soft', pct: '2%' },
    ],
    how: 'Apply an appropriate amount to the face and neck after serum. Gently massage until absorbed.',
  },
];
