// Membedakan dorongan scroll baru dari sisa dorongan lama (inersia trackpad atau usapan), D-092. Hanya mendengar, tidak
// pernah menahan atau mengubah scroll.
//
// Dorongan baru = salah satu dari:
//   - scroll atau wheel pertama sesudah hening ≥ QUIET ms (scroll saja baru dihitung setelah pengguna menyentuh halaman, jadi
//     letak scroll yang dipulihkan browser saat muat ulang bukan dorongan);
//   - sentuhan baru, atau tombol keyboard (bukan ulangan tombol yang ditahan);
//   - arah berbalik;
//   - wheel yang menguat lagi di tengah inersia (inersia selalu melemah).
// Satu geseran panjang tanpa jeda tetap satu dorongan; batas jaraknya ada di FORMULA.force (plan.ts).
const QUIET = 180;
const KEYS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ']);

export function trackGestures() {
  let id = 0, last = -1e9, dir = 0, touching = false, used = false;
  let smooth = 0, env = 0; // kekuatan wheel (dihaluskan) dan nilai terendahnya sejak dorongan ini mulai
  const fresh = () => { id++; env = Infinity; smooth = 0; };
  const touch = (now: number, d: number) => {
    if (now - last > QUIET || (d && dir && d !== dir)) fresh();
    if (d) dir = d;
    last = now;
  };
  addEventListener('wheel', (e: WheelEvent) => {
    if (e.ctrlKey || !e.deltaY) return;
    const px = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
    touch(performance.now(), Math.sign(e.deltaY));
    smooth = smooth ? smooth * .6 + px * .4 : px;
    if (smooth > env * 1.6 + 8) { fresh(); smooth = px; }
    env = Math.min(env, smooth);
  }, { passive: true });
  addEventListener('touchstart', () => { touching = true; fresh(); }, { passive: true });
  const up = (e: TouchEvent) => { touching = e.touches.length > 0; last = performance.now(); };
  addEventListener('touchend', up, { passive: true }); addEventListener('touchcancel', up, { passive: true });
  addEventListener('keydown', (e: KeyboardEvent) => { if (KEYS.has(e.key) && !e.repeat) { fresh(); last = performance.now(); } });
  for (const t of ['wheel', 'touchstart', 'keydown', 'pointerdown', 'mousedown']) addEventListener(t, () => { used = true; }, { once: true, passive: true, capture: true });
  return {
    get id() { return id; },
    /** dipanggil tiap peristiwa scroll (juga menangkap scrollbar dan scroll tanpa wheel/sentuhan) */
    scrolled(d: number) { if (used) touch(performance.now(), Math.sign(d)); else last = performance.now(); },
    /** ms sejak masukan terakhir; 0 selama jari masih menempel */
    idle: () => touching ? 0 : performance.now() - last,
  };
}
