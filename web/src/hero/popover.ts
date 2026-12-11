// Perilaku bersama dua tombol "+" (D-058, D-061).
// Desktop: hover atau fokus keyboard membuka, klik menyematkan (tetap terbuka), klik lagi menutup. HP: ketuk membuka/menutup,
// ketuk di luar menutup. Esc menutup. Hanya satu panel terbuka pada satu waktu. Fokus di dalam panel (CTA) menahannya terbuka.
// Zona hover (D-067): selama terbuka, kotak yang mencakup tombol dan seluruh isi panel (termasuk ruang kosong di antaranya)
// dihitung sebagai "di dalam", jadi penunjuk bisa menyeberang ke panel lewat jalur apa pun tanpa panel menutup lalu membuka lagi.
// Keluar dari zona menutup setelah jeda kecil; kembali sebelum jeda habis membatalkannya.
// Gerak: satu timeline GSAP per panel, diputar maju untuk buka dan dibalik 2× lebih cepat untuk tutup, jadi aman saat
// hover cepat keluar-masuk.
import type { gsap } from 'gsap';

export interface PopoverOpts {
  btn: HTMLButtonElement;
  /** lapisan panel (atribut hidden saat tertutup) */
  box: HTMLElement;
  /** hitung posisi dan buat timeline buka (paused); dipanggil dengan box sudah terlihat */
  build: () => gsap.core.Timeline;
  /** isi panel yang bersama tombol membentuk zona hover (dibaca ulang tiap kali, isinya bisa diganti) */
  zone: () => Element[];
  onIntent?: () => void;
}

const CLOSE_RATE = 2;
const LEAVE_DELAY = 220, ZONE_PAD = 18;
const all: { dismiss: () => void }[] = [];

export function popover({ btn, box, build, zone, onIntent }: PopoverOpts) {
  let tl: gsap.core.Timeline | null = null;
  let isOpen = false, hovered = false, focused = false, pinned = false, suppress = false, leaveT = 0;
  let done: (() => void) | null = null;
  const inside = (n: EventTarget | null) => n instanceof Node && (btn.contains(n) || box.contains(n));

  function hide() {
    if (isOpen) return;
    box.hidden = true;
    tl?.kill(); tl = null;
    done?.(); done = null;
  }
  function open() {
    if (isOpen) return;
    all.forEach(o => o !== self && o.dismiss());
    isOpen = true;
    onIntent?.();
    if (!tl || box.hidden) { box.hidden = false; tl = build(); tl.eventCallback('onReverseComplete', hide); }
    btn.setAttribute('aria-expanded', 'true');
    tl.timeScale(1).play();
  }
  function close(rate = CLOSE_RATE) {
    if (!isOpen) return;
    isOpen = false;
    if (box.contains(document.activeElement)) { suppress = true; btn.focus(); }
    btn.setAttribute('aria-expanded', 'false');
    if (!tl || tl.progress() === 0) { hide(); return; }
    tl.timeScale(rate).reverse();
  }
  const update = () => { if (!suppress && (hovered || focused || pinned)) open(); else close(); };

  const stay = () => { clearTimeout(leaveT); leaveT = 0; };
  const leave = () => { leaveT ||= window.setTimeout(() => { leaveT = 0; hovered = false; suppress = false; update(); }, LEAVE_DELAY); };
  function inZone(x: number, y: number) {
    const rects = [btn, ...(box.hidden ? [] : zone())].map(e => e.getBoundingClientRect()).filter(r => r.width || r.height);
    return x >= Math.min(...rects.map(r => r.left)) - ZONE_PAD && x <= Math.max(...rects.map(r => r.right)) + ZONE_PAD
      && y >= Math.min(...rects.map(r => r.top)) - ZONE_PAD && y <= Math.max(...rects.map(r => r.bottom)) + ZONE_PAD;
  }
  // membuka hanya dari tombol; zona hanya menahan yang sudah terbuka
  btn.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; onIntent?.(); stay(); hovered = true; update(); });
  document.addEventListener('pointermove', (e) => {
    if (!hovered || e.pointerType !== 'mouse') return;
    if (inZone(e.clientX, e.clientY)) stay(); else leave();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', (e) => { if (hovered && e.pointerType === 'mouse') leave(); });
  for (const el of [btn, box]) {
    el.addEventListener('focusin', (e) => { onIntent?.(); if ((e.target as Element).matches(':focus-visible')) { focused = true; update(); } });
    el.addEventListener('focusout', (e) => {
      // relatedTarget null (ketuk di luar, Safari) ditangani pointerdown di bawah
      const to = (e as FocusEvent).relatedTarget;
      if (inside(to)) return;
      focused = false; suppress = false; if (to) pinned = false;
      update();
    });
  }
  btn.addEventListener('click', () => {
    if (isOpen && pinned) { pinned = false; suppress = true; } else { pinned = true; suppress = false; }
    update();
  });
  // memilih tautan di panel menutupnya
  box.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) { pinned = hovered = focused = false; suppress = true; isOpen = false; btn.setAttribute('aria-expanded', 'false'); tl?.timeScale(CLOSE_RATE).reverse(); } });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !isOpen) return;
    pinned = false; suppress = true; update();
  });
  document.addEventListener('pointerdown', (e) => {
    if (!isOpen || inside(e.target)) return;
    pinned = false; hovered = false; focused = false; update();
  }, { capture: true });
  // ukuran layar berubah: panel ditutup (geometri dihitung ulang saat dibuka lagi)
  addEventListener('resize', () => { if (isOpen) { pinned = hovered = focused = false; close(4); } });

  const self = {
    dismiss() { pinned = hovered = focused = false; stay(); close(); },
    /** tutup sebelum berganti produk; selesai saat panel tersembunyi */
    closeNow(): Promise<void> {
      pinned = hovered = focused = false; suppress = false; stay();
      if (!isOpen && box.hidden) return Promise.resolve();
      // timeScale() di GSAP 3 menghapus arah balik, jadi reverse() harus dipanggil lagi
      return new Promise(r => { done = r; if (isOpen) close(3); else if (tl && tl.progress() > 0) tl.timeScale(3).reverse(); else hide(); });
    },
    /** isi panel diganti: timeline lama dibuang */
    reset() { tl?.kill(); tl = null; },
  };
  all.push(self);
  return self;
}
