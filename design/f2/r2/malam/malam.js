// Varian Malam: isi per produk. Headline dari strategy-arah.md (B Hero; B Treat untuk Serum). Baris dibelah di spasi kata.
const M = {
  cleanser: { h: 'Start with the gel.', rows: [['Start', 'with'], ['the', 'gel.']], fs: 184, top: 150, gaps: [214, 240], cx: 720, k: .40, base: 934,
    sub: 'Gel, essence, serum, cream. Four formulas, one at a time, close enough to see the texture.', cta: 'Meet the gel',
    hot: [826, 604], lens: { x: 1150, y: 530, d: 216, img: [-150, -200, 520] }, lensLabel: 'The gel, close' },
  serum: { h: 'One drop, held to the light.', rows: [['One', 'drop,'], ['held', 'to'], ['the', 'light.']], fs: 130, top: 158, gaps: [92, 150, 262], cx: 720, k: .56, base: 902,
    sub: 'Niacinamide, alpha arbutin and licorice root extract in a silky serum, two to three drops at a time.', cta: 'Meet the serum',
    hot: [822, 650], lens: { x: 1150, y: 530, d: 216, img: [-60, -250, 520] }, lensLabel: 'The serum, close' },
};
const ORDER = ['cleanser', 'toner', 'serum', 'moisturizer'];
function fill(p) {
  const d = LUMA[p], m = M[p], $ = id => document.getElementById(id);
  document.getElementById('f').dataset.p = p;
  return { d, m, $ };
}
function heroDesk() {
  const p = new URLSearchParams(location.search).get('p') || 'cleanser', { d, m, $ } = fill(p);
  const h1 = $('h1'); h1.setAttribute('aria-label', m.h); h1.style.top = m.top + 'px'; h1.style.fontSize = m.fs + 'px';
  m.rows.forEach((r, i) => { const row = document.createElement('div'); row.className = 'row'; row.setAttribute('aria-hidden', 'true');
    row.style.gridTemplateColumns = `${m.cx - m.gaps[i] / 2}px ${m.gaps[i]}px 1fr`; row.innerHTML = `<span>${r[0]}</span><span></span><span>${r[1]}</span>`; h1.append(row); });
  const im = $('prod'); im.src = `../../assets/render/${d.big.src}.webp`; im.alt = `${d.name}, ${d.size}`; placeR(im, d.big, { k: m.k, base: m.base, cx: m.cx });
  $('stepLabel').innerHTML = `<span class="ix">(${d.n})</span>${d.step}`; $('sub').textContent = m.sub;
  $('cta').firstElementChild.textContent = m.cta; $('cta').lastElementChild.innerHTML = ARROW; $('add').lastElementChild.innerHTML = ARROW;
  // lensa tekstur + garis dari hotspot
  const L = m.lens, lens = $('lens'); lens.style.cssText = `left:${L.x}px;top:${L.y}px;width:${L.d}px;height:${L.d}px`;
  const li = lens.firstElementChild; li.src = `../assets/${d.tex}.webp`; li.alt = `${d.formula} texture, macro`; li.style.cssText = `left:${L.img[0]}px;top:${L.img[1]}px;width:${L.img[2]}px`;
  $('hot').style.left = m.hot[0] + 'px'; $('hot').style.top = m.hot[1] + 'px';
  const ly = L.y + L.d / 2; $('lines').innerHTML = `<path d="M${m.hot[0] + 16} ${m.hot[1]} H${L.x - 44} L${L.x - 20} ${ly} H${L.x - 8}"/>`;
  const lt = document.querySelector('.lensText'); lt.style.right = (1440 - L.x + 44) + 'px'; lt.style.top = (ly + 22) + 'px';
  $('lensLabel').innerHTML = `<span class="ix">(${d.formula})</span>${m.lensLabel}`; $('keys').innerHTML = d.key.map(k => `<li>${k}</li>`).join('');
  // dok
  const dock = $('dock');
  ORDER.forEach(k => { const x = LUMA[k], on = k === p, s = document.createElement('a'); s.className = 'seg' + (on ? ' on' : ''); s.setAttribute('role', 'tab'); s.setAttribute('aria-selected', on);
    const th = document.createElement('span'); th.className = 'th'; thumbInto(th, x.thumb, 56, .039); s.append(th);
    s.insertAdjacentHTML('beforeend', on ? `<span><span class="nm">${x.name}</span><small>${x.n} · ${x.step} · ${x.size}</small></span>` : `<span class="ix">${x.n}</span><span class="nm">${x.short}</span>`); dock.append(s); });
  dock.insertAdjacentHTML('beforeend', `<span class="arrows"><a class="round" aria-label="Previous product">${PREV}</a><a class="round" aria-label="Next product">${NEXT}</a></span>`);
}
function heroMob() {
  const p = new URLSearchParams(location.search).get('p') || 'cleanser', { d, m, $ } = fill(p);
  const h1 = $('h1'); h1.setAttribute('aria-label', m.h); h1.innerHTML = m.h.split(' ').map(w => `<span aria-hidden="true">${w}</span>`).join('');
  const im = $('prod'); im.src = `../../assets/render/${d.big.src}.webp`; im.alt = `${d.name}, ${d.size}`; placeR(im, d.big, { k: .28, base: 818, cx: 292 });
  $('stepLabel').innerHTML = `<span class="ix">(${d.n})</span>${d.step}`; $('sub').textContent = m.sub;
  $('cta').firstElementChild.textContent = m.cta; $('cta').lastElementChild.innerHTML = ARROW;
  const lens = $('lens'); lens.style.cssText = 'left:20px;top:590px;width:92px;height:92px';
  const li = lens.firstElementChild; li.src = `../assets/${d.tex}.webp`; li.alt = `${d.formula} texture, macro`; li.style.cssText = 'left:-70px;top:-90px;width:230px';
  $('hot').style.left = '216px'; $('hot').style.top = '626px'; $('lines').innerHTML = '<path d="M200 626 H150 L136 636 H120"/>';
  const dock = $('dock');
  ORDER.forEach(k => { const x = LUMA[k], on = k === p; dock.insertAdjacentHTML('beforeend', `<a class="seg${on ? ' on' : ''}" role="tab" aria-selected="${on}" aria-label="${x.name}">${on ? `<small>${x.n}</small>${x.short}` : x.n}</a>`); });
}
function treat() {
  const d = LUMA.serum, h2 = document.getElementById('h2'), cx = 500;
  [['Three', 'ingredients,', 104], ['One', 'drop.', 210]].forEach(r => { const row = document.createElement('div'); row.className = 'row'; row.setAttribute('aria-hidden', 'true');
    row.style.gridTemplateColumns = `${cx - r[2] / 2}px ${r[2]}px 1fr`; row.innerHTML = `<span>${r[0]}</span><span></span><span>${r[1]}</span>`; h2.append(row); });
  const im = document.getElementById('prod'); im.src = `../../assets/render/${d.big.src}.webp`; im.alt = `${d.name}, ${d.size}`; placeR(im, d.big, { k: .52, base: 966, cx });
  document.getElementById('add').lastElementChild.innerHTML = ARROW;
}
