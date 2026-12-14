// D-071: About (ring, judul membelah, portal) dan One line formula, dirender saat build. D-092: formula = empat video
// (story/video.ts) tanpa panel. Keduanya lapisan di dalam satu panggung yang di-pin (.story, story/story.ts), supaya portal
// About menjadi video formula tanpa potongan. id="about" (tautan About) dan id="boxes" (tautan The ritual) dipertahankan;
// hash CTA Hero (#cleanse, #prep, #treat, #moisturize) dibawa story.ts ke state diam.
import { FORMULAS } from '../story/data';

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
    + `</section>`;
}

/** Lapisan media (gambar diam dan video): dipotong lingkaran sebagai portal, lalu melebar menutup layar. Isinya dipasang
 *  story/video.ts saat About mendekat, jadi Hero tidak berebut jaringan. */
export function story() {
  return `<div class="story" id="story"><div class="story-stage">${about()}<div class="f-media" aria-hidden="true"></div>${formula()}</div></div>`;
}
