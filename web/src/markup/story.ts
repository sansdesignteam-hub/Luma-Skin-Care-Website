// D-071: About (ring, judul membelah, portal) dan One line formula, dirender saat build. D-092: formula = empat video
// (story/video.ts) tanpa panel. Keduanya lapisan di dalam satu panggung yang di-pin (.story, story/story.ts), supaya portal
// About menjadi video formula tanpa potongan. id="about" (tautan About) dan id="boxes" (tautan The ritual) dipertahankan;
// hash CTA Hero (#cleanse, #prep, #treat, #moisturize) dibawa story.ts ke state diam.
import { FORMULAS, type Formula } from '../story/data';
import { TEXTURE, USE, type Photo } from '../story/slides';
import { ICON, ctaInner } from './hero';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Judul About: tiap baris dua kata; kiri dan kanan digeser terpisah saat membelah (Figma 40007401:1502 → :1629) */
const ROWS: [string, string, boolean][] = [['Four', 'boxes.', false], ['Four', 'steps.', false], ['One', 'ritual.', true]];

function about() {
  return `<section class="about" id="about" aria-labelledby="about-title">`
    + `<h2 class="about-h" id="about-title">`
    + ROWS.map(([l, r, it]) => `<span class="ar${it ? ' it' : ''}"><span class="aw al">${l}</span> <span class="aw aright">${r}</span></span>`).join('')
    + `</h2></section>`;
}

function formula() {
  return `<section class="formula" id="boxes" aria-labelledby="formula-title">`
    + `<h2 class="sr" id="formula-title">One line formula: four steps along one path</h2>`
    + `<ol class="sr">${FORMULAS.map(s => `<li>${esc(s.name)}, ${esc(s.volume)}</li>`).join('')}</ol>`
    + openers() + `</section>`;
}

/** D-099: isi modal satu produk. Kiri carousel tiga slide (story/carousel.ts; slide 1 = produk yang diputar, story/turntable.ts),
 *  kanan formula. Semua gambar lazy di dalam slot yang tersembunyi, jadi tidak diunduh sebelum modal dibuka. */
