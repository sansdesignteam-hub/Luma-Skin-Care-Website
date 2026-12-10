// Detail produk (D-058, acuan 03 tombol "+" dan 04 detail lensa). Satu tombol "+" di tepi kanan produk aktif.
// Desktop: hover atau fokus keyboard membuka, klik menyematkan (tetap terbuka), klik lagi menutup. HP: ketuk membuka/menutup,
// ketuk di luar menutup. Esc menutup. aria-expanded di tombol, isi detail baru terlihat (dan terbaca) saat terbuka.
// Gerak (satu timeline GSAP, dibalik untuk menutup, jadi aman saat hover cepat keluar-masuk):
//   garis penunjuk tergambar dari titik ke lensa → lensa membesar dari ujung garis → label dan tiga bahan masuk berurutan.
//   Tutup = dibalik 2× lebih cepat. prefers-reduced-motion: fade saja. Berganti produk: detail ditutup dulu (hero.ts).
// Geometri dihitung saat dibuka dari posisi tombol, judul, dan dok, supaya lensa dan teks tidak menabrak keduanya.
import { gsap } from 'gsap';
import { DESKTOP_MQ } from './glow';
import { detailInner, hotAttrs } from '../markup/hero';
import type { Product } from './products';

export const DETAIL_MOTION = {
  line: .45, lineEase: 'power2.inOut',
  lensAt: .28, lens: .55, lensEase: 'power3.out',
  textAt: .4, text: .4, stagger: .06, textY: 10,
  closeRate: 2,
  reduced: .2,
  leadOut: .3,        // HP: teks pengantar memudar selama detail terbuka (detail menempati tempatnya)
};
const D = DETAIL_MOTION;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initDetail(hero: HTMLElement) {
  const btn = hero.querySelector<HTMLButtonElement>('.hot')!;
  const box = hero.querySelector<HTMLElement>('#hero-detail')!;
  let path = box.querySelector<SVGPathElement>('.detail-line path')!;
  const leadT = hero.querySelector<HTMLElement>('.lead-t')!;
  const desk = matchMedia(DESKTOP_MQ);
  let tl: gsap.core.Timeline | null = null;
  let isOpen = false, hovered = false, focused = false, pinned = false, suppress = false, leaveT = 0;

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
    // HP: titik di tepi kiri produk. Lensa di kiri setinggi titik (garis lurus), teks di atas lensa rata kiri,
    // lebarnya dibatasi sampai sebelum titik, jadi teks dan garis tidak pernah menimpa produk. Di layar pendek (375×667)
    // teks dipadatkan (.tight: tanpa indeks, bahan 12 px) dan lensa mengecil, supaya muat di antara judul dan dok.
    const x0 = cx - br - 6, top0 = h1 + 12, bot0 = dockTop - 22; // 22: cincin lensa 7 px + jarak 15 ke dok
    text.style.maxWidth = `${x0 - 12 - pad}px`;
    const fit = () => (bot0 - top0 - text.offsetHeight - 12) / 2;
    if (fit() < 44) box.classList.add('tight');
    const mth = text.offsetHeight;
    const R = Math.round(Math.max(30, Math.min(50, fit())));
    const lx = pad + R;
    const ly = Math.min(bot0 - R, Math.max(top0 + mth + 12 + R, Math.min(cy, bot0 - R)));
    Object.assign(lens.style, { left: `${lx - R}px`, top: `${ly - R}px`, width: `${2 * R}px`, height: `${2 * R}px` });
    Object.assign(text.style, { left: `${pad}px`, top: `${Math.max(top0, ly - R - 12 - mth)}px`, textAlign: 'left' });
    const bend = Math.min(x0, lx + R + 20);
    path.setAttribute('d', Math.abs(ly - cy) < 1 ? `M${x0} ${cy}H${lx + R}` : `M${x0} ${cy}H${bend}L${lx + R} ${ly}`);
    return { origin: `${2 * R}px ${R}px` };
  }

  function build() {
    tl?.kill();
    const items = [box.querySelector('.micro'), ...box.querySelectorAll('li')];
    const lens = box.querySelector<HTMLElement>('.lens')!;
    gsap.set([box, path, lens, ...items, leadT], { clearProps: 'opacity,transform,strokeDasharray,strokeDashoffset' });
    const g = geometry();
    const t = gsap.timeline({ paused: true, onReverseComplete: hide });
    if (reduced()) {
      t.fromTo(box, { opacity: 0 }, { opacity: 1, duration: D.reduced, ease: 'power1.out' });
      if (!desk.matches) t.to(leadT, { opacity: 0, duration: D.reduced }, 0);
      return t;
    }
    const L = path.getTotalLength();
    t.fromTo(path, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: D.line, ease: D.lineEase }, 0)
      .fromTo(lens, { scale: 0, opacity: 0, transformOrigin: g.origin }, { scale: 1, opacity: 1, duration: D.lens, ease: D.lensEase }, D.lensAt)
      .fromTo(items, { y: D.textY, opacity: 0 }, { y: 0, opacity: 1, duration: D.text, ease: 'power3.out', stagger: D.stagger }, D.textAt);
    if (!desk.matches) t.to(leadT, { opacity: 0, duration: D.leadOut, ease: 'power1.out' }, 0);
    return t;
  }
  function hide() {
    if (isOpen) return;
    box.hidden = true;
    gsap.set(leadT, { clearProps: 'opacity' });
    tl?.kill(); tl = null;
    done?.(); done = null;
  }
  let done: (() => void) | null = null;

  function open() {
    if (isOpen) return;
    isOpen = true;
    loadTex();
    if (!tl || box.hidden) { box.hidden = false; tl = build(); }
    btn.setAttribute('aria-expanded', 'true');
    tl.timeScale(1).play();
  }
  function close(rate = D.closeRate) {
    if (!isOpen) return;
    isOpen = false;
    btn.setAttribute('aria-expanded', 'false');
    if (!tl || tl.progress() === 0) { hide(); return; }
    tl.timeScale(rate).reverse();
  }
  const update = () => { if (!suppress && (hovered || focused || pinned)) open(); else close(); };

  btn.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; loadTex(); clearTimeout(leaveT); hovered = true; update(); });
  btn.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    hovered = false; suppress = false;
    clearTimeout(leaveT); leaveT = window.setTimeout(update, 90); // jeda kecil: keluar-masuk cepat tidak memulai ulang gerak
  });
  btn.addEventListener('focus', () => { loadTex(); if (btn.matches(':focus-visible')) { focused = true; update(); } });
  btn.addEventListener('blur', () => { focused = false; suppress = false; pinned = false; update(); });
  btn.addEventListener('click', () => {
    if (isOpen && pinned) { pinned = false; suppress = true; } else { pinned = true; suppress = false; }
    update();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !isOpen) return;
    pinned = false; suppress = true; update();
  });
  document.addEventListener('pointerdown', (e) => {
    if (!isOpen || btn.contains(e.target as Node)) return;
    pinned = false; hovered = false; update();
  }, { capture: true });
  // ukuran layar berubah: detail ditutup (geometri dihitung ulang saat dibuka lagi)
  addEventListener('resize', () => { if (isOpen) { pinned = hovered = focused = false; close(4); } });
  (window.requestIdleCallback || ((f: () => void) => setTimeout(f, 2000)))(() => loadTex());

  return {
    /** tutup sebelum berganti produk; selesai saat detail tersembunyi */
    closeNow(): Promise<void> {
      pinned = hovered = focused = false; suppress = false;
      if (!isOpen && box.hidden) return Promise.resolve();
      // timeScale() di GSAP 3 menghapus arah balik, jadi reverse() harus dipanggil lagi
      return new Promise(r => { done = r; if (isOpen) close(3); else if (tl && tl.progress() > 0) tl.timeScale(3).reverse(); else hide(); });
    },
    /** isi dan posisi tombol untuk produk baru */
    update(p: Product) {
      // hanya variabel posisi yang diganti (gaya sebaris GSAP pada tombol tetap)
      const a = hotAttrs(p);
      a.style.split(';').forEach(d => { const [k, v] = d.split(':'); btn.style.setProperty(k, v); });
      btn.setAttribute('aria-label', a.label);
      box.setAttribute('aria-label', p.lens);
      box.innerHTML = `<svg class="detail-line" aria-hidden="true"><path/></svg>${detailInner(p)}`;
      path = box.querySelector<SVGPathElement>('.detail-line path')!;
      tl?.kill(); tl = null;
    },
    btn,
  };
}
