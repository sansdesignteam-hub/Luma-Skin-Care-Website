// D-120 L-32: kerja berat (membangun modul, menyiapkan 3D, menghitung awal timeline) menunggu scroll diam, supaya tidak jatuh di tengah
// usapan. Sentuhan yang baru mulai juga dihitung: sebentar lagi halaman bergerak.
let moved = -1e9;
const mark = () => { moved = performance.now(); };
for (const t of ['scroll', 'touchstart', 'touchmove', 'wheel']) addEventListener(t, mark, { passive: true, capture: true });

/** selesai begitu halaman tidak digulir selama ms; selalu memberi giliran ke halaman dulu */
export async function quiet(ms = 220, hold?: () => boolean) {
  do await new Promise(r => setTimeout(r, 8));
  while (performance.now() - moved < ms || document.hidden || hold?.());
}
/** perangkat sentuh: peringanan lukisan yang tidak dipakai di desktop */
export const TOUCH = matchMedia('(pointer: coarse)').matches;
