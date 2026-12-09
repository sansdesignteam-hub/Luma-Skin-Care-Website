// Menempatkan render 3D menurut bbox produk dari pass tanpa bayangan lantai (alpha > 0.25) agar alas produk tepat di garis dasar.
// Semua render diambil pada jarak kamera yang sama per set, jadi skala k yang sama = skala fisik yang sama.
window.R = {
  'cleanser-d55':    { w: 1042, h: 1503, s: [194, 40, 625, 1433] },
  'toner-d55':       { w: 1100, h: 1530, s: [209, 40, 668, 1461] },
  'serum-d55':       { w: 766,  h: 1063, s: [158, 40, 459, 1001] },
  'moisturizer-d55': { w: 1217, h: 638,  s: [254, 40, 779, 568] },
  'serum-d35':       { w: 1162, h: 1634, s: [226, 40, 701, 1559] },
  'cleanser-big':    { w: 1430, h: 2362, s: [287, 40, 972, 2275] },
  'serum-big':       { w: 1171, h: 1694, s: [225, 40, 716, 1610] },
};
// opts: { k, base (y alas), left | center | right (x badan produk) }
window.place = function (img, o) {
  const r = R[img.dataset.r], k = o.k, [x0, y0, x1, y1] = r.s;
  img.style.width = (r.w * k) + 'px';
  img.style.top = (o.base - y1 * k) + 'px';
  let left;
  if (o.left != null) left = o.left - x0 * k;
  else if (o.right != null) left = o.right - x1 * k;
  else left = o.center - ((x0 + x1) / 2) * k;
  img.style.left = left + 'px';
  return { top: o.base - (y1 - y0) * k, height: (y1 - y0) * k, width: (x1 - x0) * k, left: left + x0 * k };
};
