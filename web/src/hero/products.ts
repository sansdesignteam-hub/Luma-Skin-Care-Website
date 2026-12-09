// Data empat produk Hero (D-043, D-045). Copy: context/copy.md § S01 Hero (final untuk build ini, main 28b242a).
// Fakta produk dari Label V4 (D-031). Layout dalam piksel desain: desktop 1440×900, mobile 390×844 (D-008).
import manifest from '../generated/hero-manifest.json';

export type ProductId = 'cleanser' | 'toner' | 'serum' | 'moisturizer';
export const ORDER: ProductId[] = ['cleanser', 'toner', 'serum', 'moisturizer'];
export const DEFAULT_PRODUCT: ProductId = 'serum'; // D-043: Hero terpilih memakai Serum aktif

/** Render produk. `foot` = titik alas produk (x tengah badan, y alas) dan `height` = tinggi kotak produk, keduanya dalam piksel
 *  berkas terbesar (`w`×`h`). `widths` = lebar berkas yang tersedia (hero/<file>-<lebar>.avif|webp). Diisi dari manifest 3D. */
export interface Render { file: string; w: number; h: number; widths: number[]; foot: [number, number]; height: number }
/** Thumbnail dok (berkas apa adanya dari 3D, dengan ruang di sekeliling produk): tinggi gambar, geser bawah, dan lebar kotak, px CSS. */
export interface Thumb { ih: number; ib: number; bw: number }

export interface Product {
  id: ProductId; n: string; step: string; name: string; short: string; size: string; formula: string;
  headline: string; sub: string; cta: string; chapter: string; lens: string; keys: string[];
  /** desktop: rows [kiri, kanan]; fs ukuran font; top y baris pertama; gaps celah tengah per baris; cx x tengah botol;
   *  ph tinggi tampil produk; base y alas (semua dalam px desain) */
  desk: { rows: [string, string][]; fs: number; top: number; gaps: number[]; cx: number; ph: number; base: number };
  /** mobile: rows satu kata per baris; cx x tengah botol (dihitung dari tepi kanan 390); ph, base seperti desktop */
  mob: { rows: string[]; fs: number; cx: number; ph: number; base: number };
  render: Render;
  thumb: Thumb;
  /** warna cahaya panggung terang (glow.ts) */
  glow: { deep: string; hot: string };
}

type Entry = { px: number[]; base_centre_px: number[]; product_box_px: number[]; product_height_px: number; px_per_mm_at_axis: number };
type ManifestProduct = { files: Record<'desktop-webp' | 'mobile-webp' | 'thumb-webp', Entry> };
const M = manifest.products as Record<ProductId, ManifestProduct>;

/** Render final dari manifest 3D (design/3d/hero/manifest.json, 3d@830b190): titik alas dan tinggi produk dari berkas desktop. */
export function fromManifest(id: ProductId): Render {
  const f = M[id].files, d = f['desktop-webp'];
  return { file: id, w: d.px[0], h: d.px[1], widths: [f['mobile-webp'].px[0], d.px[0]], foot: [d.base_centre_px[0], d.base_centre_px[1]], height: d.product_height_px };
}

/** Thumbnail dok dengan skala fisik yang sama untuk keempatnya: tinggi tampak (mm, termasuk perspektif kamera rendah) × THUMB_PX_PER_MM.
 *  Cleanser (158,9 mm tampak) menjadi ± 54 px, seperti versi sebelumnya. Alas produk duduk 4 px di atas tepi bawah kotak. */
const THUMB_PX_PER_MM = 0.34;
function thumb(id: ProductId): Thumb {
  const t = M[id].files['thumb-webp'], d = M[id].files['desktop-webp'];
  const ph = d.product_height_px / d.px_per_mm_at_axis * THUMB_PX_PER_MM; // tinggi produk, px CSS
  const ih = ph * t.px[1] / t.product_height_px, s = ih / t.px[1];
  const r = (v: number) => Math.round(v * 10) / 10;
  return { ih: r(ih), ib: r(4 - (t.px[1] - t.product_box_px[3]) * s), bw: r((t.product_box_px[2] - t.product_box_px[0]) * s + 2) };
}

