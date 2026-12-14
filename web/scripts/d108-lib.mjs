// D-108: alat bersama cek Collection → penutup → footer. Butuh `node scripts/d105-serve.mjs` dan BASE=http://localhost:4185/
import { open, wait, VP } from './d092-lib.mjs';
export { VP, wait, launch, sheet } from './d092-lib.mjs';
/** buka halaman langsung di Collection; three = tunggu 3D hidup */
export async function at(b, vp, { three = true, p = 0, query = '?intro=0', ...o } = {}) {
  const page = await open(b, VP[vp] ?? vp, { query: query + '#collection', tag: vp, ...o });
  await page.waitForFunction(() => window.__outro, { timeout: 20000 });
  if (three) await page.waitForFunction(() => __outro.live, { timeout: 30000 }).catch(async () => { throw new Error(`${vp}: 3D tidak hidup: ${await page.evaluate(() => __outro.why.join(', '))}`); });
  await go(page, p);
  return page;
}
export async function go(page, p) {
  await page.evaluate((p) => { if (__outro.pinned) scrollTo({ top: __outro.posOf(p), behavior: 'instant' }); }, p);
  await page.waitForFunction(() => !__outro.pinned || Math.abs(__outro.p - __outro.goal) < .0005, { timeout: 8000 }).catch(() => {});
  await wait(250);
}
