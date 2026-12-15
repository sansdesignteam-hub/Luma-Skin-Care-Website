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
  await p.close();
  const q = await open(b, vp, { errors, tag: n, query: '?intro=0#collection' }); await wait(2500);
  const y0 = await q.evaluate(() => scrollY); await q.reload({ waitUntil: 'load' }); await wait(2500);
  const hy = await q.evaluate(() => ({ fresh: 0, y: scrollY, top: Math.round(document.getElementById('collection').getBoundingClientRect().top) })); hy.fresh = y0;
  ok(`L-27 hash ${n}`, hy, y0 > 3000 && hy.y > 3000);
  await q.close(); continue;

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
      return res;
    });
    await p.evaluate(() => { location.hash = ''; scrollTo({ top: 0, behavior: 'instant' }); }); await wait(500);
    await p.evaluate(() => document.getElementById('collection').scrollIntoView({ behavior: 'instant' })); await wait(2000);
    const dots = await p.evaluate(() => { const res = {}; document.querySelectorAll('.ot-dots button').forEach((el, i) => { const r = el.getBoundingClientRect(), a = getComputedStyle(el), hits = [[-21, 0], [21, 0], [0, -21], [0, 21]].map(([dx, dy]) => { const q = document.elementFromPoint(r.left + r.width / 2 + dx, r.top + r.height / 2 + dy); return !!q && (q === el || el.contains(q)); }); res['dot' + i] = { w: Math.round(r.width), h: Math.round(r.height), hit: hits.every(Boolean), y: Math.round(r.top) }; }); return res; });
    Object.assign(t, dots);
    const bad = Object.entries(t).filter(([, v]) => typeof v !== 'object' || v.w < 44 || v.h < 44 || !v.hit);
    ok(`L-37 ${n}`, { n: Object.keys(t).length, bad }, !bad.length);
  }
  await p.close();
}

// D-111 navbar (menggantikan L-01): semua ukuran
for (const [n, vp] of Object.entries({ ...vps, d1024: { w: 1024, h: 768, dpr: 1 }, p360: { w: 360, h: 740, dpr: 2, mobile: true } })) {
  const p = await open(b, vp, { errors, tag: 'D-111 ' + n });
  const m = () => p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), th = r('.theme-btn'), st = r('.studio-btn'), mn = r('.menu-btn'), lg = r('.logo'), nv = r('.nav');
    const hit = (s) => { const a = getComputedStyle(document.querySelector(s), '::after'); return [parseFloat(a.width), parseFloat(a.height)]; };
    return { themeW: Math.round(th.width), studioL: Math.round(st.left), navL: Math.round(nv.left), h: Math.round(st.height), menuH: Math.round(mn.height), logoC: Math.round(lg.left + lg.width / 2), vw: innerWidth, logoToMenu: Math.round(mn.left - lg.right), studioToLogo: Math.round(lg.left - st.right), hitS: hit('.studio-btn'), hitM: hit('.menu-btn'), links: document.querySelectorAll('.nav .nl, .nav .add').length, themeBtns: document.querySelectorAll('.theme-btn').length }; });
  const hero = await m();
  await p.evaluate(() => scrollTo({ top: 2400, behavior: 'instant' })); await wait(900);
  const off = await m(); const offCls = await p.evaluate(() => document.documentElement.classList.contains('theme-off'));
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await wait(900);
  const back = await m();
  const good = hero.links === 0 && hero.themeBtns === 1 && hero.h === 40 && hero.hitS[0] >= 44 && hero.hitM[1] >= 44 && offCls && off.themeW === 0 && off.studioL === off.navL && back.studioL === hero.studioL
    && Math.abs(off.logoC - off.vw / 2) <= 1 && Math.abs(hero.logoC - hero.vw / 2) <= 1 && hero.logoToMenu > 12 && hero.studioToLogo > 12;
  ok(`D-111 ${n}`, { hero, offStudioL: off.studioL, offTheme: off.themeW, backStudioL: back.studioL }, good);
  await p.close();
}

// L-22, L-23: pop-up tidak bisa dibuka tanpa state diam (video); hover dipaksa lewat CDP pada elemen yang sama
for (const [n, vp] of Object.entries(vps)) {
  const p = await open(b, vp, { errors, tag: n });
  const c = await p.createCDPSession(); await c.send('DOM.enable'); await c.send('CSS.enable');
  const { root } = await c.send('DOM.getDocument', { depth: -1 });
  const rd = {};
  for (const sel of ['.fm-x', '.fc-arrow.next', '.fc-arrow.prev']) {
    const { nodeId } = await c.send('DOM.querySelector', { nodeId: root.nodeId, selector: sel });
    const read = () => p.evaluate((s) => { const e = document.querySelector(s), cs = getComputedStyle(e), sv = getComputedStyle(e.querySelector('svg')); return { scale: cs.scale, bg: cs.backgroundColor, fg: cs.color, tr: sv.translate, dur: cs.transitionDuration }; }, sel);
    const rest = await read(); await c.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['hover'] }); await wait(500); rd[sel] = { rest, hover: await read() };
    await c.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] });
  }
  const add = await p.evaluate(() => { const a = document.querySelector('.fd-add'), d = a.querySelector('.gdot'), cs = getComputedStyle(d); return { gcta: a.classList.contains('gcta'), text: a.textContent.trim(), backdrop: cs.backdropFilter, border: cs.borderTopWidth }; });
  const hoverOk = ['.fm-x', '.fc-arrow.next', '.fc-arrow.prev'].every(k => rd[k].hover.scale === '1.06' && rd[k].hover.bg === 'rgb(112, 70, 94)' && rd[k].hover.fg === 'rgb(248, 241, 231)' || (console.log(k, JSON.stringify(rd[k])), false));
  if (vp.mobile) { const none = ['.fm-x', '.fc-arrow.next'].every(k => rd[k].hover.scale === 'none' || rd[k].hover.scale === '1'); ok(`L-22/23 ${n} (layar sentuh: hover tidak berlaku)`, { add, hoverScale: rd['.fm-x'].hover.scale }, none && add.gcta && add.backdrop === 'none'); await p.close(); continue; }
  ok(`L-22/23 ${n}`, { add, nextTr: rd['.fc-arrow.next'].hover.tr, prevTr: rd['.fc-arrow.prev'].hover.tr, dur: rd['.fm-x'].rest.dur }, hoverOk && add.gcta && add.text === 'Add to ritual' && add.backdrop === 'none' && rd['.fc-arrow.next'].hover.tr === '3px' && rd['.fc-arrow.prev'].hover.tr === '-3px');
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
