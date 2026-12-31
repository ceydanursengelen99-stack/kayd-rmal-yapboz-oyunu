// Saf oyun mantığı: DOM yok, React yok. cells[konum] = parça numarası.
const Engine = {
  rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; },
  solved: cells => cells.every((v, i) => v === i),

  // Bağlantı anahtarı: sağ komşu = id*2, alt komşu = id*2+1. Mutlak konuma değil komşuluğa bakar.
  // off: şu an bağlanamayan parçalar (ters duran ya da eksik), yoksa null
  links(cells, n, off = null) {
    const s = new Set(), ok = a => !off || !off.has(a);
    for (let p = 0; p < n * n; p++) {
      const a = cells[p]; if (!ok(a)) continue;
      if (p % n < n - 1 && a % n < n - 1 && cells[p + 1] === a + 1 && ok(a + 1)) s.add(a * 2);
      if (p + n < n * n && cells[p + n] === a + n && ok(a + n)) s.add(a * 2 + 1);
    }
    return s;
  },
  ends: (key, n) => { const a = key >> 1; return [a, key & 1 ? a + n : a + 1]; },

  // p konumundaki parçanın bağlı olduğu grubun bütün konumları
  group(cells, n, p, links = Engine.links(cells, n)) {
    const out = [p], seen = new Set(out);
    for (const q of out) {
      const a = cells[q], c = a % n;
      const add = r => { if (!seen.has(r)) { seen.add(r); out.push(r); } };
      if (c < n - 1 && links.has(a * 2)) add(q + 1);
      if (c > 0 && links.has((a - 1) * 2)) add(q - 1);
      if (links.has(a * 2 + 1)) add(q + n);
      if (a >= n && links.has((a - n) * 2 + 1)) add(q - n);
    }
    return out;
  },
  groups(cells, n, links = Engine.links(cells, n)) {
    const seen = new Set(), out = [];
    for (let p = 0; p < n * n; p++) if (!seen.has(p)) { const g = Engine.group(cells, n, p, links); g.forEach(q => seen.add(q)); out.push(g); }
    return out;
  },
  // Bitirmeye ne kadar yaklaşıldı (0-100): başlangıçtan beri birleşen parçaların payı. Hazır birleşik parçalar sayılmaz, tahta her zaman 0'dan başlar.
  near(cells, start, n) { const g = Engine.groups(cells, n).length, g0 = Engine.groups(start, n).length; return Engine.solved(cells) ? 100 : g0 < 2 ? 0 : Math.max(0, Math.min(99, Math.floor((g0 - g) / (g0 - 1) * 100))); },
  fits: (n, grp, dr, dc) => grp.every(p => { const r = (p / n | 0) + dr, c = p % n + dc; return r >= 0 && c >= 0 && r < n && c < n; }),

  // Grubu (dr,dc) kadar taşır; hedefteki parçalar grubun boşalttığı hücrelere birebir geçer.
  // Düz (yatay/dikey) kaymada aynı satır ya da sütundaki parçalar sıralarını koruyarak yer açar,
  // böylece itilen bloklar da bütün kalır. Çaprazda her parça ters yönde boşalan ilk hücreye gider.
  // Sonuç her zaman tam permütasyondur: boşluk, çakışma, kayıp parça oluşamaz. Tahtadan taşarsa null.
  shift(cells, n, grp, dr, dc) {
    if (!dr && !dc || !Engine.fits(n, grp, dr, dc)) return null;
    const d = dr * n + dc, P = new Set(grp), Q = new Set(grp.map(p => p + d)), out = cells.slice();
    const T = [...Q].filter(t => !P.has(t)), V = grp.filter(p => !Q.has(p));
    for (const p of grp) out[p + d] = cells[p];
    if (dr && dc) for (const t of T) { let v = t - d; while (Q.has(v)) v -= d; out[v] = cells[t]; }
    else {
      const line = p => dr ? p % n : p / n | 0, by = (a, b) => line(a) - line(b) || a - b;
      T.sort(by); V.sort(by); T.forEach((t, i) => { out[V[i]] = cells[t]; });
    }
    return out;
  },

  // Hamle, taşınmayan bağlı bir grubu ayırıyorsa ayrılan parçaların numaralarını verir (ekrandaki uyarı için).
  breaks(cells, n, grp, dr, dc, off = null) {
    const next = Engine.shift(cells, n, grp, dr, dc); if (!next) return [];
    const after = Engine.links(next, n, off), out = new Set();
    for (const k of Engine.links(cells, n, off)) if (!after.has(k)) Engine.ends(k, n).forEach(v => out.add(v));
    return [...out];
  },

  // Bütün grupların bütün geçerli hamlelerini dener, en çok net bağlantı kazandıranı seçer.
  // pair = o hamlede birbirine bağlanacak iki parça. Ekranda bunlar değil, taşınacak parça ile gideceği yer gösterilir (BoardView.show).
  // ease: oyuncuya gösterilen ipucunda büyük grup yerine az parça taşıyan, kolay anlaşılır hamle yeğlenir.
  bestMove(cells, n, deep = false, seen = [], ease = .1) {
    const L = Engine.links(cells, n);
    let best = null; const all = [];
    for (const grp of Engine.groups(cells, n, L)) for (let dr = 1 - n; dr < n; dr++) for (let dc = 1 - n; dc < n; dc++) {
      const next = Engine.shift(cells, n, grp, dr, dc);
      if (!next) continue;
      const M = Engine.links(next, n), fresh = [...M].filter(k => !L.has(k));
      if (!fresh.length) continue;
      let fixed = 0; next.forEach((v, i) => { fixed += (v === i) - (cells[i] === i); });
      const val = (M.size - L.size) * 100 + fixed * 3 - grp.length * ease;
      if (!best || val > best.val || deep) {
        const ids = new Set(grp.map(p => cells[p])), key = fresh.find(k => Engine.ends(k, n).some(x => ids.has(x))) ?? fresh[0];
        const m = { val, net: M.size - L.size, from: grp[0], dr, dc, next, pair: Engine.ends(key, n) };
        all.push(m); if (!best || val > best.val) best = m;
      }
    }
    // Net kazanç yoksa (nadir) her seçeneğin kalan çözüm uzunluğuna bakılır; böylece ipucu kısır döngüye girmez.
    if (deep) return (all.some(m => !seen.includes(m.next.join())) ? all.filter(m => !seen.includes(m.next.join())) : all).reduce((a, b) => (b.rest = Engine.solve(b.next, n)) < a.rest ? b : a, { rest: 1e9 });
    return best;
  },

  // Grubu gerçek yerine koyan hamle. Doğru yerdeki parçaları asla bozmaz, bu yüzden her dizilim
  // en çok n²-1 hamlede kesin çözülür (çözülebilirlik kanıtı).
  homeStep(cells, n) {
    let best = null;
    for (const g of Engine.groups(cells, n)) {
      const p = g[0], v = cells[p], dr = (v / n | 0) - (p / n | 0), dc = v % n - p % n;
      if ((dr || dc) && (!best || g.length > best.g.length)) best = { g, dr, dc };
    }
    return best && { from: best.g[0], dr: best.dr, dc: best.dc, next: Engine.shift(cells, n, best.g, best.dr, best.dc) };
  },
  homeMove: (cells, n) => Engine.homeStep(cells, n)?.next || null,
  // solve ile aynı iki yolu dener ve kısa olanın ilk hamlesini verir: her izlenişte kalan yol bir hamle kısalır, döngü olamaz
  plan(cells, n) {
    const step = c => { const m = Engine.bestMove(c, n); return m && m.net > 0 ? m : Engine.homeStep(c, n); }; let a = 0, b = 0, c = cells;
    while (!Engine.solved(c)) { c = Engine.homeMove(c, n); a++; }
    c = cells; while (!Engine.solved(c) && b < a) { c = step(c).next; b++; }
    return Engine.solved(c) && b <= a ? step(cells) : Engine.homeStep(cells, n);
  },
  // Bölümün "gerçek" zorluğu: bulunan en kısa çözüm uzunluğu.
  solve(cells, n) {
    let a = 0, b = 0, c = cells;
    while (!Engine.solved(c)) { c = Engine.homeMove(c, n); a++; }
    c = cells;
    while (!Engine.solved(c) && b < a) { const m = Engine.bestMove(c, n); c = m && m.net > 0 ? m.next : Engine.homeMove(c, n); b++; }
    return Engine.solved(c) ? Math.min(a, b) : a;
  },
  // Çözümün ilk w × %5'ini uygular: tahta bir kısmı birleşmiş başlar. En az iki hamle hep oyuncuya kalır.
  warm(cells, n, w) {
    if (!w) return cells; const road = f => { const R = [cells]; while (!Engine.solved(R[R.length - 1]) && R.length <= n * n) R.push(f(R[R.length - 1])); return R; };
    const a = road(c => Engine.homeMove(c, n)), b = road(c => { const m = Engine.bestMove(c, n); return m && m.net > 0 ? m.next : Engine.homeMove(c, n); }), R = Engine.solved(b[b.length - 1]) && b.length <= a.length ? b : a, len = R.length - 1;
    let k = Math.max(0, Math.min(Math.round(len * w / 20), len - 2)); while (k && Engine.solve(R[k], n) < 2) k--; return R[k];
  },
  // Oynanacak yer kaldı mı: hazır bağlantı ve birleşik parça sınırın altında, en az 3 (3×3) ya da 6 (4×4) hamle var
  roomy(cells, n) {
    const { pct, grup } = CFG.warmMax;
    return Engine.links(cells, n).size <= 2 * n * (n - 1) * pct && Engine.groups(cells, n).every(g => (g.length ?? g.size) <= grup) && Engine.solve(cells, n) >= (n < 4 ? 3 : 6);
  },
  // Başlangıçta hazır bağlantı ve yerinde duran parça olmasın.
  shuffle(n, rnd) {
    let best = null, bv = 99;
    for (let k = 0; k < 400 && bv; k++) {
      const a = [...Array(n * n).keys()];
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      const v = Engine.links(a, n).size * 2 + a.filter((x, i) => x === i).length;
      if (v < bv) { bv = v; best = a; }
    }
    return best;
  },
};

