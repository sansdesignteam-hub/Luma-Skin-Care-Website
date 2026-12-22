// D-116 L-26: lembar bukti label serum dan moisturizer, 1:1 piksel perangkat, sebelum (atas) dan sesudah (bawah). Masukan: gambar kanvas dari d116-check (SHOTS, default /tmp/d116-shots).
import sharp from 'sharp';
const SHOTS = process.env.SHOTS || '/tmp/d116-shots', OUT = process.argv[2] || '../reports/d116';
const BUF = { before: { 'p390-dpr2': '380×730', 'p390-dpr3': '380×730', 't768-dpr2': '500×905' }, after: { 'p390-dpr2': '608×1168', 'p390-dpr3': '608×1168', 't768-dpr2': '800×1448' } }; // buffer kanvas (d116-check: diam / canvas_*)
const BOX = { serum: [.26, .36, .34, .28], moisturizer: [.18, .31, .36, .25] };
for (const vp of ['p390-dpr2', 'p390-dpr3', 't768-dpr2']) {
  const cells = [];
  for (const tag of ['before', 'after']) for (const id of ['serum', 'moisturizer']) {
    const f = `${SHOTS}/${tag}-${vp}-${id}.png`, m = await sharp(f).metadata(), [x, y, w, h] = BOX[id];
    const buf = await sharp(f).extract({ left: Math.round(m.width * x), top: Math.round(m.height * y), width: Math.round(m.width * w), height: Math.round(m.height * h) }).toBuffer();
    cells.push({ tag, id, buf, m, w: Math.round(m.width * w), h: Math.round(m.height * h) });
  }
  const cw = Math.max(...cells.map((c) => c.w)) + 12, ch = Math.max(...cells.map((c) => c.h)) + 30, comp = [];
  cells.forEach((c, i) => { const left = (i % 2) * cw, top = Math.floor(i / 2) * ch;
    comp.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="24"><text x="6" y="16" font-family="Helvetica" font-size="11" fill="#3D272B">${c.tag === 'before' ? 'sebelum' : 'sesudah'} · ${c.id} · buffer ${BUF[c.tag][vp]} · ${vp}</text></svg>`), left, top });
    comp.push({ input: c.buf, left: left + 6, top: top + 26 }); });
  await sharp({ create: { width: cw * 2, height: ch * 2, channels: 3, background: '#fff' } }).composite(comp).png({ compressionLevel: 9 }).toFile(`${OUT}/l26-label-${vp}.png`);
  console.log(vp, cw * 2, ch * 2);
}
