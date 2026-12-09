// Intro (D-035, D-041, D-044, D-045).
// Video (VIDEO di media.ts, dipakai sekarang): video logo kaca 2,8 dtk diputar penuh layar sejak HTML diurai (skrip sebaris di page.ts).
//   1,3 dtk tepi frame sudah gading → tombol lewati dan progres berganti gelap. 2,1 dtk frame sudah diam → bila aset Hero siap,
//   tepi frame di-mask ke sekitar logo dan seluruh lapisan mengecil ke logomark navbar (0,7 dtk), Hero masuk. Total ± 2,8 dtk.
//   Video tidak mulai dalam 1,6 dtk atau macet 1,2 dtk → Intro dilewati (Hero tidak pernah menunggu video).
// Urutan still (cadangan bila VIDEO = null, ± 1,85 dtk bila aset sudah siap):
//   0,05–0,75  sapuan cahaya Champagne membuka logomark kaca di atas Espresso (Bright Biotech: logo terungkap lewat cahaya)
//   sepanjang  garis tipis + angka mengikuti pemuatan aset Hero yang sebenarnya (True Kind: garis tipis; Duyu: progres jujur)
//   ≥ 0,95     bila aset siap: Warm Ivory mekar dari sorot logo, kaca berganti ke render di atas Ivory
//   +0,2       logo mengecil ke logomark navbar, overlay memudar, Hero masuk, wordmark muncul
// Tombol "Skip intro" dan Esc melewati kapan saja. prefers-reduced-motion dan kunjungan ulang tidak pernah melihat Intro (index.html).
import { gsap } from 'gsap';
import type { Hero } from '../hero/hero';
import { TIMING, VIDEO, VIDEO_TIMING } from './media';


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
  const vid = intro.querySelector<HTMLVideoElement>('video');
  const vSet = VIDEO && (vid?.dataset.k === 'portrait' && VIDEO.portrait ? VIDEO.portrait : VIDEO.landscape);
  // video dianggap termuat saat browser bisa memutarnya sampai habis, atau saat sudah diputar sampai flyAt
  let videoLoaded = () => {};
  const videoP = new Promise<void>(r => { videoLoaded = r; });
  if (vid) { if (vid.readyState >= 4) videoLoaded(); else vid.addEventListener('canplaythrough', () => videoLoaded(), { once: true }); }
  const videoKb = vSet ? (vSet.sources.find(s => vid?.currentSrc.endsWith(s.src)) ?? vSet.sources[0]).kb : 0;
  const tasks: [number, Promise<unknown>][] = [
    [14, document.fonts ? document.fonts.load('400 1em Marcellus') : Promise.resolve()],
    [24, document.fonts ? document.fonts.load('400 1em Inter') : Promise.resolve()],
    [60, decodeImg(heroImg)],
    [12, hero.glowReady],
    VIDEO ? [videoKb, videoP] : [10, Promise.all(introImgs.map(decodeImg))],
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
    vid?.pause();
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

  if (VIDEO) {
    videoSequence();
  } else {
    gsap.set(logo, { xPercent: -50, yPercent: -50, x: 0, y: 0 });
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

  // Video dari 3D Designer: sudah berputar penuh layar (object-fit: cover). Pada flyAt (frame diam) dan bila aset siap,
  // tepi gading di-mask ke sekitar logo, latar Intro memudar, dan lapisan video diterbangkan ke logomark navbar.
  function videoSequence() {
    if (!vid || !vSet) { skip(); return; }
    const T = VIDEO_TIMING, t0 = performance.now();
    tl.pause();
    // progres tampil dari 0,15 dtk; setelah 100 % ditahan sebentar lalu memudar (tidak menimpa tween masuk yang masih berjalan)
    gsap.fromTo(load, { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, delay: .15 });
    readyP.then(() => gsap.to(load, { autoAlpha: 0, duration: .3, delay: Math.max(0, .55 - (performance.now() - t0) / 1000) + .3 }));
    // posisi logomark di layar dengan object-fit: cover, pecahan dari lapisan penuh layar
    const markInLayer = () => {
      const W = innerWidth, H = innerHeight, k = Math.max(W / vSet.width, H / vSet.height);
      const ox = (W - vSet.width * k) / 2, oy = (H - vSet.height * k) / 2, mk = vSet.mark;
      return [(ox + mk[0] * vSet.width * k) / W, (oy + mk[1] * vSet.height * k) / H, (ox + mk[2] * vSet.width * k) / W, (oy + mk[3] * vSet.height * k) / H];
    };
    let lit = false, flying = false, playStart = 0, lastT = -1, lastMove = t0;
    const stop = () => gsap.ticker.remove(tick);
    function tick() {
      if (finished) return stop();
      const now = performance.now(), ct = vid!.currentTime;
      if (vid!.dataset.fail || vid!.error) { stop(); skip(); return; }
      if (ct !== lastT) { lastT = ct; lastMove = now; if (!playStart && ct > 0) playStart = now; }
      if (!playStart && now - t0 > T.startMax * 1000) { stop(); skip(); return; }      // tidak pernah mulai
      if (playStart && !vid!.ended && ct < T.flyAt && now - lastMove > T.stallMax * 1000) { stop(); skip(); return; } // macet
      if (!lit && ct >= T.lit) { lit = true; intro!.classList.add('lit'); }
      if (ct >= T.flyAt || vid!.ended) { videoLoaded(); if (ready) { stop(); fly(); } }
    }
    function fly() {
      if (flying) return; flying = true;
      const mk = markInLayer(), cx = (mk[0] + mk[2]) / 2 * 100, cy = (mk[1] + mk[3]) / 2 * 100;
      const rw = (mk[2] - mk[0]) * 100 * 1.25, rh = (mk[3] - mk[1]) * 100 * 1.25;
      bg.style.background = 'var(--ivory)'; intro!.classList.add('lit');
      // tepi frame sudah #F8F1E7 (= latar), jadi memasang mask tidak terlihat sampai latar mulai memudar
      const m = `radial-gradient(${rw}% ${rh}% at ${cx}% ${cy}%, #000 55%, transparent 100%)`;
      vid!.style.setProperty('-webkit-mask-image', m); vid!.style.setProperty('mask-image', m);
      flySequence(0, () => flyTo(media, mk));
      tl.play(0);
    }
    gsap.ticker.add(tick);
  }
}
