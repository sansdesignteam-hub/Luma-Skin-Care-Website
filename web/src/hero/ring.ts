// Pola lingkar (D-060): cincin tick di belakang judul dan produk (markup/hero.ts ring()) berputar saat halaman digulir.
// ScrollTrigger scrub: putaran mengikuti posisi gulir Hero (atas Hero di atas layar → bawah Hero keluar layar), dengan
// kelambatan 1 dtk. Hanya transform rotate pada satu elemen SVG berlapis sendiri: tanpa layout dan tanpa melukis ulang.
// ScrollTrigger dimuat terpisah setelah halaman siap (bukan bagian bundel awal), karena cincin diam sampai pengguna menggulir.
// prefers-reduced-motion: cincin diam (gsap.matchMedia, juga bila preferensi berubah saat halaman terbuka).
import { gsap } from 'gsap';

export const RING_MOTION = { turn: 72, scrub: 1 }; // derajat per tinggi Hero yang digulir

export function initRing(hero: HTMLElement) {
  const el = hero.querySelector<SVGSVGElement>('.ring');
  if (!el) return;
  const start = () => import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => {
    gsap.registerPlugin(ScrollTrigger);
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(el, { rotation: 0 }, {
        rotation: RING_MOTION.turn, ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: RING_MOTION.scrub, invalidateOnRefresh: true },
      });
    });
  });
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
}
