// Bukti navbar D-052 (D-059: logo HP di kiri): logo di tengah halaman (desktop), margin = grid Hero, jarak bawah navbar ke judul Hero (dari piksel tinta judul),
// konten Hero tidak keluar layar dan tidak menabrak dok, kontras teks navbar per produk (latar direkam dari piksel), screenshot.
// Butuh `npm run preview`. Pakai: BASE=http://localhost:4173/ node scripts/nav-check.mjs [out-dir] [--vp=1440x900,...]
import puppeteer from 'puppeteer-core';
import sharp from 'sharp';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
const MANI = JSON.parse(await readFile(new URL('../src/generated/hero-manifest.json', import.meta.url)));
// kotak produk di berkas render (rasio terhadap ukuran berkas), untuk mengukur puncak produk di layar
const BOX = Object.fromEntries(Object.entries(MANI.products).map(([id, v]) => { const f = v.files['desktop-webp']; return [id, f.product_box_px.map((n, i) => n / f.px[i % 2])]; }));

const BASE = process.env.BASE || 'http://localhost:4173/';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const args = process.argv.slice(2);
const OUT = args.find(a => !a.startsWith('--')) || '../reports/d052-dev';
const vpArg = (args.find(a => a.startsWith('--vp=')) || '').slice(5);
const VPS = (vpArg || '1440x900,1280x800,768x1024,390x844,375x667').split(',').map(s => { const [w, h] = s.split('x').map(Number); return { w, h, mobile: w < 900 }; });
const PRODUCTS = ['cleanser', 'toner', 'serum', 'moisturizer'];
const MIN_GAP = { desk: 64, mob: 40 };
const wait = ms => new Promise(r => setTimeout(r, ms));
const tag = vp => `${vp.w}x${vp.h}`;
const lin = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
const lum = (r, g, b) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);

await mkdir(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--hide-scrollbars'] });
const lines = [], logs = [], all = {};
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; lines.push(`${ok ? 'LULUS' : 'GAGAL'}  ${msg}`); };

const measure = (BOX) => {
  const R = el => { const r = el.getBoundingClientRect ? el.getBoundingClientRect() : el; return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), b: +r.bottom.toFixed(1), r: +r.right.toFixed(1) }; };
  const vis = el => el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
  const nav = document.querySelector('.nav');
  const items = [...nav.querySelectorAll('.nl, .logo-svg, .menu-btn svg')].filter(vis);
  const navBottom = Math.max(...items.map(e => e.getBoundingClientRect().bottom));
  const words = [...document.querySelectorAll(innerWidth >= 1000 && innerWidth / innerHeight >= 1.2 ? '.h1 .rows.desk .w' : '.h1 .rows.mob .w')];
  const first = words[0].getBoundingClientRect();
  const firstRow = words.filter(w => Math.abs(w.getBoundingClientRect().top - first.top) < 2).map(R);
  const lead = document.querySelector('.lead-t'), cta = document.querySelector('.cta'), dock = document.querySelector('.dock');
  const h1 = document.querySelector('.h1');
  return {
    vw: innerWidth, vh: innerHeight, pad: parseFloat(getComputedStyle(nav).left),
    links: [...nav.querySelectorAll('.nl')].filter(vis).map(e => ({ t: e.textContent, ...R(e) })),
    logo: R(nav.querySelector('.logo-svg')), menu: R(nav.querySelector('.menu-btn')), menuIcon: R(nav.querySelector('.menu-btn svg')),
    navBottom: +navBottom.toFixed(1), firstRow, words: words.map(R),
    h1: R(h1), lead: R(lead), leadLines: (() => { const out = [], tw = document.createTreeWalker(lead, NodeFilter.SHOW_TEXT); for (let n; (n = tw.nextNode());) { const r = document.createRange(); r.selectNodeContents(n); out.push(...[...r.getClientRects()].filter(x => x.width > 1).map(R)); } return out; })(), cta: R(cta), dock: R(dock), leadLeft: R(document.querySelector('.lead')),
    over: document.documentElement.scrollWidth > innerWidth,
    prod: (() => { const pic = document.querySelector('.prod:not(.leaving)'), r = pic.querySelector('img').getBoundingClientRect(), b = BOX[pic.dataset.p];
      return { x: +(r.x + b[0] * r.width).toFixed(1), y: +(r.y + b[1] * r.height).toFixed(1), r: +(r.x + b[2] * r.width).toFixed(1) }; })(),
  };
};

