// Section Human moment (D-098, D-103, D-104): kalimat besar menempel di tengah, satu kata berganti mengikuti scroll, foto dan olesan
// tiap produk lewat bersama katanya, lalu potret utama naik ke tengah dan membesar menutup layar, dengan ajakan Ritual Studio di
// atasnya. Section berikutnya (Collection) naik di atas potret yang masih menempel. Isi dan panjang: human-data.ts; letak: human.css.
// Tiga timeline:
//   enter  berjalan dengan waktu: latar dan kalimat muncul begitu formula mencapai cahaya terang (story.ts memanggil show);
//   tl     di-scrub satu ScrollTrigger (satuan = tinggi layar; t = 1 saat kalimat baru muncul): kata, foto, olesan, potret;
//   outro  berjalan dengan waktu: ajakan di atas potret yang sudah selayar penuh.
// Panggung menempel (position: sticky, human.css) di atas panggung formula sejak portal penuh dan tidak terlihat sampai show.
// Scroll naik membalik ketiganya. Hanya transform, opacity, clip-path.
// prefers-reduced-motion: tidak ada timeline scroll maupun pin, seluruhnya CSS (human.css); munculnya fade.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { followSheen } from '../cta';
import type { Moment, Story } from './story';
import type { Tone } from './navtone';
import { OVER, PLAN, WORDS, pinOf } from './human-data';
import { reloaded } from './plan';

gsap.registerPlugin(ScrollTrigger);

type Kind = 'wide' | 'tablet' | 'phone';
/** Ukuran benda: w = lebar (× lebar layar), x = jarak olesan dari tepi layar sisinya (× lebar layar, negatif = terpotong tepi),
 *  r = putaran olesan. Foto tidak punya x: selalu sejajar tepi isi navbar (--pad). y = pusat saat katanya terbaca (× tinggi layar),
 *  hanya layar lebar (Figma 40007413:987, 1440×778, D-100); layar potret menghitungnya dari tinggi kalimat (pass). */
interface Spot { x?: number; w: number; y?: number; r?: number }
const PHOTO: Record<Kind, Spot[]> = {
  wide: [{ w: .175, y: .534 }, { w: .17, y: .36 }, { w: .17, y: .54 }, { w: .17, y: .62 }],
  tablet: [{ w: .24 }, { w: .24 }, { w: .24 }, { w: .24 }],
  phone: [{ w: .36 }, { w: .36 }, { w: .36 }, { w: .36 }],
};
const SMEAR: Record<Kind, Spot[]> = {
  wide: [{ x: -.07, w: .27, y: .312, r: -8.76 }, { x: -.05, w: .25, y: .66, r: 12 }, { x: .012, w: .125, y: .62, r: 6 }, { x: -.085, w: .26, y: .43, r: -14 }],
  tablet: [{ x: -.1, w: .42, r: -8 }, { x: -.1, w: .38, r: 12 }, { x: .06, w: .155, r: 6 }, { x: -.1, w: .42, r: -14 }],
  phone: [{ x: -.14, w: .54, r: -8 }, { x: -.14, w: .48, r: 12 }, { x: .05, w: .25, r: 6 }, { x: -.14, w: .54, r: -14 }],
};
/** Layar lebar: laju benda (tinggi layar per tinggi layar scroll): [pelan saat kata terbaca, tambahan kubik di antaranya] */
const SPEED = { photo: [.5, .67], smear: [.8, 3] } as const;
/** Layar potret (D-103): benda naik lurus di belakang kalimat dengan laju tetap. min = laju terendah (dinaikkan bila perlu supaya
 *  hanya satu foto dan satu olesan di belakang kalimat), dim = opacity selama di belakang huruf (latar polos di bawahnya, jadi
 *  foto melunak ke warna latar), gap = jarak ke kalimat saat katanya terbaca, ease = panjang peralihan opacity (× tinggi layar) */
const PASS = { photo: { min: .95, dim: .33 }, smear: { min: 1.1, dim: .42 }, gap: .045, ease: .045 };
/** Potret di tengah: h = tinggi (× tinggi layar), ar = lebar ÷ tinggi, cx dan cy = titik foto (pecahan kotak layar) yang jatuh di
 *  tengah jendela, show = bagian tinggi foto yang terlihat di dalamnya */
