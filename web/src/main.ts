import './styles/tokens.css';
import './styles/base.css';
import './styles/nav.css';
import './styles/hero.css';
import './styles/intro.css';
import './styles/story.css';
import { initNav } from './nav';
import { initTheme } from './theme';
import { initHero } from './hero/hero';
import { runIntro } from './intro/intro';
import { initStory } from './story/story';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Halaman sudah lengkap tanpa JS (markup dirender saat build). Inisialisasi dipecah menjadi beberapa tugas pendek
// setelah paint pertama, supaya perhitungan style awal dan kerja JS tidak menumpuk menjadi satu tugas panjang (TBT).
const nextTask = () => new Promise<void>(r => setTimeout(r, 0));
const afterPaint = () => new Promise<void>(r => requestAnimationFrame(() => setTimeout(r, 0)));

(async () => {
  await afterPaint();
  initNav();
  const hero = initHero(document.querySelector<HTMLElement>('.hero')!);
  const theme = initTheme(() => hero.retheme());
  await nextTask();
  // D-071 About + formula; D-072 mode gelap hanya Hero; D-073 warna navbar mengikuti latar
  const story = document.getElementById('story')!;
  const nav = document.querySelector<HTMLElement>('.nav')!;
  (window as unknown as { __story: unknown }).__story = initStory(story, { navTone: (tone) => { if (tone === 'light') nav.dataset.tone = 'light'; else delete nav.dataset.tone; } });
  ScrollTrigger.create({ trigger: story, start: 'top 50%', onEnter: () => theme?.hero(false), onLeaveBack: () => theme?.hero(true) });
  runIntro(hero);
  hero.start3d(); // D-068, D-070: 3D dimuat selama Intro berjalan (stage3d.ts)
})();
