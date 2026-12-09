// Intro (D-035, D-041, D-044, D-045). Urutan still (± 1,85 dtk bila aset sudah siap):
//   0,05–0,75  sapuan cahaya Champagne membuka logomark kaca di atas Espresso (Bright Biotech: logo terungkap lewat cahaya)
//   sepanjang  garis tipis + angka mengikuti pemuatan aset Hero yang sebenarnya (True Kind: garis tipis; Duyu: progres jujur)
//   ≥ 0,95     bila aset siap: Warm Ivory mekar dari sorot logo, kaca berganti ke render di atas Ivory
//   +0,2       logo mengecil ke logomark navbar, overlay memudar, Hero masuk, wordmark muncul
// Tombol "Skip intro" dan Esc melewati kapan saja. prefers-reduced-motion dan kunjungan ulang tidak pernah melihat Intro (index.html).
import { gsap } from 'gsap';
import type { Hero } from '../hero/hero';
import { TIMING, VIDEO, type IntroVideoSet } from './media';


export function runIntro(hero: Hero) {
  const root = document.documentElement;
  const intro = document.getElementById('intro');
  const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 1200));
  const done = () => idle(hero.preloadOthers);
  if (!intro || !root.classList.contains('intro-on')) { intro?.remove(); done(); return; }

  const app = document.getElementById('app')!;
  const logo = intro.querySelector<HTMLElement>('.intro-logo')!;
  const media = intro.querySelector<HTMLElement>('.intro-media')!;
  const gEsp = intro.querySelector<HTMLElement>('.g-espresso')!;
  const gIvo = intro.querySelector<HTMLElement>('.g-ivory')!;
  const glint = intro.querySelector<HTMLElement>('.glint')!;
  const bg = intro.querySelector<HTMLElement>('.intro-bg')!;
  const bloom = intro.querySelector<HTMLElement>('.intro-bloom')!;
  const load = intro.querySelector<HTMLElement>('.intro-load')!;
  const bar = load.querySelector<HTMLElement>('.bar i')!;
  const num = load.querySelector<HTMLElement>('.num')!;
  const skipBtn = intro.querySelector<HTMLButtonElement>('.intro-skip')!;
  const navMark = document.querySelector<SVGElement>('.nav .logo-mark')!;
  const navWord = document.querySelector<SVGElement>('.nav .logo-word')!;
  const heroImg = document.querySelector<HTMLImageElement>('.hero .prod img')!;

  // ---- progres muat yang jujur: bobot ≈ ukuran berkas (KB) ----
  const decodeImg = (img: HTMLImageElement) => (img.complete && img.naturalWidth ? Promise.resolve() : img.decode()).catch(() => {});
  const introImgs = [...intro.querySelectorAll<HTMLImageElement>('img')];
  const tasks: [number, Promise<unknown>][] = [
    [14, document.fonts ? document.fonts.load('400 1em Marcellus') : Promise.resolve()],
    [24, document.fonts ? document.fonts.load('400 1em Inter') : Promise.resolve()],
    [40, decodeImg(heroImg)],
    [12, hero.glowReady],
    [10, VIDEO ? Promise.resolve() : Promise.all(introImgs.map(decodeImg))],
  ];
  const total = tasks.reduce((s, [w]) => s + w, 0);
  let loaded = 0;
  const shown = { v: 0 };
  let lastNum = '';
  const render = () => {
    bar.style.transform = `scaleX(${shown.v})`;
    const t = String(Math.round(shown.v * 100)).padStart(3, '0');
    if (t !== lastNum) { num.textContent = t; lastNum = t; } // ubah teks hanya bila angkanya berubah (hindari layout per frame)
  };
  let ready = false, onReady: () => void = () => {};
  const readyP = new Promise<void>(r => { onReady = r; });
  const markReady = () => { if (!ready) { ready = true; onReady(); } };
  tasks.forEach(([w, p]) => Promise.resolve(p).catch(() => {}).then(() => {
    loaded += w;
    gsap.to(shown, { v: loaded / total, duration: .3, ease: 'power1.out', onUpdate: render, overwrite: true });
    if (loaded >= total) markReady();
  }));
  const maxT = window.setTimeout(markReady, TIMING.maxWait * 1000); // jangan pernah menahan halaman lebih dari ini

  // ---- selesai / lewati ----
  let finished = false;
  function finish() {
    if (finished) return; finished = true;
    clearTimeout(maxT);
    const hadFocus = intro!.contains(document.activeElement);
    root.classList.remove('intro-on');
    app.inert = false;
    document.cookie = 'luma_intro=1; max-age=31536000; path=/; SameSite=Lax';
    gsap.set([navMark, navWord], { clearProps: 'opacity' });
    intro!.style.display = 'none';
    setTimeout(() => intro!.remove(), 0);
    document.removeEventListener('keydown', onKey);
    if (hadFocus) document.getElementById('main')!.focus({ preventScroll: true });
    done();
  }
  function skip() {
    if (finished) return;
    tl.kill();
    hero.enterSkip();
    gsap.to(intro, { autoAlpha: 0, duration: .25, ease: 'power1.out', onComplete: finish });
  }
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') skip(); };
  document.addEventListener('keydown', onKey);
  skipBtn.addEventListener('click', skip);

  // ---- penerbangan logo ke logomark navbar ----
  // mark = posisi logomark di dalam elemen media, pecahan [x0,y0,x1,y1]
  const flyTo = (el: HTMLElement, mark: number[]) => {
    const r = el.getBoundingClientRect(), t = navMark.getBoundingClientRect();
    const o = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    const m = { x: r.left + (mark[0] + mark[2]) / 2 * r.width, y: r.top + (mark[1] + mark[3]) / 2 * r.height };
    const s = ((t.width / ((mark[2] - mark[0]) * r.width)) + (t.height / ((mark[3] - mark[1]) * r.height))) / 2;
    return { s, x: t.left + t.width / 2 - o.x - s * (m.x - o.x), y: t.top + t.height / 2 - o.y - s * (m.y - o.y) };
  };

  hero.enterFrom();
  const tl = gsap.timeline();
  gsap.set(logo, { xPercent: -50, yPercent: -50, x: 0, y: 0 });

  if (VIDEO) {
    videoSequence(VIDEO);
  } else {
    const css = getComputedStyle(logo);
    const mark = ['--mx0', '--my0', '--mx1', '--my1'].map(k => parseFloat(css.getPropertyValue(k)));
    const tb = TIMING.reveal + .05 + TIMING.holdMin; // mulai mekar (bila aset siap)
    tl.fromTo(gEsp, { '--m': 100 }, { '--m': 0, duration: TIMING.reveal, ease: 'power2.inOut' }, .05)
      .fromTo(glint, { xPercent: -40, opacity: 0 }, { xPercent: 230, duration: TIMING.reveal + .35, ease: 'power1.inOut' }, .05)
      .to(glint, { opacity: 1, duration: .3, yoyo: true, repeat: 1, ease: 'sine.inOut' }, .2)
      .fromTo(load, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4 }, .15)
      .add(() => { if (!ready) { tl.pause(); readyP.then(() => tl.resume()); } }, tb)
      .to(load, { autoAlpha: 0, duration: .25 }, tb)
      .to(bloom, { scale: 1, duration: TIMING.bloom, ease: 'power1.in' }, tb)
      // kaca berganti ke render di atas Ivory setelah lingkaran Ivory menutupi logo (skala ± 0,2)
      .to(gIvo, { opacity: 1, duration: .22, ease: 'none' }, tb + .1)
      .to(gEsp, { opacity: 0, duration: .22, ease: 'none' }, tb + .16)
      .add(() => intro!.classList.add('lit'), tb + .2);
    flySequence(tb + .4, () => flyTo(media, mark), tb + TIMING.bloom);
  }

  /** tf: mulai terbang; tbg: mulai overlay memudar (setelah Ivory menutup layar) */
  function flySequence(tf: number, target: () => { s: number; x: number; y: number }, tbg = tf + .15) {
    let t: { s: number; x: number; y: number } | null = null;
    const get = () => (t ??= target());
    tl.to(logo, { x: () => get().x, y: () => get().y, scale: () => get().s, duration: TIMING.fly, ease: 'power3.inOut' }, tf)
      .to(bg, { autoAlpha: 0, duration: .45, ease: 'power1.inOut' }, tbg)
      .to(skipBtn, { autoAlpha: 0, duration: .25 }, tf)
      .to(media, { autoAlpha: 0, duration: .22, ease: 'power1.in' }, tf + TIMING.fly - .22)
      .to(navMark, { opacity: 1, duration: .28 }, tf + TIMING.fly - .28)
      .to(navWord, { opacity: 1, duration: .5, ease: 'power1.out' }, tf + TIMING.fly - .05);
    hero.enter(tl, tbg - .1);
    tl.add(finish);
  }

  // Video dari 3D Designer: diputar penuh layar (object-fit: cover); setelah selesai dan aset siap, tepi Ivory
  // di-mask ke sekitar logo lalu seluruh lapisan diterbangkan ke navbar.
  function videoSequence(v: NonNullable<typeof VIDEO>) {
    const set: IntroVideoSet = (innerWidth < innerHeight && v.portrait) ? v.portrait : v.landscape;
    bg.style.background = v.startBg;
    bloom.remove(); load.style.color = 'currentColor';
    const vid = document.createElement('video');
    vid.muted = true; vid.playsInline = true; vid.preload = 'auto'; vid.poster = set.poster;
    vid.setAttribute('aria-hidden', 'true');
    set.sources.forEach(s => { const e = document.createElement('source'); e.src = s.src; e.type = s.type; vid.append(e); });
    media.replaceChildren(vid);
    Object.assign(logo.style, { left: '0', top: '0', width: '100%', height: '100%' });
    gsap.set(logo, { xPercent: 0, yPercent: 0 });
    media.style.cssText = 'position:absolute;inset:0;aspect-ratio:auto';
    vid.style.cssText = 'width:100%;height:100%;object-fit:cover;-webkit-mask-image:none;mask-image:none';
    tl.pause();
    const ended = new Promise<void>(r => { vid.addEventListener('ended', () => r(), { once: true }); vid.addEventListener('error', () => r(), { once: true }); });
    vid.play().catch(() => skip());
    gsap.fromTo(load, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4 });
    readyP.then(() => gsap.to(load, { autoAlpha: 0, duration: .25 }));
    // posisi logomark di layar dengan object-fit: cover
    const markInLayer = () => {
      const W = innerWidth, H = innerHeight, k = Math.max(W / set.width, H / set.height);
      const ox = (W - set.width * k) / 2, oy = (H - set.height * k) / 2, mk = set.mark;
      return [(ox + mk[0] * set.width * k) / W, (oy + mk[1] * set.height * k) / H, (ox + mk[2] * set.width * k) / W, (oy + mk[3] * set.height * k) / H];
    };
    Promise.all([ended, readyP]).then(() => {
      const mk = markInLayer(), cx = (mk[0] + mk[2]) / 2 * 100, cy = (mk[1] + mk[3]) / 2 * 100;
      const rw = (mk[2] - mk[0]) * 100 * 1.25, rh = (mk[3] - mk[1]) * 100 * 1.25;
      bg.style.background = 'var(--ivory)'; intro!.classList.add('lit');
      const m = `radial-gradient(${rw}% ${rh}% at ${cx}% ${cy}%, #000 55%, transparent 100%)`;
      vid.style.setProperty('-webkit-mask-image', m); vid.style.setProperty('mask-image', m);
      flySequence(tl.duration(), () => flyTo(media, mk));
      tl.resume();
    });
  }
}
