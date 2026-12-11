// Video formula (D-071), dua versi yang dipilih lewat ?video=scrub | ?video=segment di build yang sama.
//   A. scrub: posisi video = posisi scroll (maju dan mundur). H.264 dengan GOP pendek (keyframe tiap 5 frame), supaya
//      seek cepat di Chrome dan Safari; berkas diunduh utuh (blob) sebelum dipakai, jadi seek tidak menunggu jaringan.
//      Seek baru dikirim setelah seek sebelumnya selesai (tidak menumpuk).
//   B. segment: scroll memicu putar dari satu perhentian ke berikutnya lalu berhenti. Mundur memutar berkas terbalik
//      (waktu terbalik = durasi − waktu), lalu berkas maju di-seek ke perhentian yang sama dan ditukar lagi.
// Dimuat malas (story.ts memanggil load() saat About mendekati viewport). Audio sudah dibuang saat encode.
// Gagal dimuat (404, codec): onFail() → story.ts memakai gambar diam per perhentian.
import { TIMES, VIDEO_END } from './plan';

export type Mode = 'scrub' | 'segment';
/** Rekomendasi default bila tanpa ?video (lihat reports/d071-dev/README.md) */
export const DEFAULT_MODE: Mode = 'segment';

const AV1 = 'video/mp4; codecs="av01.0.08M.10"', H264 = 'video/mp4; codecs="avc1.640028"';
type Src = { src: string; type: string };
/** Berkas per versi: desktop dan HP (≤ 720p). Ukuran dan alasan encode di laporan. */
export const FILES: Record<Mode, { desk: Src[]; phone: Src[]; deskRev?: Src[]; phoneRev?: Src[] }> = {
  scrub: {
    desk: [{ src: '/video/formula/scrub-desktop-h264.mp4', type: H264 }],
    phone: [{ src: '/video/formula/scrub-mobile-h264.mp4', type: H264 }],
  },
  segment: {
    desk: [{ src: '/video/formula/seg-desktop-av1.mp4', type: AV1 }, { src: '/video/formula/seg-desktop-h264.mp4', type: H264 }],
    phone: [{ src: '/video/formula/seg-mobile-av1.mp4', type: AV1 }, { src: '/video/formula/seg-mobile-h264.mp4', type: H264 }],
    deskRev: [{ src: '/video/formula/seg-desktop-rev-av1.mp4', type: AV1 }, { src: '/video/formula/seg-desktop-rev-h264.mp4', type: H264 }],
    phoneRev: [{ src: '/video/formula/seg-mobile-rev-av1.mp4', type: AV1 }, { src: '/video/formula/seg-mobile-rev-h264.mp4', type: H264 }],
  },
};
/** kecepatan putar versi B antar-perhentian */
export const SEGMENT_RATE = 1.6;

export interface Metrics { mode: Mode; src?: string; revSrc?: string; loadStart?: number; readyMs?: number; fullMs?: number; revReadyMs?: number; failed?: string; seeks: number }

function makeVideo(box: HTMLElement, sources: Src[], cls: string, src?: string) {
  const v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true;
  v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.className = cls;
  if (src) v.src = src;
  else for (const s of sources) { const e = document.createElement('source'); e.src = s.src; e.type = s.type; v.append(e); }
  box.append(v);
  return v;
}
/** versi A: berkas diunduh utuh dulu (blob), supaya setiap seek saat scroll langsung dari memori, tidak menunggu jaringan */
async function wholeFile(sources: Src[]) {
  const probe = document.createElement('video');
  const s = sources.find(x => probe.canPlayType(x.type)) ?? sources[sources.length - 1];
  const r = await fetch(s.src);
  if (!r.ok) throw new Error(`video ${r.status}`);
  return { url: URL.createObjectURL(await r.blob()), src: s.src };
}
const seekTo = (v: HTMLVideoElement, t: number) => new Promise<void>(done => {
  if (Math.abs(v.currentTime - t) < .001) return done();
  v.addEventListener('seeked', () => done(), { once: true });
  v.currentTime = t;
});

