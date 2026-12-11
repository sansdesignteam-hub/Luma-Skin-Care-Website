// D-071: About + One line formula dalam satu panggung yang di-pin ScrollTrigger dan di-scrub (plan.ts = peta scroll).
// About: ring berputar mengikuti scroll, judul muncul dari tengah lalu membelah (desktop kiri-kanan, HP atas-bawah), portal
// lingkaran berisi frame pertama video muncul lalu melebar menutup layar (clip-path). Formula: video (video.ts, versi A/B)
// dan panel per produk (panel.ts). Sesudah cahaya putih akhir pin dilepas.
// Cadangan (prefers-reduced-motion, Save-Data, video gagal): gambar diam per perhentian (crossfade), panel tetap bisa dibuka;
// reduced motion juga mengganti gerak judul dan portal dengan fade.
// Gerak hanya transform, opacity, dan clip-path. Geometri desktop dari Figma 1440×778 (story.css).
// D-074: timeline dimulai di Hero. Hero lengket di bawah panggung (story.css .hs) dan berubah di tempat menjadi About:
// produk 3D, dok, "+" dan CTA turun keluar (variabel --drop, hero.css), judul Hero lebur ke judul About, ring Hero pindah dan
// mengecil menjadi ring About (satu elemen ring; tidak ada ring kedua), cahaya Hero lebur ke Warm Ivory (.hero-fade).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STOPS, NAV_TONE } from './data';
import { HERO, ABOUT, F0, TOTAL, TIMES, VIDEO_END, videoTimeAt, dwellAt, segmentTarget, dwellMid, zoneAt } from './plan';
import { createVideo, DEFAULT_MODE, type Mode } from './video';
import { createPanels } from './panel';
import { still } from '../markup/story';
import { DESKTOP_MQ } from '../hero/glow';
import { ABOUT_K } from '../markup/hero';

gsap.registerPlugin(ScrollTrigger);

/** Figma 40007401:1629 (1440×778): tepi kanan kata kiri dan tepi kiri kata kanan setelah membelah */
const SPLIT_L = [233, 295, 286], SPLIT_R = [1155, 1158, 1147];
/** navbar desktop: atas 24 + tinggi 66 (nav.css); panel formula mulai di bawahnya */
const NAV_BOTTOM = 90, PANEL_K = 1.515, PANEL_GAP = 24;

export interface StoryHooks {
  navTone(tone: 'dark' | 'light' | null): void;
  /** D-072: true = Hero (tema pilihan pengguna), false = About dan seterusnya (terang) */
  theme(inHero: boolean): void;
}