// Bir oyunun durumu ve kuralları.
class Game {
  constructor(o) {
    Object.assign(this, { n: 3, cells: null, par: 0, budget: 0, used: 0, extra: 0, gift: 0, score: 0, combo: 0, maxCombo: 0,
      scored: [], assisted: false, hist: [], seen: [], endless: false,
      time: null, extraTime: 0, spent: 0, perSecond: CFG.score.perSecond,
      free: false,            // hamle sınırı yok (Zen, zaman yarışı)
      cont: 0,                // bu oyunda altınla kaç kez devam edildi
      mech: null,             // özel bölümün kuralları (js/modes.js Special)
      rot: null,              // rot[parça] = 0-3 çeyrek dönüş; 0 = düz
      miss: null,             // { v: eksik parça, opts: [{ x, y }], ok: doğru seçenek, bad: [denenmiş yanlışlar] }
      pace: null,             // kombo süresi (saniye); 0 = kombo zamanla düşmez (Zen)
      comboLeft: null,        // sıradaki birleşme için kalan kombo süresi
      locks: null, idle: 0,   // locks: [{ v: parça, need: açılması için gereken bağlantı }]
    }, o);   // time: kalan saniye, null = süresiz
    this.pace ??= CFG.comboFor(this.n); this.comboLeft ??= this.combo ? this.pace : 0;
  }
  static create({ n, seed, factor, warm = 0, ...rest }) {
    const cells = Engine.warm(Engine.shuffle(n, Engine.rng(seed)), n, warm), par = Engine.solve(cells, n);
    return new Game({ n, cells, par, budget: Math.ceil(par * factor), ...rest });
  }
  // Şu an bağlanamayan parçalar
  get off() { const o = new Set(); this.rot?.forEach((k, v) => k && o.add(v)); if (this.miss) o.add(this.miss.v); return o.size ? o : null; }
  links() { return Engine.links(this.cells, this.n, this.off); }
  locked(v) { return !!this.locks?.some(l => l.v === v); }
  get left() { return this.free ? 9999 : this.budget + this.extra + this.gift - this.used; }
  get mult() { return Math.max(1, Math.min(this.combo, CFG.score.comboMax)); }
  get won() { return Engine.solved(this.cells) && !this.off; }
  get timeUp() { return this.time !== null && this.time <= 0; }
  get lost() { return !this.won && (this.left <= 0 || this.timeUp); }
  tick(s) { if (!this.won) this.spent += s; if (this.time !== null && !this.won) this.time = Math.max(0, this.time - s); }

