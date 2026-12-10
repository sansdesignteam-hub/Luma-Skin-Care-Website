// Mode gelap (D-058). Sakelar di navbar; pilihan disimpan di localStorage ('luma-theme'), default terang.
// Tema awal sudah dipasang sebelum paint oleh skrip di <head> (index.html). Perpindahan: warna lewat transisi CSS selama
// .theme-anim (0,5 dtk, tokens.css), cahaya Hero dilukis ulang dan dilebur silang (glow.ts), ikon sakelar berputar masuk.
import { gsap } from 'gsap';

const KEY = 'luma-theme';
const META = { light: '#F8F1E7', dark: '#130A0D' };
export const isDark = () => document.documentElement.dataset.theme === 'dark';

export function initTheme(onChange: () => void) {
  const root = document.documentElement;
  const btns = [...document.querySelectorAll<HTMLButtonElement>('.theme-btn')];
  if (!btns.length) return;
  const sync = () => btns.forEach(b => b.setAttribute('aria-pressed', String(isDark())));
  sync();
  let t = 0;
  btns.forEach(btn => btn.addEventListener('click', () => {
    const dark = !isDark();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) { root.classList.add('theme-anim'); clearTimeout(t); t = window.setTimeout(() => root.classList.remove('theme-anim'), 600); }
    if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
    try { localStorage.setItem(KEY, dark ? 'dark' : 'light'); } catch { /* penyimpanan diblokir: tema tetap berlaku selama halaman terbuka */ }
    const meta = document.querySelector<HTMLMetaElement>('meta[name=theme-color]');
    if (meta && !root.classList.contains('intro-on')) meta.content = dark ? META.dark : META.light;
    sync();
    if (!reduce) gsap.fromTo(btn.querySelector(dark ? '.sun' : '.moon'), { rotation: -40, opacity: 0, scale: .7, transformOrigin: '50% 50%' },
      { rotation: 0, opacity: 1, scale: 1, duration: .5, ease: 'power3.out', clearProps: 'transform,opacity' });
    onChange();
  }));
}
