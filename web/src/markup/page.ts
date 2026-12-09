// Markup halaman yang disuntikkan ke index.html saat build (lihat vite.config.ts).
// Urutan 11 section (D-035, D-029, D-032): 00 Intro, 01 Hero, lalu sembilan penanda kosong untuk F3.
import { DEFAULT_PRODUCT } from '../hero/products';
import { hero, ICON } from './hero';
import { logoSvg } from './logo';
import assets from '../generated/assets.json';
import { VIDEO } from '../intro/media';

/** Section setelah Hero: id dipakai navbar dan CTA "Meet the …". Isi menyusul setelah G3. */
export const SECTIONS: [string, string, string][] = [
  ['02', 'boxes', 'Four boxes'],
  ['03', 'about', 'About'],
  ['04', 'cleanse', 'Cleanse'],
  ['05', 'prep', 'Prep'],
  ['06', 'treat', 'Treat'],
  ['07', 'moisturize', 'Moisturize'],
  ['08', 'human', 'Human moment'],
  ['09', 'collection', 'Collection'],
];

const LINKS: [string, string][] = [['The ritual', '#boxes'], ['Collection', '#collection'], ['About', '#about']];

function nav() {
  return `<header class="nav">`
    + `<a class="logo" href="#top" aria-label="Luma Beauté, back to top">${logoSvg('logo-svg')}</a>`
    + `<nav class="links" aria-label="Main">${LINKS.map(([t, h]) => `<a class="micro" href="${h}">${t}</a>`).join('')}</nav>`
    // D-040: tampilan saja; belum ada keranjang, jadi tombol membawa ke Collection.
    + `<a class="pill sm glass add" href="#collection"><span>Add to ritual</span><span class="dot">${ICON.arrow}</span></a>`
    + `<button class="round glass menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open menu">${ICON.menu}</button>`
    + `</header>`
    + `<div class="menu" id="menu" hidden><div class="menu-card glass" role="dialog" aria-modal="true" aria-label="Menu">`
    + `<button class="round menu-close" type="button" aria-label="Close menu">${ICON.close}</button>`
    + `<nav aria-label="Menu links">${LINKS.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav>`
    + `<a class="pill solid" href="#collection"><span>Add to ritual</span><span class="dot">${ICON.arrow}</span></a>`
    + `</div></div>`;
}

function placeholders() {
  return SECTIONS.map(([n, id, title]) =>
    `<section class="ph" id="${id}" data-section="${n}" aria-labelledby="ph-${id}"><p class="micro"><span class="ix">(${n})</span>Section placeholder</p><h2 id="ph-${id}">${title}</h2><p class="ph-note">This section is built in a later phase.</p></section>`).join('');
}

// Intro (D-035, D-041, D-044, D-045). Dengan VIDEO: elemen <video> dibuat skrip sebaris di akhir body hanya bila Intro aktif,
// jadi kunjungan ulang dan reduced motion tidak mengunduh apa pun. Tanpa VIDEO: still, gambar dimuat lewat data-srcset.
function intro() {
  if (VIDEO) {
    return `<div class="intro vid" id="intro">`
      + `<div class="intro-bg" aria-hidden="true" style="background:${VIDEO.startBg}"></div>`
      + `<div class="intro-logo" aria-hidden="true"><div class="intro-media"></div></div>`
      + `<div class="intro-load" aria-hidden="true"><span class="bar"><i></i></span><span class="num">000</span></div>`
      + `<button class="intro-skip" type="button">Skip intro</button>`
      + `</div>`;
  }
  const I = assets.intro, set = (v: string, ext: string) => I.widths.map(w => `/img/intro/glass-${v}-${w}.${ext} ${w}w`).join(', ');
  const pic = (v: string) => `<picture class="g g-${v}"><source type="image/avif" data-srcset="${set(v, 'avif')}" sizes="(min-width: 1000px) 460px, 240px"><img data-srcset="${set(v, 'webp')}" sizes="(min-width: 1000px) 460px, 240px" width="${I.w}" height="${I.h}" alt=""></picture>`;
  return `<div class="intro" id="intro">`
    + `<div class="intro-bg" aria-hidden="true"><span class="intro-bloom"></span></div>`
    + `<div class="intro-logo" aria-hidden="true" style="--mx0:${I.mark[0]};--my0:${I.mark[1]};--mx1:${I.mark[2]};--my1:${I.mark[3]}"><div class="intro-media">${pic('espresso')}${pic('ivory')}<span class="glint"></span></div></div>`
    + `<div class="intro-load" aria-hidden="true"><span class="bar"><i></i></span><span class="num">000</span></div>`
    + `<button class="intro-skip" type="button">Skip intro</button>`
    + `</div>`;
}

/** Skrip sebaris: video mulai dimuat dan berputar saat HTML diurai, tanpa menunggu bundel JS. Versi potret untuk layar potret.
 *  Gambar Hero (kandidat LCP) ada lebih awal di dokumen dengan fetchpriority=high, jadi permintaannya berangkat lebih dulu. */
function introVideoScript() {
  if (!VIDEO) return `document.querySelectorAll('#intro [data-srcset]').forEach(function(e){e.srcset=e.dataset.srcset});`;
  const sets = { landscape: VIDEO.landscape, portrait: VIDEO.portrait ?? VIDEO.landscape };
  const slim = Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, { s: v.sources.map(({ src, type }) => ({ src, type })), p: v.poster }]));
  return `var V=${JSON.stringify(slim)},k=matchMedia('(orientation: portrait)').matches?'portrait':'landscape',S=V[k],v=document.createElement('video');`
    + `v.muted=v.autoplay=v.playsInline=true;v.preload='auto';v.poster=S.p;v.setAttribute('muted','');v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.dataset.k=k;`
    + `S.s.forEach(function(x){var e=document.createElement('source');e.src=x.src;e.type=x.type;v.appendChild(e)});`
    + `v.lastChild.addEventListener('error',function(){v.dataset.fail='1'});`
    + `document.querySelector('#intro .intro-media').appendChild(v);`;
}

export function body() {
  return `<div id="app">${nav()}<main id="main" tabindex="-1">${hero(DEFAULT_PRODUCT)}${placeholders()}</main>`
    + `<footer class="ph ph-foot" id="footer" data-section="10"><p class="micro"><span class="ix">(10)</span>Footer placeholder</p><p class="ph-note">Luma is a design exploration for a portfolio, not a real brand or shop. Prices and products shown on this site are illustrative.</p></footer></div>`
    + intro()
    + `<script>(function(){if(!document.documentElement.classList.contains('intro-on'))return;document.getElementById('app').inert=true;`
    + introVideoScript() + `})()</script>`;
}
