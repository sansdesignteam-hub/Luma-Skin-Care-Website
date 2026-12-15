// D-110: cek angka per kartu (1440×900, 768×1024, 390×844). Butuh `npm run build && npm run preview`.
import { launch, open, VP, wait, BASE } from './d092-lib.mjs';
const errors = [], R = {}; const ok = (k, v, pass) => { R[k] = { ...v, pass }; console.log(pass ? 'OK  ' : 'FAIL', k, JSON.stringify(v)); };
const b = await launch();
const vps = { d1440: VP.d1440, t768: VP.t768, p390: VP.p390 };
const desk = (n) => n === 'd1440';

// L-27 reload ke Hero; hash tetap ke section
for (const [n, vp] of Object.entries(vps)) {
  const p = await open(b, vp, { errors, tag: n });
  await p.evaluate(() => scrollTo({ top: 3000, behavior: 'instant' })); await wait(600);
  const before = await p.evaluate(() => scrollY);
  await p.reload({ waitUntil: 'load' }); await wait(2500);
  const y = await p.evaluate(() => scrollY);
  ok(`L-27 reload ${n}`, { before, after: y }, before > 1000 && y < 5);
  await p.goto(BASE + '?intro=0#collection', { waitUntil: 'load' }); await wait(2500);
  await p.reload({ waitUntil: 'load' }); await wait(2500);
  const hy = await p.evaluate(() => ({ y: scrollY, top: Math.round(document.getElementById('collection').getBoundingClientRect().top) }));
  ok(`L-27 hash ${n}`, hy, hy.y > 3000);
  await p.close();
}

// L-01 (desktop), L-02, L-36, L-37 (HP/tablet), L-21 dari CSS
for (const [n, vp] of Object.entries(vps)) {
  const p = await open(b, vp, { errors, tag: n });
  const cs = await p.evaluate(() => {
    const g = (s, pr) => { const e = document.querySelector(s); return e ? getComputedStyle(e)[pr] : null; };
    const sheet = document.querySelector('.fm-sheet'), fc = document.querySelector('.fc'), slot = document.querySelector('.fm-slot');
    return { micro: g('.micro', 'textTransform'), bl: g('.bl', 'textTransform'), menu: g('.menu-card nav a', 'textTransform'), microLs: g('.micro', 'letterSpacing'),
      sheet: sheet && parseFloat(getComputedStyle(sheet).borderTopLeftRadius), fc: fc && parseFloat(getComputedStyle(fc).borderTopLeftRadius), pad: slot && parseFloat(getComputedStyle(slot).paddingLeft) };
  });
  ok(`L-02 ${n}`, { micro: cs.micro, bl: cs.bl, menu: cs.menu, ls: cs.microLs }, [cs.micro, cs.bl, cs.menu].every(v => v !== 'uppercase'));
  ok(`L-21 ${n}`, { sheet: cs.sheet, fc: cs.fc, pad: cs.pad }, Math.abs(cs.sheet - (cs.fc + cs.pad)) < .6 && (desk(n) ? cs.sheet === 50 && cs.fc === 32 && cs.pad === 18 : cs.pad === 10));
  // L-36
  await p.click('.menu-btn'); await wait(1200);
  const m = await p.evaluate(() => { const r = document.querySelector('.menu-sheet').getBoundingClientRect(); return { l: Math.round(r.left), r: Math.round(innerWidth - r.right), w: Math.round(r.width) }; });
  ok(`L-36 ${n}`, m, desk(n) ? m.r === 12 && m.l > 800 : Math.abs(m.l - m.r) <= 1 && (n !== 'p390' || m.l === 12));
  await p.keyboard.press('Escape'); await wait(900);
  // L-37 area sentuh
  if (!desk(n)) {
    await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })); await wait(1500);
    const t = await p.evaluate(() => {
      const res = {}, probe = (name, el) => {
        if (!el) { res[name] = 'tidak ada'; return; }
        const r = el.getBoundingClientRect(), a = getComputedStyle(el, '::after'), w = Math.max(r.width, parseFloat(a.width) || 0), h = Math.max(r.height, parseFloat(a.height) || 0);
        const hits = [[-21, 0], [21, 0], [0, -21], [0, 21]].map(([dx, dy]) => { const q = document.elementFromPoint(r.left + r.width / 2 + dx, r.top + r.height / 2 + dy); return !!q && (q === el || el.contains(q)); });
        res[name] = { w: Math.round(w), h: Math.round(h), hit: hits.every(Boolean) };
      };
      probe('logo', document.querySelector('.logo'));
      const links = [...document.querySelectorAll('.ft-links a, .ft-social a')]; links.forEach((a, i) => probe('ft' + i, a));
      probe('credit', document.querySelector('.ft-copy a'));
      document.querySelectorAll('.ot-dots button').forEach((d, i) => probe('dot' + i, d));
      return res;
    });
    const bad = Object.entries(t).filter(([, v]) => typeof v !== 'object' || v.w < 44 || v.h < 44 || !v.hit);
    ok(`L-37 ${n}`, { n: Object.keys(t).length, bad }, !bad.length);
  }
  await p.close();
}

