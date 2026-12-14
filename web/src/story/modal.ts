// D-093, D-099: pembuka formula di state diam dan modalnya (isi: markup/story.ts; carousel.ts; produk 3D: turntable.ts).
//   Layar mendatar: tombol "+" di dekat tiap produk, muncul setelah produk itu berdiri; modal tumbuh dari tombolnya.
//   Layar potret: kartu daftar di bawah layar; kartu yang sama melebar menjadi modal dan kembali menjadi kartu.
// Satu lembar (.fm-sheet) untuk keduanya, dipotong clip-path. Satu timeline GSAP: maju = buka, dibalik = tutup, jadi membuka dan
// menutup cepat hanya membalik arah. Selama terbuka: halaman tidak menggulir, fokus di dalam modal, video tetap berjalan.
import { gsap } from 'gsap';
import type { FormulaId } from './data';
import { createCarousel, type Carousel } from './carousel';
import { createTurntable } from './turntable';

/** detik di Masuk saat tiap produk sudah berdiri (diukur dari master: gambar produk berhenti berubah), dan letak "+" dalam
 *  piksel video mendatar 1920×1080: di sisi botol yang menjauh dari kartonnya, di luar label */
const SPOT: Record<FormulaId, { at: number; x: number; y: number }> = {
  cleanser: { at: 4.0, x: 742, y: 592 },
  toner: { at: 4.25, x: 1312, y: 500 },
  serum: { at: 4.6, x: 938, y: 468 },
  moisturizer: { at: 4.85, x: 1060, y: 440 },
};
const ALL_AT = 5;                  // semua produk sudah berdiri: kartu daftar (potret) muncul
const STONE = .663;                // tepi bawah batu Cleanser di video potret (bagian tinggi frame)
const ROW = { min: 44, max: 56 }, GAP = 10;
const CLOSE_RATE = 1.35;

export interface ModalHooks { onClose(): void }

