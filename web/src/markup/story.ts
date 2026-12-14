// D-071: About (ring, judul membelah, portal) dan One line formula, dirender saat build. D-092: formula = empat video
// (story/video.ts) tanpa panel. Keduanya lapisan di dalam satu panggung yang di-pin (.story, story/story.ts), supaya portal
// About menjadi video formula tanpa potongan. id="about" (tautan About) dan id="boxes" (tautan The ritual) dipertahankan;
// hash CTA Hero (#cleanse, #prep, #treat, #moisturize) dibawa story.ts ke state diam.
import { FORMULAS } from '../story/data';
import { ICON } from './hero';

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

/** D-093: pembuka dan modal formula (story/modal.ts). Layar mendatar: tombol "+" di dekat tiap produk. Layar potret: kartu daftar
 *  yang melebar menjadi modal (.fm-sheet yang sama, dipotong clip-path). Isi modal masih kosong (Q-20): masukkan konten tiap
 *  produk ke .fm-slot miliknya; slot menggulir sendiri bila isinya lebih tinggi daripada modal. */
function openers() {
  const plus = '<svg viewBox="0 0 26.4828 26.4828" aria-hidden="true" focusable="false"><path d="M13.2413 4.13784V22.3447M4.13784 13.2413H22.3447"/></svg>';
  const go = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6 3.5 10.5 8 6 12.5"/></svg>';
  return `<div class="fxs">${FORMULAS.map(s => `<button class="fx" type="button" data-p="${s.id}" aria-haspopup="dialog" aria-label="${esc(s.name)}: open the formula"><span class="fx-core">${plus}</span></button>`).join('')}</div>`
    + `<div class="fm"><div class="fm-out"></div><div class="fm-card"><div class="fm-sheet">`
    + `<ul class="fm-list">${FORMULAS.map(s => `<li><button type="button" data-p="${s.id}" aria-haspopup="dialog"><span>${esc(s.name)}</span>${go}</button></li>`).join('')}</ul>`
    + `<div class="fm-dialog" role="dialog" aria-modal="true" aria-label="Formula" tabindex="-1" hidden>`
    + FORMULAS.map(s => `<div class="fm-slot" data-p="${s.id}" hidden></div>`).join('')
    + `<button class="round fm-x" type="button" aria-label="Close">${ICON.close}</button>`
    + `</div></div></div></div>`;
}

/** Lapisan media (gambar diam dan video): dipotong lingkaran sebagai portal, lalu melebar menutup layar. Isinya dipasang
 *  story/video.ts saat About mendekat, jadi Hero tidak berebut jaringan. */
export function story() {
  return `<div class="story" id="story"><div class="story-stage">${about()}<div class="f-media" aria-hidden="true"></div>${formula()}</div></div>`;
}
