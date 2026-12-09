// Cahaya panggung r3 (D-042). Digambar per piksel dalam bilangan pecahan, lalu dibulatkan dengan dither ±0,5 tingkat
// (noise yang sama di ketiga kanal), sehingga tidak ada banding 8-bit dan tidak ada tepi: semua peralihan berupa kurva Gauss lebar.
// Dipakai di browser (kanvas, mengikuti devicePixelRatio) dan di Node untuk pengukuran (reports/d-042-vd/alat).
(function (root) {
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const COL = {
    malam: { base: '#0B0607', serum: { deep: '#9C5F80', hot: '#FFE9F4' }, cleanser: { deep: '#C8786A', hot: '#FFEBDD' } },
    terang: { base: '#F8F1E7', serum: { deep: '#E6C3D2', hot: '#FFFFFF' }, cleanser: { deep: '#F0C4B6', hot: '#FFFFFF' } },
  };
  // Geometri dalam piksel desain. Elips = batas panggung gelap; cahaya naik dari luar elips. lobes = arah cahaya (sudut, kekuatan, lebar).
  const GEO = {
    desk: { W: 1440, H: 900, cx: 770, cy: 200, rx: 1150, ry: 800, sin: .20, lobes: [[2.36, 1.0, .5], [.15, .7, .42]], wmin: .05, back: [720, 560, 300, 380, .16] },
    mob: { W: 390, H: 844, cx: 150, cy: 250, rx: 420, ry: 640, sin: .34, lobes: [[.95, .9, .6], [2.6, .35, .5]], wmin: .05, back: [292, 600, 170, 260, .16] },
  };
  const ss = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  const noise = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296 - .5; };
  function paint(px, w, h, scale, o) {
    const g = GEO[o.format], c = COL[o.theme], base = hex(c.base), deep = hex(c[o.product].deep), hot = hex(c[o.product].hot), light = o.theme === 'terang';
    const [bx, by, brx, bry, ba] = g.back;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = (i + .5) / scale, y = (j + .5) / scale, dx = (x - g.cx) / g.rx, dy = (y - g.cy) / g.ry, e = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
      let wt = g.wmin; for (const [a, k, s] of g.lobes) { const d = Math.atan2(Math.sin(th - a), Math.cos(th - a)); wt += k * Math.exp(-d * d / (2 * s * s)); }
      const u = e - 1, t = wt * (u < 0 ? Math.exp(-u * u / (2 * g.sin * g.sin)) : 1);
      const qx = (x - bx) / brx, qy = (y - by) / bry, b = Math.exp(-(qx * qx + qy * qy) / 2);
      const s1 = light ? ss(0, .9, t) * .9 : Math.min(1, ss(0, .8, t) + ba * b), s2 = light ? Math.min(1, .9 * b) : ss(.5, 1.25, t);
      const n = o.dither === false ? 0 : noise(i, j), k = (j * w + i) * 4;
      for (let ch = 0; ch < 3; ch++) { const v = base[ch] + (deep[ch] - base[ch]) * s1; px[k + ch] = Math.max(0, Math.min(255, Math.round(v + (hot[ch] - v) * s2 + n))); }
      px[k + 3] = 255;
    }
  }
  function mount(canvas, o) {
    const g = GEO[o.format], s = Math.max(1, Math.min(3, root.devicePixelRatio || 1)); canvas.width = Math.round(g.W * s); canvas.height = Math.round(g.H * s);
    const ctx = canvas.getContext('2d'), im = ctx.createImageData(canvas.width, canvas.height); paint(im.data, canvas.width, canvas.height, s, o); ctx.putImageData(im, 0, 0);
  }
  const api = { paint, mount, GEO, COL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LumaGlow = api;
})(typeof window !== 'undefined' ? window : globalThis);