  // Kombo süresini akıtır. Süre bittiyse yalnızca kombo sıfırlanır ve biten serinin uzunluğu döner; puan, ilerleme ve en uzun kombo kalır.
  tickCombo(s) {
    if (!this.combo || !this.pace || this.won) return 0; this.comboLeft = Math.max(0, this.comboLeft - Math.max(0, s)); if (this.comboLeft > 0) return 0;
    const had = this.combo; this.combo = 0; return had;
  }

  // from konumundaki grubu taşır. Geçersizse null döner ve hiçbir şey değişmez.
  move(from, dr, dc, free = false) {
    if (this.won || this.timeUp || !free && this.left <= 0) return null;
    const { n } = this, before = this.links(), grp = Engine.group(this.cells, n, from, before);
    const next = Engine.shift(this.cells, n, grp, dr, dc);
    if (!next || this.locks?.some(l => this.cells.indexOf(l.v) !== next.indexOf(l.v))) return null;   // kilitli parça yerinden oynamaz
    const { cells, used, gift, score, combo, comboLeft, maxCombo, scored } = this;
    this.hist.push({ cells, used, gift, score, combo, comboLeft, maxCombo, scored }); if (this.hist.length > 12) this.hist.shift();
    this.seen = [...this.seen, cells.join()].slice(-60); this.cells = next; if (!free) this.used++;
    return this.count(before, grp.length, true);
  }
  // Yeni bağlantıları sayar, puanlar ve kilitleri açar. Hamle, döndürme ve parça bulma buradan geçer.
  count(before, size, moved) {
    const { n, scored } = this, after = this.links();
    const made = [...after].filter(k => !before.has(k)), had = new Set(scored), fresh = made.filter(k => !had.has(k));
    let points = 0, gifted = 0;
    if (fresh.length) {                       // her bağlantı oyun boyunca yalnızca bir kez puan verir
      this.combo++; this.comboLeft = this.pace; this.maxCombo = Math.max(this.maxCombo, this.combo);
      const T = CFG.score.links; points = T[Math.min(fresh.length, T.length - 1)] * this.mult;
      this.score += points; this.scored = scored.concat(fresh);
      if (this.endless && this.combo % CFG.score.comboMax === 0 && this.gift < CFG.endless.giftCap) { gifted = CFG.endless.comboGift; this.gift += gifted; }
    } else if (!this.pace && !made.length && moved) this.combo = 0;   // komboyu süre bitirir; eski bir bağlantıyı yeniden kurmak ne puan ne kombo ne de süre verir
    let opened = [];
    if (this.locks?.length) {                 // yeterli bağlantı kurulunca, ya da 4 hamle sonuçsuz kalınca bir kilit açılır: tahta asla tıkanmaz
      if (made.length) this.idle = 0; else if (moved) this.idle++;
      opened = this.locks.filter(l => after.size >= l.need);
      if (!opened.length && this.idle >= CFG.lockIdle) { opened = [this.locks[0]]; this.idle = 0; }
      if (opened.length) this.locks = this.locks.filter(l => !opened.includes(l));
    }
    return { made, fresh, points, gifted, mult: this.mult, combo: this.combo, group: size, opened: opened.map(l => l.v) };
  }
  // Ters duran tek parçayı çeyrek tur çevirir (hamle harcamaz). Bağlı parça dönmez.
  rotate(p) {
    if (!this.rot || this.won || this.timeUp) return null; const v = this.cells[p], before = this.links();
    if (!this.rot[v] || this.miss?.v === v || Engine.group(this.cells, this.n, p, before).length > 1) return null;
    this.rot = this.rot.slice(); this.rot[v] = (this.rot[v] + 1) % 4; return { ...this.keep(this.count(before, 1, false)), turned: v };
  }
  // Eksik parça için seçenek dener. Yanlış seçim bir hamle (süreli oyunda 5 saniye) götürür.
  guess(i) {
    const m = this.miss; if (!m || this.won || this.lost || m.bad.includes(i)) return null; const before = this.links();
    if (i !== m.ok) { this.miss = { ...m, bad: [...m.bad, i] }; if (this.free) { if (this.time !== null) this.time = Math.max(0, this.time - 5); } else { this.used++; this.hist.forEach(h => h.used++); } return { wrong: true }; }
    this.miss = null; return { ...this.keep(this.count(before, 1, false)), found: m.v };
  }
  // Döndürme ve parça bulma geri alınmaz: kazandırdığı puan geri al jokerinde de kalır
  keep(r) { if (r.fresh.length) this.hist = this.hist.map(h => ({ ...h, score: h.score + r.points, scored: h.scored.concat(r.fresh), combo: h.combo + 1, comboLeft: this.pace, maxCombo: Math.max(h.maxCombo, h.combo + 1) })); return r; }
  undo() { const h = this.hist.pop(); if (!h) return false; Object.assign(this, h); this.seen = this.seen.slice(0, -1); this.assisted = true; return true; }
  hint() { const m = Engine.bestMove(this.cells, this.n); return m && (m.net <= 0 || this.seen.includes(m.next.join())) ? Engine.bestMove(this.cells, this.n, true, this.seen) : m; }
  // İpucu düğmesinin gösterdiği hamle: çözüme kalan yolu kesinlikle kısaltır. Mümkünse az parça taşıyan kolay hamle seçilir.
  tip() { if (this.won) return null; const { cells, n } = this, m = Engine.bestMove(cells, n, false, [], 25); return m && m.net > 0 && Engine.solve(m.next, n) < Engine.solve(cells, n) ? m : Engine.plan(cells, n); }
  // Sıradaki doğru işlem, özel kurallarla birlikte: { opt } parça seç, { turn } parçayı çevir ya da { from, dr, dc } taşı
  aid() {
    if (this.won) return null; if (this.miss) return { opt: this.miss.ok };
    const t = this.rot?.findIndex(k => k) ?? -1; if (t >= 0) return { turn: this.cells.indexOf(t) };
    return this.locks?.length ? this.safe(new Set(this.seen)) || this.safe(new Set()) : this.tip();
  }
  // Mıknatıs: eksik parçayı bulur, ters parçaların hepsini düzeltir ya da en iyi hamleyi yapar
  magnet() {
    const a = this.aid(); if (!a) return null; this.assisted = true; if (a.opt !== undefined) return this.guess(a.opt);
    if (a.turn !== undefined) { const before = this.links(); this.rot = null; return this.keep(this.count(before, 1, false)); }
    const m = this.locks?.length ? a : this.hint(); if (!m) return null; return this.move(m.from, m.dr, m.dc, true); }
  addTime(s) { this.time += s; this.extraTime += s; this.assisted = true; }
  // Üst üste kaybedene karşılıksız destek: yardımlı sayılmaz, artan kısmı puana da çevrilmez
  ease(k) { if (!k) return; this.eased = Math.max(CFG.help.least, Math.ceil(this.par * k)); this.extra += this.eased; if (this.time !== null) { const s = Math.round(this.time * k); this.time += s; this.extraTime += s; } }
  get goPrice() { const P = CFG.goOn.price; return P[Math.min(this.cont, P.length - 1)]; }      // sıradaki devamın fiyatı
  addMoves(k) { this.extra += k; this.assisted = true; }
  // Bitiriş hesabı. Sonradan eklenen hamle ve süre bonus puana çevrilmez.
  finish() {
    const bonusMoves = Math.max(0, this.left - this.extra), S = CFG.score;
    const bonus = this.endless ? 0 : bonusMoves * S.perMoveLeft, links = this.score;
    const seconds = this.time === null || this.endless ? 0 : Math.max(0, Math.floor(this.time) - this.extraTime), timeBonus = seconds * this.perSecond;
    const clean = this.assisted || this.endless ? 0 : S.clean, stars = this.used <= CFG.star3(this.par) ? 3 : this.used <= CFG.star2(this.par, this.budget) ? 2 : 1;
    return { links, complete: S.complete, clean, bonusMoves, bonus, seconds, timeBonus, total: links + S.complete + clean + bonus + timeBonus, stars, used: this.used, maxCombo: this.maxCombo, assisted: this.assisted, spent: Math.round(this.spent), timed: this.time !== null };
  }
  // Biten oyunun tek ve değişmez sonucu. Başarı ekranı, paylaşım kartı, profil ve rekorlar yalnızca bunu okur.
  //   maxCombo: ulaşılan en uzun kombo (sınırsız), maxMult: kullanılan en büyük puan çarpanı
  result(more = {}) {
    return this.sealed ||= Object.freeze({ ...this.finish(), maxMult: Math.max(1, Math.min(this.maxCombo, CFG.score.comboMax)), ...more });
  }
  // Sonsuz modda biten görselin puanı. Sonradan alınan hamle ve süre bonusa girmez.
  stageBonus() { const E = CFG.endless, m = Math.max(0, this.left - this.extra), s = this.time === null ? 0 : Math.max(0, Math.floor(this.time) - this.extraTime); return { m, s, done: CFG.score.complete, moves: m * E.moveBonus, secs: s * E.secBonus, sum: CFG.score.complete + m * E.moveBonus + s * E.secBonus }; }
  toJSON() { const { sealed, ...g } = this; return g; }
  // Otomatik çözücü: bölümün çözülebildiğini kanıtlar ve hamle hakkını hesaplar. Yalnızca oyuncunun yapabildiği işlemleri kullanır.
  step(seen) {
    if (this.miss) return this.guess(this.miss.ok);
    const t = this.rot?.findIndex(k => k) ?? -1; if (t >= 0) return this.rotate(this.cells.indexOf(t));
    const b = this.safe(seen); return b && this.move(b.from, b.dr, b.dc);
  }
  // Kilitli parçalara dokunmayan en iyi hamle
  safe(seen) {
    const { n, cells } = this, L = this.links(), held = this.locks || [], still = nx => held.every(l => nx.indexOf(l.v) === cells.indexOf(l.v)); let best = null;
    for (const g of Engine.groups(cells, n, L)) for (let dr = 1 - n; dr < n; dr++) for (let dc = 1 - n; dc < n; dc++) {
      const nx = Engine.shift(cells, n, g, dr, dc); if (!nx || !still(nx) || seen.has(nx.join())) continue;
      let fix = 0; nx.forEach((v, i) => { fix += (v === i) - (cells[i] === i); });
      const val = (Engine.links(nx, n).size - L.size) * 100 + fix * 30; if (!best || val > best.val) best = { val, from: g[0], dr, dc, next: nx };
    }
    return best;
  }
  // Bitene kadar oynar, harcanan hamleyi verir; çözemezse 0
  static par(o) {
    const g = new Game({ ...structuredClone(o), free: true, time: null }), seen = new Set(); let k = 0;
    while (!g.won && k++ < 400) {
      if (!g.locks?.length && !g.off) return g.used + Engine.solve(g.cells, g.n);
      seen.add(g.cells.join()); if (!g.step(seen)) { seen.clear(); if (g.locks?.length) g.locks = g.locks.slice(1); else return 0; }
    }
    return g.won ? g.used : 0;
  }
}
