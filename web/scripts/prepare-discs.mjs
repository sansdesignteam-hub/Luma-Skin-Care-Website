// D-103: gambar bulat cairan untuk daftar formula di HP. Foto bulat Figma (photo-*.webp, 104 px) kurang tajam di layar 3×, jadi
// potongan yang sama dicari di tekstur sumbernya (public/img/tex/*-440) dan dibuat ulang dengan cincin tepi yang sama.
// Pakai: node scripts/prepare-discs.mjs
import sharp from 'sharp';
const S = 144, N = 52, ids = ['cleanser', 'toner', 'serum', 'moisturizer'];
for (const id of ids) {
  const old = `public/img/formula/photo-${id}.webp`, tex = `public/img/tex/${id}-440.webp`;
  const want = await sharp(old).resize(N).removeAlpha().raw().toBuffer();
  const score = async (x, y, s) => {
    const got = await sharp(tex).extract({ left: x, top: y, width: s, height: s }).resize(N).removeAlpha().raw().toBuffer();
    let e = 0, n = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (Math.hypot(i - N / 2 + .5, j - N / 2 + .5) < N * .43) for (let c = 0; c < 3; c++) { e += (got[(j * N + i) * 3 + c] - want[(j * N + i) * 3 + c]) ** 2; n++; }
    return Math.sqrt(e / n);
  };
  let best = [1e9];
  for (let s = 240; s <= 440; s += 20) for (let y = 0; y <= 440 - s; y += 16) for (let x = 0; x <= 440 - s; x += 16) { const v = await score(x, y, s); if (v < best[0]) best = [v, x, y, s]; }
  for (const d of [8, 4, 2, 1]) { const [, X, Y, Z] = best; for (const ds of [-d, 0, d]) for (const dy of [-d, 0, d]) for (const dx of [-d, 0, d]) { const x = X + dx, y = Y + dy, s = Z + ds; if (x < 0 || y < 0 || x + s > 440 || y + s > 440) continue; const v = await score(x, y, s); if (v < best[0]) best = [v, x, y, s]; } }
  const [v, left, top, s] = best, w = S * 2 / 104, svg = (t) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}">${t}</svg>`);
  await sharp(await sharp(tex).extract({ left, top, width: s, height: s }).resize(S).png().toBuffer())
    .composite([{ input: svg(`<circle cx="${S / 2}" cy="${S / 2}" r="${(S - w) / 2}" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="${w}"/>`) }, { input: svg(`<circle cx="${S / 2}" cy="${S / 2}" r="${S / 2}"/>`), blend: 'dest-in' }])
    .webp({ quality: 82, alphaQuality: 95 }).toFile(`public/img/formula/disc-${id}.webp`);
  console.log(id, 'selisih', v.toFixed(1), 'potongan', left, top, s);
}