export const PRODUCTS: Record<ProductId, Product> = {
  cleanser: {
    id: 'cleanser', n: '01', step: 'Cleanse', name: 'Purifying Gel Cleanser', short: 'Cleanser', size: '120 mL', formula: 'Gel',
    headline: 'Start with the gel.', sub: 'Gel, essence, serum, cream. Four formulas, one at a time, close enough to see the texture.',
    cta: 'Meet the gel', chapter: '#cleanse', lens: 'The gel, close', keys: ['Amino Acid Surfactants', 'Centella Asiatica', 'Panthenol'],
    desk: { rows: [['Start', 'with'], ['the', 'gel.']], fs: 184, top: 150, gaps: [214, 310], cx: 720, ph: 1007, base: 1038 },
    mob: { rows: ['Start', 'with', 'the', 'gel.'], fs: 80, cx: 296, ph: 516, base: 850 },
    render: fromManifest('cleanser'), thumb: thumb('cleanser'),
    glow: { deep: '#F0C4B6', hot: '#FFFFFF' },
  },
  toner: {
    id: 'toner', n: '02', step: 'Prep', name: 'Hydrating Essence Toner', short: 'Toner', size: '150 mL', formula: 'Essence',
    headline: 'Pour a little, press it in.', sub: 'Hyaluronic acid, betaine and trehalose in a lightweight essence, used after cleansing.',
    cta: 'Meet the essence', chapter: '#prep', lens: 'The essence, close', keys: ['Hyaluronic Acid', 'Betaine', 'Trehalose'],
    // "A LITTLE," (4,05 em) terlalu lebar untuk 184 px di kanan botol; 144 px dengan botol digeser 50 px ke kiri.
    desk: { rows: [['Pour', 'a little,'], ['press', 'it in.']], fs: 144, top: 168, gaps: [190, 300], cx: 670, ph: 881, base: 990 },
    mob: { rows: ['Pour', 'a little,', 'press', 'it in.'], fs: 70, cx: 300, ph: 505, base: 880 },
    render: fromManifest('toner'), thumb: thumb('toner'),
    glow: { deep: '#F0D2A6', hot: '#FFFFFF' },
  },
  serum: {
    id: 'serum', n: '03', step: 'Treat', name: 'Brightening Serum', short: 'Serum', size: '30 mL', formula: 'Serum',
    headline: 'One drop, held to the light.', sub: 'Niacinamide, alpha arbutin and licorice root extract in a silky serum, two to three drops at a time.',
    cta: 'Meet the serum', chapter: '#treat', lens: 'The serum, close', keys: ['Niacinamide', 'Alpha Arbutin', 'Licorice Root Extract'],
    desk: { rows: [['One', 'drop,'], ['held', 'to'], ['the', 'light.']], fs: 130, top: 158, gaps: [96, 180, 286], cx: 720, ph: 892, base: 979 },
    mob: { rows: ['One', 'drop,', 'held to', 'the', 'light.'], fs: 64, cx: 296, ph: 523, base: 860 },
    render: fromManifest('serum'), thumb: thumb('serum'),
    glow: { deep: '#E6C3D2', hot: '#FFFFFF' },
  },
  moisturizer: {
    id: 'moisturizer', n: '04', step: 'Moisturize', name: 'Barrier Repair Moisturizer', short: 'Moisturizer', size: '50 mL', formula: 'Cream',
    headline: 'Finish with the cream.', sub: 'Ceramide complex, squalane and panthenol in a soft cream, massaged in after serum until absorbed.',
    cta: 'Meet the cream', chapter: '#moisturize', lens: 'The cream, close', keys: ['Ceramide Complex', 'Squalane', 'Panthenol'],
    desk: { rows: [['Finish', 'with'], ['the', 'cream.']], fs: 168, top: 150, gaps: [150, 210], cx: 720, ph: 539, base: 1000 },
    mob: { rows: ['Finish', 'with', 'the', 'cream.'], fs: 78, cx: 262, ph: 248, base: 836 },
    render: fromManifest('moisturizer'), thumb: thumb('moisturizer'),
    glow: { deep: '#DCDDBE', hot: '#FFFFFF' },
  },
};
