// D-108: Collection → penutup karton → footer (Prototype v3, updateOutro). Satu panggung menempel; p = 0 saat tepi atasnya di puncak
// layar, 1 di ujung halaman. Satu titik cerita yang dihaluskan (head, seperti Human moment) menggerakkan DOM dan 3D bersama:
//   .10–.24 kartu pergi, produk turun ke atas kartonnya    .13–.24 karton naik       .30 + .08k  botol k masuk, lalu tutupnya menutup
//   .58–.74 "Back to the ritual."                          .66–.80 karton terangkat ke footer                  .76–.90 isi footer
// 3D (public/hero3d/set3d.js) menggambar keempat pasang dalam satu kanvas, hanya bila ada yang berubah. Selama 3D belum siap, atau tidak
// ada (Save-Data, tanpa WebGL, terlalu lambat, konteks hilang), gambar diam di kartu dan karton tertutup memainkan cerita yang sama.
// Tanpa pin (reduced motion, layar sangat pendek): hanya kartu yang dipasang di sini; sisanya CSS.
import { gsap } from 'gsap';
import { BASE, SLOW, gate, verdict } from '../hero/gate3d';
import type { FormulaId } from '../story/data';
import { BOX, FOOT, ITEMS, PIN_MQ, ROW_MQ } from './data';

interface Product { x?: number; y?: number; yaw?: number; rx?: number; rz?: number }
interface Pass { id: FormulaId; x: number; y: number; k: number; sx?: number; az?: number; roll?: number; product?: Product | null; carton?: { open: number } | null }
interface Set3D {
  ready: Promise<Set3D>; size(w: number, h: number, ratio: number): void; draw(list: Pass[]): void;
  project(x: number, y: number, az: number): [number, number];
  info(id: FormulaId): { h: number; w: number; box: number; seat: [number, number, number]; spare: [number, number] };
  slosh(id: FormulaId, dt: number, pose: Product): boolean; calm(id: FormulaId): void; bench(n?: number): number; dispose(): void;
}
type Quality = { pixelRatio: number };
interface Module { createSet(o: { canvas: HTMLCanvasElement; assets: string; light: string; cartons: string; quality: Quality; pause(): Promise<void>; onLost(): void }): Set3D; QUALITY: Record<'desktop' | 'phone' | 'low', Quality> }

