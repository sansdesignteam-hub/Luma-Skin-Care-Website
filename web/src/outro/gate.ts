// D-108: satu-satunya bagian Collection di JS awal: pengendalinya dimuat saat section itu tinggal ± 3 layar (HP: 7), atau begitu disentuh.
// Tata letak (pin atau mengalir) murni CSS, jadi halaman tidak bergeser saat pengendali datang. Gagal dimuat: .flow, semua isi mengalir.
import { TOUCH } from '../quiet';

export function initOutro(section: HTMLElement) {
  let on = false;
  const load = () => {
    if (on) return;
    on = true; near.disconnect();
    import('./outro').then(m => { (window as unknown as { __outro: unknown }).__outro = m.createOutro(section); }).catch((e) => { section.classList.add('flow'); console.warn('Collection', e); });
  };
  const near = new IntersectionObserver((es) => { if (es.some(e => e.isIntersecting)) load(); }, { rootMargin: `0px 0px ${TOUCH ? 720 : 300}% 0px` });
  near.observe(section);
  section.addEventListener('focusin', load, { once: true });
}
