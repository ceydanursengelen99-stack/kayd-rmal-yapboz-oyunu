// Tahtanın görünümü ve dokunma/fare girişi. Kurallar engine.js'te; burası yalnızca çizer ve niyeti bildirir.
class BoardView {
  constructor(el, onMove) {
    Object.assign(this, { el, onMove, n: 0, cells: [], tiles: [], locked: true, sel: null, drag: null, cell: 0 });
    this.fx = document.createElement('div'); this.fx.className = 'fx';
    this.on = { pointerdown: e => this.down(e), pointermove: e => this.moveTo(e), pointerup: e => this.up(e), pointercancel: () => this.cancel(), lostpointercapture: () => this.cancel(), contextmenu: e => e.preventDefault() };
    for (const k in this.on) el.addEventListener(k, this.on[k]);
    this.ro = new ResizeObserver(() => this.layout()); this.ro.observe(el.parentElement);
  }
  destroy() { this.ro.disconnect(); for (const k in this.on) this.el.removeEventListener(k, this.on[k]); this.el.replaceChildren(); }
  setup(n, url, cells) {
    this.n = n; this.url = url; this.sel = null; this.drag = null; this.cells = cells.slice();
    this.el.replaceChildren(...(this.tiles = [...Array(n * n)].map(() => { const d = document.createElement('div'); d.className = 'tile'; const f = document.createElement('i'); f.style.backgroundImage = `url("${url}")`; d.append(f); return d; })), this.fx);
    this.fx.replaceChildren(); this.layout();
  }
  layout() {
    if (!this.n) return;
    const b = this.el.parentElement, w = Math.min(b.clientWidth, b.clientHeight); if (w < 60) return;
    const c = this.cell = Math.floor(w / this.n), s = c * this.n;
    this.el.style.width = this.el.style.height = s + 'px';
    this.tiles.forEach((d, v) => { d.style.width = d.style.height = c + 'px'; const f = d.firstChild.style; f.backgroundSize = s + 'px ' + s + 'px'; f.backgroundPosition = `${-(v % this.n) * c}px ${-(v / this.n | 0) * c}px`; });
    this.el.classList.add('still'); this.draw(); this.el.offsetWidth; this.el.classList.remove('still');
  }
  xy(p) { return [p % this.n * this.cell, (p / this.n | 0) * this.cell]; }
  update(cells) { this.cells = cells.slice(); this.draw(); }
  // Bağlı kenarda boşluk ve köşe yuvarlaması yok: çizgi kaybolur.
  draw() {
    const { n, cells } = this, L = this.solvedLook ? null : Engine.links(cells, n, this.G?.off), g = 1.5, R = Math.max(5, this.cell * .07);
    cells.forEach((v, p) => {
      const d = this.tiles[v], [x, y] = this.xy(p), c = v % n;
      const r = !L || L.has(v * 2) && c < n - 1, l = !L || c > 0 && L.has((v - 1) * 2), b = !L || L.has(v * 2 + 1), u = !L || v >= n && L.has((v - n) * 2 + 1);
      d.style.transform = `translate3d(${x}px,${y}px,0)`;
      const q = (a, b) => a || b ? '0px' : R + 'px', k = o => o ? '0px' : g + 'px';
      d.firstChild.style.clipPath = `inset(${k(u)} ${k(r)} ${k(b)} ${k(l)} round ${q(u, l)} ${q(u, r)} ${q(b, r)} ${q(b, l)})`;
      d.classList.toggle('shade', !b); d.classList.toggle('lk', r || l || b || u); this.deco(d, v);
    });
  }
  // Özel mekaniklerin parça üstündeki görünümü: dönüş, eksik parça, kilit
  deco(d, v) {
    const G = this.solvedLook ? null : this.G, f = d.firstChild, k = G?.rot?.[v] || 0, was = d.turn || 0;
    d.turn = was + ((k - was) % 4 + 4) % 4; f.style.rotate = d.turn ? d.turn * 90 + 'deg' : '';
    d.classList.toggle('miss', G?.miss?.v === v);
    const lock = G?.locks?.find(l => l.v === v); d.classList.toggle('locked', !!lock);
    if (lock) { d.badge ||= d.appendChild(Object.assign(document.createElement('u'), { innerHTML: `<svg class="ic" viewBox="0 0 24 24">${ICONS.lock}</svg><b></b>` })); d.badge.lastChild.textContent = Math.max(1, lock.need - Engine.links(this.cells, this.n, G.off).size); }
    else if (d.badge) { d.badge.remove(); d.badge = null; }
  }
  whole(on) {
    this.solvedLook = on; this.draw(); this.full?.remove(); this.full = null;
    // Biten görsel: parçaların üstüne tek parça resim gelir, ek yeri kalmaz
    if (on && this.url) { const im = this.full = new Image(); im.className = 'fullpic'; im.alt = ''; im.src = this.url; this.el.append(im); }
  }
  group(p) { return Engine.group(this.cells, this.n, p, Engine.links(this.cells, this.n, this.G?.off)); }
  mark(cls, ps) { this.tiles.forEach(d => d.classList.remove(cls)); ps?.forEach(p => this.tiles[this.cells[p]].classList.add(cls)); }
  markIds(cls, ids) { this.tiles.forEach((d, i) => d.classList.toggle(cls, !!ids && ids.includes(i))); }
  select(p) { this.sel = p; this.mark('sel', p === null ? null : this.group(p)); }