const cl = (v: number) => Math.max(0, Math.min(1, v));
/** naik halus 0 → 1 di antara a dan b */
const R = (p: number, a: number, b: number) => { const t = cl((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const L = (a: number, b: number, t: number) => a + (b - a) * t;
const RAD = Math.PI / 180;

// Letak karton di bingkai prototipe. Penutup: [x tengah, y alas, tinggi]; footer: [x tengah, y tengah, tinggi, miring]
const WIDE = { w: 1440, h: 900, fin: [[408.5, 800, 220], [614, 800, 230], [815, 800, 200], [1022.5, 800, 140]],
  foot: [[452, 306, 190, -10], [629, 279, 210, 6], [866, 314, 170, -4], [1048, 339, 120, 10]] };
const TALL = { w: 390, h: 844, fin: [[52, 640, 150], [138, 640, 160], [219, 640, 130], [314, 640, 88]],
  foot: [[70, 184, 130, -10], [158, 154, 146, 6], [240, 190, 116, -4], [320, 232, 76, 10]] };
/** karton penutup dilihat dari sedikit kanan, di footer lebih miring (derajat); jarak botol di atas karton (m) */
const AZ = 14, AZ_FOOT = 24, ABOVE = .025;
const boxH: Record<FormulaId, number> = { cleanser: .165, toner: .168, serum: .125, moisturizer: .076 };

export function createOutro(section: HTMLElement) {
  const $ = <T extends HTMLElement>(q: string) => section.querySelector<T>(q)!, $$ = <T extends HTMLElement>(q: string) => [...section.querySelectorAll<T>(q)];
  const stage = $('.ot-stage'), col = $('.ot-col'), row = $('.ot-row'), fin = $('.ot-fin'), foot = $('.ot-foot'), wash = $('.ot-wash'), see = $('.ot-see'), dots = $$<HTMLButtonElement>('.ot-dots button');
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
  const g = { W: 0, H: 0, u: 1, x0: 0, yk: 1, cw: 0, rw: 0, rh: 0, rx: 0, ry: 0, tall: false, row: false };
  function measure() {
    row.style.transform = '';
    const s = stage.getBoundingClientRect(), r = row.getBoundingClientRect();
    g.W = stage.clientWidth; g.H = stage.clientHeight; g.row = rowMq.matches; g.tall = g.W / g.H < 1;
    const F = g.tall ? TALL : WIDE;
    g.yk = g.H / F.h; g.u = g.tall ? Math.min(g.W / F.w, g.H / 760, 1.75) : Math.min(g.W / F.w, g.H / F.h);
    g.rx = r.left - s.left; g.ry = r.top - s.top; g.rw = row.scrollWidth; g.rh = row.clientHeight;
    cards.forEach((c) => { c.aw = c.turn.offsetWidth; c.ah = c.turn.offsetHeight; c.ax = c.el.offsetLeft + c.turn.offsetLeft; c.ay = c.el.offsetTop + c.turn.offsetTop; });
    g.cw = cards[0].aw;
  }
  /** karton k di penutup dan di footer, piksel panggung: titik alas, skala, miring */
  function spots(k: number) {
    const F = g.tall ? TALL : WIDE, id = ITEMS[k].id, [fx, fy, fh] = F.fin[k], [tx, ty, th, tr] = F.foot[k];
    // potret: jarak mendatar mengikuti lebar layar, ukuran mengikuti u (layar pendek mengecilkan karton, bukan susunannya)
    const X = (x: number) => g.W / 2 + (x - F.w / 2) * (g.tall ? Math.min(g.W / F.w, g.u * 1.12) : g.u);
    const h = th * g.u, r = tr * RAD, cy = ty * g.yk;
    return { a: { x: X(fx), y: fy * g.yk, k: fh * g.u / boxH[id] }, b: { x: X(tx) - Math.sin(r) * h / 2, y: cy + Math.cos(r) * h / 2, k: h / boxH[id], roll: tr } };
  }

  // ---------- 3D ----------
  let set: Set3D | null = null, canvas: HTMLCanvasElement | null = null, ratio = 1, live = false, loading = false, why: string[] = [], far = 0, inRow = false;
  const setLive = (on: boolean) => { if (live === on) return; live = on; section.classList.toggle('live', on); if (canvas) canvas.style.visibility = on ? '' : 'hidden'; wake(); };
  // Kerja berat 3D (GPU, urai model) hanya selagi scroll diam, supaya Human moment dan gulir ke sini tidak tersendat. Berkasnya diunduh
  // lebih dulu. Selama menunggu, gambar diam yang tampil.
  let moved = 0, nearby = false;
  /** Ritual Studio menutup layar (D-105): tidak ada yang diunduh atau disiapkan di baliknya */
  const studio = () => /studio-(on|direct|full)/.test(document.documentElement.className);
  addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });
  const pause = async () => { do await new Promise(r => setTimeout(r, 30)); while (performance.now() - moved < 220 || document.hidden || studio()); };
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
      const made = mod.createSet({ canvas, assets: `${BASE}webp/`, light: `${BASE}light/`, cartons: `${BASE}carton/`, quality: q, pause, onLost: () => { why.push('konteks hilang'); stop3d(); } });
      set = made; ratio = Math.min(devicePixelRatio || 1, q.pixelRatio); measure(); made.size(g.W, g.H, ratio);
      await made.ready;
      if (set !== made) return;
      await pause(); if (set !== made) return;
      let ms = made.bench(3);
      if (ms > SLOW * .5) { ratio = Math.min(ratio, 1); made.size(g.W, g.H, ratio); ms = made.bench(3); }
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
    set.size(w, h, ratio);
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
  }

  /** keempat pasang pada titik cerita p. t = detik, untuk gerak melayang */
  function poses(p: number, t: number): Pass[] {
    const list: Pass[] = [], out = R(p, .1, .24), up = R(p, .13, .24), lift = R(p, .66, .8), z = g.row ? 1.07 : 1;
    const ox = inRow ? 0 : g.rx - row.scrollLeft, oy = inRow ? 0 : g.ry;
    for (const c of cards) {
      const { id } = c.it, k = c.k, I = set!.info(id), { a, b } = spots(k), from = .3 + k * .08, down = R(p, from, from + .1), shut = 1 - R(p, from + .09, Math.min(from + .16, .655));
      // kartu
      const ck = c.it.k * z * c.ah, cx = c.ax + ox + c.aw / 2, cy = c.ay + oy + FOOT * c.ah + cardY(k, p) - c.lift * .04 * c.ah;
      if (out < 1) {
        if (up > 0) list.push({ id, x: a.x, y: a.y + (1 - up) * (g.H * 1.06 - a.y + (I.box + .1) * a.k), k: a.k, az: AZ, carton: { open: 1 } });
        const half = Math.cos(Math.min(1, c.flip.f) * Math.PI); // ikut berputar bersama kartunya; di sisi belakang tidak digambar
        if (c.flip.f >= .5 && out < .5) continue;
        // jalan ke atas karton: titik alasnya bergerak lurus di layar; kamera, jarak, dan tinggi mata berubah bersamanya supaya gambar
        // terakhir di sini sama persis dengan gambar pertama bersama karton
        const py = (I.box + ABOVE) * out, px = I.seat[0], az = AZ * out, k1 = L(ck, a.k, out) * (1 + .05 * c.lift);
        const end = set!.project(px, I.box + ABOVE, AZ), here = set!.project(px, py, az);
        list.push({ id, x: L(cx + px * ck, a.x + end[0] * a.k, out) - here[0] * k1, y: L(cy, a.y - end[1] * a.k, out) + here[1] * k1, k: k1, sx: c.flip.f > 0 && out < .5 ? Math.max(.02, half) : 1, az,
          product: { x: px, y: py, yaw: c.spin + c.ry + Math.sin(Math.PI * out) * 25, rx: c.rx, rz: c.rz } });
      } else {
        const bob = Math.sin(t * .9 + k * 1.7) * .004 * lift * b.k;
        list.push({ id, x: L(a.x, b.x, lift), y: L(a.y, b.y, lift) - bob, k: L(a.k, b.k, lift), roll: b.roll * lift, az: L(AZ, AZ_FOOT - Math.sin(t * .4 + k) * 8, lift), carton: { open: shut },
          // hilang begitu tutupnya rapat
          product: shut > 0 ? { x: I.seat[0], y: L(I.box + ABOVE, I.seat[1], down) } : null });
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
    wash.style.opacity = (R(p, .48, .64) * .65 + R(p, .68, .84) * .35).toFixed(3);
    const inn = R(p, .57, .65), off = R(p, .68, .74);
    fin.style.opacity = (inn * (1 - off)).toFixed(3); fin.style.transform = `translateY(${((1 - inn) * 24 - off * 24).toFixed(1)}px)`; fin.style.visibility = inn * (1 - off) > 0 ? '' : 'hidden';
    const ft = R(p, .76, .9);
    foot.style.opacity = ft > 0 ? '1' : '0'; foot.classList.toggle('on', ft > .5);
    footers.forEach((e, i) => css(e, R(p, .76 + (i % 6) * .01, .86 + (i % 6) * .01), (1 - R(p, .76 + (i % 6) * .01, .88 + (i % 6) * .01)) * 20));
  }
  /** karton gambar diam dan bayangannya; bayangannya juga dipakai 3D */
  function boxes(p: number, t: number) {
    const up = R(p, .13, .24), lift = R(p, .66, .8);
    for (const c of cards) {
      const id = c.it.id, { a, b } = spots(c.k), wide = BOX.w * BOX.wide[id], k = L(a.k, b.k, lift), y = a.y + (1 - up) * (g.H * 1.06 - a.y + (boxH[id] + .1) * a.k);
      c.box.style.opacity = up > 0 ? '1' : '0';
      const sh = c.box.firstElementChild as HTMLElement, w = wide * .62 * a.k;
      sh.style.cssText = `width:${w.toFixed(0)}px;height:${(w * .16).toFixed(0)}px;left:${(a.x - w * .46).toFixed(1)}px;top:${(a.y - w * .1).toFixed(1)}px;opacity:${(R(p, .18, .25) * (1 - R(p, .655, .72))).toFixed(3)}`;
      if (live) continue;
      const img = c.box.querySelector('img')!, iw = wide * k, ih = BOX.h * k, bob = Math.sin(t * .9 + c.k * 1.7) * .004 * lift * b.k;
      img.style.cssText = `width:${a.k * wide}px;height:${a.k * BOX.h}px;transform-origin:0 0;transform:translate(${L(a.x, b.x, lift).toFixed(1)}px,${(L(y, b.y, lift) - bob).toFixed(1)}px) rotate(${(b.roll * lift).toFixed(2)}deg) translate(${(-iw / 2).toFixed(1)}px,${(-ih * (1 - BOX.foot / BOX.h)).toFixed(1)}px) scale(${(k / a.k).toFixed(4)})`;
    }
  }

  // ---------- titik cerita ----------
  const head = { p: 0 };
  let goal = 0, dirty = true, ticking = false, last = 0, floatAt = 0, close = false;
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

  function wake() { dirty = true; if (!ticking && pinned()) { ticking = true; last = performance.now(); gsap.ticker.add(tick); } }
  function tick() {
    const now = performance.now();
    if (!close || document.hidden || document.documentElement.classList.contains('studio-full')) { ticking = false; gsap.ticker.remove(tick); return; }
    // melayang di footer: 30 fps cukup untuk gerak sepelan ini
    const floats = head.p > .66;
    if (floats && now - floatAt > 31) dirty = true;
    if (dirty) { floatAt = now; render(now); }
    else if (!floats) { ticking = false; gsap.ticker.remove(tick); }
  }
  function render(now: number) {
    const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now; dirty = false;
    const p = head.p, t = now / 1000, kk = 1 - Math.exp(-dt * 6);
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
    dom(p); boxes(p, t);
    if (set && live) { seat(p); set.draw(poses(p, t)); }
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
  }, { rootMargin: '220% 0px' }).observe(section);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  new MutationObserver(() => { wake(); void start3d(); }).observe(document.documentElement, { attributeFilter: ['class'] }); // Studio ditutup

  function relayout() {
    drawn = -1;
    if (!pinned()) { // mengalir: lepas semua yang ditulis di sini
      stop3d();
      [...fades, ...footers, row, fin, foot, wash, ...cards.flatMap(c => [c.el, c.box, c.box.firstElementChild as HTMLElement, c.box.querySelector('img')!])].forEach(e => { for (const n of ['opacity', 'transform', 'visibility', 'width', 'height', 'left', 'top', 'transform-origin']) e.style.removeProperty(n); });
      return;
    }
    measure(); goal = read(); gsap.killTweensOf(head); head.p = goal; render(performance.now()); wake(); void start3d();
  }
  let sized = 0;
  new ResizeObserver(() => { cancelAnimationFrame(sized); sized = requestAnimationFrame(relayout); }).observe(stage);
  pinMq.addEventListener('change', relayout); rowMq.addEventListener('change', relayout);
  relayout();

  return { posOf, flip, start3d, stop3d, get p() { return head.p; }, get goal() { return goal; }, get open() { return open; }, get live() { return live; }, get why() { return why; }, get set() { return set; }, get pinned() { return pinned(); }, get idle() { return !ticking; }, get ratio() { return ratio; } };
}
