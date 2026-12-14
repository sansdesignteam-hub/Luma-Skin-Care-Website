// Isi section Human moment (D-098). Kalimat masih draf: Strategy menyempurnakan nanti, cukup ubah di sini.
import type { ProductId } from '../hero/products';

/** Baris kalimat dari atas ke bawah. 'slot' = pil berisi kata yang berganti; it = Instrument Serif italic (D-030). */
export const LINES: ({ text: string; it?: boolean } | 'slot')[] = [
  { text: 'A Moment to' }, 'slot', { text: 'for yourself,', it: true }, { text: 'Twice A Day.' },
];
/** Kalimat utuh untuk pembaca layar (h2) */
export const SENTENCE = 'A moment to cleanse, prep, treat and moisturize for yourself, twice a day.';
/** Alt potret utama: jujur, tanpa nama orang (D-096, D-097: potret sintetis) */
export const PORTRAIT_ALT = 'A woman in a cream hijab, eyes closed, applying Luma Brightening Serum to her cheek with a dropper.';

/** Satu kata = satu produk: foto dan olesannya lewat bersama kata itu.
 *  side: sisi foto (olesan di sisi seberang). smear: lebar dan tinggi berkas 1200. */
export interface Word { word: string; id: ProductId; chapter: string; side: 'l' | 'r'; smear: [number, number];
  /** ada huruf berekor (p, y): sedikit lebih kecil dan naik supaya ekornya tidak terpotong tepi pil */ low?: boolean }
export const WORDS: Word[] = [
  { word: 'Cleanse', id: 'cleanser', chapter: 'cleanse', side: 'r', smear: [1200, 824] },
  { word: 'Prep', id: 'toner', chapter: 'prep', side: 'l', smear: [1200, 830], low: true },
  { word: 'Treat', id: 'serum', chapter: 'treat', side: 'r', smear: [766, 1200] },
  { word: 'Moisturize', id: 'moisturizer', chapter: 'moisturize', side: 'l', smear: [1200, 836] },
];

/** Peta scroll dalam tinggi layar. 0 = tepi atas section menyentuh tepi bawah layar, 1 = panggung mulai menempel. */
export interface Plan {
  hold: number;   // kata diam dan terbaca
  roll: number;   // kata bergulir
  rise: number;   // potret naik ke tengah
  grow: number;   // potret membesar
  full: number;   // berhenti selayar penuh
}
export const PLAN: Record<'wide' | 'phone', Plan> = {
  wide: { hold: .34, roll: .28, rise: .75, grow: .8, full: .3 },
  phone: { hold: .3, roll: .24, rise: .65, grow: .7, full: .25 },
};
/** Sambungan ke Collection: gradasi cahaya di atasnya (0,6 layar, .over::before) lalu isinya (1 layar) naik menutupi potret yang
 *  masih menempel */
export const OVER = 1.6;
/** Panjang pin sebelum Collection mulai naik */
export const pinOf = (p: Plan) => 4 * p.hold + 3 * p.roll + p.rise + p.grow + p.full;
