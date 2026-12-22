// D-108: membangun ulang public/hero3d/ dari sumber branch 3d (commit yang sama dengan yang terpasang) ditambah set3d/ di sini.
//   node scripts/build-set3d.mjs            modul saja (hero3d.js, set3d.js, chunks/)
//   node scripts/build-set3d.mjs cartons    juga model karton (public/hero3d/carton/)
// hero3d.js dan set3d.js dibundel bersama supaya three.js (0.170, versi yang sudah dipakai Hero) hanya ada satu salinan.
// Sumber 3D diambil dengan `git archive`; tidak ada paket baru di package.json situs.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const REF = '71055f2', WEB = path.resolve(import.meta.dirname, '..'), TMP = path.join(os.tmpdir(), `luma-set3d-${REF}`), HERO = path.join(TMP, 'design/3d/hero-3d'), TOOLS = path.join(HERO, 'tools'), PREVIEW = path.join(TMP, 'design/3d/preview');
if (!fs.existsSync(path.join(TOOLS, 'node_modules/three'))) {
  fs.mkdirSync(TMP, { recursive: true });
  const tar = execFileSync('git', ['-C', path.resolve(WEB, '..'), 'archive', REF, 'design/3d/hero-3d/src', 'design/3d/hero-3d/tools', 'design/3d/preview', ':!design/3d/preview/assets/ref'], { maxBuffer: 1 << 28 });
  execFileSync('tar', ['x', '-C', TMP], { input: tar });
  execFileSync('npm', ['ci', '--no-audit', '--no-fund'], { cwd: TOOLS, stdio: 'inherit' });
}
const OUT = path.join(WEB, 'public/hero3d');

if (process.argv[2] === 'cartons') {
  fs.copyFileSync(path.join(WEB, 'set3d/cartons.mjs'), path.join(TOOLS, 'set3d-cartons.mjs'));
  execFileSync('node', ['set3d-cartons.mjs', path.join(PREVIEW, 'assets/models'), path.join(OUT, 'carton')], { cwd: TOOLS, stdio: 'inherit' });
}

// Material dan engsel karton dari carton.js preview, kata demi kata, dengan empat pemuatan yang diganti.
let carton = fs.readFileSync(path.join(PREVIEW, 'carton.js'), 'utf8');
for (const [from, to] of [
  ["import { loadOutlines, FADE, OUTLINE_GLSL } from './vector.js';", "import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';\nconst loadOutlines = async () => null, FADE = {}, OUTLINE_GLSL = '';"],
  ['new GLTFLoader().loadAsync(cfg.model)', 'new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(cfg.model)'],
  ['fetch(cfg.metaUrl).then((r) => r.json())', 'cfg.meta'],
  ['new THREE.TextureLoader().loadAsync(cfg.height)', 'new THREE.Texture()'],
]) { if (!carton.includes(from)) throw new Error(`build-set3d: tidak ada di carton.js: ${from}`); carton = carton.replace(from, to); }
fs.writeFileSync(path.join(HERO, 'src/preview_carton.js'), carton);
fs.copyFileSync(path.join(WEB, 'set3d/set3d.js'), path.join(HERO, 'src/set3d.js'));
// D-116 L-26: anisotropi tekstur label di HP paling banyak 8 (desktop tetap maksimum perangkat, 16). Sama dengan yang terpasang di public/hero3d/hero3d.js.
{
  const file = path.join(HERO, 'src/hero3d.js'), src = fs.readFileSync(file, 'utf8'), from = 'const maxAniso = renderer.capabilities.getMaxAnisotropy();';
  const to = "const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), innerWidth <= 720 || matchMedia('(pointer: coarse)').matches ? 8 : 16);";
  if (!src.includes(from) && !src.includes(to)) throw new Error('build-set3d: tidak ada maxAniso di hero3d.js');
  fs.writeFileSync(file, src.replace(from, () => to)); // D-119: salinan di TMP dipakai ulang, jadi tambalannya mungkin sudah ada
}

