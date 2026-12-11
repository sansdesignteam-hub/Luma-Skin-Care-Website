// Produk Hero 3D real-time (D-068, D-069, D-070). Modulnya prototipe 3D Designer (branch 3d, commit 21708cd,
// design/3d/hero-3d/build/hero3d.js) disalin apa adanya ke public/hero3d/ dengan set tekstur WebP. Berkas ini hanya
// keputusan situs di sekitarnya, mengikuti "Rekomendasi integrasi" di reports/d068-3d/README.md (branch 3d):
//   - Gambar diam tetap elemen LCP dan cadangan. Kanvas menggantikannya di frame yang sama saat 3D siap.
//   - Gerbang dulu (perangkat lemah, Save-Data, tanpa WebGL 2, flag HP), lalu import() dinamis setelah gambar diam
//     selesai dimuat, selama Intro berjalan. Dibuat dengan start 'hidden'.
//   - Intro masih jalan saat siap: produk masuk (enter) saat Hero masuk. Gambar diam sudah melakukan gerak masuk:
//     tunggu geraknya selesai, lalu appear() di tempat yang sama.
//   - Ganti produk: show(id), dan gambar diam di bawahnya ikut berganti (hero.ts), jadi cadangan selalu produk yang benar.
//     Tiga produk lain dimuat dengan preload() saat senggang.
//   - Semua jalur gagal (uji FPS, galat muat, konteks grafis hilang) kembali ke gambar diam.
// Parameter uji: ?3d=0 mematikan 3D.
import { ORDER, PRODUCTS, type ProductId } from './products';
import { mobVars, placement } from '../markup/hero';
import { DESKTOP_MQ } from './glow';
import { HERO_3D_PHONE } from '../flags';

type Quality = { pixelRatio: number; transmission: number; shadows: boolean; antialias: boolean };
type State = 'ready' | 'enter' | 'exit' | 'idle' | 'still' | 'lost';
interface Hero3D {
  ready: Promise<Hero3D>;
  show(id: ProductId): Promise<void>;
  enter(): void;
  appear(): void;
  layout(): void;
  preload(ids?: ProductId[]): Promise<unknown>;
  bench(n?: number): { ms: number };
  setQuality(q: Partial<Quality>): void;
  dispose(): void;
  readonly product: ProductId | undefined;
  readonly mode: string;
  readonly quality: Quality;
  readonly frameTimes: number[];
}
interface Hero3DModule {
  QUALITY: Record<'full' | 'desktop' | 'phone' | 'low', Quality>;
  createHero3D(o: {
    canvas: HTMLCanvasElement; assets: string; light: string; product: ProductId; quality: Quality; start: 'hidden' | 'rest';
    frameOf: (id: ProductId) => { left: number; top: number; width: number; height: number };
    onState: (state: State, id: ProductId) => void;
  }): Hero3D;
}
declare global { interface Window { __h3d?: { state: string; why?: string; marks: Record<string, number>; api?: Hero3D | null } } }

const BASE = '/hero3d/';
/** ms per frame: lebih lambat dari ini (36 per detik) tidak ditampilkan (angka prototipe, page.js) */
const SLOW = 28;
const LABEL = (id: ProductId) => `${PRODUCTS[id].name}, ${PRODUCTS[id].size}. Drag sideways or use the left and right arrow keys to turn it.`;

const phone = () => !matchMedia(DESKTOP_MQ).matches;
const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 3000 }) : setTimeout(f, 600));

/** Perangkat yang tetap memakai gambar diam dan tidak mengunduh 3D sama sekali. */
function gate(): string[] {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }, why: string[] = [];
  if (/[?&]3d=0/.test(location.search)) why.push('?3d=0');
  if (!HERO_3D_PHONE && phone()) why.push('3D off on phones (HERO_3D_PHONE)');
  if (n.deviceMemory && n.deviceMemory <= 2) why.push(`${n.deviceMemory} GB memory`);
  if (n.hardwareConcurrency && n.hardwareConcurrency <= 3) why.push(`${n.hardwareConcurrency} cores`);
  if (n.connection?.saveData) why.push('Save-Data');
  if (matchMedia('(prefers-reduced-data: reduce)').matches) why.push('prefers-reduced-data');
  if (!why.length && !webgl2()) why.push('no WebGL 2');
  return why;
}

/** WebGL 2 benar-benar bisa dibuat (bukan hanya ada di window): dimatikan lewat kebijakan atau flag browser, atau GPU
 *  diblokir. Konteks uji langsung dilepas. */
function webgl2() {
  if (!('WebGL2RenderingContext' in window)) return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch { return false; }
}

