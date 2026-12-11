// Dua kanvas bertumpuk: produk baru dilukis di kanvas belakang (di worker), lalu dilebur silang.
import { PRODUCTS, type ProductId } from './products';
import { BASE_DARK, BASE_LIGHT, type GlowJob } from './glow-paint';

export const DESKTOP_MQ = '(min-aspect-ratio: 6/5) and (min-width: 1000px)';
const MAX_PX = 1_300_000; // batas piksel perangkat per kanvas; medan sangat halus, jadi DPR penuh tidak menambah mutu

export function createGlow(hero: HTMLElement) {
  const [a, b] = [...hero.querySelectorAll<HTMLCanvasElement>('canvas.glow')];
  const probe = hero.querySelector<HTMLElement>('.u-probe')!;
  const worker = new Worker(new URL('./glow.worker.ts', import.meta.url), { type: 'module' });
  let front = a, back = b, seq = 0, current: ProductId | null = null;
  type Res = { w: number; h: number; px?: Uint8ClampedArray; bmp?: ImageBitmap };
  const waiting = new Map<number, (v: Res) => void>();
  worker.onmessage = (e) => { const r = waiting.get(e.data.id); waiting.delete(e.data.id); r?.(e.data); };

  function job(p: ProductId): GlowJob {
    const W = hero.clientWidth, H = hero.clientHeight, desk = matchMedia(DESKTOP_MQ).matches;
    const scale = Math.max(1, Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MAX_PX / (W * H))));
    const pr = PRODUCTS[p], dark = document.documentElement.dataset.theme === 'dark', c = dark ? pr.glowDark : pr.glow;
    // Medan cahaya desktop berskala 1440×900 (terlepas dari --u tata letak). D-067: HP gelap memakai potongan kiri medan
    // desktop (cahaya pojok kiri bawah), seperti di Figma.
    const crop = !desk && dark, wide = desk || crop;
    return { base: dark ? BASE_DARK : BASE_LIGHT, corner: dark ? pr.glowDark.corner : undefined, id: ++seq, w: Math.round(W * scale), h: Math.round(H * scale), scale,
      u: crop ? H / 900 : desk ? Math.min(W / 1440, H / 900) : probe.offsetWidth / 1000 || 1, left: crop,
      format: wide ? 'desk' : 'mob', cx: wide ? 720 : 195, deep: c.deep, hot: c.hot };
  }

  async function draw(canvas: HTMLCanvasElement, p: ProductId) {
    const j = job(p);
    const res = await new Promise<Res>(r => { waiting.set(j.id, r); worker.postMessage(j); });
    if (j.id !== seq) { res.bmp?.close(); return false; } // sudah ada permintaan yang lebih baru
    canvas.width = res.w; canvas.height = res.h;
    const bmp = res.bmp ?? await createImageBitmap(new ImageData(new Uint8ClampedArray(res.px!.buffer as ArrayBuffer), res.w, res.h));
    const ctx = canvas.getContext('bitmaprenderer');
    if (ctx) ctx.transferFromImageBitmap(bmp); else canvas.getContext('2d')!.drawImage(bmp, 0, 0);
    return true;
  }

  /** Lukis produk p di kanvas belakang lalu tukar. Selesai saat kanvas baru mulai tampil. */
  async function show(p: ProductId) {
    current = p;
    if (!(await draw(back, p))) return;
    // kanvas baru di atas, melebur masuk; yang lama baru disembunyikan setelah tertutup penuh
    back.style.zIndex = '1'; front.style.zIndex = '0';
    back.classList.add('on');
    const old = front; [front, back] = [back, front];
    window.setTimeout(() => { if (old !== front) old.classList.remove('on'); }, 900);
  }

  let t = 0, lastW = window.innerWidth, lastH = window.innerHeight;
  window.addEventListener('resize', () => {
    // abaikan perubahan tinggi kecil karena bilah alamat HP
    if (window.innerWidth === lastW && Math.abs(window.innerHeight - lastH) < 120) return;
    lastW = window.innerWidth; lastH = window.innerHeight;
    clearTimeout(t); t = window.setTimeout(() => current && show(current), 200);
  });

  /** tema berganti (D-058): lukis ulang produk yang sama dan lebur silang */
  const retheme = () => current ? show(current) : Promise.resolve();
  return { show, retheme };
}
