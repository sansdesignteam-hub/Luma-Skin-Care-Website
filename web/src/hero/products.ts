// Data empat produk Hero (D-043, D-045). Copy: context/copy.md § S01 Hero (final untuk build ini, main 28b242a).
// Fakta produk dari Label V4 (D-031). Layout dalam piksel desain: desktop 1440×900, mobile 390×844 (D-008).
import assets from '../generated/assets.json';

export type ProductId = 'cleanser' | 'toner' | 'serum' | 'moisturizer';
export const ORDER: ProductId[] = ['cleanser', 'toner', 'serum', 'moisturizer'];
export const DEFAULT_PRODUCT: ProductId = 'serum'; // D-043: Hero terpilih memakai Serum aktif

/** Render produk. `foot` = titik alas produk (x tengah badan, y alas) dan `height` = tinggi produk, keduanya dalam piksel gambar sumber.
 *  Render final 3D akan membawa angka ini di design/3d/hero/manifest.json; lihat fromManifest(). */
export interface Render { file: string; w: number; h: number; widths: number[]; foot: [number, number]; height: number; temp?: string }

export interface Product {
  id: ProductId; n: string; step: string; name: string; short: string; size: string; formula: string;
  headline: string; sub: string; cta: string; chapter: string; lens: string; keys: string[];
  /** desktop: rows [kiri, kanan]; fs ukuran font; top y baris pertama; gaps celah tengah per baris; cx x tengah botol; k skala render; base y alas */
  desk: { rows: [string, string][]; fs: number; top: number; gaps: number[]; cx: number; k: number; base: number };
  /** mobile: rows satu kata per baris; cx x tengah botol (dihitung dari tepi kanan 390); k, base seperti desktop */
  mob: { rows: string[]; fs: number; cx: number; k: number; base: number };
  render: Render;
  /** tinggi thumbnail dok dalam px CSS, skala fisik yang sama untuk keempatnya */
  thumbH: number;
  /** warna cahaya panggung terang (glow.ts) */
  glow: { deep: string; hot: string };
}

// bbox [x0,y0,x1,y1] produk tanpa bayangan lantai, dari design/f2/r2/assets/data.js dan r3/hero/hero.js
const bbox = (s: [number, number, number, number]) => ({ foot: [(s[0] + s[2]) / 2, s[3]] as [number, number], height: s[3] - s[1] });
const A = assets.hero;

export const PRODUCTS: Record<ProductId, Product> = {
  cleanser: {
    id: 'cleanser', n: '01', step: 'Cleanse', name: 'Purifying Gel Cleanser', short: 'Cleanser', size: '120 mL', formula: 'Gel',
    headline: 'Start with the gel.', sub: 'Gel, essence, serum, cream. Four formulas, one at a time, close enough to see the texture.',
    cta: 'Meet the gel', chapter: '#cleanse', lens: 'The gel, close', keys: ['Amino Acid Surfactants', 'Centella Asiatica', 'Panthenol'],
    desk: { rows: [['Start', 'with'], ['the', 'gel.']], fs: 184, top: 150, gaps: [214, 310], cx: 720, k: .585, base: 1038 },
    mob: { rows: ['Start', 'with', 'the', 'gel.'], fs: 80, cx: 296, k: .30, base: 850 },
    render: { file: 'cleanser', w: A.cleanser.w, h: A.cleanser.h, widths: A.cleanser.widths, ...bbox([40, 40, 583, 1761]) },
    thumbH: 54, glow: { deep: '#F0C4B6', hot: '#FFFFFF' },
  },
  toner: {
    id: 'toner', n: '02', step: 'Prep', name: 'Hydrating Essence Toner', short: 'Toner', size: '150 mL', formula: 'Essence',
    headline: 'Pour a little, press it in.', sub: 'Hyaluronic acid, betaine and trehalose in a lightweight essence, used after cleansing.',
    cta: 'Meet the essence', chapter: '#prep', lens: 'The essence, close', keys: ['Hyaluronic Acid', 'Betaine', 'Trehalose'],
    // "A LITTLE," (4,05 em) terlalu lebar untuk 184 px di kanan botol; 144 px dengan botol digeser 50 px ke kiri.
    desk: { rows: [['Pour', 'a little,'], ['press', 'it in.']], fs: 144, top: 168, gaps: [190, 300], cx: 670, k: .62, base: 990 },
    mob: { rows: ['Pour', 'a little,', 'press', 'it in.'], fs: 70, cx: 300, k: .355, base: 880 },
    render: { file: 'toner', w: A.toner.w, h: A.toner.h, widths: A.toner.widths, ...bbox([209, 40, 668, 1461]), temp: 'design/f2/assets/render/toner-d55.webp (kamera setinggi mata, bukan kamera rendah)' },
    thumbH: 55, glow: { deep: '#F0D2A6', hot: '#FFFFFF' },
  },
  serum: {
    id: 'serum', n: '03', step: 'Treat', name: 'Brightening Serum', short: 'Serum', size: '30 mL', formula: 'Serum',
    headline: 'One drop, held to the light.', sub: 'Niacinamide, alpha arbutin and licorice root extract in a silky serum, two to three drops at a time.',
    cta: 'Meet the serum', chapter: '#treat', lens: 'The serum, close', keys: ['Niacinamide', 'Alpha Arbutin', 'Licorice Root Extract'],
    desk: { rows: [['One', 'drop,'], ['held', 'to'], ['the', 'light.']], fs: 130, top: 158, gaps: [96, 180, 286], cx: 720, k: .58, base: 979 },
    mob: { rows: ['One', 'drop,', 'held to', 'the', 'light.'], fs: 64, cx: 296, k: .34, base: 860 },
    render: { file: 'serum', w: A.serum.w, h: A.serum.h, widths: A.serum.widths, ...bbox([40, 40, 567, 1578]) },
    thumbH: 37, glow: { deep: '#E6C3D2', hot: '#FFFFFF' },
  },
  moisturizer: {
    id: 'moisturizer', n: '04', step: 'Moisturize', name: 'Barrier Repair Moisturizer', short: 'Moisturizer', size: '50 mL', formula: 'Cream',
    headline: 'Finish with the cream.', sub: 'Ceramide complex, squalane and panthenol in a soft cream, massaged in after serum until absorbed.',
    cta: 'Meet the cream', chapter: '#moisturize', lens: 'The cream, close', keys: ['Ceramide Complex', 'Squalane', 'Panthenol'],
    desk: { rows: [['Finish', 'with'], ['the', 'cream.']], fs: 168, top: 150, gaps: [150, 210], cx: 720, k: 1.02, base: 1000 },
    mob: { rows: ['Finish', 'with', 'the', 'cream.'], fs: 78, cx: 262, k: .47, base: 836 },
    render: { file: 'moisturizer', w: A.moisturizer.w, h: A.moisturizer.h, widths: A.moisturizer.widths, ...bbox([254, 40, 779, 568]), temp: 'design/f2/assets/render/moisturizer-d55.webp (kamera setinggi mata, tutup tertutup)' },
    thumbH: 21, glow: { deep: '#DCDDBE', hot: '#FFFFFF' },
  },
};

/** Entri manifest render final dari 3D Designer (format diusulkan di web/README.md). Mengembalikan Render untuk products.ts. */
export function fromManifest(m: { file: string; width: number; height: number; widths: number[]; foot: { x: number; y: number }; productHeightPx: number }): Render {
  return { file: m.file, w: m.width, h: m.height, widths: m.widths, foot: [m.foot.x, m.foot.y], height: m.productHeightPx };
}
