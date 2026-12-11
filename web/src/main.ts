import './styles/tokens.css';
import './styles/base.css';
import './styles/nav.css';
import './styles/hero.css';
import './styles/intro.css';
import { initNav } from './nav';
import { initTheme } from './theme';
import { initHero } from './hero/hero';
import { runIntro } from './intro/intro';

// Halaman sudah lengkap tanpa JS (markup dirender saat build). Inisialisasi dipecah menjadi beberapa tugas pendek
// setelah paint pertama, supaya perhitungan style awal dan kerja JS tidak menumpuk menjadi satu tugas panjang (TBT).
const nextTask = () => new Promise<void>(r => setTimeout(r, 0));
const afterPaint = () => new Promise<void>(r => requestAnimationFrame(() => setTimeout(r, 0)));

(async () => {
  await afterPaint();
  initNav();
  const hero = initHero(document.querySelector<HTMLElement>('.hero')!);
  initTheme(() => hero.retheme());
  await nextTask();
  runIntro(hero);
  hero.start3d(); // D-068, D-070: 3D dimuat selama Intro berjalan (stage3d.ts)
})();