  at(e) { const r = this.el.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / this.cell), y = Math.floor((e.clientY - r.top) / this.cell); return x < 0 || y < 0 || x >= this.n || y >= this.n ? null : y * this.n + x; }
  down(e) {
    if (this.locked || this.drag || e.button > 0 || !e.isPrimary) return;
    const p = this.at(e); if (p === null) return;
    e.preventDefault(); if (this.group(p).some(q => this.G?.locked(this.cells[q]))) { if (this.sel === null && this.G.rot && this.onTurn?.(p)) return; Sound.play('bad'); return this.shake(this.group(p)); }
    const { n } = this, grp = this.group(p), rs = grp.map(q => q / n | 0), cs = grp.map(q => q % n);
    try { this.el.setPointerCapture(e.pointerId); } catch {}
    this.drag = { id: e.pointerId, p, grp, x: e.clientX, y: e.clientY, dx: 0, dy: 0, live: false, off: '0,0',
      lim: [-Math.min(...cs), n - 1 - Math.max(...cs), -Math.min(...rs), n - 1 - Math.max(...rs)].map(k => k * this.cell) };
    Sound.play('pick');
  }
  moveTo(e) {
    const D = this.drag; if (!D || e.pointerId !== D.id) return;
    const mx = e.clientX - D.x, my = e.clientY - D.y;
    if (!D.live) { if (Math.hypot(mx, my) < 7) return; D.live = true; this.select(null); this.mark('hint'); this.mark('up', D.grp); this.el.classList.add('dragging'); }
    const [a, b, c, d] = D.lim; D.dx = Math.max(a, Math.min(b, mx)); D.dy = Math.max(c, Math.min(d, my));  // tahtadan çıkamaz
    D.raf ||= requestAnimationFrame(() => {
      D.raf = 0; if (this.drag !== D) return;
      for (const p of D.grp) { const [x, y] = this.xy(p); this.tiles[this.cells[p]].style.transform = `translate3d(${x + D.dx}px,${y + D.dy - 5}px,0)`; }
      const dr = Math.round(D.dy / this.cell), dc = Math.round(D.dx / this.cell), off = dr + ',' + dc;
      if (off !== D.off) { D.off = off; const P = new Set(D.grp); this.markIds('brk', dr || dc ? Engine.breaks(this.cells, this.n, D.grp, dr, dc, this.G?.off) : null); this.mark('to', dr || dc ? D.grp.map(q => q + dr * this.n + dc).filter(q => !P.has(q)) : null); Sound.play('drag'); }
    });
  }
  end() { const D = this.drag; this.drag = null; if (D?.raf) cancelAnimationFrame(D.raf); this.mark('to'); this.mark('up'); this.markIds('brk', null); this.el.classList.remove('dragging'); return D; }
  cancel() { if (this.drag) { this.end(); this.draw(); } }
  up(e) {
    if (!this.drag || e.pointerId !== this.drag.id) return;
    const D = this.end();
    if (D.live) { const dr = Math.round(D.dy / this.cell), dc = Math.round(D.dx / this.cell); if (!dr && !dc || !this.onMove(D.p, dr, dc)) { this.draw(); Sound.play('drop'); } return; }
    const a = this.sel, b = D.p, n = this.n;
    if (a === null && this.G?.rot && D.grp.length === 1 && this.onTurn?.(b)) return;
    if (a === null) return this.select(b);
    if (this.group(a).includes(b)) return this.select(null);
    const dr = (b / n | 0) - (a / n | 0), dc = b % n - a % n; this.select(null);
    // önce seçili grup hedefe; sığmıyorsa hedefteki grup seçilinin yerine
    if (!this.onMove(a, dr, dc) && !this.onMove(b, -dr, -dc)) { Sound.play('bad'); this.shake([a, b]); }
  }
  pulse(ids) { ids.forEach(v => { const d = this.tiles[v]; if (!d) return; d.classList.remove('lit'); d.offsetWidth; d.classList.add('lit'); setTimeout(() => d.classList.remove('lit'), 600); }); }
  shake(ps) { ps.forEach(p => { const f = this.tiles[this.cells[p]].firstChild; f.classList.remove('shake'); f.offsetWidth; f.classList.add('shake'); }); }

  // --- efektler ---
  spawn(cls, x, y, text, ms = 900) { const d = document.createElement('div'); d.className = cls; d.style.left = x + 'px'; d.style.top = y + 'px'; if (text) d.textContent = text; this.fx.append(d); setTimeout(() => d.remove(), ms); return d; }
  celebrate(res) {
    const { n, cell: c } = this, pos = []; this.cells.forEach((v, p) => pos[v] = p);
    let sx = 0, sy = 0; const lit = new Set();
    for (const k of res.made) {
      const [a, b] = Engine.ends(k, n), [x, y] = this.xy(pos[a]), v = k & 1, cx = v ? x + c / 2 : x + c, cy = v ? y + c : y + c / 2;
      const s = this.spawn('seam' + (v ? ' h' : ''), cx, cy, '', 700); s.style.setProperty('--c', c + 'px'); sx += cx; sy += cy; lit.add(a); lit.add(b);
    }
    lit.forEach(v => { const f = this.tiles[v]; f.classList.remove('lit'); f.offsetWidth; f.classList.add('lit'); setTimeout(() => f.classList.remove('lit'), 600); });
    if (!res.points) return;
    const m = res.made.length, S = c * n, x = Math.max(60, Math.min(S - 60, sx / m)), y = Math.max(40, Math.min(S - 20, sy / m));
    this.spawn('pts', x, y, '+' + num(res.points), 1100);
    if (res.mult > 1) this.spawn('combo c' + res.mult, S / 2, Math.abs(y - S / 2) < 75 ? (y > S / 2 ? S * .24 : S * .76) : S / 2, `Kombo ×${res.mult}`, 1000);
    if (res.mult >= 3) for (let i = 0; i < res.mult * 4; i++) { const p = this.spawn('spark', x, y, '', 800), a = Math.random() * 6.3, r = c * (.5 + Math.random()); p.style.setProperty('--x', Math.cos(a) * r + 'px'); p.style.setProperty('--y', Math.sin(a) * r + 'px'); }
  }
}

