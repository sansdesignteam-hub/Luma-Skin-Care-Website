// Markup halaman yang disuntikkan ke index.html saat build (lihat vite.config.ts).
// Urutan (D-071): 00 Intro, 01 Hero, About + One line formula (story.ts), Human moment (human.ts, D-098), lalu penanda Collection, footer.
import { DEFAULT_PRODUCT } from '../hero/products';
import { hero, ctaInner, ICON } from './hero';
import { logoSvg, wordSvg } from './logo';
import assets from '../generated/assets.json';
import { CLIPS, INERT_SEL, PHONE_MQ, TIMING_PHONE } from '../intro/media';
import { CORNERS } from '../intro/copy';
import { story } from './story';
import { human } from './human';
import { STUDIO_HREF } from '../story/human-data';
import { TOTAL } from '../story/plan';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Section setelah About + formula (D-071: storyboard 02–07 diganti story.ts): id dipakai navbar. Isi menyusul. */
export const SECTIONS: [string, string, string][] = [
  ['09', 'collection', 'Collection'],
];

const LINKS: [string, string][] = [['The ritual', '#boxes'], ['Studio', STUDIO_HREF], ['Collection', '#collection'], ['About', '#about']];

/** Navbar (D-052, acuan Atelier Aesthetica): satu baris tanpa latar, garis, atau pil. Desktop: tiga tautan teks di kiri; Studio (D-107, dibuka studio/gate.ts) di kanan sesudah Add to ritual (D-109), logo tepat
 *  di tengah halaman (grid 1fr auto 1fr), "Add to ritual" sebagai tautan teks (D-040: tampilan saja, membawa ke Collection) dan
 *  tombol menu di kanan. HP (D-063): sakelar tema di kiri, logo di tengah, menu di kanan; tautan dan Add to ritual ada di menu. Urutan DOM = urutan baca. */
function nav() {
  return `<header class="nav">`
    + `<nav class="links" aria-label="Main">${LINKS.filter(([, h]) => h !== STUDIO_HREF).map(([t, h]) => `<a class="nl" href="${h}">${t}</a>`).join('')}</nav>`
    + themeBtn('theme-m')
    + `<a class="logo" href="#top" aria-label="Luma Beauté, back to top">${logoSvg('logo-svg')}</a>`
    + `<div class="nav-end"><a class="nl add" href="#collection">Add to ritual</a><a class="nl add" href="${STUDIO_HREF}">Studio</a>`
    + themeBtn('theme-d')
    + `<button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open menu">${MENU_ICON}</button></div>`
    + `</header>`
    // .menu-card membawa bayangan (drop-shadow mengikuti bentuk yang dipotong), .menu-sheet dipotong clip-path saat buka/tutup (D-057)
    + `<div class="menu" id="menu" hidden><div class="menu-dim"></div><div class="menu-card" role="dialog" aria-modal="true" aria-label="Menu"><div class="menu-sheet">`
    + `<button class="round menu-close" type="button" aria-label="Close menu">${ICON.close}</button>`
    + `<nav aria-label="Menu links">${LINKS.map(([t, h]) => `<a href="${h}"><span>${t}</span></a>`).join('')}</nav>`
    + `<a class="gcta menu-cta" href="#collection">${ctaInner({ cta: 'Add to ritual' })}</a>`
    + `</div></div></div>`;
}
/** Dua sakelar, satu terlihat: theme-m di kiri navbar HP (D-063), theme-d di kanan navbar desktop */
function themeBtn(cls: string) {
  return `<button class="theme-btn ${cls}" type="button" aria-pressed="false" aria-label="Dark mode">${THEME_ICONS}</button>`;
}
/** Sakelar tema (D-058): bulan dan matahari bergaris tipis, 20 px; CSS menampilkan salah satunya menurut data-theme (tanpa kedip) */
const THEME_ICONS = '<svg class="moon" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7Z"/></svg>'
  + '<svg class="sun" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="3.6"/><path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2M4.2 4.2l1.4 1.4M14.4 14.4l1.4 1.4M4.2 15.8l1.4-1.4M14.4 5.6l1.4-1.4"/></svg>';
