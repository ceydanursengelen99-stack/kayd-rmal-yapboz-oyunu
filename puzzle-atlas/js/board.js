const LIFT = .04;     // tutulan taş bu oranda büyür
const JOIN = 130;      // bırakılan parçanın yerine varıp çarptığı an (ms); ses, titreşim ve ışık bu anda başlar
// Tahtanın görünümü ve dokunma/fare girişi. Kurallar engine.js'te; burası yalnızca çizer ve niyeti bildirir.
class BoardView {
  constructor(el, onMove) {
    Object.assign(this, { el, onMove, n: 0, cells: [], tiles: [], locked: true, sel: null, drag: null, cell: 0 });
    el.dataset.skin = Skin.now(); this.fx = document.createElement('div'); this.fx.className = 'fx';
    this.on = { pointerdown: e => this.down(e), pointermove: e => this.moveTo(e), pointerup: e => this.up(e), pointercancel: () => this.cancel(), lostpointercapture: () => this.cancel(), contextmenu: e => e.preventDefault() };
    for (const k in this.on) el.addEventListener(k, this.on[k]);
    this.ro = new ResizeObserver(() => this.layout()); this.ro.observe(el.parentElement);
  }
  destroy() { this.ro.disconnect(); for (const k in this.on) this.el.removeEventListener(k, this.on[k]); this.el.replaceChildren(); }
  setup(n, url, cells) {
    this.n = n; this.url = url; this.sel = null; this.drag = null; this.cells = cells.slice();
    this.el.replaceChildren(...(this.tiles = [...Array(n * n)].map(() => { const d = document.createElement('div'); d.className = 'tile'; const f = document.createElement('i'); f.style.backgroundImage = `url("${url}")`; f.append(document.createElement('canvas')); d.append(f, document.createElement('s'), document.createElement('q')); return d; })), this.fx);
    this.fx.replaceChildren(); this.im = null; this.layout();
    const im = new Image(); im.src = url; (im.decode ? im.decode().catch(() => {}) : new Promise(r => { im.onload = im.onerror = r; })).then(() => { if (this.url === url && im.naturalWidth) { this.im = im; this.paint(); } });
  }
  // Her parça fotoğraftaki payını kendi tuvalinde taşır. Böylece sürüklenirken görsel bir an bile boşalmaz.
  // Dört yandan bir piksel taşma, birleşen parçaların arasında ince çizgi kalmasını önler.
  paint() {
    const { im, n, cell } = this; if (!im || !cell || !this.tiles.length) return;
    const d = this.dpr, c = Math.round(cell * d), W = c + 2, k = im.naturalWidth / (c * n), h = im.naturalHeight / (c * n);
    this.tiles.forEach((t, v) => { const cv = t.firstChild.firstChild; if (cv.width !== W) cv.width = cv.height = W; cv.style.cssText = `left:${-1 / d}px;top:${-1 / d}px;width:${W / d}px;height:${W / d}px`;
      const x = cv.getContext('2d'); if (!x) return; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; const a = v % n * c - 1, b = (v / n | 0) * c - 1, x0 = Math.max(0, a), y0 = Math.max(0, b), x1 = Math.min(c * n, a + W), y1 = Math.min(c * n, b + W);
      x.drawImage(im, x0 * k, y0 * h, (x1 - x0) * k, (y1 - y0) * h, x0 - a, y0 - b, x1 - x0, y1 - y0); });
  }
  layout() {
    if (!this.n) return;
    const b = this.el.parentElement, w = Math.min(b.clientWidth, b.clientHeight); if (w < 60) return;
    const dp = Math.min(3, devicePixelRatio || 1), c = Math.floor(w / this.n * dp) / dp, s = c * this.n, fresh = c !== this.cell || dp !== this.dpr; if (c !== this.cell) this.cancel(); this.cell = c; this.dpr = dp;
    this.el.style.width = this.el.style.height = s + 'px';
    this.tiles.forEach((d, v) => { d.style.width = d.style.height = c + 'px'; const f = d.firstChild.style; f.backgroundSize = s + 'px ' + s + 'px'; f.backgroundPosition = `${-(v % this.n) * c}px ${-(v / this.n | 0) * c}px`; }); if (fresh) this.paint();
    this.el.classList.add('still'); this.draw(); this.el.offsetWidth; this.el.classList.remove('still'); if (this.tipped) this.show(this.tipped);
  }
  xy(p) { return [p % this.n * this.cell, (p / this.n | 0) * this.cell]; }
  update(cells) { this.cells = cells.slice(); this.draw(); }
  // Bağlı kenarda boşluk, köşe yuvarlaması, parlama ve gölge yoktur: birleşen parçalar tek yüzey olur.
  // i = fotoğraf, s = taşın yere düşen gölgesi (satın alınan görünümlerde ince renkli kenar), q = kabartma: sırlı üst ışık, yan pah, alt kalınlık.
  // Kabartmanın her çizgisi tek bir kenara aittir; bağlı kenarınki hiç çizilmez.
  draw() {
    const { n, cells, cell: C } = this, L = this.solvedLook ? null : Engine.links(cells, n, this.G?.off), g = Math.max(.9, C * .0105), R = Math.max(5, Math.min(12, C * .082)), H = Math.max(1.6, Math.min(2.8, C * .024)), W = this.el.dataset.skin === 'kum' ? 0 : H + 1;
    cells.forEach((v, p) => {
      const d = this.tiles[v], [x, y] = this.xy(p), c = v % n;
      const r = !L || L.has(v * 2) && c < n - 1, l = !L || c > 0 && L.has((v - 1) * 2), b = !L || L.has(v * 2 + 1), u = !L || v >= n && L.has((v - n) * 2 + 1);
      d.style.transform = `translate3d(${x}px,${y}px,0)`;
      const q = (a, b) => a || b ? '0px' : R + 'px', k = o => o ? '-.6px' : g + 'px', z = o => o ? '0px' : g + 'px', w = o => o ? '0px' : '-30px';
      const [f, wall, rim] = d.children, cor = `${q(u, l)} ${q(u, r)} ${q(b, r)} ${q(b, l)}`, t = !L ? 0 : this.G?.rot?.[v] || 0, cut = [k(u), k(r), b ? '-.6px' : g + W + 'px', k(l)], side = [z(u), z(r), b ? '0px' : g + W + 'px', z(l)];
      f.style.clipPath = `inset(${[0, 1, 2, 3].map(j => cut[(j + t) % 4]).join(' ')} round ${cor})`;      // çevrilmiş parçada alt kenar yine altta kalır
      wall.style.cssText = u && r && b && l ? 'display:none' : `inset:${z(u)} ${z(r)} ${z(b)} ${z(l)};border-radius:${cor};clip-path:inset(${w(u)} ${w(r)} ${w(b)} ${w(l)})`;      // gölge yalnızca açık kenarlardan taşar
      rim.style.cssText = u && r && b && l ? 'display:none' : `inset:${side.join(' ')};border-radius:${cor};box-shadow:${[[u, 'inset 0 1.2px 0 #ffffffb8,inset 0 5px 4px -3px #ffffff70'], [l, 'inset 1px 0 0 #ffffff66,inset 4px 0 4px -3px #ffffff30'], [r, 'inset -1px 0 0 #14080038,inset -4px 0 4px -3px #1408002e'], [b, `inset 0 ${-H}px 0 #1408004d,inset 0 ${-H - .8}px 0 #ffffff3d,inset 0 ${-H - 6}px 6px -5px #14080040`]].filter(x => !x[0]).map(x => x[1]).join(',')}`;
      d.classList.toggle('lk', r || l || b || u); this.deco(d, v);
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
    e.preventDefault(); this.rest(); if (this.group(p).some(q => this.G?.locked(this.cells[q]))) { if (this.sel === null && this.G.rot && this.onTurn?.(p)) return; Sound.play('bad'); return this.shake(this.group(p)); }
    const { n } = this, grp = this.group(p), rs = grp.map(q => q / n | 0), cs = grp.map(q => q % n);
    try { this.el.setPointerCapture(e.pointerId); } catch {}
    this.drag = { id: e.pointerId, t: performance.now(), p, grp, x: e.clientX, y: e.clientY, dx: 0, dy: 0, live: false, off: '0,0',
      lim: [-Math.min(...cs), n - 1 - Math.max(...cs), -Math.min(...rs), n - 1 - Math.max(...rs)].map(k => k * this.cell) };
    this.mark('up', grp); grp.forEach(q => this.tiles[this.cells[q]].classList.remove('oturan')); this.drag.k = FXON() ? 0 : 1; this.float(); Sound.play('pick');
  }
  // Tutulan taş (ya da grup) ortak merkezinden büyüyüp yükselir ve parmağı aynı karede izler.
  // Sığacağı bir yere yaklaşınca oraya hafifçe çekilir; başladığı yer çekmez. Çekim her yuvada aynıdır, doğru yeri ele vermez.
  float() {
    const D = this.drag; if (!D) return; const c = this.cell, m = D.mid ||= D.grp.reduce((a, q) => { const [x, y] = this.xy(q); return [a[0] + (x + c / 2) / D.grp.length, a[1] + (y + c / 2) / D.grp.length]; }, [0, 0]);
    D.k = Math.min(1, Math.max(D.k, (performance.now() - D.t) / 110)); const e = 1 - (1 - D.k) ** 3, s = 1 + LIFT * e, [dx, dy] = this.pull(D);
    for (const p of D.grp) { const [x, y] = this.xy(p); this.tiles[this.cells[p]].style.transform = `translate3d(${x + dx + (s - 1) * (x + c / 2 - m[0])}px,${y + dy - 6 * e + (s - 1) * (y + c / 2 - m[1])}px,0) scale(${s})`; }
    if (D.k < 1) D.raf ||= requestAnimationFrame(() => this.tick(D));
  }
  pull(D) {
    const c = this.cell, X = Math.round(D.dx / c), Y = Math.round(D.dy / c), a = D.dx - X * c, b = D.dy - Y * c, u = Math.hypot(a, b) / c / .26; if (!X && !Y || !D.fit || u >= 1) return [D.dx, D.dy];
    const f = 1 - .5 * (1 - u * u) ** 2; return [X * c + a * f, Y * c + b * f];
  }
  moveTo(e) {
    const D = this.drag; if (!D || e.pointerId !== D.id) return;
    const mx = e.clientX - D.x, my = e.clientY - D.y;
    if (!D.live) { if (Math.hypot(mx, my) < 6) return; this.guide(null); D.live = true; this.select(null); this.mark('hint'); this.tiles.forEach(d => d.classList.remove('oturan')); this.el.classList.add('dragging'); }
    const [a, b, c, d] = D.lim; D.dx = Math.max(a, Math.min(b, mx)); D.dy = Math.max(c, Math.min(d, my));  // tahtadan çıkamaz
    D.raf ||= requestAnimationFrame(() => this.tick(D));
  }
  tick(D) {
    D.raf = 0; if (this.drag !== D) return;
    const dr = Math.round(D.dy / this.cell), dc = Math.round(D.dx / this.cell), off = dr + ',' + dc;
    if (off !== D.off) { D.off = off; const P = new Set(D.grp); this.markIds('brk', dr || dc ? Engine.breaks(this.cells, this.n, D.grp, dr, dc, this.G?.off) : null);
      // Kaydırma hissi: taşınan parça nereye gelirse ötekiler o anda yer açar
      const nx = dr || dc ? Engine.shift(this.cells, this.n, D.grp, dr, dc) : this.cells, held = nx && this.G?.locks?.some(l => this.cells.indexOf(l.v) !== nx.indexOf(l.v)); D.fit = nx && !held;
      this.cells.forEach((v, p) => { if (P.has(p)) return; const [x, y] = this.xy(D.fit ? nx.indexOf(v) : p); this.tiles[v].style.transform = `translate3d(${x}px,${y}px,0)`; }); Sound.play('drag'); }
    this.float();
  }
  end() { const D = this.drag; this.drag = null; if (D) { const T = D.grp.map(p => this.tiles[this.cells[p]]); T.forEach(d => d.classList.add('oturan')); setTimeout(() => T.forEach(d => d.classList.remove('oturan')), 300); }   // yerine otururken de üstte kalır
    if (D?.raf) cancelAnimationFrame(D.raf); this.mark('up'); this.markIds('brk', null); this.el.classList.remove('dragging'); return D; }
  cancel() { if (this.drag) { this.end(); this.draw(); } }
  up(e) {
    if (!this.drag || e.pointerId !== this.drag.id) return;
    const D = this.end();
    if (D.live) { let dr = Math.round(D.dy / this.cell), dc = Math.round(D.dx / this.cell);
      // Kısa ve hızlı kaydırış parçayı o yöne bir kare iter
      if (!dr && !dc && performance.now() - D.t < 260 && Math.max(Math.abs(D.dx), Math.abs(D.dy)) > this.cell * .22) Math.abs(D.dx) > Math.abs(D.dy) ? dc = Math.sign(D.dx) : dr = Math.sign(D.dy);
      if (!dr && !dc || !this.onMove(D.p, dr, dc)) { this.draw(); Sound.play('drop'); } return; }
    this.draw(); const a = this.sel, b = D.p, n = this.n;      // yalnızca dokunuldu: taş yerine iner
    if (a === null && this.G?.rot && D.grp.length === 1 && this.onTurn?.(b)) return;
    if (a === null) return this.select(b);
    if (this.group(a).includes(b)) return this.select(null);
    const dr = (b / n | 0) - (a / n | 0), dc = b % n - a % n; this.select(null);
    // önce seçili grup hedefe; sığmıyorsa hedefteki grup seçilinin yerine
    if (!this.onMove(a, dr, dc) && !this.onMove(b, -dr, -dc)) { Sound.play('bad'); this.shake([a, b]); }
  }
  // İpucu: taşınacak parça (ya da grup) parlar, gideceği yer çerçevelenir, parmak yolu gösterir
  show(m) {
    this.guide(m); this.tipped = m; const G = this.group(m.from); this.mark('hint', G);
    const n = this.n, T = new Set(G.map(p => p + m.dr * n + m.dc));
    this.goals = [...T].map(p => { const [x, y] = this.xy(p), c = p % n, e = [T.has(p - n), c < n - 1 && T.has(p + 1), T.has(p + n), c > 0 && T.has(p - 1)], d = document.createElement('div'); d.className = 'goal'; d.style.cssText = `left:${x}px;top:${y}px;width:${this.cell}px;height:${this.cell}px;border-width:${e.map(o => o ? '0' : '4px').join(' ')};border-radius:${[[0, 3], [0, 1], [2, 1], [2, 3]].map(([a, b]) => e[a] || e[b] ? '0' : '14px').join(' ')}`; this.el.append(d); return d; });
  }
  guide(m) {
    this.hand?.remove(); this.hand = null; this.tipped = null; this.goals?.forEach(d => d.remove()); this.goals = null; this.mark('hint'); if (!m) return;
    const [x, y] = this.xy(m.from), c = this.cell, h = this.hand = document.createElement('div'); h.className = 'hand'; h.style.left = x + c / 2 + 'px'; h.style.top = y + c / 2 + 'px'; h.style.setProperty('--x', m.dc * c + 'px'); h.style.setProperty('--y', m.dr * c + 'px');
    h.innerHTML = '<svg viewBox="0 0 48 56"><path d="M17 30V9a5 5 0 0 1 10 0v15l11 3a7 7 0 0 1 5 8l-2 11a9 9 0 0 1-9 7H22a10 10 0 0 1-8-4L4 37a4.600 4.600 0 0 1 7-6Z" fill="#fff" stroke="#20365e" stroke-width="3.500" stroke-linejoin="round"/></svg>'; this.el.append(h);
  }
  pulse(ids) { ids.forEach(v => { const d = this.tiles[v]; if (!d) return; d.classList.remove('lit'); d.offsetWidth; d.classList.add('lit'); setTimeout(() => d.classList.remove('lit'), 600); }); }
  shake(ps) { ps.forEach(p => { const f = this.tiles[this.cells[p]].firstChild; f.classList.remove('shake'); f.offsetWidth; f.classList.add('shake'); }); }

  // --- birleşme hareketi ---
  // Yeni bağların kurduğu gruplar: ps = parçaların yeri, parts = birleşmeden önceki öbekler
  joined(res) {
    const { n, cells } = this, now = Engine.links(cells, n, this.G?.off), old = new Set(now); res.made.forEach(k => old.delete(k));
    const seen = new Set(), out = [];
    for (const k of res.made) {
      const p = cells.indexOf(k >> 1); if (seen.has(p)) continue; const ps = Engine.group(cells, n, p, now), left = new Set(ps), parts = []; ps.forEach(q => seen.add(q));
      while (left.size) { const g = Engine.group(cells, n, left.values().next().value, old); g.forEach(q => left.delete(q)); parts.push(g); }
      out.push({ ps, parts });
    }
    return out;
  }
  play(d, frames, opt) { const a = d.animate?.(frames, opt); if (a) (this.moves ||= new Set()).add(a), a.onfinish = a.oncancel = () => this.moves.delete(a); }
  rest() { this.moves && [...this.moves].forEach(a => a.cancel()); }      // yeni sürükleme süren hareketi beklemez
  // Bırakıldığı an: öbekler birbirinden bir an uzaklaşır, mıknatıs gibi çekilip JOIN ms'de çarpışır. Küçük öbek daha çok oynar.
  attract(res) {
    if (!FXON()) return; const { n, cells, cell: c } = this, gap = Math.min(7, c * .07);
    for (const { ps, parts } of this.joined(res)) for (const g of parts) {
      let x = 0, y = 0; const own = new Set(g);
      for (const k of res.made) { const [a, b] = Engine.ends(k, n).map(v => cells.indexOf(v)), s = own.has(a) - own.has(b); if (s) k & 1 ? y -= s : x -= s; }
      const l = Math.hypot(x, y); if (!l) continue; const m = gap * Math.min(1.3, 2 * (1 - g.length / ps.length)) / l, at = k => `${(x * m * k).toFixed(2)}px ${(y * m * k).toFixed(2)}px`;
      for (const q of g) this.play(this.tiles[cells[q]], [{ translate: '0px 0px', easing: 'ease-out' }, { translate: at(1), offset: .24, easing: 'cubic-bezier(.6,0,1,.6)' }, { translate: at(-.22), offset: .57, easing: 'ease-out' }, { translate: '0px 0px' }], { duration: JOIN / .55 });
    }
  }
  // Çarpışma anı: grup ortak merkezinden yaylanır, dış çizgisi parlar, üstünden ışık geçer, komşular hafifçe itilir
  snap(res, k = 1) {
    if (!FXON()) return; const { n, cells, cell: c } = this, all = this.joined(res), inside = new Set(all.flatMap(g => g.ps));
    for (const { ps } of all) {
      const N = ps.length, m = ps.reduce((a, q) => { const [x, y] = this.xy(q); return [a[0] + x + c / 2, a[1] + y + c / 2]; }, [0, 0]).map(k => k / N), s = Math.max(.014, .085 / Math.sqrt(N)) * (res.soft ? .5 : 1);
      if (N < n * n) ps.forEach(q => { const d = this.tiles[cells[q]]; d.style.zIndex = 3; const at = z => ({ scale: 1 + z, translate: `${-z * (m[0] - c / 2)}px ${-z * (m[1] - c / 2)}px` });
        this.play(d, [{ ...at(0), easing: 'ease-out' }, { ...at(s), offset: .26, easing: 'ease-in-out' }, { ...at(-s * .3), offset: .58, easing: 'ease-in-out' }, { ...at(s * .08), offset: .8 }, at(0)], { duration: 400 }); clearTimeout(d.zt); d.zt = setTimeout(() => { d.style.zIndex = ''; }, 410); });
      this.trace(ps, k, res.soft);
      if (!res.soft) cells.forEach((v, p) => { if (inside.has(p) || this.G?.locks?.some(l => l.v === v)) return; const near = Math.min(...ps.map(q => Math.hypot(q % n - p % n, (q / n | 0) - (p / n | 0)))); if (near > 1.5) return;
        const [x, y] = this.xy(p), a = x + c / 2 - m[0], b = y + c / 2 - m[1], w = Math.min(3.5, c * .035) / near / (Math.hypot(a, b) || 1); this.play(this.tiles[v], [{ translate: '0px 0px', easing: 'ease-out' }, { translate: `${a * w}px ${b * w}px`, offset: .3, easing: 'ease-in-out' }, { translate: '0px 0px' }], { duration: 300 }); });
    }
  }
  // Grubun dış çizgisi ve üstünden geçen ışık. İkisi de grubun biçimindedir; fotoğrafın geri kalanına taşmaz.
  trace(ps, k, soft) {
    const { n, cell: c } = this, P = new Set(ps), X = ps.map(q => q % n), Y = ps.map(q => q / n | 0), x0 = Math.min(...X), y0 = Math.min(...Y), W = (Math.max(...X) - x0 + 1) * c, H = (Math.max(...Y) - y0 + 1) * c; let box = '', line = '';
    ps.forEach((q, i) => { const x = (X[i] - x0) * c, y = (Y[i] - y0) * c, f = X[i]; box += `M${x} ${y}h${c}v${c}h${-c}z`;
      const u = P.has(q - n), d = P.has(q + n), l = f && P.has(q - 1), r = f < n - 1 && P.has(q + 1), R = Math.max(5, Math.min(12, c * .082)), e = (a, b) => a || b ? 0 : R, A = e(u, l), B = e(u, r), C = e(d, r), D = e(d, l);
      if (!u) line += `M${x + A} ${y}H${x + c - B}`; if (!d) line += `M${x + D} ${y + c}H${x + c - C}`; if (!l) line += `M${x} ${y + A}V${y + c - D}`; if (!r) line += `M${x + c} ${y + B}V${y + c - C}`;
      if (A) line += `M${x} ${y + R}a${R} ${R} 0 0 1 ${R} ${-R}`; if (B) line += `M${x + c - R} ${y}a${R} ${R} 0 0 1 ${R} ${R}`; if (C) line += `M${x + c} ${y + c - R}a${R} ${R} 0 0 1 ${-R} ${R}`; if (D) line += `M${x + R} ${y + c}a${R} ${R} 0 0 1 ${-R} ${-R}`; });
    const o = this.spawn('jline ck' + k + (soft ? ' soft' : ''), x0 * c, y0 * c, '', 620); o.innerHTML = `<svg width="${W}" height="${H}" aria-hidden="true"><path d="${line}"/><path d="${line}"/></svg>`;
    const s = this.spawn('jshine' + (soft ? ' soft' : ''), x0 * c, y0 * c, '', 760); s.style.cssText += `;width:${W}px;height:${H}px;clip-path:path("${box}")`; s.append(document.createElement('b'));
  }
  // Temas çizgisinden iki yana sıçrayan kıvılcımlar
  chips(cx, cy, v, c, k, many) {
    for (let i = 0; i < many * 2; i++) { const s = i % 2 ? 1 : -1, a = (Math.random() - .5) * c * .85, r = c * (.16 + Math.random() * .26) * s, w = (Math.random() - .5) * c * .2, e = this.spawn('jchip ck' + k, cx + (v ? a : 0), cy + (v ? 0 : a), '', 560); e.style.setProperty('--x', (v ? w : r) + 'px'); e.style.setProperty('--y', (v ? r : w) + 'px'); e.style.animationDelay = Math.random() * 50 + 'ms'; }
  }
  // --- efektler ---
  spawn(cls, x, y, text, ms = 900) { const d = document.createElement('div'); d.className = cls; d.style.left = x + 'px'; d.style.top = y + 'px'; if (text) d.textContent = T(text); this.fx.append(d); setTimeout(() => d.remove(), ms); return d; }
  celebrate(res) {
    const { n, cell: c } = this, pos = []; this.cells.forEach((v, p) => pos[v] = p);
    let sx = 0, sy = 0; const lit = new Set(), T0 = !res.calm && res.fresh.length ? CFG.tier(res.combo).k : 1;
    for (const k of res.made) {
      const [a, b] = Engine.ends(k, n), [x, y] = this.xy(pos[a]), v = k & 1, cx = v ? x + c / 2 : x + c, cy = v ? y + c : y + c / 2;
      const s = this.spawn('seam ck' + T0 + (v ? ' h' : ''), cx, cy, '', 700); s.style.setProperty('--c', c + 'px'); sx += cx; sy += cy; lit.add(a); lit.add(b);
    }
    this.pulse([...lit]); this.last = [sx / res.made.length, sy / res.made.length]; this.snap(res, T0);
    if (!res.soft && FXON()) res.made.slice(0, 4).forEach(k => { const [a, b] = Engine.ends(k, n).map(v => this.xy(pos[v])); this.chips((a[0] + b[0] + c) / 2, (a[1] + b[1] + c) / 2, k & 1, c, T0, store.S.set.fx > 1 ? 5 : 3); });
    if (res.calm || !res.fresh.length) return;
    const m = res.made.length, S = c * n, x = Math.max(60, Math.min(S - 60, sx / m)), y = Math.max(40, Math.min(S - 20, sy / m));
    const Q = CFG.tier(res.combo), J = CFG.cheer(res.combo), up = !!J?.s, fx = FXON() ? store.S.set.fx : 0, gap = this.el.getBoundingClientRect().top - (document.querySelector('.hwrap')?.getBoundingClientRect().bottom ?? 0), side = gap > 44 ? -26 : y < 90 ? S - 24 : 24;
    if (res.points) {                       // kazanılan puan birleşme yerinde görünür, sonra puan sayacına uçar
      const d = this.spawn('pts pk' + Q.k + (res.points >= 1000 ? ' hi' : ''), x, y, '+' + num(res.points), 1050), to = fx && document.getElementById('score')?.getBoundingClientRect(), b = this.el.getBoundingClientRect();
      if (to) { d.classList.add('ucan'); d.style.setProperty('--tx', to.left + to.width / 2 - b.left - x + 'px'); d.style.setProperty('--ty', to.top + to.height / 2 - b.top - y + 'px'); }
    }
    // Kutlama yazısı yer varsa tahtanın üstündeki boşlukta, yoksa kenarda kısa süre durur; dokunuşu kesmez.
    this.fx.querySelectorAll('.combo').forEach(e => e.remove());
    if (up) this.spawn('combo big ck' + Q.k, S / 2, side, '', 1300).innerHTML = `<b>${T(J.t)}</b><i>×${res.combo}</i>`; else if (J) this.spawn('combo ck' + Q.k, S / 2, side, J.t, 900);
    if (!fx) return;
    this.burst(Q.k, up, x, y, c, S, fx > 1 ? 1.5 : 1);
    this.flow(x, y, Q.k);
  }
  // Son parça: ışık, son birleşen yerden bütün taşlara yayılır; ardından tek parça fotoğraf gelir
  finale() {
    if (!FXON()) return; const { n, cell: c } = this, [x, y] = this.last || [c * n / 2, c * n / 2];
    for (let p = 0; p < n * n; p++) { const [a, b] = this.xy(p), d = this.spawn('wcell', a, b, '', 900); d.style.width = d.style.height = c + 'px'; d.style.animationDelay = Math.hypot(a + c / 2 - x, b + c / 2 - y) / (c * n) * 260 + 'ms'; }
    this.rim(0, 1100);
  }
  // Çerçeve ışığı: tahtanın kenarında döner, fotoğrafın üstüne binmez
  rim(k, ms) { const e = this.spawn('rimfx rk' + k, 0, 0, '', ms); e.style.setProperty('--t', ms + 'ms'); return e; }
  // Her kombo kademesinin kendi efekti vardır. Hepsi kısa, saydam ve tahtanın dokunuşunu kesmeyen süslerdir.
  // 1 küçük yıldız · 2 altın kıvılcım · 3 turuncu enerji dalgası · 4 mor, pembe yıldız patlaması · 5 çerçevede renk geçişi · 6 efsanevi: ışınlar, halkalar, yıldız yağmuru · 7 aynısı, bütün renklerle
  burst(k, up, x, y, c, S, m) {
    const mix = { 4: ['#9b5bff', '#ff477e', '#ffd325'], 5: ['#ffd325', '#9b5bff', '#00e5f5'], 6: ['#ffd325', '#ff477e', '#00e5f5', '#9b5bff'], 7: ['#ffd325', '#ff477e', '#00e5f5', '#49c83d', '#9b5bff', '#ff7845'] }[k];
    const dot = (cls, n, r, ms = 800) => { n = n * m | 0; for (let i = 0; i < n; i++) { const p = this.spawn('spark ck' + k + ' ' + cls, x, y, '', ms), a = i / n * 6.283 + Math.random() * .5, q = r * (.55 + Math.random() * .6); p.style.setProperty('--x', Math.cos(a) * q + 'px'); p.style.setProperty('--y', Math.sin(a) * q + 'px'); if (mix) p.style.background = mix[i % mix.length]; } };
    const ring = (cls, X, Y, d, wait = 0) => setTimeout(() => { if (!this.fx.isConnected) return; const e = this.spawn(cls + ' ck' + k, X, Y, '', 1200); e.style.width = e.style.height = d + 'px'; }, wait);
    if (k === 1) return dot('st', 4, c * .5);
    if (k === 2) return dot('st', up ? 7 : 4, c * .8), dot('', up ? 12 : 6, c * .95);
    if (k === 3) { ring('wave', x, y, c * (up ? 3 : 1.9)); if (up) ring('wave', x, y, c * 4.2, 140); return dot('cry', up ? 12 : 6, c * .95); }
    if (k === 4) { ring('wave', x, y, c * (up ? 3.4 : 2)); if (up) ring('wave', x, y, c * 4.6, 150); dot('st', up ? 8 : 4, c * .8); return dot('', up ? 18 : 7, c * (up ? 1.5 : .95), 900); }
    if (k === 5) { this.rim(5, up ? 1500 : 800); if (up) { ring('halo', S / 2, S / 2, S); ring('wave', x, y, c * 4); } return dot('st', up ? 16 : 6, c * (up ? 1.4 : 1)); }
    this.rim(6, up ? 1900 : 900); dot('st', up ? 18 : 7, c * 1.4, 900); if (!up) return ring('wave', x, y, c * 2.4);
    ring('halo', S / 2, S / 2, S); ring('wave', S / 2, S / 2, S * 1.1, 160); ring('wave', S / 2, S / 2, S * 1.1, 420); this.legend(S);
  }
  // Efsanevi seri: ışınlar ve yıldızlar yalnızca tahtanın dışında görünür
  legend(S) {
    const o = 90, e = this.spawn('legend', -o, -o, '', 1900), W = S + 2 * o; e.style.cssText += `;width:${W}px;height:${W}px;clip-path:path(evenodd,"M0 0h${W}v${W}h${-W}zM${o} ${o}h${S}v${S}h${-S}z")`; e.append(document.createElement('b'));
    for (let i = 0; i < 14; i++) { const s = this.spawn('lstar', S * (i + .5) / 14, i % 2 ? 0 : S, '', 1700); s.style.setProperty('--y', (i % 2 ? -1 : 1) * (34 + Math.random() * 46) + 'px'); s.style.animationDelay = 120 + Math.random() * 420 + 'ms'; s.style.background = ['#ffd325', '#ff477e', '#00e5f5', '#fff'][i % 4]; }
  }
  // Enerji, birleşme yerinden kombo rakamına akar
  flow(x, y, k) {
    const to = document.getElementById('combo')?.getBoundingClientRect(), b = this.el.getBoundingClientRect(); if (!to) return;
    for (let i = 0, N = Math.min(6, 2 + k); i < N; i++) { const d = document.createElement('i'); d.className = 'flow ck' + k; document.body.append(d); const ax = b.left + x + (i - 1.5) * 10, ay = b.top + y, bx = to.left + to.width / 2, by = to.top + to.height / 2;
      d.animate([{ transform: `translate(${ax}px,${ay}px) scale(1)`, opacity: 1 }, { transform: `translate(${(ax + bx) / 2 + (i - 1.5) * 26}px,${(ay + by) / 2}px) scale(1.15)`, opacity: 1, offset: .5 }, { transform: `translate(${bx}px,${by}px) scale(.4)`, opacity: .3 }], { duration: 620, delay: 120 + i * 60, easing: 'cubic-bezier(.4,0,.4,1)', fill: 'forwards' }).onfinish = () => d.remove(); }
    document.getElementById('score')?.animate([{ scale: 1 }, { scale: 1.08 + k * .03, offset: .4 }, { scale: 1 }], { duration: 380, delay: 860, easing: 'ease-out' });      // puan varınca sayaç kısa süre büyür
  }
}

// Bölüm görselini yükler. Yüklenemezse null döner: oyun ekranı "Tekrar dene" gösterir, süre başlamaz.
const photoCache = {};
// Kendiliğinden iki kez daha dener.
const tryPhoto = src => new Promise(res => {
  const im = new Image(), end = ok => { clearTimeout(to); im.onload = im.onerror = null; res(ok); }, to = setTimeout(() => end(false), 12000);
  im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => end(true)); im.onerror = () => end(false); im.src = src;
});
function loadPhoto(level) {
  return photoCache[level.id] ||= (async () => {
    for (let i = 0; i < 3; i++) { if (await tryPhoto(level.img + (i ? '?d=' + i : ''))) return level.img + (i ? '?d=' + i : ''); if (i < 2) await new Promise(r => setTimeout(r, 500 * (i + 1))); }
    delete photoCache[level.id]; return null;
  })();
}
// Kartlardaki fotoğraf: önce küçük önizleme görünür, büyük görsel hazır olunca üstüne gelir. Gelmezse bunu yazar ve yeniden dener.
function Photo({ l, c = '', alt = '', children }) {
  const [u, set] = useState(''), [bad, setBad] = useState(false), [k, again] = useState(0);
  useEffect(() => { let on = true; set(''); setBad(false); loadPhoto(l).then(x => { if (on) x ? set(x) : setBad(true); }); return () => { on = false; }; }, [l.id, k]);
  useEffect(() => { if (!bad) return; const f = () => again(x => x + 1), id = setTimeout(f, 15000); addEventListener('online', f); return () => { clearTimeout(id); removeEventListener('online', f); }; }, [bad]);
  return html`<span class=${'photo ' + c + (u ? ' in' : '')} role=${alt ? 'img' : null} aria-label=${alt || null}><i style=${mini(l)}/>${u && html`<img src=${u} alt=""/>`}${bad && html`<small>Büyük görsel yüklenemedi, önizleme gösteriliyor</small>`}${children}</span>`;
}
// Yalnızca küçük resimler için yedek çizim
function fallbackPhoto(level) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), n = level.n, s = 800 / n; c.width = c.height = 800;
  const g = x.createLinearGradient(0, 0, 800, 800); ['#3889f2', '#26c9d3', '#ffd34d', '#ff737d'].forEach((k, i) => g.addColorStop(i / 3, k)); x.fillStyle = g; x.fillRect(0, 0, 800, 800);
  x.strokeStyle = '#fff6'; x.lineWidth = 5; for (let i = 1; i < 9; i++) { x.beginPath(); x.arc(400, 400, i * 65, 0, 7); x.stroke(); }
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${s * .34}px sans-serif`;
  for (let i = 0; i < n * n; i++) x.fillText(i + 1, (i % n + .5) * s, ((i / n | 0) + .5) * s);
  return c.toDataURL('image/jpeg', .85);
}
