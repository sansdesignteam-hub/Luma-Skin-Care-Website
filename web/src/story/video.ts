// Video One line formula (D-092): satu mesin keadaan di atas empat berkas 24 fps dari render final D-091.
//
//   awal ─open()→ masuk ─→ putaran (berulang) ⇄ maju ─→ putih
//                             ↑───────── mundur ←──────────┘
//
// Scroll tidak pernah menggerakkan video; story.ts hanya menyampaikan niat: 'diam' atau 'maju'. Aturan supaya tidak pernah
// ada frame kosong: lapisan berikutnya diletakkan DI ATAS lapisan sekarang setelah frame-nya siap, dan lapisan lama baru
// disembunyikan setelah yang baru menutup penuh. Selama pergantian tidak ada keputusan lain (busy, ≤ 0,35 dtk).
// Berkas mendatar atau potret dipilih dari orientasi layar dan ditukar saat layar diputar.
import { gsap } from 'gsap';
import { TOUCH } from '../quiet';

export type Phase = 'awal' | 'masuk' | 'putaran' | 'maju' | 'putih' | 'mundur';
export type Want = 'diam' | 'maju';
type Part = 'masuk' | 'putaran' | 'maju' | 'mundur';
type Still = 'awal' | 'diam' | 'akhir';

const FPS = 24, MAJU_LAST = 240;       // frame terakhir Maju; Mundur berisi frame 240, 238, … 0 (prepare-formula.mjs)
// masuk: gambar diam dan video berbeda nada sedikit di WebKit (4–8 dari 255), jadi dibaurkan, bukan dipotong
const FADE = { masuk: .3, maju: .32, diam: .32, cut: 0, white: .35, still: .6 };
const MAX_RATE = 4;
const PORTRAIT = '(orientation: portrait)';
const TYPES = [['av1', 'video/mp4; codecs="av01.0.08M.10"'], ['h264', 'video/mp4; codecs="avc1.640028"']] as const;

/** D-120 L-32: di HP AV1 hanya bila perangkat mendekodenya dengan lancar dan hemat (perangkat keras); selain itu H.264, yang selalu begitu.
 *  Browser sendiri memilih sumber pertama yang bisa diputar, walau lewat CPU. */
const h264First = (async () => {
  if (!TOUCH || !navigator.mediaCapabilities) return false;
  const r = await navigator.mediaCapabilities.decodingInfo({ type: 'file', video: { contentType: TYPES[0][1], width: 1080, height: 1920, bitrate: 9e5, framerate: FPS } }).catch(() => null);
  return !(r?.smooth && r.powerEfficient);
})();

const still = (name: Still) => {
  const set = (s: string, ws: number[], ext: string) => ws.map(w => `/img/formula/${s}-${name}-${w}.${ext} ${w}w`).join(', ');
  const P = 'sizes="max(100vw, 56.25vh)"', L = 'sizes="max(100vw, 177.8vh)"';
  return `<picture><source media="${PORTRAIT}" type="image/avif" srcset="${set('hp', [720, 1080], 'avif')}" ${P}>`
    + `<source media="${PORTRAIT}" srcset="${set('hp', [720, 1080], 'webp')}" ${P}>`
    + `<source type="image/avif" srcset="${set('desktop', [960, 1920], 'avif')}" ${L}>`
    + `<img src="/img/formula/desktop-${name}-960.webp" srcset="${set('desktop', [960, 1920], 'webp')}" ${L} alt="" decoding="async"></picture>`;
};

export interface VideoHooks { onFail(why: string): void; onPhase(p: Phase): void }

