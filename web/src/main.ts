import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './styles/tokens.css';
import './styles/base.css';
import './styles/nav.css';
import './styles/hero.css';
import './styles/intro.css';
import './styles/story.css';
import './styles/human.css';
import './styles/outro.css';
import { initNav } from './nav';
import { initTheme } from './theme';
import { initHero } from './hero/hero';
import { runIntro } from './intro/intro';
import { initStory } from './story/story';
import { initHuman } from './story/human';
import { initStudio } from './studio/gate';
import { initOutro } from './outro/gate';

// D-110 L-27: muat ulang tanpa hash selalu mulai di Hero (bukan letak scroll yang dipulihkan browser). Dengan hash, browser ke section-nya.
if (location.pathname !== '/studio' && !location.hash) { history.scrollRestoration = 'manual'; ScrollTrigger.clearScrollMemory('manual'); scrollTo(0, 0); } // ScrollTrigger mengembalikan nilai asal ('auto') tiap refresh; clearScrollMemory menjadikan 'manual' nilai asalnya

// Halaman sudah lengkap tanpa JS (markup dirender saat build). Inisialisasi dipecah menjadi beberapa tugas pendek
// setelah paint pertama, supaya perhitungan style awal dan kerja JS tidak menumpuk menjadi satu tugas panjang (TBT).
const nextTask = () => new Promise<void>(r => setTimeout(r, 0));
const afterPaint = () => new Promise<void>(r => requestAnimationFrame(() => setTimeout(r, 0)));

// Tautan # menggulir halus. Hanya selama klik: scroll-behavior: smooth yang tetap membuat pemulihan letak scroll oleh browser
// dan ScrollTrigger ikut teranimasi lalu terputus, sehingga muat ulang mendarat di puncak halaman.
document.addEventListener('click', (e) => {
  if (!(e.target as Element).closest?.('a[href^="#"]') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.style.scrollBehavior = 'smooth';
  setTimeout(() => { document.documentElement.style.scrollBehavior = ''; }, 100);
}, true);

(async () => {
  // D-105: dibuka langsung di /studio: Studio dulu, halaman di belakangnya menyusul
  const studio = initStudio();
  await studio.direct;
  await afterPaint();
  initNav();
  const hero = initHero(document.querySelector<HTMLElement>('.hero')!);
  const theme = initTheme(() => hero.retheme());
  await nextTask();
  // D-071 About + formula; D-072 mode gelap hanya Hero; D-073 warna navbar mengikuti latar
  const story = document.getElementById('story')!;
  const nav = document.querySelector<HTMLElement>('.nav')!;
  // D-074: Hero → About satu gerak di tempat; tema terang (D-072) diatur dari posisi transisi yang sama
  const cerita = initStory(story, document.querySelector<HTMLElement>('.hero')!, {
    navTone: (tone) => { if (tone === 'light') nav.dataset.tone = 'light'; else delete nav.dataset.tone; },
    theme: (inHero) => theme?.hero(inHero),
  });
  (window as unknown as { __story: unknown }).__story = cerita;
  // D-098: sesudah initStory, supaya ScrollTrigger di-refresh dari atas ke bawah
  const human = (window as unknown as { __human: unknown }).__human = initHuman(document.getElementById('human')!, cerita);
  initOutro(document.getElementById('collection')!); // D-108
  // di /studio keduanya menunggu Studio ditutup
  studio.page(human, () => {
    runIntro(hero);
    hero.start3d(); // D-068, D-070: 3D dimuat selama Intro berjalan (stage3d.ts)
  });
})();
