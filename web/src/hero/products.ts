// Data empat produk Hero (D-043, D-045). Copy: context/copy.md § S01 Hero (final untuk build ini, main 28b242a).
// Fakta produk dari Label V4 (D-031). Judul dan tata letak D-067 (Figma "Hero Section Tweak 1"):
// piksel desain desktop 1440×778, HP 393×852.
import manifest from '../generated/hero-manifest.json';

export type ProductId = 'cleanser' | 'toner' | 'serum' | 'moisturizer';
export const ORDER: ProductId[] = ['cleanser', 'toner', 'serum', 'moisturizer'];
export const DEFAULT_PRODUCT: ProductId = 'serum'; // D-043: Hero terpilih memakai Serum aktif

/** Render produk. `foot` = titik alas produk (x tengah badan, y alas) dan `height` = tinggi kotak produk, keduanya dalam piksel
 *  berkas terbesar (`w`×`h`). `widths` = lebar berkas yang tersedia (hero/<file>-<lebar>.avif|webp). Diisi dari manifest 3D. */
export interface Render { file: string; w: number; h: number; widths: number[]; foot: [number, number]; height: number; box: [number, number, number, number] }
/** Thumbnail di cakram dok (D-051), px CSS pada cakram desktop 48: lebar gambar dan titik tengah kotak produk di dalam gambar.
 *  CSS menaruh titik tengah itu tepat di tengah cakram, lalu mengalikan semuanya dengan --k untuk cakram yang lebih kecil. */
export interface Thumb { iw: number; cx: number; cy: number }

