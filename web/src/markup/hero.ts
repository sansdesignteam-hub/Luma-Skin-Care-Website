// Markup Hero. Dipakai dua kali: saat build (vite.config.ts menyuntikkan Hero produk default ke index.html,
// supaya teks dan gambar LCP sudah ada di HTML tanpa menunggu JS) dan saat berganti produk di browser.
import { ORDER, PRODUCTS, type Product, type ProductId } from '../hero/products';
import { CTA_VARIANT } from '../flags';

export const ICON = {
  arrow: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>',
  next: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
  prev: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M13 8H3M7 4 3 8l4 4"/></svg>',
  close: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>',
  plus: '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 2.5v11M2.5 8h11"/></svg>',
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const r2 = (v: number) => Math.round(v * 100) / 100;

const r4 = (v: number) => Math.round(v * 10000) / 10000;
/** Desktop: lebar gambar (px desain 1440×778), offset x dari tengah 720 dan y dari atas kanvas. */
export function placement(p: Product) {
  const [x, y, w] = p.desk.img;
  return { dw: w, dx: r2(x - 720), dy: y };
}
/** HP (D-063, D-067): angka per produk; hero.css menghitung panggung (bawah judul → atas CTA), ukuran produk, dan posisi "+".
 *  y0/bh/ar = kotak produk di berkas (atas, tinggi, rasio berkas). Pada 393×852 panggung setinggi STAGE dan alasnya di y STAGE_BASE,
 *  jadi ukuran dan posisinya sama dengan Figma; di layar lain semuanya mengecil bersama tinggi produk. */
const STAGE = 464, STAGE_BASE = 715, MOB_FS = 54, MOB_ROWS = 3;
export function mobVars(p: Product) {
  const { w, h, box: [, y0, , y1] } = p.render, { ph, base, plus: [dx, cy] } = p.mob;
  return `--n:${MOB_ROWS};--f:${MOB_FS};--y0:${r4(y0 / h)};--bh:${r4((y1 - y0) / h)};--ar:${r4(w / h)};`
    + `--phk:${r4(ph / STAGE)};--phw:${ph};--bk:${r4((STAGE_BASE - base) / (STAGE - ph))};--hk:${r4((base - cy) / ph)};--dxk:${r4(dx / ph)}`;
}
const srcset = (p: Product, ext: string) => p.render.widths.map(w => `/img/hero/${p.render.file}-${w}.${ext} ${w}w`).join(', ');
/** sizes kira-kira dari skala tata letak (desktop --u ≤ 100vw/1440; HP: botol ± 50vw, jar ± 66vw) */
export const sizes = (p: Product) => `(min-aspect-ratio: 6/5) and (min-width: 1000px) ${Math.ceil(placement(p).dw / 14.4)}vw, ${p.render.w / p.render.h > .6 ? 66 : 50}vw`;

export function productPicture(p: Product, priority: boolean) {
  const q = placement(p), last = p.render.widths[p.render.widths.length - 1];
  const style = `--dw:${q.dw};--dx:${q.dx};--dy:${q.dy};${mobVars(p)}`;
  return `<picture class="prod" data-p="${p.id}" style="${style}">`
    + `<source type="image/avif" srcset="${srcset(p, 'avif')}" sizes="${sizes(p)}">`
    + `<img src="/img/hero/${p.render.file}-${last}.webp" srcset="${srcset(p, 'webp')}" sizes="${sizes(p)}" width="${p.render.w}" height="${p.render.h}" alt="${esc(p.name)}, ${p.size}"${priority ? ' fetchpriority="high"' : ' decoding="async"'}>`
    + `</picture>`;
}

/** Judul: teks utuh untuk pembaca layar, baris visual desktop (kiri | kanan) dan mobile disembunyikan dari pembaca layar.
 *  D-067: baris tegak Marcellus, baris terakhir (.it) Instrument Serif italic. */
export function headline(p: Product) {
  const d = p.desk, it = (i: number, n: number) => i === n - 1 ? ' it' : '';
  // cols null (D-053): satu sel berisi frasa dengan spasi kata biasa; tiap kata tetap .w sendiri untuk gerak masuk/keluar
  const desk = d.rows.map((r, i) => d.cols
    ? `<span class="row${it(i, d.rows.length)}" style="--a:${d.cols[i][0]};--b:${d.cols[i][1]}"><span class="cell l"><span class="w">${esc(r[0])}</span></span><span></span><span class="cell r"><span class="w">${esc(r[1])}</span></span></span>`
    : `<span class="row one${it(i, d.rows.length)}"><span class="cell"><span class="w">${esc(r[0])}</span> <span class="w">${esc(r[1])}</span></span></span>`).join('');
  const mob = p.mob.rows.map((w, i) => `<span class="cell${it(i, p.mob.rows.length)}"><span class="w">${esc(w)}</span></span>`).join('');
  // --skip: judul HP yang lebih pendek (Moisturizer) rata bawah dengan judul tiga baris
  return `<h1 class="h1" id="hero-title" data-p="${p.id}" style="--fs:${d.fs};--top:${d.top};--lh:${d.lh};--ls:${d.ls};--mfs:${MOB_FS};--skip:${MOB_ROWS - p.mob.rows.length}">`
    + `<span class="sr">${esc(p.headline)}</span>`
    + `<span class="rows desk" aria-hidden="true">${desk}</span><span class="rows mob" aria-hidden="true">${mob}</span></h1>`;
}

export const leadInner = (p: Product) =>
  `<p class="micro step"><span class="ix">(${p.n})</span>${esc(p.step)}</p><p class="sub">${esc(p.sub)}</p>`;

/** CTA kaca (D-058, acuan Silea): label teks + lingkaran kaca bening dengan panah ↗ (sorot di .gsheen bergerak saat hover). */
export const ctaInner = (p: Pick<Product, 'cta'>) => `<span class="cta-t">${esc(p.cta)}</span><span class="gdot" aria-hidden="true"><span class="gsheen"></span>${ICON.arrow}</span>`;

/** Dok pemilih produk (D-051): alternatif B dari Visual (D-050), dengan perubahan pengguna. Kapsul tab berisi empat tab; tiap tab
 *  punya cakram ivory dengan thumbnail di tengahnya (desktop juga nama dan "01 · Cleanse"). Panah adalah dua tombol bulat terpisah
 *  dengan kaca dan garis yang sama, setinggi kapsul, berjarak sama antarpanah dan ke kapsul. Ukuran di hero.css.
 *  aria-label = nama lengkap + "01 · Cleanse", supaya teks yang terlihat di desktop ("Cleanser 01 · Cleanse") ada di nama aksesibel
 *  (WCAG 2.5.3, audit Lighthouse label-content-name-mismatch). */
function tab(p: Product, on: boolean) {
  return `<button class="seg" type="button" role="tab" id="tab-${p.id}" data-p="${p.id}" aria-selected="${on}" aria-controls="hero-panel" tabindex="${on ? 0 : -1}" aria-label="${esc(p.name)}, ${p.n} · ${esc(p.step)}">`
    + `<span class="disc" style="--iw:${p.thumb.iw};--cx:${p.thumb.cx};--cy:${p.thumb.cy}" aria-hidden="true"><picture><source type="image/avif" srcset="/img/thumb/${p.id}.avif"><img src="/img/thumb/${p.id}.webp" alt="" loading="lazy" decoding="async"></picture></span>`
    + `<span class="tx" aria-hidden="true"><span class="nm">${esc(p.short)}</span> <span class="mt"><span class="ix">${p.n}</span> · ${esc(p.step)}</span></span>`
    + `</button>`;
}

export function dock(active: ProductId) {
  return `<div class="dock">`
    + `<div class="dock-tabs dock-glass"><span class="dock-ind" aria-hidden="true"></span>`
    + `<div class="tabs" role="tablist" aria-label="Choose a product">${ORDER.map(id => tab(PRODUCTS[id], id === active)).join('')}</div></div>`
    + `<button class="dock-arrow dock-glass" type="button" data-step="-1" aria-label="Previous product">${ICON.prev}</button>`
    + `<button class="dock-arrow dock-glass" type="button" data-step="1" aria-label="Next product">${ICON.next}</button>`
    + `</div>`;
}

/** Tombol "+" (D-058, D-061): dua per produk. Kanan = detail lensa; kiri = langkah dan deskripsi (desktop juga CTA).
 *  Desktop: posisi dari products.ts (desk.hot). HP: mengapit produk (mobVars, --side −1 kiri, 1 kanan). */
const hotVars = (p: Product, i: 0 | 1) => `--hx:${p.desk.hot[i][0]};--hy:${p.desk.hot[i][1]};--side:${i ? 1 : -1};${mobVars(p)}`;
export const hotStyle = (p: Product) => hotVars(p, 1);
const leadStyle = (p: Product) => hotVars(p, 0);
const hotLabel = (p: Product) => `${p.lens}: texture and key ingredients`;
export const hotAttrs = (p: Product) => ({ style: hotStyle(p), label: hotLabel(p) });
export const leadAttrs = (p: Product) => ({ style: leadStyle(p), label: `${p.step}: about this step`, group: `Step ${p.n}, ${p.step}` });
/** Isi visual tombol: halo berdenyut dan titik bercahaya berisi "+" (D-061, acuan 04 Maren) */
const HOT_INNER = `<span class="halo" aria-hidden="true"></span><span class="core" aria-hidden="true">${ICON.plus}</span>`;
function hotButton(cls: string, controls: string, a: { style: string; label: string }) {
  return `<button class="hot ${cls}" type="button" aria-expanded="false" aria-controls="${controls}" aria-label="${esc(a.label)}" style="${a.style}">${HOT_INNER}</button>`;
}
function leadPanel(p: Product) {
  return `<div class="lead" id="hero-lead" role="group" aria-label="${esc(leadAttrs(p).group)}" hidden><i class="lead-line" aria-hidden="true"></i>`
    + `<div class="lead-box"><div class="lead-t">${leadInner(p)}</div><a class="cta gcta${CTA_VARIANT === 'circle' ? ' only' : ''}" href="${p.chapter}">${ctaInner(p)}</a></div></div>`;
}
/** Isi detail (D-058, acuan 04): lensa bulat tekstur, label lensa, tiga bahan. Garis penunjuk dan posisi dihitung detail.ts saat dibuka. */
export function detailInner(p: Product) {
  // .detail-card: HP = kartu kaca di atas tombol; desktop display: contents (lensa dan teks diposisikan detail.ts)
  return `<div class="detail-card"><div class="lens"><picture><source type="image/avif" data-srcset="/img/tex/${p.id}-240.avif 240w, /img/tex/${p.id}-440.avif 440w">`
    + `<img data-src="/img/tex/${p.id}-440.webp" data-srcset="/img/tex/${p.id}-240.webp 240w, /img/tex/${p.id}-440.webp 440w" sizes="(min-aspect-ratio: 6/5) and (min-width: 1000px) 210px, 100px" alt="Close-up of the ${esc(p.formula.toLowerCase())} texture" decoding="async"></picture></div>`
    + `<div class="detail-t"><p class="micro"><span class="ix">(${esc(p.formula)})</span>${esc(p.lens)}</p><ul>${p.keys.map(k => `<li>${esc(k)}</li>`).join('')}</ul></div></div>`;
}

/** Pola lingkar (D-060, acuan 06 Silea dan 07 Osmo): tiga cincin garis pendek (tick) di belakang judul dan produk.
 *  Tiap cincin satu <circle> dengan stroke tebal = panjang tick dan dasharray (pathLength = jumlah tick), jadi markup kecil.
 *  Berputar saat produk berganti (ring.ts, D-061); warna dari token --ring (terang dan gelap). */
export const RINGS = [
  { r: 580, len: 18, n: 180, o: 1 },
  { r: 506, len: 10, n: 144, o: .75 },
  { r: 442, len: 6, n: 108, o: .5 },
];
/** D-074: ring yang sama menjadi ring About (Figma 40007401:1504–1506): jari-jari tengah tick 396 / 346 / 302, panjang tick
 *  32 / 10 / 10, jumlah tick 144 / 180 / 204, lebar tick ±1,34, Espresso 24 / 24 / 20 % (satuan Figma 1440). Kedua pola ada di
 *  satu elemen ring: pola About digambar dengan skala ABOUT_K supaya jari-jarinya jatuh di jari-jari pola Hero (580/396 ≈ 506/346
 *  ≈ 442/302), lalu story.ts memindah dan mengecilkan ring dan melebur silang kedua pola. dashoffset menaruh sambungan awal/akhir
 *  lingkaran di tengah celah, supaya tidak ada tick yang tergambar menebal. */
export const ABOUT_RINGS = [{ r: 396, len: 32, n: 144, o: .24 }, { r: 346, len: 10, n: 180, o: .24 }, { r: 302, len: 10, n: 204, o: .2 }];
export const ABOUT_K = 580 / 396;
const aboutCircles = () => ABOUT_RINGS.map(c => {
  const f = +(1.34 * c.n / (2 * Math.PI * c.r)).toFixed(3);
  return `<circle r="${c.r}" pathLength="${c.n}" stroke-width="${c.len}" stroke-dasharray="${f} ${+(1 - f).toFixed(3)}" stroke-dashoffset="${+(f + (1 - f) / 2).toFixed(3)}" stroke-opacity="${c.o}"/>`;
}).join('');
/** .ring-move: digeser dan diskalakan scroll (story.ts). .ring: diputar saat produk berganti (ring.ts). Dua lapisan SVG
 *  (pola Hero, pola About) supaya lebur silangnya hanya opacity lapisan, tanpa melukis ulang. */
export const ring = () => `<div class="ring-move" aria-hidden="true"><div class="ring">`
  + `<svg class="ring-h" viewBox="-600 -600 1200 1200" focusable="false">`
  + RINGS.map(c => `<circle r="${c.r}" pathLength="${c.n}" stroke-width="${c.len}" stroke-dasharray=".085 .915" opacity="${c.o}"/>`).join('')
  + `</svg><svg class="ring-a" viewBox="-600 -600 1200 1200" focusable="false"><g transform="scale(${+ABOUT_K.toFixed(5)})">${aboutCircles()}</g></svg>`
  + `</div></div>`;

export function hero(active: ProductId) {
  const p = PRODUCTS[active];
  return `<section class="hero" id="top" data-p="${p.id}" aria-labelledby="hero-title">`
    + `<canvas class="glow" aria-hidden="true"></canvas><canvas class="glow" aria-hidden="true"></canvas><i class="u-probe" aria-hidden="true"></i>`
    // D-074: latar Warm Ivory About, dilebur di atas cahaya Hero saat menggulir ke About (story.ts)
    + `<i class="hero-fade" aria-hidden="true"></i>`
    + ring()
    + `<div class="hero-panel" id="hero-panel" role="tabpanel" aria-labelledby="tab-${p.id}">`
    + headline(p)
    + `<div class="bottles">${productPicture(p, true)}</div>`
    // urutan DOM = urutan Tab: "+" kiri → panelnya (CTA) → "+" kanan → detail
    + hotButton('hot-lead', 'hero-lead', leadAttrs(p))
    + leadPanel(p)
    + hotButton('hot-lens', 'hero-detail', hotAttrs(p))
    + `<div class="detail" id="hero-detail" role="group" aria-label="${esc(p.lens)}" hidden><svg class="detail-line" aria-hidden="true"><path/></svg>${detailInner(p)}</div>`
    // HP (D-063): CTA langsung terlihat di atas dok; desktop memakai CTA di panel "+" kiri
    + `<a class="cta-hp gcta${CTA_VARIANT === 'circle' ? ' only' : ''}" href="${p.chapter}">${ctaInner(p)}</a>`
    + `</div>`
    + dock(active)
    + `</section>`;
}
