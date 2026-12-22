// Modul produk 3D (public/hero3d/) dan gerbang perangkatnya, dipakai Hero (stage3d.ts) dan modal formula (story/turntable.ts):
// tipe API, siapa yang tetap memakai gambar diam, dan tingkat kualitas awal.
import { type ProductId } from './products';
import { DESKTOP_MQ } from './glow';
import { HERO_3D_PHONE } from '../flags';

export type Quality = { pixelRatio: number; transmission: number; shadows: boolean; antialias: boolean };
export type State = 'ready' | 'enter' | 'exit' | 'idle' | 'still' | 'lost';
export interface Hero3D {
  ready: Promise<Hero3D>;
  show(id: ProductId): Promise<void>;
  /** D-099: ganti produk tanpa gerak, langsung diam di depan; false = sudah diminta produk lain */
  put(id: ProductId): Promise<boolean>;
  enter(): void;
  appear(): void;
  layout(): void;
  preload(ids?: ProductId[]): Promise<unknown>;
  bench(n?: number): { ms: number };
  setQuality(q: Partial<Quality>): void;
  /** D-116: true = jam digerakkan tangan: layout() menggambar langsung (tanpa frame kosong); false = kembali ke jam biasa */
  manual(on?: boolean): void;
  /** melepas konteks grafis; elemen kanvasnya tidak bisa dipakai lagi */
  dispose(): unknown;
  readonly product: ProductId | undefined;
  readonly mode: string;
  readonly quality: Quality;
  readonly frameTimes: number[];
  /** tidak ada yang bergerak atau digambar */
  readonly still: boolean;
}
export interface Hero3DModule {
  QUALITY: Record<'full' | 'desktop' | 'phone' | 'low', Quality>;
  createHero3D(o: {
    canvas: HTMLCanvasElement; assets: string; light: string; product: ProductId; quality: Quality; start: 'hidden' | 'rest';
    /** D-099: 'front' = kamera lurus dari depan untuk modal; home false = berhenti di tempat dilepas. Bawaan: Hero. */
    view?: 'hero' | 'front'; home?: boolean;
    frameOf?: (id: ProductId) => { left: number; top: number; width: number; height: number };
    onState: (state: State, id: ProductId) => void;
  }): Hero3D;
}
export const BASE = '/hero3d/';
/** ms per frame: lebih lambat dari ini (36 per detik) tidak ditampilkan (angka prototipe, page.js) */
export const SLOW = 28;
/** hasil uji kecepatan pertama berlaku untuk seluruh halaman: yang terlalu lambat di Hero tidak dicoba lagi di modal */
export const verdict = { slow: false };

export const phone = () => !matchMedia(DESKTOP_MQ).matches;
export const loadModule = () => import(/* @vite-ignore */ `${BASE}hero3d.js`) as Promise<Hero3DModule>;
export const qualityFor = (mod: Hero3DModule) => innerWidth <= 720 || matchMedia('(pointer: coarse)').matches ? mod.QUALITY.phone : mod.QUALITY.desktop;

/** Perangkat yang tetap memakai gambar diam dan tidak mengunduh 3D sama sekali. */
export function gate(): string[] {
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
let gl2: boolean | null = null; // D-120: konteks uji sekali per halaman (di HP lambat ± 40–100 ms, dan jatuh di tengah scroll)
const webgl2 = () => gl2 ??= probeGl();
function probeGl() {
  if (!('WebGL2RenderingContext' in window)) return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch { return false; }
}
