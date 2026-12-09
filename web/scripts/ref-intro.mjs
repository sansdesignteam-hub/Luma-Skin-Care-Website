// Rekam 6 dtk pertama situs acuan Intro (moodboard Layout V4 section 00) sebagai urutan frame, untuk catatan interaksi.
// Pakai: node scripts/ref-intro.mjs <out-dir>
import puppeteer from 'puppeteer-core';
import { mkdir, writeFile } from 'node:fs/promises';
const OUT = process.argv[2] || 'ref'; await mkdir(OUT, { recursive: true });
const SITES = { bright: 'https://www.brightbiotech.co.uk/', truekind: 'https://truekindskincare.com/', duyu: 'https://duyucare.dops.agency/' };
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
for (const [name, url] of Object.entries(SITES)) {
  const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
  const cdp = await p.createCDPSession(), frames = []; let t0 = 0;
  cdp.on('Page.screencastFrame', async f => { frames.push({ t: Date.now() - t0, data: f.data }); await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await p.goto('about:blank'); await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 2 });
  t0 = Date.now();
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(e => console.log(name, 'goto', e.message));
  await new Promise(r => setTimeout(r, 7000));
  // gulir sedikit untuk interaksi berbasis scroll
  await p.mouse.wheel({ deltaY: 900 }); await new Promise(r => setTimeout(r, 2500));
  await cdp.send('Page.stopScreencast');
  for (const f of frames) await writeFile(`${OUT}/${name}-${String(f.t).padStart(5, '0')}.png`, Buffer.from(f.data, 'base64'));
  console.log(name, frames.length, 'frames');
  await p.close();
}
await b.close();
