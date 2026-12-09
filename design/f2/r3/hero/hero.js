// Hero r3 (D-042): komposisi, tipografi, dan pemilih produk dari Hero Malam r2; yang berubah: cahaya panggung (kanvas ber-dither),
// render produk kamera rendah dari model 3D kita (../assets/*-low.webp), dan tema terang yang lebih sedikit elemennya.
// Headline dari strategy-arah.md arah B, tidak diubah.
const LOW = { serum: { src: 'serum-low', w: 607, h: 1618, s: [40, 40, 567, 1578] }, cleanser: { src: 'cleanser-low', w: 623, h: 1802, s: [40, 40, 583, 1761] } };
const M = {
  cleanser: { h: 'Start with the gel.', rows: [['Start', 'with'], ['the', 'gel.']], fs: 184, top: 150, gaps: [214, 310], cx: 720, k: .585, base: 1038,
    sub: 'Gel, essence, serum, cream. Four formulas, one at a time, close enough to see the texture.', cta: 'Meet the gel',
    hot: [846, 604], lens: { x: 1150, y: 530, d: 216, img: [-150, -200, 520] }, lensLabel: 'The gel, close', mob: { k: .30, base: 850, cx: 296, rows: ['Start', 'with', 'the', 'gel.'], fs: 80, lead: 428 } },
  serum: { h: 'One drop, held to the light.', rows: [['One', 'drop,'], ['held', 'to'], ['the', 'light.']], fs: 130, top: 158, gaps: [96, 180, 286], cx: 720, k: .58, base: 979,
    sub: 'Niacinamide, alpha arbutin and licorice root extract in a silky serum, two to three drops at a time.', cta: 'Meet the serum',
    hot: [850, 650], lens: { x: 1150, y: 530, d: 216, img: [-60, -250, 520] }, lensLabel: 'The serum, close', mob: { k: .34, base: 860, cx: 296, rows: ['One', 'drop,', 'held to', 'the', 'light.'], fs: 64, lead: 404 } },
};
const ORDER = ['cleanser', 'toner', 'serum', 'moisturizer'];
function setup(format) {
  const q = new URLSearchParams(location.search), p = q.get('p') || 'serum', t = q.get('t') === 'terang' ? 'terang' : 'malam', f = document.getElementById('f');
  f.dataset.p = p; f.classList.add('t-' + t); if (q.get('bg')) f.classList.add('bgonly');
  LumaGlow.mount(document.getElementById('glow'), { theme: t, product: p, format });
  document.getElementById('logo').src = `../../assets/logo-${t === 'terang' ? 'espresso' : 'ivory'}.svg`;
  if (t === 'terang') f.querySelectorAll('.only-malam').forEach(e => e.remove());
  return { p, t, q, d: LUMA[p], m: M[p], $: id => document.getElementById(id) };
}
function heroDesk() {
  const { p, q, d, m, $ } = setup('desk');
  const h1 = $('h1'); h1.setAttribute('aria-label', m.h); h1.style.top = m.top + 'px'; h1.style.fontSize = m.fs + 'px';
  m.rows.forEach((r, i) => { const row = document.createElement('div'); row.className = 'row'; row.setAttribute('aria-hidden', 'true');
    row.style.gridTemplateColumns = `${m.cx - m.gaps[i] / 2}px ${m.gaps[i]}px 1fr`; row.innerHTML = `<span>${r[0]}</span><span></span><span>${r[1]}</span>`; h1.append(row); });
  const im = $('prod'); im.src = `../assets/${LOW[p].src}.webp`; im.alt = `${d.name}, ${d.size}`; placeR(im, LOW[p], { k: m.k, base: m.base, cx: m.cx });
  // Hanya untuk frame contoh tafsir lain: botol diputar di bidang layar (setara kamera di-roll), bukan arah yang dipakai.
  if (q.get('roll')) { im.style.transformOrigin = '50% 62%'; im.style.transform = `rotate(${+q.get('roll')}deg)`; }
  $('stepLabel').innerHTML = `<span class="ix">(${d.n})</span>${d.step}`; $('sub').textContent = m.sub;
  $('cta').firstElementChild.textContent = m.cta; $('cta').lastElementChild.innerHTML = ARROW; $('add').lastElementChild.innerHTML = ARROW;
  if ($('lens')) { const L = m.lens, lens = $('lens'); lens.style.cssText = `left:${L.x}px;top:${L.y}px;width:${L.d}px;height:${L.d}px`;
    const li = lens.firstElementChild; li.src = `../../r2/assets/${d.tex}.webp`; li.alt = `${d.formula} texture, macro`; li.style.cssText = `left:${L.img[0]}px;top:${L.img[1]}px;width:${L.img[2]}px`;
    $('hot').style.left = m.hot[0] + 'px'; $('hot').style.top = m.hot[1] + 'px';
    const ly = L.y + L.d / 2; $('lines').innerHTML = `<path d="M${m.hot[0] + 16} ${m.hot[1]} H${L.x - 44} L${L.x - 20} ${ly} H${L.x - 8}"/>`;
    const lt = document.querySelector('.lensText'); lt.style.right = (1440 - L.x + 44) + 'px'; lt.style.top = (ly + 22) + 'px';
    $('lensLabel').innerHTML = `<span class="ix">(${d.formula})</span>${m.lensLabel}`; $('keys').innerHTML = d.key.map(k => `<li>${k}</li>`).join(''); }
  const dock = $('dock');
  ORDER.forEach(k => { const x = LUMA[k], on = k === p, s = document.createElement('a'); s.className = 'seg' + (on ? ' on' : ''); s.setAttribute('role', 'tab'); s.setAttribute('aria-selected', on);
    const th = document.createElement('span'); th.className = 'th'; thumbInto(th, x.thumb, 56, .039); s.append(th);
    s.insertAdjacentHTML('beforeend', on ? `<span><span class="nm">${x.name}</span><small>${x.n} · ${x.step} · ${x.size}</small></span>` : `<span class="ix">${x.n}</span><span class="nm">${x.short}</span>`); dock.append(s); });
  dock.insertAdjacentHTML('beforeend', `<span class="arrows"><a class="round" aria-label="Previous product">${PREV}</a><a class="round" aria-label="Next product">${NEXT}</a></span>`);
}
function heroMob() {
  const { p, d, m, $ } = setup('mob');
  const h1 = $('h1'); h1.setAttribute('aria-label', m.h); h1.style.fontSize = m.mob.fs + 'px'; document.querySelector('.mlead').style.top = m.mob.lead + 'px'; h1.innerHTML = m.mob.rows.map(w => `<span aria-hidden="true">${w}</span>`).join('');
  const im = $('prod'); im.src = `../assets/${LOW[p].src}.webp`; im.alt = `${d.name}, ${d.size}`; placeR(im, LOW[p], m.mob);
  $('stepLabel').innerHTML = `<span class="ix">(${d.n})</span>${d.step}`; $('sub').textContent = m.sub;
  $('cta').firstElementChild.textContent = m.cta; $('cta').lastElementChild.innerHTML = ARROW;
  if ($('lens')) { const lens = $('lens'); lens.style.cssText = 'left:20px;top:590px;width:92px;height:92px';
    const li = lens.firstElementChild; li.src = `../../r2/assets/${d.tex}.webp`; li.alt = `${d.formula} texture, macro`; li.style.cssText = 'left:-70px;top:-90px;width:230px';
    $('hot').style.left = '206px'; $('hot').style.top = '636px'; $('lines').innerHTML = '<path d="M190 636 H150 L136 636 H120"/>'; }
  const dock = $('dock');
  ORDER.forEach(k => { const x = LUMA[k], on = k === p; dock.insertAdjacentHTML('beforeend', `<a class="seg${on ? ' on' : ''}" role="tab" aria-selected="${on}" aria-label="${x.name}">${on ? `<small>${x.n}</small>${x.short}` : x.n}</a>`); });
}
