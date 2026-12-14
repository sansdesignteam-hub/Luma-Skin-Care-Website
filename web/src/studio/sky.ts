// Langit Studio: pagi → senja → malam (D-105). Tiga lapis gradasi yang hanya berganti opacity di atas lapisan pagi, matahari turun di
// balik lengkung, bulan naik, dan potret malam melebur masuk. Satu timeline (t 0 = pagi, 1 = malam) dijalankan maju atau mundur.
// Kontras selama berganti: teks gelap butuh latar L ≥ .175 dan teks terang L ≤ .183, jadi langit melewati satu warna rata
// (.flat, L .179) dan tinta bertukar tepat di sana: hitam penuh sebelum, putih penuh sesudah titik itu (data-ink, studio.css).
import { gsap } from 'gsap';

const SWAP = .56;
const inkAt = (t: number) => t < .08 ? 'day' : t < SWAP ? 'dark' : t < .93 ? 'light' : 'night';
const META = { day: '#FBE7DC', night: '#221B30' };

export function createSky(root: HTMLElement, onInk: () => void) {
  const q = (s: string) => root.querySelectorAll(s);
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  tl.fromTo(q('.dusk'), { opacity: 0 }, { opacity: 1, duration: .34 }, 0)
    .fromTo(q('.flat'), { opacity: 0 }, { opacity: 1, duration: .22 }, .34)
    .fromTo(q('.st-sky .night'), { opacity: 0 }, { opacity: 1, duration: 1 - SWAP }, SWAP)
    .fromTo(q('.stars'), { opacity: 0 }, { opacity: .7, duration: .3 }, .7)
    .fromTo(q('.sun'), { xPercent: 0, yPercent: 0, scale: 1 }, { xPercent: -30, yPercent: 110, scale: .8, duration: .6, ease: 'power1.in' }, 0)
    .fromTo(q('.sun'), { opacity: 1 }, { opacity: 0, duration: .25 }, .31)
    .fromTo(q('.moon'), { xPercent: -30, yPercent: 110 }, { xPercent: 0, yPercent: 0, duration: .42, ease: 'power2.out' }, .58)
    .fromTo(q('.moon'), { opacity: 0 }, { opacity: 1, duration: .25 }, .6)
    .fromTo(q('.st-stage .n'), { opacity: 0 }, { opacity: 1, duration: .7, ease: 'sine.inOut' }, .2);
  let ink = '';
  const paint = () => {
    const i = inkAt(tl.time());
    if (i === ink) return;
    const was = ink ? ink === 'light' || ink === 'night' : null; ink = i; root.dataset.ink = i;
    const now = i === 'light' || i === 'night';
    if (was !== null && now !== was) onInk();
  };
  tl.eventCallback('onUpdate', paint);
  const go = { t: 0 };
  paint();
  return {
    set(night: boolean, duration: number) {
      const to = night ? 1 : 0;
      gsap.killTweensOf(go);
      const show = () => { tl.time(go.t); paint(); };
      if (!duration) { go.t = to; show(); return; }
      gsap.to(go, { t: to, duration: duration * Math.max(.35, Math.abs(to - go.t)), ease: 'sine.inOut', onUpdate: show });
    },
    hold(t: number) { gsap.killTweensOf(go); go.t = t; tl.time(t); paint(); },
    meta: () => (ink === 'light' || ink === 'night' ? META.night : META.day),
  };
}
