// Peta scroll About + formula dalam satuan tinggi layar (1 = 100svh). Satu timeline GSAP sepanjang TOTAL, di-scrub
// ScrollTrigger dengan pin (story.ts). Semua bagian membaca posisi s (0..TOTAL) dari timeline itu.
import { STOPS, VIDEO_END } from './data';

/** D-074: transisi Hero → About di tempat (Hero lengket di bawah panggung). Satu gerak yang di-scrub:
 *  produk 3D, dok, "+" dan CTA turun keluar; judul Hero lebur silang ke judul About; ring Hero pindah dan mengecil menjadi
 *  ring About (pola tick ikut lebur silang); cahaya Hero lebur ke Warm Ivory; tema terang (D-072) saat Ivory sudah penuh. */
export const HERO = {
  len: 1,
  ui: [0, .22],         // "+", panel, CTA memudar lebih dulu
  out: [0, .62],        // produk 3D dan dok turun keluar layar
  textOut: [.06, .46],  // judul Hero memudar naik
  textIn: [.4, .86],    // judul About muncul (keadaan awal Figma 40007401:1502)
  ring: [0, .92],       // ring pindah ke tengah dan mengecil
  swap: [.36, .82],     // pola tick Hero → pola About
  bg: [.1, .6],         // cahaya Hero → Warm Ivory
  theme: .58,           // tema terang (D-072): Ivory hampir penuh (navbar langsung gelap di atas Ivory), isi Hero sudah pergi
  away: .3,             // Hero tidak lagi menerima panah keyboard
} as const;
const H = HERO.len;
export const ABOUT = {
  appear: [HERO.textIn[0], HERO.textIn[1]],
  split: [H + .4, H + 1.2],     // kata kiri ke kiri, kanan ke kanan (HP: ke atas dan ke bawah)
  portal: [H + .95, H + 1.55],  // portal lingkaran muncul berisi frame pertama video
  expand: [H + 1.7, H + 2.5],   // portal melebar menutup layar
} as const;
/** awal formula: video menutup layar */
export const F0 = H + 2.5;
export const TRAVEL = 1.3;  // berjalan ke produk berikutnya
export const DWELL = 1.0;   // berhenti di produk, panel terbuka
export const END_TRAVEL = 1.1;
export const TAIL = .35;    // cahaya putih sebentar sebelum pin dilepas

export interface Zone { kind: 'travel' | 'dwell' | 'end' | 'tail'; a: number; b: number; from: number; to: number; stop: number }
export const ZONES: Zone[] = [];
{
  let s = F0, t = 0;
  STOPS.forEach((st, k) => {
    ZONES.push({ kind: 'travel', a: s, b: s + TRAVEL, from: t, to: st.t, stop: k }); s += TRAVEL; t = st.t;
    ZONES.push({ kind: 'dwell', a: s, b: s + DWELL, from: t, to: t, stop: k }); s += DWELL;
  });
  ZONES.push({ kind: 'end', a: s, b: s + END_TRAVEL, from: t, to: VIDEO_END, stop: -1 }); s += END_TRAVEL;
  ZONES.push({ kind: 'tail', a: s, b: s + TAIL, from: VIDEO_END, to: VIDEO_END, stop: -1 });
}
export const TOTAL = ZONES[ZONES.length - 1].b;

export const zoneAt = (s: number) => ZONES.find(z => s < z.b) ?? ZONES[ZONES.length - 1];
/** waktu video untuk scrub penuh (versi A): linear di tiap perjalanan, diam di perhentian */
export function videoTimeAt(s: number) {
  if (s <= F0) return 0;
  const z = zoneAt(s);
  const p = Math.min(1, Math.max(0, (s - z.a) / (z.b - z.a)));
  return z.from + (z.to - z.from) * p;
}
/** perhentian aktif (0..3) bila s di zona diam, selain itu -1 */
export const dwellAt = (s: number) => { const z = zoneAt(s); return s >= F0 && z.kind === 'dwell' ? z.stop : -1; };
/** versi B: tujuan putar = jumlah batas perjalanan yang sudah dilewati (0 = frame pertama, 1..4 = produk, 5 = akhir) */
const BOUNDS = ZONES.filter(z => z.kind === 'travel' || z.kind === 'end').map(z => z.a + .06);
export const segmentTarget = (s: number) => BOUNDS.filter(b => s >= b).length;
export const TIMES = [0, ...STOPS.map(s => s.t), VIDEO_END];
export { VIDEO_END };
/** posisi s di tengah zona diam perhentian k (tautan hash) */
export const dwellMid = (k: number) => { const z = ZONES.find(z => z.kind === 'dwell' && z.stop === k)!; return (z.a + z.b) / 2; };
