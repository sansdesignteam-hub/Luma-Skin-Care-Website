// Warna navbar di atas video formula (D-073: menyesuaikan latar). Diukur di D-092 dari master render final, di letak teks
// navbar, tiap frame kedua (scripts/d092-navtone.mjs): teks Espresso paling rendah 8,0 : 1 (desktop) dan 7,0 : 1 (HP), teks
// putih paling tinggi 1,9 : 1. Aturan: putih hanya bila teks putih ≥ 4,5 : 1. Hasilnya gelap di semua bagian, jadi tabelnya
// kosong; isi { bagian: [[detik mulai, nada], …] } bila videonya diganti dengan yang lebih gelap.
import type { Phase } from './video';
export type Tone = 'dark' | 'light';
const TONE: Partial<Record<Phase, [number, Tone][]>> = {};
export function navToneAt(phase: Phase, t: number): Tone {
  let tone: Tone = 'dark';
  for (const [from, v] of TONE[phase] ?? []) if (t >= from) tone = v;
  return tone;
}
