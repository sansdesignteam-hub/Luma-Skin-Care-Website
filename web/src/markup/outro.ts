// D-108: Collection → penutup karton → footer, satu panggung, dirender saat build (Prototype v3, #outro). Gerak: src/outro/outro.ts;
// letak: styles/outro.css. Tanpa JS atau dengan reduced motion ketiganya mengalir biasa, dengan gambar diam.
import { FORMULAS } from '../story/data';
import { BOX, FOOT, ITEMS, LINKS, SOCIAL, STILL_FOOT, type Item } from '../outro/data';
import { ICON } from './hero';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n = (v: number) => +v.toFixed(4);

function card(it: Item) {
  const f = FORMULAS.find(f => f.id === it.id)!, set = (e: string) => [312, 576].map(w => `/img/modal/front-${it.id}-${w}.${e} ${w}w`).join(', '), sizes = '(orientation: portrait) 46vw, 18vw';
  return `<li class="cc" data-p="${it.id}" style="--ih:${n(it.still)};--ic:${n(FOOT)};--if:${STILL_FOOT};--ix:${n(it.shift * it.k)}">`
    // tombol sesungguhnya = namanya; ::after-nya menutup lengkung. Di DOM sebelum sisi belakang supaya urutan Tab-nya benar
    + `<h3><button class="cc-btn" type="button" aria-expanded="false" aria-controls="cc-${it.id}">${esc(it.name)}<span class="sr">, see detail</span></button></h3><p class="cc-kind">${it.step} · ${it.size}</p>`
    + `<div class="cc-turn"><div class="cc-front" aria-hidden="true"><picture><source type="image/avif" data-srcset="/img/modal/tex-${it.id}-640.avif"><img class="cc-tex" data-src="/img/modal/tex-${it.id}-640.webp" alt="" decoding="async" draggable="false"></picture><i class="cc-sh"></i>`
    + `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img class="cc-still" src="/img/modal/front-${it.id}-576.webp" srcset="${set('webp')}" sizes="${sizes}" width="576" height="960" alt="" loading="lazy" decoding="async" draggable="false"></picture></div>`
    + `<div class="cc-back" id="cc-${it.id}" inert><div class="cc-head"><p class="cc-eye">Inside the formula</p><h4>${esc(f.name)}</h4><p class="cc-vol">${esc(f.volume)}</p></div>`
    + `<ul>${f.items.map(g => `<li><span>${esc(g.name)}</span><em>${esc(g.pct ?? '')}</em></li>`).join('')}</ul>`
    + `<div class="cc-how"><p class="cc-eye">How to use</p><p>${esc(f.how)}</p></div>`
    + `<div class="cc-end"><button class="cc-add" type="button">Add to ritual</button><a href="${it.hash}">Read the chapter</a></div></div></div></li>`;
}

function ring(text: string) {
  return `<svg class="ot-ring" viewBox="0 0 120 120" focusable="false" aria-hidden="true"><path id="ot-ring" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1 -90 0" fill="none"/><text><textPath href="#ot-ring" textLength="280" lengthAdjust="spacing">${Array(3).fill(text).join(' · ')} ·</textPath></text></svg>`;
}

/** karton tertutup, gambar diam: dipakai selama 3D belum atau tidak ada */
function boxes() {
  return `<div class="ot-boxes" aria-hidden="true">${ITEMS.map(i => `<div class="ot-box" data-p="${i.id}" style="--r:${n(BOX.w * BOX.wide[i.id] / BOX.h)}"><i class="ot-sh"></i><picture><source type="image/avif" srcset="/img/outro/carton-${i.id}.avif"><img src="/img/outro/carton-${i.id}.webp" width="${Math.round(480 * BOX.wide[i.id])}" height="664" alt="" loading="lazy" decoding="async" draggable="false"></picture></div>`).join('')}</div>`;
}

const out = (t: string, h: string) => `<a href="${h}" target="_blank" rel="noopener">${t}</a>`;
function footer() {
  return `<footer class="ot-foot" id="footer" role="contentinfo"><p class="ft-hello">Say hello</p>`
    + `<a class="ft-mail" href="mailto:hello@sansbrothers.com">hello@<em>sansbrothers.com</em></a>`
    + `<nav class="ft-links" aria-label="Footer">${LINKS.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</nav>`
    + `<p class="ft-note">Luma Beauté is a concept project and is not for sale. Product images are <span>AI-generated</span>. All app data is simulated.</p>`
    + `<p class="ft-copy">©Luma Beauté x ${out('Sans Brothers', 'https://sansbrothers.com')}</p>`
    + `<div class="ft-social">${SOCIAL.map(([t, h]) => out(t, h)).join('')}</div>`
    + `<a class="ft-top" href="#top">Back to top <span aria-hidden="true">↑</span></a></footer>`;
}

export function outro() {
  return `<section class="outro over" id="collection" aria-labelledby="col-title"><div class="ot-clip"><div class="ot-stage"><div class="ot-bg"></div><div class="ot-wash"></div>`
    + `<div class="ot-col"><h2 id="col-title">Four essentials, <em>one ritual.</em></h2>`
    + `<a class="ot-cta" href="#boxes" aria-label="Explore the ritual">${ring('Explore the ritual')}${ICON.next}</a>`
    + `<ul class="ot-row">${ITEMS.map(i => card(i)).join('')}</ul>`
    + `<div class="ot-dots">${ITEMS.map((i, k) => `<button type="button" aria-label="Show ${esc(i.name)}"${k ? '' : ' aria-current="true"'}></button>`).join('')}</div></div>`
    + `<div class="ot-fin"><h2>Back to <em>the ritual.</em></h2><p>Close the set. Tomorrow starts the same way.</p></div>`
    + boxes() + footer()
    + `<div class="ot-see" aria-hidden="true"><span>See<br>detail</span></div></div></div><p class="ot-toast" role="status"></p></section>`;
}
