// Detail produk (D-058, acuan 03 tombol "+" dan 04 detail lensa): tombol "+" kanan membuka lensa tekstur dan tiga bahan.
// Perilaku buka/tutup (hover, fokus, ketuk, Esc, satu panel sekaligus): popover.ts.
// Gerak: garis penunjuk tergambar dari titik ke lensa → lensa membesar dari ujung garis → label dan tiga bahan masuk berurutan.
// prefers-reduced-motion: fade saja. Berganti produk: panel ditutup dulu (hero.ts).
// Geometri dihitung saat dibuka dari posisi tombol, judul, dan dok, supaya lensa dan teks tidak menabrak keduanya.
// HP (D-061): tombol lensa di tepi kanan produk; lensa dan teks tetap di kiri produk, tanpa garis (garis akan melintasi label).
import { gsap } from 'gsap';
import { DESKTOP_MQ } from './glow';
import { popover } from './popover';
import { detailInner, hotAttrs } from '../markup/hero';
import type { Product } from './products';

export const DETAIL_MOTION = {
  line: .45, lineEase: 'power2.inOut',
  lensAt: .28, lens: .55, lensEase: 'power3.out',
  textAt: .4, text: .4, stagger: .06, textY: 10,
  reduced: .2,
};
const D = DETAIL_MOTION;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initDetail(hero: HTMLElement) {
  const btn = hero.querySelector<HTMLButtonElement>('.hot-lens')!;
  const box = hero.querySelector<HTMLElement>('#hero-detail')!;
  let path = box.querySelector<SVGPathElement>('.detail-line path')!;
  const desk = matchMedia(DESKTOP_MQ);

  // tekstur baru dimuat saat dibutuhkan (hover, fokus, sentuh) atau saat idle
  function loadTex() {
    box.querySelectorAll<HTMLElement>('[data-srcset]').forEach(e => { e.setAttribute('srcset', e.dataset.srcset!); e.removeAttribute('data-srcset'); });
    const img = box.querySelector<HTMLImageElement>('img[data-src]');
    if (img) { img.src = img.dataset.src!; img.removeAttribute('data-src'); }
  }

  function geometry() {
    const H = hero.getBoundingClientRect();
    const rel = (r: DOMRect) => ({ l: r.left - H.left, t: r.top - H.top, r: r.right - H.left, b: r.bottom - H.top });
    const b = rel(btn.getBoundingClientRect()), cx = (b.l + b.r) / 2, cy = (b.t + b.b) / 2, br = (b.r - b.l) / 2;
    const dockTop = rel(hero.querySelector('.dock')!.getBoundingClientRect()).t;
    const h1 = rel(hero.querySelector('.h1')!.getBoundingClientRect()).b;
    const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')) || 20;
    const W = H.width, text = box.querySelector<HTMLElement>('.detail-t')!, lens = box.querySelector<HTMLElement>('.lens')!;
    text.style.maxWidth = ''; box.classList.remove('tight');
    const th = text.offsetHeight, tw = text.offsetWidth;
    if (desk.matches) {
      // lensa di kanan titik; teks di bawah garis, rata kanan di tikungan (acuan 04)
      const R = Math.max(70, Math.min(104, (W - pad - cx - br - 140) / 2));
      const lx = Math.min(W - pad - R, cx + br + 250 + R);
      const ly = Math.max(h1 + 12 + R, Math.min(cy - 10, dockTop - 20 - R));
      const bend = lx - R - 34, x0 = cx + br + 6;
      Object.assign(lens.style, { left: `${lx - R}px`, top: `${ly - R}px`, width: `${2 * R}px`, height: `${2 * R}px` });
      Object.assign(text.style, { left: `${bend - tw}px`, top: `${Math.min(cy + 16, dockTop - 16 - th)}px`, textAlign: 'right' });
      path.setAttribute('d', `M${x0} ${cy}H${bend}L${lx - R} ${ly}`);
      return { origin: `0px ${R}px` };
    }
    // HP: lensa di kiri produk setinggi tombol, teks di atas lensa rata kiri, lebarnya dibatasi sampai sebelum
    // tombol "+" kiri (tepi kiri produk), jadi teks tidak pernah menimpa produk. Di layar pendek (375×667)
    // teks dipadatkan (.tight: tanpa indeks, bahan 12 px) dan lensa mengecil, supaya muat di antara judul dan dok.
    const x0 = rel(hero.querySelector('.hot-lead')!.getBoundingClientRect()).l - 6, top0 = h1 + 12, bot0 = dockTop - 22; // 22: cincin lensa 7 px + jarak 15 ke dok
    text.style.maxWidth = `${x0 - 12 - pad}px`;
    const fit = () => (bot0 - top0 - text.offsetHeight - 12) / 2;
    if (fit() < 44) box.classList.add('tight');
    const mth = text.offsetHeight;
    const R = Math.round(Math.max(30, Math.min(50, fit())));
    const lx = pad + R;
    const ly = Math.min(bot0 - R, Math.max(top0 + mth + 12 + R, Math.min(cy, bot0 - R)));
    Object.assign(lens.style, { left: `${lx - R}px`, top: `${ly - R}px`, width: `${2 * R}px`, height: `${2 * R}px` });
    Object.assign(text.style, { left: `${pad}px`, top: `${Math.max(top0, ly - R - 12 - mth)}px`, textAlign: 'left' });
    path.setAttribute('d', '');
    return { origin: `${2 * R}px ${R}px` };
  }

  function build() {
    const items = [box.querySelector('.micro'), ...box.querySelectorAll('li')];
    const lens = box.querySelector<HTMLElement>('.lens')!;
    gsap.set([box, path, lens, ...items], { clearProps: 'opacity,transform,strokeDasharray,strokeDashoffset' });
    const g = geometry();
    const t = gsap.timeline({ paused: true });
    if (reduced()) return t.fromTo(box, { opacity: 0 }, { opacity: 1, duration: D.reduced, ease: 'power1.out' });
    if (desk.matches) {
      const L = path.getTotalLength();
      t.fromTo(path, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: D.line, ease: D.lineEase }, 0);
    }
    const at = desk.matches ? D.lensAt : 0;
    return t.fromTo(lens, { scale: 0, opacity: 0, transformOrigin: g.origin }, { scale: 1, opacity: 1, duration: D.lens, ease: D.lensEase }, at)
      .fromTo(items, { y: D.textY, opacity: 0 }, { y: 0, opacity: 1, duration: D.text, ease: 'power3.out', stagger: D.stagger }, at + D.textAt - D.lensAt);
  }

  const pop = popover({ btn, box, build, onIntent: loadTex });
  (window.requestIdleCallback || ((f: () => void) => setTimeout(f, 2000)))(() => loadTex());

  return {
    closeNow: pop.closeNow,
    /** isi dan posisi tombol untuk produk baru */
    update(p: Product) {
      // hanya variabel posisi yang diganti (gaya sebaris GSAP pada tombol tetap)
      const a = hotAttrs(p);
      a.style.split(';').forEach(d => { const [k, v] = d.split(':'); btn.style.setProperty(k, v); });
      btn.setAttribute('aria-label', a.label);
      box.setAttribute('aria-label', p.lens);
      box.innerHTML = `<svg class="detail-line" aria-hidden="true"><path/></svg>${detailInner(p)}`;
      path = box.querySelector<SVGPathElement>('.detail-line path')!;
      pop.reset();
    },
    btn,
  };
}
