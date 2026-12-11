// D-071: About (ring, judul membelah, portal) dan One line formula (video, panel per produk), dirender saat build.
// Keduanya lapisan di dalam satu panggung yang di-pin (.story, story/story.ts), supaya portal About menjadi video formula
// tanpa potongan. id="about" (tautan navbar About) dan id="boxes" (tautan The ritual) dipertahankan; hash CTA Hero
// (#cleanse, #prep, #treat, #moisturize) dibawa story.ts ke perhentian yang sesuai.
import { STOPS, type Stop } from '../story/data';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Ikon × (Figma: tanda tambah tipis diputar 48°); tombol diputar dengan CSS, + saat panel tertutup */
const PLUS = '<svg viewBox="0 0 26.4828 26.4828" aria-hidden="true" focusable="false"><path d="M13.2413 4.13784V22.3447M4.13784 13.2413H22.3447"/></svg>';

/** Ring About (Figma 40007401:1504–1506): pola tick yang sama dengan ring Hero (markup/hero.ts ring(): satu <circle> per cincin,
 *  stroke tebal = panjang tick, dasharray per tick), dengan ukuran dari Figma pada 1440: jari-jari tengah tick 396 / 346 / 302,
 *  panjang tick 32 / 10 / 10, jumlah tick 144 / 180 / 204, lebar tick ±1,34, Espresso 24 / 24 / 20 %. viewBox = kotak 824 Figma.
 *  dashoffset menaruh sambungan awal/akhir lingkaran di tengah celah, supaya tidak ada tick yang tergambar menebal. */
const ABOUT_RINGS = [{ r: 396, len: 32, n: 144, o: .24 }, { r: 346, len: 10, n: 180, o: .24 }, { r: 302, len: 10, n: 204, o: .2 }];
const aboutRing = () => `<svg class="ring" viewBox="-412 -412 824 824" aria-hidden="true" focusable="false">`
  + ABOUT_RINGS.map(c => { const f = +(1.34 * c.n / (2 * Math.PI * c.r)).toFixed(3); return `<circle r="${c.r}" pathLength="${c.n}" stroke-width="${c.len}" stroke-dasharray="${f} ${+(1 - f).toFixed(3)}" stroke-dashoffset="${+(f + (1 - f) / 2).toFixed(3)}" stroke-opacity="${c.o}"/>`; }).join('')
  + `</svg>`;

/** Judul About: tiap baris dua kata; kiri dan kanan digeser terpisah saat membelah (Figma 40007401:1502 → :1629) */
const ROWS: [string, string, boolean][] = [['Four', 'boxes.', false], ['Four', 'steps.', false], ['One', 'ritual.', true]];

function about() {
  return `<section class="about" id="about" aria-labelledby="about-title">`
    + `<div class="about-ring">${aboutRing()}</div>`
    + `<h2 class="about-h" id="about-title">`
    + ROWS.map(([l, r, it]) => `<span class="ar${it ? ' it' : ''}"><span class="aw al">${l}</span> <span class="aw aright">${r}</span></span>`).join('')
    + `</h2></section>`;
}

const still = (name: string, alt = '') => `<picture><source type="image/avif" srcset="/img/formula/${name}-960.avif 960w, /img/formula/${name}-1920.avif 1920w" sizes="(orientation: portrait) 220vh, 100vw">`
  + `<img src="/img/formula/${name}-960.webp" srcset="/img/formula/${name}-960.webp 960w, /img/formula/${name}-1920.webp 1920w" sizes="(orientation: portrait) 220vh, 100vw" alt="${esc(alt)}" width="1920" height="1080" loading="lazy" decoding="async"></picture>`;

function panel(s: Stop, i: number) {
  return `<div class="fp" id="fp-${s.id}" data-side="${s.side}" style="--pink:${s.ink}" role="region" aria-labelledby="fp-${s.id}-t" hidden>`
    + `<span class="fp-grip" aria-hidden="true"></span>`
    + `<div class="fp-head"><img class="fp-photo" src="/img/formula/photo-${s.id}.webp" width="104" height="104" alt="" loading="lazy" decoding="async">`
    + `<div><p class="fp-kick">Inside the formula</p><h3 class="fp-t" id="fp-${s.id}-t" tabindex="-1">${esc(s.name)}</h3><p class="fp-vol">${esc(s.volume)}</p></div></div>`
    + `<ul class="fp-list">${s.items.map(it => `<li><span class="fp-n">${esc(it.name)}</span><span class="fp-d">${esc(it.does)}</span>${it.pct ? `<span class="fp-pct">${esc(it.pct)}</span>` : ''}</li>`).join('')}</ul>`
    + `<p class="fp-kick fp-howk">How to use</p><p class="fp-how">${esc(s.how)}</p>`
    + `<a class="fp-add" href="#collection">Add to ritual</a>`
    + `</div>`
    // tombol di dekat produk: × saat panel terbuka, + saat ditutup (buka lagi). Label berganti di story/panel.ts.
    + `<button class="fx" type="button" data-i="${i}" aria-expanded="false" aria-controls="fp-${s.id}" aria-label="Show the ${esc(s.name)} formula" hidden><span class="fx-core">${PLUS}</span></button>`
    + `<i class="fline" data-i="${i}" aria-hidden="true"></i>`;
}

function formula() {
  return `<section class="formula" id="boxes" aria-labelledby="formula-title">`
    + `<h2 class="sr" id="formula-title">One line formula: four steps along one path</h2>`
    + `<ol class="sr">${STOPS.map(s => `<li>${esc(s.name)}, ${esc(s.volume)}</li>`).join('')}</ol>`
    + STOPS.map(panel).join('')
    + `</section>`;
}

/** Lapisan media (video atau gambar diam): dipotong lingkaran sebagai portal, lalu melebar menutup layar */
function media() {
  return `<div class="f-media" aria-hidden="true"><div class="f-shift"><div class="f-box">`
    + `<div class="f-poster">${still('env')}</div>`
    + `<div class="f-stills">${['env', ...STOPS.map(s => s.id), 'end'].map(n => `<div class="f-still" data-still="${n}"></div>`).join('')}</div>`
    + `</div></div></div>`;
}

export function story() {
  return `<div class="story" id="story"><div class="story-stage">${about()}${media()}${formula()}</div></div>`;
}
export { still };
