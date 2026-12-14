// Isi carousel modal formula (D-099). Hanya dipakai markup/story.ts saat build, jadi tidak menambah JS halaman.
import type { FormulaId } from './data';
// Slide 1 tidak butuh data: keempat produk memakai bingkai tampak depan yang sama (312×520, alas di 93,7 % tinggi; reports/d099-3d
// di branch 3d), jadi skala antarproduk sudah ada di gambarnya.

export interface Photo { name: string; alt: string; w: number; h: number; widths: number[]; pos: string }
/** Slide 2 (produk dipakai) dan 3 (tekstur); berkas dari scripts/prepare-modal.mjs. `pos` = titik potong di panel 714×642. */
export const USE: Record<FormulaId, Photo> = {
  // potongan mendatar dipakai juga di HP: panel HP hampir persegi, jadi yang terpotong hanya sedikit di sisi
  cleanser: { name: 'In use', alt: 'A hand pressing the pump of the Purifying Gel Cleanser, rose gel falling into the other palm', w: 1428, h: 1284, widths: [640, 1254], pos: '42% 50%' },
  toner: { name: 'In use', alt: 'Hydrating Essence Toner being poured from the bottle into an open palm', w: 900, h: 1125, widths: [640, 900], pos: '50% 56%' },
  serum: { name: 'In use', alt: 'A drop of Brightening Serum falling from the dropper onto a cheek', w: 900, h: 1125, widths: [640, 900], pos: '50% 73%' },
  moisturizer: { name: 'In use', alt: 'A woman in a cream hijab smoothing Barrier Repair Moisturizer onto her cheek, the open jar in her other hand', w: 900, h: 1125, widths: [640, 900], pos: '50% 48%' },
};
const tex = (alt: string, pos = '50% 50%'): Photo => ({ name: 'Texture', alt, w: 1254, h: 1254, widths: [640, 1254], pos });
export const TEXTURE: Record<FormulaId, Photo> = {
  cleanser: tex('Close-up of the clear rose gel with fine bubbles', '50% 60%'),
  toner: tex('Close-up of the amber essence pooling on a warm surface'),
  serum: tex('Close-up of the translucent plum serum stretching into a drop', '50% 60%'),
  moisturizer: tex('Close-up of a swipe of thick cream on an olive surface', '50% 50%'),
};
