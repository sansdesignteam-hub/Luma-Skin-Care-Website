// D-113: empat bukti (HP terang, HP gelap, tablet, sebelum/sesudah). BASE = build ini, BASE_REF = build dasar.
import sharp from 'sharp';
import { launch, open, VP, wait, BASE } from './d092-lib.mjs';
const REF = process.env.BASE_REF || 'http://localhost:4174/', OUT = '../reports/d113', NEW = BASE;
const shot = async (base, vp, theme, id) => {
  const b = await launch();
  const p = await open(b, vp, { theme, setup: async (q) => { if (base !== NEW) { await q.setRequestInterception(true); q.on('request', (r) => r.continue(r.url().startsWith(NEW) ? { url: r.url().replace(NEW, base) } : {})); } } });
  await wait(1500); if (id) await p.click(`#tab-${id}`); await wait(4000); await p.evaluate(() => document.activeElement?.blur()); await wait(300);
  const img = await p.screenshot(); await b.close(); return img;
};
const p390 = VP.p390, light = await shot(NEW, p390, 'light'), dark = await shot(NEW, p390, 'dark'), tab = await shot(NEW, VP.t768, 'light', 'serum'), before = await shot(REF, p390, 'light');
const small = (i) => sharp(i).resize({ width: 390 }).toBuffer();
await sharp(await small(light)).png({ palette: true }).toFile(`${OUT}/hp-terang.png`);
await sharp(await small(dark)).png({ palette: true }).toFile(`${OUT}/hp-gelap.png`);
await sharp(tab).png({ palette: true }).toFile(`${OUT}/tablet.png`);
await sharp({ create: { width: 800, height: 844, channels: 3, background: '#fff' } }).composite([{ input: await small(before), left: 0, top: 0 }, { input: await small(light), left: 410, top: 0 }]).png({ palette: true }).toFile(`${OUT}/sebelum-sesudah.png`);