// Bölüm görselini yükler. Yüklenemezse null döner: oyun ekranı "Tekrar dene" gösterir, süre başlamaz.
const photoCache = {};
function loadPhoto(level) {
  return photoCache[level.id] ||= new Promise(res => {
    const im = new Image(), fail = () => { delete photoCache[level.id]; res(null); }, to = setTimeout(fail, 12000);
    im.onload = () => { clearTimeout(to); res(level.img); }; im.onerror = () => { clearTimeout(to); fail(); }; im.src = level.img;
  });
}
// Yalnızca küçük resimler için yedek çizim
function fallbackPhoto(level) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), n = level.n, s = 800 / n; c.width = c.height = 800;
  const g = x.createLinearGradient(0, 0, 800, 800); ['#17352b', '#6f8a6d', '#ead9b0', '#c79a3b'].forEach((k, i) => g.addColorStop(i / 3, k)); x.fillStyle = g; x.fillRect(0, 0, 800, 800);
  x.strokeStyle = '#fff6'; x.lineWidth = 5; for (let i = 1; i < 9; i++) { x.beginPath(); x.arc(400, 400, i * 65, 0, 7); x.stroke(); }
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${s * .34}px sans-serif`;
  for (let i = 0; i < n * n; i++) x.fillText(i + 1, (i % n + .5) * s, ((i / n | 0) + .5) * s);
  return c.toDataURL('image/jpeg', .85);
}