export interface Product {
  id: ProductId; n: string; step: string; name: string; short: string; size: string; formula: string;
  headline: string; sub: string; cta: string; chapter: string; lens: string; keys: string[];
  /** desktop (piksel desain 1440×778): rows [kiri, kanan], baris terakhir Instrument Serif italic; fs ukuran font; top y kotak
   *  baris pertama; lh jarak baris (em); ls jarak huruf (em); cols [tepi kanan kata kiri, tepi kiri kata kanan] per baris,
   *  celahnya tempat botol menembus judul (null = baris dibaca sebagai satu frasa berpusat, D-053);
   *  img [x, y, lebar] gambar render; hot pusat tombol "+" [kiri (langkah), kanan (detail lensa)] */
  desk: { rows: [string, string][]; fs: number; top: number; lh: number; ls: number; cols: [number, number][] | null;
    img: [number, number, number]; hot: [[number, number], [number, number]] };
  /** HP (piksel desain 393×852): baris judul berpusat; ph tinggi dan base y alas kotak produk; plus [jarak dari sumbu tengah, y]
   *  pusat kedua tombol "+" yang mengapit produk */
  mob: { rows: string[]; ph: number; base: number; plus: [number, number] };
  render: Render;
  thumb: Thumb;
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
  return { file: id, w: d.px[0], h: d.px[1], widths: [f['mobile-webp'].px[0], d.px[0]], foot: [d.base_centre_px[0], d.base_centre_px[1]], height: d.product_height_px, box: d.product_box_px as [number, number, number, number] };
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
    headline: 'Begin With This Gentle Gel Cleanse.', sub: 'Gel, essence, serum, cream. Four formulas, one at a time, close enough to see the texture.',
    cta: 'Meet the gel', chapter: '#cleanse', lens: 'The gel, close', keys: ['Amino Acid Surfactants', 'Centella Asiatica', 'Panthenol'],
    desk: { rows: [['Begin', 'With'], ['This', 'Gentle'], ['Gel', 'Cleanse.']], fs: 112, top: 145, lh: .929, ls: -.017, cols: [[656, 777], [637, 790], [596, 823]], img: [553.8, 104, 332.8], hot: [[595, 547], [848.6, 558.6]] },
    mob: { rows: ['Begin With', 'This Gentle', 'Gel Cleanse.'], ph: 415, base: 715, plus: [106.6, 517.2] },
    render: fromManifest('cleanser'), thumb: thumb('cleanser'),
    glow: { deep: '#F0C4B6', hot: '#FFFFFF' },
    glowDark: { deep: '#9A5446', hot: '#5A2E26', corner: { mid: '#CC7F6E', core: '#FAE7E1' } },
  },
  toner: {
    id: 'toner', n: '02', step: 'Prep', name: 'Hydrating Essence Toner', short: 'Toner', size: '150 mL', formula: 'Essence',
    headline: 'Pour Gently, Press Lightly, Let It Sink In.', sub: 'Hyaluronic acid, betaine and trehalose in a lightweight essence, used after cleansing.',
    cta: 'Meet the essence', chapter: '#prep', lens: 'The essence, close', keys: ['Hyaluronic Acid', 'Betaine', 'Trehalose'],
    desk: { rows: [['Pour', 'Gently,'], ['Press', 'Lightly,'], ['Let It', 'Sink In.']], fs: 112, top: 137, lh: .929, ls: -.0133, cols: [[625, 806], [617, 819], [603, 824]], img: [565, 94, 310.1], hot: [[595, 547], [848.6, 558.6]] },
    mob: { rows: ['Pour Gently,', 'Press Lightly,', 'Let It Sink In.'], ph: 428, base: 715.5, plus: [114.9, 511.4] },
    render: fromManifest('toner'), thumb: thumb('toner'),
    glow: { deep: '#F0D2A6', hot: '#FFFFFF' },
    glowDark: { deep: '#93622F', hot: '#56391C', corner: { mid: '#C79253', core: '#FAEDD8' } },
  },
  serum: {
    id: 'serum', n: '03', step: 'Treat', name: 'Brightening Serum', short: 'Serum', size: '30 mL', formula: 'Serum',
    headline: 'One Drop, Held to The Light.', sub: 'Niacinamide, alpha arbutin and licorice root extract in a silky serum, two to three drops at a time.',
    cta: 'Meet the serum', chapter: '#treat', lens: 'The serum, close', keys: ['Niacinamide', 'Alpha Arbutin', 'Licorice Root Extract'],
    desk: { rows: [['One', 'Drop,'], ['Held', 'to'], ['The', 'Light.']], fs: 112, top: 137, lh: .933, ls: -.012, cols: [[652, 779], [618, 821], [584, 840]], img: [561.7, 93, 316.6], hot: [[595, 547], [848.6, 558.6]] },
    mob: { rows: ['One Drop,', 'Held to', 'The Light.'], ph: 424, base: 714, plus: [108.3, 530.3] },
    render: fromManifest('serum'), thumb: thumb('serum'),
    glow: { deep: '#E6C3D2', hot: '#FFFFFF' },
    glowDark: { deep: '#8E4E69', hot: '#5A2F42', corner: { mid: '#C888A6', core: '#F8E9F0' } },
  },
  moisturizer: {
    id: 'moisturizer', n: '04', step: 'Moisturize', name: 'Barrier Repair Moisturizer', short: 'Moisturizer', size: '50 mL', formula: 'Cream',
    headline: 'Finish With The Cream', sub: 'Ceramide complex, squalane and panthenol in a soft cream, massaged in after serum until absorbed.',
    cta: 'Meet the cream', chapter: '#moisturize', lens: 'The cream, close', keys: ['Ceramide Complex', 'Squalane', 'Panthenol'],
    desk: { rows: [['Finish', 'With'], ['The', 'Cream']], fs: 112, top: 147, lh: .893, ls: -.0156, cols: null, img: [477.1, 394.7, 485.9], hot: [[508, 522], [933, 603]] },
    mob: { rows: ['Finish With', 'The Cream'], ph: 244, base: 615.3, plus: [144.9, 464.1] },
    render: fromManifest('moisturizer'), thumb: thumb('moisturizer'),
    glow: { deep: '#DCDDBE', hot: '#FFFFFF' },
    glowDark: { deep: '#666A40', hot: '#3C3E27', corner: { mid: '#969A6A', core: '#EFF0DD' } },
  },
};
