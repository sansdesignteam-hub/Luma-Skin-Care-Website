// D-108: karton untuk penutup Collection, dari model preview (D-022..D-026), diringankan untuk ukuran ± 80–280 px di layar.
// Dijalankan oleh scripts/build-set3d.mjs di dalam salinan design/3d (branch 3d), di sebelah tools/node_modules-nya.
//   - Geometri kotak, lipatan, engsel, dan tabel gerak tetap apa adanya (ukuran handover, D-022).
//   - Panel emboss (± 32 ribu segitiga, tinggi 0,4 mm) diratakan: pada ukuran ini 0,4 mm ± 0,7 px. Tintanya tetap dari artwork.
//   - Artwork 13,6 px/mm → 5 px/mm WebP; peta tinggi emboss tidak dipakai.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { NodeIO, PropertyType } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression, EXTTextureWebP } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplifyPrimitive, reorder, quantize } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';

const [SRC, OUT] = process.argv.slice(2);
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
fs.mkdirSync(OUT, { recursive: true });
// nama material menentukan shader kertas di carton.js: material tidak digabung walau isinya sama
const PX_PER_MM = 5, all = {};

for (const id of ['cleanser', 'toner', 'serum', 'moisturizer']) {
  const meta = JSON.parse(fs.readFileSync(path.join(SRC, `${id}-carton.meta.json`), 'utf8'));
  const doc = await io.read(path.join(SRC, `${id}-carton.glb`)), root = doc.getRoot();
  doc.getLogger().info = () => {};
  const exterior = root.listMaterials().find((m) => m.getName() === 'LumaCartonExterior');
  let before = 0;
  for (const { node, normal } of meta.relief.pieces) {
    const a = normal.findIndex((v) => Math.abs(v) > .5);
    for (const prim of root.listNodes().find((n) => n.getName() === node).getMesh().listPrimitives()) {
      before += prim.getIndices().getCount() / 3;
      const P = prim.getAttribute('POSITION'), N = prim.getAttribute('NORMAL'), v = [];
      // rata di permukaan panel: titik terendah searah normal
      let flat = Infinity;
      for (let i = 0; i < P.getCount(); i++) flat = Math.min(flat, P.getElement(i, v)[a] * Math.sign(normal[a]));
      for (let i = 0; i < P.getCount(); i++) { P.getElement(i, v); v[a] = flat * Math.sign(normal[a]); P.setElement(i, v); N.setElement(i, normal.map((x) => x + 0)); }
      prim.setMaterial(exterior);
    }
  }
  await doc.transform(dedup({ propertyTypes: [PropertyType.ACCESSOR, PropertyType.TEXTURE] }), weld());
  for (const { node } of meta.relief.pieces) for (const prim of root.listNodes().find((n) => n.getName() === node).getMesh().listPrimitives()) simplifyPrimitive(prim, { simplifier: MeshoptSimplifier, ratio: 0, error: 1e-4, lockBorder: false });
  for (const tex of root.listTextures()) {
    const ink = /ink/.test(tex.getName()), info = ink ? meta.textures.exterior : meta.textures.inside;
    const scale = ink ? PX_PER_MM / info.px_per_mm : .5, w = Math.round(info.px[0] * scale), h = Math.round(info.px[1] * scale);
    const img = sharp(Buffer.from(tex.getImage())).resize({ width: w, height: h, fit: 'fill', kernel: 'lanczos3' });
    tex.setImage(await img.webp(ink ? { quality: 84, effort: 6, smartSubsample: true } : { quality: 82, effort: 6 }).toBuffer()).setMimeType('image/webp');
  }
  doc.createExtension(EXTTextureWebP).setRequired(true);
  // Posisi tetap float: tabel engsel dan shader kertas membaca meter dari titik asal karton. meshopt() dari gltf-transform selalu
  // membulatkan posisi juga dan memindahkan titik asal node ke tengah panelnya, jadi flap berputar di tengah badannya, bukan di
  // lipatannya, dan sisi luarnya yang terlihat (D-119 L-39). Karena itu langkahnya ditulis sendiri: hanya normal dan UV dibulatkan.
  await doc.transform(prune({ keepAttributes: false }), reorder({ encoder: MeshoptEncoder, target: 'size' }), quantize({ quantizeNormal: 10, quantizeTexcoord: 14, pattern: /^(NORMAL|TEXCOORD_0)$/ }));
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
  for (const h of Object.values(meta.hinges)) { // pagar: titik asal node harus tetap di engselnya
    const at = root.listNodes().find((n) => n.getName() === h.node).getWorldTranslation();
    if (at.some((v, i) => Math.abs(v * 1000 - h.pivot_mm[i]) > .01)) throw new Error(`cartons: engsel ${id}/${h.node} bergeser: ${at}`);
  }
  const glb = Buffer.from(await io.writeBinary(doc));
  fs.writeFileSync(path.join(OUT, `${id}.glb`), glb);
  const tris = root.listMeshes().reduce((n, m) => n + m.listPrimitives().reduce((s, p) => s + p.getIndices().getCount() / 3, 0), 0);
  const { outer_mm, board_mm, inner_mm, cavity, colours, hinges, tracks, closure, textures } = meta;
  all[id] = { outer_mm, board_mm, inner_mm, cavity, colours, hinges, tracks, closure: { dust_len_mm: closure.dust_len_mm }, textures: { exterior: { px: textures.exterior.px, px_per_mm: textures.exterior.px_per_mm } }, relief: { height_mm: 0, picture: { slope: 0 }, pieces: [] } };
  const t = all[id].hinges.tongue; t.by_lid_deg = t.by_lid_deg.map(([a, b]) => [a, +b.toFixed(2)]);
  console.log('karton', id, glb.length, 'byte, segitiga', before, '→', tris);
}
fs.writeFileSync(path.join(OUT, 'cartons.json'), JSON.stringify(all));
