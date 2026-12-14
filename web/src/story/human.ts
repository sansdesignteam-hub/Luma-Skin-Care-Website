// Section Human moment (D-098): kalimat besar menempel di tengah, satu kata berganti mengikuti scroll, foto dan olesan tiap
// produk lewat bersama katanya, lalu potret utama naik ke tengah dan membesar menutup layar. Section berikutnya (Collection)
// naik di atas potret yang masih menempel. Isi dan panjang tiap bagian: human-data.ts; letak dasar: human.css.
// Satu timeline berisi semuanya (satuan = tinggi layar; t = 0 saat section menyentuh tepi bawah layar, t = 1 saat panggung
// mulai menempel), di-scrub oleh satu ScrollTrigger. Panggung menempel lewat position: sticky (human.css), bukan pin GSAP: tidak ada
// lompatan atau pergeseran layout saat mulai menempel, dan pin Hero → formula tidak terpengaruh. Hanya transform, opacity, clip-path.
// prefers-reduced-motion: tidak ada timeline maupun pin, seluruhnya CSS (human.css).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { OVER, PLAN, WORDS, pinOf } from './human-data';

gsap.registerPlugin(ScrollTrigger);

type Kind = 'wide' | 'tablet' | 'phone';
/** Letak benda saat katanya terbaca (layar lebar: Figma 40007413:987, 1440×778, D-100). w = lebar (× lebar layar), y = pusat
 *  (× tinggi layar), x = jarak olesan dari tepi layar sisinya (× lebar layar, negatif = terpotong tepi), r = putaran olesan.
 *  Foto tidak punya x: selalu sejajar tepi isi navbar (--pad). */
interface Spot { x?: number; w: number; y: number; r?: number }
const PHOTO: Record<Kind, Spot[]> = {
  wide: [{ w: .175, y: .534 }, { w: .17, y: .36 }, { w: .17, y: .54 }, { w: .17, y: .62 }],
  tablet: [{ w: .22, y: .82 }, { w: .22, y: .18 }, { w: .22, y: .18 }, { w: .22, y: .82 }],
  phone: [{ w: .36, y: .81 }, { w: .36, y: .215 }, { w: .36, y: .215 }, { w: .36, y: .81 }],
};
const SMEAR: Record<Kind, Spot[]> = {
  wide: [{ x: -.07, w: .27, y: .312, r: -8.76 }, { x: -.05, w: .25, y: .66, r: 12 }, { x: .012, w: .125, y: .62, r: 6 }, { x: -.085, w: .26, y: .43, r: -14 }],
  tablet: [{ x: -.1, w: .42, y: .18, r: -8 }, { x: -.1, w: .38, y: .85, r: 12 }, { x: .06, w: .155, y: .86, r: 6 }, { x: -.1, w: .42, y: .18, r: -14 }],
  phone: [{ x: -.14, w: .54, y: .21, r: -8 }, { x: -.14, w: .48, y: .8, r: 12 }, { x: .05, w: .25, y: .8, r: 6 }, { x: -.14, w: .54, y: .21, r: -14 }],
};
/** Layar potret: kalimat hampir selebar layar, jadi benda yang melewatinya bergeser ke luar tepi dan mengitarinya; di titik
 *  katanya terbaca foto tetap berjarak --pad. KEEP = lebar benda yang tetap terlihat di samping kalimat (× lebar layar) */
const KEEP = .015;
/** Laju benda (tinggi layar per tinggi layar scroll): [pelan saat kata terbaca, tambahan kubik di antaranya] */
const SPEED: Record<Kind, { photo: [number, number]; smear: [number, number] }> = {
  wide: { photo: [.5, .67], smear: [.8, 3] }, tablet: { photo: [.35, 3.4], smear: [.5, 4.4] }, phone: { photo: [.3, 4.6], smear: [.45, 5.6] },
};
/** Potret di tengah: h = tinggi (× tinggi layar), ar = lebar ÷ tinggi, cx dan cy = titik foto (pecahan kotak layar) yang jatuh di
 *  tengah jendela, show = bagian tinggi foto yang terlihat di dalamnya */