export function initStory(story: HTMLElement, hero: HTMLElement, hooks: StoryHooks) {
  const stage = story.querySelector<HTMLElement>('.story-stage')!;
  const media = stage.querySelector<HTMLElement>('.f-media')!;
  const shift = stage.querySelector<HTMLElement>('.f-shift')!;
  const box = stage.querySelector<HTMLElement>('.f-box')!;
  const poster = stage.querySelector<HTMLElement>('.f-poster')!;
  const title = stage.querySelector<HTMLElement>('.about-h')!;
  // D-074: ring Hero yang sama menjadi ring About
  const ringEl = hero.querySelector<HTMLElement>('.ring-move')!;
  const ringH = hero.querySelector<HTMLElement>('.ring-h')!, ringA = hero.querySelector<HTMLElement>('.ring-a')!;
  const heroFade = hero.querySelector<HTMLElement>('.hero-fade')!;
  const heroPanel = hero.querySelector<HTMLElement>('.hero-panel')!, dock = hero.querySelector<HTMLElement>('.dock')!;
  const lefts = [...stage.querySelectorAll<HTMLElement>('.al')], rights = [...stage.querySelectorAll<HTMLElement>('.aright')];
  const formula = stage.querySelector<HTMLElement>('.formula')!;
  const stills = [...stage.querySelectorAll<HTMLElement>('.f-still')];

  const q = new URLSearchParams(location.search).get('video');
  const mode: Mode = q === 'scrub' || q === 'segment' ? q : DEFAULT_MODE;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const desk = () => matchMedia(DESKTOP_MQ).matches;
  const phoneFiles = !desk();
  let fallback = reduce || saveData || q === 'still';
  story.dataset.video = mode;

  // ---------- geometri ----------
  const g = { W: 0, H: 0, u: 1, cx: 0, cy: 0, R: 0, Rfull: 0, ringY: 0, ringK: 1, drop: 0, mw: 0, mh: 0, x0: 0, y0: 0, k: 1, shiftY: 0 };
  const panelH1: number[] = [];
  function measure() {
    const W = stage.clientWidth, H = stage.clientHeight, d = desk();
    g.W = W; g.H = H;
    if (d) { g.u = Math.min(W / 1440, H / 778); const oy = (H - 778 * g.u) / 2; g.cy = oy + 388.5 * g.u; g.R = 246.5 * g.u; }
    else { g.u = Math.min(W / 390, H / 844); g.cy = H / 2; g.R = 150 * g.u; }
    g.cx = W / 2;
    // ring Hero → ring About: pusat di (W/2, ry), satuan pola About = 2R/493 px (Figma: R 246,5 ↔ jari-jari 396 pada 1440)
    const ry = d ? (H - 778 * g.u) / 2 + 380.5 * g.u : H / 2;
    const ppu = 2 * g.R / 493;
    g.ringY = ry - (ringEl.offsetTop + ringEl.offsetHeight / 2);
    g.ringK = ppu * 1200 / (ABOUT_K * ringEl.offsetWidth);
    g.drop = H * 1.06;
    g.Rfull = Math.hypot(Math.max(g.cx, W - g.cx), Math.max(g.cy, H - g.cy)) + 2;
    g.mw = Math.max(W, H * 16 / 9); g.mh = g.mw * 9 / 16;
    g.y0 = (H - g.mh) / 2;
    box.style.width = `${g.mw}px`; box.style.height = `${g.mh}px`;
    // panel: skala Figma (±1,515 × u), diperkecil bila tidak muat di bawah navbar
    formula.style.setProperty('--k', '1');
    panelH1.length = 0;
    for (const p of panels.panels) { const was = p.hidden; p.hidden = false; panelH1.push(p.offsetHeight); p.hidden = was; }
    if (d) {
      const avail = H - NAV_BOTTOM - PANEL_GAP * 2, hmax = Math.max(...panelH1);
      g.k = Math.max(.7, Math.min(PANEL_K * g.u, avail / hmax));
      formula.style.setProperty('--k', String(g.k));
    } else g.k = 1;
    placePanels();
  }
  /** HP: titik tengah potongan horizontal mengikuti waktu video (produk dan kartonnya tetap terlihat) */
  const FX: [number, number][] = [[0, .5], ...STOPS.map(s => [s.t, s.fx] as [number, number]), [VIDEO_END, .5]];
  function focusX(t: number) {
    for (let i = 1; i < FX.length; i++) if (t <= FX[i][0]) { const [t0, a] = FX[i - 1], [t1, b] = FX[i]; return a + (b - a) * ((t - t0) / (t1 - t0)); }
    return .5;
  }
  let lastT = 0;
  function placeMedia(t: number) {
    lastT = t;
    if (desk()) g.x0 = (g.W - g.mw) / 2;
    else g.x0 = Math.min(0, Math.max(g.W - g.mw, g.W / 2 - focusX(t) * g.mw));
    box.style.transform = `translate3d(${g.x0.toFixed(1)}px, ${g.y0.toFixed(1)}px, 0)`;
  }
  function placePanels() {
    const d = desk();
    STOPS.forEach((s, i) => {
      const b = panels.btns[i], p = panels.panels[i], l = panels.lines[i];
      const x = g.x0 + s.ax * g.mw, y = g.y0 + s.ay * g.mh - g.shiftY;
      b.style.left = `${x}px`; b.style.top = `${y}px`;
      if (!d) { p.style.left = p.style.right = p.style.top = ''; return; }
      const w = 340 * g.k, h = panelH1[i] * g.k, m = 28 * g.u;
      const top = NAV_BOTTOM + Math.max(PANEL_GAP, (g.H - NAV_BOTTOM - h) / 2 - 6);
      const left = s.side === 'right' ? g.W - m - w : m;
      p.style.left = `${left}px`; p.style.top = `${top}px`; p.style.right = 'auto';
      const x1 = s.side === 'right' ? x + 24 : left + w, x2 = s.side === 'right' ? left : x - 24;
      l.style.left = `${Math.min(x1, x2)}px`; l.style.top = `${y}px`; l.style.width = `${Math.max(0, Math.abs(x2 - x1))}px`;
      l.style.transformOrigin = s.side === 'right' ? '0 50%' : '100% 50%';
    });
  }

  // ---------- panel ----------
  const panels = createPanels(formula, {
    desk,
    onOpenChange(i, open) {
      // HP: lembar menutup bagian bawah; video digeser naik supaya produk tetap terlihat di atas lembar
      if (desk()) return;
      let to = 0;
      if (open) {
        const sheet = panels.panels[i].offsetHeight + 16, y = g.y0 + STOPS[i].ay * g.mh;
        to = Math.max(0, Math.min(y - (g.H - sheet) * .55, sheet));
      }
      gsap.to(g, { shiftY: to, duration: reduce ? 0 : .55, ease: 'power3.out', overwrite: true, onUpdate: () => { shift.style.transform = `translate3d(0, ${-g.shiftY}px, 0)`; placePanels(); } });
    },
  });

  // ---------- video atau gambar diam ----------
  let video: ReturnType<typeof createVideo> | null = null;
  function useStills(why: string) {
    fallback = true; story.classList.add('fallback'); story.dataset.fallback = why;
    stills.forEach(s => { if (!s.firstChild) s.innerHTML = still(s.dataset.still!); });
    update(true);
  }
  function startMedia() {
  if (fallback) useStills(reduce ? 'reduced motion' : saveData ? 'save-data' : 'still');
  else {
    video = createVideo(box, mode, phoneFiles, {
      onFail: (why) => useStills(why),
      onFirstFrame: () => { poster.style.visibility = 'hidden'; },
      onArrive: () => update(true),
    });
    // dimuat malas: saat About mendekati viewport (satu layar sebelum)
    const io = new IntersectionObserver((es) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); video!.load(); } }, { rootMargin: '0px 0px 100% 0px' });
    io.observe(story);
  }
  }
  function stillAt(s: number) {
    if (s < F0) return 0;
    const z = zoneAt(s);
    if (z.kind === 'tail' || (z.kind === 'end' && s > (z.a + z.b) / 2)) return stills.length - 1;
    if (z.kind === 'end') return STOPS.length;
    // perjalanan: berganti ke produk berikutnya di tengah jalan
    return z.kind === 'dwell' ? z.stop + 1 : (s > (z.a + z.b) / 2 ? z.stop + 1 : z.stop);
  }

  // ---------- timeline utama (satuan = tinggi layar) ----------
  const portal = { r: 0 };
  const clip = () => { media.style.clipPath = portal.r >= g.Rfull - 1 ? 'none' : `circle(${portal.r.toFixed(1)}px at ${g.cx}px ${g.cy.toFixed(1)}px)`; };
  const splitX = (side: 'l' | 'r', i: number) => {
    const w = (side === 'l' ? lefts : rights)[i];
    const edge = side === 'l' ? w.offsetLeft + w.offsetWidth : w.offsetLeft;
    const X = (side === 'l' ? SPLIT_L : SPLIT_R)[i];
    return g.W / 2 + (X - 720) * g.u - edge;
  };
  // HP: blok kiri naik, blok kanan turun, sampai berjarak dari portal
  const splitY = () => title.offsetHeight / 2 + g.R + 14 * g.u;

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  const [s0, s1] = ABOUT.split, [p0, p1] = ABOUT.portal, [e0, e1] = ABOUT.expand;
  const span = (r: readonly [number, number]) => r[1] - r[0];
  // ring berputar mengikuti scroll sepanjang Hero → About (ring.ts memutar lapisan di dalamnya saat produk berganti)
  tl.fromTo(ringEl, { rotation: 0 }, { rotation: 72, duration: e1 }, 0)
    .fromTo(heroFade, { opacity: 0 }, { opacity: 1, duration: span(HERO.bg), ease: 'power1.inOut' }, HERO.bg[0])
    .fromTo(ringH, { opacity: 1 }, { opacity: 0, duration: span(HERO.swap), ease: 'power1.inOut' }, HERO.swap[0])
    .fromTo(ringA, { opacity: 0 }, { opacity: 1, duration: span(HERO.swap), ease: 'power1.inOut' }, HERO.swap[0]);
  if (reduce) {
    // fade saja: isi Hero memudar, ring memudar lalu muncul di tempat About, judul About muncul; belah dan portal dengan fade
    const mid = (HERO.ring[0] + HERO.ring[1]) / 2;
    tl.fromTo([heroPanel, dock], { opacity: 1 }, { opacity: 0, duration: span(HERO.textOut) }, HERO.textOut[0])
      .fromTo(ringEl, { opacity: 1 }, { opacity: 0, duration: .2 }, mid - .2)
      .set(ringEl, { y: () => g.ringY, scale: () => g.ringK }, mid)
      .to(ringEl, { opacity: 1, duration: .2 }, mid)
      .fromTo(title, { opacity: 0 }, { opacity: 1, duration: span(HERO.textIn) }, HERO.textIn[0])
      .to(title, { opacity: 0, duration: .15 }, s0 + .2)
      .set(lefts, { x: (i: number) => desk() ? splitX('l', i) : 0, y: () => desk() ? 0 : -splitY() }, s0 + .35)
      .set(rights, { x: (i: number) => desk() ? splitX('r', i) : 0, y: () => desk() ? 0 : splitY() }, s0 + .35)
      .to(title, { opacity: 1, duration: .15 }, s0 + .4)
      .set(portal, { r: () => g.R, onUpdate: clip }, p0)
      .fromTo(media, { opacity: 0 }, { opacity: 1, duration: .3 }, p0)
      .to([title, ringEl], { opacity: 0, duration: .3 }, e0)
      .set(portal, { r: () => g.Rfull, onUpdate: clip }, e0 + .3);
  } else {
    tl.fromTo(hero, { '--drop': '0px' }, { '--drop': () => `${g.drop}px`, duration: span(HERO.out), ease: 'power2.in' }, HERO.out[0])
      .fromTo(hero, { '--tx': 1, '--tx-y': '0px' }, { '--tx': 0, '--tx-y': () => `${-28 * g.u}px`, duration: span(HERO.textOut), ease: 'power1.in' }, HERO.textOut[0])
      .fromTo(ringEl, { y: 0, scale: 1 }, { y: () => g.ringY, scale: () => g.ringK, duration: span(HERO.ring), ease: 'power2.inOut' }, HERO.ring[0])
      .fromTo(title, { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: span(HERO.textIn), ease: 'power1.out' }, HERO.textIn[0])
      .to(lefts, { x: (i: number) => desk() ? splitX('l', i) : 0, y: () => desk() ? 0 : -splitY(), duration: s1 - s0, ease: 'power2.inOut' }, s0)
      .to(rights, { x: (i: number) => desk() ? splitX('r', i) : 0, y: () => desk() ? 0 : splitY(), duration: s1 - s0, ease: 'power2.inOut' }, s0)
      .fromTo(portal, { r: 0 }, { r: () => g.R, duration: p1 - p0, ease: 'power2.out', onUpdate: clip }, p0)
      .to(portal, { r: () => g.Rfull, duration: e1 - e0, ease: 'power2.in', onUpdate: clip }, e0)
      .to(lefts, { x: (i: number) => desk() ? splitX('l', i) - g.W * .35 : 0, y: () => desk() ? 0 : -splitY() - g.H * .3, opacity: 0, duration: e1 - e0, ease: 'power2.in' }, e0)
      .to(rights, { x: (i: number) => desk() ? splitX('r', i) + g.W * .35 : 0, y: () => desk() ? 0 : splitY() + g.H * .3, opacity: 0, duration: e1 - e0, ease: 'power2.in' }, e0)
      .to(ringEl, { scale: () => g.ringK * 1.5, opacity: 0, duration: e1 - e0, ease: 'power2.in' }, e0);
  }
  tl.to({}, { duration: TOTAL - tl.duration() }, tl.duration());

  // ---------- tiap perubahan posisi ----------
  let s = 0, lastStill = -1, tone: 'dark' | 'light' | null = null, inHero = true, away = false, gone = false, moving = false;
  function heroState() {
    // D-072: tema terang setelah Ivory menutup Hero; D-074: Hero tidak menerima keyboard/fokus setelah mulai pergi, dan tidak
    // dilukis lagi setelah portal menutup layar (produk 3D sudah di luar layar sejak HERO.out, loop render-nya berhenti sendiri)
    const h = s < HERO.theme, a = s > HERO.away, gn = s > ABOUT.expand[1];
    if (h !== inHero) { inHero = h; hooks.theme(h); }
    if (a !== away) { away = a; hero.classList.toggle('away', a); hero.inert = a; }
    if (gn !== gone) { gone = gn; hero.classList.toggle('gone', gn); }
    const m = s > .002; // ScrollTrigger mulai di -0,001 px: s di puncak halaman sedikit di atas 0
    if (m !== moving) { moving = m; hero.classList.toggle('moving', m); }
  }
  function update(force = false) {
    heroState();
    const d = dwellAt(s);
    let t = 0;
    if (fallback) {
      const i = stillAt(s);
      if (i !== lastStill || force) { stills.forEach((el, j) => el.classList.toggle('on', j === i)); lastStill = i; }
      t = TIMES[Math.min(i, TIMES.length - 1)];
      panels.update(d, true);
    } else if (video) {
      if (mode === 'scrub') { t = videoTimeAt(s); video.scrub(t); panels.update(d, true); }
      else {
        video.segment(s < F0 ? 0 : segmentTarget(s));
        t = video.time();
        panels.update(d, d >= 0 && video.arrived && video.target === d + 1);
      }
    }
    if (!desk() && (Math.abs(t - lastT) > .01 || force)) { placeMedia(t); placePanels(); }
    // navbar (D-073): di atas video mengikuti tabel nada (data.ts); di atas latar terang About tetap gelap
    const over = s >= F0 - .05 && s < TOTAL;
    let nt: 'dark' | 'light' | null = null;
    if (over) { nt = 'dark'; for (const [t0, v] of NAV_TONE) if (t >= t0) nt = v; }
    if (nt !== tone) { tone = nt; hooks.navTone(nt); }
  }
  tl.eventCallback('onUpdate', () => { s = tl.time(); update(); });
  // HP versi B: video berjalan sendiri di antara perhentian, potongan horizontal ikut bergerak tiap frame
  gsap.ticker.add(() => {
    if (fallback || !video || mode !== 'segment' || desk()) return;
    const t = video.time();
    if (Math.abs(t - lastT) > .005) { placeMedia(t); placePanels(); }
  });

  const st = ScrollTrigger.create({
    trigger: story, start: 'top top', end: () => `+=${TOTAL * stage.clientHeight}`,
    pin: true, scrub: reduce ? true : .4, animation: tl, invalidateOnRefresh: true, anticipatePin: 1,
    onRefreshInit: () => { gsap.set([...lefts, ...rights], { x: 0, y: 0 }); },
    onRefresh: () => { measure(); placeMedia(lastT); clip(); update(true); },
  });
  measure(); placeMedia(0); clip();
  startMedia();

  // ---------- tautan hash: About, The ritual, dan CTA Hero "Meet the …" ----------
  const posOf = (u: number) => st.start + (u / TOTAL) * (st.end - st.start);
  const HASH: Record<string, number> = { '#about': (ABOUT.split[1] + ABOUT.portal[1]) / 2, '#boxes': F0 + .02 };
  STOPS.forEach((x, k) => { HASH[x.hash] = dwellMid(k); });
  const go = (hash: string, smooth = true) => {
    if (!(hash in HASH)) return false;
    scrollTo({ top: posOf(HASH[hash]), behavior: smooth && !reduce ? 'smooth' : 'auto' });
    return true;
  };
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a[href^="#"]') as HTMLAnchorElement | null;
    if (a && go(a.getAttribute('href')!)) { e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); }
  });
  if (location.hash in HASH) requestAnimationFrame(() => go(location.hash, false));

  // fon dimuat: lebar kata berubah, posisi belah dihitung ulang
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  return { st, tl, get s() { return s; }, mode, get fallback() { return fallback; }, total: TOTAL, posOf, video: () => video, panels };
}
