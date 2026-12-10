// Pola lingkar (D-060, D-061): cincin tick di belakang judul dan produk (markup/hero.ts ring()) berputar sekali setiap
// produk berganti, arah selang-seling: searah jarum jam, lalu berlawanan (0° → turn → 0°). Tidak terikat gulir.
// Hanya transform rotate pada satu elemen SVG berlapis sendiri: tanpa layout dan tanpa melukis ulang.
// Sudut sengaja kecil: jarak antar-tick 2°, jadi putaran cepat/jauh terlihat berkedip atau seperti berbalik arah.
// prefers-reduced-motion: cincin diam.
import { gsap } from 'gsap';

export const RING_MOTION = { turn: 36, duration: 1.4, ease: 'power2.inOut' };

export function initRing(hero: HTMLElement) {
  const el = hero.querySelector<SVGSVGElement>('.ring');
  let cw = false;
  /** dipanggil hero.ts saat pergantian produk dimulai */
  return function spin() {
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cw = !cw;
    gsap.to(el, { rotation: cw ? RING_MOTION.turn : 0, duration: RING_MOTION.duration, ease: RING_MOTION.ease, overwrite: true });
  };
}
