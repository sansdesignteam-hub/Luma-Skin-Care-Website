// D-108: empat produk dan empat karton dalam satu kanvas, untuk Collection, penutup, dan footer. Digambar atas permintaan halaman:
// modul ini tidak tahu apa-apa tentang scroll, kartu, atau waktu. Halaman memberi letak tiap benda dalam piksel CSS kanvas.
//   const set = createSet({ canvas, assets, light, cartons, quality, onLost })
//   pause()                         ditunggu sebelum tiap langkah berat (urai model, shader, tekstur): halaman menahannya selagi digulir
//   await set.ready                 semua model di GPU, satu frame sudah digambar tanpa terlihat
//   set.size(w, h, ratio)           ukuran kanvas (CSS px)
//   set.draw([{ id, x, y, k, az, roll, product, carton }, …])
//       x, y     letak titik alas benda di kanvas (CSS px);  k = piksel CSS per meter
//       az       kamera mengelilingi benda (derajat): karton terlihat berputar −az;  roll = miring di bidang gambar (derajat)
//       el       tinggi kamera (derajat). Tanpa el: tampak depan, 7° (kartu dan modal). Karton terbuka perlu lebih tinggi (D-119 L-39)
//       sx       gepeng mendatar 0..1 (kartu yang berbalik)
//       product  { x, y (m, dari titik alas), yaw, rx, rz (derajat) } atau null;  carton  { open 0..1 } atau null
//   set.slosh(id, dt, pose)         cairan bergerak mengikuti botol (D-024); true selama masih bergerak
// Tiap pasang punya scene dan kamera sendiri dan digambar di persegi kecilnya saja: kanvas boleh selebar layar tanpa mengisi semuanya,
// dan lensa, cahaya, serta kaca sama dengan tampak depan di modal formula (view 'front', D-099) di mana pun benda itu berada.
// Material, lingkungan, dan cairan: preview (preview_look.js, liquid.js, preview_carton.js), apa adanya.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { LOOKS } from '../../preview/looks.js';
import { Liquid, FLUIDS } from '../../preview/liquid.js';
import { useRenderer, ENV, buildEnvironment, makeMaterial, makeInnerWall, roleOf, LM_NEUTRAL, NO_LINE } from './preview_look.js';
import { loadCarton, poseCarton, studioCarton } from './preview_carton.js';
import { VIEWS } from './config.js';

const RAD = Math.PI / 180, MM = 0.001, X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const IDS = ['cleanser', 'toner', 'serum', 'moisturizer'];
const ELEV = VIEWS.front.elevation, DIST = 1;
/** persegi gambar di sekitar titik alas, meter: [kiri, kanan, bawah, atas] */
const BOX = { product: [-.052, .052, -.016, .165], set: [-.085, .085, -.035, .47], closed: [-.085, .085, -.035, .2] };
export { IDS };

// D-120 L-32: persiapan dipecah menjadi tugas pendek. pause() dari halaman menunggu scroll diam; hitungan panjang
// memberi giliran tiap SLICE ms (muat di dalam satu frame), jadi boleh berjalan selagi digulir.
const SLICE = 6;
const slicer = () => { let t = performance.now(); return async () => { if (performance.now() - t > SLICE) { await new Promise((r) => setTimeout(r, 10)); t = performance.now(); } }; };
MeshoptDecoder.useWorkers?.(1); // urai geometri di luar main thread

/** Peta cahaya depan tanpa bekas label (config.js, VIEWS.front.wall; sama dengan smoothWall di hero3d.js). D-120: berdiri sendiri (tanpa nama
 *  dari luar) karena sumbernya juga dijalankan di worker: membaca piksel kanvas 2D pertama kali memakan 200 sampai 500 ms main thread di CPU 6×. */
