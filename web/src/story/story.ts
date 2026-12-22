// Hero → About → One line formula dalam satu panggung yang di-pin ScrollTrigger (plan.ts = peta scroll).
// About (D-071): judul membelah (desktop kiri-kanan, HP atas-bawah), portal lingkaran melebar menutup layar (clip-path); di-scrub.
// D-074: timeline dimulai di Hero. Hero lengket di bawah panggung (story.css .hs) dan berubah di tempat menjadi About:
// produk 3D, dok, "+" dan CTA turun keluar (leave, di bawah), judul Hero lebur ke judul About, ring Hero pindah dan
// mengecil menjadi ring About (satu elemen ring; tidak ada ring kedua), cahaya Hero lebur ke Warm Ivory (.hero-fade).
// Formula (D-092): empat video yang berjalan sendiri (video.ts). Scroll hanya menyatakan niat: dorongan baru ke bawah sesudah
// portal penuh = Maju, dorongan ke atas = kembali ke state diam (gesture.ts membedakannya dari inersia).
// Cadangan (prefers-reduced-motion, Save-Data, video gagal, autoplay ditolak): gambar diam produk berdiri, lalu cahaya putih
// dengan fade; reduced motion juga mengganti gerak judul dan portal dengan fade.
// Gerak hanya transform, opacity, dan clip-path. Geometri desktop dari Figma 1440×778 (story.css).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO, ABOUT, F0, FORMULA, PLAY_AT, TOTAL, reloaded } from './plan';
import { createFormulaVideo } from './video';
import { trackGestures } from './gesture';
import { createFormulaModal } from './modal';
import type { FormulaId } from './data';
import { navToneAt, type Tone } from './navtone';
import { DESKTOP_MQ } from '../hero/glow';
import { ABOUT_K } from '../markup/hero';
import { quiet, TOUCH } from '../quiet';

gsap.registerPlugin(ScrollTrigger);

/** Figma 40007401:1629 (1440×778): tepi kanan kata kiri dan tepi kiri kata kanan setelah membelah */
const SPLIT_L = [233, 295, 286], SPLIT_R = [1155, 1158, 1147];
/** tautan yang menuju state diam formula: The ritual dan CTA Hero "Meet the …" */
const IDLE_HASH = ['#boxes', '#cleanse', '#prep', '#treat', '#moisturize'];
/** D-112 L-41: tautan produk membuka modal "Inside the formula" milik produknya sesudah halaman sampai di state diam */
const OPEN_HASH: Record<string, FormulaId> = { '#cleanse': 'cleanser', '#prep': 'toner', '#treat': 'serum', '#moisturize': 'moisturizer' };

/** Human moment (human.ts): panggungnya menempel di atas panggung ini sejak portal penuh dan baru tampil saat cahaya tercapai */
export interface Moment {
  readonly still: boolean;
  /** titik cerita yang ditunjukkan scroll (1 = kalimat baru muncul), titik potret selayar penuh, dan akhir pin */
  readonly pos: number; readonly full: number; readonly len: number;
  /** tinggi panggungnya = satuan scroll-nya */
  readonly unit: number;
  readonly tone: Tone;
  load(): void;
  /** latarnya sudah menutup layar penuh */
  readonly solid?: boolean;
  show(on: boolean): void;
  /** letak scroll atau jangkarnya berubah */
  sync(): void;
}

export interface StoryHooks {
  navTone(tone: Tone | null): void;
  /** D-072: true = Hero (tema pilihan pengguna), false = About dan seterusnya (terang) */
  theme(inHero: boolean): void;
}

