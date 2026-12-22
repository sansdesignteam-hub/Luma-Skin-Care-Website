// D-108: Collection → penutup karton → footer (Prototype v3, updateOutro). Satu panggung menempel; p = 0 saat tepi atasnya di puncak
// layar, 1 di ujung halaman. Satu titik cerita yang dihaluskan (head, seperti Human moment) menggerakkan DOM dan 3D bersama:
//   .10–.24 kartu pergi, produk turun ke atas kartonnya    .13–.24 karton naik       .29 + .07k  botol k masuk, lalu tutupnya menutup
//   .585–.655 "Back to the ritual."    .62–.80 karton berputar ke satu arah dan merapat menjadi satu barisan (D-119)
//   .86–.97 barisan naik, judul pergi, isi footer masuk bersamaan
// Kamera: 7° di kartu (tampak depan modal), 30° selama karton terbuka supaya bagian dalamnya terlihat, 9° di barisan (D-119 L-39).
// 3D (public/hero3d/set3d.js) menggambar keempat pasang dalam satu kanvas, hanya bila ada yang berubah. Selama 3D belum siap, atau tidak
// ada (Save-Data, tanpa WebGL, terlalu lambat, konteks hilang), gambar diam di kartu dan karton tertutup memainkan cerita yang sama.
// Tanpa pin (reduced motion, layar sangat pendek): hanya kartu yang dipasang di sini; sisanya CSS.
import { gsap } from 'gsap';
import { BASE, SLOW, gate, verdict } from '../hero/gate3d';
import type { FormulaId } from '../story/data';
import { quiet, TOUCH } from '../quiet';
import { BOX, FOOT, ITEMS, LINE, PIN_MQ, ROW_MQ } from './data';

interface Product { x?: number; y?: number; yaw?: number; rx?: number; rz?: number }
interface Pass { id: FormulaId; x: number; y: number; k: number; sx?: number; az?: number; el?: number; product?: Product | null; carton?: { open: number } | null }
interface Set3D {
  ready: Promise<Set3D>; size(w: number, h: number, ratio: number): void; draw(list: Pass[]): void;
  project(x: number, y: number, az: number, el: number): [number, number];
  info(id: FormulaId): { h: number; w: number; box: number; seat: [number, number, number]; spare: [number, number] };
  slosh(id: FormulaId, dt: number, pose: Product): boolean; calm(id: FormulaId): void; bench(n?: number): number; dispose(): void;
}
type Quality = { pixelRatio: number; antialias: boolean };
interface Module { createSet(o: { canvas: HTMLCanvasElement; assets: string; light: string; cartons: string; quality: Quality; pause(): Promise<void>; onLost(): void }): Set3D; QUALITY: Record<'desktop' | 'phone' | 'low', Quality> }

