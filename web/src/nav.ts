// Menu (HP dan desktop): tombol menu membuka panel; Esc, tombol tutup, klik di luar, atau memilih tautan menutupnya.
// Buka/tutup (D-057): satu timeline GSAP yang diputar maju untuk buka dan dibalik (lebih cepat) untuk tutup, jadi menekan
// tombol berulang kali di tengah gerak hanya membalik arah dari posisi saat itu, tanpa lompatan atau tween yang bertumpuk.
//   Buka (± 0,65 dtk): latar meredup; panel tumbuh dari ikon menu (clip-path, bukan width/height); tautan per baris naik
//   berurutan, lalu CTA, lalu tombol tutup.  Tutup: kebalikannya dengan timeScale 1,6 (± 0,41 dtk).
// prefers-reduced-motion: fade singkat seluruh lapisan saja.
// Isi tidak pernah visibility: hidden (opacity saja), jadi fokus bisa langsung dipindah ke tautan pertama saat buka.
import { gsap } from 'gsap';
import { followSheen } from './cta';

export const MENU_MOTION = {
  dim: .45,          // latar meredup
  grow: .55,         // panel tumbuh dari ikon menu
  growEase: 'power3.inOut',
  items: .38,        // tiap baris isi naik dan muncul
  itemsAt: .12,      // baris pertama mulai sekian detik setelah panel mulai tumbuh
  stagger: .05,
  itemY: 18,
  closeRate: 1.6,    // tutup = buka dibalik 1,6× lebih cepat
  reduced: .16,      // fade prefers-reduced-motion
};
const M = MENU_MOTION;

export function initNav() {
  const btn = document.querySelector<HTMLButtonElement>('.menu-btn')!;
  const menu = document.getElementById('menu')!;
  const card = menu.querySelector<HTMLElement>('.menu-card')!;
  const sheet = menu.querySelector<HTMLElement>('.menu-sheet')!;
  const dim = menu.querySelector<HTMLElement>('.menu-dim')!;
  const closeBtn = menu.querySelector<HTMLButtonElement>('.menu-close')!;
  const links = [...sheet.querySelectorAll<HTMLElement>('nav a')];
  const cta = sheet.querySelector<HTMLElement>('.menu-cta')!;
  followSheen(cta);
  const main = document.getElementById('app')!.querySelector('main')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const focusables = () => [...card.querySelectorAll<HTMLElement>('a, button')];
  let tl: gsap.core.Timeline | null = null;
  let isOpen = false;

  // Panel dipotong menjadi lingkaran tepat di atas ikon menu, lalu dibuka ke bentuk penuhnya.
  function build() {
    tl?.kill();
    gsap.set([menu, dim, sheet, ...links, cta, closeBtn], { clearProps: 'opacity,transform,clipPath' });
    const t = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' }, onReverseComplete: hide });
    if (reduce.matches) {
      t.fromTo(menu, { opacity: 0 }, { opacity: 1, duration: M.reduced, ease: 'power1.out' });
      return t;
    }
    const s = sheet.getBoundingClientRect(), b = (btn.querySelector('.menu-ic') ?? btn).getBoundingClientRect(); // D-111: tumbuh dari lingkaran ikon hamburger
    const r = parseFloat(getComputedStyle(sheet).borderTopLeftRadius) || 24;
    const d = Math.min(b.width, b.height); // lingkaran seukuran tombol menu, berpusat di ikon
    const cx = b.left + b.width / 2 - s.left, cy = b.top + b.height / 2 - s.top;
    // String clip-path harus sama bentuknya dengan yang dinormalkan browser, kalau tidak GSAP tidak menginterpolasi dan panel
    // melompat di akhir: angka tanpa nol di belakang ("0px", bukan "0.0px"), dan keempat nilai selalu berbeda (selisih 0,01 px,
    // tak terlihat) karena browser meringkas inset(0px 0px 0px 0px) menjadi inset(0px).
    const n = (v: number) => `${+v.toFixed(2)}px`;
    const inset = (top: number, right: number, bottom: number, left: number, rad: number) =>
      `inset(${n(top)} ${n(right + .01)} ${n(bottom + .02)} ${n(left + .03)} round ${n(rad)})`;
    const from = inset(cy - d / 2, s.width - cx - d / 2, s.height - cy - d / 2, cx - d / 2, d / 2);
    t.fromTo(dim, { opacity: 0 }, { opacity: 1, duration: M.dim, ease: 'power1.out' }, 0)
      .fromTo(sheet, { clipPath: from }, { clipPath: inset(0, 0, 0, 0, r), duration: M.grow, ease: M.growEase }, 0)
      .fromTo([...links, cta], { y: M.itemY, opacity: 0 }, { y: 0, opacity: 1, duration: M.items, stagger: M.stagger }, M.itemsAt)
      .fromTo(closeBtn, { scale: .82, opacity: 0 }, { scale: 1, opacity: 1, duration: M.items * .8 }, M.itemsAt + M.stagger * (links.length + 1));
    return t;
  }
  function hide() {
    if (isOpen) return;
    menu.hidden = true;
    menu.style.pointerEvents = '';
    gsap.set([menu, dim, sheet, ...links, cta, closeBtn], { clearProps: 'opacity,transform,clipPath' });
    tl?.kill(); tl = null;
  }

  const open = () => {
    if (isOpen) return;
    isOpen = true;
    menu.style.pointerEvents = '';
    if (!tl || menu.hidden) { menu.hidden = false; tl = build(); }  // dari tertutup penuh: ukur ulang posisi ikon
    btn.setAttribute('aria-expanded', 'true');
    main.inert = true;
    tl.timeScale(1).play();
    focusables()[1]?.focus();
  };
  const close = (restore = true) => {
    if (!isOpen) return;
    isOpen = false;
    btn.setAttribute('aria-expanded', 'false');
    main.inert = false;
    // selama menutup, klik tembus ke halaman (tombol menu bisa ditekan lagi untuk membuka dari posisi saat itu)
    menu.style.pointerEvents = 'none';
    if (restore) btn.focus();
    if (tl) tl.timeScale(M.closeRate).reverse(); else hide();
    if (tl && tl.progress() === 0) hide();
  };
  btn.addEventListener('click', () => (isOpen ? close() : open()));
  closeBtn.addEventListener('click', () => close());
  menu.addEventListener('click', (e) => {
    const t = e.target as Element;
    if (t === menu || t === dim) close();
    else if (t.closest('a')) close(false);
  });
  menu.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables(), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
  });
  // ukuran layar berubah saat tertutup: timeline dibangun ulang pada buka berikutnya
  addEventListener('resize', () => { if (!isOpen && !tl?.isActive()) { tl?.kill(); tl = null; } });
}
