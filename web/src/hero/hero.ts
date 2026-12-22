// Hero berganti produk (D-043, D-045). Pemicu: klik dok, panah dok, tombol panah keyboard, geser di HP. Tidak otomatis.
// Gerak (keputusan kecil, dari gerak.md varian Siang/Malam; semua angka di MOTION):
//   penanda dok bergeser → botol lama turun keluar + pudar, kata judul lama naik keluar dari maskernya per baris
//   → cahaya lebur ke warna produk baru → botol baru naik → kata judul baru naik masuk per baris → tombol "+" lebur.
import { gsap } from 'gsap';
import { ORDER, PRODUCTS, type ProductId } from './products';
import { headline, productPicture, ctaInner } from '../markup/hero';
import { createGlow, DESKTOP_MQ } from './glow';
import { initDetail } from './detail';
import { initLead } from './lead';
import { initRing } from './ring';
import { followSheen } from '../cta';
import { createStage } from './stage3d';

export const MOTION = {
  indicator: { duration: .5, ease: 'power3.inOut' },
  out: { bottleY: 14, duration: .38, ease: 'power2.in', words: { yPercent: -115, duration: .34, stagger: .04, ease: 'power2.in' } },
  in: { bottleY: 12, duration: .7, ease: 'power3.out', words: { duration: .62, stagger: .06, ease: 'power3.out' }, overlap: .12 },
  lead: { duration: .28 },
  reduced: { duration: .15 },
  queuedTimeScale: 1.6,
};