const CARD: Record<Kind, { h: number; ar: number; cx: number; cy: number; show: number }> = {
  wide: { h: .64, ar: .78, cx: .285, cy: .49, show: .89 },
  tablet: { h: .56, ar: .78, cx: .5, cy: .49, show: .9 },
  phone: { h: .5, ar: .58, cx: .5, cy: .44, show: .86 } /* cy: mengikuti alas botol */,
};

export function initHuman(section: HTMLElement) {
  const stage = section.querySelector<HTMLElement>('.hm-stage')!;
  const lines = [...stage.querySelectorAll<HTMLElement>('.hm-l')];
  const slot = stage.querySelector<HTMLElement>('.hm-slot')!, words = [...slot.querySelectorAll<HTMLElement>('.hm-w')];
  const photos = [...stage.querySelectorAll<HTMLElement>('.hm-ph')], smears = [...stage.querySelectorAll<HTMLElement>('.hm-sm')];
  const portrait = stage.querySelector<HTMLElement>('.hm-portrait')!, img = portrait.querySelector('img')!, light = portrait.querySelector<HTMLElement>('.hm-light')!;

  // ---------- gambar dimuat saat section berjarak ± 3 layar (formula sedang Maju) ----------
  const load = new IntersectionObserver((es) => {
    if (!es.some(e => e.isIntersecting)) return;
    load.disconnect();
    // sumber dulu, supaya browser langsung memilih AVIF dan ukuran yang tepat
    section.querySelectorAll<HTMLSourceElement>('source[data-srcset]').forEach(s => { s.srcset = s.dataset.srcset!; s.removeAttribute('data-srcset'); });
    section.querySelectorAll('img').forEach(i => { i.decode?.().catch(() => { /* gambar tetap tampil begitu siap */ }); });
  }, { rootMargin: '300% 0px 300% 0px' });
  load.observe(section);

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phoneMq = matchMedia('(orientation: portrait) and (max-width: 600px)');
  const kindNow = (): Kind => phoneMq.matches ? 'phone' : innerHeight > innerWidth ? 'tablet' : 'wide';
  if (still) return { still, t: 0 };

  // ---------- ukuran ----------
  const g = { W: 0, H: 0, PH: 0, slotW: 0, wordW: [0, 0, 0, 0], pad: 0, w0: 0, h0: 0, s0: 1, x0: 0, y0: 0, r0: 0, bottle: 0 };
  const height = () => stage.clientHeight; // 100svh: tidak berubah saat bilah browser HP menyusut
  const resized = () => Math.abs(height() - g.H) > .5 || section.clientWidth !== g.W;
  let kind: Kind = kindNow(), P = PLAN[kind === 'phone' ? 'phone' : 'wide'];
  function measure() {
    g.W = section.clientWidth; g.H = height(); g.PH = portrait.offsetHeight;
    const small = kind === 'phone' ? Math.min(1, g.H / (2.2 * g.W)) : kind === 'wide' ? Math.min(1, g.H / (.5 * g.W)) : 1; // layar pendek: benda mengecil, kalimat tidak
    const put = (els: HTMLElement[], spots: Spot[]) => els.forEach((e, i) => { if (spots[i].x !== undefined) e.style.setProperty('--x', `${spots[i].x! * g.W}px`); e.style.setProperty('--w', `${spots[i].w * g.W * small}px`); });
    put(photos, PHOTO[kind]); put(smears, SMEAR[kind]);
    g.pad = parseFloat(getComputedStyle(photos[0]).right);
    g.slotW = slot.offsetWidth;
    const side = 2 * parseFloat(getComputedStyle(words[0]).paddingLeft);
    g.wordW = words.map(w => Math.min(g.slotW, (w.firstElementChild as HTMLElement).offsetWidth + side));
    // Bagian foto yang tampil saat selayar penuh. HP: wajah dan label botol (tinggi foto .04–.83) tetap masuk di layar yang lebih
    // pendek daripada foto; tablet: sisi kiri foto (wajah dan botol).
    if (kind === 'phone') {
      const full = g.W * 2048 / 946, seen = Math.min(1, g.H / full), top = seen >= .8 ? Math.min(.03, 1 - seen) : .83 - seen;
      const room = full - g.PH; // yang dipotong object-fit: cover secara vertikal
      portrait.style.setProperty('--py', room > 1 ? `${Math.min(100, Math.max(0, top * full / room * 100)).toFixed(1)}%` : '50%');
      portrait.style.setProperty('--px', '100%');
      g.bottle = (.85 * full - Math.max(0, Math.min(room, top * full))) / g.PH; // alas botol, dalam pecahan kotak potret
    } else { portrait.style.setProperty('--px', kind === 'tablet' ? '3%' : '35%'); portrait.style.setProperty('--py', '50%'); }
    // jendela awal dan letak foto di dalamnya: foto hanya mengecil (tidak pernah melebihi ukuran selayar), tidak pernah gepeng
    const c = CARD[kind];
    g.h0 = c.h * g.H; g.w0 = Math.min(g.h0 * c.ar, g.W * .8);
    g.s0 = Math.min(1, Math.max(g.h0 / (c.show * g.PH), g.w0 / g.W));
    const fx = g.w0 / g.s0 / g.W / 2, fy = g.h0 / g.s0 / g.PH / 2; // setengah jendela, dalam pecahan foto
    const cx = Math.min(1 - fx, Math.max(fx, c.cx)), cy = Math.min(1 - fy, Math.max(fy, kind === 'phone' ? g.bottle - fy : c.cy));
    g.x0 = g.W / 2 - cx * g.W * g.s0; g.y0 = g.H / 2 - cy * g.PH * g.s0;
    g.r0 = kind === 'phone' ? 20 : 28;
  }

  // ---------- potret: jendela (clip-path) dan foto di dalamnya membesar dengan satu nilai k ----------
  // Tepi jendela dan tepi foto sama-sama linear terhadap k, jadi foto selalu menutupi jendelanya.
  const win = { k: 0 };
  const grow = () => {
    const k = win.k, l = (g.W - g.w0) / 2 * (1 - k), t = (g.H - g.h0) / 2 * (1 - k), b = t + (g.PH - g.H) * (1 - k);
    portrait.style.clipPath = k >= 1 ? 'none' : `inset(${t.toFixed(1)}px ${l.toFixed(1)}px ${b.toFixed(1)}px round ${(g.r0 * (1 - k)).toFixed(1)}px)`;
    const s = g.s0 + (1 - g.s0) * k;
    img.style.transform = k >= 1 ? 'none' : `translate(${(g.x0 * (1 - k)).toFixed(1)}px, ${(g.y0 * (1 - k)).toFixed(1)}px) scale(${s.toFixed(4)})`;
  };
  // ---------- pil: lebar yang terlihat mengikuti kata ----------
  const pill = { w: 0 };
  const fit = () => { const x = Math.max(0, (g.slotW - (g.wordW[0] + pill.w)) / 2); slot.style.clipPath = `inset(0 ${x.toFixed(1)}px round 999px)`; };

  // ---------- timeline ----------
  let tl: gsap.core.Timeline | null = null, len = 0;
  /** Lintasan benda: pelan saat katanya terbaca, cepat di antaranya. u = waktu sejak tengah jeda kata. */
  const path = (a: number, b: number, U: number) => { const D = a * U + b * U ** 3; return { D, ease: (p: number) => { const u = (2 * p - 1) * U; return .5 + (a * u + b * u ** 3) / (2 * D); } }; };

  function build() {
    tl?.kill();
    kind = kindNow(); P = PLAN[kind === 'phone' ? 'phone' : 'wide'];
    measure();
    len = 1 + pinOf(P);
    const step = P.hold + P.roll, mid = (i: number) => 1 + P.hold / 2 + i * step;
    const t = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    // 1. masuk: tiap baris menyusul panggung yang sedang naik, satu per satu
    lines.forEach((l, i) => {
      const at = .3 + i * .11;
      t.fromTo(l, { y: () => g.H * (.22 + .07 * i) }, { y: 0, duration: .62, ease: 'power2.out' }, at)
        .fromTo(l, { opacity: 0 }, { opacity: 1, duration: .22 }, at);
    });
    // latar: cahaya putih formula (#FFF9F1) saat masuk, menjadi #F8F1E7 begitu panggung menempel; tirai navbar menutup tepi atasnya
    t.fromTo(stage.querySelector('.hm-bg'), { opacity: 0 }, { opacity: 1, duration: .15 }, 1);
    // 2. kata bergulir: lembar lama naik keluar, lembar baru naik masuk, lebar pil ikut
    for (let i = 1; i < words.length; i++) {
      const at = 1 + i * P.hold + (i - 1) * P.roll, v = { duration: P.roll, ease: 'power2.inOut' };
      t.fromTo(words[i - 1], { yPercent: 0, y: 0 }, { yPercent: -100, ...v, immediateRender: false }, at)
        .fromTo(words[i], { yPercent: 100, y: 0 }, { yPercent: 0, ...v }, at)
        // pil melebar lebih dulu dan menyempit belakangan, supaya kata yang masih terlihat tidak terpotong sampingnya
        .to(pill, { w: g.wordW[i] - g.wordW[0], duration: P.roll * .6, ease: 'power2.inOut', onUpdate: fit }, g.wordW[i] > g.wordW[i - 1] ? at : at + P.roll * .4);
    }
    // foto dan olesan lewat dengan kecepatan berbeda
    const fly = (e: HTMLElement, s: Spot, i: number, [a, b]: [number, number], left: boolean) => {
      const h = e.offsetHeight, need = (Math.max(s.y, 1 - s.y) + .06) * g.H + h * .62; // dari pusat sampai benar-benar di luar layar
      let U = .4; while (a * U + b * U ** 3 < need / g.H && U < 1.4) U += .02;
      const { D, ease } = path(a, b, U), y = s.y * g.H - h / 2, r = s.r ?? 0, tilt = r ? 7 : 0, at = Math.max(0, mid(i) - U), duration = 2 * U;
      t.set(e, { visibility: 'visible' }, at).set(e, { visibility: 'hidden' }, at + duration)
        .fromTo(e, { y: y + D * g.H, rotation: r + tilt }, { y: y - D * g.H, rotation: r - tilt, duration, ease }, at);
      if (kind === 'wide') return;
      // far = mulai bergeser (sesudah titik terbaca), near = sudah di luar saat tepinya mencapai huruf
      const touch = (lines[0].parentElement!.offsetHeight + h) / g.H / 2, near = touch - .022, far = Math.max(near + .03, Math.min(touch + .04, Math.abs(s.y - .5) - .002));
      const aside = (p: number) => { const d = Math.abs(s.y + D * (1 - 2 * ease(p)) - .5), q = Math.min(1, Math.max(0, (far - d) / (far - near))); return q * q * (3 - 2 * q); };
      t.fromTo(e, { x: 0 }, { x: (left ? -1 : 1) * Math.max(0, e.offsetWidth + (s.x === undefined ? g.pad : s.x * g.W) - KEEP * g.W), duration, ease: aside }, at);
    };
    photos.forEach((e, i) => fly(e, PHOTO[kind][i], i, SPEED[kind].photo, e.classList.contains('side-l')));
    smears.forEach((e, i) => fly(e, SMEAR[kind][i], i, SPEED[kind].smear, e.classList.contains('side-l')));
    // 3. potret naik tepat ke tengah, di depan kalimat
    const r0 = 1 + 4 * P.hold + 3 * P.roll, r1 = r0 + P.rise, g1 = r1 + P.grow;
    t.set(portrait, { visibility: 'visible' }, r0)
      .fromTo(portrait, { y: () => (g.H + g.h0) / 2 + 12 }, { y: 0, duration: P.rise, ease: 'power2.out' }, r0)
      // 4. membesar menjadi selayar penuh
      .fromTo(win, { k: 0 }, { k: 1, duration: P.grow, ease: 'power2.inOut', onUpdate: grow }, r1)
      .fromTo(light, { opacity: 0 }, { opacity: 1, duration: P.grow * .5 }, r1)
      .set(stage.querySelector('.hm-lines'), { visibility: 'hidden' }, g1);
    // 5. berhenti selayar penuh, lalu section berikutnya naik menutupinya
    t.to({}, { duration: len + OVER - g1 }, g1);
    pill.w = 0; win.k = 0; fit(); grow();
    tl = t;
  }
  build();

  // ---------- scroll ----------
  let pos = 0, live = false, keep: number | null = null; // keep = titik cerita yang dipertahankan selama ukuran layar berubah
  const at = (y: number) => (y - scrub.start) / g.H;
  const posOf = (t: number) => scrub.start + t * g.H;
  const head = { t: 0 };
  const render = () => { tl!.time(head.t); };
  const follow = (t: number) => gsap.to(head, { t, duration: .4, ease: 'power3', overwrite: true, onUpdate: render }); // = scrub .4
  const scrub = ScrollTrigger.create({
    trigger: section, start: 'top bottom', end: () => `+=${(len + OVER) * g.H}`,
    onUpdate: (self) => { if (keep === null && !resized()) { pos = self.progress * (len + OVER); follow(pos); } },
    onToggle: (self) => { live = self.isActive; section.classList.toggle('live', live); },
  });

  // ukuran layar berubah: geometri dibangun ulang, lalu pembaca dikembalikan ke titik cerita yang sama
  ScrollTrigger.addEventListener('refreshInit', () => {
    const t = tl!.time();
    if (resized()) keep = pos;
    build(); // ukuran sama: fon baru siap, hanya lebar kata yang bisa berubah
    tl!.time(t);
  });
  ScrollTrigger.addEventListener('refresh', () => {
    if (keep !== null && keep > 0 && keep < len + OVER) {
      const to = () => scrollTo({ top: posOf(pos), behavior: 'instant' });
      pos = keep; to(); requestAnimationFrame(() => { to(); requestAnimationFrame(() => { keep = null; }); });
    } else { keep = null; pos = Math.min(len + OVER, Math.max(0, at(scrollY))); }
    gsap.killTweensOf(head); head.t = pos; tl!.time(pos); fit(); grow();
  });

  // ---------- tautan #human: kalimat utuh dengan kata pertama (bukan tepi atas section yang masih kosong) ----------
  const HOME = 1 + .12;
  const go = (smooth: boolean) => scrollTo({ top: posOf(HOME), behavior: smooth ? 'smooth' : 'instant' });
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a[href="#human"]');
    if (a) { e.preventDefault(); go(true); history.replaceState(null, '', '#human'); }
  });
  if (location.hash === '#human') requestAnimationFrame(() => go(false));
  // section sesudah pin: browser menghitung letaknya sebelum pin dipasang, jadi diulang sekali
  if (location.hash === '#collection') requestAnimationFrame(() => document.getElementById('collection')?.scrollIntoView({ behavior: 'instant' }));

  return { still, scrub, posOf, get plan() { return P; }, words: WORDS.map(w => w.id), get t() { return tl!.time(); }, get pos() { return pos; }, get len() { return len; }, get kind() { return kind; }, covered: () => tl!.time() > 1 + 4 * P.hold + 3 * P.roll };
}
