// Intro (D-046, memperbarui D-044 dan D-045). Alur dari pengguna; semua angka di TIMING (media.ts).
// 1. Loading: latar Espresso polos. Logo kaca 3D naik dari bawah ke tengah sambil berputar, lalu berputar pelan (acuan Bright Biotech).
//    Empat sudut (acuan Duyu): wordmark kiri atas, persentase kanan atas, dua kalimat di bawah.
//    Persentase jujur: mengikuti pemuatan aset Hero (font, gambar Serum, cahaya, aset logo) berbobot ukuran berkas,
//    tetapi tidak lebih cepat dari kurva minLoad, jadi tidak melompat ke 100 % saat semuanya sudah di cache.
// 2. Setelah 100 %: logo naik cepat keluar layar, teks sudut naik keluar dari maskernya, wordmark besar naik masuk di tengah.
// 3. Membuka: garis tipis tergambar dari atas membelah layar dan wordmark; belahan kanan mulai naik lebih dulu dan pelan,
//    belahan kiri menyusul lebih cepat dan menyalip (acuan True Kind 04 → 05). Hero masuk di bawahnya; akhir gerak = Hero normal.
// Esc melewati kapan saja (tanpa tombol, D-049: Intro tidak berisi elemen yang bisa difokus). Klip macet atau gagal → Intro dilewati. Intro tampil setiap kali halaman
// dimuat (D-066); hanya prefers-reduced-motion yang tidak melihatnya (index.html). Hero tidak menunggu Intro: gambar Serum tetap LCP (fetchpriority=high).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Hero } from '../hero/hero';
import { CLIPS, INERT_SEL, PHONE_MQ, TIMING, TIMING_PHONE, type ClipSet } from './media';

declare global { interface Window { __introRun?: boolean; __intro?: Record<string, number> } }

