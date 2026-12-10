// Data empat produk Hero (D-043, D-045). Copy: context/copy.md § S01 Hero (final untuk build ini, main 28b242a).
// Fakta produk dari Label V4 (D-031). Layout dalam piksel desain: desktop 1440×900, mobile 390×844 (D-008).
import manifest from '../generated/hero-manifest.json';

export type ProductId = 'cleanser' | 'toner' | 'serum' | 'moisturizer';
export const ORDER: ProductId[] = ['cleanser', 'toner', 'serum', 'moisturizer'];
export const DEFAULT_PRODUCT: ProductId = 'serum'; // D-043: Hero terpilih memakai Serum aktif

/** Render produk. `foot` = titik alas produk (x tengah badan, y alas) dan `height` = tinggi kotak produk, keduanya dalam piksel
 *  berkas terbesar (`w`×`h`). `widths` = lebar berkas yang tersedia (hero/<file>-<lebar>.avif|webp). Diisi dari manifest 3D. */
export interface Render { file: string; w: number; h: number; widths: number[]; foot: [number, number]; height: number }
/** Thumbnail di cakram dok (D-051), px CSS pada cakram desktop 48: lebar gambar dan titik tengah kotak produk di dalam gambar.
 *  CSS menaruh titik tengah itu tepat di tengah cakram, lalu mengalikan semuanya dengan --k untuk cakram yang lebih kecil. */
export interface Thumb { iw: number; cx: number; cy: number }

export interface Product {
  id: ProductId; n: string; step: string; name: string; short: string; size: string; formula: string;
  headline: string; sub: string; cta: string; chapter: string; lens: string; keys: string[];
  /** desktop: rows [kiri, kanan]; fs ukuran font; top y baris pertama; gaps celah tengah per baris (tempat botol menembus judul;
   *  0 = tanpa celah, baris dibaca sebagai satu frasa dengan spasi kata biasa, berpusat di cx, D-053); cx x tengah botol;
   *  ph tinggi tampil produk; base y alas (semua dalam px desain) */
  desk: { rows: [string, string][]; fs: number; top: number; gaps: number[]; cx: number; ph: number; base: number };
  /** mobile: rows satu kata per baris; cx x tengah botol (dihitung dari tepi kanan 390); ph, base seperti desktop */
  mob: { rows: string[]; fs: number; cx: number; ph: number; base: number };
  render: Render;
  thumb: Thumb;
  /** tombol "+" detail (D-058): px desain [x, y] (desktop dari kiri 1440, mobile dari kiri 390).
   *  Desktop: di tepi kanan produk (tepi kanan kotak manifest − 8). HP: produk menempel di tepi kanan layar, jadi titik
   *  di tepi kiri siluet produk (diukur dari kanal alfa render), supaya garis ke lensa di kiri tidak melintasi label botol. */
  hot: { desk: [number, number]; mob: [number, number] };
  /** warna cahaya panggung terang (glow.ts) */
  glow: { deep: string; hot: string };
  /** warna cahaya panggung mode gelap (D-058, acuan Hero Malam F2 r2): latar Espresso hampir hitam, glow warna produk */
  glowDark: { deep: string; hot: string;
    /** cahaya pojok kiri bawah (D-062): warna produk dan intinya yang hampir putih */
    corner: { mid: string; core: string } };
}

type Entry = { px: number[]; base_centre_px: number[]; product_box_px: number[]; product_height_px: number; px_per_mm_at_axis: number };
type ManifestProduct = { files: Record<'desktop-webp' | 'mobile-webp' | 'thumb-webp', Entry> };
const M = manifest.products as Record<ProductId, ManifestProduct>;

/** Render final dari manifest 3D (design/3d/hero/manifest.json, 3d@830b190): titik alas dan tinggi produk dari berkas desktop. */
export function fromManifest(id: ProductId): Render {
  const f = M[id].files, d = f['desktop-webp'];
  return { file: id, w: d.px[0], h: d.px[1], widths: [f['mobile-webp'].px[0], d.px[0]], foot: [d.base_centre_px[0], d.base_centre_px[1]], height: d.product_height_px };
}

/** Ukuran thumbnail dok (D-051). Botol: kotak produk setinggi THUMB_BOX. Produk yang tidak ramping (jar Moisturizer) tidak disamakan
 *  tingginya, tetapi bobot optiknya: bobot = luas piksel produk × kontras luminans terhadap cakram, diukur oleh scripts/thumb-weight.mjs
 *  pada tinggi kotak 36. Bobot berbanding dengan kuadrat skala, jadi tinggi = THUMB_BOX × √(rata-rata bobot botol ÷ bobot produk). */
const THUMB_BOX = 36;
const WEIGHT: Record<ProductId, number> = { cleanser: 198, toner: 211, serum: 237, moisturizer: 720 };
const BOTTLE_WEIGHT = (WEIGHT.cleanser + WEIGHT.toner + WEIGHT.serum) / 3;
function thumb(id: ProductId): Thumb {
  const t = M[id].files['thumb-webp'], [x0, y0, x1, y1] = t.product_box_px;
  const slim = (x1 - x0) / (y1 - y0) < .6;
  const h = slim ? THUMB_BOX : THUMB_BOX * Math.sqrt(BOTTLE_WEIGHT / WEIGHT[id]);
  const s = h / (y1 - y0), r = (v: number) => Math.round(v * 100) / 100;
  return { iw: r(t.px[0] * s), cx: r((x0 + x1) / 2 * s), cy: r((y0 + y1) / 2 * s) };
}