export function createFormulaModal(stage: HTMLElement, media: HTMLElement, hooks: ModalHooks) {
  const $ = <T extends HTMLElement>(q: string) => stage.querySelector<T>(q)!;
  const fm = $('.fm'), out = $('.fm-out'), card = $('.fm-card'), sheet = $('.fm-sheet'), list = $('.fm-list'), dialog = $('.fm-dialog'), x = $('.fm-x');
  const fxs = $('.fxs'), plus = [...fxs.querySelectorAll<HTMLButtonElement>('.fx')], rows = [...list.querySelectorAll<HTMLButtonElement>('button')];
  const slots = [...dialog.querySelectorAll<HTMLElement>('.fm-slot')];
  const portrait = matchMedia('(orientation: portrait)'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
  /** di luar modal: tidak bisa difokus atau diklik selama terbuka */
  const outside = [...document.querySelectorAll<HTMLElement>('.nav, .outro'), fxs, list];
  let open = false, which: FormulaId = 'cleanser', tl: gsap.core.Timeline | null = null, shown = false;

  // ---------- isi (D-099) ----------
  const turntable = createTurntable({ onState: () => {} });
  // di slide 1 jari memutar produk; slide itu hanya bisa digeser bila 3D tidak dipakai (gambar diam)
  const reels = new Map<string, Carousel>(slots.map(s => [s.dataset.p!, createCarousel(s.querySelector<HTMLElement>('.fc')!, { onSlide: () => {}, swipeable: i => i > 0 || turntable.state === 'still' })]));
  const slotOf = (id: FormulaId) => slots.find(s => s.dataset.p === id)!;
  /** bagian yang menggulir: seluruh isi (potret) atau kolom formula (mendatar) */
  const scroller = () => { const s = slotOf(which); return portrait.matches ? s : s.querySelector<HTMLElement>('.fd')!; };
  function opened() { if (open) { turntable.start(); reels.get(which)!.warm(); } }

  // ---------- letak ----------
  function layout() {
    const W = media.clientWidth, H = media.clientHeight;
    media.style.removeProperty('--vy');
    if (portrait.matches) {
      // kartu: dari bawah batu Cleanser sampai tepi bawah layar. Bila kurang tinggi untuk empat baris, potongan video digeser
      // naik (langit berkurang) secukupnya; batunya tidak pernah tertutup.
      const h = Math.max(H, W * 16 / 9), spare = h - H;
      const floor = card.offsetTop + card.offsetHeight, pad = 16 + 3, need = ROW.min * 4 + pad;
      const stone = (up: number) => STONE * h - up;
      const up = Math.min(spare, Math.max(spare / 2, stone(0) + GAP + need - floor));
      if (spare > 1) media.style.setProperty('--vy', `${(100 * up / spare).toFixed(2)}%`);
      const row = Math.min(ROW.max, Math.max(ROW.min, (floor - stone(up) - GAP - pad) / 4));
      list.style.setProperty('--row', `${Math.floor(row)}px`);
    } else {
      const k = Math.max(W / 1920, H / 1080), x0 = (W - 1920 * k) / 2, y0 = (H - 1080 * k) / 2;
      fxs.style.setProperty('--fx', `${Math.round(Math.max(30, Math.min(48, 64 * k)))}px`);
      plus.forEach(b => { const s = SPOT[b.dataset.p as FormulaId]; b.style.left = `${(x0 + s.x * k).toFixed(1)}px`; b.style.top = `${(y0 + s.y * k).toFixed(1)}px`; });
    }
    if (!tl) sheet.style.clipPath = rest();
  }
  // nilai clip-path ditulis seperti bentuk normal browser supaya GSAP bisa menginterpolasi (lihat nav.ts)
  const n = (v: number) => `${+v.toFixed(2)}px`;
  const inset = (t: number, r: number, b: number, l: number, rad: number) => `inset(${n(t)} ${n(r + .01)} ${n(b + .02)} ${n(l + .03)} round ${n(rad)})`;
  const radius = () => parseFloat(getComputedStyle(sheet).borderTopLeftRadius) || 24;
  /** bentuk tertutup: kartu daftar, atau lingkaran di tombol "+" */
  function rest() {
    const w = sheet.offsetWidth, h = sheet.offsetHeight;
    if (portrait.matches) return inset(h - list.offsetHeight, 0, 0, 0, radius());
    const b = plus.find(p => p.dataset.p === which)!, d = b.offsetWidth;
    const cx = b.offsetLeft - card.offsetLeft, cy = b.offsetTop - card.offsetTop; // .fx digeser −50 %, jadi offset = pusatnya
    return inset(cy - d / 2, w - cx - d / 2, h - cy - d / 2, cx - d / 2, d / 2);
  }

  // ---------- buka dan tutup ----------
  function build() {
    const t = gsap.timeline({ paused: true, onComplete: opened, onReverseComplete: closed });
    if (reduce.matches) {
      sheet.style.clipPath = 'none';
      return t.fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: .2, ease: 'none' });
    }
    const p = portrait.matches;
    t.fromTo(sheet, { clipPath: rest() }, { clipPath: inset(0, 0, 0, 0, radius()), duration: p ? .6 : .7, ease: 'power3.inOut' }, 0)
      .fromTo(x, { opacity: 0, scale: .82 }, { opacity: 1, scale: 1, duration: .3, ease: 'power3.out' }, .34);
    // isi muncul setelah lembarnya cukup besar; ukurannya tetap selama lembar dipotong clip-path, jadi tidak gepeng
    t.fromTo(slotOf(which), { opacity: 0 }, { opacity: 1, duration: .3, ease: 'power1.out' }, p ? .24 : .3);
    if (p) t.fromTo(list, { opacity: 1 }, { opacity: 0, duration: .2, ease: 'none' }, 0);
    else t.fromTo(card, { opacity: 0 }, { opacity: 1, duration: .12, ease: 'none' }, 0);
    return t;
  }
  function show(id: FormulaId) {
    if (open || !shown) return;
    open = true;
    if (!tl || id !== which) { tl?.kill(); gsap.killTweensOf(card); which = id; reset(); tl = build(); }
    const row = rows.find(b => b.dataset.p === id)!;
    dialog.setAttribute('aria-label', row.textContent!.trim());
    slots.forEach(s => { s.hidden = s.dataset.p !== id; });
    dialog.hidden = false;
    scroller().scrollTop = 0;
    reels.get(id)!.reset(); turntable.open(slotOf(id), id); fm.classList.add('open'); card.classList.add('on');
    outside.forEach(e => { e.inert = true; });
    if (tl.progress() === 1) opened(); else tl.timeScale(1).play();
    x.focus({ preventScroll: true });
  }
  let after: (() => void) | null = null;
  function hide() {
    if (!open) return;
    open = false;
    fm.classList.remove('open');
    outside.forEach(e => { e.inert = false; });
    hooks.onClose();
    // kembali ke pembuka produk ini, di bentuk yang sesuai orientasi sekarang
    (portrait.matches ? rows : plus).find(b => b.dataset.p === which)!.focus({ preventScroll: true });
    tl!.timeScale(CLOSE_RATE).reverse();
    if (tl!.progress() === 0) closed();
  }
  function reset() { gsap.set([sheet, list, x, card, ...slots], { clearProps: 'opacity,transform' }); }
  function closed() {
    tl?.kill(); tl = null;
    dialog.hidden = true; reset(); turntable.close();
    sheet.style.clipPath = rest();
    place();
    const f = after; after = null; f?.();
  }
  /** potret: kartu daftar terlihat selama pembuka boleh tampil; mendatar: lembar hanya ada selama modal terbuka */
  function place() {
    const on = portrait.matches && shown;
    if (tl) return;
    if (on === card.classList.contains('on')) return;
    gsap.killTweensOf(card);
    if (on) { card.classList.add('on'); gsap.fromTo(card, { opacity: 0, y: reduce.matches ? 0 : 28 }, { opacity: 1, y: 0, duration: .55, ease: 'power3.out', clearProps: 'opacity,transform' }); }
    else gsap.to(card, { opacity: 0, y: reduce.matches ? 0 : 16, duration: .28, ease: 'power1.in', onComplete: () => { card.classList.remove('on'); gsap.set(card, { clearProps: 'opacity,transform' }); } });
  }

  const pick = (e: Event) => { const b = (e.target as Element).closest<HTMLElement>('[data-p]'); if (b) show(b.dataset.p as FormulaId); };
  fxs.addEventListener('click', pick); list.addEventListener('click', pick);
  // "Add to ritual": modal menutup dulu, lalu halaman menuju Collection (D-040)
  dialog.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a.fd-add');
    if (!a) return;
    e.preventDefault();
    const to = document.querySelector<HTMLElement>(a.hash); if (!to) return;
    after = () => { to.tabIndex = -1; to.focus({ preventScroll: true }); to.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' }); history.replaceState(null, '', a.hash); };
    hide();
  });
  x.addEventListener('click', hide); out.addEventListener('click', hide);
  addEventListener('keydown', (e: KeyboardEvent) => {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); hide(); return; }
    if (e.key !== 'Tab') return;
    const f = [...dialog.querySelectorAll<HTMLElement>('a[href], button, input, [tabindex="0"]')].filter(i => i.offsetParent && !i.closest('[inert]'));
    const i = f.indexOf(document.activeElement as HTMLElement), to = f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length];
    e.preventDefault(); to.focus();
  });
  // halaman tidak ikut menggulir; isi yang lebih tinggi daripada modal tetap bisa digulir
  const hold = (e: Event) => { if (!open) return; const s = scroller(); if (!s.contains(e.target as Node) || s.scrollHeight <= s.clientHeight) e.preventDefault(); };
  addEventListener('wheel', hold, { passive: false }); addEventListener('touchmove', hold, { passive: false });
  const STEP: Record<string, number> = { ArrowDown: 60, ArrowUp: -60, PageDown: .85, PageUp: -.85, ' ': .85, Home: -1e6, End: 1e6 };
  addEventListener('keydown', (e: KeyboardEvent) => {
    if (!open || !(e.key in STEP) || (e.key === ' ' && (e.target as Element).closest?.('button'))) return;
    e.preventDefault(); // fokus bisa berada di luar bagian yang menggulir (×, carousel): tombolnya tetap menggulir isi
    const s = scroller(), d = STEP[e.key];
    s.scrollBy({ top: Math.abs(d) < 1 ? d * s.clientHeight : d, behavior: reduce.matches ? 'auto' : 'smooth' });
  });

  return {
    get open() { return open; },
    /** gambar bulat di kartu daftar (D-103): dimuat bersama video formula, hanya bila kartunya dipakai */
    warm() { if (portrait.matches) list.querySelectorAll<HTMLImageElement>('img[data-src]').forEach(i => { i.src = i.dataset.src!; i.removeAttribute('data-src'); }); },
    turntable,
    /** dipanggil saat ukuran atau orientasi layar berubah; modal yang terbuka tetap terbuka dalam ukuran barunya */
    layout() {
      layout();
      if (!tl) { place(); return; }
      if (open) {
        tl.progress(1); sheet.style.clipPath = 'none'; card.classList.add('on');
        tl.kill(); tl = null; reset();
        tl = build().progress(1); turntable.layout();
        if (!dialog.contains(document.activeElement)) x.focus({ preventScroll: true });
      } else closed();
    },
    /** tiap frame: state diam atau bukan, dan detik Masuk (null = semua produk sudah berdiri) */
    update(idle: boolean, at: number | null) {
      plus.forEach(b => { const on = idle && (at === null || at >= SPOT[b.dataset.p as FormulaId].at); if (on !== b.classList.contains('on')) b.classList.toggle('on', on); });
      const on = idle && (portrait.matches ? at === null || at >= ALL_AT : true);
      if (on !== shown) { shown = on; place(); }
    },
  };
}