const CARD: Record<Kind, { h: number; ar: number; cx: number; cy: number; show: number }> = {
  wide: { h: .64, ar: .78, cx: .285, cy: .49, show: .89 },
  tablet: { h: .56, ar: .78, cx: .5, cy: .49, show: .9 },
  phone: { h: .5, ar: .58, cx: .5, cy: .44, show: .86 } /* cy: mengikuti alas botol */,
};

export function initHuman(section: HTMLElement, story: Story) {
  const stage = section.querySelector<HTMLElement>('.hm-stage')!;
  const lines = [...stage.querySelectorAll<HTMLElement>('.hm-l')];
  const slot = stage.querySelector<HTMLElement>('.hm-slot')!, words = [...slot.querySelectorAll<HTMLElement>('.hm-w')];
  const photos = [...stage.querySelectorAll<HTMLElement>('.hm-ph')], smears = [...stage.querySelectorAll<HTMLElement>('.hm-sm')];
  const portrait = stage.querySelector<HTMLElement>('.hm-portrait')!, img = portrait.querySelector('img')!, light = portrait.querySelector<HTMLElement>('.hm-light')!;
  const top = portrait.querySelector<HTMLElement>('.hm-top')!, shade = portrait.querySelector<HTMLElement>('.hm-shade')!, ask = portrait.querySelector<HTMLElement>('.hm-ask')!;
  followSheen(ask.querySelector<HTMLElement>('.gcta')!);

  // ---------- gambar dimuat saat formula mulai Maju (± 10 dtk sebelum dipakai) ----------
  let loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    // sumber dulu, supaya browser langsung memilih AVIF dan ukuran yang tepat
    section.querySelectorAll<HTMLSourceElement>('source[data-srcset]').forEach(s => { s.srcset = s.dataset.srcset!; s.removeAttribute('data-srcset'); });
    section.querySelectorAll('img').forEach(i => { i.decode?.().catch(() => { /* gambar tetap tampil begitu siap */ }); });
  }

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phoneMq = matchMedia('(orientation: portrait) and (max-width: 600px)');
  const tallMq = matchMedia('(orientation: portrait)'); // sama dengan human.css
  const kindNow = (): Kind => phoneMq.matches ? 'phone' : tallMq.matches ? 'tablet' : 'wide';
  const planOf = (k: Kind) => PLAN[k === 'wide' ? 'wide' : 'tall'];
  if (still) {
    const m: Moment = { still, pos: 1, full: 1e9, len: 1e9, get unit() { return stage.ownerDocument.documentElement.clientHeight; }, tone: 'dark', load, sync() {},
      show(on) { gsap.to(section, { opacity: on ? 1 : 0, duration: on ? .4 : .2, ease: 'none', overwrite: true }); } };
    story.attach(m);
    hashes(() => story.momentY());
    return { ...m, t: 0 };
  }

  // ---------- ukuran ----------
  const g = { W: 0, H: 0, PH: 0, slotW: 0, wordW: [0, 0, 0, 0], pad: 0, w0: 0, h0: 0, s0: 1, x0: 0, y0: 0, r0: 0, bottle: 0 };
  const height = () => stage.clientHeight; // 100svh: tidak berubah saat bilah browser HP menyusut
  const resized = () => Math.abs(height() - g.H) > .5 || section.clientWidth !== g.W;
  let kind: Kind = kindNow(), P = planOf(kind);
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
      const full = g.W * 2048 / 946, seen = Math.min(1, g.H / full), ask = .765 - (g.H - 122) / full, top = Math.min(1 - seen, Math.max(.03, ask)); // ask: label botol (tinggi foto ≤ .765) di atas tombol ajakan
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
  let tl: gsap.core.Timeline | null = null, len = 0, full = 0;
  /** Lintasan benda: pelan saat katanya terbaca, cepat di antaranya. u = waktu sejak tengah jeda kata. */
  const path = (a: number, b: number, U: number) => { const D = a * U + b * U ** 3; return { D, ease: (p: number) => { const u = (2 * p - 1) * U; return .5 + (a * u + b * u ** 3) / (2 * D); } }; };

  function build() {
    tl?.kill();
    kind = kindNow(); P = planOf(kind);
    measure();
    len = 1 + pinOf(P);
    const step = P.hold + P.roll, mid = (i: number) => 1 + P.hold / 2 + i * step;
    const t = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    // 2. kata bergulir: lembar lama naik keluar, lembar baru naik masuk, lebar pil ikut
    for (let i = 1; i < words.length; i++) {
      const at = 1 + i * P.hold + (i - 1) * P.roll, v = { duration: P.roll, ease: 'power2.inOut' };
      // D-112 L-43: lembar yang tidak aktif visibility: hidden dan jaraknya 110 % (bukan 100 %, yang meninggalkan garis rambut di tepi slot)
      t.set(words[i], { visibility: 'visible' }, at)
        .fromTo(words[i - 1], { yPercent: 0, y: 0 }, { yPercent: -110, ...v, immediateRender: false }, at)
        .fromTo(words[i], { yPercent: 110, y: 0 }, { yPercent: 0, ...v }, at)
        .set(words[i - 1], { visibility: 'hidden' }, at + P.roll)
        // pil melebar lebih dulu dan menyempit belakangan, supaya kata yang masih terlihat tidak terpotong sampingnya
        .to(pill, { w: g.wordW[i] - g.wordW[0], duration: P.roll * .6, ease: 'power2.inOut', onUpdate: fit }, g.wordW[i] > g.wordW[i - 1] ? at : at + P.roll * .4);
    }
    // foto dan olesan lewat dengan kecepatan berbeda
    const fly = (e: HTMLElement, s: Spot, i: number, [a, b]: readonly [number, number]) => {
      const h = e.offsetHeight, sy = s.y!, need = (Math.max(sy, 1 - sy) + .06) * g.H + h * .62; // dari pusat sampai benar-benar di luar layar
      let U = .4; while (a * U + b * U ** 3 < need / g.H && U < 1.4) U += .02;
      const { D, ease } = path(a, b, U), y = sy * g.H - h / 2, r = s.r ?? 0, tilt = r ? 7 : 0, at = Math.max(0, mid(i) - U), duration = 2 * U;
      t.set(e, { visibility: 'visible' }, at).set(e, { visibility: 'hidden' }, at + duration)
        .fromTo(e, { y: y + D * g.H, rotation: r + tilt }, { y: y - D * g.H, rotation: r - tilt, duration, ease }, at);
    };
    /** layar potret: naik lurus dengan laju tetap. at0 = titik saat benda tepat di bawah (side 1) atau di atas (−1) kalimat */
    const pass = (e: HTMLElement, s: Spot, at0: number, side: 1 | -1, o: { min: number; dim: number }) => {
      const r = s.r ?? 0, tilt = r ? 7 : 0, rad = Math.abs(r) * Math.PI / 180;
      const h = (e.offsetHeight * Math.cos(rad) + e.offsetWidth * Math.sin(rad)) / g.H, text = lines[0].parentElement!.offsetHeight / g.H;
      const touch = (text + h) / 2, v = Math.max(o.min, 1.04 * 2 * touch / step); // di belakang kalimat selama 2 × touch ÷ v
      const y0 = .5 + side * (touch + PASS.gap), out = .5 + h / 2 + .06;         // dari tengah layar sampai benar-benar di luar
      const when = (y: number) => at0 + (y0 - y) / v, a = when(.5 + out), z = when(.5 - out), top = -e.offsetHeight / 2;
      t.set(e, { visibility: 'visible' }, Math.max(0, a)).set(e, { visibility: 'hidden' }, z)
        .fromTo(e, { x: 0, y: (.5 + out) * g.H + top, rotation: r + tilt }, { y: (.5 - out) * g.H + top, rotation: r - tilt, duration: z - a }, a)
        .fromTo(e, { opacity: 1 }, { opacity: o.dim, duration: PASS.ease / v, ease: 'sine.inOut' }, when(.5 + touch + PASS.ease))
        .to(e, { opacity: 1, duration: PASS.ease / v, ease: 'sine.inOut' }, when(.5 - touch));
    };
    if (kind === 'wide') {
      gsap.set([...photos, ...smears], { opacity: 1 });
      photos.forEach((e, i) => fly(e, PHOTO.wide[i], i, SPEED.photo));
      smears.forEach((e, i) => fly(e, SMEAR.wide[i], i, SPEED.smear));
    } else {
      // foto di bawah kalimat saat katanya terbaca, lalu lewat di belakangnya selagi kata berganti; olesannya menyusul di sisi
      // seberang (bukan di sisi foto kata sebelumnya). Olesan pertama sudah di atas kalimat saat kalimat muncul.
      photos.forEach((e, i) => pass(e, PHOTO[kind][i], mid(i), 1, PASS.photo));
      smears.forEach((e, i) => pass(e, SMEAR[kind][i], i ? mid(i) + .05 : .98, i ? 1 : -1, PASS.smear));
    }
    // 3. potret naik tepat ke tengah, di depan kalimat
    const r0 = 1 + 4 * P.hold + 3 * P.roll, r1 = r0 + P.rise, g1 = r1 + P.grow;
    t.set(portrait, { visibility: 'visible' }, r0)
      .fromTo(portrait, { y: () => (g.H + g.h0) / 2 + 12 }, { y: 0, duration: P.rise, ease: 'power2.out' }, r0)
      // 4. membesar menjadi selayar penuh
      .fromTo(win, { k: 0 }, { k: 1, duration: P.grow, ease: 'power2.inOut', onUpdate: grow }, r1)
      .fromTo(light, { opacity: 0 }, { opacity: 1, duration: P.grow * .5 }, r1)
      .set(stage.querySelector('.hm-lines'), { visibility: 'hidden' }, g1);
    // 5. berhenti selayar penuh (ajakan terbaca), lalu section berikutnya naik menutupinya
    t.to({}, { duration: len + OVER - g1 }, g1);
    full = g1;
    pill.w = 0; win.k = 0; fit(); grow();
    tl = t;
  }
  build();

  // ---------- muncul dengan waktu (D-103): latar melebur dari cahaya video, kalimat menyusul baris demi baris ----------
  const bg = stage.querySelector('.hm-bg'), back = stage.querySelector('.hm-back');
  const enter = gsap.timeline({ paused: true })
    .fromTo(bg, { opacity: 0 }, { opacity: 1, duration: .5, ease: 'sine.inOut' }, 0)
    .fromTo(lines, { yPercent: 42 }, { yPercent: 0, duration: .85, stagger: .12, ease: 'power3.out' }, .18)
    .fromTo(lines, { opacity: 0 }, { opacity: 1, duration: .5, stagger: .12, ease: 'power1.out' }, .18)
    .fromTo(back, { opacity: 0 }, { opacity: 1, duration: .7, ease: 'power1.inOut' }, .55);
  // ---------- ajakan Ritual Studio (D-104), dengan waktu, hanya selagi potret selayar penuh ----------
  const outro = gsap.timeline({ paused: true })
    .set(ask, { visibility: 'visible' }, .001)
    .fromTo(shade, { opacity: 0 }, { opacity: 1, duration: .6, ease: 'sine.inOut' }, 0)
    .fromTo([...ask.children], { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .7, stagger: .12, ease: 'power3.out' }, .25);
  // Navbar (D-073, diukur): gelap di atas cahaya tipis selama potret membesar, putih di atas gradasi gelap saat selayar penuh,
  // gelap lagi sebelum gradasi Collection mencapai navbar. Ditukar dengan waktu, jadi tidak ada keadaan setengah jalan yang menetap.
  const swap = gsap.timeline({ paused: true }).fromTo(top, { opacity: 0 }, { opacity: 1, duration: .45, ease: 'none' }, 0).fromTo(light.firstElementChild, { opacity: 1 }, { opacity: 0, duration: .45, ease: 'none' }, 0);
  let asked = false;
  function ending(t: number) {
    const on = lit && t >= full - .015 && t < len + 1.08; // 1.08: gradasi Collection baru sampai di navbar, ajakan sudah tertutup
    if (on === asked) return;
    asked = on;
    if (on) { outro.timeScale(1).play(); swap.play(); } else { outro.timeScale(2.6).reverse(); swap.reverse(); }
  }

  // ---------- scroll ----------
  let pos = 1, live = false, lit = false, keep: number | null = null; // keep = titik cerita yang dipertahankan selama ukuran layar berubah
  // titik 1 dan satuan scroll dipegang story.ts: titik 1 = letak scroll saat kalimat muncul
  const at = (y: number) => Math.min(len + OVER, Math.max(1, 1 + (y - story.momentY()) / g.H));
  const posOf = (t: number) => story.momentY() + (t - 1) * g.H;
  const head = { t: 1 };
  const render = () => { tl!.time(head.t); ending(head.t); };
  const jump = (t: number) => { gsap.killTweensOf(head); head.t = t; render(); };
  const follow = (t: number) => gsap.to(head, { t, duration: .4, ease: 'power3', overwrite: true, onUpdate: render }); // = scrub .4
  const place = () => { if (!lit || keep !== null || resized()) return; const t = at(scrollY); if (t !== pos) { pos = t; follow(t); } };
  const scrub = ScrollTrigger.create({ trigger: section, start: 'top top', end: 'bottom top', onUpdate: place, onLeave: place, onLeaveBack: place });
  const moment: Moment = {
    still, get pos() { return pos; }, get full() { return full; }, get len() { return len; }, get unit() { return g.H; },
    get tone(): Tone { return asked ? 'light' : 'dark'; }, load, sync: place,
    show(on) {
      lit = on; live = on; section.classList.toggle('live', live);
      if (on) {
        load();
        pos = at(scrollY); jump(pos);
        // sudah jauh (tautan, muat ulang, satu dorongan panjang): langsung utuh
        if (pos > 1.6) enter.progress(1); else enter.timeScale(pos > 1 ? 1.35 : 1).play();
      } else {
        const far = pos > 1.2;
        pos = 1; jump(1);
        if (far) enter.progress(0).pause(); else enter.timeScale(2.2).reverse();
      }
    },
  };
  story.attach(moment);

  // ukuran layar berubah: geometri dibangun ulang, lalu pembaca dikembalikan ke titik cerita yang sama
  ScrollTrigger.addEventListener('refreshInit', () => {
    const t = tl!.time();
    if (resized() && lit && pos > 1) { keep = pos; story.anchor(); }
    build(); // ukuran sama: fon baru siap, hanya lebar kata yang bisa berubah
    tl!.time(t);
  });
  ScrollTrigger.addEventListener('refresh', () => {
    if (keep !== null && keep < len + OVER) {
      const to = () => scrollTo({ top: posOf(pos), behavior: 'instant' });
      pos = keep; to(); requestAnimationFrame(() => { to(); requestAnimationFrame(() => { keep = null; }); });
    } else { keep = null; pos = lit ? at(scrollY) : 1; }
    jump(pos); fit(); grow();
  });

  hashes(() => { story.anchor(); return posOf(1); });

  return { still, scrub, posOf, enter, outro, get lit() { return lit; }, get plan() { return P; }, words: WORDS.map(w => w.id), get t() { return tl!.time(); }, get pos() { return pos; }, get len() { return len; }, get full() { return full; }, get kind() { return kind; }, covered: () => tl!.time() > 1 + 4 * P.hold + 3 * P.roll };
}

/** tautan #human: kalimat utuh dengan kata pertama. home = letak scroll-nya */
function hashes(home: () => number) {
  const go = (smooth: boolean) => scrollTo({ top: home(), behavior: smooth ? 'smooth' : 'instant' });
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a[href="#human"]');
    if (a) { e.preventDefault(); go(!matchMedia('(prefers-reduced-motion: reduce)').matches); history.replaceState(null, '', '#human'); }
  });
  if (!reloaded() && location.hash === '#human') requestAnimationFrame(() => go(false));
  // section sesudah pin: browser menghitung letaknya sebelum pin dipasang, jadi diulang sekali
  if (!reloaded() && location.hash === '#collection') requestAnimationFrame(() => document.getElementById('collection')?.scrollIntoView({ behavior: 'instant' }));
}