export const PRODUCTS: Record<ProductId, Product> = {
  cleanser: {
    id: 'cleanser', n: '01', step: 'Cleanse', name: 'Purifying Gel Cleanser', short: 'Cleanser', size: '120 mL', formula: 'Gel',
    headline: 'Start with the gel.', sub: 'Gel, essence, serum, cream. Four formulas, one at a time, close enough to see the texture.',
    cta: 'Meet the gel', chapter: '#cleanse', lens: 'The gel, close', keys: ['Amino Acid Surfactants', 'Centella Asiatica', 'Panthenol'],
    // D-052: alas 1038 → 1088 (botol turun 50 px desain), supaya pompa tidak naik ke logo navbar yang kini di tengah (puncak ± 81 px desain)
    desk: { rows: [['Start', 'with'], ['the', 'gel.']], fs: 184, top: 150, gaps: [214, 310], cx: 720, ph: 1007, base: 1088 },
    mob: { rows: ['Start', 'with', 'the', 'gel.'], fs: 80, cx: 296, ph: 516, base: 850 },
    hot: { desk: [871, 620], mob: [222, 600] },
    render: fromManifest('cleanser'), thumb: thumb('cleanser'),
    glow: { deep: '#F0C4B6', hot: '#FFFFFF' },
    glowDark: { deep: '#9A5446', hot: '#5A2E26', corner: { mid: '#CC7F6E', core: '#FAE7E1' } },
  },
  toner: {
    id: 'toner', n: '02', step: 'Prep', name: 'Hydrating Essence Toner', short: 'Toner', size: '150 mL', formula: 'Essence',
    headline: 'Pour a little, press it in.', sub: 'Hyaluronic acid, betaine and trehalose in a lightweight essence, used after cleansing.',
    cta: 'Meet the essence', chapter: '#prep', lens: 'The essence, close', keys: ['Hyaluronic Acid', 'Betaine', 'Trehalose'],
    // "A LITTLE," (4,05 em) terlalu lebar untuk 184 px di kanan botol; 144 px dengan botol digeser 50 px ke kiri.
    desk: { rows: [['Pour', 'a little,'], ['press', 'it in.']], fs: 144, top: 168, gaps: [190, 300], cx: 670, ph: 881, base: 990 },
    mob: { rows: ['Pour', 'a little,', 'press', 'it in.'], fs: 70, cx: 300, ph: 505, base: 880 },
    hot: { desk: [812, 620], mob: [223, 600] },
    render: fromManifest('toner'), thumb: thumb('toner'),
    glow: { deep: '#F0D2A6', hot: '#FFFFFF' },
    glowDark: { deep: '#93622F', hot: '#56391C', corner: { mid: '#C79253', core: '#FAEDD8' } },
  },
  serum: {
    id: 'serum', n: '03', step: 'Treat', name: 'Brightening Serum', short: 'Serum', size: '30 mL', formula: 'Serum',
    headline: 'One drop, held to the light.', sub: 'Niacinamide, alpha arbutin and licorice root extract in a silky serum, two to three drops at a time.',
    cta: 'Meet the serum', chapter: '#treat', lens: 'The serum, close', keys: ['Niacinamide', 'Alpha Arbutin', 'Licorice Root Extract'],
    desk: { rows: [['One', 'drop,'], ['held', 'to'], ['the', 'light.']], fs: 130, top: 158, gaps: [96, 180, 286], cx: 720, ph: 892, base: 979 },
    mob: { rows: ['One', 'drop,', 'held to', 'the', 'light.'], fs: 64, cx: 296, ph: 523, base: 860 },
    hot: { desk: [865, 640], mob: [215, 600] },
    render: fromManifest('serum'), thumb: thumb('serum'),
    glow: { deep: '#E6C3D2', hot: '#FFFFFF' },
    glowDark: { deep: '#8E4E69', hot: '#5A2F42', corner: { mid: '#C888A6', core: '#F8E9F0' } },
  },
  moisturizer: {
    id: 'moisturizer', n: '04', step: 'Moisturize', name: 'Barrier Repair Moisturizer', short: 'Moisturizer', size: '50 mL', formula: 'Cream',
    headline: 'Finish with the cream.', sub: 'Ceramide complex, squalane and panthenol in a soft cream, massaged in after serum until absorbed.',
    cta: 'Meet the cream', chapter: '#moisturize', lens: 'The cream, close', keys: ['Ceramide Complex', 'Squalane', 'Panthenol'],
    // D-053: jar berada di bawah judul, jadi celah tengah kosong dan baris terbaca berjarak; tanpa celah, spasi kata biasa.
    desk: { rows: [['Finish', 'with'], ['the', 'cream.']], fs: 168, top: 150, gaps: [0, 0], cx: 720, ph: 539, base: 1000 },
    mob: { rows: ['Finish', 'with', 'the', 'cream.'], fs: 70, cx: 266, ph: 248, base: 764 },
    hot: { desk: [975, 660], mob: [180, 548] },
    render: fromManifest('moisturizer'), thumb: thumb('moisturizer'),
    glow: { deep: '#DCDDBE', hot: '#FFFFFF' },
    glowDark: { deep: '#666A40', hot: '#3C3E27', corner: { mid: '#969A6A', core: '#EFF0DD' } },
  },
};
