// CTA kaca (D-058): sorot di dalam lingkaran kaca mengikuti penunjuk. Dipakai CTA Hero dan CTA panel menu (D-061).
// Satu quickTo per elemen sorot (elemen Hero diganti saat berganti produk), tanpa membuat tween baru di tiap pointermove.
import { gsap } from 'gsap';

export function followSheen(cta: HTMLElement) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let el: Element | null = null, qx: gsap.QuickToFunc, qy: gsap.QuickToFunc;
  const sheen = () => {
    const s = cta.querySelector('.gsheen');
    if (s && s !== el) { el = s; qx = gsap.quickTo(s, 'x', { duration: .55, ease: 'power3.out' }); qy = gsap.quickTo(s, 'y', { duration: .55, ease: 'power3.out' }); }
    return !!s && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  };
  const toward = (fx: number, fy: number) => { const d = cta.querySelector<HTMLElement>('.gdot')!.offsetWidth; qx(fx * d * .5); qy(fy * d * .5); };
  cta.addEventListener('pointermove', (e) => {
    if (!sheen()) return;
    const r = cta.querySelector('.gdot')!.getBoundingClientRect();
    toward(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)));
  });
  cta.addEventListener('pointerleave', () => { if (sheen()) toward(0, 0); });
  cta.addEventListener('focus', () => { if (sheen() && cta.matches(':focus-visible')) toward(.45, .4); });
  cta.addEventListener('blur', () => { if (sheen()) toward(0, 0); });
}
