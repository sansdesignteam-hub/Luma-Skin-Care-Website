// Panel "Inside the formula" (D-071). Muncul otomatis saat video berhenti di produk; × di dekat produk, Esc, dan lanjut
// scroll menutupnya. Setelah ditutup dengan × / Esc, tombol berubah menjadi + (buka lagi) selama masih di perhentian itu.
// Desktop: panel di sisi produk (Figma) dengan garis penghubung putih. HP: lembar dari bawah, juga ditutup dengan usap ke bawah.
// Aksesibilitas: panel = region berlabel nama produk, tersembunyi (hidden) saat tertutup; dibuka dengan keyboard → fokus pindah
// ke judul panel; ditutup dengan keyboard → fokus kembali ke tombol.
import { gsap } from 'gsap';
import { STOPS } from './data';

export function createPanels(root: HTMLElement, hooks: { onOpenChange(i: number, open: boolean): void; desk(): boolean }) {
  const panels = STOPS.map(s => root.querySelector<HTMLElement>(`#fp-${s.id}`)!);
  const btns = [...root.querySelectorAll<HTMLButtonElement>('.fx')];
  const lines = [...root.querySelectorAll<HTMLElement>('.fline')];
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active = -1;           // perhentian aktif (tombol terlihat)
  let open = -1;             // panel terbuka
  let dismissed = false;     // ditutup pengguna di perhentian ini: jangan buka otomatis lagi
  const tls: (gsap.core.Timeline | null)[] = STOPS.map(() => null);

  const label = (i: number, isOpen: boolean) => btns[i].setAttribute('aria-label', `${isOpen ? 'Close' : 'Show'} the ${STOPS[i].name} formula`);

  function build(i: number) {
    const p = panels[i], b = btns[i], l = lines[i];
    const desk = hooks.desk(), side = STOPS[i].side === 'right' ? 1 : -1;
    const t = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' },
      onReverseComplete: () => { if (open !== i) { p.hidden = true; gsap.set([p, l], { clearProps: 'opacity,transform' }); } } });
    if (reduce()) return t.fromTo(p, { opacity: 0 }, { opacity: 1, duration: .2 }).set(l, { scaleX: 1, opacity: 1 }, 0);
    if (desk) {
      t.fromTo(l, { scaleX: 0 }, { scaleX: 1, duration: .45, ease: 'power2.inOut' }, 0)
        .fromTo(p, { opacity: 0, x: 28 * side }, { opacity: 1, x: 0, duration: .6 }, .18);
    } else {
      t.fromTo(p, { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: .55 }, 0);
    }
    return t;
  }
  function show(i: number, byKey = false) {
    if (open === i) return;
    if (open >= 0) hide(open);
    open = i;
    const p = panels[i];
    p.hidden = false; p.scrollTop = 0;
    btns[i].setAttribute('aria-expanded', 'true'); label(i, true);
    tls[i]?.kill(); tls[i] = build(i);
    hooks.onOpenChange(i, true);
    tls[i]!.timeScale(1).play(0);
    if (byKey) p.querySelector<HTMLElement>('.fp-t')!.focus({ preventScroll: true });
  }
  function hide(i: number, restoreFocus = false) {
    if (open !== i) return;
    open = -1;
    const p = panels[i];
    const hadFocus = p.contains(document.activeElement);
    btns[i].setAttribute('aria-expanded', 'false'); label(i, false);
    hooks.onOpenChange(i, false);
    const t = tls[i];
    if (t && t.progress() > 0) t.timeScale(1.6).reverse(); else { p.hidden = true; }
    if ((restoreFocus || hadFocus) && !btns[i].hidden) btns[i].focus({ preventScroll: true });
  }

  btns.forEach((b, i) => b.addEventListener('click', (e) => {
    const byKey = (e as MouseEvent).detail === 0;
    if (open === i) { dismissed = true; hide(i, byKey); } else { dismissed = false; show(i, byKey); }
  }));
  addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open >= 0) { dismissed = true; hide(open, true); }
  });
  // HP: usap ke bawah menutup lembar (bila isi lembar sudah di atas)
  panels.forEach((p, i) => {
    let y0 = 0, dy = 0, drag = false;
    p.addEventListener('touchstart', (e) => { if (hooks.desk() || p.scrollTop > 0) return; drag = true; y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
    p.addEventListener('touchmove', (e) => {
      if (!drag) return;
      dy = Math.max(0, e.touches[0].clientY - y0);
      if (dy > 0) gsap.set(p, { y: dy });
    }, { passive: true });
    const end = () => {
      if (!drag) return; drag = false;
      if (dy > 70) { dismissed = true; gsap.to(p, { y: p.offsetHeight, opacity: 0, duration: .25, ease: 'power2.in', onComplete: () => { gsap.set(p, { y: 0 }); hide(i); p.hidden = true; } }); }
      else gsap.to(p, { y: 0, duration: .3, ease: 'power3.out' });
    };
    p.addEventListener('touchend', end); p.addEventListener('touchcancel', end);
  });

  return {
    /** dipanggil tiap frame scroll: perhentian aktif (-1 = tidak ada) dan apakah video sudah tiba di sana */
    update(stop: number, arrived: boolean) {
      if (stop !== active) {
        if (active >= 0) {
          hide(active);
          const b = btns[active];
          gsap.to(b, { opacity: 0, scale: .8, duration: .25, overwrite: true, onComplete: () => { if (active !== +b.dataset.i!) b.hidden = true; } });
        }
        active = stop; dismissed = false;
        if (stop >= 0) {
          const b = btns[stop];
          b.hidden = false;
          gsap.fromTo(b, { opacity: 0, scale: .8 }, { opacity: arrived ? 1 : 0, scale: 1, duration: .35, overwrite: true });
        }
      }
      if (stop < 0) return;
      const b = btns[stop];
      if (arrived && +gsap.getProperty(b, 'opacity') < 1 && !gsap.isTweening(b)) gsap.to(b, { opacity: 1, duration: .3 });
      if (arrived && !dismissed && open !== stop) show(stop);
    },
    get open() { return open; },
    panels, btns, lines,
  };
}
export type Panels = ReturnType<typeof createPanels>;
