// D-105: Ritual Studio, layar penuh di /studio (acuan Prototype v3). Dimuat terpisah (dynamic import) oleh gate.ts, yang juga
// memegang URL dan riwayat; berkas ini berisi pilihan, perbandingan potret, dan tirai buka/tutup (curtain.ts).
// Gerak hanya transform dan opacity. Perbandingan: lembar kanan digeser dan isinya digeser balik (bukan clip-path), jadi menggeser
// garis tidak melukis ulang potret. prefers-reduced-motion: tanpa tirai, busa, dan kilau; pergantian menjadi fade singkat.
import { gsap } from 'gsap';
import '../styles/studio.css';
import { studioMarkup } from '../markup/studio';
import { EVENING, SKINS, STEPS, TEXT, TIMES, stepsOf, type Skin, type Time } from './data';
import { TOUCH } from '../quiet';
import { createSky } from './sky';
import { createCurtain } from './curtain';

const SKY = 2.4, SKY_REDUCED = .3;   // detik pagi ↔ malam
const STEP_FADE = .9, PLAY_EVERY = 1.9;

export interface StudioHooks {
  /** tombol Close atau Esc */ close(): void;
  /** potret Human moment yang sedang menutup layar penuh, atau null (dibuka dari tempat lain: fade) */ portrait(): HTMLElement | null;
}

