// Data empat produk untuk frame r2. Fakta dari Label V4; headline dari design/f2/strategy-arah.md (lihat teks-baru.md untuk yang berstatus draf).
// Geometri render: bbox produk tanpa bayangan lantai [x0,y0,x1,y1], sama dengan ../assets/place.js.
window.LUMA = {
  cleanser: { n: '01', step: 'Cleanse', name: 'Purifying Gel Cleanser', short: 'Cleanser', size: '120 mL', formula: 'Gel', code: 'LM-CL-120',
    big: { src: 'cleanser-big', w: 1430, h: 2362, s: [287, 40, 972, 2275] }, thumb: 'cleanser-d55', tex: 'tex-cleanser',
    key: ['Amino Acid Surfactants', 'Centella Asiatica', 'Panthenol'],
    use: 'Apply to damp skin and gently massage in circular motions. Rinse thoroughly with water.' },
  toner: { n: '02', step: 'Prep', name: 'Hydrating Essence Toner', short: 'Toner', size: '150 mL', formula: 'Essence', code: 'LM-TN-150', thumb: 'toner-d55', tex: 'tex-toner',
    key: ['Hyaluronic Acid', 'Betaine', 'Trehalose'] },
  serum: { n: '03', step: 'Treat', name: 'Brightening Serum', short: 'Serum', size: '30 mL', formula: 'Serum', code: 'LM-SR-030',
    big: { src: 'serum-big', w: 1171, h: 1694, s: [225, 40, 716, 1610] }, thumb: 'serum-d55', tex: 'tex-serum',
    key: ['Niacinamide', 'Alpha Arbutin', 'Licorice Root Extract'],
    use: 'Apply two to three drops to clean skin after toner. Gently press onto the face and neck. Follow with moisturizer and use sunscreen during the day.' },
  moisturizer: { n: '04', step: 'Moisturize', name: 'Barrier Repair Moisturizer', short: 'Moisturizer', size: '50 mL', formula: 'Cream', code: 'LM-MO-050', thumb: 'moisturizer-d55', tex: 'tex-moisturizer',
    key: ['Ceramide Complex', 'Squalane', 'Panthenol'] },
};
window.THUMB = { 'cleanser-d55': { w: 1042, h: 1503, s: [194, 40, 625, 1433] }, 'toner-d55': { w: 1100, h: 1530, s: [209, 40, 668, 1461] }, 'serum-d55': { w: 766, h: 1063, s: [158, 40, 459, 1001] }, 'moisturizer-d55': { w: 1217, h: 638, s: [254, 40, 779, 568] } };
// Menempatkan render: k = skala, base = y alas produk, cx = x tengah badan produk.
window.placeR = function (img, g, o) { const [x0, y0, x1, y1] = g.s, k = o.k;
  img.style.width = g.w * k + 'px'; img.style.top = (o.base - y1 * k) + 'px'; img.style.left = (o.cx - (x0 + x1) / 2 * k) + 'px';
  return { top: o.base - (y1 - y0) * k, h: (y1 - y0) * k, w: (x1 - x0) * k }; };
// Thumbnail keempat produk pada skala fisik yang sama, alas sejajar, di dalam kotak tinggi H.
window.thumbInto = function (el, key, H, kmax) { const g = THUMB[key], k = kmax; const im = new Image(); im.src = '../../assets/render/' + key + '.webp'; im.alt = '';
  const bw = (g.s[2] - g.s[0]) * k, bh = (g.s[3] - g.s[1]) * k; el.style.width = Math.ceil(bw) + 'px'; el.style.height = H + 'px'; el.style.position = 'relative'; el.style.overflow = 'visible';
  im.style.cssText = `position:absolute;max-width:none;width:${g.w * k}px;left:${-g.s[0] * k}px;top:${H - g.s[3] * k}px`; el.append(im); };
window.ARROW = '<svg viewBox="0 0 16 16"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>';
window.NEXT = '<svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
window.PREV = '<svg viewBox="0 0 16 16"><path d="M13 8H3M7 4 3 8l4 4"/></svg>';