async function smoothPixels(image, c, from, to, breath) {
  const { width: w, height: h } = image, g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(image, 0, 0);
  const src = g.getImageData(0, 0, w, h).data, out = new Uint8Array(src.length), a = Math.round(from * h), b = Math.round(to * h), sigma = .07 * h, reach = Math.round(2.5 * sigma), soft = .04 * h;
  const step = (p, q, v) => { const t = Math.max(0, Math.min(1, (v - p) / (q - p))); return t * t * (3 - 2 * t); };
  const gauss = Float32Array.from({ length: reach * 2 + 1 }, (_, i) => Math.exp(-.5 * ((i - reach) / sigma) ** 2));
  for (let y = 0; y < h; y++) {
    if (breath) await breath();
    const k = step(a, a + soft, y) * (1 - step(b - soft, b, y)), row = (h - 1 - y) * w * 4, lo = Math.max(a, y - reach), hi = Math.min(b, y + reach);
    for (let i = 0; i < w * 4; i++) {
      let v = src[y * w * 4 + i];
      if (k > 0) { let sum = 0, n = 0; for (let t = lo; t <= hi; t++) { const q = gauss[t - y + reach]; sum += q * src[t * w * 4 + i]; n += q; } v += (sum / n - v) * k; }
      out[row + i] = Math.round(v);
    }
  }
  return out;
}
const inWorker = async (image, from, to) => {
  const bitmap = await createImageBitmap(image), url = URL.createObjectURL(new Blob([`const f=${smoothPixels};onmessage=async({data:[m,a,b]})=>{try{const o=await f(m,new OffscreenCanvas(m.width,m.height),a,b);postMessage(o,[o.buffer])}catch{postMessage(null)}}`], { type: 'text/javascript' }));
  const w = new Worker(url);
  try { return await new Promise((ok) => { w.onmessage = (e) => ok(e.data); w.onerror = () => ok(null); w.postMessage([bitmap, from, to], [bitmap]); }); } finally { w.terminate(); URL.revokeObjectURL(url); }
};
async function smoothWall(map, [from, to], breath) {
  const { width: w, height: h } = map.image;
  const out = await inWorker(map.image, from, to).catch(() => null) || await smoothPixels(map.image, Object.assign(document.createElement('canvas'), { width: w, height: h }), from, to, breath);
  map.dispose();
  const tex = new THREE.DataTexture(out, w, h); tex.magFilter = THREE.LinearFilter; tex.needsUpdate = true;
  return tex;
}

