// Cahaya panggung Hero terang (D-042), porting dari design/f2/r3/assets/glow.js.
// Medan cahaya halus (kurva Gauss lebar) dihitung pada grid kasar lalu diinterpolasi bilinear per piksel;
// pembulatan ke 8 bit memakai dither ±0,5 tingkat yang sama di ketiga kanal, jadi tidak ada banding dan tidak ada tepi.
// Berjalan di Web Worker (glow.worker.ts) supaya tidak menambah Total Blocking Time.

export interface GlowJob {
  id: number; w: number; h: number;      // ukuran kanvas dalam piksel perangkat
  scale: number;                          // piksel perangkat per px CSS
  u: number;                              // px CSS per piksel desain (sama dengan --u di CSS)
  format: 'desk' | 'mob';
  cx: number;                             // x tengah botol dalam piksel desain (cahaya belakang mengikuti botol)
  deep: string; hot: string;
  base: string;                           // warna latar (terang #F8F1E7, gelap D-058)
  corner?: { mid: string; core: string }; // D-061, D-062: cahaya pojok kiri bawah di mode gelap, warna per produk
}

const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// D-061 (acuan 02): dua kurva Gauss bertumpuk yang berpusat di pojok kiri bawah, warna produk lebar lalu inti hampir putih
// (D-062: warna dari products.ts, glowDark.corner).
// Ikut dilukis di kanvas (dengan dither yang sama), jadi tidak ada banding. rx, ry dalam piksel desain.
// HP (D-063, alternatif A): berpusat di bawah layar, warna produk saja (tanpa inti putih, supaya label CTA tetap terbaca).
const CORNER = { desk: { mid: [470, 390], core: [270, 210], k: [.95, .96] }, mob: { mid: [320, 330], core: [150, 170], k: [.34, 0] } } as const;

export const BASE_LIGHT = '#F8F1E7', BASE_DARK = '#130A0D';
// Geometri dalam piksel desain (sama dengan glow.js r3). Elips = batas panggung; lobes = arah cahaya (sudut, kekuatan, lebar).
const GEO = {
  desk: { W: 1440, H: 900, cx: 770, cy: 200, rx: 1150, ry: 800, sin: .20, lobes: [[2.36, 1.0, .5], [.15, .7, .42]], wmin: .05, back: [720, 560, 300, 380] },
  mob: { W: 390, H: 844, cx: 195, cy: 250, rx: 420, ry: 640, sin: .34, lobes: [[.95, .75, .6], [2.19, .75, .6]], wmin: .05, back: [195, 450, 150, 250] }, // D-063: simetris
} as const;

const ss = (a: number, b: number, t: number) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
const noise = (x: number, y: number) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 - .5; };

export function paintGlow(job: GlowJob): Uint8ClampedArray<ArrayBuffer> {
  const { w, h, scale, u, format } = job, g = GEO[format];
  const base = hex(job.base), deep = hex(job.deep), hot = hex(job.hot);
  const [, by, brx, bry] = g.back, bx = job.cx;
  const W = w / scale, H = h / scale; // ukuran CSS
  // px CSS → piksel desain. Keduanya: tengah horizontal, bawah.
  const toX = (x: number) => g.W / 2 + (x - W / 2) / u;
  const toY = (y: number) => g.H - (H - y) / u;

  // Medan (s1, s2) pada grid kasar setiap STEP piksel perangkat
  const STEP = 8, gw = Math.ceil(w / STEP) + 2, gh = Math.ceil(h / STEP) + 2;
  const f1 = new Float32Array(gw * gh), f2 = new Float32Array(gw * gh), f3 = new Float32Array(gw * gh), f4 = new Float32Array(gw * gh);
  const C = CORNER[format];
  const mid = job.corner ? hex(job.corner.mid) : base, core = job.corner ? hex(job.corner.core) : base;
  for (let gj = 0; gj < gh; gj++) for (let gi = 0; gi < gw; gi++) {
    const x = toX(gi * STEP / scale), y = toY(gj * STEP / scale);
    const dx = (x - g.cx) / g.rx, dy = (y - g.cy) / g.ry, e = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
    let wt: number = g.wmin;
    for (const [a, k, s] of g.lobes) { const d = Math.atan2(Math.sin(th - a), Math.cos(th - a)); wt += k * Math.exp(-d * d / (2 * s * s)); }
    const uu = e - 1, t = wt * (uu < 0 ? Math.exp(-uu * uu / (2 * g.sin * g.sin)) : 1);
    const qx = (x - bx) / brx, qy = (y - by) / bry, b = Math.exp(-(qx * qx + qy * qy) / 2);
    f1[gj * gw + gi] = ss(0, .9, t) * .9; f2[gj * gw + gi] = Math.min(1, .9 * b);
    if (job.corner) {
      // jarak dari pojok kiri bawah layar (bukan kanvas desain), dalam piksel desain
      const px0 = (gi * STEP / scale - (format === 'mob' ? W / 2 : 0)) / u, py0 = (H - gj * STEP / scale) / u;
      const g2 = ([rx, ry]: readonly number[]) => Math.exp(-1.7 * ((px0 / rx) ** 2 + (py0 / ry) ** 2));
      f3[gj * gw + gi] = C.k[0] * g2(C.mid); f4[gj * gw + gi] = C.k[1] * g2(C.core);
    }
  }

  const px = new Uint8ClampedArray(w * h * 4);
  for (let j = 0; j < h; j++) {
    const gy = j / STEP, j0 = gy | 0, ty = gy - j0;
    for (let i = 0; i < w; i++) {
      const gx = i / STEP, i0 = gx | 0, tx = gx - i0, k0 = j0 * gw + i0, k1 = k0 + gw;
      const s1 = (f1[k0] * (1 - tx) + f1[k0 + 1] * tx) * (1 - ty) + (f1[k1] * (1 - tx) + f1[k1 + 1] * tx) * ty;
      const s2 = (f2[k0] * (1 - tx) + f2[k0 + 1] * tx) * (1 - ty) + (f2[k1] * (1 - tx) + f2[k1 + 1] * tx) * ty;
      const s3 = (f3[k0] * (1 - tx) + f3[k0 + 1] * tx) * (1 - ty) + (f3[k1] * (1 - tx) + f3[k1 + 1] * tx) * ty;
      const s4 = (f4[k0] * (1 - tx) + f4[k0 + 1] * tx) * (1 - ty) + (f4[k1] * (1 - tx) + f4[k1 + 1] * tx) * ty;
      const n = noise(i, j), k = (j * w + i) * 4;
      for (let c = 0; c < 3; c++) {
        let v = base[c] + (deep[c] - base[c]) * s1; v += (hot[c] - v) * s2;
        v += (mid[c] - v) * s3; v += (core[c] - v) * s4;
        px[k + c] = Math.round(v + n);
      }
      px[k + 3] = 255;
    }
  }
  return px;
}