/** Ikon menu: tiga garis tipis (acuan), 22 px, garis 1,2 */
const MENU_ICON = '<svg viewBox="0 0 22 22" aria-hidden="true" focusable="false"><path d="M2 6h18M2 11h18M2 16h18"/></svg>';

function placeholders() {
  return SECTIONS.map(([n, id, title], i) =>
    `<section class="ph${i ? '' : ' over'}" id="${id}" data-section="${n}" aria-labelledby="ph-${id}"><p class="micro"><span class="ix">(${n})</span>Section placeholder</p><h2 id="ph-${id}">${title}</h2><p class="ph-note">This section is built in a later phase.</p></section>`).join('');
}

// Intro (D-046): dua belahan Espresso (masing-masing membawa separuh wordmark besar), garis pembelah, logo 3D, empat sudut.
// Logo 3D: klip video (CLIPS di media.ts) dibuat skrip sebaris di akhir body hanya bila Intro aktif, jadi reduced motion
// tidak mengunduh apa pun. Tanpa klip: still logo kaca, gambar dimuat lewat data-srcset oleh skrip yang sama.
function intro() {
  const half = (side: string) => `<div class="ip ip-${side}" aria-hidden="true"><div class="iw"><div class="iw-in">${wordSvg('iw-svg')}</div></div></div>`;
  let i = 0; // urutan masuk sudut (--i): kiri atas, kanan atas, kiri bawah, kanan bawah
  const mi = (inner: string, cls = '') => `<span class="m"><span class="mi${cls}" style="--i:${i++}">${inner}</span></span>`;
  const lines = (l: readonly string[]) => l.map(t => mi(esc(t))).join('');
  let media = '';
  if (!CLIPS) {
    const I = assets.intro, set = (ext: string) => I.widths.map(w => `/img/intro/glass-espresso-${w}.${ext} ${w}w`).join(', ');
    const sz = 'calc(min(30svh, 56vw) * 1.106)'; // lebar gambar = tinggi logomark ÷ 0,838 × 1520/1640
    media = `<picture><source type="image/avif" data-srcset="${set('avif')}" sizes="${sz}"><img data-srcset="${set('webp')}" sizes="${sz}" width="${I.w}" height="${I.h}" alt=""></picture>`;
  }
  // .rise: tanpa klip Masuk lapisan video naik dari bawah lewat animasi CSS (cadangan bila CLIPS tidak punya enter)
  return `<div class="intro${CLIPS ? ' clips' + (CLIPS.landscape.enter ? '' : ' rise') : ''}" id="intro">`
    + half('l') + half('r')
    + `<span class="intro-line" aria-hidden="true"></span>`
    + `<div class="intro-logo" aria-hidden="true"><div class="intro-media">${media}</div></div>`
    + `<div class="intro-ui" aria-hidden="true">`
    + `<div class="c tl">${mi(wordSvg('c-logo'))}</div>`
    + `<div class="c tr">${mi('0%', ' pct')}</div>`
    + `<p class="c bl">${lines(CORNERS.left)}</p><p class="c br">${lines(CORNERS.right)}</p>`
    + `</div>`
    + `</div>`;
}

/** Skrip sebaris: aset logo Intro mulai dimuat saat HTML diurai, tanpa menunggu bundel JS. Versi potret untuk layar potret.
 *  Gambar Hero (kandidat LCP) ada lebih awal di dokumen dengan fetchpriority=high, jadi permintaannya berangkat lebih dulu.
 *  Pengaman: bila bundel JS tidak pernah mengambil alih dalam 12 dtk, Intro dilepas supaya halaman tetap bisa dipakai. */