// L-01 desktop
{
  const p = await open(b, VP.d1440, { errors, tag: 'L-01' });
  const m = () => p.evaluate(() => { const s = [...document.querySelectorAll('.nav .add')].pop().getBoundingClientRect(), mb = document.querySelector('.menu-btn svg').getBoundingClientRect(), lg = document.querySelector('.logo').getBoundingClientRect(), th = document.querySelector('.theme-d').getBoundingClientRect();
    return { gap: Math.round(mb.left - s.right), themeW: Math.round(th.width), logoC: Math.round(lg.left + lg.width / 2), vw: innerWidth }; });
  const hero = await m();
  await p.evaluate(() => scrollTo({ top: 2400, behavior: 'instant' })); await wait(900);
  const off = await m(); const off1 = await p.evaluate(() => document.documentElement.classList.contains('theme-off'));
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await wait(900);
  const back = await m();
  ok('L-01', { hero, off, themeOff: off1, back }, off1 && off.themeW === 0 && off.gap < hero.gap - 40 && off.gap <= 40 && back.gap === hero.gap && Math.abs(off.logoC - off.vw / 2) <= 1 && Math.abs(back.logoC - back.vw / 2) <= 1);
  await p.close();
}

// L-22, L-23, L-19, L-18: buka pop-up lewat klik
for (const [n, vp] of Object.entries(vps)) {
  const p = await open(b, vp, { errors, tag: n });
  const info = await p.evaluate(async () => {
    scrollTo({ top: window.__human.posOf(window.__human.full + .3), behavior: 'instant' }); await new Promise(r => setTimeout(r, 1500));
    const el = [...document.querySelectorAll('.fx')].find(e => e.offsetParent) || document.querySelector('.fm-list button');
    el.click(); await new Promise(r => setTimeout(r, 1800));
    return { opened: document.querySelector('.fm')?.classList.contains('open') };
  });
  const st = await p.evaluate(() => { const cs = (s) => { const e = [...document.querySelectorAll(s)].find(x => x.offsetParent); return e ? getComputedStyle(e) : null; };
    const add = document.querySelector('.fd-add:not([hidden])'); const dot = add && getComputedStyle(add.querySelector('.gdot'));
    return { addIsGcta: !!document.querySelector('.fd-add.gcta .gdot'), dotBackdrop: dot && dot.backdropFilter, dotBorder: dot && dot.borderTopWidth, dotBg: dot && dot.backgroundColor,
      arrowTrans: cs('.fc-arrow')?.transitionDuration, x: cs('.fm-x')?.transitionDuration }; });
  ok(`L-22/23 ${n}`, { ...info, ...st }, info.opened && st.addIsGcta && (st.dotBackdrop === 'none' || !st.dotBackdrop) && st.dotBorder === '1px');
  if (info.opened) {
    const hv = async (sel) => { const h = await p.$(sel); if (!h) return null; await h.hover(); await wait(450); const r = await p.evaluate((s) => { const e = document.querySelector(s); const c = getComputedStyle(e); return { scale: c.scale, bg: c.backgroundColor, fg: c.color }; }, sel); await p.mouse.move(5, 5); await wait(400); return r; };
    if (!vp.mobile) { const a = await hv('.fm-slot:not([hidden]) .fc-arrow.next'), x = await hv('.fm-x'); ok(`L-22 hover ${n}`, { a, x }, a && x && a.scale === '1.06' && x.scale === '1.06' && a.bg !== 'rgb(255, 255, 255)'); }
  }
  await p.close();
}

// L-19 / L-18 (Hero)
{
  const p = await open(b, VP.d1440, { errors, tag: 'hero' });
  const cols = [];
  for (let i = 0; i < 6; i++) { cols.push(await p.evaluate(() => { const d = document.querySelector('.hero .gcta .gdot'); const c = getComputedStyle(d); return [c.backgroundColor, c.backdropFilter, c.borderTopWidth].join('|'); })); await wait(500); }
  ok('L-19', { samples: [...new Set(cols)] }, new Set(cols).size === 1 && cols[0].includes('|none|1px'));
  const hot = await p.$('.hot-lead'); const rot = () => p.evaluate(() => getComputedStyle(document.querySelector('.hot-lead svg')).transform);
  const r0 = await rot(); await hot.hover(); await wait(80); const rMid = await rot(); await wait(700); const rOpen = await rot();
  await p.mouse.move(5, 5); await wait(1500); const rClose = await rot();
  ok('L-18', { r0, rMid, rOpen, rClose }, rOpen !== r0 && rOpen !== 'none' && rMid !== rOpen && (rClose === 'none' || rClose === 'matrix(1, 0, 0, 1, 0, 0)'));
  await p.close();
}

// L-28 Studio
for (const [n, vp] of Object.entries(vps)) {
  const p = await open(b, vp, { errors, tag: n, query: 'studio' }).catch(() => null); if (!p) { ok(`L-28 ${n}`, { err: 'studio tidak terbuka' }, false); continue; }
  await wait(3500);
  const s = await p.evaluate(() => { const d = document.querySelector('.st-steps button:disabled'); if (!d) return null; const k = d.querySelector('.kind'), kr = k.getBoundingClientRect(); return { b: getComputedStyle(d.querySelector('b')).opacity, sw: getComputedStyle(d.querySelector('.sw')).opacity, kind: k.textContent, kindOp: getComputedStyle(k).opacity, kw: Math.round(kr.width), kh: Math.round(kr.height) }; });
  ok(`L-28 ${n}`, s || { err: 'tidak ada Treat nonaktif' }, !!s && s.b === '0.4' && s.kind === 'Night only' && s.kw > 20 && s.kh > 5);
  await p.close();
}
console.log('console errors:', JSON.stringify(errors.slice(0, 8)));
await b.close();
process.exit(Object.values(R).every(v => v.pass) && !errors.length ? 0 : 1);