export function initStory(story: HTMLElement, hero: HTMLElement, hooks: StoryHooks) {
  const stage = story.querySelector<HTMLElement>('.story-stage')!;
  const media = stage.querySelector<HTMLElement>('.f-media')!;
  const title = stage.querySelector<HTMLElement>('.about-h')!;
  // D-074: ring Hero yang sama menjadi ring About
  const ringEl = hero.querySelector<HTMLElement>('.ring-move')!;
  const ringH = hero.querySelector<HTMLElement>('.ring-h')!, ringA = hero.querySelector<HTMLElement>('.ring-a')!;
  const heroFade = hero.querySelector<HTMLElement>('.hero-fade')!;
  const heroPanel = hero.querySelector<HTMLElement>('.hero-panel')!, dock = hero.querySelector<HTMLElement>('.dock')!;
  const lefts = [...stage.querySelectorAll<HTMLElement>('.al')], rights = [...stage.querySelectorAll<HTMLElement>('.aright')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const desk = () => matchMedia(DESKTOP_MQ).matches;

  // ---------- geometri ----------
  const g = { W: 0, H: 0, u: 1, cx: 0, cy: 0, R: 0, Rfull: 0, Rcorner: 0, ringY: 0, ringK: 1, drop: 0 };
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
    // D-112 L-40: Rcorner = jarak titik pusat portal (g.cx, g.cy) ke sudut terjauh media + buffer 2 px; radius akhir tween 4,5 % lebih besar,
    // jadi lingkaran sudah menutup sudut (dan clip-path dilepas) pada progress ≈ 0,97, bukan baru di ujung (ease power2.in)
    g.Rcorner = Math.hypot(Math.max(g.cx, W - g.cx), Math.max(g.cy, media.clientHeight - g.cy)) + 2;
    g.Rfull = g.Rcorner * 1.045 + 8;
    modal.layout();
  }

  // ---------- video (atau gambar diam) ----------
  const video = createFormulaVideo(media, { still: reduce ? 'reduced motion' : saveData ? 'save-data' : new URLSearchParams(location.search).get('video') === 'still' ? 'still' : null }, {
    onFail: (why) => { story.dataset.fallback = why; },
    onPhase: (p) => { story.dataset.phase = p; },
  });
  if (video.fallback) story.dataset.fallback = video.fallback;

  // ---------- pembuka formula dan modal (D-093) ----------
  const modal = createFormulaModal(stage, media, {
    // dorongan yang masih tersisa dari dalam modal bukan niat untuk maju
    onClose: () => { seenId = gesture.id; run = 0; },
  });

  // ---------- timeline utama (satuan = tinggi layar) ----------
  const portal = { r: 0 };
  const clip = () => { media.style.clipPath = portal.r >= g.Rcorner ? 'none' : `circle(${portal.r.toFixed(1)}px at ${g.cx}px ${g.cy.toFixed(1)}px)`; };
  const splitX = (side: 'l' | 'r', i: number) => {
    const w = (side === 'l' ? lefts : rights)[i];
    const edge = side === 'l' ? w.offsetLeft + w.offsetWidth : w.offsetLeft;
    const X = (side === 'l' ? SPLIT_L : SPLIT_R)[i];
    return g.W / 2 + (X - 720) * g.u - edge;
  };
  // HP: blok kiri naik, blok kanan turun, sampai berjarak dari portal
  const splitY = () => title.offsetHeight / 2 + g.R + 14 * g.u;

  // Isi Hero yang pergi. D-120: ditulis langsung di elemennya; lewat variabel CSS di .hero seluruh isi Hero dihitung ulang tiap frame.
  const leave = { y: 0, o: 1, ty: 0 }, falling = [...hero.querySelectorAll<HTMLElement>('.bottles, .dock, .hot, .lead, .detail, .cta-hp')];
  const drop = () => { const v = leave.y ? `0 ${leave.y.toFixed(2)}px` : ''; falling.forEach(e => { e.style.translate = v; }); };
  const fadeH1 = () => { const e = hero.querySelector<HTMLElement>('.h1')!.style, on = leave.o < 1; e.filter = on ? `opacity(${leave.o.toFixed(3)})` : ''; e.translate = on ? `0 ${leave.ty.toFixed(2)}px` : ''; };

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
    tl.fromTo(leave, { y: 0 }, { y: () => g.drop, duration: span(HERO.out), ease: 'power2.in', onUpdate: drop }, HERO.out[0])
      .fromTo(leave, { o: 1, ty: 0 }, { o: 0, ty: () => -28 * g.u, duration: span(HERO.textOut), ease: 'power1.in', onUpdate: fadeH1 }, HERO.textOut[0])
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
  let s = 0, tone: Tone | null = null, inHero = true, away = false, gone = false, moving = false;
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
  tl.eventCallback('onUpdate', () => { s = tl.time(); heroState(); });

  let oldH = 0, hold = 0, iw = innerWidth;
  let want: { hash: string; trigger: HTMLElement | null; from: number | null; t0: number } | null = null; // D-112 L-41: modal yang menunggu halaman sampai
  const posAt = (top: number) => (top - st0) / g.H;
  let st0 = 0; // = st.start
  /** D-120: nilai awal semua gerak (membaca gaya dan tata letak) dihitung selagi Hero diam, bukan di frame pertama scroll */
  let priming = false;
  function prime() {
    if (priming) return; priming = true;
    void quiet(300, () => document.documentElement.classList.contains('intro-on')).then(() => { priming = false; if (scrollY < 2 && tl.time() < .001) { const t = tl.time(); tl.time(TOTAL, true).time(t, true); drop(); fadeH1(); clip(); } });
  }
  const st = ScrollTrigger.create({
    trigger: story, start: 'top top', end: () => `+=${TOTAL * stage.clientHeight}`,
    pin: true, scrub: reduce ? true : .4, animation: tl, invalidateOnRefresh: true, anticipatePin: 1,
    onRefreshInit: () => { gsap.set([...lefts, ...rights], { x: 0, y: 0 }); },
    onRefresh: (self) => { st0 = self.start; iw = innerWidth; measure(); clip(); heroState(); keepPlace(); prime(); },
  });
  measure(); clip();

  // ---------- niat pengguna di formula (D-092) ----------
  // pos = letak scroll sebenarnya dalam tinggi layar (s tertinggal sedikit karena scrub). Semua jarak dihitung dari F0.
  const gesture = trackGestures();
  let y = scrollY, pos = 0, seenId = 0, run = 0, vel = 0, quietY = -1;
  // D-103: Human moment muncul dengan waktu begitu cahaya tercapai, di mana pun letak scroll saat itu. base = letak itu (dari F0):
  // dorongan berikutnya langsung menggerakkan Human moment. Sesudah pengguna berhenti, letak scroll disamakan lagi (settle).
  const WHITE = FORMULA.restWhite;
  let moment: Moment | null = null, lit = false, base: number = WHITE;
  const posOf = (u: number) => st0 + u * g.H;
  /** memindahkan letak scroll selagi panggung di-pin dan tidak ada masukan: gambar di layar tidak berubah sama sekali */
  function moveTo(u: number) {
    quietY = Math.round(posOf(u)); scrollTo({ top: quietY, behavior: 'instant' }); y = scrollY; pos = posAt(y); run = 0; vel = 0;
  }
  function onScroll() {
    const dy = scrollY - y, now = posAt(scrollY);
    y = scrollY;
    if (Math.abs(y - quietY) < 2) { pos = now; return; } // pindahan sendiri, bukan pengguna
    if (modal.open) { moveTo(pos); return; } // wheel, sentuhan, dan tombol sudah ditahan modal.ts; ini sisanya (scrollbar)
    quietY = -1;
    if (!dy || performance.now() < hold || stage.clientHeight !== g.H || innerWidth !== iw) return; // ukuran layar baru berubah: tunggu keepPlace
    gesture.scrolled(dy);
    vel += (dy / g.H) * 6; // dihaluskan di tick (± 1/6 dtk)
    pos = now;
    const f = pos - F0;
    if (f < 0 || f > (lit ? base : WHITE)) { run = 0; if (f < 0) { seenId = gesture.id; video.set('diam'); } else video.set('maju'); return; }
    if (dy > 0) {
      // portal belum penuh di layar: dorongan ini masih dorongan yang membukanya
      if (s < F0 - .02 && f < FORMULA.force) { seenId = gesture.id; return; }
      if (video.want === 'maju') { run = 0; return; }
      if (gesture.id !== seenId || f >= FORMULA.force) { run = Math.max(0, run) + dy; if (run >= 6) { video.set('maju'); run = 0; } }
    } else {
      if (video.want === 'diam') { run = 0; return; }
      run = Math.min(0, run) + dy;
      if (run <= -24) { video.set('diam'); seenId = gesture.id; run = 0; }
    }
  }
  addEventListener('scroll', onScroll, { passive: true });
  // halaman dimuat ulang di tengah section: letak scroll mungkin sudah dipulihkan browser
  pos = posAt(y); if (pos - F0 >= FORMULA.force) video.set('maju');

  /** menyamakan letak scroll dengan titik cerita Human moment yang sedang tampil: gambar di layar tidak berubah */
  function settle() {
    const m = moment!, start = posOf(F0 + WHITE), there = 1 + (y - start) / m.unit;
    if (base === WHITE && pos - F0 >= WHITE - 1 / g.H) return;
    const t = Math.min(m.pos, m.len);
    base = WHITE;
    if (there < m.full) moveTo(posAt(start + (t - 1) * m.unit)); // di potret penuh gambarnya diam, jadi cukup jangkarnya
    m.sync();
  }
  function momentState(f: number) {
    const m = moment;
    if (!m) return;
    if (video.want === 'maju') m.load();
    const white = video.want === 'maju' && f > 0 && (video.phase === 'putih' || video.soon() <= FORMULA.melt || f >= FORMULA.white);
    // reduced motion: Human moment halaman biasa yang tepi atasnya tepat di WHITE; letaknya disamakan selagi masih putih
    if (m.still && white && video.phase === 'putih' && f < WHITE && !lit && gesture.idle() > 120) { moveTo(F0 + WHITE); f = WHITE; }
    const on = white && (!m.still || f >= WHITE - .05);
    if (on !== lit) { lit = on; base = on && !m.still && f < FORMULA.white ? f : WHITE; m.show(on); }
    // D-120: di HP lapisan video (4 pendekode, 3 gambar selayar) dilepas selama latar Human moment menutupnya penuh
    if (TOUCH && !m.still) { const v = lit && m.solid ? 'hidden' : ''; if (media.style.visibility !== v) media.style.visibility = v; }
    if (lit && !m.still && !modal.open && (m.pos >= m.full || (gesture.idle() > 300 && Math.abs(vel) < .05))) settle();
  }

  let was = performance.now(), warmed = false, due: (() => void) | null = null;
  gsap.ticker.add(() => {
    const now = performance.now(), dt = Math.min(.1, (now - was) / 1000); was = now;
    vel *= Math.exp(-6 * dt);
    // halaman dibuka lewat tautan atau dimuat ulang di bawah cerita: refresh ScrollTrigger memajukan timeline tanpa onUpdate,
    // jadi s disamakan di sini (D-072: sakelar mode gelap dan Hero ikut keadaan sebenarnya)
    if (tl.time() !== s) { s = tl.time(); heroState(); }
    if (s >= PLAY_AT) video.open();
    else if (s <= ABOUT.portal[0] + .01 && pos < PLAY_AT) video.reset(); // portal tertutup penuh: Masuk diulang saat dibuka lagi (pos: refresh ScrollTrigger memutar s ke 0 sesaat)
    const f = pos - F0;
    // muat malas: begitu pengguna mulai meninggalkan Hero. D-120: di jeda scroll pertama, paling lambat sebelum portal muncul
    if (!warmed && pos > .02 && f < FORMULA.len + 1) { warmed = true; void Promise.race([quiet(120), new Promise<void>(r => { due = r; })]).then(async () => { video.load(); await quiet(120); modal.warm(); }); }
    if (due && s > ABOUT.portal[0] - .35) { due(); due = null; }
    video.active(!document.hidden && !document.documentElement.classList.contains('studio-on') && s > ABOUT.portal[0] && f < FORMULA.len + 1); // studio-on: Ritual Studio menutup layar (D-105)
    if (f > 0) {
      if (video.want === 'maju' && f > FORMULA.white) video.force();
      else if (video.want === 'diam' && f < FORMULA.idle) video.force();
      // terus di-scroll: percepat supaya keadaan akhir tiba sebelum pengguna sampai di batasnya
      const left = video.left();
      if (left) {
        const room = video.want === 'maju' ? FORMULA.white - .3 - f : f - FORMULA.idle;
        let r = vel * (video.want === 'maju' ? 1 : -1) > .12 ? left / Math.max(.05, room / Math.abs(vel)) : 1;
        if (video.phase === 'masuk') r = video.want === 'maju' ? Math.max(1.6, left / .8) : 1; // produk berdiri dulu, lalu Maju
        video.rate(r);
      }
      // pengguna berhenti: letak scroll disamakan dengan keadaan video, jadi dorongan berikutnya langsung berarti (tidak ada
      // jarak kosong di putih, naik dari diam langsung menutup portal, dan berbalik di tengah Maju punya ruang untuk mundur)
      if (!lit && !modal.open && gesture.idle() > 300 && f < WHITE + .3 && Math.abs(vel) < .05 && !video.busy) {
        const to = FORMULA.restIdle + (FORMULA.restWhite - FORMULA.restIdle) * video.along();
        if (Math.abs(f - to) > (video.phase === 'maju' || video.phase === 'mundur' ? .4 : .05) && (f > to || video.want === 'maju' || video.phase === 'mundur')) moveTo(F0 + to);
      }
    }
    video.step();
    momentState(pos - F0); // bukan f: letak scroll bisa baru saja disamakan di frame ini
    const ph = video.phase;
    modal.update(video.want === 'diam' && s >= F0 - .02 && media.style.clipPath === 'none' && (ph === 'masuk' || ph === 'putaran'), ph === 'masuk' ? video.time() : null);
    if (want) tryOpen();
    // navbar (D-073): di atas video mengikuti nada hasil ukur (navtone.ts); di atas latar terang About tetap gelap
    const nt = lit ? moment!.tone : s >= F0 - .05 && f < FORMULA.len ? navToneAt(video.phase, video.time()) : null;
    if (nt !== tone) { tone = nt; hooks.navTone(nt); }
  });

  /** ukuran layar berubah (jendela, orientasi): tetap di keadaan formula yang sama, karena tinggi layar = satuan scroll */
  function keepPlace() {
    if (g.H === oldH) return;
    const first = !oldH;
    oldH = g.H;
    if (first) return; // dipanggil sekali saat ScrollTrigger dibuat
    const f = pos - F0;
    if (f < 0 || (lit ? moment!.still || moment!.pos > 1 : f > WHITE)) return; // Human moment menjaga letaknya sendiri
    hold = performance.now() + 400; // scroll yang digeser browser dan ScrollTrigger sesudah ini bukan dari pengguna
    const to = () => moveTo(F0 + (video.want === 'maju' ? FORMULA.restWhite : FORMULA.restIdle));
    to(); requestAnimationFrame(to);
  }

  // ---------- tautan hash: About, The ritual, dan CTA Hero "Meet the …" ----------
  // #top (Hero) sticky: di bawah cerita, browser mengira letaknya di ujung cerita, jadi puncak disebut di sini (D-108)
  const HASH: Record<string, number> = { '#about': (ABOUT.split[1] + ABOUT.portal[1]) / 2, '#top': 0 };
  IDLE_HASH.forEach(h => { HASH[h] = F0 + FORMULA.restIdle; });
  const go = (hash: string, smooth = true) => {
    if (!(hash in HASH)) return false;
    scrollTo({ top: posOf(HASH[hash]), behavior: smooth && !reduce ? 'smooth' : 'auto' });
    return true;
  };
  // D-112 L-41: tautan produk (Meet the …, Read the chapter → See detail, Cleanse/Prep/Treat/Moisturize di footer, /#treat langsung) menggulir ke state diam,
  // lalu membuka modal produk itu. Modal hanya hidup di panggung formula (menempel, memakai potongan videonya), jadi ini pilihan kedua brief:
  // gulir ke sana lalu buka. Sesudah modal tertutup, letak scroll awal dipulihkan dan fokus kembali ke pemicunya.
  const still = { y: -1, t: 0 };
  function tryOpen() {
    const w = want!;
    if (performance.now() - w.t0 > 7000) { want = null; return; }
    // tunggu gulir berhenti (≥ 250 ms) di state diam; posisi persisnya bergeser sedikit menurut fase video (restIdle + along), jadi tidak dibandingkan
    if (scrollY !== still.y) { still.y = scrollY; still.t = performance.now(); }
    if (!modal.ready || performance.now() - still.t < 250) return;
    want = null;
    modal.openFor(OPEN_HASH[w.hash], () => {
      if (w.from !== null && Math.abs(scrollY - w.from) > 4) { hold = performance.now() + 400; scrollTo({ top: w.from, behavior: 'instant' }); }
      // hero.inert (a === away) baru diperbarui di frame berikutnya, jadi fokus dicoba beberapa frame sampai pemicunya bisa menerimanya
      const t = w.trigger; let n = 0;
      // pemicu di panel yang menutup sendiri saat tautannya dipilih (Meet the … di panel "+" Hero): fokus ke tombol yang mengendalikan panel itu
      const owner = t?.closest<HTMLElement>('[id]'), fallback = owner ? document.querySelector<HTMLElement>(`[aria-controls="${owner.id}"]`) : null;
      const refocus = () => { t!.focus({ preventScroll: true }); if (document.activeElement !== t) { if (++n < 12) requestAnimationFrame(refocus); else fallback?.focus({ preventScroll: true }); } };
      if (t) refocus();
    });
  }
  const cancelWant = () => { want = null; };
  addEventListener('wheel', cancelWant, { passive: true }); addEventListener('touchstart', cancelWant, { passive: true }); addEventListener('keydown', cancelWant);
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.('a[href^="#"]') as HTMLAnchorElement | null;
    const h = a?.getAttribute('href') ?? '';
    const from = scrollY;
    if (a && go(h)) {
      e.preventDefault(); history.replaceState(null, '', h);
      want = h in OPEN_HASH ? { hash: h, trigger: a, from, t0: performance.now() } : null;
    }
  });
  // muat ulang: browser mengembalikan letak scroll terakhir, jadi tautan lama di alamat tidak dijalankan lagi (D-103)
  if (!reloaded() && location.hash in HASH) requestAnimationFrame(() => { go(location.hash, false); if (location.hash in OPEN_HASH) want = { hash: location.hash, trigger: null, from: null, t0: performance.now() }; });

  // fon dimuat: lebar kata berubah, posisi belah dihitung ulang
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  return { st, tl, get s() { return s; }, get pos() { return pos; }, total: TOTAL, f0: F0, posOf, video, modal,
    /** D-103 */
    attach(m: Moment) { moment = m; },
    get lit() { return lit; },
    /** letak scroll titik 1 Human moment; anchor = kembali ke letak tetapnya */
    momentY: () => posOf(F0 + base), anchor() { base = WHITE; },
  };
}
export type Story = ReturnType<typeof initStory>;
