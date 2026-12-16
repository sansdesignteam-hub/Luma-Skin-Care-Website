// D-114: cek meta tag, gambar share, dan favicon pada hasil build. Butuh `npm run build && npm run preview`.
// Juga menulis reports/d114/favicon-sheet.png (16/32 px di atas tab terang dan gelap).
import { launch, wait, BASE } from './d092-lib.mjs';
import sharp from 'sharp';

const SITE = 'https://luma.sansbrothers.com/';
const TITLE = 'Luma Beauté · Skincare in four steps (design concept)';
const DESC = 'A design concept for a four-step skincare ritual: cleanser, toner, serum and moisturizer, told through texture, 3D and motion. Not a real shop.';
let failed = 0;
const ok = (name, pass, info = '') => { if (!pass) failed++; console.log(pass ? 'OK  ' : 'FAIL', name, info); };

// Tag di HTML mentah (tanpa JS), tepat satu kali
const WANT = {
  'name=description': DESC, 'property=og:type': 'website', 'property=og:site_name': 'Luma Beauté', 'property=og:locale': 'en_US',
  'property=og:url': SITE, 'property=og:title': TITLE, 'property=og:description': DESC, 'property=og:image': SITE + 'og-image.jpg',
  'property=og:image:type': 'image/jpeg', 'property=og:image:width': '1200', 'property=og:image:height': '630', 'property=og:image:alt': null,
  'name=twitter:card': 'summary_large_image', 'name=twitter:title': TITLE, 'name=twitter:description': DESC, 'name=twitter:image': SITE + 'og-image.jpg',
};
for (const path of ['', 'studio']) {
  const html = await (await fetch(BASE + path)).text(), head = html.slice(0, html.indexOf('</head>'));
  const tags = [...head.matchAll(/<(meta|link)\s([^>]*)>/g)].map(([, tag, a]) => ({ tag, ...Object.fromEntries([...a.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]])) }));
  for (const [key, value] of Object.entries(WANT)) {
    const [attr, id] = key.split('='), hit = tags.filter((t) => t.tag === 'meta' && t[attr] === id);
    ok(`/${path} ${id}`, hit.length === 1 && (value === null ? !!hit[0].content : hit[0].content === value), `×${hit.length}`);
  }
  ok(`/${path} title`, head.split(`<title>${TITLE}</title>`).length === 2 && head.match(/<title>/g).length === 1);
  const canon = tags.filter((t) => t.rel === 'canonical');
  ok(`/${path} canonical`, canon.length === 1 && canon[0].href === SITE);
  const icons = tags.filter((t) => t.rel === 'icon' || t.rel === 'apple-touch-icon').map((t) => [t.rel, t.href, t.sizes || t.type || ''].join(' '));
  ok(`/${path} ikon (urutan)`, icons.join(' | ') === 'icon /favicon.ico 32x32 | icon /favicon.svg image/svg+xml | apple-touch-icon /apple-touch-icon.png ', icons.join(' | '));
}

// Berkas yang dirujuk: status, tipe, ukuran
const get = async (file) => { const r = await fetch(BASE + file); return { status: r.status, type: r.headers.get('content-type') || '', body: Buffer.from(await r.arrayBuffer()) }; };
const og = await get('og-image.jpg'), ogm = await sharp(og.body).metadata();
ok('og-image.jpg', og.status === 200 && og.type.startsWith('image/jpeg') && ogm.format === 'jpeg' && ogm.width === 1200 && ogm.height === 630 && ogm.space === 'srgb' && og.body.length <= 400 * 1024,
  `${ogm.width}×${ogm.height} ${ogm.space} ${(og.body.length / 1024).toFixed(1)} KB ${og.type}`);
const apple = await get('apple-touch-icon.png'), am = await sharp(apple.body).metadata();
ok('apple-touch-icon.png', apple.status === 200 && apple.type.startsWith('image/png') && am.width === 180 && am.height === 180 && !am.hasAlpha, `${am.width}×${am.height} alpha=${am.hasAlpha}`);
const svg = await get('favicon.svg'), s = svg.body.toString();
ok('favicon.svg', svg.status === 200 && svg.type.startsWith('image/svg+xml') && s.includes('prefers-color-scheme:dark') && /viewBox="\S+ \S+ (\S+) \1"/.test(s), `${svg.body.length} B`);
const ico = await get('favicon.ico'), n = ico.body.readUInt16LE(4);
const frames = [];
for (let i = 0; i < n; i++) {
  const e = 6 + 16 * i, len = ico.body.readUInt32LE(e + 8), off = ico.body.readUInt32LE(e + 12);
  const m = await sharp(ico.body.subarray(off, off + len)).metadata();
  frames.push({ size: m.width, square: m.width === m.height && m.width === ico.body[e], png: ico.body.subarray(off, off + len) });
}
ok('favicon.ico', ico.status === 200 && /image\/(x-icon|vnd\.microsoft\.icon)/.test(ico.type) && frames.map((f) => f.size).join() === '16,32,48' && frames.every((f) => f.square), `${frames.map((f) => f.size)} ${ico.type}`);

// Console error di / dan /studio
const browser = await launch();
for (const path of ['', 'studio']) {
  const errors = [], p = await browser.newPage();
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('requestfailed', (r) => r.failure()?.errorText !== 'net::ERR_ABORTED' && errors.push(r.url()));
  await p.setViewport({ width: 1440, height: 900 });
  await p.goto(BASE + path, { waitUntil: 'load' }); await wait(5000);
  ok(`console /${path}`, errors.length === 0, errors.join(' ; '));
  await p.close();
}

// Lembar favicon: ukuran asli (16 dan 32 px) di atas tab terang dan gelap, lalu diperbesar 4× tanpa penghalusan
const data = (b, type) => `data:${type};base64,${b.toString('base64')}`;
const ic = (src, n) => `<img src="${src}" width="${n}" height="${n}">`;
const sheet = [];
for (const [scheme, bar, tab, ink] of [['light', '#DEE1E6', '#FFFFFF', '#1F1F1F'], ['dark', '#1F2020', '#3C3C3C', '#E3E3E3']]) {
  const p = await browser.newPage();
  await p.setViewport({ width: 420, height: 112 });
  await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme }]);
  const row = (label, a, b) => `<div><span class="t">${ic(a, 16)}Luma Beauté</span>${ic(a, 16)}${ic(b, 32)}<small>${label}, ${scheme}</small></div>`;
  await p.setContent(`<style>body{margin:0;background:${bar};color:${ink};font:11px system-ui}div{display:flex;align-items:center;gap:16px;height:52px;padding:2px 10px}
.t{display:flex;gap:8px;align-items:center;background:${tab};padding:9px 12px;border-radius:8px;width:130px}</style>`
    + row('SVG', data(svg.body, 'image/svg+xml'), data(svg.body, 'image/svg+xml')) + row('ICO', data(frames[0].png, 'image/png'), data(frames[1].png, 'image/png')), { waitUntil: 'load' });
  await wait(300);
  sheet.push(await p.screenshot({ type: 'png' }));
  await p.close();
}
await browser.close();
const stacked = await sharp({ create: { width: 420, height: 224, channels: 3, background: '#888888' } })
  .composite(sheet.map((input, i) => ({ input, left: 0, top: i * 112 }))).png().toBuffer();
await sharp(stacked).resize(1680, 896, { kernel: 'nearest' }).png().toFile(new URL('../../reports/d114/favicon-sheet.png', import.meta.url).pathname);

console.log(failed ? `${failed} GAGAL` : 'SEMUA LULUS');
process.exit(failed ? 1 : 0);