// D-120 L-32: jari di kanvas baru memegang produk sesudah bergerak mendatar; usapan tegak (menggulir halaman) tidak lagi menyalakan
// jam gambar. Mouse tetap memegang saat ditekan. Log shader tidak dibaca: membacanya memaksa main thread menunggu kompilasi.
{
  const file = path.join(HERO, 'src/hero3d.js'); let src = fs.readFileSync(file, 'utf8');
  if (!src.includes('D-120')) {
    for (const [from, to] of [
      ['  function down(e) {\n', "  let wait = null; // D-120\n  function down(e) { if (e.pointerType === 'mouse') grab(e); else wait = e; }\n  function grab(e) {\n"],
      ['  function move(e) {\n', '  function move(e) {\n    if (wait && e.pointerId === wait.pointerId) { const x = Math.abs(e.clientX - wait.clientX); if (x > 4 && x > Math.abs(e.clientY - wait.clientY)) { wait = null; grab(e); } }\n'],
      ['  function release(e) {\n', '  function release(e) {\n    wait = null;\n'],
      ['  renderer.autoClear = false;\n', '  renderer.autoClear = false;\n  renderer.debug.checkShaderErrors = false;\n'],
    ]) { if (src.split(from).length !== 2) { if (from.includes('autoClear')) { src = src.replace(/(  renderer\.toneMapping = [^\n]+\n)/, '$1  renderer.debug.checkShaderErrors = false;\n'); continue; } throw new Error(`build-set3d: tidak ada di hero3d.js: ${from}`); } src = src.replace(from, () => to); }
    if (!src.includes('checkShaderErrors')) throw new Error('build-set3d: checkShaderErrors tidak terpasang');
    fs.writeFileSync(file, src);
  }
}

const { build } = createRequire(path.join(TOOLS, 'x.js'))('esbuild');
(await import(pathToFileURL(path.join(TOOLS, 'take_look.mjs')).href)).takeLook();
// D-120 L-32: Meshopt menyusun kode worker-nya dari toString() dua fungsinya, yang rusak bila namanya diperkecil (worker tak pernah menjawab dan
// Collection 3D tak pernah tampil). Sumber kedua fungsi itu ditanam sebagai teks sebelum diperkecil.
const worker = { name: 'meshopt-worker', setup: (b) => b.onLoad({ filter: /jsm\/libs\/meshopt_decoder\.module\.js$/ }, ({ path: p }) => {
  const src = fs.readFileSync(p, 'utf8'), use = 'decode.toString() + workerProcess.toString()', body = (n) => src.match(new RegExp(`^\\tfunction ${n}\\([\\s\\S]*?^\\t}`, 'm'))?.[0];
  if (!src.includes(use) || !body('decode') || !body('workerProcess')) throw new Error('build-set3d: worker Meshopt berubah');
  return { contents: src.replace(use, () => JSON.stringify(`${body('decode')}\n${body('workerProcess')}`)), loader: 'js' };
}) };
const DIST = path.join(TMP, 'out'); fs.rmSync(DIST, { recursive: true, force: true });
await build({
  plugins: [worker], bundle: true, format: 'esm', splitting: true, minify: !process.env.DBG, target: 'es2022', legalComments: 'none', treeShaking: true,
  nodePaths: [path.join(TOOLS, 'node_modules')], alias: { 'three/addons': path.join(TOOLS, 'node_modules/three/examples/jsm') },
  banner: { js: '/* Luma Hero 3D (D-068, D-069) dan set Collection (D-108). three.js 0.170.0 (MIT) bundled. */' },
  entryPoints: [path.join(HERO, 'src/hero3d.js'), path.join(HERO, 'src/set3d.js')], outdir: DIST, chunkNames: 'chunks/[name]-[hash]',
});
// Modul situs hanya memakai model WebP: pemuat KTX2 (dipanggil hanya untuk model KTX2) tidak disalin, seperti sebelumnya.
fs.rmSync(path.join(OUT, 'chunks'), { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'chunks'), { recursive: true });
for (const f of ['hero3d.js', 'set3d.js', ...fs.readdirSync(path.join(DIST, 'chunks')).filter((f) => !/KTX2/.test(f)).map((f) => `chunks/${f}`)]) { fs.copyFileSync(path.join(DIST, f), path.join(OUT, f)); console.log(f, fs.statSync(path.join(OUT, f)).size); }
