// D-099: produk 3D yang diputar 360° di slide 1 modal formula. Modul dan aset yang sama dengan Hero (public/hero3d/, sudah di cache),
// instance kedua dengan kamera depan (view 'front') dan tanpa kembali ke depan (home false). Pembungkus ini hanya keputusan situs:
//   - Gambar diam di slot selalu tampil dulu dan tetap cadangan. Kanvas menggantikannya di frame yang sama, di kotak yang sama.
//   - Dimuat setelah modal selesai membuka (kompilasi shader tidak mengganggu geraknya); gerbang perangkat sama dengan Hero (gate3d.ts).
//   - Satu kanvas untuk empat produk, dipindah ke slot yang terbuka. Modul hanya menggambar saat ada yang bergerak dan kanvasnya terlihat.
//   - Konteks grafis dilepas KEEP ms setelah modal ditutup.
import { BASE, SLOW, gate, loadModule, qualityFor, verdict, type Hero3D, type State } from '../hero/gate3d';
import type { FormulaId } from './data';

const KEEP = 15000;
const LABEL = (name: string) => `${name}, a 3D model you can turn. Drag sideways or use the left and right arrow keys.`;

export type TurntableState = 'off' | 'loading' | 'live' | 'still';

export function createTurntable(hooks: { onState(s: TurntableState): void }) {
  let slot: HTMLElement | null = null, id: FormulaId = 'cleanser';
  let canvas: HTMLCanvasElement | null = null, h3d: Hero3D | null = null;
  let state: TurntableState = 'off', why = '', run = 0, timer = 0, used = false, low = false;
  let making: Promise<boolean> | null = null, chain: Promise<void> = Promise.resolve();

  const set = (s: TurntableState) => { state = s; slot?.querySelector('.fc')?.setAttribute('data-3d', s); hooks.onState(s); };
  const stage = () => slot!.querySelector<HTMLElement>('.fp')!;
  const hint = (on: boolean) => slot?.classList.toggle('hint', on && !used);

  /** kanvas di kotak gambar diam, dibulatkan ke piksel CSS seperti browser melukis gambarnya (lihat stage3d.ts) */
  function place() {
    if (!canvas) return;
    const s = stage(), o = s.getBoundingClientRect(), r = s.querySelector('.fp-still')!.getBoundingClientRect();
    const l = Math.round(r.left), t = Math.round(r.top);
    Object.assign(canvas.style, { left: `${l - o.left}px`, top: `${t - o.top}px`, width: `${Math.round(r.right) - l}px`, height: `${Math.round(r.bottom) - t}px` });
    if (canvas.parentElement !== s) s.append(canvas);
  }
  function drop() {
    h3d?.dispose(); h3d = null; making = null; chain = Promise.resolve();
    canvas?.remove(); canvas = null; // konteks yang dilepas tidak bisa dipakai lagi: kanvas baru tiap kali
  }
  /** kembali ke gambar diam untuk seterusnya */
  function stay(reason: string) { run++; why = reason; unlive(); drop(); set('still'); }
  function unlive() { document.querySelectorAll('.fp.is-3d').forEach(e => e.classList.remove('is-3d')); hint(false); }
  function live() {
    stage().classList.add('is-3d'); // gambar diam dan kanvas ditukar dalam satu frame (story.css)
    canvas!.tabIndex = 0; canvas!.setAttribute('aria-label', LABEL(slot!.querySelector('h3')!.textContent!));
    set('live'); hint(true);
  }
  function use(e: Event) {
    if (used || (e.type === 'keydown' && !/^Arrow(Left|Right)$/.test((e as KeyboardEvent).key))) return;
    used = true; hint(false);
  }

  // seluruh panel memutar produk, bukan hanya kotak kanvasnya (di HP selebar ± 165 px): sentuhan pertama diteruskan, lalu modul
  // menangkap pointer-nya, jadi gerak berikutnya langsung sampai di kanvas
  document.querySelectorAll<HTMLElement>('.fs-3d').forEach(f => f.addEventListener('pointerdown', (e) => {
    if (state === 'live' && canvas && e.target !== canvas && f.contains(canvas)) canvas.dispatchEvent(new PointerEvent('pointerdown', { pointerId: e.pointerId, pointerType: e.pointerType, button: e.button, isPrimary: e.isPrimary, clientX: e.clientX, clientY: e.clientY }));
  }));

  /** modul dibuat sekali; lagi hanya setelah dilepas (drop) */
  async function create(): Promise<boolean> {
    const bad = verdict.slow ? ['too slow in the Hero'] : gate();
    if (bad.length) { stay(bad.join(', ')); return false; }
    const mod = await loadModule(), c = document.createElement('canvas');
    canvas = c;
    c.className = 'fp-3d'; c.setAttribute('role', 'img'); c.tabIndex = -1;
    c.addEventListener('pointerdown', use); c.addEventListener('keydown', use);
    place();
    const mine = h3d = mod.createHero3D({
      canvas: c, assets: `${BASE}webp/`, light: `${BASE}light/`, product: id, quality: low ? mod.QUALITY.low : qualityFor(mod), start: 'hidden', view: 'front', home: false,
      onState(s: State) { if (s === 'lost' && canvas === c) stay('graphics context lost'); },
    });
    await mine.ready;
    if (h3d !== mine) return false;
    if (!low) { // apakah frame cukup cepat di sini? (sama dengan Hero: turun satu tingkat, lalu gambar diam)
      let b = mine.bench(8);
      if (b.ms > SLOW) { low = true; mine.setQuality(mod.QUALITY.low); b = mine.bench(8); }
      if (b.ms > SLOW) { verdict.slow = true; stay(`a frame takes ${b.ms.toFixed(0)} ms`); return false; }
    }
    return true;
  }
  /** menaruh produk id di kanvas dalam keadaan diam, tanpa gerak masuk. Berurutan (chain): modul hanya mengganti satu produk
   *  pada satu waktu; permintaan yang sudah basi (run) dilewati. */
  async function load(me: number) {
    if (me !== run) return;
    try {
      if (!(await (making ??= create())) || me !== run || !h3d) return;
      place(); h3d.layout();
      if (h3d.product !== id) await h3d.put(id);
      if (me !== run || !h3d) return;
      h3d.appear();
      live();
    } catch (e) { if (me === run) stay(`load: ${(e as Error).message}`); }
  }

  return {
    get state() { return state; },
    get why() { return why; },
    get api() { return h3d; },
    /** modal mulai membuka produk ini: gambar diam tampil; kanvas yang sudah siap dengan produk yang sama langsung dipakai */
    open(s: HTMLElement, p: FormulaId) {
      clearTimeout(timer); run++;
      const same = s === slot && state === 'live' && h3d?.product === p;
      if (!same) unlive();
      slot = s; id = p;
      if (state === 'still') set('still');
      else if (same) { h3d!.appear(); hint(true); }
      else set('loading');
    },
    /** modal selesai membuka */
    start() { if (state === 'loading') { const me = ++run; chain = chain.then(() => load(me)); } },
    /** modal tertutup penuh */
    close() { clearTimeout(timer); if (state === 'loading') { run++; } timer = window.setTimeout(() => { run++; unlive(); drop(); if (state !== 'still') state = 'off'; }, KEEP); },
    layout() { if (h3d && slot && !slot.hidden) { place(); h3d.layout(); } },
  };
}
