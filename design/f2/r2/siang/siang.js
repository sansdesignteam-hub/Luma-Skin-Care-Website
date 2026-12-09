// Varian Siang: isi per produk. Headline: B Hero (Cleanser), C Treat cadangan (Serum). Satu kata aksen Instrument Serif italic per judul.
const D = {
  cleanser: { h: 'Start with<br>the <i>gel.</i>', plain: 'Start with the gel.', bg: 'bg-blush', fs: 122, k: .40, cx: 736, base: 926,
    sub: 'Gel, essence, serum, cream. Four formulas, one at a time, close enough to see the texture.', cta: 'Meet the gel',
    hot: [806, 372], tex: [-250, -330, 900], cap: 'A gentle daily gel cleanser.', how: ['Apply to damp skin', 'Massage in circular motions', 'Rinse thoroughly with water'], howH: 'On damp skin,<br>in <i>circles.</i>', next: 'toner' },
  serum: { h: 'A dropper,<br>a few <i>drops.</i>', plain: 'A dropper, a few drops.', bg: 'bg-mauve', fs: 106, k: .53, cx: 736, base: 892,
    sub: 'Thirty milliliters of serum in plum glass, with a dropper for two to three drops after toner.', cta: 'Meet the serum',
    hot: [806, 470], tex: [-120, -360, 820], cap: 'A silky, lightweight serum.', how: ['Two to three drops on clean skin', 'Press onto the face and neck', 'Follow with moisturizer'], howH: 'After toner,<br>a few <i>drops.</i>', next: 'moisturizer' },
};
const ORDER = ['cleanser', 'toner', 'serum', 'moisturizer'];
const $ = id => document.getElementById(id);
function selector(el, p, k, H) {
  ORDER.forEach(key => { const x = LUMA[key], it = document.createElement('a'); it.className = 'it' + (key === p ? ' on' : ''); it.setAttribute('role', 'tab'); it.setAttribute('aria-selected', key === p);
    it.innerHTML = `<span class="chip${key === p ? '' : ' fglass'}"><span class="well"><span class="th"></span></span><span><span class="micro"><span class="ix">(${x.n})</span>${x.step}</span><b>${x.short}</b></span></span>`;
    thumbInto(it.querySelector('.th'), x.thumb, H, k); el.append(it); });
}
function heroDesk() {
  const p = new URLSearchParams(location.search).get('p') || 'cleanser', d = LUMA[p], m = D[p];
  $('f').dataset.p = p; $('bg').src = `../assets/${m.bg}.webp`;
  $('h1').innerHTML = m.h; $('h1').style.fontSize = m.fs + 'px'; $('h1').setAttribute('aria-label', m.plain);
  const im = $('prod'); im.src = `../../assets/render/${d.big.src}.webp`; im.alt = `${d.name}, ${d.size}`; placeR(im, d.big, { k: m.k, base: m.base, cx: m.cx });
  const sh = im.cloneNode(); sh.removeAttribute('id'); sh.className = 'shadow'; sh.alt = ''; sh.style.margin = '0 0 0 44px'; sh.style.top = (parseFloat(im.style.top) + 6) + 'px'; sh.style.left = (parseFloat(im.style.left) - 20) + 'px'; im.before(sh);
  $('stepLabel').innerHTML = `<span class="ix">(${d.n})</span>${d.step} · ${d.size}`; $('sub').textContent = m.sub;
  $('cta').firstElementChild.textContent = m.cta; $('cta').lastElementChild.innerHTML = ARROW; $('add').lastElementChild.innerHTML = ARROW;
  selector($('sel'), p, .027, 38);
  // tekstur + garis yang menyeberang dari botol ke kartu tekstur
  const ti = $('texImg'); ti.src = `../assets/${d.tex}.webp`; ti.alt = `${d.formula} texture, macro`; ti.style.cssText = `left:${m.tex[0]}px;top:${m.tex[1]}px;width:${m.tex[2]}px`;
  $('texTag').innerHTML = `<span class="micro"><span class="ix">(${d.formula})</span>Close</span>`;
  $('cap').innerHTML = `<b>${m.cap}</b><span>${d.key.join(' · ')}</span>`;
  $('hot').style.left = m.hot[0] + 'px'; $('hot').style.top = m.hot[1] + 'px';
  $('lines').innerHTML = `<path d="M${m.hot[0] + 15} ${m.hot[1]} H864 L894 ${m.hot[1] - 60} H940" stroke-dasharray="1 5" stroke-linecap="round" stroke-width="1.6"/>`;
  $('howH').innerHTML = m.howH; $('howList').innerHTML = m.how.map((t, i) => `<li><span class="ix">0${i + 1}</span>${t}</li>`).join('');
  const nx = LUMA[m.next], g = THUMB[nx.thumb], ni = $('nextImg'); ni.src = `../../assets/render/${nx.thumb}.webp`; ni.alt = nx.name;
  const jar = m.next === 'moisturizer', nk = jar ? .25 : .18; const nl = (jar ? 114 : 166) - (g.s[0] + g.s[2]) / 2 * nk; ni.style.cssText = `width:${g.w * nk}px;left:${nl}px;top:${(jar ? 214 : 200) - g.s[3] * nk}px;clip-path:inset(0 ${Math.max(0, nl + g.w * nk - 228)}px 0 ${Math.max(0, -nl)}px)`;
  $('nextLabel').innerHTML = `<span class="ix">Next</span><br>(${nx.n}) ${nx.step}`; $('nextName').innerHTML = `${nx.name}<small>${nx.size}</small>`; $('nextBtn').innerHTML = NEXT;
}

function heroMob() {
  const p = new URLSearchParams(location.search).get('p') || 'cleanser', d = LUMA[p], m = D[p];
  $('f').dataset.p = p; $('bg').src = `../assets/${m.bg}.webp`;
  $('h1').innerHTML = m.h; $('h1').setAttribute('aria-label', m.plain);
  const im = $('prod'); im.src = `../../assets/render/${d.big.src}.webp`; im.alt = `${d.name}, ${d.size}`; placeR(im, d.big, { k: .19, base: 574, cx: 296 });
  $('stepLabel').innerHTML = `<span class="ix">(${d.n})</span>${d.step} · ${d.size}`; $('sub').textContent = m.sub;
  $('cta').firstElementChild.textContent = m.cta; $('cta').lastElementChild.innerHTML = ARROW;
  const sel = $('sel'); ORDER.forEach(key => { const x = LUMA[key], on = key === p, it = document.createElement('a'); it.className = 'mit' + (on ? ' on' : ' fglass'); it.setAttribute('role', 'tab'); it.setAttribute('aria-selected', on); it.setAttribute('aria-label', x.name);
    it.innerHTML = `<span class="well"><span class="th"></span></span>${on ? `<span>${x.short}</span>` : ''}`; thumbInto(it.querySelector('.th'), x.thumb, 32, .023); sel.append(it); });
  const ti = $('texImg'); ti.src = `../assets/${d.tex}.webp`; ti.alt = `${d.formula} texture, macro`;
  $('texTag').innerHTML = `<span class="micro"><span class="ix">(${d.formula})</span>Close</span>`;
  $('howH').innerHTML = m.howH;
}