export function createFormulaVideo(root: HTMLElement, opts: { still: string | null }, hooks: VideoHooks) {
  const mq = matchMedia(PORTRAIT);
  const layers: Record<string, HTMLElement> = {};
  let vids: Partial<Record<Part, HTMLVideoElement>> = {};
  const broken = new Set<Part>();
  let fallback = opts.still;          // alasan memakai gambar diam saja; null = video
  let loaded = false, opened = false, active = false, busy = false;
  let phase: Phase = 'awal', want: Want = 'diam';
  let z = 1, gen = 0, sw = 0, rateAt = 0; // gen = kelompok video, sw = pergantian lapisan terakhir
  let prep: HTMLVideoElement | null = null; // Putaran yang frame 0-nya sudah disiapkan
  let cur: HTMLElement | null = null; // lapisan teratas
  let seek: { v: HTMLVideoElement; at: number; go(): void; miss(): void } | null = null;
  const log: { t: number; phase: Phase; note?: string }[] = [];

  const setPhase = (p: Phase, note?: string) => { phase = p; log.push({ t: Math.round(performance.now()), phase: p, note }); hooks.onPhase(p); };
  const isVideo = (el: HTMLElement | null): el is HTMLVideoElement => el instanceof HTMLVideoElement;
  const ready = (v?: HTMLVideoElement) => !!v && v.readyState >= 3 && !v.seeking;

  function fail(why: string) {
    if (fallback) return;
    fallback = why;
    dropVideos();
    const end = phase === 'putih' || phase === 'maju';
    place(layers[end ? 'akhir' : 'diam']);
    if (opened) setPhase(end ? 'putih' : 'putaran', why); else phase = 'awal';
    hooks.onFail(why);
  }
  function play(v: HTMLVideoElement) {
    if (!active) return;
    // ditolak = autoplay tidak diizinkan (mis. mode hemat daya iOS): pakai gambar diam
    v.play().catch((e: DOMException) => { if (e.name === 'NotAllowedError' && vids[v.dataset.part as Part] === v) fail('autoplay'); });
  }

  // ---------- lapisan ----------
  /** D-120: di HP lapisan yang tidak dipakai tidak ikut dikomposisi; dinyalakan lagi sebelum frame-nya disiapkan */
  const see = (el: HTMLElement, on: boolean) => { if (TOUCH) el.style.visibility = on ? '' : 'hidden'; };
  /** taruh lapisan di atas tanpa peralihan dan sembunyikan yang lain */
  function place(el: HTMLElement) {
    see(el, true); sw++; busy = false; seek = null;
    el.style.zIndex = String(++z); gsap.killTweensOf(el); el.style.opacity = '1'; cur = el;
    hideOthers(el);
  }
  /** video yang tidak tampil menunggu di frame 0, siap untuk pemakaian berikutnya */
  function rewind(v: HTMLVideoElement) { if (!v.paused) v.pause(); if (v.currentTime && !v.seeking) v.currentTime = 0; }
  function hideOthers(el: HTMLElement) {
    for (const o of root.children as unknown as Iterable<HTMLElement>) if (o !== el) { gsap.killTweensOf(o); o.style.opacity = '0'; see(o, false); if (isVideo(o)) rewind(o); }
  }
  /** lapisan baru naik di atas yang lama: langsung (fade 0) atau dibaurkan */
  function bring(el: HTMLElement, fade: number) {
    const g = ++sw; see(el, true);
    el.style.zIndex = String(++z); cur = el; busy = true;
    const done = () => { if (g !== sw) return; hideOthers(el); busy = false; };
    if (!fade) { el.style.opacity = '1'; requestAnimationFrame(() => requestAnimationFrame(done)); }
    else gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: fade, ease: 'none', overwrite: true, onComplete: done });
  }

  // ---------- pemuatan ----------
  function add(part: Part, next: () => void, types: readonly (readonly [string, string])[]) {
    const v = document.createElement('video'), s = mq.matches ? 'hp' : 'desktop', g = gen;
    v.muted = v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true; v.loop = part === 'putaran';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.dataset.part = part; v.style.opacity = '0';
    for (const [c, type] of types) { const e = document.createElement('source'); e.src = `/video/formula/${s}-${part}-${c}.mp4`; e.type = type; v.append(e); }
    let went = false;
    const on = () => { if (!went && g === gen) { went = true; next(); } };
    const bad = () => {
      if (g !== gen) return;
      if (part === 'masuk' || part === 'putaran') fail('video'); else { broken.add(part); on(); }
    };
    v.lastElementChild!.addEventListener('error', bad); v.addEventListener('error', bad);
    v.addEventListener('canplaythrough', on, { once: true });
    v.addEventListener('canplay', () => setTimeout(on, 4000), { once: true });
    vids[part] = v; root.append(v);
    // iOS baru mengunduh setelah play(): diputar sesaat lalu dikembalikan ke frame 0, kecuali sudah dipakai
    // (selalu dicari ulang walau masih di 0: tanpa itu jam video WebKit terus berjalan selagi dijeda)
    v.play().then(() => { if (cur !== v && seek?.v !== v) { v.pause(); v.currentTime = 0; } })
      .catch((e: DOMException) => { if (e.name === 'NotAllowedError' && g === gen) fail('autoplay'); });
  }
  /** satu per satu: yang dibutuhkan lebih dulu tidak berbagi jaringan dengan yang menyusul */
  function loadVideos() {
    const list: Part[] = phase === 'awal' ? ['masuk', 'putaran', 'maju', 'mundur'] : phase === 'putih' ? ['mundur', 'putaran', 'maju', 'masuk'] : ['putaran', 'maju', 'mundur', 'masuk'];
    const g = gen;
    void h264First.then(h => { const types = h ? [TYPES[1], TYPES[0]] : TYPES, next = () => { const p = list.shift(); if (p) add(p, next, types); }; if (g === gen && !fallback) next(); });
  }
  function dropVideos() {
    gen++;
    for (const v of Object.values(vids)) { gsap.killTweensOf(v); v.pause(); v.replaceChildren(); v.removeAttribute('src'); v.load(); v.remove(); }
    vids = {}; broken.clear();
  }

  // ---------- perpindahan ----------
  function startPutaran(fade: number) {
    const v = vids.putaran!;
    if (cur !== v && v.currentTime) v.currentTime = 0;
    v.playbackRate = 1; play(v); bring(v, fade); setPhase('putaran');
  }
  /** Putaran menyusul tanpa jeda: frame 0-nya disiapkan setengah detik sebelum bagian ini habis */
  function ahead(v: HTMLVideoElement, next?: HTMLVideoElement) {
    if (!next || next === prep || v.duration - v.currentTime > .5 * v.playbackRate) return;
    prep = next; see(next, true); next.currentTime = 0;
  }
  /** mulai sebuah bagian dari detik t: dicari dulu, tampil setelah siap. Selalu lewat sini, juga untuk t = 0: jam video
   *  WebKit bisa tetap berjalan selagi dijeda, dan tanpa pencarian ulang bagian itu mulai beberapa detik terlambat */
  function turn(v: HTMLVideoElement, t: number, p: Phase, fade: number) {
    if (!fade && isVideo(cur)) cur.pause(); // dibaurkan: yang lama terus bergerak di bawahnya
    see(v, true); v.currentTime = t;
    prep = null;
    const go = () => { v.playbackRate = 1; play(v); bring(v, fade); setPhase(p); };
    seek = { v, at: performance.now(), go, miss: () => p === 'maju' ? white(FADE.white) : startPutaran(FADE.diam) };
  }
  function white(fade: number) { seek = null; bring(layers.akhir, fade); setPhase('putih'); }

  /** satu langkah mesin keadaan; dipanggil tiap frame */
  function step() {
    if (!loaded || !active || busy) return;
    if (fallback) {
      if (!opened) return;
      const p: Phase = want === 'maju' ? 'putih' : 'putaran';
      if (p !== phase) { if (phase === 'awal') place(layers[p === 'putih' ? 'akhir' : 'diam']); else bring(layers[p === 'putih' ? 'akhir' : 'diam'], FADE.still); setPhase(p); }
      return;
    }
    // dihentikan dari luar (pin GSAP dipasang ulang saat ukuran layar berubah, gangguan sistem): lanjutkan
    if (!seek && isVideo(cur) && cur.paused && !cur.ended) play(cur);
    if (seek) {
      const k = seek;
      if (!k.v.seeking && k.v.readyState >= 2) { seek = null; k.go(); }
      else if (performance.now() - k.at > 1500 && (ready(vids.putaran) || phase === 'maju')) { seek = null; k.miss(); }
      return;
    }
    const { masuk, putaran, maju, mundur } = vids;
    switch (phase) {
      case 'awal':
        if (masuk?.currentTime) { if (opened) rewind(masuk); } // masih dipancing (add): mulai dari karton tertutup
        else if (opened && ready(masuk)) turn(masuk!, 0, 'masuk', FADE.masuk);
        break;
      case 'masuk':
        ahead(masuk!, putaran);
        if (masuk!.ended && ready(putaran)) startPutaran(0);
        break;
      case 'putaran':
        // sesudah layar diputar: gambar diam ditahan sampai Putaran versi baru siap
        if (cur !== putaran) { if (ready(putaran)) startPutaran(FADE.diam); }
        else if (maju?.currentTime) rewind(maju);
        else if (want === 'maju') {
          if (ready(maju)) turn(maju!, 0, 'maju', FADE.maju);
          else if (broken.has('maju')) white(FADE.still);
        }
        break;
      case 'maju':
        if (want === 'diam') {
          const n = Math.min(MAJU_LAST, Math.floor(maju!.currentTime * FPS + .01));
          if (ready(mundur)) turn(mundur!, ((MAJU_LAST - n) / 2 + .25) / FPS, 'mundur', FADE.cut);
          else if (ready(putaran)) startPutaran(FADE.diam);
        } else if (maju!.ended) setPhase('putih');
        break;
      case 'putih':
        if (want === 'diam') {
          if (ready(mundur)) turn(mundur!, 0, 'mundur', cur === layers.akhir ? FADE.diam : FADE.cut);
          else if (ready(putaran) && (broken.has('mundur') || vids.mundur)) startPutaran(FADE.still);
        }
        break;
      case 'mundur':
        ahead(mundur!, putaran);
        if (want === 'maju' && ready(maju)) {
          const n = Math.max(0, MAJU_LAST - 2 * Math.floor(mundur!.currentTime * FPS + .01));
          turn(maju!, (n + .25) / FPS, 'maju', FADE.cut);
        } else if (mundur!.ended && ready(putaran)) startPutaran(FADE.diam);
        break;
    }
  }

  mq.addEventListener('change', () => {
    if (!loaded || fallback) return;
    // versi lama dibuang; gambar diam (ikut berganti lewat <picture>) menahan layar sampai versi baru siap
    dropVideos();
    if (phase === 'awal') place(layers.awal);
    else {
      const end = want === 'maju';
      place(layers[end ? 'akhir' : 'diam']);
      setPhase(end ? 'putih' : 'putaran', 'orientasi');
    }
    loadVideos();
  });

  return {
    get phase() { return phase; }, get fallback() { return fallback; }, get want() { return want; }, log,
    get busy() { return busy || !!seek; },
    /** detik yang sedang tampil (nada navbar, tombol +) */
    time: () => isVideo(cur) ? cur.currentTime : 0,
    /** detik video yang tersisa sampai keadaan yang dituju */
    left: () => isVideo(cur) && !cur.loop && cur.duration ? cur.duration - cur.currentTime : 0,
    /** detik nyata (menurut kecepatan putar) sampai Maju habis di cahaya terang */
    soon: () => phase === 'maju' && isVideo(cur) && cur.duration ? (cur.duration - cur.currentTime) / cur.playbackRate : Infinity,
    /** kemajuan dari diam (0) ke cahaya putih (1) */
    along: () => phase === 'putih' ? 1 : phase === 'maju' && isVideo(cur) ? cur.currentTime / (cur.duration || 10) : phase === 'mundur' && isVideo(cur) ? 1 - cur.currentTime / (cur.duration || 5) : 0,
    step,
    load() {
      if (loaded) return;
      loaded = true;
      for (const n of ['awal', 'diam', 'akhir'] as Still[]) {
        const d = document.createElement('div'); d.className = 'f-still'; d.innerHTML = still(n); d.style.opacity = '0';
        layers[n] = d; root.append(d);
      }
      place(layers[fallback ? 'diam' : 'awal']);
      if (!fallback) setTimeout(loadVideos, 60); // tugas tersendiri (D-120)
    },
    set(w: Want) { want = w; },
    /** portal cukup terbuka: Masuk boleh mulai */
    open() { opened = true; },
    /** portal tertutup penuh: ulang dari karton tertutup */
    reset() {
      opened = false; want = 'diam';
      if (!loaded || phase === 'awal') return;
      place(layers[fallback ? 'diam' : 'awal']); setPhase('awal');
    },
    /** pengguna sudah sampai di batas: keadaan yang dituju langsung dibaurkan masuk */
    force() {
      if (!loaded || busy) return;
      if (want === 'maju') { if (phase !== 'putih') white(FADE.white); }
      else if (phase === 'maju' || phase === 'mundur' || phase === 'putih') {
        if (fallback) return;
        if (ready(vids.putaran)) { seek = null; startPutaran(FADE.diam); }
        else { seek = null; bring(layers.diam, FADE.diam); setPhase('putaran', 'gambar diam'); }
      }
    },
    /** terlihat atau tidak: semua video berhenti di luar layar dan saat tab tersembunyi */
    active(on: boolean) {
      if (on === active) return;
      active = on;
      if (!on) { for (const v of Object.values(vids)) v.pause(); }
      else if (isVideo(cur) && !cur.ended && !seek) play(cur);
    },
    /** kecepatan putar bagian yang berjalan sekali. Bertingkat 0,5 dan jarang diganti: tiap pergantian membuat WebKit
     *  menyetel ulang jam videonya, dan di awal putar bisa melompat */
    rate(r: number) {
      if (!isVideo(cur) || cur.loop || busy || seek || cur.currentTime < .2) return;
      const k = Math.min(MAX_RATE, Math.max(1, Math.ceil(r * 2 - .2) / 2)), now = performance.now();
      if (cur.playbackRate === k || now - rateAt < 300) return;
      cur.playbackRate = k; rateAt = now;
    },
    get playing() { return Object.values(vids).filter(v => !v.paused).map(v => v.dataset.part); },
    el: () => cur,
  };
}
export type FormulaVideo = ReturnType<typeof createFormulaVideo>;