export function createStudio(hooks: StudioHooks) {
  const root = document.createElement('div');
  root.id = 'studio'; root.className = 'studio'; root.tabIndex = -1;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'st-title');
  const st = { time: 'am' as Time, skin: 'combination' as Skin, step: -1, cut: 50 };
  root.innerHTML = studioMarkup(st.time, st.skin);
  document.body.append(root);
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!, $$ = <T extends HTMLElement = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
  const stage = $('.st-stage'), after = $('.after'), un = $('.un'), line = $('.line'), knob = $('.line b'), play = $('.st-play'), now = $('.now'), tagL = $('.tag.l'), tagR = $('.tag.r');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let made: ReturnType<typeof createSky> | null = null;
  const sky = () => made ??= createSky(root, () => syncMeta());
  if (!TOUCH) sky(); // D-120: menyusunnya memaksa tata letak seluruh Studio; di HP baru saat Studio dibuka, bukan di tengah scroll
  const curtain = createCurtain(root, hooks.portrait);

  // ---------- gambar: potret dasar dulu, sisanya sesudah Studio terlihat ----------
  const decode = (p: Element) => { const i = p.querySelector('img')!; return (i.decode?.() ?? Promise.resolve()).catch(() => { /* tampil begitu siap */ }); };
  const fill = (p: HTMLElement) => { p.querySelectorAll<HTMLSourceElement>('source[data-srcset]').forEach(s => { s.srcset = s.dataset.srcset!; s.removeAttribute('data-srcset'); }); return decode(p); };
  const pics = $$('.st-stage picture'), days = $$('.after picture.d'), final = $('.fin picture'), still = (f: string) => pics.filter(p => p.dataset.f === f);
  const ready = Promise.all(still('base').map(decode));
  let rest: Promise<unknown> | null = null;
  const loadRest = () => rest ??= ready.then(() => Promise.all(pics.map(fill)));

  // ---------- garis pembanding ----------
  const cut = { v: 50 };
  const paintCut = () => {
    after.style.transform = `translate3d(${cut.v}%,0,0)`; un.style.transform = `translate3d(${-cut.v}%,0,0)`; line.style.transform = `translate3d(${cut.v}%,0,0)`;
    tagL.classList.toggle('off', cut.v < 26); tagR.classList.toggle('off', cut.v > 74 || st.step < 0);
  };
  function aria() {
    const v = Math.round(st.cut), name = st.step < 0 ? TEXT.bare : STEPS[st.step].name;
    knob.setAttribute('aria-valuenow', String(v)); knob.setAttribute('aria-valuetext', st.step < 0 ? `${v}%. Choose a step to compare` : `${v}% bare skin, ${100 - v}% ${name}`);
  }
  function setCut(v: number, duration = .18) {
    st.cut = Math.min(100, Math.max(0, v)); aria();
    if (reduce.matches) duration = 0;
    gsap.to(cut, { v: st.cut, duration, ease: duration > .3 ? 'expo.out' : 'power2.out', overwrite: true, onUpdate: paintCut, onComplete: paintCut });
  }
  let drag: { id: number; l: number; w: number } | null = null;
  const at = (e: PointerEvent) => setCut((e.clientX - drag!.l) / drag!.w * 100);
  stage.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    const r = stage.getBoundingClientRect(); drag = { id: e.pointerId, l: r.left, w: r.width };
    try { stage.setPointerCapture(e.pointerId); } catch { /* penunjuk sudah lepas */ } at(e);
  });
  stage.addEventListener('pointermove', (e) => { if (drag?.id === e.pointerId) at(e); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(t, () => { drag = null; });
  knob.addEventListener('keydown', (e) => {
    const s = e.shiftKey ? 20 : 5, to: Record<string, number> = { ArrowLeft: st.cut - s, ArrowDown: st.cut - s, ArrowRight: st.cut + s, ArrowUp: st.cut + s, PageDown: st.cut - 20, PageUp: st.cut + 20, Home: 0, End: 100 };
    if (e.key in to) { e.preventDefault(); setCut(to[e.key]); }
  });

  // ---------- langkah ----------
  const foam = $('.foam'), sheen = $('.sheen i');
  const bubbles = Array.from({ length: matchMedia('(max-aspect-ratio: 10/11)').matches ? 22 : 32 }, () => {
    const b = document.createElement('s'), r = 3 + Math.random() * 10, a = Math.random() * 2 * Math.PI, d = Math.sqrt(Math.random());
    // elips wajah di dalam potret (pusat 51 %, 41 %)
    Object.assign(b.style, { left: `${51 + Math.cos(a) * d * 17}%`, top: `${41 + Math.sin(a) * d * 19}%`, width: `${r / 2}%`, opacity: '0' });
    return b;
  });
  foam.append(...bubbles);
  let fx: gsap.core.Timeline | null = null;
  const stopFx = () => { fx?.kill(); fx = null; gsap.set([...bubbles, sheen, now], { opacity: 0 }); };
  function effects(k: number) {
    stopFx(); now.textContent = STEPS[k].name;
    fx = gsap.timeline().to(now, { opacity: 1, duration: reduce.matches ? .15 : .35 }, 0).to(now, { opacity: 0, duration: .5 }, 1.35);
    if (reduce.matches) return;
    if (k === 0) fx.fromTo(bubbles, { scale: 0, y: 0, opacity: 0 }, { scale: 1, opacity: .95, duration: .5, stagger: .018, ease: 'back.out(2)' }, 0)
      .to(bubbles, { y: () => -14 - Math.random() * 34, opacity: 0, duration: .8, stagger: { each: .012, from: 'random' }, ease: 'power2.in' }, .95);
    if (k === 2) fx.fromTo(sheen, { xPercent: -110, opacity: 1 }, { xPercent: 110, duration: 1.4, ease: 'power2.inOut' }, .1).set(sheen, { opacity: 0 });
  }
  /** potret siang: yang baru melebur masuk di atas yang lama, jadi tidak pernah meredup ke potret dasar di tengahnya */
  let z = 1, turn = 0, front: HTMLElement | null = null;
  async function face() {
    const my = ++turn, top = st.step < 0 ? null : days[st.step], list = stepsOf(st.time), fp = st.step < 0 ? 0 : (list.indexOf(st.step) + 1) / list.length;
    const v = { duration: reduce.matches ? .2 : STEP_FADE, ease: 'sine.inOut', overwrite: true };
    if (top) await Promise.all([top, final, ...(st.time === 'pm' ? still('base-night') : [])].map(fill));
    if (my !== turn) return;
    gsap.to(final, { opacity: fp, ...v });
    const others = days.filter(p => p !== top);
    if (!top) gsap.to(others, { opacity: 0, ...v });
    else if (front !== top) {
      top.style.zIndex = String(++z);
      gsap.fromTo(top, { opacity: 0 }, { opacity: 1, ...v, onComplete: () => { gsap.set(others, { opacity: 0 }); } });
    }
    front = top;
  }
  const h3 = $('.st-sum h3'), how = $('.st-tip .how'), skin = $('.st-tip .skin'), count = $('.st-count'), items = $$('.st-steps li');
  const put = (e: HTMLElement, t: string) => { if (e.textContent !== t) e.textContent = t; };
  function text() {
    const list = stepsOf(st.time), s = SKINS[st.skin], cur = STEPS[st.step];
    root.dataset.time = st.time;
    const t = `${TIMES[st.time].name}, <em>${s.name.toLowerCase()} skin</em>`; if (h3.innerHTML !== t) h3.innerHTML = t;
    put(how, cur ? cur.how : TEXT.start); put(skin, s.tip); put(count, TIMES[st.time].count);
    tagR.textContent = cur ? cur.name : ''; tagR.classList.toggle('off', !cur || cut.v > 74);
    items.forEach((li, i) => {
      const on = list.includes(i), b = li.firstElementChild as HTMLButtonElement;
      li.classList.toggle('done', on && i <= st.step); li.classList.toggle('now', i === st.step);
      b.disabled = !on; b.setAttribute('aria-pressed', String(i === st.step));
      const k = li.querySelector<HTMLElement>('.kind')!; if (STEPS[i].pm) put(k, on ? STEPS[i].kind : EVENING);
    });
    aria();
  }
  function choose(k: number) {
    st.step = k; text(); void face();
    if (k < 0) { stopFx(); return; }
    effects(k);
    if (st.cut > 80) setCut(50, .8);
  }

  // ---------- Play the ritual ----------
  let playing: gsap.core.Timeline | null = null;
  function stop() { playing?.kill(); playing = null; play.classList.remove('on'); play.lastElementChild!.textContent = TEXT.play; play.removeAttribute('aria-label'); }
  function start() {
    stop(); choose(-1); setCut(50, .8);
    play.classList.add('on'); play.lastElementChild!.textContent = TEXT.stop; play.setAttribute('aria-label', 'Stop the ritual');
    playing = gsap.timeline({ onComplete: stop });
    stepsOf(st.time).forEach((k, i) => playing!.add(() => choose(k), .35 + i * PLAY_EVERY));
    playing.to({}, { duration: PLAY_EVERY * .8 });
  }
  play.addEventListener('click', () => (playing ? stop() : start()));
  items.forEach((li, i) => li.firstElementChild!.addEventListener('click', () => { stop(); choose(i); }));
  root.addEventListener('change', (e) => {
    const i = e.target as HTMLInputElement;
    stop();
    if (i.name === 'st-skin') { st.skin = i.value as Skin; text(); return; }
    st.time = i.value as Time;
    if (!stepsOf(st.time).includes(st.step)) { st.step = st.step < 0 ? -1 : st.step - 1; stopFx(); }
    text(); void face();
    const night = st.time === 'pm';
    // potret malam siap dulu, supaya langit dan cahaya wajah berganti bersama
    void Promise.race([Promise.all([...still('base-night'), ...still('final-night')].map(fill)), new Promise(r => setTimeout(r, 900))])
      .then(() => { if ((st.time === 'pm') === night) sky().set(night, reduce.matches ? SKY_REDUCED : SKY); });
  });

  // ---------- keluar, fokus ----------
  $('.st-close').addEventListener('click', () => hooks.close());
  const stops = () => [...root.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], [role=slider], input:checked')].filter(e => e.getClientRects().length);
  document.addEventListener('keydown', (e) => {
    if (!opened) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); hooks.close(); return; }
    if (e.key !== 'Tab') return;
    const f = stops(), first = f[0], last = f[f.length - 1], a = document.activeElement;
    if (!root.contains(a)) { (e.shiftKey ? last : first).focus(); e.preventDefault(); }
    else if (e.shiftKey && (a === first || a === root)) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && a === last) { first.focus(); e.preventDefault(); }
  }, true);

  // ---------- buka dan tutup ----------
  const html = document.documentElement, app = document.getElementById('app')!;
  const meta = document.querySelector<HTMLMetaElement>('meta[name=theme-color]');
  let opened = false, metaWas = meta?.content ?? '';
  let paused: HTMLVideoElement[] = [];
  function syncMeta() { if (opened && meta) meta.content = sky().meta(); }
  function hold(on: boolean) {
    html.classList.toggle('studio-on', on); app.inert = on;
    if (on) { paused = [...app.querySelectorAll('video')].filter(v => !v.paused); paused.forEach(v => v.pause()); }
    else { paused.forEach(v => { void v.play().catch(() => { /* halaman memutar sendiri bila perlu */ }); }); paused = []; }
  }
  text(); paintCut();

  return {
    root, ready, /** untuk pengujian: langit ditahan di t */ sky: (t: number) => sky().hold(t), get opened() { return opened; },
    /** direct: dibuka dari alamat /studio, tanpa tirai; isi masuk dengan fade singkat */
    async open(direct = false) {
      if (opened) return;
      opened = true; metaWas = meta?.content ?? metaWas; syncMeta();
      if (!html.classList.contains('studio-on')) hold(true); // sedang menutup: halaman masih ditahan
      await curtain.open(direct, reduce.matches, () => root.focus({ preventScroll: true }));
      if (!opened) return;
      html.classList.add('studio-full'); // halaman di belakang tidak dilukis dan animasi CSS-nya berhenti
      const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 1200 }) : setTimeout(f, 300));
      idle(() => { void loadRest(); });
    },
    /** selesai = halaman kembali terlihat dan bisa dipakai */
    async close() {
      if (!opened) return false;
      opened = false; stop(); stopFx();
      html.classList.remove('studio-full');
      if (meta) meta.content = metaWas;
      const done = await curtain.close(reduce.matches);
      if (!done || opened) return false; // dibuka lagi sebelum tertutup penuh
      hold(false);
      return true;
    },
  };
}
export type Studio = ReturnType<typeof createStudio>;
