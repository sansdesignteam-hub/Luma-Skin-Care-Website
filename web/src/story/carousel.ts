// D-099: carousel tiga slide di modal formula. Satu angka `pos` (slide 0–2, berputar) menentukan letak semua slide, jadi panah, titik,
// dan jari memakai jalur yang sama. Hanya transform dan opacity. Slide 1 (produk 3D) tidak bisa digeser selama 3D mungkin tampil:
// menyeret di sana memutar produk.
import { gsap } from 'gsap';

const DUR = .45, N = 3;
const wrap = (v: number) => ((v % N) + N) % N;
/** letak relatif terpendek di lingkaran tiga slide, −1,5 … 1,5 */
const rel = (i: number, pos: number) => wrap(i - pos + N / 2) - N / 2;

export interface CarouselHooks {
  /** slide i mulai menjadi slide aktif */
  onSlide(i: number): void;
  /** slide i boleh digeser dengan jari */
  swipeable(i: number): boolean;
}

export function createCarousel(root: HTMLElement, hooks: CarouselHooks) {
  const view = root.querySelector<HTMLElement>('.fc-view')!, slides = [...root.querySelectorAll<HTMLElement>('.fs')];
  const dots = [...root.querySelectorAll<HTMLButtonElement>('.fc-dots button')], say = root.querySelector<HTMLElement>('.fc-say')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const s = { pos: 0 };
  let cur = 0, tween: gsap.core.Tween | null = null;

  function draw() {
    slides.forEach((e, i) => {
      const d = rel(i, s.pos), off = Math.abs(d) >= .999;
      e.style.visibility = off ? 'hidden' : '';
      if (reduce.matches) { e.style.transform = ''; e.style.opacity = off ? '0' : String(1 - Math.abs(d)); }
      else { e.style.opacity = ''; e.style.transform = d ? `translate3d(${(d * 100).toFixed(3)}%,0,0)` : ''; }
    });
  }
  function mark(i: number, speak: boolean) {
    cur = i;
    slides.forEach((e, k) => { e.inert = k !== i; });
    dots.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    root.dataset.slide = String(i + 1);
    say.textContent = speak ? `Picture ${i + 1} of ${N}: ${slides[i].dataset.name}` : '';
    hooks.onSlide(i);
  }
  /** dir: arah yang diminta (panah); tanpa dir = jalan terpendek */
  function go(i: number, dir = 0, dur = DUR) {
    i = wrap(i);
    tween?.kill();
    let d = rel(i, s.pos);
    if (dir && Math.abs(d) > .001 && Math.sign(d) !== dir) d += dir * N;
    if (i !== cur) mark(i, true);
    const to = s.pos + d;
    tween = gsap.to(s, { pos: to, duration: reduce.matches ? .25 : dur, ease: reduce.matches ? 'none' : 'power3.out', onUpdate: draw, onComplete: () => { s.pos = wrap(Math.round(to)); draw(); tween = null; } });
  }

  root.querySelector('.prev')!.addEventListener('click', () => go(cur - 1, -1));
  root.querySelector('.next')!.addEventListener('click', () => go(cur + 1, 1));
  dots.forEach((b, i) => b.addEventListener('click', () => go(i)));
  root.addEventListener('keydown', (e) => {
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || !(e.target as Element).closest('button')) return; // di kanvas, panah memutar produk
    const dir = e.key === 'ArrowLeft' ? -1 : 1;
    e.preventDefault(); go(cur + dir, dir);
    if (dots.includes(e.target as HTMLButtonElement)) dots[cur].focus({ preventScroll: true });
  });

  // geser mendatar; gerak tegak tetap menggulir isi modal (touch-action: pan-y di story.css)
  let id = -1, x0 = 0, y0 = 0, p0 = 0, on = false, lastX = 0, lastT = 0, v = 0;
  view.addEventListener('pointerdown', (e) => {
    if (id !== -1 || (e.pointerType === 'mouse' && e.button) || !hooks.swipeable(cur)) return;
    id = e.pointerId; x0 = lastX = e.clientX; y0 = e.clientY; lastT = e.timeStamp; v = 0; on = false;
  });
  view.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (!on) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) { id = -1; return; }
      on = true; x0 = e.clientX; tween?.kill(); tween = null; p0 = s.pos; view.setPointerCapture(id); view.classList.add('drag');
    }
    const dt = e.timeStamp - lastT;
    if (dt > 0) v = .6 * v + .4 * (e.clientX - lastX) / dt;
    lastX = e.clientX; lastT = e.timeStamp;
    if (reduce.matches) return; // pindah saat dilepas, dengan pudar
    s.pos = p0 - Math.max(-1, Math.min(1, (e.clientX - x0) / view.clientWidth)); draw();
  });
  const up = (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = -1; if (!on) return;
    on = false; view.classList.remove('drag');
    const part = (e.clientX - x0) / view.clientWidth, fast = e.timeStamp - lastT < 80 ? v : 0;
    const dir = e.type === 'pointercancel' ? 0 : Math.abs(fast) > .35 ? -Math.sign(fast) : Math.abs(part) > .22 ? -Math.sign(part) : 0;
    const to = dir && (reduce.matches || dir === -Math.sign(part)) ? cur + dir : cur;
    go(to, 0, .38);
  };
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);

  return {
    get index() { return cur; },
    /** modal dibuka: mulai dari slide 1 tanpa gerak */
    reset() { tween?.kill(); tween = null; id = -1; on = false; view.classList.remove('drag'); s.pos = 0; draw(); mark(0, false); },
    /** foto slide lain diambil setelah modal terbuka, supaya siap sebelum digeser */
    warm() { root.querySelectorAll<HTMLImageElement>('img[loading=lazy]').forEach(i => { i.loading = 'eager'; }); },
  };
}
export type Carousel = ReturnType<typeof createCarousel>;