/** gambar produk Hero; .prod.probe adalah kotak ukur 3D (stage3d.ts), bukan gambar */
const PIC = '.prod:not(.probe)';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initHero(hero: HTMLElement) {
  const panel = hero.querySelector<HTMLElement>('.hero-panel')!;
  const bottles = hero.querySelector<HTMLElement>('.bottles')!;
  const dockEl = hero.querySelector<HTMLElement>('.dock')!;
  const ind = dockEl.querySelector<HTMLElement>('.dock-ind')!;
  const tabs = [...hero.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const glow = createGlow(hero);
  const detail = initDetail(hero);
  const spinRing = initRing(hero);
  const lead = initLead(hero);
  const hots = [lead.btn, detail.btn];
  const ctaHp = hero.querySelector<HTMLAnchorElement>('.cta-hp')!; // HP (D-063)
  const acts = [...hots, ctaHp]; // elemen yang ikut lebur saat berganti dan masuk
  const desk = matchMedia(DESKTOP_MQ);

  // ---- CTA kaca (D-058): ?cta=circle|label membandingkan varian tanpa build (sorot: cta.ts) ----
  const ctaQ = new URLSearchParams(location.search).get('cta');
  if (ctaQ === 'circle' || ctaQ === 'label') [lead.cta, ctaHp].forEach(c => c.classList.toggle('only', ctaQ === 'circle'));
  followSheen(lead.cta);
  followSheen(ctaHp);

  let current = hero.dataset.p as ProductId;
  let selected = current;   // pilihan terakhir pengguna (bisa mendahului animasi)
  let busy = false;

  // ---- produk 3D (D-068, D-070): kanvas menggantikan gambar diam bila siap; gambar diam tetap cadangan (stage3d.ts) ----
  const stage = createStage(hero, { current: () => current, busy: () => busy });
  // D-112 L-05: tombol "+" dan CTA HP tidak lagi menunggu produk 3D. Posisinya tetap (products.ts), jadi tampil di tempat tujuan bersama dok
  // (masuk pertama) atau segera setelah isi baru dipasang (ganti produk); 3D menyusul di belakangnya.

  // ---- dok ----
  function placeIndicator(animate: boolean) {
    const t = tabs.find(t => t.dataset.p === selected)!;
    // posisi dari getBoundingClientRect: di HP celah antartab pecahan piksel (space-between); autoRound mati supaya tidak bergeser 0,3 px
    const x = t.getBoundingClientRect().left - ind.parentElement!.getBoundingClientRect().left, w = t.offsetWidth;
    if (animate && !reduced()) gsap.to(ind, { x, width: w, ...MOTION.indicator, overwrite: true, autoRound: false });
    else gsap.set(ind, { x, width: w, autoRound: false });
  }
  dockEl.classList.add('has-ind');
  placeIndicator(false);
  desk.addEventListener('change', () => placeIndicator(false));
  window.addEventListener('resize', () => placeIndicator(false));
  document.fonts?.ready.then(() => placeIndicator(false));

  function select(id: ProductId, focus = false) {
    selected = id;
    tabs.forEach(t => { const on = t.dataset.p === id; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    if (focus) tabs.find(t => t.dataset.p === id)!.focus();
    placeIndicator(true);
    panel.setAttribute('aria-labelledby', `tab-${id}`);
    if (!busy) run();
  }
  const step = (d: number, focus = false) => select(ORDER[(ORDER.indexOf(selected) + d + ORDER.length) % ORDER.length], focus);

  tabs.forEach(t => t.addEventListener('click', () => select(t.dataset.p as ProductId)));
  dockEl.querySelectorAll<HTMLButtonElement>('[data-step]').forEach(b => b.addEventListener('click', () => step(+b.dataset.step!)));
  dockEl.querySelector('[role=tablist]')!.addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key;
    if (k === 'ArrowRight' || k === 'ArrowDown') step(1, true);
    else if (k === 'ArrowLeft' || k === 'ArrowUp') step(-1, true);
    else if (k === 'Home') select(ORDER[0], true);
    else if (k === 'End') select(ORDER[ORDER.length - 1], true);
    else return;
    e.preventDefault(); e.stopPropagation();
  });

  // panah kiri/kanan di mana pun selama Hero terlihat dan fokus tidak di kontrol lain
  let inView = true;
  new IntersectionObserver(([en]) => { inView = en.intersectionRatio > .5; }, { threshold: [0, .5, 1] }).observe(hero);
  document.addEventListener('keydown', (e) => {
    if (!inView || hero.classList.contains('away') || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || document.documentElement.classList.contains('intro-on')) return;
    const a = document.activeElement;
    if (a && a !== document.body && a.id !== 'main' && !hero.contains(a)) return;
    if (a && hero.contains(a) && a.matches('a, button:not([role=tab])')) return;
    if (stage.owns(a)) return; // panah di kanvas 3D memutar produk (hero3d.js)
    if (e.key === 'ArrowRight') { step(1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); }
  });

  // geser horizontal di HP
  let sx = 0, sy = 0, st = 0, track = false;
  hero.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' || stage.owns(e.target)) return; track = true; sx = e.clientX; sy = e.clientY; st = e.timeStamp; }, { passive: true });
  hero.addEventListener('pointerup', (e) => {
    if (!track) return; track = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5 && e.timeStamp - st < 800) step(dx < 0 ? 1 : -1);
  }, { passive: true });
  hero.addEventListener('pointercancel', () => { track = false; });
  hero.style.touchAction = 'pan-y';

  // ---- pergantian ----
  const words = (root: Element) => [...root.querySelectorAll<HTMLElement>(desk.matches ? '.rows.desk .w' : '.rows.mob .w')];
  const timeline = (tl: gsap.core.Timeline) => new Promise<void>(r => tl.eventCallback('onComplete', () => r()));

  async function run(queued = false) {
    if (busy || selected === current) return;
    busy = true;
    await Promise.all([detail.closeNow(), lead.closeNow()]); // panel produk lama ditutup dulu (D-058, D-061)
    const id = selected, p = PRODUCTS[id];
    const oldPic = bottles.querySelector<HTMLElement>(`${PIC}:not(.leaving)`)!;
    const oldH1 = hero.querySelector<HTMLElement>('.h1')!;

    // gambar baru (dimuat sejak idle, lihat preloadOthers)
    const tmp = document.createElement('div'); tmp.innerHTML = productPicture(p, false);
    const newPic = tmp.firstElementChild as HTMLElement, newImg = newPic.querySelector('img')!;
    gsap.set(newPic, { autoAlpha: 0 });
    bottles.append(newPic);
    const decoded = Promise.race([newImg.decode().catch(() => {}), new Promise(r => setTimeout(r, 1200))]);
    const led = stage.live; // produk 3D yang keluar dan masuk; gambar diam di bawahnya ikut berganti sebagai cadangan
    if (led) stage.show(id);
    const glowDone = glow.show(id);
    spinRing(); // D-061: satu putaran per pergantian, arah selang-seling
    oldPic.classList.add('leaving');
    hero.dataset.p = id;

    const rm = reduced(), ts = queued ? MOTION.queuedTimeScale : 1;
    const out = gsap.timeline({ defaults: { overwrite: 'auto' } }).timeScale(ts);
    if (rm) {
      out.to([oldPic, oldH1, ...acts], { autoAlpha: 0, duration: MOTION.reduced.duration });
    } else {
      out.to(oldPic, { yPercent: MOTION.out.bottleY, autoAlpha: 0, duration: MOTION.out.duration, ease: MOTION.out.ease }, 0)
        .to(words(oldH1), { ...MOTION.out.words }, 0)
        .to(ctaHp, { autoAlpha: 0, y: -6, duration: .18, ease: 'power1.in' }, .12)
        // D-116 L-05: tombol "+" keluar cepat, pindah ke tempat produk baru saat tak terlihat, lalu kembali di tengah gerak keluar botol
        // (tidak menunggu botol baru): tak terlihat ≈ 0,2 s, bukan menunggu isi baru dipasang (D-112 masih ± 0,4 s di desktop)
        .to(hots, { autoAlpha: 0, y: -6, duration: .14, ease: 'power1.in' }, .06)
        .add(() => { lead.update(p); detail.update(p); }, .22)
        .fromTo(hots, { y: 6 }, { autoAlpha: 1, y: 0, duration: .24, ease: 'power2.out', stagger: .03 }, .22);
    }
    await Promise.all([timeline(out), led ? null : decoded]);

    // isi baru
    const h = document.createElement('div'); h.innerHTML = headline(p);
    const newH1 = h.firstElementChild as HTMLElement;
    oldH1.replaceWith(newH1);
    oldPic.remove();
    ctaHp.innerHTML = ctaInner(p); ctaHp.href = p.chapter;
    if (rm) { lead.update(p); detail.update(p); } // gerak normal: sudah dipasang di timeline keluar (D-116 L-05)
    current = id;

    const tin = gsap.timeline().timeScale(ts);
    // 3D: gambar diam baru langsung di tempatnya (tersembunyi di bawah kanvas); tombol "+" menunggu produk 3D tiba
    const still3d = led && stage.live;
    if (still3d) gsap.set(newPic, { autoAlpha: 1 });
    const pics = still3d ? [] : [newPic], late = acts;
    if (rm) {
      gsap.set(newH1, { autoAlpha: 0 });
      tin.to([...pics, newH1, ...late], { autoAlpha: 1, y: 0, duration: MOTION.reduced.duration });
    } else {
      const w = words(newH1);
      gsap.set(w, { yPercent: 115 });
      if (pics.length) gsap.set(newPic, { yPercent: MOTION.in.bottleY });
      if (pics.length) tin.to(newPic, { yPercent: 0, autoAlpha: 1, duration: MOTION.in.duration, ease: MOTION.in.ease }, 0);
      tin.to(w, { yPercent: 0, ...MOTION.in.words }, MOTION.in.overlap);
      // D-112 L-05: kembali segera (hilang ≤ 300 ms), bukan menunggu 3D
      tin.to(ctaHp, { autoAlpha: 1, y: 0, duration: MOTION.lead.duration, ease: 'power2.out' }, 0);
    }
    await Promise.all([timeline(tin), glowDone]);
    gsap.set([newPic, ...late], { clearProps: 'transform,opacity,visibility' });
    busy = false;
    if (selected !== current) run(true);
    else stage.heroRest(); // 3D yang siap selama pergantian mengambil alih sekarang
  }

  // muat render produk lain saat idle, supaya berganti terasa langsung
  function preloadOthers() {
    ORDER.filter(id => id !== current).forEach(id => {
      const t = document.createElement('div'); t.innerHTML = productPicture(PRODUCTS[id], false);
      const img = t.querySelector('img')!; img.decode?.().catch(() => {});
    });
  }

  const glowReady = glow.show(current);
  return {
    glowReady,
    preloadOthers,
    /** tema berganti (D-058): cahaya Hero dilukis ulang untuk tema baru */
    retheme: () => glow.retheme(),
    /** gerak masuk Hero setelah Intro (dipanggil intro.ts). Hanya transform dan opacity elemen non-LCP. */
    enterFrom() {
      const w = words(hero.querySelector('.h1')!);
      gsap.set(w, { y: 26 });
      gsap.set(bottles.querySelector(PIC), { yPercent: 5 });
      gsap.set([...acts, dockEl], { autoAlpha: 0, y: 14 });
    },
    /** Intro dilewati: langsung ke keadaan akhir. */
    enterSkip() {
      gsap.killTweensOf(acts);
      gsap.set([...words(hero.querySelector('.h1')!), bottles.querySelector(PIC), ...acts, dockEl], { clearProps: 'transform,opacity,visibility' });
      placeIndicator(false);
      stage.heroRest();
    },
    /** k: pengali semua durasi dan jeda (HP memakai gerak yang lebih rapat, D-056) */
    enter(tl: gsap.core.Timeline, at: number, k = 1) {
      const w = words(hero.querySelector('.h1')!);
      // D-068: bila 3D sudah siap, produk 3D yang masuk (naik dari bawah sambil berputar); bila belum, gambar diam yang masuk dan 3D
      // mengambil alih setelah geraknya selesai (stage.heroRest). D-112 L-05: tombol "+" tidak menunggu 3D; muncul bersama dok.
      tl.add(() => { stage.heroEnter(); }, at)
        .to(bottles.querySelector(PIC), { yPercent: 0, duration: 1.1 * k, ease: 'power3.out' }, at)
        .to(w, { y: 0, duration: 1 * k, ease: 'power3.out', stagger: .05 * k }, at + .05 * k)
        .to(acts, { autoAlpha: 1, y: 0, duration: .7 * k, ease: 'power2.out', stagger: .06 * k, onComplete: () => { gsap.set(acts, { clearProps: 'transform,opacity,visibility' }); } }, at + .4 * k)
        .to(dockEl, { autoAlpha: 1, y: 0, duration: .7 * k, ease: 'power2.out' }, at + .4 * k)
        .add(() => { gsap.set([...w, bottles.querySelector(PIC), dockEl], { clearProps: 'transform,opacity,visibility' }); placeIndicator(false); stage.heroRest(); });
    },
    /** mulai memuat 3D (gerbang, lalu import dinamis setelah gambar diam dimuat); dipanggil main.ts saat Intro mulai */
    start3d: () => stage.start(),
  };
}
export type Hero = ReturnType<typeof initHero>;
