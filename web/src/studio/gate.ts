// Pintu Ritual Studio (D-105), satu-satunya bagian Studio di JS awal: URL /studio, riwayat, dan pemuatan malas.
// Alamat adalah sumber kebenaran: tombol, Esc, Back, dan Forward semuanya mengubah alamat, lalu sync() membuka atau menutup.
// Dibuka dari halaman = satu entri riwayat yang selalu dilepas lagi dengan history.back(), jadi buka-tutup berulang tidak menumpuk.
import type { Studio } from './studio';
import { quiet } from '../quiet';

type Human = { still: boolean; full: number; posOf?: (t: number) => number; outro?: { progress(): number } };
const TITLE = 'Ritual Studio · Luma Beauté';
const here = () => /^\/studio\/?$/.test(location.pathname);
const frame = () => new Promise(r => requestAnimationFrame(r));

export function initStudio() {
  const html = document.documentElement, $ = (q: string) => document.querySelector<HTMLElement>(q);
  const home = html.dataset.title ?? document.title;
  let mod: Promise<Studio> | null = null, from: HTMLElement | null = null, then: (() => void) | null = null, leaving = false;
  let fresh = here();                 // dibuka langsung: halaman utama belum pernah terlihat
  let human: Human | null = null, reveal: (() => void) | null = null, pageReady!: () => void;
  let want!: () => void; const wanted = new Promise<void>(r => { want = r; });
  const page = new Promise<void>(r => { pageReady = r; });

  // D-120: dipanaskan bertahap selagi scroll diam: modul dan CSS-nya, lalu isinya; diklik lebih dulu = tanpa menunggu
  let asked = here();
  const load = () => mod ??= import('./studio').then(async m => { if (!asked) await Promise.race([quiet(), wanted]); return m; }).then(m => ((window as unknown as { __studio: Studio }).__studio = m.createStudio({ close: leave, portrait }))).catch((e) => { mod = null; console.warn('Ritual Studio', e); throw e; });

  /** potret Human moment bila sedang menutup layar penuh dan belum tertutup Collection */
  function portrait() {
    const p = $('.hm-portrait'), c = $('#collection');
    if (!p || !c || getComputedStyle(p).clipPath !== 'none' || p.style.visibility === 'hidden') return null;
    const r = p.getBoundingClientRect(), H = innerHeight;
    return r.top > -1 && r.top < 1 && r.bottom >= H - 1 && c.getBoundingClientRect().top >= H * 1.55 ? p : null;
  }
  /** halaman dibawa ke potret selayar penuh, di tengah masa ajakannya terbaca (D-104) */
  function toPortrait() {
    if (human?.posOf) scrollTo({ top: human.posOf(human.full + .3), behavior: 'instant' });
    else $('.hm-portrait')?.scrollIntoView({ behavior: 'instant' });
  }
  /** potret siap disalin tirai: gambar dimuat dan teks ajakannya sudah utuh */
  const settled = (img: HTMLImageElement) => img.complete && !!img.naturalWidth && (human?.still || !!portrait() && human?.outro?.progress() === 1);

  function leave() {
    if (leaving || !here()) return;
    if (history.state?.studio === 'pushed') { leaving = true; history.back(); }
    else { history.replaceState(null, '', '/'); sync(); }
  }

  async function sync() {
    const on = here(); if (on) { asked = true; want(); }
    document.title = on ? TITLE : home;
    if (on) {
      history.scrollRestoration = 'manual';
      const s = await load().catch(() => null);
      if (!here()) return;
      if (!s) { if (fresh) { history.replaceState(null, '', '/'); document.title = home; fresh = false; html.classList.remove('studio-direct'); } return; }
      // potret siap dulu; dari navbar Studio bisa dibuka sebelum sempat dipanaskan (D-107)
      await Promise.race([s.ready, new Promise(r => setTimeout(r, fresh ? 1500 : 800))]);
      if (!here()) return;
      const done = s.open(fresh);
      html.classList.remove('studio-direct'); if (fresh) html.classList.add('studio-full');
      return done;
    }
    const s = mod && await mod.catch(() => null);
    if (!s || here()) return;
    if (fresh) {
      // halaman utama tampil pertama kali: di potret Human moment, sesudah gambar dan timeline-nya siap
      await page; toPortrait();
      const img = $('.hm-portrait img') as HTMLImageElement;
      const t0 = performance.now(); do await frame(); while (performance.now() - t0 < 2500 && !settled(img));
      if (here()) return;
      fresh = false; reveal?.(); reveal = null;
    }
    if (!await s.close()) return;
    history.scrollRestoration = 'manual'; // D-110 L-27: muat ulang tetap ke Hero
    const go = then; then = null;
    if (go) go(); else (from?.isConnected ? from : $('.hm-portrait a') ?? $('#main'))?.focus({ preventScroll: true });
  }
  /** dari panel menu (D-107): panel menutup dulu (nav.ts), baru Studio terbuka */
  async function menuShut(menu: HTMLElement) { const t0 = performance.now(); while (!menu.hidden && performance.now() - t0 < 900) await frame(); }
  addEventListener('popstate', () => { leaving = false; void sync(); });
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a[href="/studio"]') as HTMLElement | null;
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); if (here()) return;
    const menu = a.closest<HTMLElement>('#menu');
    from = menu ? $('.menu-btn') : a;
    // entri ini dan entri Studio tidak dipulihkan browser: Studio tidak pernah menggeser halaman, dan bila layar diputar selagi
    // terbuka letak lama (piksel) bukan lagi titik cerita yang sama. Kembali 'auto' saat Studio ditutup.
    history.scrollRestoration = 'manual';
    history.pushState({ studio: 'pushed' }, '', '/studio');
    if (menu) { warm(); void menuShut(menu).then(() => { if (here()) void sync(); }); } else void sync();
  });
  // tautan yang didekati atau difokus: Studio mulai dimuat sebelum diklik
  const warm = () => void load().catch(() => { /* dicoba lagi saat diklik */ });
  const hint = (e: Event) => { if (!mod && (e.target as Element).closest?.('a[href="/studio"]')) warm(); };
  document.addEventListener('pointerover', hint, { passive: true }); document.addEventListener('focusin', hint);

  // dipanaskan saat potret mendekat: Collection (section sesudah potret) tinggal ± 2,5 layar
  if (!fresh) {
    const near = new IntersectionObserver((es) => { if (es.some(e => e.isIntersecting)) { near.disconnect(); void quiet().then(warm); } }, { rootMargin: '0px 0px 250% 0px' });
    near.observe($('#collection')!);
  }
  const first = fresh ? sync() : null;
  return {
    /** selesai begitu Studio terlihat (atau gagal dimuat); null bila bukan /studio */
    direct: first && Promise.race([first, new Promise(r => setTimeout(r, 4000))]),
    /** halaman utama siap; show dipanggil saat halaman itu pertama kali terlihat */
    page(h: unknown, show: () => void) {
      human = h as Human;
      if (fresh) { reveal = show; toPortrait(); } else show();
      pageReady();
    },
  };
}
