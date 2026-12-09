// Menu mobile: tombol menu membuka kartu tautan; Esc, tombol tutup, klik di luar, atau memilih tautan menutupnya.
export function initNav() {
  const btn = document.querySelector<HTMLButtonElement>('.menu-btn')!;
  const menu = document.getElementById('menu')!;
  const card = menu.querySelector<HTMLElement>('.menu-card')!;
  const focusables = () => [...card.querySelectorAll<HTMLElement>('a, button')];
  const open = () => {
    menu.hidden = false; btn.setAttribute('aria-expanded', 'true');
    document.getElementById('app')!.querySelector('main')!.inert = true;
    focusables()[1]?.focus();
  };
  const close = (restore = true) => {
    if (menu.hidden) return;
    menu.hidden = true; btn.setAttribute('aria-expanded', 'false');
    document.getElementById('app')!.querySelector('main')!.inert = false;
    if (restore) btn.focus();
  };
  btn.addEventListener('click', open);
  menu.querySelector('.menu-close')!.addEventListener('click', () => close());
  menu.addEventListener('click', (e) => { if (e.target === menu) close(); else if ((e.target as Element).closest('a')) close(false); });
  menu.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables(), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
  });
}