function introScript() {
  const failsafe = `setTimeout(function(){if(!window.__introRun){document.documentElement.classList.remove('intro-on');I(false)}},12000);`;
  if (!CLIPS) return failsafe + `document.querySelectorAll('#intro [data-srcset]').forEach(function(e){e.srcset=e.dataset.srcset});`;
  const sets = { landscape: CLIPS.landscape, portrait: CLIPS.portrait ?? CLIPS.landscape };
  // Hanya klip yang ada. Klip pertama (Masuk, atau Putar bila tanpa Masuk) berputar sejak HTML diurai.
  // LCP harus tetap gambar Serum. Video yang menutup layar (poster maupun frame pertamanya) menjadi elemen LCP bila
  // frame pertamanya tersaji saat video terlihat (diukur: Slow 4G, 375×667 dan 1440×900). Jadi: tanpa poster, dan lapisan
  // video tetap di bawah layar sampai frame pertama klip pertama tersaji (requestVideoFrameCallback, cadangan playing);
  // Chrome mencatat LCP video pada paint pertama itu, saat luas terlihatnya 0. Baru setelah itu .lift (frame 0 Masuk polos).
  // Unduhan berurutan (Masuk → Putar → Keluar): klip berikutnya baru diberi sumber setelah klip sebelumnya canplaythrough
  // (cadangan 2,5 dtk setelah canplay), supaya di jaringan lambat klip pertama tidak berbagi bandwidth. Klip berikutnya
  // "dipancing" (play lalu pause di frame 0) supaya iOS benar-benar mengunduh.
  const slim = Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, (['enter', 'loop', 'exit'] as const).filter(c => v[c]).map(c => ({
    c, s: v[c]!.sources.map(({ src, type }) => ({ src, type })), a: c === 'enter' || (c === 'loop' && !v.enter) }))]));
  return failsafe
    + `var V=${JSON.stringify(slim)},k=matchMedia('(orientation: portrait)').matches?'portrait':'landscape',M=document.querySelector('#intro .intro-media');`
    + `M.dataset.k=k;var R=M.closest('.intro'),Q=[],P=matchMedia(${JSON.stringify(PHONE_MQ)}).matches?${TIMING_PHONE.clipRate ?? 1}:1;V[k].forEach(function(C){var v=document.createElement('video');`
    + `v.defaultPlaybackRate=v.playbackRate=P;v.muted=v.playsInline=true;v.autoplay=C.a;v.loop=C.c==='loop';v.preload='auto';`
    + `v.setAttribute('muted','');v.setAttribute('playsinline','');v.dataset.c=C.c;if(C.a){v.className='on';v.dataset.go='1';var L=function(){if(!R.classList.contains('lift')){R.classList.add('lift');R.dispatchEvent(new Event('lift'))}};if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(function(){requestAnimationFrame(L)});else v.addEventListener('playing',function(){setTimeout(L,100)},{once:true})}`
    + `M.appendChild(v);Q.push([v,C.s])});`
    + `function S(i){var q=Q[i];if(!q)return;var v=q[0],d=0,n=function(){if(!d){d=1;S(i+1)}};`
    + `q[1].forEach(function(x){var e=document.createElement('source');e.src=x.src;e.type=x.type;v.appendChild(e)});`
    + `v.lastChild.addEventListener('error',function(){v.dataset.fail='1';n()});`
    + `v.addEventListener('canplaythrough',n,{once:true});v.addEventListener('canplay',function(){setTimeout(n,2500)},{once:true});`
    + `if(i){var p=v.play();p&&p.then(function(){if(!v.dataset.go){v.pause();v.currentTime=0}}).catch(function(){})}}S(0);`;
}

export function body() {
  return `<div id="app">${nav()}<main id="main" tabindex="-1"><div class="hs" style="--len:${1 + TOTAL}">${hero(DEFAULT_PRODUCT)}${story()}</div>${human()}${placeholders()}</main>`
    + `<footer class="ph ph-foot" id="footer" data-section="10"><p class="micro"><span class="ix">(10)</span>Footer placeholder</p><p class="ph-note">Luma is a design exploration for a portfolio, not a real brand or shop. Prices and products shown on this site are illustrative.</p></footer></div>`
    + intro()
    // Selama Intro, isi halaman di bawahnya inert (tidak bisa dijangkau Tab), tetapi elemen <main> sendiri tidak, supaya landmark main tetap ada.
    + `<script>(function(){if(!document.documentElement.classList.contains('intro-on'))return;`
    + `function I(v){document.querySelectorAll(${JSON.stringify(INERT_SEL)}).forEach(function(e){e.inert=v})}I(true);`
    + introScript() + `})()</script>`;
}