/** Kotak ukur per produk: geometri .prod yang sama dengan gambar diam (CSS hero.css), tanpa gambar dan tanpa transform GSAP. */
function probe(id: ProductId) {
  const p = PRODUCTS[id], q = placement(p);
  const el = document.createElement('div');
  el.className = 'prod probe'; el.dataset.probe = id; el.setAttribute('aria-hidden', 'true');
  el.setAttribute('style', `--dw:${q.dw};--dx:${q.dx};--dy:${q.dy};${mobVars(p)}`);
  el.innerHTML = `<i class="probe-img" style="aspect-ratio:${p.render.w}/${p.render.h}"></i>`;
  return el;
}

export interface StageHooks { current: () => ProductId; busy: () => boolean }

export function createStage(hero: HTMLElement, hooks: StageHooks) {
  const bottles = hero.querySelector<HTMLElement>('.bottles')!;
  const still = () => bottles.querySelector<HTMLImageElement>('.prod:not(.probe):not(.leaving) img');
  const marks: Record<string, number> = {};
  const info = (window.__h3d = { state: 'off', marks } as NonNullable<Window['__h3d']>);
  const mark = (k: string) => { marks[k] = Math.round(performance.now()); };

  let canvas: HTMLCanvasElement | null = null;
  let h3d: Hero3D | null = null;
  let live = false, ready = false, failed = false;
  // Keadaan gerak masuk Hero: 'intro' = Intro belum membuka Hero; 'entering' = gambar diam sedang naik; 'rest' = diam.
  let phase: 'intro' | 'entering' | 'rest' = document.documentElement.classList.contains('intro-on') ? 'intro' : 'rest';
  const waiters: { id: ProductId; state: State; done: () => void }[] = [];

  const probes = new Map<ProductId, HTMLElement>();
  function frameOf(id: ProductId) {
    let el = probes.get(id);
    if (!el) { el = probe(id); bottles.append(el); probes.set(id, el); }
    const r = el.firstElementChild!.getBoundingClientRect();
    // piksel CSS bulat di keempat sisi (hero.css membulatkan kotak gambar diam; lihat laporan 3D, "Temuan untuk Developer")
    return { left: Math.round(r.left + scrollX), top: Math.round(r.top + scrollY), width: Math.round(r.width), height: Math.round(r.height) };
  }
  /** Kanvas = kolom di sekitar produk (bukan seluruh Hero): selebar produk terlebar saat berputar dan miring, dari sedikit
   *  di atas produk tertinggi sampai tepi bawah Hero. Sama untuk keempat produk, jadi tidak diubah saat berganti. */
  function place() {
    if (!canvas) return;
    const r = bottles.getBoundingClientRect(), y0 = r.top + scrollY;
    let w = 0, top = Infinity;
    for (const id of ORDER) { const f = frameOf(id); w = Math.max(w, f.width * (id === 'moisturizer' ? 1.2 : 1.6)); top = Math.min(top, f.top - y0); }
    // kelipatan 4 px CSS: pada rasio piksel 1,25 atau 1,5 kanvas tetap berisi piksel perangkat bulat
    w = Math.min(Math.ceil(w / 4) * 4, Math.floor(r.width / 4) * 4);
    top = Math.max(0, Math.floor(top - 12));
    Object.assign(canvas.style, { left: `${Math.round((r.width - w) / 2)}px`, top: `${top}px`, width: `${w}px`, height: `${Math.ceil((r.height - top) / 4) * 4}px` });
  }

  function emit(state: State, id: ProductId) {
    for (let i = waiters.length - 1; i >= 0; i--) if (waiters[i].id === id && waiters[i].state === state) { waiters[i].done(); waiters.splice(i, 1); }
  }

  /** Kembali ke gambar diam untuk seterusnya. */
  function stay(why: string) {
    if (failed) return;
    failed = true; info.state = 'still'; info.why = why;
    h3d?.dispose(); h3d = null; info.api = null;
    live = false;
    canvas?.remove(); canvas = null;
    bottles.classList.remove('is-3d');
    waiters.splice(0).forEach(w => w.done());
    for (const el of probes.values()) el.remove();
    probes.clear();
  }

  function swap(how: 'enter' | 'appear') {
    if (!h3d || !canvas || live) return;
    live = true; info.state = 'live';
    // kanvas menunjukkan gambar yang sama dengan gambar diam: ditukar dalam satu frame
    requestAnimationFrame(() => {
      if (!h3d || !canvas) return;
      canvas.classList.add('is-live');
      bottles.classList.add('is-3d');
      mark('live');
      if (how === 'enter') h3d.enter(); else h3d.appear();
      // tiga produk lain dimuat setelah produk pertama tampil, supaya ganti produk tidak menunggu jaringan
      idle(() => h3d?.preload().then(() => mark('all')).catch(() => {}));
    });
  }
  /** 3D siap dan Hero diam: ambil alih di tempat. Produk yang dipilih selama 3D dimuat dipasang dulu, tanpa terlihat. */
  async function takeOverAtRest() {
    if (!h3d || live || failed || phase !== 'rest' || hooks.busy()) return;
    const cur = hooks.current();
    if (h3d.product !== cur) {
      await h3d.show(cur).catch(() => stay('load failed'));
      if (!h3d || live || hooks.current() !== cur) return void (h3d && !live && takeOverAtRest());
    }
    swap('appear');
  }

  async function start() {
    const why = gate();
    if (why.length) { info.state = 'still'; info.why = why.join(', '); return; }
    // gambar diam (LCP) dulu; 3D tidak berebut jaringan dengannya
    const img = still();
    if (img && !img.complete) await new Promise(r => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); });
    if (failed) return;
    info.state = 'loading'; mark('fetch');
    let mod: Hero3DModule;
    try { mod = await import(/* @vite-ignore */ `${BASE}hero3d.js`) as Hero3DModule; } catch (e) { stay(`module: ${(e as Error).message}`); return; }
    mark('module');
    if (failed) return;
    canvas = document.createElement('canvas');
    canvas.className = 'stage3d';
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', LABEL(hooks.current()));
    bottles.append(canvas);
    place();
    const quality = innerWidth <= 720 || matchMedia('(pointer: coarse)').matches ? mod.QUALITY.phone : mod.QUALITY.desktop;
    let watched = false;
    try {
      h3d = mod.createHero3D({
        canvas, assets: `${BASE}webp/`, light: `${BASE}light/`, product: hooks.current(), quality, start: 'hidden', frameOf,
        onState(state, id) {
          if (state === 'lost') { stay('graphics context lost'); return; }
          if (state === 'enter' && canvas) canvas.setAttribute('aria-label', LABEL(id));
          // frame gerak masuk pertama juga diawasi: masuk yang lambat menurunkan kualitas satu tingkat
          if (state === 'idle' && !watched && h3d) {
            const ft = h3d.frameTimes.slice(-60);
            if (ft.length >= 30) {
              watched = true;
              const mid = ft.slice().sort((a, b) => a - b)[ft.length >> 1];
              marks.entranceMs = Math.round(mid * 10) / 10;
              if (mid > SLOW && h3d.quality.pixelRatio > mod.QUALITY.low.pixelRatio) h3d.setQuality(mod.QUALITY.low);
            }
          }
          emit(state, id);
        },
      });
    } catch (e) { stay(`WebGL: ${(e as Error).message}`); return; }
    info.api = h3d; // untuk scripts/hero3d-check.mjs
    try { await h3d.ready; } catch (e) { stay(`load: ${(e as Error).message}`); return; }
    if (!h3d || failed) return;
    mark('ready');
    // Apakah frame cukup cepat di sini? Delapan frame digambar tanpa terlihat dan diukur. Terlalu lambat: turun satu tingkat, lalu gambar diam.
    let b = h3d.bench(8);
    marks.probeMs = Math.round(b.ms * 10) / 10;
    if (b.ms > SLOW) { h3d.setQuality(mod.QUALITY.low); b = h3d.bench(8); marks.probeLowMs = Math.round(b.ms * 10) / 10; }
    if (b.ms > SLOW) { stay(`a frame takes ${b.ms.toFixed(0)} ms`); return; }
    ready = true; info.state = 'ready';
    takeOverAtRest();
  }

  addEventListener('resize', place);
  matchMedia(DESKTOP_MQ).addEventListener('change', () => { if (!HERO_3D_PHONE && phone()) stay('3D off on phones (HERO_3D_PHONE)'); else place(); });

  return {
    start,
    get live() { return live; },
    /** pointer atau fokus ada di kanvas 3D (drag memutar produk, bukan menggeser Hero) */
    owns: (el: EventTarget | null) => !!canvas && el === canvas,
    /** Hero mulai masuk di bawah Intro. true = produk 3D yang masuk (gambar diam disembunyikan di frame yang sama). */
    heroEnter(): boolean {
      if (ready && h3d && !live && !failed && h3d.product === hooks.current()) { phase = 'rest'; swap('enter'); return true; }
      phase = 'entering';
      return false;
    },
    /** gerak masuk gambar diam selesai, Intro dilewati, atau pergantian produk selesai: 3D boleh mengambil alih di tempat */
    heroRest() { phase = 'rest'; if (ready) takeOverAtRest(); },
    /** ganti produk (hero.ts). Gambar diam di bawahnya diganti hero.ts. */
    show(id: ProductId) { h3d?.show(id).catch(() => stay('load failed')); },
    /** selesai saat produk id mulai masuk (atau segera bila 3D tidak tampil) */
    when(state: State, id: ProductId, timeout = 3000) {
      if (!live) return Promise.resolve();
      return new Promise<void>(done => { waiters.push({ id, state, done }); setTimeout(done, timeout); });
    },
  };
}
export type Stage = ReturnType<typeof createStage>;