for (const vp of VPS) {
  const p = await browser.newPage();
  await p.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: 2, isMobile: vp.mobile, hasTouch: vp.mobile });
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(`${tag(vp)} ${m.type()}: ${m.text()}`); });
  p.on('pageerror', e => logs.push(`${tag(vp)} pageerror: ${e}`));
  await p.goto(BASE + '?intro=0', { waitUntil: 'networkidle0' });
  await wait(800);
  all[tag(vp)] = {};
  const res = [];
  for (const id of PRODUCTS) {
    await p.evaluate(id => document.querySelector(`[role=tab][data-p=${id}]`).click(), id);
    await p.mouse.move(vp.w / 2, vp.h / 2);
    await wait(2200);
    const m = await p.evaluate(measure, BOX);
    await p.screenshot({ path: `${OUT}/hero-${tag(vp)}-${id}.png` });
    // tinta judul: baris piksel pertama di kotak kata baris pertama yang jelas lebih gelap dari latar
    const png = await p.screenshot({ clip: { x: 0, y: 0, width: vp.w, height: Math.min(vp.h, Math.ceil(m.firstRow[0].b + 4)) } });
    const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let ink = null;
    for (let y = Math.floor(m.navBottom * 2); y < info.height && ink === null; y++)
      for (const w of m.firstRow) { for (let x = Math.ceil(w.x * 2); x < Math.floor(w.r * 2); x++) { const i = (y * info.width + x) * 3; if (lum(data[i], data[i + 1], data[i + 2]) < .12) { ink = y / 2; break; } } if (ink !== null) break; }
    // kontras: teks navbar dibuat transparan, latar di kotak teks direkam, warna teks dikomposit, persentil 5 terendah
    await p.addStyleTag({ content: '.nav .nl, .nav .logo-svg, .nav .menu-btn svg { visibility: hidden !important }', }).then(h => h.evaluate(e => e.id = 'hide-nav'));
    await wait(80);
    const bgPng = await p.screenshot({ clip: { x: 0, y: 0, width: vp.w, height: Math.ceil(m.navBottom + 8) } });
    await p.evaluate(() => document.getElementById('hide-nav').remove());
    const bg = await sharp(bgPng).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const ink3 = [61, 39, 43], Lt = lum(...ink3);
    const boxes = [...m.links.map(l => ({ t: l.t, ...l })), { t: 'logo', ...m.logo }, ...(vp.mobile || vp.w < 1000 ? [{ t: 'menu', ...m.menuIcon }] : [{ t: 'menu', ...m.menuIcon }])];
    const con = boxes.map(bx => {
      const cs = [];
      for (let y = Math.floor(bx.y * 2); y < Math.ceil(bx.b * 2); y++) for (let x = Math.floor(bx.x * 2); x < Math.ceil(bx.r * 2); x++) {
        const i = (y * bg.info.width + x) * 3; const Lb = lum(bg.data[i], bg.data[i + 1], bg.data[i + 2]);
        cs.push((Math.max(Lb, Lt) + .05) / (Math.min(Lb, Lt) + .05));
      }
      cs.sort((a, b) => a - b);
      return { t: bx.t, p5: +cs[Math.floor(cs.length * .05)].toFixed(2) };
    });
    const gap = ink === null ? null : +(ink - m.navBottom).toFixed(1);
    all[tag(vp)][id] = { ...m, inkTop: ink, gap, contrast: con };
    res.push({ id, m, gap, con, ink });
  }
  const m = res[0].m, desk = !vp.mobile && vp.w >= 1000;
  const lc = m.logo.x + m.logo.w / 2;
  // D-059: desktop logo di tengah; HP dan tablet potret logo di kiri, sejajar margin teks Hero
  if (desk) check(Math.abs(lc - vp.w / 2) <= .5, `${tag(vp)} logo di tengah halaman: pusat ${lc.toFixed(1)}, tengah layar ${vp.w / 2}`);
  else check(Math.abs(m.logo.x - m.pad) <= .5 && Math.abs(m.logo.x - m.leadLeft.x) <= .5, `${tag(vp)} logo di kiri sejajar margin teks Hero: tepi kiri logo ${m.logo.x}, --pad ${m.pad}, teks pengantar ${m.leadLeft.x}`);
  const left = desk ? m.links[0].x : null, right = m.menuIcon.r;
  check((left === null || Math.abs(left - m.pad) <= .5) && Math.abs(right - (vp.w - m.pad)) <= .5, `${tag(vp)} margin navbar = grid Hero (${m.pad.toFixed(1)} px): tepi kiri ${left ?? '–'}, tepi kanan ikon ${right} (lebar ${vp.w}); teks pengantar Hero mulai di ${m.leadLeft.x}`);
  check(desk ? m.links.length === 4 : m.links.length === 0, `${tag(vp)} isi navbar: ${desk ? 'tiga tautan, Add to ritual, logo, menu' : 'logo dan menu saja'} (${m.links.map(l => l.t).join(', ') || 'tanpa tautan'})`);
  const min = desk ? MIN_GAP.desk : MIN_GAP.mob;
  check(res.every(r => r.gap !== null && r.gap >= min), `${tag(vp)} jarak bawah navbar (${m.navBottom}) ke tinta judul ≥ ${min}: ${res.map(r => `${r.id} ${r.gap}`).join(' · ')}`);
  const clash = res.flatMap(({ id, m }) => {
    const out = [];
    const bottomMost = Math.max(m.h1.b, m.lead.b, desk ? m.cta.b : 0);
    if (m.words.some(w => w.b > m.vh || w.r > m.vw + 1 || w.x < -1)) out.push(`${id}: judul keluar layar`);
    if (m.lead.b > m.vh || m.cta.b > m.vh) out.push(`${id}: pengantar/CTA keluar layar`);
    if (!desk && m.lead.b > m.dock.y) out.push(`${id}: pengantar ${m.lead.b} > dok ${m.dock.y}`);
    if (desk && m.cta.b > m.dock.y && m.cta.r > m.dock.x) out.push(`${id}: CTA menabrak dok`);
    // tinta huruf kapital ± 10–90 % tinggi kotak kata (line-height .93); baris teks pengantar dari Range, jadi hanya tumpang tindih nyata
    const hit = m.words.find(w => m.leadLines.some(l => w.y + w.h * .1 < l.b && w.b - w.h * .1 > l.y && w.r > l.x && w.x < l.r));
    if (hit) out.push(`${id}: judul menabrak teks pengantar`);
    if (m.prod.y < m.logo.b + 12 && m.prod.r > m.logo.x && m.prod.x < m.logo.r) out.push(`${id}: puncak produk ${m.prod.y} < 12 px di bawah logo ${m.logo.b}`);
    if (desk && m.words.at(-1).b > m.dock.y && m.words.some(w => w.b > m.dock.y && w.r > m.dock.x && w.x < m.dock.r)) out.push(`${id}: judul menabrak dok`);
    return out;
  });
  check(!clash.length && !m.over, `${tag(vp)} konten Hero di dalam layar, judul tidak menabrak dok atau teks pengantar, produk ≥ 12 px di bawah logo (puncak produk: ${res.map(r => `${r.id} ${r.m.prod.y}`).join(' · ')}; bawah logo ${m.logo.b}), tanpa gulir samping${clash.length ? ': ' + clash.join('; ') : ''}`);
  const worst = Math.min(...res.flatMap(r => r.con.map(c => c.p5)));
  check(worst >= 4.5, `${tag(vp)} kontras teks navbar (persentil 5, keempat produk) terendah ${worst}:1 · ${res.map(r => `${r.id} ${Math.min(...r.con.map(c => c.p5))}`).join(' · ')}`);
  const tgt = Math.min(m.menu.w, m.menu.h);
  check(tgt >= 44, `${tag(vp)} target sentuh tombol menu ${m.menu.w}×${m.menu.h}`);
  // menu: buka, fokus di dalam, Tab berputar, Esc menutup dan fokus kembali
  await p.evaluate(() => document.activeElement?.blur());
  await p.click('.menu-btn'); await wait(800);
  const mo = await p.evaluate(() => ({ open: !document.getElementById('menu').hidden, exp: document.querySelector('.menu-btn').getAttribute('aria-expanded'), inMenu: document.getElementById('menu').contains(document.activeElement) }));
  await p.screenshot({ path: `${OUT}/menu-${tag(vp)}.png` });
  const seen = [];
  for (let i = 0; i < 8; i++) { await p.keyboard.press('Tab'); seen.push(await p.evaluate(() => document.getElementById('menu').contains(document.activeElement))); }
  await p.keyboard.press('Escape'); await wait(600);
  const mc = await p.evaluate(() => ({ closed: document.getElementById('menu').hidden, back: document.activeElement === document.querySelector('.menu-btn') }));
  check(mo.open && mo.exp === 'true' && mo.inMenu && seen.every(Boolean) && mc.closed && mc.back, `${tag(vp)} menu: terbuka (aria-expanded ${mo.exp}), fokus di dalam dan terjebak saat Tab 8×, Esc menutup dan fokus kembali ke tombol menu`);
  // keadaan hover dan fokus (desktop: tautan pertama; semua: tombol menu)
  const clip = { x: 0, y: 0, width: vp.w, height: Math.ceil(m.navBottom + 24) };
  if (desk) { const l = m.links[0]; await p.mouse.move(l.x + l.w / 2, l.y + l.h / 2); await wait(450); await p.screenshot({ path: `${OUT}/keadaan-${tag(vp)}-hover-tautan.png`, clip }); await p.mouse.move(vp.w / 2, vp.h / 2); }
  await p.keyboard.press('Shift'); await p.focus('.menu-btn'); await wait(150);
  await p.screenshot({ path: `${OUT}/keadaan-${tag(vp)}-fokus-menu.png`, clip });
  await p.screenshot({ path: `${OUT}/navbar-${tag(vp)}.png`, clip });
  await p.close();
}
check(!logs.length, `console bersih${logs.length ? ': ' + logs.join(' | ') : ''}`);
lines.push(`${lines.length - fails}/${lines.length} lulus`);
await writeFile(`${OUT}/ukuran.json`, JSON.stringify(all, null, 1));
await writeFile(`${OUT}/cek-navbar.txt`, lines.join('\n') + '\n');
console.log(lines.join('\n'));
await browser.close();
process.exit(fails ? 1 : 0);