export function createVideo(box: HTMLElement, mode: Mode, phone: boolean, hooks: { onFail(why: string): void; onFirstFrame(): void; onArrive(): void }) {
  const m: Metrics = { mode, seeks: 0 };
  (window as unknown as { __formula: Metrics }).__formula = m;
  let fwd: HTMLVideoElement | null = null, rev: HTMLVideoElement | null = null;
  let failed = false;
  const fail = (why: string) => { if (failed) return; failed = true; m.failed = why; hooks.onFail(why); };

  // ---------- A. scrub ----------
  let want = 0, raf = 0;
  const pump = () => {
    raf = 0;
    if (!fwd || failed || fwd.readyState < 1) return;
    if (!fwd.seeking && Math.abs(fwd.currentTime - want) > 1 / 50) { fwd.currentTime = want; m.seeks++; }
    if (Math.abs(fwd.currentTime - want) > 1 / 50) raf = requestAnimationFrame(pump);
  };

  // ---------- B. segment ----------
  let target = 0;          // indeks TIMES yang dituju
  let at = 0;              // indeks perhentian tempat video terakhir berhenti (sama dengan target saat tiba)
  let dir: 1 | -1 | 0 = 0; // arah putar saat ini
  let watch = 0;
  const show = (v: HTMLVideoElement | null) => { fwd?.classList.toggle('on', v === fwd); rev?.classList.toggle('on', v === rev); };
  const stopWatch = () => { cancelAnimationFrame(watch); watch = 0; };
  function arrive() {
    stopWatch(); dir = 0; at = target;
    hooks.onArrive();
  }
  async function goForward() {
    if (!fwd) return;
    if (dir === -1 && rev) { rev.pause(); const t = VIDEO_END - rev.currentTime; await seekTo(fwd, Math.max(0, t)); m.seeks++; show(fwd); }
    dir = 1;
    fwd.playbackRate = SEGMENT_RATE;
    fwd.play().catch(() => {});
    const tick = () => {
      if (!fwd || dir !== 1) return;
      if (fwd.currentTime >= TIMES[target] - .02 || fwd.ended) { fwd.pause(); arrive(); return; }
      watch = requestAnimationFrame(tick);
    };
    stopWatch(); watch = requestAnimationFrame(tick);
  }
  async function goBack() {
    if (!fwd) return;
    // berkas terbalik belum siap: lompat (seek) langsung ke perhentian sebelumnya
    if (!rev || rev.readyState < 3) { fwd.pause(); dir = -1; await seekTo(fwd, TIMES[target]); m.seeks++; if (dir === -1) arrive(); return; }
    if (dir !== -1) { fwd.pause(); await seekTo(rev, Math.max(0, VIDEO_END - fwd.currentTime)); m.seeks++; show(rev); }
    dir = -1;
    rev.playbackRate = SEGMENT_RATE;
    rev.play().catch(() => {});
    const tick = async () => {
      if (!rev || !fwd || dir !== -1) return;
      if (rev.currentTime >= VIDEO_END - TIMES[target] - .02 || rev.ended) {
        rev.pause(); stopWatch();
        const goal = target;
        await seekTo(fwd, TIMES[goal]); m.seeks++;
        if (dir === -1 && goal === target) { show(fwd); arrive(); }
        return;
      }
      watch = requestAnimationFrame(tick);
    };
    stopWatch(); watch = requestAnimationFrame(tick);
  }

  return {
    metrics: m,
    get failed() { return failed; },
    load() {
      if (fwd || failed) return;
      const f = FILES[mode];
      m.loadStart = performance.now();
      if (mode === 'scrub') {
        fwd = makeVideo(box, [], 'on');
        wholeFile(phone ? f.phone : f.desk).then(({ url, src }) => {
          m.fullMs = Math.round(performance.now() - m.loadStart!); m.src = src;
          fwd!.src = url;
        }).catch(() => fail('video failed to load'));
      } else {
        fwd = makeVideo(box, phone ? f.phone : f.desk, 'on');
        (fwd.lastElementChild as HTMLSourceElement).addEventListener('error', () => fail('video failed to load'));
        // berkas maju terunduh penuh (untuk laporan)
        const full = () => { if (!fwd || m.fullMs) return; const b = fwd.buffered; if (b.length && b.end(b.length - 1) >= fwd.duration - .1) { m.fullMs = Math.round(performance.now() - m.loadStart!); fwd.removeEventListener('progress', full); } };
        fwd.addEventListener('progress', full);
      }
      fwd.addEventListener('error', () => { if (fwd?.getAttribute('src') || fwd?.currentSrc) fail('video error'); });
      fwd.addEventListener('loadeddata', () => hooks.onFirstFrame(), { once: true });
      // versi A: posisi yang diminta sebelum metadata ada diterapkan begitu bisa di-seek
      fwd.addEventListener('loadedmetadata', () => { if (mode === 'scrub' && !raf) raf = requestAnimationFrame(pump); }, { once: true });
      fwd.addEventListener('canplaythrough', () => {
        m.readyMs = Math.round(performance.now() - m.loadStart!); if (!m.src) m.src = fwd!.currentSrc;
        // berkas terbalik (versi B) baru dimuat setelah berkas maju siap, supaya tidak berebut jaringan
        const rs = phone ? f.phoneRev : f.deskRev;
        if (rs && !rev) {
          const t0 = performance.now();
          rev = makeVideo(box, rs, '');
          rev.addEventListener('canplaythrough', () => { m.revReadyMs = Math.round(performance.now() - t0); m.revSrc = rev!.currentSrc; }, { once: true });
        }
      }, { once: true });
      // iOS: preload saja kadang tidak mengunduh; play lalu pause di frame 0 memancing unduhan
      if (mode === 'segment') fwd.play().then(() => { if (dir === 0 && target === 0) { fwd!.pause(); fwd!.currentTime = 0; } }).catch(() => {});
    },
    /** versi A: waktu yang diinginkan */
    scrub(t: number) { want = t; if (!raf) raf = requestAnimationFrame(pump); },
    /** versi B: tujuan baru (indeks TIMES) */
    segment(next: number) {
      if (next === target || !fwd || failed) return;
      const forward = next > target;
      target = next;
      if (forward) goForward(); else goBack();
    },
    /** versi B: apakah video sudah tiba di tujuan */
    get arrived() { return mode === 'scrub' || (dir === 0 && at === target); },
    get target() { return target; },
    /** waktu video sekarang (HP: geser potongan mengikuti waktu) */
    time() {
      if (!fwd) return 0;
      if (rev && rev.classList.contains('on')) return VIDEO_END - rev.currentTime;
      return fwd.currentTime;
    },
  };
}
export type FormulaVideo = ReturnType<typeof createVideo>;
