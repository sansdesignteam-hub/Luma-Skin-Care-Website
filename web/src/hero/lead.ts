// Panel langkah (D-061): tombol "+" kiri membuka label langkah, deskripsi, dan CTA "Meet the …" (dulu tampil terus-menerus).
// Desktop: panel di margin kiri, baris CTA sejajar tombol, dihubungkan garis ke tombol (zona hover: popover.ts).
// HP: kartu kaca tepat di atas tombol. Perilaku buka/tutup: popover.ts. Gerak: hanya transform dan opacity.
import { gsap } from 'gsap';
import { DESKTOP_MQ } from './glow';
import { popover } from './popover';
import { ctaInner, leadAttrs, leadInner } from '../markup/hero';
import type { Product } from './products';

export const LEAD_MOTION = {
  line: .35, panelAt: .12, panel: .5, panelX: 36, panelScale: .94, textAt: .2, text: .42, stagger: .06, textY: 10, reduced: .2,
};
const L = LEAD_MOTION;

export function initLead(hero: HTMLElement) {
  const btn = hero.querySelector<HTMLButtonElement>('.hot-lead')!;
  const box = hero.querySelector<HTMLElement>('#hero-lead')!;
  const panel = box.querySelector<HTMLElement>('.lead-box')!;
  const line = box.querySelector<HTMLElement>('.lead-line')!;
  const text = box.querySelector<HTMLElement>('.lead-t')!;
  const cta = box.querySelector<HTMLAnchorElement>('.cta')!;
  const desk = matchMedia(DESKTOP_MQ);

  function geometry() {
    const H = hero.getBoundingClientRect(), b = btn.getBoundingClientRect();
    const bl = b.left - H.left, bt = b.top - H.top, cx = bl + b.width / 2, cy = bt + b.height / 2;
    const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')) || 20;
    panel.style.cssText = '';
    if (desk.matches) {
      // di layar sempit panel juga menyempit supaya tidak menimpa judul
      const h1l = Math.min(...[...hero.querySelectorAll('.rows.desk .w')].map(w => w.getBoundingClientRect().left - H.left));
      panel.style.width = `${Math.min(300, bl - 40 - pad, Math.max(200, h1l - 18 - pad))}px`;
      // baris CTA setinggi pusat tombol "+", jadi garisnya mendatar dan tidak melintasi teks
      panel.style.top = `${cy - cta.offsetTop - cta.offsetHeight / 2}px`;
      const right = panel.offsetLeft + cta.offsetLeft + cta.offsetWidth + 14, end = cx - 30;
      Object.assign(line.style, { left: `${right}px`, top: `${cy}px`, width: `${Math.max(0, end - right)}px` });
      return { origin: `100% ${cy - panel.offsetTop}px` };
    }
    panel.style.width = `${Math.min(300, H.width - 2 * pad)}px`;
    panel.style.left = `${pad}px`;
    panel.style.top = `${Math.max(64, bt - 12 - panel.offsetHeight)}px`;
    return { origin: `${cx - pad}px 100%` };
  }

  function build() {
    const items = [...text.children, cta];
    const icon = btn.querySelector('svg')!; // D-110 L-18: ikon + berputar 45° di timeline yang sama dengan garis dan panel; tutup = urutan terbalik
    gsap.set([box, panel, line, ...items, icon], { clearProps: 'opacity,transform' });
    const g = geometry();
    const t = gsap.timeline({ paused: true });
    t.fromTo(icon, { rotation: 0 }, { rotation: 45, duration: .3, ease: 'power2.inOut' }, 0);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return t.fromTo(box, { opacity: 0 }, { opacity: 1, duration: L.reduced, ease: 'power1.out' }, 0);
    const from = desk.matches ? { x: L.panelX } : { y: 16 };
    if (desk.matches) t.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: L.line, ease: 'power2.inOut' }, 0);
    return t.fromTo(panel, { ...from, scale: L.panelScale, opacity: 0, transformOrigin: g.origin }, { x: 0, y: 0, scale: 1, opacity: 1, duration: L.panel, ease: 'power3.out' }, L.panelAt)
      .fromTo(items, { y: L.textY, opacity: 0 }, { y: 0, opacity: 1, duration: L.text, ease: 'power3.out', stagger: L.stagger }, L.textAt);
  }

  const pop = popover({ btn, box, build, zone: () => [panel, line] });
  return {
    closeNow: pop.closeNow,
    update(p: Product) {
      const a = leadAttrs(p);
      a.style.split(';').forEach(d => { const [k, v] = d.split(':'); btn.style.setProperty(k, v); });
      btn.setAttribute('aria-label', a.label);
      box.setAttribute('aria-label', a.group);
      text.innerHTML = leadInner(p);
      cta.innerHTML = ctaInner(p); cta.href = p.chapter;
      pop.reset();
    },
    btn, cta,
  };
}