export function createSet({ canvas, assets, light, cartons, quality, pause = () => new Promise((r) => setTimeout(r, 0)), onLost = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: quality.antialias, stencil: false, powerPreference: 'high-performance', premultipliedAlpha: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = false;
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  renderer.debug.checkShaderErrors = false; // D-120: membaca log shader memaksa main thread menunggu kompilasi
  renderer.setScissorTest(true);
  let environment = null; // dibuat di ready: tugas tersendiri
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), net = new AbortController();
  const wallGeo = new THREE.SphereGeometry(1.35, 16, 8);
  const items = new Map();
  let disposed = false, W = 1, H = 1, ratio = 1;

  /** scene satu pasang: cahaya preview, dinding studio di belakang kaca (hanya masuk ke gambar yang dilihat kaca, lihat hero3d.js) */
  function stage(id) {
    const scene = new THREE.Scene(), rig = new THREE.Group(), key = new THREE.DirectionalLight(0xfff6ec, ENV.sun);
    key.position.set(-.26, .5, .42); key.target.position.set(0, .09, 0); rig.add(key, key.target); scene.add(rig);
    scene.environment = environment;
    const wall = new THREE.Mesh(wallGeo, new THREE.MeshBasicMaterial({ color: '#F8F1E7', side: THREE.BackSide, toneMapped: false }));
    wall.onBeforeRender = (r) => { const behind = r.getRenderTarget() !== null; wall.material.colorWrite = behind; wall.material.depthWrite = behind; };
    wall.frustumCulled = false; scene.add(wall);
    const camera = new THREE.PerspectiveCamera(20, 1, .3, 3);
    // ukuran gambar di balik kaca: tetap, tidak ikut ukuran persegi, supaya tidak dibuat ulang tiap frame
    camera.viewport = new THREE.Vector4(0, 0, ...quality.glass);
    return { id, scene, rig, key, wall, camera, root: null, carton: null, liquid: null, V: new THREE.Matrix3() };
  }

  async function build(e, gltf, lightMap) {
    const breath = slicer();
    const { id } = e, look = LOOKS[id], view = VIEWS.front, root = gltf.scene;
    const data = (root.children.find((c) => c.userData.luma) || root).userData.luma, mm = data.mm;
    root.updateMatrixWorld(true);
    const meshes = []; root.traverse((o) => { if (o.isMesh) meshes.push(o); });
    for (const o of meshes) { // posisi 14 bit kembali ke meter dari sumbu produk (material dan cairan membacanya begitu)
      const g = o.geometry; await breath();
      for (const name of ['position', 'normal']) { const a = g.getAttribute(name), out = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { out[3 * i] = a.getX(i); out[3 * i + 1] = a.getY(i); out[3 * i + 2] = a.getZ(i); } g.setAttribute(name, new THREE.Float32BufferAttribute(out, 3)); }
      g.applyMatrix4(o.matrixWorld); g.computeBoundingBox(); g.computeBoundingSphere();
    }
    root.traverse((o) => { o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1); });
    if (view.wall[id]) lightMap = await smoothWall(lightMap, view.wall[id], breath);
    lightMap.colorSpace = THREE.NoColorSpace; lightMap.generateMipmaps = false; lightMap.minFilter = THREE.LinearFilter;
    const [y0, y1] = look.lightMap?.y || [0, 1];
    const lm = e.lm = {
      uLmMap: { value: lightMap || LM_NEUTRAL }, uLmY: { value: new THREE.Vector4(y0, 1 / (y1 - y0), look.lightMap?.amount ?? 1, 0) }, uLmOrigin: { value: new THREE.Vector3() },
      uLmBack: { value: new THREE.Matrix3() }, uLmView: { value: new THREE.Matrix3() }, uLmUp: { value: 0 }, uLine: { value: NO_LINE },
    };
    const patch = (made, from, to, tag) => {
      const compile = made.onBeforeCompile, key = made.customProgramCacheKey();
      made.onBeforeCompile = (s, r) => { compile(s, r); if (!s.fragmentShader.includes(from)) console.warn('set3d: material berubah', tag); s.fragmentShader = s.fragmentShader.replace(from, to); };
      made.customProgramCacheKey = () => `${key}-${tag}`;
    };
    const cache = new Map();
    for (const o of meshes) {
      const old = o.material;
      if (!cache.has(old)) {
        const role = roleOf(old.name), one = role === 'label' && old.map && data.set === 'webp';
        if (one) { old.map.format = THREE.RedFormat; old.map.colorSpace = THREE.NoColorSpace; }
        const made = makeMaterial(old, aniso, look, mm, lm, null);
        if (one) patch(made, 'texture2D( map, vMapUv, -0.35 ).a', 'texture2D( map, vMapUv, -0.35 ).r', 'red');
        if (role === 'metal' && view.noTop.includes(id)) patch(made, 'float lmK = uLmY.z *', 'float lmK = uLmY.z * (1.0 - smoothstep(0.3, 0.8, vLumaUp)) *', 'notop');
        cache.set(old, made);
      }
      o.material = cache.get(old);
    }
    const part = (n) => root.getObjectByName(n), meshOf = (n) => { let m = null; part(n)?.traverse((o) => { if (o.isMesh) m ||= o; }); return m; };
    for (const [n, turn] of Object.entries(view.turn[id] || {})) if (part(n)) part(n).rotation.y = turn * RAD;   // pompa Cleanser ke samping, seperti di modal
    if (part('Label')) part('Label').renderOrder = 2;
    if (part('Bubbles')) part('Bubbles').renderOrder = 1;
    const inner = makeInnerWall(look, lm); part('GlassInner')?.traverse((o) => { if (o.isMesh) o.material = inner; });
    root.updateMatrixWorld(true);
    e.size = new THREE.Box3().setFromObject(root, true); e.mm = mm;
    const L = data.liquid, fluid = FLUIDS[id];
    if (L && fluid && !fluid.cream) {
      await pause();
      const probe = (rows) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(rows.flatMap((r) => r.slice(0, 3)), 3)); if (rows[0].length > 3) g.setAttribute('normal', new THREE.Float32BufferAttribute(rows.flatMap((r) => r.slice(3, 6)), 3)); return g; };
      const body = meshOf(L.body), rest = body.geometry;
      body.geometry = probe(L.rim);
      e.liquid = new Liquid({ fluid, body, inner: { geometry: probe(L.cavity) }, bubbles: meshOf('Bubbles'), fill: mm.fill, rise: L.rise, top: L.top, movingMaterial: body.material.userData.moving() });
      body.geometry.dispose(); body.geometry = rest; e.liquid.rest.geometry = rest; lm.uLine.value = e.liquid.line;
    }
    e.foam = part('Bubbles') || null;
    e.root = root; e.scene.add(root);
  }

  const lean = new THREE.Quaternion(), q = new THREE.Quaternion(), up = new THREE.Vector3(), m4 = new THREE.Matrix4(), m3 = new THREE.Matrix3();
  function leanOf(p) { return lean.setFromAxisAngle(X, (p.rx || 0) * RAD).multiply(q.setFromAxisAngle(Z, (p.rz || 0) * RAD)); }
  function place(e, p) {
    const r = e.root, mid = e.size.max.y / 2;
    leanOf(p); up.copy(Y).applyQuaternion(lean);
    r.quaternion.setFromAxisAngle(Y, (p.yaw || 0) * RAD).premultiply(lean);
    r.position.set((p.x || 0) - up.x * mid, (p.y || 0) + mid * (1 - up.y), (p.z || 0) - up.z * mid); // miring di tengah badannya
    const { uLmOrigin, uLmBack, uLmView, uLmUp } = e.lm;
    uLmOrigin.value.copy(r.position);
    uLmBack.value.setFromMatrix4(m4.makeRotationFromQuaternion(q.copy(lean).invert()));
    uLmView.value.copy(e.V).multiply(uLmBack.value).multiply(m3.copy(e.V).transpose());
    uLmUp.value = up.applyMatrix3(e.V).z;
  }

  const KEY = new THREE.Vector3(), VIEW = new THREE.Vector3(), LID = new THREE.Vector3(-.5, .6, -.4);
  const pr = new THREE.Vector2();
  function pass(d) {
    const e = items.get(d.id);
    if (!e?.root || (!d.product && !d.carton)) return;
    const closed = d.carton && !d.product && d.carton.open < .002, b = BOX[d.carton ? (closed ? 'closed' : 'set') : 'product'], z = d.id === 'moisturizer' && d.carton ? 1.2 : 1;
    // produk tanpa karton: persegi mengikuti letaknya (lihat project)
    const ox = d.carton ? 0 : (d.product.x || 0), oy = d.carton ? 0 : (d.product.y || 0), sx = d.sx ?? 1;
    let l = b[0] * z + ox, rr = b[1] * z + ox, lo = b[2] + oy * .93, hi = b[3] + oy * 1.05;
    // persegi di kanvas; titik alas ada di (x, y). Seluruhnya di luar kanvas: tidak digambar
    let x0 = d.x + l * d.k * sx, y0 = H - d.y + lo * d.k, w = (rr - l) * d.k * sx, h = (hi - lo) * d.k;
    if (d.carton) {
      // D-119: persegi tepat di piksel utuh. three.js membulatkan viewport dengan round(), tetapi dengan floor() sesudah gambar di balik
      // kaca: tanpa ini karton bergeser satu piksel begitu produknya hilang, dan geraknya melompat per piksel.
      const a = Math.floor(x0 * ratio), c = Math.floor(y0 * ratio), e = Math.ceil((x0 + w) * ratio), g = Math.ceil((y0 + h) * ratio), t = .001;
      x0 = (a + t) / ratio; y0 = (c + t) / ratio; w = (e - a + t) / ratio; h = (g - c + t) / ratio;
      l = (a / ratio - d.x) / d.k; rr = (e / ratio - d.x) / d.k; lo = (c / ratio - H + d.y) / d.k; hi = (g / ratio - H + d.y) / d.k;
    }
    if (w < 2 || x0 > W || x0 + w < 0 || y0 > H || y0 + h < 0) return;
    const az = (d.az || 0) * RAD, el = (d.el ?? ELEV) * RAD, c = e.camera;
    c.position.set(Math.sin(az) * Math.cos(el) * DIST, Math.sin(el) * DIST, Math.cos(az) * Math.cos(el) * DIST);
    c.up.copy(Y); if (d.roll) c.up.applyAxisAngle(VIEW.copy(c.position).normalize(), d.roll * RAD);
    c.lookAt(0, 0, 0);
    const n = c.near / DIST; c.projectionMatrix.makePerspective(l * n, rr * n, hi * n, lo * n, c.near, c.far, renderer.coordinateSystem); c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    c.updateMatrixWorld(true);
    e.V.setFromMatrix4(c.matrixWorldInverse);
    e.rig.rotation.y = az; e.scene.environmentRotation.y = az;
    e.root.visible = !!d.product; if (d.product) place(e, d.product);
    // gelembung digambar tanpa uji kedalaman (supaya tampak di balik kaca), jadi akan menembus kertas: hilang di bawah bibir karton
    if (e.foam) e.foam.visible = !d.carton || (d.product?.y || 0) + e.mm.fill * MM > e.carton.meta.outer_mm[2] * MM + .001;
    if (e.carton) {
      e.carton.root.visible = !!d.carton;
      if (d.carton) {
        if (e.carton.open !== d.carton.open) poseCarton(e.carton, d.carton.open);
        studioCarton(e.carton, { keyDir: KEY.copy(e.key.position).sub(e.key.target.position), lidDir: LID, az, view: VIEW.copy(c.position).normalize(), px: [1, 1] });
      }
    }
    renderer.setViewport(x0, y0, w, h);
    renderer.setScissor(x0, y0, w, h);
    renderer.clearDepth();
    renderer.render(e.scene, c);
  }
  function draw(list) {
    if (disposed) return;
    renderer.setScissor(0, 0, W, H); renderer.setViewport(0, 0, W, H); renderer.clear();
    for (const d of list) pass(d);
  }

  async function load(id, meta) {
    const e = stage(id);
    const [buffer, map, carton] = await Promise.all([
      fetch(`${assets}${id}.glb`, { signal: net.signal }).then((r) => { if (!r.ok) throw new Error(`${id}.glb: ${r.status}`); return r.arrayBuffer(); }),
      new THREE.TextureLoader().loadAsync(`${light}${id}.png`),
      meta.then((m) => loadCarton({ id, carton: { model: `${cartons}${id}.glb`, meta: m[id], outlines: [] } }, renderer)),
    ]);
    await pause();
    const gltf = await loader.parseAsync(buffer, assets);
    if (disposed) throw Object.assign(new Error('set3d: dilepas'), { name: 'AbortError' });
    await pause();
    await build(e, gltf, map);
    if (disposed) throw Object.assign(new Error('set3d: dilepas'), { name: 'AbortError' });
    await pause();
    e.carton = carton; e.scene.add(carton.root); poseCarton(carton, 1);
    // letak duduk di karton: tengah lantai, menghitung pompa yang menjorok ke samping
    const s = e.size; e.seat = [-(s.min.x + s.max.x) / 2, carton.meta.cavity.floor_y * MM, -(s.min.z + s.max.z) / 2];
    e.spare = [(carton.meta.inner_mm[0] * MM - (s.max.x - s.min.x)) / 2, (carton.meta.inner_mm[1] * MM - (s.max.z - s.min.z)) / 2];
    items.set(id, e);
  }
  const ready = (async () => {
    const meta = fetch(`${cartons}cartons.json`, { signal: net.signal }).then((r) => { if (!r.ok) throw new Error(`cartons.json: ${r.status}`); return r.json(); });
    const gone = () => { if (disposed) throw Object.assign(new Error('set3d: dilepas'), { name: 'AbortError' }); };
    await pause(); gone();
    useRenderer(renderer); environment = buildEnvironment(); useRenderer(null);
    await pause();
    for (const id of IDS) await load(id, meta); // berkasnya sudah diunduh bersama-sama oleh halaman; mengurainya satu per satu
    const behind = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    // shader dan tekstur ke GPU satu per satu, dengan jeda, supaya tidak menjadi satu tugas panjang selagi pengguna menggulir
    for (const e of items.values()) {
      await pause(); e.root.visible = true; e.carton.root.visible = true;
      // produk lalu karton; masing-masing juga untuk gambar di balik kaca (target lain = varian shader lain, yang tanpa ini baru
      // dikompilasi, dan ditunggu, di frame pertama)
      for (const part of [e.root, e.carton.root]) {
        e.root.visible = part === e.root; e.carton.root.visible = part !== e.root;
        await renderer.compileAsync(e.scene, e.camera); gone(); await pause(); gone();
        renderer.setRenderTarget(behind); renderer.toneMapping = THREE.NoToneMapping;
        const made = renderer.compileAsync(e.scene, e.camera);
        renderer.setRenderTarget(null); renderer.toneMapping = THREE.NeutralToneMapping;
        await made; gone(); await pause(); gone();
      }
      e.root.visible = e.carton.root.visible = true;
      await pause(); const seen = new Set(); e.scene.traverse((o) => { for (const t of [o.material?.map, o.material?.normalMap]) if (t?.image && !seen.has(t)) seen.add(t); });
      for (const t of seen) { renderer.initTexture(t); await pause(); gone(); }
      for (const d of [{ carton: { open: 1 } }, { product: {} }, { product: {}, carton: { open: 1 } }]) { draw([{ id: e.id, x: W / 2, y: H / 2, k: 400, ...d }]); await pause(); gone(); }
    }
    behind.dispose();
    renderer.setScissor(0, 0, W, H); renderer.clear();
    return api;
  })();
  ready.catch(() => {});
  const lost = (ev) => { ev.preventDefault(); disposed = true; onLost(); };
  canvas.addEventListener('webglcontextlost', lost);

  const at = new THREE.Vector3(), ARM = .03;
  const api = {
    ready, draw, items,
    size(w, h, r) {
      W = w; H = h; ratio = r;
      if (renderer.getPixelRatio() !== r) renderer.setPixelRatio(r);
      if (renderer.getSize(pr).x !== w || pr.y !== h) renderer.setSize(w, h, false);
    },
    /** letak titik (x, y, 0) di gambar satu pasang, meter layar dari titik alas: kanan dan atas */
    project: (x, y, az, el = ELEV) => { const a = az * RAD, h = el * RAD, far = 1 - (y * Math.sin(h) + x * Math.sin(a) * Math.cos(h)) / DIST; return [x * Math.cos(a) / far, (y * Math.cos(h) - x * Math.sin(a) * Math.sin(h)) / far]; },
    /** ukuran nyata, meter: tinggi dan lebar produk, tinggi karton, letak duduk, sisa ruang per sisi */
    info: (id) => { const e = items.get(id); return { h: e.size.max.y, w: e.size.max.x - e.size.min.x, box: e.carton.meta.outer_mm[2] * MM, seat: e.seat, spare: e.spare }; },
    slosh(id, dt, p) {
      const e = items.get(id); if (!e?.liquid) return false;
      const yaw = (p.yaw || 0) * RAD;
      leanOf(p);
      return e.liquid.step(dt, { at: at.set(Math.sin(yaw) * ARM, e.mm.fill * MM, Math.cos(yaw) * ARM).applyQuaternion(lean).add(up.set(p.x || 0, p.y || 0, 0)), lean, turn: yaw });
    },
    calm(id) { const e = items.get(id); if (e?.liquid?.active) e.liquid.settle({ at: at.set(0, 0, 0), lean: lean.identity(), turn: 0 }); if (e?.liquid) e.liquid.last = null; },
    /** rata-rata ms per frame dengan keempat pasang terlihat; memaksa GPU selesai */
    bench(n = 6) {
      const list = IDS.map((id, i) => ({ id, x: W * (i + .5) / 4, y: H * .8, k: Math.min(1400, H * 1.6), az: 14, product: { y: .02 }, carton: { open: 1 } })), gl = renderer.getContext(), px = new Uint8Array(4);
      draw(list); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const t = performance.now(); for (let i = 0; i < n; i++) { draw(list); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
      const ms = (performance.now() - t) / n; renderer.setScissor(0, 0, W, H); renderer.clear(); return ms;
    },
    get info3d() { return renderer.info; },
    dispose() {
      if (api.ended) return; api.ended = true; disposed = true; net.abort(); canvas.removeEventListener('webglcontextlost', lost);
      for (const e of items.values()) {
        e.scene.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.normalMap?.dispose(); o.material.dispose(); } });
        e.liquid?.mesh?.dispose(); e.liquid?.line?.dispose(); e.lm.uLmMap.value.dispose();
      }
      items.clear(); environment?.dispose(); LM_NEUTRAL.dispose(); NO_LINE.dispose(); renderer.dispose(); renderer.forceContextLoss();
    },
  };
  return api;
}
export const QUALITY = {
  desktop: { pixelRatio: 1.5, glass: [192, 320], antialias: true },
  phone: { pixelRatio: 1.5, glass: [128, 224], antialias: true },
  low: { pixelRatio: 1, glass: [96, 160], antialias: true },
};
