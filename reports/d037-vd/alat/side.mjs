// node side.mjs <mine.png> <ref.png> <out.png> [height]  -> berdampingan, sama tinggi
import sharp from 'sharp';
const [,, a, b, out, H = 900] = process.argv; const h = +H, g = 24;
const A = await sharp(a).resize({ height: h }).toBuffer({ resolveWithObject: true }), B = await sharp(b).resize({ height: h }).toBuffer({ resolveWithObject: true });
await sharp({ create: { width: A.info.width + B.info.width + g * 3, height: h + g * 2, channels: 3, background: '#1c1c1c' } })
  .composite([{ input: A.data, left: g, top: g }, { input: B.data, left: A.info.width + g * 2, top: g }]).png({ compressionLevel: 9 }).toFile(out);
console.log(out);
