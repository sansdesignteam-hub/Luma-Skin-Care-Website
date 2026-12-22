// D-108: isi dan ukuran Collection, penutup, dan footer. Dipakai markup (saat build) dan src/outro/outro.ts.
// Teks dan URL: Prototype v3 (#outro). Isi sisi belakang kartu: story/data.ts (D-101, D-102).
import type { FormulaId } from '../story/data';

/** k = skala produk di kartu: piksel per meter ÷ tinggi lengkung; still = tinggi gambar diam ÷ tinggi lengkung (bingkai tampak depan 0,166 m, D-099) */
export interface Item { id: FormulaId; name: string; step: string; size: string; hash: string; k: number; still: number; shift: number }
const FRAME = .166, STILL = { cleanser: 1, toner: 1, serum: 1.15, moisturizer: 1.54 };
const item = (id: FormulaId, name: string, step: string, size: string, hash: string, k: number, shift = 0): Item => ({ id, name, step, size, hash, k, shift, still: k * FRAME / STILL[id] });
export const ITEMS: Item[] = [
  // shift: pompa Cleanser menjorok ke kiri 10,4 mm, jadi badannya digeser setengahnya supaya kotak produknya di tengah kartu
  item('cleanser', 'Gel Cleanser', 'Cleanse', '120 mL', '#cleanse', 4.388, .00522),
  item('toner', 'Essence Toner', 'Prep', '150 mL', '#prep', 4.321),
  item('serum', 'Brightening Serum', 'Treat', '30 mL', '#treat', 5.878),
  item('moisturizer', 'Barrier Moisturizer', 'Moisturize', '50 mL', '#moisturize', 6.125),
];
/** alas produk di dalam lengkung, dari atas; alas di bingkai gambar diam, dari atas */
export const FOOT = .886, STILL_FOOT = .937;

/** gambar diam karton tertutup (scripts/d108-stills.mjs): kotak gambar dalam meter di sekitar titik alas */
export const BOX = { w: .17, h: .235, foot: .035, wide: { cleanser: 1, toner: 1, serum: 1, moisturizer: 1.2 } };

/** D-119 L-30: kamera barisan akhir (derajat). Gambar diam dirender dengan angka yang sama (scripts/d108-stills.mjs membacanya dari sini). */
export const LINE = { az: -18, el: 9 };

/** panjang pin sesudah layar pertama, dalam tinggi layar (prototipe: 230%) */
export const PIN = 2.3;
/** layar yang memakai panggung menempel; lainnya mengalir biasa. Sama dengan outro.css. */
export const PIN_MQ = '(prefers-reduced-motion: no-preference) and (min-height: 500px)';
/** baris geser dengan titik (HP, tablet potret, jendela sempit). Sama dengan outro.css. */
export const ROW_MQ = '(orientation: portrait), (max-width: 1099px)';

export const LINKS: [string, string][] = [...ITEMS.map(i => [i.step, i.hash] as [string, string]), ['About', '#about']];
export const SOCIAL: [string, string][] = [
  ['Dribbble', 'https://dribbble.com/sansbrothers'], ['Behance', 'https://www.behance.net/sansbrothers'],
  ['Instagram', 'https://www.instagram.com/hellosansbrothers/'], ['LinkedIn', 'https://www.linkedin.com/company/hello-sans-brothers/'],
  ['Contra', 'https://contra.com/sansbrothers/work'],
];
