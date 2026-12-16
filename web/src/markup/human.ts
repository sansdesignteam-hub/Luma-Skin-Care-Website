// D-098: section Human moment, dirender saat build. Gerak dan letak benda: story/human.ts dan styles/human.css.
// Gambar memakai data-srcset: diisi human.ts saat formula mulai Maju.
import { LINES, SENTENCE, WORDS, PORTRAIT_ALT, PLAN, OVER, ASK, STUDIO_HREF, pinOf, type Word } from '../story/human-data';
import { FORMULA } from '../story/plan';
import { ICON } from './hero';

const DIR = '/img/human/';
const src = (type: string, set: string, sizes: string, media = '') => `<source type="image/${type}"${media && ` media="${media}"`} data-srcset="${set}" sizes="${sizes}">`;
const pic = (file: string, list: [number, number][], sizes: string, w: number, h: number) => {
  const set = (e: string) => list.map(([n, px]) => `${DIR}${file}-${n}.${e} ${px}w`).join(', ');
  return `<picture>${src('avif', set('avif'), sizes)}${src('webp', set('webp'), sizes)}<img alt="" width="${w}" height="${h}" decoding="async" draggable="false"></picture>`;
};
const photo = (w: Word) => `<div class="hm-ph side-${w.side}" data-w="${w.id}">${pic(`photo-${w.id}`, [[360, 360], [720, 720]], '(orientation: portrait) 62vw, 19vw', 900, 1125)}</div>`;
const smear = (w: Word) => { const [a, b] = w.smear; return `<div class="hm-sm side-${w.side === 'l' ? 'r' : 'l'}" data-w="${w.id}" style="--ar:${a}/${b}">${pic(`smear-${w.id}`, [[600, a / 2], [1200, a]], a < b ? '(orientation: portrait) 27vw, 15vw' : '(orientation: portrait) 48vw, 27vw', a, b)}</div>`; };

function portrait() {
  const P = '(orientation: portrait) and (max-width: 600px)', d = (e: string) => `${DIR}portrait-d-1600.${e} 1600w, ${DIR}portrait-d-2560.${e} 2560w`;
  const one = (e: string) => src(e, `${DIR}portrait-m-946.${e} 946w`, '100vw', P) + src(e, d(e), 'max(100vw, 160vh)');
  return `<div class="hm-portrait"><picture>${one('avif')}${one('webp')}<img alt="${PORTRAIT_ALT}" width="2560" height="1600" decoding="async" draggable="false"></picture><div class="hm-light"><i></i></div><div class="hm-top"></div><div class="hm-shade"></div>${ask()}</div>`;
}

/** Ajakan Ritual Studio (D-104): CTA kaca Hero (.gcta) dalam versi lingkaran krem dengan teks melingkar */
function ask() {
  const ring = `<svg class="hm-ring" viewBox="0 0 98 98" focusable="false"><path id="hm-ring" d="M49 49m-37.5 0a37.5 37.5 0 1 1 75 0a37.5 37.5 0 1 1 -75 0" fill="none"/><text><textPath href="#hm-ring" textLength="233" lengthAdjust="spacing">${Array(3).fill(ASK.cta).join(' · ')} ·</textPath></text></svg>`;
  return `<div class="hm-ask"><p class="hm-ask-l">${ASK.label}</p><h3>${ASK.title[0]} <em>${ASK.title[1]}</em></h3><p class="hm-ask-p">${ASK.text}</p>`
    + `<a class="gcta only" href="${STUDIO_HREF}"><span class="cta-t">${ASK.cta}</span><span class="gdot" aria-hidden="true"><span class="gsheen"></span>${ring}${ICON.next}</span></a></div>`;
}

function slot() {
  return `<span class="hm-l hm-slotline"><span class="hm-slot">`
    + WORDS.map(w => `<span class="hm-w${w.low ? ' low' : ''}" style="--c:var(--${w.chapter}-ink);--t:var(--${w.chapter}-surface)"><span>${w.word}</span></span>`).join('') + `</span></span>`;
}

export function human() {
  const len = (k: 'wide' | 'tall') => (1 + pinOf(PLAN[k]) + OVER).toFixed(2);
  return `<section class="human" id="human" aria-labelledby="human-title" style="--len-w:${len('wide')};--len-p:${len('tall')};--pin:${FORMULA.len};--at:${FORMULA.restWhite}"><div class="hm-stage"><div class="hm-bg"></div>`
    + `<div class="hm-back" aria-hidden="true">${WORDS.map(w => photo(w) + smear(w)).join('')}</div>`
    + `<h2 class="hm-h" id="human-title"><span class="sr">${SENTENCE}</span><span class="hm-lines" aria-hidden="true">`
    + LINES.map(l => l === 'slot' ? slot() : `<span class="hm-l${l.it ? ' it' : ''}">${l.text}</span>`).join('')
    + `</span></h2>${portrait()}</div></section>`;
}