const cl = (v: number) => Math.max(0, Math.min(1, v));
/** naik halus 0 → 1 di antara a dan b */
const R = (p: number, a: number, b: number) => { const t = cl((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const L = (a: number, b: number, t: number) => a + (b - a) * t;
const RAD = Math.PI / 180;

/** kamera (derajat): kartu, karton terbuka, barisan akhir (sama dengan gambar diamnya, scripts/d108-stills.mjs) */
const EL = 7, AZ = 14, EL_OPEN = 30;
/** karton, meter: lebar, dalam, tinggi; span = lebar gambar dengan kedua flap terbuka */
const SIZE: Record<FormulaId, [number, number, number, number]> = { cleanser: [.058, .054, .165, .111], toner: [.058, .054, .168, .111], serum: [.044, .042, .125, .083], moisturizer: [.082, .078, .076, .153] };
/** botol menunggu di atas karton setinggi ini × dalamnya karton: logo dan teks di balik tutup tetap terbaca penuh (D-119 L-39) */
const above = (id: FormulaId) => SIZE[id][1] * 1.42;
/** botol k mulai masuk */
const from = (k: number) => .29 + k * .07;

/** Barisan akhir: empat karton di satu alas, sisi depannya sebidang, dilihat dari LINE. Titik alas tiap karton dan tepi kiri-kanan, meter. */
function lineup(gap: number) {
  const a = LINE.az * RAD, C = Math.cos(a), S = Math.sin(a), up = Math.sin(LINE.el * RAD); let X = 0, lo = 9, hi = -9;
  const at = ITEMS.map(({ id }) => {
    const [w, d] = SIZE[id], x = (X + w / 2) * C + d / 2 * S, half = (w * C + d * Math.abs(S)) / 2;
    const y = (d / 2 * C - (X + w / 2) * S) * up; X += w + gap; lo = Math.min(lo, x - half); hi = Math.max(hi, x + half);
    return { x, y };
  });
  const low = Math.min(...at.map(q => q.y)); return { at: at.map(q => ({ x: q.x - (lo + hi) / 2, y: q.y - low })), w: hi - lo };
}

export function createOutro(section: HTMLElement) {
  const $ = <T extends HTMLElement>(q: string) => section.querySelector<T>(q)!, $$ = <T extends HTMLElement>(q: string) => [...section.querySelectorAll<T>(q)];
  const stage = $('.ot-stage'), col = $('.ot-col'), row = $('.ot-row'), fin = $('.ot-fin'), foot = $('.ot-foot'), wash = $('.ot-wash'), floor = $('.ot-floor'), see = $('.ot-see'), dots = $$<HTMLButtonElement>('.ot-dots button');
  const pinMq = matchMedia(PIN_MQ), rowMq = matchMedia(ROW_MQ), reduce = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover: hover) and (pointer: fine)');
  const pinned = () => pinMq.matches && !section.classList.contains('flow');
  const cards = ITEMS.map((it, k) => {
    const el = $$('.cc')[k], q = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
    return { it, k, el, btn: q<HTMLButtonElement>('.cc-btn'), turn: q('.cc-turn'), back: q('.cc-back'), box: $$('.ot-box')[k], flip: { f: 0, g: 0 }, hover: 0, mx: 0, my: 0, spinTo: 0, lift: 0, rx: 0, rz: 0, ry: 0, spin: 0, moving: false,
      /** lengkung di panggung (baris belum digeser) */ ax: 0, ay: 0, aw: 0, ah: 0 };
  });

  // ---------- gambar tekstur hover: diunduh sekali, hanya untuk penunjuk yang bisa melayang ----------
  let warm = false;
  function textures() { if (warm || !fine.matches) return; warm = true; $$<HTMLSourceElement>('source[data-srcset]').forEach(s => { s.srcset = s.dataset.srcset!; }); $$<HTMLImageElement>('img[data-src]').forEach(i => { i.src = i.dataset.src!; }); }

  // ---------- kartu ----------
  let open = -1;
  function flip(k: number) {
    if (k === open) return;
    open = k;
    cards.forEach((c, i) => {
      const on = i === k;
      if (c.el.classList.contains('open') === on) return;
      if (!on && c.back.contains(document.activeElement)) c.btn.focus({ preventScroll: true });
      c.el.classList.toggle('open', on); c.el.classList.add('turning');
      c.btn.setAttribute('aria-expanded', String(on)); c.back.inert = !on;
      const quick = reduce.matches;
      const show = () => { c.el.style.setProperty('--f', c.flip.f.toFixed(4)); c.el.style.setProperty('--g', c.flip.g.toFixed(3)); wake(); };
      gsap.to(c.flip, { f: on ? 1 : 0, duration: quick ? 0 : .9, ease: 'power2.inOut', overwrite: 'auto', onUpdate: show, onComplete: () => { show(); if (!on) c.el.classList.remove('turning'); } });
      gsap.to(c.flip, { g: on ? 1 : 0, duration: quick ? 0 : on ? .45 : .2, delay: quick || !on ? 0 : .5, ease: 'power1.out', overwrite: 'auto', onUpdate: show });
    });
    if (k >= 0) see.classList.remove('on');
  }
  cards.forEach((c) => {
    c.el.addEventListener('click', (e) => {
      const t = e.target as Element;
      if (t.closest('.cc-back a')) { requestAnimationFrame(() => flip(-1)); return; }
      if (getSelection()?.toString() && t.closest('.cc-back')) return; // menyorot teks bukan klik menutup
      flip(open === c.k ? -1 : c.k);
    });
    c.el.addEventListener('pointerenter', (e) => enter(c, e));
    c.el.addEventListener('pointermove', (e) => { if (!c.hover) { enter(c, e); return; } const r = c.turn.getBoundingClientRect(); c.mx = L(-1, 1, cl((e.clientX - r.left) / r.width)); c.my = L(-1, 1, cl((e.clientY - r.top) / r.height)); wake(); });
    c.el.addEventListener('pointerleave', () => leave(c));
  });
  // D-112 L-29: hover dibuka dari pointerenter saja, dan pointerenter yang jatuh selagi section belum diam (free() salah: kursor diam,
  // kartu yang datang saat scroll berhenti) dibuang tanpa dicoba lagi, jadi kartu itu tak pernah mendapat tekstur dan "See detail" sampai
  // kursor keluar dan masuk lagi. Sekarang: pointermove yang masuk kartu, dan tiap frame render, mencoba lagi dari letak kursor terakhir.
  function enter(c: (typeof cards)[number], e: { pointerType: string; clientX: number; clientY: number }) {
    if (c.hover || !fine.matches || e.pointerType !== 'mouse' || !free()) return;
    c.hover = 1; c.spinTo += 360; c.el.classList.add('hov'); follow.over(c.k, e as PointerEvent); wake();
  }
  function leave(c: (typeof cards)[number]) { if (!c.hover) return; c.hover = c.mx = c.my = 0; c.el.classList.remove('hov'); follow.out(c.k); wake(); }
  const ptr = { on: false, x: 0, y: 0 };
  document.addEventListener('pointermove', (e) => { ptr.on = e.pointerType === 'mouse'; ptr.x = e.clientX; ptr.y = e.clientY; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { ptr.on = false; });
  /** kartu di bawah kursor terakhir menjadi kartu yang di-hover (dan sisanya tidak), walau kursor tidak bergerak */
  function rehover() {
    if (!ptr.on || !fine.matches || !free()) return;
    const hit = document.elementFromPoint(ptr.x, ptr.y)?.closest('.cc') ?? null;
    for (const c of cards) {
      if (c.el === hit) enter(c, { pointerType: 'mouse', clientX: ptr.x, clientY: ptr.y });
      else leave(c);
    }
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open >= 0) flip(-1); });
  document.addEventListener('click', (e) => { if (open >= 0 && !(e.target as Element).closest?.('.cc')) flip(-1); });


  // ---------- "See detail" mengikuti penunjuk ----------
  const follow = (() => {
    let on = -1, x = 0, y = 0, tx = 0, ty = 0;
    const at = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; };
    stage.addEventListener('pointermove', (e) => { if (on >= 0) { at(e); wake(); } });
    return {
      over(k: number, e: PointerEvent) { at(e); if (on < 0) { x = tx; y = ty; } on = k; see.style.setProperty('--c', getComputedStyle(cards[k].el).getPropertyValue('--c')); },
      out(k: number) { if (on === k) on = -1; },
      step(dt: number) {
        const show = on >= 0 && open !== on && free();
        see.classList.toggle('on', show); section.classList.toggle('seeing', show);
        if (on < 0) return false;
        const a = Math.abs(tx - x) < .3 && Math.abs(ty - y) < .3 ? 0 : 1 - Math.exp(-dt * 15); x += (tx - x) * a; y += (ty - y) * a;
        see.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        return a > 0;
      },
    };
  })();

  // ---------- baris geser ----------
  const near = () => { const x = row.scrollLeft + row.clientWidth / 2; let best = 0; cards.forEach((c, i) => { if (Math.abs(c.el.offsetLeft + c.el.offsetWidth / 2 - x) < Math.abs(cards[best].el.offsetLeft + cards[best].el.offsetWidth / 2 - x)) best = i; }); return best; };
  let seen = 0;
  row.addEventListener('scroll', () => {
    const k = near(); if (k === seen) return;
    seen = k; dots.forEach((d, i) => i === k ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
    if (open >= 0 && open !== k && row.clientWidth < g.cw * 2.2) flip(-1);
    wake();
  }, { passive: true });
  dots.forEach((d, i) => d.addEventListener('click', (e) => { e.stopPropagation(); const c = cards[i].el; row.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - row.clientWidth / 2, behavior: reduce.matches ? 'instant' : 'smooth' }); }));

  // ---------- ukuran ----------
  const g = { W: 0, H: 0, cw: 0, rw: 0, rh: 0, rx: 0, ry: 0, row: false, ka: 1, ya: 0, xa: [0, 0, 0, 0], pan: [0, 0, 0, 0], kb: 1, yb: 0, kc: 1, yc: 0, line: lineup(0) };
  function measure() {
    row.style.transform = '';
    const s = stage.getBoundingClientRect(), r = row.getBoundingClientRect();
    g.W = stage.clientWidth; g.H = stage.clientHeight; g.row = rowMq.matches;
    g.rx = r.left - s.left; g.ry = r.top - s.top; g.rw = row.scrollWidth; g.rh = row.clientHeight;
    cards.forEach((c) => { c.aw = c.turn.offsetWidth; c.ah = c.turn.offsetHeight; c.ax = c.el.offsetLeft + c.turn.offsetLeft; c.ay = c.el.offsetTop + c.turn.offsetTop; });
    g.cw = cards[0].aw;
    stand();
  }
  /** Letak karton, piksel panggung. a = terbuka (berjarak supaya flapnya leluasa), b = barisan di bawah judul, c = barisan di atas footer */
  function stand() {
    const { W, H } = g, narrow = W < 600, spans = ITEMS.map(i => SIZE[i.id][3]), sum = spans.reduce((x, y) => x + y);
    // a: setinggi mungkin (karton + botol di atasnya ± 0,46 m); di HP barisnya lebih lebar dari layar dan bergeser mengikuti botol yang masuk
    g.ka = Math.min(H * .77 / .46, narrow ? 9e9 : W * .94 / (sum + .03)); g.ya = H * .885;
    const gap = Math.max(.01, Math.min(.06, (W * .64 / g.ka - sum) / 3)), full = (sum + 3 * gap) * g.ka, m = 14;
    let x = 0; const mid = spans.map(w => { const c = x + w / 2; x += w + gap; return c * g.ka; });
    const shift = (c: number) => full + 2 * m <= W ? (W - full) / 2 : Math.max(W - m - full, Math.min(m, W / 2 - c));
    g.xa = mid; g.pan = mid.map(shift);
    // b dan c: skala mengikuti tinggi, jarak antarkarton mengisi lebar yang dituju
    const goal = narrow ? .9 : g.row ? .82 : .63, C = Math.cos(LINE.az * RAD), tight = lineup(.003).w, tallest = .178;
    g.kb = Math.min(H * (g.row ? .335 : .45) / tallest, W * goal / tight);
    g.line = lineup(Math.max(.003, Math.min(.05, .003 + (W * goal / g.kb - tight) / 3 / C)));
    const last = fin.lastElementChild as HTMLElement, under = last.offsetTop + last.offsetHeight, top = 72, foots = foot.offsetTop + footers[0].offsetTop, h = tallest * g.kb;
    g.yb = under + h + Math.max(16, (H - under - h) * .46);
    g.kc = Math.min(g.kb, (foots - top - 40) / tallest);
    g.yc = foots - Math.max(20, (foots - top - tallest * g.kc) * .5);
  }
  /** karton k pada titik cerita p: titik alas dan skala, piksel panggung; kamera; line = seberapa jauh ia sudah masuk barisan */
  function spot(k: number, p: number) {
    const line = R(p, .62, .78), rise = R(p, .86, .97), q = g.line.at[k];
    let pan = g.pan[0]; for (let i = 1; i < 4; i++) pan += (g.pan[i] - g.pan[i - 1]) * R(p, from(i) - .065, from(i) - .005);
    const kb = L(g.kb, g.kc, rise), turn = R(p, .62 + k * .012, .76 + k * .012);
    return { line, x: L(g.xa[k] + pan, g.W / 2 + q.x * kb, line), y: L(g.ya, L(g.yb, g.yc, rise) - q.y * kb, line), k: L(g.ka, kb, line), az: L(AZ, LINE.az, turn), el: L(EL_OPEN, LINE.el, line) };
  }

  // ---------- 3D ----------
  let set: Set3D | null = null, canvas: HTMLCanvasElement | null = null, ratio = 1, rest = 0, crisp = false, live = false, loading = false, why: string[] = [], far = 0, inRow = false;
  const setLive = (on: boolean) => { if (live === on) return; live = on; section.classList.toggle('live', on); if (canvas) canvas.style.visibility = on ? '' : 'hidden'; wake(); };
  // Kerja berat 3D (GPU, urai model) hanya selagi scroll diam, supaya Human moment dan gulir ke sini tidak tersendat. Berkasnya diunduh
  // lebih dulu. Selama menunggu, gambar diam yang tampil.
  let nearby = false;
  /** Ritual Studio menutup layar (D-105): tidak ada yang diunduh atau disiapkan di baliknya */
  const studio = () => /studio-(on|direct|full)/.test(document.documentElement.className);
  const pause = () => quiet(TOUCH ? 60 : 220, studio); // HP: tiap langkah pendek, jadi jeda antar-usapan cukup
  const files = () => Promise.all([`${BASE}carton/cartons.json`, ...ITEMS.flatMap(i => [`${BASE}webp/${i.id}.glb`, `${BASE}light/${i.id}.png`, `${BASE}carton/${i.id}.glb`])].map(u => fetch(u).then(r => { if (!r.ok) throw new Error(`${u}: ${r.status}`); return r.blob(); })));
  async function start3d() {
    if (set || loading || !nearby || !pinned() || studio()) return;
    why = gate(); if (verdict.slow) why.push('terlalu lambat di Hero');
    if (why.length) return;
    loading = true;
    try {
      await files(); await pause();
      const mod = await import(/* @vite-ignore */ `${BASE}set3d.js`) as Module;
      await pause(); if (!pinned()) return;
      const small = innerWidth <= 720 || !fine.matches, q = small ? mod.QUALITY.phone : mod.QUALITY.desktop;
      canvas = document.createElement('canvas'); canvas.className = 'ot-gl'; canvas.setAttribute('aria-hidden', 'true'); canvas.style.visibility = 'hidden';
      stage.append(canvas); inRow = false;
      canvas.getContext('webgl2', { alpha: true, depth: true, stencil: false, antialias: q.antialias, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false }); // D-120: konteks grafis satu tugas sendiri; three.js mendapat konteks yang sama
      await pause(); if (!pinned() || !canvas) return stop3d();
      const made = mod.createSet({ canvas, assets: `${BASE}webp/`, light: `${BASE}light/`, cartons: `${BASE}carton/`, quality: q, pause, onLost: () => { why.push('konteks hilang'); stop3d(); } });
      set = made; ratio = Math.min(devicePixelRatio || 1, q.pixelRatio); measure(); made.size(g.W, g.H, ratio);
      await made.ready;
      if (set !== made) return;
      await pause(); if (set !== made) return;
      // D-119 L-31: di HP karton yang diam digambar sekali lagi pada min(DPR, 2), pola dua tingkat Hero (D-116, hero/stage3d.ts)
      const want = small ? Math.min(devicePixelRatio || 1, 2) : 0; rest = 0; crisp = false;
      // D-120: dua tugas pendek per ukuran, diambil yang tercepat (yang pertama membangunkan GPU)
      const bench = async (r: number) => { let ms = 1e9; for (let i = 0; i < 2; i++) { await pause(); if (set !== made) return 0; made.size(g.W, g.H, r); ms = Math.min(ms, made.bench(2)); } return ms; };
      let ms = await bench(ratio);
      if (want > ratio && ms <= SLOW * .5) { if (await bench(want) <= SLOW * 2) rest = want; }
      if (ms > SLOW * .5) { ratio = Math.min(ratio, 1); ms = await bench(ratio); }
      await pause(); if (set !== made) return;
      made.size(g.W, g.H, ratio);
      if (ms > SLOW) { why.push(`${ms.toFixed(0)} ms per frame`); verdict.slow = true; stop3d(); return; }
      // gambar pertama selesai sebelum gambar diam dilepas, jadi pertukarannya tidak berkedip
      live = true; dirty = true; render(performance.now()); live = false; setLive(true);
    } catch (e) { if ((e as Error).name !== 'AbortError') { why.push(String(e)); console.warn('Collection 3D', e); } stop3d(); }
    finally { loading = false; }
  }
  function stop3d() { setLive(false); const s = set; set = null; s?.dispose(); canvas?.remove(); canvas = null; }
  /** Baris geser: selama kartu masih di tempat, kanvasnya ikut di dalam baris, jadi produk menempel di kartunya selagi digeser jari */
  function seat(p: number) {
    if (!canvas || !set) return;
    const want = g.row && p < .06;
    if (want !== inRow) { (want ? row : stage).append(canvas); inRow = want; }
    const w = inRow ? g.rw : g.W, h = inRow ? g.rh : g.H;
    set.size(w, h, crisp ? rest : ratio);
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
  }

  /** keempat pasang pada titik cerita p, dari yang terjauh: di barisan, karton kiri paling dekat ke kamera */
  function poses(p: number): Pass[] {
    const list: Pass[] = [], out = R(p, .1, .24), up = R(p, .13, .24), z = g.row ? 1.07 : 1;
    const ox = inRow ? 0 : g.rx - row.scrollLeft, oy = inRow ? 0 : g.ry;
    for (const c of [...cards].reverse()) {
      const { id } = c.it, k = c.k, I = set!.info(id), a = spot(k, p), f = from(k), wait = I.box + above(id);
      if (out < 1) {
        const ck = c.it.k * z * c.ah, cx = c.ax + ox + c.aw / 2, cy = c.ay + oy + FOOT * c.ah + cardY(k, p) - c.lift * .04 * c.ah; // kartu
        if (up > 0) list.push({ id, x: a.x, y: a.y + (1 - up) * (g.H * 1.06 - a.y + (I.box + .1) * a.k), k: a.k, az: AZ, el: EL_OPEN, carton: { open: 1 } });
        const half = Math.cos(Math.min(1, c.flip.f) * Math.PI); // ikut berputar bersama kartunya; di sisi belakang tidak digambar
        if (c.flip.f >= .5 && out < .5) continue;
        // jalan ke atas karton: titik alasnya bergerak lurus di layar; kamera, jarak, dan tinggi mata berubah bersamanya supaya gambar
        // terakhir di sini sama persis dengan gambar pertama bersama karton
        const py = wait * out, px = I.seat[0], az = AZ * out, el = L(EL, EL_OPEN, out), k1 = L(ck, a.k, out) * (1 + .05 * c.lift);
        const end = set!.project(px, wait, AZ, EL_OPEN), here = set!.project(px, py, az, el);
        list.push({ id, x: L(cx + px * ck, a.x + end[0] * a.k, out) - here[0] * k1, y: L(cy, a.y - end[1] * a.k, out) + here[1] * k1, k: k1, sx: c.flip.f > 0 && out < .5 ? Math.max(.02, half) : 1, az, el,
          product: { x: px, y: py, yaw: c.spin + c.ry + Math.sin(Math.PI * out) * 25, rx: c.rx, rz: c.rz } });
      } else {
        const shut = 1 - R(p, f + .09, f + .16); // produk hilang begitu tutupnya rapat
        list.push({ id, x: a.x, y: a.y, k: a.k, az: a.az, el: a.el, carton: { open: shut }, product: shut > 0 ? { x: I.seat[0], y: L(wait, I.seat[1], R(p, f, f + .1)) } : null });
      }
    }
    return list;
  }

  // ---------- DOM ----------
  // baris geser memotong isinya, jadi di sana barisnya yang turun, bukan tiap kartu
  const cardY = (k: number, p: number) => { const d = g.row ? 0 : k * .01; return R(p, .1 + d, .24 + d) * .13 * g.H; };
  const free = () => !pinned() || goal < .06;
  const fades = [col.querySelector('h2')!, $('.ot-dots')] as HTMLElement[], footers = [...foot.children] as HTMLElement[];
  const css = (e: HTMLElement, o: number, y: number) => { e.style.opacity = o >= 1 ? '' : o.toFixed(3); e.style.transform = y ? `translateY(${y.toFixed(1)}px)` : ''; };
  let drawn = -1;
  function dom(p: number) {
    if (p === drawn) return;
    drawn = p;
    // titik indikator turun bersama baris kartu: bila naik seperti judul, ia menimpa caption
    fades.forEach((e, i) => css(e, 1 - R(p, .08 + i * .01, .17 + i * .01), i === 2 ? cardY(0, p) : -R(p, .08 + i * .01, .22 + i * .01) * 30));
    cards.forEach((c) => css(c.el, 1 - R(p, .1 + c.k * .01, .2 + c.k * .01), g.row ? 0 : cardY(c.k, p)));
    css(row, 1, g.row ? cardY(0, p) : 0);
    col.classList.toggle('off', p > .12);
    wash.style.opacity = (R(p, .48, .64) * .65 + R(p, .84, .96) * .35).toFixed(3);
    // judul naik bersama barisan (setengah jaraknya, jadi tidak tersusul) dan pergi selagi footer masuk: tidak ada layar yang hanya berisi karton
    const inn = R(p, .585, .655), off = R(p, .87, .925);
    fin.style.opacity = (inn * (1 - off)).toFixed(3); fin.style.transform = `translateY(${((1 - inn) * 24 - R(p, .86, .97) * Math.max(0, g.yb - g.yc) * .5).toFixed(1)}px)`; fin.style.visibility = inn * (1 - off) > 0 ? '' : 'hidden';
    // isi footer naik sejauh barisan naik, jadi selalu di bawah alasnya
    const ft = R(p, .87, .97);
    foot.style.opacity = ft > 0 ? '1' : '0'; foot.classList.toggle('on', ft > .5);
    footers.forEach((e, i) => css(e, R(p, .87 + (i % 6) * .006, .95 + (i % 6) * .006), (1 - R(p, .86, .97)) * Math.max(0, g.yb - g.yc)));
  }
  /** karton gambar diam, alas, dan bayangannya; alas dan bayangannya juga dipakai 3D */
  function boxes(p: number) {
    const up = R(p, .13, .24), T = g.line.w, kb = L(g.kb, g.kc, R(p, .86, .97));
    floor.style.cssText = `width:${(T * g.kb * 1.24).toFixed(0)}px;height:${(T * g.kb * .13).toFixed(0)}px;opacity:${R(p, .7, .8).toFixed(3)};transform:translate(${(g.W / 2 - T * g.kb * .62).toFixed(1)}px,${(L(g.yb, g.yc, R(p, .86, .97)) - T * kb * .075).toFixed(1)}px) scale(${(kb / g.kb).toFixed(4)})`;
    for (const c of cards) {
      const id = c.it.id, a = spot(c.k, p), wide = BOX.w * BOX.wide[id], y = a.y + (1 - up) * (g.H * 1.06 - a.y + (SIZE[id][2] + .1) * a.k);
      c.box.style.opacity = up > 0 ? '1' : '0';
      const sh = c.box.firstElementChild as HTMLElement, w = SIZE[id][0] * 1.8 * a.k, h = w * (.06 + .62 * Math.sin(a.el * RAD));
      sh.style.cssText = `width:${w.toFixed(0)}px;height:${h.toFixed(0)}px;transform:translate(${(a.x - w * .46).toFixed(1)}px,${(a.y - h * .52).toFixed(1)}px);opacity:${R(p, .18, .25).toFixed(3)}`;
      if (live) continue;
      const img = c.box.querySelector('img')!;
      img.style.cssText = `width:${g.kb * wide}px;height:${g.kb * BOX.h}px;transform-origin:0 0;transform:translate(${(a.x - wide * a.k / 2).toFixed(2)}px,${(y - a.k * (BOX.h - BOX.foot)).toFixed(2)}px) scale(${(a.k / g.kb).toFixed(5)})`;
    }
  }

  // ---------- titik cerita ----------
  const head = { p: 0 };
  let goal = 0, dirty = true, ticking = false, last = 0, drawnAt = 0, close = false;
  const read = () => { const r = section.getBoundingClientRect(); return cl(-r.top / Math.max(1, r.height - g.H)); };
  const posOf = (p: number) => scrollY + section.getBoundingClientRect().top + p * (section.offsetHeight - g.H);
  function place() {
    if (!pinned()) { if (open >= 0 && Math.abs(scrollY - openY) > 120) flip(-1); return; }
    const p = read(); if (p === goal) return;
    goal = p;
    if (goal > .035 && open >= 0) flip(-1);
    if (Math.abs(p - head.p) > .5) { gsap.killTweensOf(head); head.p = p; wake(); } // lompatan jauh (tautan, muat ulang): langsung di tempat
    else gsap.to(head, { p, duration: .4, ease: 'power3', overwrite: true, onUpdate: wake });
  }
  let openY = 0;
  cards.forEach(c => c.el.addEventListener('click', () => { openY = scrollY; }, true));
  addEventListener('scroll', place, { passive: true });

  // D-120: di HP yang frame nyatanya lambat selama digulir (p75 > 24 ms dalam satu detik), rasio saat bergerak turun 1,5 → 1,25 → 1 dan tidak
  // naik lagi, jadi ukuran kanvas berganti paling banyak dua kali. Gambar diam tetap pada rasio diamnya.
  let paces: number[] = [];
  function pace(ms: number) {
    if (fine.matches || ratio <= 1 || ms > 200) return; // > 200: berhenti sebentar, bukan frame lambat
    paces.push(ms); if (paces.reduce((a, b) => a + b) < 1000) return;
    if (paces.sort((a, b) => a - b)[Math.floor(paces.length * .75)] > 24) { rest ||= ratio; ratio = Math.max(1, ratio - .25); }
    paces = [];
  }
  function wake() { dirty = true; if (!ticking && pinned()) { ticking = true; last = performance.now(); gsap.ticker.add(tick); } }
  function tick() {
    const now = performance.now();
    if (!close || document.hidden || document.documentElement.classList.contains('studio-full')) { ticking = false; gsap.ticker.remove(tick); return; }
    if (dirty) { if (live && !crisp) pace(now - drawnAt); crisp = false; drawnAt = now; render(now); }
    else if (rest && !crisp && set && live && head.p > .1 && Math.abs(head.p - goal) < 1e-5) { if (now - drawnAt > 140) { crisp = true; render(now); } }
    else { ticking = false; gsap.ticker.remove(tick); }
  }
  function render(now: number) {
    const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now; dirty = false;
    const p = head.p, kk = 1 - Math.exp(-dt * 6);
    if (follow.step(dt)) dirty = true;
    rehover();
    for (const c of cards) { // produk menoleh ke penunjuk, dan berputar sekali tiap kali didatangi
      const on = c.hover && open !== c.k && free() ? 1 : 0, was = [c.lift, c.rx, c.rz, c.ry, c.spin];
      c.lift += (on - c.lift) * kk; c.rx += (c.my * 8 * on - c.rx) * kk; c.rz += (-c.mx * 5 * on - c.rz) * kk; c.ry += (c.mx * 16 * on - c.ry) * kk;
      c.spin += (c.spinTo - c.spin) * (1 - Math.exp(-dt * 3.4));
      const busy = Math.abs(c.lift - was[0]) > 1e-4 || Math.abs(c.rx - was[1]) + Math.abs(c.rz - was[2]) + Math.abs(c.ry - was[3]) > .004 || Math.abs(c.spin - was[4]) > .01;
      if (!busy) { c.lift = on; c.rx = c.my * 8 * on; c.rz = -c.mx * 5 * on; c.ry = c.mx * 16 * on; c.spin = c.spinTo; } // tepat di tujuan: cairan baru boleh diam bila posenya benar-benar tetap
      let wave = false;
      if (set && live && (busy || c.moving)) wave = set.slosh(c.it.id, dt, { x: 0, y: c.lift * .006, yaw: c.spin + c.ry, rx: c.rx, rz: c.rz });
      if (c.moving && !busy && !wave) { c.spin = c.spinTo = 0; c.lift = on ? c.lift : 0; set?.calm(c.it.id); }
      c.moving = busy || wave; if (c.moving) dirty = true;
    }
    dom(p); boxes(p);
    if (set && live) { seat(p); set.draw(poses(p)); }
  }

  // ---------- fokus: isi yang sedang tidak terlihat dibawa ke layar ----------
  section.addEventListener('focusin', (e) => {
    const t = e.target as HTMLElement;
    if (!pinned() || t === section || !t.matches(':focus-visible')) return;
    if (foot.contains(t)) { if (goal < .9) scrollTo({ top: posOf(1), behavior: 'instant' }); }
    else if (col.contains(t) && goal > .06) scrollTo({ top: posOf(0), behavior: 'instant' });
  });

  // ---------- dekat dan jauh ----------
  new IntersectionObserver((es) => { close = es[es.length - 1].isIntersecting; if (close) { textures(); place(); wake(); } }, { rootMargin: '60% 0px' }).observe(section);
  new IntersectionObserver((es) => {
    clearTimeout(far);
    nearby = es[es.length - 1].isIntersecting;
    if (nearby) void start3d(); else far = window.setTimeout(stop3d, 8000); // jauh: memori GPU dikembalikan
  }, { rootMargin: TOUCH ? '700% 0px' : '220% 0px' }).observe(section); // HP (D-120): sejak awal Human moment, supaya selesai di jeda-jeda usapan
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  new MutationObserver(() => { wake(); void start3d(); }).observe(document.documentElement, { attributeFilter: ['class'] }); // Studio ditutup

  function relayout() {
    drawn = -1;
    if (!pinned()) { // mengalir: lepas semua yang ditulis di sini
      stop3d();
      [...fades, ...footers, row, fin, foot, wash, floor, ...cards.flatMap(c => [c.el, c.box, c.box.firstElementChild as HTMLElement, c.box.querySelector('img')!])].forEach(e => { for (const n of ['opacity', 'transform', 'visibility', 'width', 'height', 'left', 'top', 'transform-origin']) e.style.removeProperty(n); });
      return;
    }
    measure(); goal = read(); gsap.killTweensOf(head); head.p = goal; render(performance.now()); wake(); void start3d();
  }
  let sized = 0;
  const sizes = new ResizeObserver(() => { cancelAnimationFrame(sized); sized = requestAnimationFrame(relayout); }); sizes.observe(stage); sizes.observe(foot); sizes.observe(fin.lastElementChild!); // font yang datang belakangan mengubah tinggi judul dan footer
  pinMq.addEventListener('change', relayout); rowMq.addEventListener('change', relayout);
  relayout();

  return { posOf, flip, start3d, stop3d, get p() { return head.p; }, get goal() { return goal; }, get open() { return open; }, get live() { return live; }, get why() { return why; }, get set() { return set; }, get pinned() { return pinned(); }, get idle() { return !ticking; }, get ratio() { return crisp ? rest : ratio; }, poses, spot, g };
}