const SIZES = '(orientation: portrait) 88vw, 50vw';
function photo(p: Photo, file: string) {
  const set = (ext: string) => p.widths.map(w => `/img/modal/${file}-${w}.${ext} ${w}w`).join(', ');
  return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${SIZES}"><img class="fs-photo" src="/img/modal/${file}-${p.widths[p.widths.length - 1]}.webp" srcset="${set('webp')}" sizes="${SIZES}" width="${p.w}" height="${p.h}" style="object-position:${p.pos}" alt="${esc(p.alt)}" loading="lazy" decoding="async" draggable="false"></picture>`;
}
/** Slide 1: gambar diam tampak depan; turntable.ts menaruh kanvas 3D tepat di atas kotaknya. */
function product(f: Formula) {
  const set = (ext: string) => [312, 576].map(w => `/img/modal/front-${f.id}-${w}.${ext} ${w}w`).join(', '), sizes = '(orientation: portrait) 44vw, 23vw';
  return `<div class="fp"><img class="fp-ring" src="/img/formula/floor-ring.svg" width="472" height="61" alt="" loading="lazy" draggable="false"><i class="fp-shadow" aria-hidden="true"></i>`
    + `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img class="fp-still" src="/img/modal/front-${f.id}-576.webp" srcset="${set('webp')}" sizes="${sizes}" width="576" height="960" alt="${esc(f.name)}, ${esc(f.volume.split(' · ')[0])}, seen from the front" loading="lazy" decoding="async" draggable="false"></picture></div>`
    + `<p class="fp-hint" aria-hidden="true"><svg viewBox="0 0 20 16" focusable="false"><path d="M6 4 2 8l4 4M14 4l4 4-4 4M2 8h16"/></svg>Drag to turn</p>`;
}
function carousel(f: Formula) {
  const slides: [string, string][] = [['Product', product(f)], [USE[f.id].name, photo(USE[f.id], `use-${f.id}`)], [TEXTURE[f.id].name, photo(TEXTURE[f.id], `tex-${f.id}`)]];
  return `<div class="fc" role="group" aria-roledescription="carousel" aria-label="${esc(f.name)} in pictures"><div class="fc-view">`
    + slides.map(([name, inner], i) => `<div class="fs${i ? '' : ' fs-3d'}" role="group" aria-roledescription="slide" aria-label="${i + 1} of 3: ${name}" data-name="${name}"${i ? ' inert' : ''}>${inner}</div>`).join('')
    + `</div><button class="fc-arrow prev" type="button" aria-label="Previous picture">${ICON.prev}</button><button class="fc-arrow next" type="button" aria-label="Next picture">${ICON.next}</button>`
    + `<div class="fc-dots">${slides.map(([name], i) => `<button type="button" aria-label="Picture ${i + 1} of 3: ${name}"${i ? '' : ' aria-current="true"'}></button>`).join('')}</div>`
    + `<p class="sr fc-say" aria-live="polite"></p></div>`;
}
function slot(f: Formula) {
  return `<div class="fm-slot" data-p="${f.id}" style="--acc:${f.ink}" hidden>${carousel(f)}<div class="fd">`
    + `<div class="fd-head"><img class="fd-photo" src="/img/formula/photo-${f.id}.webp" width="140" height="140" alt="" loading="lazy" decoding="async"><div><p class="fd-eye">Inside the formula</p><h3>${esc(f.name)}</h3><p class="fd-vol">${esc(f.volume)}</p></div></div>`
    + `<ul class="fd-list">${f.items.map(i => `<li><div><p class="fd-name">${esc(i.name)}</p><p class="fd-does">${esc(i.does)}</p></div>${i.pct ? `<p class="fd-pct">${esc(i.pct)}</p>` : ''}</li>`).join('')}</ul>`
    + `<div class="fd-how"><p class="fd-eye">How to use</p><p class="fd-use">${esc(f.how)}</p></div>`
    // D-040: tampilan saja, menuju Collection (modal.ts menutup modal dulu)
    + `<a class="fd-add gcta" href="#collection">${ctaInner({ cta: 'Add to ritual' })}</a></div></div>`;
}

/** D-093: pembuka dan modal formula (story/modal.ts). Layar mendatar: tombol "+" di dekat tiap produk. Layar potret: kartu daftar
 *  yang melebar menjadi modal (.fm-sheet yang sama, dipotong clip-path). */
function openers() {
  const plus = '<svg viewBox="0 0 26.4828 26.4828" aria-hidden="true" focusable="false"><path d="M13.2413 4.13784V22.3447M4.13784 13.2413H22.3447"/></svg>';
  const go = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6 3.5 10.5 8 6 12.5"/></svg>';
  return `<div class="fxs">${FORMULAS.map(s => `<button class="fx" type="button" data-p="${s.id}" aria-haspopup="dialog" aria-label="${esc(s.name)}: open the formula"><span class="fx-core">${plus}</span></button>`).join('')}</div>`
    + `<div class="fm"><div class="fm-out"></div><div class="fm-card"><div class="fm-sheet">`
    // gambar bulat cairan (D-103) dimuat modal.ts, hanya di layar potret
    + `<ul class="fm-list">${FORMULAS.map(s => `<li><button type="button" data-p="${s.id}" aria-haspopup="dialog"><img data-src="/img/formula/disc-${s.id}.webp" width="144" height="144" alt="" decoding="async"><span>${esc(s.name)}</span>${go}</button></li>`).join('')}</ul>`
    + `<div class="fm-dialog" role="dialog" aria-modal="true" aria-label="Formula" tabindex="-1" hidden>`
    + FORMULAS.map(slot).join('')
    + `<button class="round fm-x" type="button" aria-label="Close">${ICON.close}</button>`
    + `</div></div></div></div>`;
}

/** Lapisan media (gambar diam dan video): dipotong lingkaran sebagai portal, lalu melebar menutup layar. Isinya dipasang
 *  story/video.ts saat About mendekat, jadi Hero tidak berebut jaringan. */
export function story() {
  return `<div class="story" id="story"><div class="story-stage">${about()}<div class="f-media" aria-hidden="true"></div>${formula()}</div></div>`;
}