export function runIntro(hero: Hero) {
  window.__introRun = true;
  // HP: waktu lebih rapat (D-056); skrip sebaris page.ts sudah memutar klip dengan T.clipRate sejak HTML diurai
  const T = matchMedia(PHONE_MQ).matches ? { ...TIMING, ...TIMING_PHONE } : TIMING;
  const root = document.documentElement;
  const intro = document.getElementById('intro');
  const idle = (f: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 1200));
  const done = () => { ScrollTrigger.refresh(); idle(hero.preloadOthers); }; // D-110 L-27
  if (!intro || !root.classList.contains('intro-on')) { intro?.remove(); done(); return; }

  const q = <E extends Element = HTMLElement>(s: string) => intro.querySelector<E>(s)!;
  const panL = q('.ip-l'), panR = q('.ip-r');
  const words = [...intro.querySelectorAll<HTMLElement>('.iw-in')];
  const line = q('.intro-line');
  const logo = q('.intro-logo'), media = q('.intro-media');
  const cornerLines = [...intro.querySelectorAll<HTMLElement>('.intro-ui .mi')];
  const pct = q('.pct');
  const heroImg = document.querySelector<HTMLImageElement>('.hero .prod img')!;
  const theme = document.querySelector<HTMLMetaElement>('meta[name=theme-color]');
  const themeIvory = theme?.content;
  if (theme) theme.content = '#3D272B';

  // ukuran waktu tiap tahap untuk laporan dan pengujian (window.__intro, ms sejak runIntro)
  const t0 = performance.now();
  const mark = (k: string) => { (window.__intro ??= {})[k] = Math.round(performance.now() - t0); };
  (window.__intro ??= {}).jsStart = Math.round(t0); // satu-satunya tanda yang diukur dari awal navigasi

  // ---- klip video (bila CLIPS diisi) ----
  const vids = Object.fromEntries([...media.querySelectorAll<HTMLVideoElement>('video')].map(v => [v.dataset.c, v])) as Record<'enter' | 'loop' | 'exit', HTMLVideoElement | undefined>;
  const clipSet: ClipSet | null = CLIPS ? (media.dataset.k === 'portrait' && CLIPS.portrait ? CLIPS.portrait : CLIPS.landscape) : null;
  // Klip putar (loop) cukup untuk memakai jalur klip; klip masuk dan keluar boleh menyusul (lihat media.ts).
  const useClips = !!(clipSet && vids.loop);
  const hasEnter = useClips && !!(clipSet!.enter && vids.enter), hasExit = useClips && !!(clipSet!.exit && vids.exit);
  const clipNames = (['enter', 'loop', 'exit'] as const).filter(c => c === 'loop' ? useClips : c === 'enter' ? hasEnter : hasExit);

  // ---- progres muat yang jujur: bobot ≈ ukuran berkas (KB) ----
  const decodeImg = (img: HTMLImageElement) => (img.complete && img.naturalWidth ? Promise.resolve() : img.decode()).catch(() => {});
  const canPlay = (v: HTMLVideoElement) => new Promise<void>(r => {
    if (v.readyState >= 4) return r();
    v.addEventListener('canplaythrough', () => r(), { once: true });
  });
  const clipKb = (c: 'enter' | 'loop' | 'exit') => {
    const v = vids[c]!, s = clipSet![c]!.sources;
    return (s.find(x => v.currentSrc.endsWith(x.src)) ?? s[0]).kb;
  };
  const fonts = document.fonts;
  const tasks: [number, Promise<unknown>][] = [
    [14, fonts ? fonts.load('400 1em Marcellus') : Promise.resolve()],
    [24, fonts ? fonts.load('400 1em Inter') : Promise.resolve()],
    [12, fonts ? fonts.load('italic 400 1em "Instrument Serif"') : Promise.resolve()],
    [60, decodeImg(heroImg)],
    [12, hero.glowReady],
    ...(useClips
      ? clipNames.map(c => [clipKb(c), canPlay(vids[c]!)] as [number, Promise<unknown>])
      : [[10, Promise.all([...intro.querySelectorAll<HTMLImageElement>('img')].map(decodeImg))] as [number, Promise<unknown>]]),
  ];
  const total = tasks.reduce((s, [w]) => s + w, 0);
  let loaded = 0;
  tasks.forEach(([w, p]) => Promise.resolve(p).catch(() => {}).then(() => { loaded += w; if (loaded >= total) mark('loaded'); }));

  // angka tampil = min(muat sebenarnya, kurva waktu minLoad), dikejar halus; teks diubah hanya bila angkanya berubah
  const curve = gsap.parseEase('power1.inOut');
  // Lama loading minimum dihitung dari awal navigasi (layar Espresso dan animasi CSS sudah tampil sejak paint pertama),
  // jadi bila JS terlambat (jaringan lambat) Intro tidak ikut memanjang; setelah JS tiba angka tetap naik paling sedikit 1,2 dtk.
  const minLoad = Math.max(1.2, T.minLoad - t0 / 1000);
  let shown = 0, lastPct = 0, logoSettled = false, leaving = false;
  function progressTick() {
    const el = (performance.now() - t0) / 1000;
    const target = Math.min(loaded / total, curve(Math.min(1, el / minLoad)));
    shown += (target - shown) * .18;
    if (target - shown < .002) shown = target;
    const n = Math.floor(shown * 100 + 1e-6);
    if (n !== lastPct) { pct.textContent = `${n}%`; lastPct = n; }
    if (leaving || !logoSettled) return;
    if (n >= 100) { leaving = true; mark('p100'); gsap.delayedCall(T.hold100, leave); }
    else if (el > T.maxLoad) { leaving = true; mark('maxLoad'); leave(); } // aset terlalu lama: lanjut dengan angka apa adanya
  }
  gsap.ticker.add(progressTick);

  // ---- selesai / lewati ----
  let finished = false;
  const tweens: (gsap.core.Animation | undefined)[] = [];
  function cleanup() {
    gsap.ticker.remove(progressTick);
    gsap.ticker.remove(clipTick);
    tweens.forEach(t => t?.kill());
    Object.values(vids).forEach(v => v?.pause());
  }
  // Selesai dipecah menjadi beberapa tugas pendek (TBT): sembunyikan lapisan dulu, lalu lepas inert, lalu buang DOM-nya.
  function finish() {
    if (finished) return; finished = true;
    mark('done');
    cleanup();
    intro!.style.display = 'none';
    root.classList.remove('intro-on');
    if (theme && themeIvory) theme.content = themeIvory;
    document.removeEventListener('keydown', onKey);
    setTimeout(() => {
      document.querySelectorAll<HTMLElement>(INERT_SEL).forEach(e => { e.inert = false; });
      setTimeout(() => { intro!.remove(); done(); }, 0);
    }, 0);
  }
  function skip() {
    if (finished) return;
    mark('skip');
    cleanup();
    hero.enterSkip();
    gsap.to(intro, { autoAlpha: 0, duration: .25, ease: 'power1.out', onComplete: finish });
  }
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') skip(); };
  document.addEventListener('keydown', onKey);

  // keadaan klip video (dideklarasikan sebelum dipakai: clipEnter() dipanggil di bawah)
  let active: HTMLVideoElement | undefined, lastT = -1, lastMove = t0, playStart = 0, wantExit = false, exiting = false, prevLoopT = 0;
  let pendingSince = 0, exitClip = false;
  let onExit: () => void = () => {};
  let enterDone: () => void = () => {};

  hero.enterFrom();

  // ---- 1. Loading: sudut masuk, logo masuk lalu berputar pelan ----
  // Sudut dan logo (still) masuk lewat animasi CSS sejak paint pertama, tanpa menunggu bundel JS (penting di jaringan lambat).
  // GSAP mengambil alih setelahnya: animasi CSS dimatikan dan keadaan akhirnya ditulis sebagai transform inline (tanpa lompatan).
  const handOver = (els: HTMLElement[], vars: gsap.TweenVars) => { els.forEach(e => { e.style.animation = 'none'; }); gsap.set(els, vars); };
  // tinggi kotak logo dibaca sekali di awal (sebelum ada tulisan gaya), supaya leave() tidak memaksa layout
  const logoH = logo.offsetHeight;
  const offAbove = () => -(innerHeight / 2 + logoH * .62);
  let sway: gsap.core.Timeline | undefined;

  if (useClips) clipEnter();
  else {
    // tunggu animasi masuk CSS selesai (bisa sudah selesai sebelum JS tiba); cadangan waktu bila getAnimations tidak ada
    const anims = typeof media.getAnimations === 'function' ? [...logo.getAnimations(), ...media.getAnimations()] : [];
    if (anims.length) Promise.all(anims.map(a => a.finished)).then(settle, settle);
    else setTimeout(settle, Math.max(0, (T.logoIn + .25) * 1000 - t0));
  }
  function settle() {
    if (finished) return;
    mark('logoIn');
    logoSettled = true;
    // Hemat TBT: GSAP membaca getComputedStyle saat pertama menyentuh elemen. Lakukan di waktu luang selama loading,
    // satu kelompok per tugas, supaya frame saat logo keluar tidak menanggung semuanya sekaligus.
    const warm: (() => void)[] = [
      () => handOver(cornerLines, { y: 0, yPercent: 0 }),
      () => gsap.set(words, { y: 0, yPercent: 115 }),
      () => gsap.set(line, { scaleY: 0, autoAlpha: 1 }),
      () => gsap.set([panL, panR], { yPercent: 0 }),
    ];
    const next = () => { const f = warm.shift(); if (f && !leaving) { f(); idle(next); } };
    idle(next);
    if (useClips) return;
    handOver([logo], { xPercent: -50, yPercent: -50, x: 0, y: 0 });
    handOver([media], { transformPerspective: 1100, rotationY: 0, scale: 1 });
    // berputar pelan: goyang pada sumbu Y dan melayang tipis (pengganti klip putar)
    sway = gsap.timeline({ repeat: -1 })
      .to(media, { rotationY: 16, duration: 1.3, ease: 'sine.inOut' })
      .to(media, { rotationY: -16, duration: 2.6, ease: 'sine.inOut' })
      .to(media, { rotationY: 0, duration: 1.3, ease: 'sine.inOut' });
    tweens.push(sway, gsap.to(logo, { y: -6, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
  }

  // ---- 2 dan 3. Keluar, wordmark, garis, membuka ----
  // Lapisan: latar Espresso .intro < logo < belahan (transparan selama loading, membawa wordmark) < garis < sudut < tombol.
  // Tepat sebelum garis, logo sudah keluar layar: latar dipindah ke kedua belahan (.split), tak terlihat karena warnanya sama.
  function leave() {
    if (finished) return;
    mark('leave');
    if (useClips) clipExit(out); else out();
  }
  function out() {
    if (finished) return;
    const tl = gsap.timeline({ onComplete: () => { setTimeout(finish, 0); } }); // tugas baru: tidak menumpuk dengan clearProps Hero di frame terakhir
    tweens.push(tl);
    let logoOut = T.logoOut;
    if (exitClip) logoOut = clipSet!.exit!.duration / T.clipRate;
    else if (useClips) {
      // belum ada klip keluar: seluruh lapisan video naik keluar layar, loop tetap berputar cepat
      tl.to(logo, { yPercent: -100, duration: logoOut, ease: 'power3.in' }, 0);
    } else {
      sway?.kill(); gsap.killTweensOf(logo);
      tl.to(logo, { y: offAbove(), duration: logoOut, ease: 'power3.in' }, 0)
        .to(media, { rotationY: '+=140', duration: logoOut, ease: 'power2.in' }, 0);
    }
    if (cornerLines[0].style.animation !== 'none') handOver(cornerLines, { y: 0, yPercent: 0 });
    tl.to(cornerLines, { yPercent: -110, duration: T.cornersOut, ease: 'power2.in', stagger: .04 }, .05);
    const tw = Math.max(.35, logoOut * .6);                  // wordmark mulai saat logo sudah melewati tengah atas
    tl.add(() => mark('word'), tw)
      .fromTo(words, { y: 0, yPercent: 115 }, { yPercent: 0, duration: T.wordIn, ease: 'power3.out' }, tw);
    const tLine = Math.max(tw + T.wordIn + T.wordHold, logoOut + .05);
    tl.add(() => {
      mark('line');
      intro!.classList.add('split');
      // lapisan logo (klip: frame terakhir penuh layar) disembunyikan, supaya Hero terlihat saat belahan naik
      logo.style.visibility = 'hidden';
      Object.values(vids).forEach(v => v?.pause());
    }, tLine)
      .to(line, { scaleY: 1, duration: T.line, ease: 'power2.inOut' }, tLine);
    const tOpen = tLine + T.line + .05;
    tl.add(() => { mark('open'); if (theme && themeIvory) theme.content = themeIvory; }, tOpen)
      .to(line, { autoAlpha: 0, duration: .35, ease: 'power1.in' }, tOpen + .1)
      .to(panR, { yPercent: -100, duration: T.openR, ease: 'power2.inOut' }, tOpen)
      .to(panL, { yPercent: -100, duration: T.openL, ease: 'power3.inOut' }, tOpen + T.openLDelay);
    hero.enter(tl, tOpen + T.heroAt, T.heroK);
  }

  // ---- klip video: masuk → putar (loop) → keluar ----
  // Ganti klip tanpa kedipan: klip berikutnya diputar dulu, baru ditampilkan setelah frame pertamanya tersaji.
  // Klip berikutnya diletakkan tepat di belakang klip aktif (.next, terlihat tetapi tertutup), lalu dinaikkan setelah frame
  // pertamanya tersaji. Video yang tidak terlihat sama sekali bisa tidak pernah memanggil requestVideoFrameCallback,
  // jadi ada cadangan: event playing + 120 ms, dan batas 600 ms (hanya bila sudah ada frame; tanpa frame = macet, lihat clipTick).
  // Klip lama tetap terlihat di bawah (.prev) sampai klip baru menyajikan frame sesudah pertukaran. Tanpa ini Chrome kadang
  // menampilkan satu frame tanpa video di sambungan (lapisan video baru belum terkomposit; screencast 390×844, 3–4 dari 12 run).
  function retire(old: HTMLVideoElement, next: HTMLVideoElement) {
    old.classList.remove('on'); old.classList.add('prev');
    let done = false;
    const fin = () => { if (done) return; done = true; old.classList.remove('prev'); old.pause(); };
    if (typeof next.requestVideoFrameCallback === 'function') next.requestVideoFrameCallback(() => requestAnimationFrame(() => requestAnimationFrame(fin)));
    setTimeout(fin, 300);
  }
  function show(v: HTMLVideoElement, after?: () => void) {
    let swapped = false;
    pendingSince = performance.now();
    const swap = () => {
      if (swapped || finished) return; swapped = true; pendingSince = 0;
      v.classList.add('on'); v.classList.remove('next');
      if (active && active !== v) retire(active, v);
      active = v; lastT = -1; lastMove = performance.now(); after?.();
    };
    v.dataset.go = '1';
    v.classList.add('next');
    v.play()?.catch(() => skip());
    if (typeof v.requestVideoFrameCallback === 'function') v.requestVideoFrameCallback(() => swap());
    v.addEventListener('playing', () => setTimeout(swap, 120), { once: true });
    setTimeout(() => { if (v.readyState >= 2) swap(); }, 600);
  }
  function clipEnter() {
    // Sumber dan "pancingan" unduh iOS (play lalu pause) untuk klip berikutnya diatur skrip sebaris secara berurutan (page.ts).
    const { enter, loop } = vids;
    // kecepatan dasar klip (juga diset skrip sebaris; diulang di sini bila pemuatan sumber mengembalikannya ke 1)
    Object.values(vids).forEach(v => { if (v) v.defaultPlaybackRate = v.playbackRate = T.clipRate; });
    gsap.ticker.add(clipTick);
    if (!hasEnter || !enter) {
      // tanpa klip masuk: loop sudah berputar sejak HTML diurai, lapisan video naik dari bawah lewat animasi CSS (.rise)
      loop!.classList.add('on'); active = loop;
      if (loop!.paused) loop!.play()?.catch(() => skip());
      // lapisan baru naik setelah frame pertama loop tersaji (.lift dari skrip sebaris, lihat page.ts); tunggu naiknya selesai
      const settled = () => { if (finished) return; handOver([logo], { y: 0, yPercent: 0 }); settle(); }; // y eksplisit: GSAP membaca translateY(100%) CSS sebagai y px
      const afterLift = () => requestAnimationFrame(() => {
        const anims = typeof logo.getAnimations === 'function' ? logo.getAnimations() : [];
        if (anims.length) Promise.all(anims.map(a => a.finished)).then(settled, settled);
        else setTimeout(settled, T.logoIn * 1000);
      });
      if (intro!.classList.contains('lift')) afterLift(); else intro!.addEventListener('lift', afterLift, { once: true });
      return;
    }
    enter.classList.add('on'); active = enter;
    if (enter.paused) enter.play()?.catch(() => skip());
    // klip masuk sudah berputar sejak HTML diurai; bila main thread sibuk, ia bisa selesai sebelum listener ini terpasang
    let toLoop = false;
    const next = () => { if (!toLoop) { toLoop = true; show(loop!, settle); } };
    if (enter.ended) next(); else enter.addEventListener('ended', next, { once: true });
    enterDone = next;
  }
  function clipExit(then: () => void) {
    onExit = then;
    const loop = vids.loop!;
    // setelah 100 %: loop dipercepat; klip keluar dimulai dari pose depan dengan kecepatan putar yang sama
    loop.playbackRate = (CLIPS!.loopRush ?? 3) * T.clipRate;
    mark('rush');
    // Tanpa klip Keluar, atau klip Keluar belum cukup termuat (maxLoad di jaringan lambat): lapisan video naik keluar layar
    // sambil loop berputar cepat, daripada menunggu unduhan dengan loop berputar 3×.
    exitClip = hasExit && vids.exit!.readyState >= 3;
    if (!exitClip) { then(); return; }
    wantExit = true;
    // Klip Keluar disiapkan tepat di belakang loop (.next) dengan frame 0-nya (pose depan) sudah tersaji, jadi pergantian
    // di titik lingkar terjadi pada frame yang sama, tanpa menunggu frame pertama klip baru.
    const exit = vids.exit!;
    if (exit.readyState >= 2) { exit.pause(); if (exit.currentTime) exit.currentTime = 0; exit.classList.add('next'); }
    if (!CLIPS!.exitFromFront || active !== loop) startExit();
  }
  function startExit() {
    if (exiting) return; exiting = true;
    mark('clipExit');
    const exit = vids.exit!, loop = vids.loop!;
    exit.playbackRate = T.clipRate;
    if (active === loop && exit.classList.contains('next') && exit.readyState >= 2 && !exit.seeking) {
      exit.dataset.go = '1';
      exit.play()?.catch(() => skip());
      exit.classList.replace('next', 'on'); retire(loop, exit);
      active = exit; lastT = -1; lastMove = performance.now();
      onExit();
    } else show(exit, onExit);              // cadangan: klip Keluar belum siap di belakang loop
  }
  function clipTick() {
    if (finished || !active) return;
    const v = active, now = performance.now(), ct = v.currentTime;
    if (v.dataset.fail || v.error) { skip(); return; }
    if (ct !== lastT) { lastT = ct; lastMove = now; if (!playStart && ct > 0) { playStart = now; mark('clipStart'); } }
    if (!playStart && now - t0 > T.startMax * 1000) { skip(); return; }                               // klip masuk tidak pernah mulai
    if (playStart && !v.ended && !v.paused && now - lastMove > T.stallMax * 1000) { skip(); return; } // macet
    if (pendingSince && now - pendingSince > (T.stallMax + .6) * 1000) { skip(); return; }            // klip berikutnya tak kunjung punya frame
    if (v === vids.enter && v.ended) enterDone();                                                       // cadangan bila event ended terlewat
    // Keluar dari pose depan: ganti saat loop melingkar (currentTime mundur). Frame loop yang masih tersaji saat itu adalah
    // 87–89 (diukur, scripts/intro-seams.mjs): dengan playbackRate 3 loop maju 1,5 frame per frame layar, jadi frame 0 Keluar
    // menyambung dengan langkah gerak yang sama. Klip Keluar sudah tersaji di belakang loop, jadi pergantiannya di frame yang sama.
    if (wantExit && !exiting && v === vids.loop) {
      if (ct < prevLoopT) startExit();
      prevLoopT = ct;
    }
  }
}
