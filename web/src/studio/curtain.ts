// Tirai Ritual Studio (D-105): salinan potret Human moment yang sedang tampil dipotong dua, atas naik dan bawah turun, dan Studio
// sudah ada di belakangnya. Salinan diukur dari potret aslinya (getBoundingClientRect), jadi tepat menimpa tanpa lompatan.
// Satu timeline: maju = buka, dibalik = tutup; menutup di tengah membuka hanya membalik arah. Tanpa potret atau reduced motion: fade.
import { gsap } from 'gsap';

const OPEN = 1.15, CLOSE_RATE = 1.15;

export function createCurtain(root: HTMLElement, portrait: () => HTMLElement | null) {
  const stage = root.querySelector('.st-stage')!, disc = root.querySelector('.st-disc')!;
  const parts = [...root.querySelectorAll('.st-intro, .st-time, .st-skin, .st-steps, .st-sum, .st-tip, .st-count, .st-play, .st-add, .st-note')];
  const close = root.querySelector('.st-close')!;
  let tl: gsap.core.Timeline | null = null, box: HTMLElement | null = null, end: (v: boolean) => void = () => {};
  const clean = () => { tl?.kill(); tl = null; box?.remove(); box = null; gsap.set([root, stage, disc, close, ...parts], { clearProps: 'opacity,transform,visibility' }); };

  function halves(p: HTMLElement) {
    const r = p.getBoundingClientRect(), H = root.clientHeight, mid = Math.round(H / 2);
    box = document.createElement('div'); box.className = 'curtain'; box.setAttribute('aria-hidden', 'true');
    const make = (cls: string, top: number, h: number) => {
      const half = document.createElement('div'), c = p.cloneNode(true) as HTMLElement;
      half.className = `half ${cls}`; half.style.cssText = `top:${top}px;height:${h}px`;
      c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
      c.querySelectorAll('img').forEach(i => { i.decoding = 'sync'; i.alt = ''; });
      Object.assign(c.style, { position: 'absolute', inset: 'auto', left: `${r.left}px`, top: `${r.top - top}px`, width: `${r.width}px`, height: `${r.height}px`, visibility: 'visible' });
      half.append(c); box!.append(half); return half;
    };
    const a = make('up', 0, mid), b = make('down', mid, H - mid), seam = document.createElement('i');
    seam.style.top = `${mid}px`; box.append(seam); root.append(box);
    return { a, b, seam, images: [...box.querySelectorAll('img')] };
  }

  async function build(reduce: boolean, direct: boolean) {
    clean();
    const p = direct || reduce ? null : portrait();
    const t = gsap.timeline({ paused: true });
    if (!p) {
      // dibuka lewat alamat: Studio langsung terlihat, hanya isinya yang masuk
      if (direct && !reduce) t.fromTo(parts, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .7, stagger: .03, ease: 'power3.out' }, 0);
      else t.fromTo(root, { opacity: 0 }, { opacity: 1, duration: reduce ? .2 : .4, ease: 'power1.inOut' }, 0);
    } else {
      const { a, b, seam, images } = halves(p);
      await Promise.race([Promise.all(images.map(i => i.decode().catch(() => { /* tetap tampil */ }))), new Promise(r => setTimeout(r, 400))]);
      const v = { duration: OPEN * .86, ease: 'power3.inOut' };
      t.fromTo(seam, { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: .22, ease: 'power2.out' }, 0)
        .to(seam, { opacity: 0, duration: .3 }, .24)
        .fromTo(a, { yPercent: 0 }, { yPercent: -101, ...v }, OPEN * .14)
        .fromTo(b, { yPercent: 0 }, { yPercent: 101, ...v }, OPEN * .14)
        .fromTo(stage, { scale: .94 }, { scale: 1, duration: OPEN * .86, ease: 'power2.out' }, OPEN * .14)
        .fromTo(parts, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .5, stagger: .012, ease: 'power3.out' }, OPEN * .5)
        .fromTo(close, { opacity: 0 }, { opacity: 1, duration: .3 }, OPEN * .6);
    }
    return { t }; // dibungkus: timeline GSAP punya .then, jadi async akan menunggunya selesai
  }

  let job = 0;
  return {
    get busy() { return !!tl?.isActive(); },
    /** shown: dipanggil begitu Studio terlihat (elemen tersembunyi tidak bisa difokus) */
    async open(direct: boolean, reduce: boolean, shown: () => void) {
      const my = ++job; end(false);
      if (tl) tl.timeScale(1).play(); // sedang menutup: berbalik dari posisi saat ini
      else { const { t } = await build(reduce, direct); if (my !== job) return; tl = t; root.classList.add('show'); tl.play(0); }
      shown();
      await new Promise<void>(r => { const f = () => { if (my === job) clean(); r(); }; tl!.eventCallback('onComplete', f); if (tl!.progress() === 1) f(); });
    },
    async close(reduce: boolean) {
      const my = ++job;
      if (!root.classList.contains('show')) { clean(); return true; } // ditutup sebelum tirai sempat bergerak
      if (!tl) {
        const { t } = await build(reduce, false); if (my !== job) return false;
        tl = t; tl.progress(1);
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); // tirai dilukis di luar layar sebelum bergerak
        if (my !== job) return false;
      }
      return new Promise<boolean>(r => {
        end = r; tl!.timeScale(CLOSE_RATE).reverse();
        const f = () => { if (my !== job) return r(false); root.classList.remove('show'); clean(); r(true); };
        tl!.eventCallback('onReverseComplete', f); if (tl!.progress() === 0) f();
      });
    },
  };
}
