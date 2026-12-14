// D-105: markup Ritual Studio. Dibuat oleh studio/studio.ts saat Studio dimuat, jadi tidak menambah HTML atau JS awal halaman.
// Satu DOM untuk semua layar: kolom kiri dan kanan dilebur ke grid HP lewat display: contents (studio.css).
import { logoSvg } from './logo';
import { EVENING, SKINS, STEPS, TEXT, TIMES, type Skin, type Time } from '../studio/data';

const IMG = '/img/studio/face-', SIZES = '(max-aspect-ratio: 10/11) 34vh, 62vh';
const set = (f: string, e: string) => [640, 1104].map(w => `${IMG}${f}-${w}.${e} ${w}w`).join(', ');
/** potret; lazy = sumbernya baru diisi sesudah tampilan pertama (studio.ts fill) */
const face = (f: string, cls = '', alt = '', lazy = true) => { const a = lazy ? 'data-srcset' : 'srcset'; return `<picture class="${cls}" data-f="${f}"><source type="image/avif" ${a}="${set(f, 'avif')}" sizes="${SIZES}"><source type="image/webp" ${a}="${set(f, 'webp')}" sizes="${SIZES}"><img alt="${alt}" width="1104" height="1380" decoding="async" draggable="false"></picture>`; };

const svg = (d: string, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
const SUN = svg('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>');
const MOON_D = '<path d="M19.5 14.6A7.6 7.6 0 0 1 9.4 4.5a7.6 7.6 0 1 0 10.1 10.1z"/>', MOON = svg(MOON_D);

const radio = (name: string, value: string, label: string, on: boolean, icon = '') =>
  `<label><input type="radio" name="${name}" value="${value}"${on ? ' checked' : ''}><span>${icon}${label}</span></label>`;
const step = (s: typeof STEPS[number], i: number) =>
  `<li style="--c:var(--${s.chapter}-ink);--cn:var(--${s.chapter}-surface);--cr:var(--${s.chapter}-highlight)"><button type="button" data-k="${i}" aria-pressed="false">`
  + `<span class="sw" aria-hidden="true"><picture><source type="image/avif" srcset="/img/tex/${s.id}-240.avif"><img src="/img/tex/${s.id}-240.webp" alt="" width="240" height="240" decoding="async" draggable="false"></picture>${svg('<path d="M6 12.5l4 4 8-9"/>', 'ck')}${s.pm ? svg(MOON_D, 'mn') : ''}</span>`
  + `<b>${s.name}</b><span class="kind">${s.pm ? EVENING : s.kind}</span></button></li>`;

/** lingkaran teks: keliling r = 45 pada kotak 120 */
const ring = () => `<svg class="ring" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><path id="st-ring" d="M60 15a45 45 0 1 1 0 90a45 45 0 1 1 0-90" fill="none"/><text><textPath href="#st-ring" textLength="281" lengthAdjust="spacing">${`${TEXT.add} · `.repeat(3)}</textPath></text></svg>`;

export const studioMarkup = (time: Time, skin: Skin) => `
<div class="st-sky" aria-hidden="true"><i class="dusk"></i><i class="flat"></i><i class="night"></i><i class="stars"></i></div>
<div class="st-in">
  <header class="st-head">${logoSvg('logo-svg')}<button class="st-close" type="button"><span>Close</span>${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button></header>
  <div class="st-l">
    <div class="st-intro"><p class="st-label">${TEXT.label}</p><h2 id="st-title">Try the ritual <em>on you.</em></h2><p class="st-lead">${TEXT.lead}</p></div>
    <fieldset class="st-time"><legend>Time of day</legend><div class="seg-st">${radio('st-time', 'am', TIMES.am.name, time === 'am', SUN)}${radio('st-time', 'pm', TIMES.pm.name, time === 'pm', MOON)}<i aria-hidden="true"><b><span>${SUN}${TIMES.am.name}</span><span>${MOON}${TIMES.pm.name}</span></b></i></div></fieldset>
    <fieldset class="st-skin"><legend>Skin type</legend><div class="chips">${(Object.keys(SKINS) as Skin[]).map(k => radio('st-skin', k, SKINS[k].name, k === skin)).join('')}</div></fieldset>
    <ol class="st-steps" aria-label="Steps">${STEPS.map(step).join('')}</ol>
  </div>
  <div class="st-c">
    <div class="st-disc" aria-hidden="true"><i class="sun"></i><i class="moon"></i></div>
    <div class="st-stage">
      <div class="pic">${face('base', 'on', 'Portrait of a woman in an ivory hijab, bare skin, before any step.', false)}${face('base-night', 'n')}</div>
      <div class="after" aria-hidden="true"><div class="un"><div class="pic"><div class="days">${face('base', 'on', '', false)}${['cleanse', 'prep', 'treat', 'moisturize'].map(f => face(f, 'd')).join('')}</div>${face('base-night', 'n')}<div class="n fin">${face('final-night')}</div><div class="foam"></div><div class="sheen"><i></i></div></div></div></div>
      <div class="line"><b role="slider" tabindex="0" aria-label="Compare bare skin with the active step" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">${svg('<path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/>')}</b></div>
      <span class="tag l">${TEXT.bare}</span><span class="tag r" aria-hidden="true"></span><span class="now" aria-hidden="true"></span>
    </div>
    <p class="st-note">${TEXT.note}</p>
  </div>
  <div class="st-r">
    <div class="st-sum"><p class="st-label">Your ritual</p><h3></h3></div>
    <div class="st-tip" aria-live="polite"><p class="how"></p><p class="skin"></p></div>
    <p class="st-count"></p>
    <button class="st-play" type="button">${svg('<path d="M8 5l11 7-11 7z"/>', 'pl')}${svg('<path d="M7 7h10v10H7z"/>', 'sq')}<span>${TEXT.play}</span></button>
    <a class="st-add" href="/#collection" aria-label="${TEXT.add}">${ring()}${svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 'arr')}</a>
  </div>
</div>`;
