// Günlük, maraton, turnuva, etkinlik, Zen ve kodlu düello bulmacalarının tarifi ve sonuç hesabı. DOM yok.
const MECH = {
  rot: { name: 'Rotasyon', s: 'Rotasyon', ic: 'undo', d: 'Bazı parçalar yan ya da ters duruyor.', how: 'Ters duran parçaya dokun, düzelene kadar dönsün. Döndürmek hamle harcamaz.' },
  miss: { name: 'Kayıp Parça', s: 'Eksik', ic: 'hint', d: 'Bir parça eksik.', how: 'Tahtadaki boşluğa hangi parça uyuyor? Aşağıdaki seçeneklerden birine dokun.' },
  mem: { name: 'Hafıza', s: 'Hafıza', ic: 'eye', d: 'Resmi birkaç saniye görürsün, sonra parçalar sise gömülür.', how: 'Resmi aklında tut. Tuttuğun ve doğru birleşen parçaların sisi kalkar.' },
  blind: { name: 'Kör Keşif', s: 'Gizli', ic: 'compass', d: 'Referans resim gösterilmez.', how: 'Ne olduğunu bilmiyorsun. Renkleri ve çizgileri izleyerek parçaları birleştir.' },
  lock: { name: 'Kilitli Parçalar', s: 'Kilit', ic: 'lock', d: 'Kilitli parçalar yerinden oynamaz.', how: 'Kilidin üstündeki sayı kadar bağlantı kur, kilit açılsın.' },
  time: { name: 'Zaman Yarışı', ic: 'daily', d: 'Hamle serbest, süre kısa.', how: 'Süre bitmeden resmi tamamla. İstediğin kadar hamle yapabilirsin.' },
  perf: { name: 'Kusursuz Çözüm', ic: 'star', d: 'Çok az hamlen var.', how: 'Her hamleyi düşünerek yap. Boşa harcayacak hamlen yok.' },
};
// Ayların teması. tag: o ay öne çıkan görseller
const THEMES = [['Buz ve Işık', 'gece', ['#cfe9f5', '#1c4a63']], ['Köprüler ve Kanallar', 'su', ['#f1d9a8', '#5a3b2a']], ['Kadim Taşlar', 'tas', ['#f0d9ad', '#6b4a22']], ['Renk Mevsimi', 'renk', ['#ffe1ec', '#7c2f55']], ['Kaleler ve Saraylar', 'kale', ['#eadfc4', '#4a3a6b']], ['Büyük Doğa', 'doga', ['#dcefc9', '#2c5a2e']],
  ['Deniz Kıyıları', 'deniz', ['#d9f3f2', '#0f5f73']], ['Uzak Ufuklar', 'doga', ['#ffe3bd', '#8a4218']], ['Şehir Işıkları', 'sehir', ['#ffe08f', '#23305c']], ['Kadim Yollar', 'tas', ['#f3cf9b', '#7a3d14']], ['Kutsal Yapılar', 'kutsal', ['#f3e2b0', '#5b2333']], ['Işıklı Geceler', 'gece', ['#ffd98a', '#1b2a52']]].map(([name, tag, col]) => ({ name, tag, col }));
const POOL = k => PICS.filter(p => p.set === k), PIC = x => { const id = SWAP[x] || x, f = p => p.id === id; return PICS.find(f) || LEVELS.find(f) || DAILY.find(f); };
const mixBy = (a, seed) => { a = a.slice(); const r = Engine.rng(seed); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

const Marathon = {
  STAGES: 50,
  // İlk yedi etap mekanikleri tek tek tanıtır. Sonrakiler gittikçe zorlaşır, her ay kendi basamağı içinde karışır; son üçü sabittir.
  plan(ym) {
    const s = Engine.hash('maraton ' + ym), A = [[4, 'rot'], [4, 'miss'], [4, 'time'], [4, 'mem'], [4, 'lock'], [4, 'blind'], [4, 'perf']], B = [[5, 'rot'], [5, 'miss'], [5, 'lock'], [5, 'blind'], [5, 'time'], [5, 'mem'], [5, 'perf']], C = [[4, 'rot', 'time'], [4, 'blind', 'lock'], [4, 'miss', 'mem'], [5, 'rot', 'lock'], [5, 'blind', 'time'], [5, 'miss', 'perf']],
      D = [[5, 'miss', 'time'], [5, 'rot', 'mem'], [5, 'lock', 'perf'], [5, 'miss', 'blind'], [5, 'rot', 'time'], [5, 'mem', 'perf'], [5, 'lock', 'time'], [5, 'rot', 'blind']], E = [[6, 'rot'], [6, 'miss'], [6, 'lock'], [6, 'time'], [6, 'mem'], [6, 'blind'], [5, 'rot', 'lock', 'perf'], [5, 'miss', 'mem', 'time'], [5, 'blind', 'lock', 'time']];
    return [[3, 'rot'], [3, 'miss'], [3, 'time'], [3, 'mem'], [3, 'lock'], [3, 'blind'], [3, 'perf'], ...mixBy(A, s + 1), ...mixBy(B, s + 2), ...mixBy(C, s + 3), [5, 'mem', 'lock'], [5, 'rot', 'blind', 'perf'], [6, 'rot', 'lock', 'time'],
      ...mixBy(D, s + 4), ...mixBy(E, s + 5), [6, 'miss', 'perf'], [6, 'mem', 'lock'], [6, 'rot', 'blind', 'time']];
  },
  theme: ym => THEMES[+ym.split('-')[1] - 1],
  // Her ay sıradaki takım (TEAMS) gelir. Aralık 2026 maraton 30 etaplıyken başladı; ilk 30 etabı değişmesin diye o ay takım kendi sırasıyla kullanılır.
  pics(ym) { const [y, m] = ym.split('-').map(Number), t = TEAMS[(y * 12 + m - 1) % TEAMS.length]; return (ym === '2026-12' ? t : mixBy(t, Engine.hash('sira ' + ym))).map(PIC); },
  face: ym => { const P = Marathon.pics(ym), t = Marathon.theme(ym).tag; return P.find(p => p.tags.includes(t)) || P[0]; },   // sezonun kapak görseli
  of: ym => ym < '2026-12' ? 30 : Marathon.STAGES,
  def(ym, no) { const [n, ...mech] = Marathon.plan(ym)[no - 1]; return Modes.make({ mode: 'marathon', key: `marathon:${ym}:${no}`, ym, no, level: Marathon.pics(ym)[no - 1], n, mech, seed: Engine.hash(`etap ${ym} ${no}`), factor: no <= 7 ? 2.2 : no <= 14 ? 2 : no <= 21 ? 1.8 : 1.7, tight: 1 - Math.min(no, 30) * .008 }); },
  rec: ym => store.S.mar[ym] ||= { st: {}, got: [] },
  total: ym => Object.values(store.S.mar[ym]?.st || {}).reduce((s, r) => s + r.s, 0),
  count: ym => Object.keys(store.S.mar[ym]?.st || {}).length,
  best: () => Math.max(0, ...Object.keys(store.S.mar).map(Marathon.total)),
  PRIZES: [[5, '150 altın ve maraton damgası'], [10, '330 altın'], [15, 'Maraton Kordonu çerçevesi'], [20, 'Maratoncu unvanı'], [30, 'Ayın pasaport kapağı'], [40, '520 altın'], [50, '800 altın ve ayın kupası']],
  claim(ym, k) {
    const R = Marathon.rec(ym), S = store.S; if (R.got.includes(k) || Marathon.count(ym) < k) return false; R.got.push(k);
    if (k === 5) { S.gold += 150; Meta.give('stamp', 'mar:' + ym); } if (k === 10) { S.gold += 330; } if (k === 15) { Meta.give('frame', 'maraton'); S.gold += 100; } if (k === 20) { Meta.give('title', 'maraton'); S.gold += 100; } if (k === 30) { Meta.give('cover', 'mar:' + ym); S.gold += 300; } if (k === 40) { S.gold += 520; } if (k === 50) { Meta.give('trophy', 'mar:' + ym); S.gold += 800; }
    store.save(); return true;
  },
};
const Tour = {
  key: () => Cal.saturday(),
  defs(k) { const P = POOL('t'), w = Math.floor(Cal.parse(k).getTime() / 6048e5), sets = Math.floor(P.length / 4), at = (w % sets) * 4; return P.slice(at, at + 4).map((level, i) => Modes.make({ mode: 'tour', key: `tour:${k}:${i + 1}`, k, no: i + 1, level, n: [4, 5, 5, 6][i], mech: [], seed: Engine.hash(`turnuva ${k} ${i}`), factor: [1.6, 1.5, 1.5, 1.4][i], limit: [120, 210, 210, 300][i] })); },
  rec: k => store.S.tour[k] || { st: {}, got: '' },
  total: k => Object.values(Tour.rec(k).st).reduce((s, r) => s + r.s, 0), count: k => Object.values(Tour.rec(k).st).filter(r => r.p === 100).length,
  GOLD: 24000,
  cup: k => { const n = Tour.count(k); return n === 4 ? Tour.total(k) >= Tour.GOLD ? 3 : 2 : n >= 2 ? 1 : 0; },
};
const EVENTS = [
  { id: 'kis', name: 'Kış Masalı', from: '01-05', to: '02-28', col: ['#e3f1fa', '#29506e'], d: 'Karın altında sessizleşen köyler, donmuş göller ve kızak izleri.', mech: ['mem', 'blind'] },
  { id: 'sakura', name: 'Japonya’da Bahar', from: '03-10', to: '04-30', col: ['#ffdfe9', '#8a3158'], d: 'Kiraz ağaçları çiçek açınca bütün ülke parklara koşar.', mech: ['rot', 'mem'] },
  { id: 'festival', name: 'Dünyanın Festivalleri', from: '05-05', to: '06-14', col: ['#ffd98a', '#8a2d5c'], d: 'Maskeler, balonlar, fenerler ve sokağa taşan müzik.', mech: ['time', 'rot'] },
  { id: 'akdeniz', name: 'Akdeniz Yazı', from: '06-15', to: '08-31', col: ['#d5f4f4', '#0e6078'], d: 'Tuzlu rüzgâr, begonviller ve denize inen basamaklar.', mech: ['miss', 'lock'] },
  { id: 'sonbahar', name: 'Avrupa’nın Sonbaharı', from: '09-15', to: '11-05', col: ['#ffd3a1', '#7d3a12'], d: 'Bakır renkli ormanlar, sisli göller, bağbozumu.', mech: ['lock', 'blind'] },
  { id: 'aurora', name: 'Kuzey Işıkları', from: '11-06', to: '12-14', col: ['#bff5dc', '#123c4c'], d: 'Kutup gecesinde gökyüzü yeşile boyanır.', mech: ['blind', 'mem'] },
  { id: 'yilbasi', name: 'Yılbaşı Şehirleri', from: '12-15', to: '01-04', col: ['#ffe09a', '#7c1f2b'], d: 'Işıklı meydanlar, pazar kulübeleri ve gece yarısı havai fişekleri.', mech: ['miss', 'time'] },
];
const Season = {
  on(e, d = Cal.now()) { const k = Cal.iso(d).slice(5); return e.from <= e.to ? k >= e.from && k <= e.to : k >= e.from || k <= e.to; },
  current: () => EVENTS.find(e => Season.on(e)),
  year(e, d = Cal.now()) { return e.from > e.to && Cal.iso(d).slice(5) <= e.to ? d.getFullYear() - 1 : d.getFullYear(); },   // yılbaşı iki yıla yayılır
  end(e) { const y = Season.year(e) + (e.from > e.to ? 1 : 0), [m, d] = e.to.split('-').map(Number); return new Date(y, m - 1, d + 1); },
  next() { const n = Cal.now(); return EVENTS.map(e => { const [m, d] = e.from.split('-').map(Number); let t = new Date(n.getFullYear(), m - 1, d); if (t <= n) t = new Date(n.getFullYear() + 1, m - 1, d); return { e, t }; }).sort((a, b) => a.t - b.t)[0]; },
  key: e => e.id + '-' + Season.year(e),
  defs: e => POOL('ev:' + e.id).slice(0, 6).map((level, i) => Modes.make({ mode: 'event', key: `event:${Season.key(e)}:${i + 1}`, ev: e.id, k: Season.key(e), no: i + 1, level, n: [3, 4, 4, 5, 5, 6][i], mech: i === 3 ? [e.mech[0]] : i === 5 ? [e.mech[1]] : [], seed: Engine.hash(`etkinlik ${Season.key(e)} ${i}`), factor: 2 })),
  rec: k => store.S.ev[k] ||= { st: {} }, count: k => Object.keys(store.S.ev[k]?.st || {}).length,
};
// Dünya Keşfi'nin özel bölümleri. Her kural önce tek başına, kolay bir bölümde tanıtılır; aralarda düz bölümler dinlendirir.
const Special = {
  MAP: {
    tr: { 13: ['lock'], 16: ['miss'], 19: ['mem'], 22: ['rot'], 24: ['lock'], 26: ['mem'], 29: ['blind'], 31: ['rot', 'lock'], 33: ['miss'], 36: ['blind'], 38: ['rot'], 40: ['lock'], 42: ['mem'], 44: ['rot', 'lock'], 47: ['blind'], 50: ['rot', 'miss'] },
    // Kuralları Türkiye'de öğrenen oyuncu için: özel bölümler baştan başlar, ikili kurallar daha sıktır; 6×6'larda en çok bir kural
    gr: { 3: ['rot'], 5: ['lock'], 8: ['mem'], 10: ['miss'], 12: ['rot', 'lock'], 14: ['mem'], 17: ['blind'], 20: ['rot', 'miss'], 22: ['lock'], 24: ['blind'], 26: ['rot'] },
    it: { 3: ['rot'], 6: ['lock'], 9: ['mem'], 12: ['miss'], 15: ['rot', 'lock'], 18: ['blind'], 20: ['lock'], 23: ['rot', 'miss'], 25: ['lock'], 28: ['mem'], 30: ['rot'], 33: ['miss'], 35: ['mem'], 37: ['blind'], 40: ['rot'], 42: ['rot', 'lock'], 45: ['miss'], 47: ['lock'], 50: ['rot'] },
  },
  of: l => Special.MAP[l.country]?.[l.no] || [],
  // Eski sürümlerin kuralları, o sürümde gönderilmiş meydan okuma bağlantıları için: o51 V5.1, was daha öncesi
  O51: { tr: { 8: ['rot'], 10: ['rot'], 12: ['lock'], 14: ['lock'], 17: ['miss'], 19: ['rot'], 21: ['mem'], 23: ['lock'], 26: ['mem'] }, gr: { 8: ['rot'], 10: ['miss'], 12: ['lock'], 14: ['mem'], 17: ['blind'], 20: ['rot', 'lock'], 22: ['miss'], 25: ['mem'] } },
  o51: l => l.no < 27 ? Special.O51[l.country]?.[l.no] || [] : Special.o64(l),
  // V6.4 ve öncesi: Yunanistan'ın eski kuralları
  O64: { gr: { 12: ['lock'], 14: ['mem'], 17: ['blind'], 20: ['miss'], 22: ['rot'], 25: ['mem'], 27: ['rot', 'miss'], 30: ['lock'], 32: ['blind'], 34: ['rot'], 37: ['miss'], 39: ['mem'], 41: ['rot', 'lock'], 43: ['rot'], 45: ['lock'], 47: ['mem'], 50: ['rot', 'miss'] } },
  // V6.5: 50 bölümlü Yunanistan (ilk 26'sı hâlâ açılır). Zorluk sırası o günkü fotoğraflarındır.
  O65: { 3: ['rot'], 5: ['lock'], 8: ['mem'], 10: ['miss'], 12: ['rot', 'lock'], 14: ['mem'], 17: ['blind'], 20: ['rot', 'miss'], 22: ['rot'], 25: ['mem'] }, Z65: '04074400160112142123327474',
  o65: l => l.country === 'gr' ? Special.O65[l.no] || [] : Special.of(l),
  o64: l => Special.O64[l.country] ? Special.O64[l.country][l.no] || [] : Special.of(l),
  WAS: { 'tr-7': ['rot'], 'tr-8': [], 'gr-6': ['rot'], 'gr-8': [], 'gr-9': ['miss'], 'gr-10': [] }, was: l => Special.WAS[l.id] || Special.o51(l),
  // Fazladan düşünme payı: süre bu kadar uzar
  slow: { rot: 1.2, lock: 1.15, miss: 1.1, mem: 1.2, blind: 1.25 },
  time: (l, n) => Math.round(CFG.time(l.r, n ?? l.n) * Special.of(l).reduce((s, k) => s * Special.slow[k], 1)),
  game(l, seed, warm) { const mech = Special.of(l), g = Modes.game({ n: l.n, seed, mech, warm, factor: CFG.moveFactor(l.r, ZOR[l.id], l.n), limit: Special.time(l) }); g.mech = mech; return g; },
  preview: (m, n) => m.includes('mem') ? 3000 + n * 600 : CFG.previewMs,
};
const ZEN = { doga: 'Doğa', sehir: 'Şehirler', mimari: 'Mimari', hayvan: 'Hayvanlar', cicek: 'Çiçekler', sanat: 'Sanat' };
// Sonsuz (eski Zen; süreli eski Sonsuz ayrı kayıtta durur). total: koleksiyondaki görsel sayısı, hep artar; run: ayrılmadan üst üste bitirilenler
const Zen = {
  SIZES: [3, 4, 5, 6, 8], run: 0, GOALS: [[10, 50], [25, 100], [50, 200], [100, 400], [250, 800], [500, 1500], [1000, 3000]],
  total: () => Object.values(store.S.zen.done).reduce((s, o) => s + Object.values(o).reduce((a, b) => a + b, 0), 0),
  goal: () => Zen.GOALS[store.S.zen.goal || 0],
  // Bu boyda henüz bitirilmemiş bir görsel: önce seçili konudan, sonra ötekilerden; hepsi bittiyse herhangi biri
  next(n, not) { const Z = store.S.zen, c = Z.cat || 'doga', all = k => POOL('z:' + k).filter(l => l.id !== not), neu = L => L.filter(l => !Z.done[l.id]?.[n] && !store.S.runs[`zen:${l.id}:${n}`]), L = [neu(all(c)), neu(Object.keys(ZEN).flatMap(all)), all(c)].find(x => x.length); return L[Math.random() * L.length | 0].id; },
  done(out) { const Z = store.S.zen; Zen.run++; out.total = Zen.total(); out.run = Zen.run; out.newBest = Zen.run > (Z.best || 0) && Z.best > 0; Z.best = Math.max(Z.best || 0, Zen.run); out.best = Z.best; for (let g; (g = Zen.goal()) && out.total >= g[0];) { Z.goal = (Z.goal || 0) + 1; out.gold += g[1]; out.news.push(`${g[0]} görsellik koleksiyon: ${num(g[1])} altın`); } },
  def: (id, n) => ({ mode: 'zen', key: `zen:${id}:${n}`, level: PIC(id), n, mech: [], seed: Math.random() * 2 ** 32 >>> 0, zen: true, preview: 1600 }), saved: () => Object.entries(store.S.runs).filter(([k, r]) => k.startsWith('zen:') && r && PIC(k.split(':')[1])).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)),
};

const Modes = {
  REF: { 3: 45, 4: 110, 5: 220, 6: 360, 8: 900 },
  make(d) {
    const has = k => d.mech.includes(k), k = (has('rot') ? 1.25 : 1) * (has('blind') ? 1.2 : 1) * (has('lock') ? 1.15 : 1);
    return { ...d, preview: has('blind') ? 0 : has('mem') ? 3000 + d.n * 600 : d.mode === 'daily' ? CFG.daily.previewMs : 2200, limit: d.limit || (has('time') ? Math.round(Modes.REF[d.n] * k * (d.tight || 1)) : null), ref: Math.round(Modes.REF[d.n] * k) };
  },
  // Aynı tarif herkes için aynı tahtayı üretir
  game(d) {
    const { n, seed } = d, r = Engine.rng(seed), cells = Engine.warm(Engine.shuffle(n, r), n, d.warm || 0), N = n * n, had = Engine.links(cells, n).size, o = { n, cells }, has = k => d.mech.includes(k), all = 2 * n * (n - 1);
    if (d.zen) return new Game({ ...o, free: true, pace: 0 });
    if (has('rot')) { o.rot = cells.map(() => r() < .55 ? 1 + (r() * 3 | 0) : 0); while (o.rot.filter(Boolean).length < 2) o.rot[r() * N | 0] = 1 + (r() * 3 | 0); }
    if (has('miss')) {
      const v = r() * N | 0, x = v % n, y = v / n | 0, far = []; for (let a = 0; a <= n - 1; a += .5) for (let b = 0; b <= n - 1; b += .5) if ((a % 1 || b % 1) && Math.max(Math.abs(a - x), Math.abs(b - y)) >= 1) far.push({ x: a, y: b });
      const opts = mixBy(far, r() * 2 ** 32).reduce((s, p) => s.length < 3 && s.every(q => Math.hypot(q.x - p.x, q.y - p.y) >= .9) ? [...s, p] : s, []), ok = r() * (opts.length + 1) | 0; opts.splice(ok, 0, { x, y }); o.miss = { v, opts, ok, bad: [] };
    }
    if (has('lock')) { const V = mixBy(cells, r() * 2 ** 32).slice(0, n - 2 || 1), c = V.length; o.locks = V.map((v, i) => ({ v, need: had + Math.max(2, Math.round((all - had) * (.1 + .35 * i / Math.max(1, c)))) })); }
    const par = Math.max(1, Game.par(o) || Engine.solve(cells, n));
    return new Game({ ...o, par, budget: d.budget || (has('time') ? 0 : has('perf') ? par + Math.max(1, Math.round(par * .2)) : Math.ceil(par * d.factor) + (has('blind') || has('mem') ? 2 : 0)), free: has('time') || d.mode === 'canli', time: d.limit });
  },
  // Tamamlanma yüzdesi: kurulan bağlantı / bütün bağlantılar
  pct: g => g.won ? 100 : Math.min(99, Math.floor(g.links().size / (2 * g.n * (g.n - 1)) * 100)),
  // Günlük, turnuva ve düello: süre, hamle ve tamamlanma. Bitirmeyen her zaman bitirenin altında kalır.
  race(g) { const p = Modes.pct(g), R = CFG.race, w = g.won; return { p, s: w ? R.done + Math.max(0, g.left - g.extra) * R.perMove + Math.floor(g.time || 0) * R.perSecond : p * 50, t: Math.round(g.spent), m: g.used, left: w ? Math.max(0, g.left) : 0, sec: w ? Math.floor(g.time || 0) : 0, stars: !w ? 0 : g.used <= CFG.star3(g.par) ? 3 : g.used <= CFG.star2(g.par, g.budget) ? 2 : 1 }; },
  // Maraton: az hamle ve az süre oranı, etap ilerledikçe çarpan büyür
  stage(d, g) { const c = x => Math.max(0, Math.min(1, x)), mv = c(1 - (g.used - g.par) / Math.max(3, g.par)), tm = c(1 - g.spent / d.ref), s = Math.round((1000 + 1000 * mv + 1000 * tm) * (1 + (d.no - 1) * .05)); return { p: 100, s, t: Math.round(g.spent), m: g.used, stars: mv >= .75 ? 3 : mv >= .35 ? 2 : 1, mv: Math.round(mv * 100), tm: Math.round(tm * 100) }; },

  // Sonucu kaydeder, ödülleri verir
  finish(d, g) {
    const S = store.S, won = g.won, out = { won, news: [], gold: 0, prev: 0 }; let r, league = 0;
    const R0 = g.result(), cb = R0.maxCombo;
    if (d.mode === 'code') { const e = S.duels.open[d.duel], m = e ? e.me : Modes.race(g); if (m) { delete S.runs[d.key]; store.save(); return { r: { ...m, left: 0, sec: 0, stars: 0 }, out: { ...out, won: m.p === 100, old: true, xp: 0 } }; } }   // düello yalnızca bir kez sonuçlanır
    if (d.mode === 'marathon' || d.mode === 'event') {
      r = won ? Modes.stage(d, g) : { p: Modes.pct(g), s: 0, t: Math.round(g.spent), m: g.used, stars: 0 };
      if (won) {
        const R = d.mode === 'marathon' ? Marathon.rec(d.ym) : Season.rec(d.k), o = R.st[d.no]; out.prev = o?.s || 0; out.first = !o; out.record = r.s > out.prev; const old = d.mode === 'marathon' && Marathon.best();
        R.st[d.no] = { s: Math.max(out.prev, r.s), m: Math.min(o?.m ?? 999, r.m), t: Math.min(o?.t ?? 9999, r.t), g: Math.max(o?.g || 0, r.stars), c: d.level.country };
        if (d.mode === 'marathon') { league = Math.max(0, r.s - out.prev) / 10; out.gold = out.first ? 15 + d.no : 0; const T = Marathon.total(d.ym); out.season = T; if (old && T > old && Object.keys(S.mar).length > 1) out.news.push('En iyi sezonun'); Net.post('m_' + d.ym, { s: T, t: 0, m: Marathon.count(d.ym) }); }
        else { out.gold = out.first ? 30 : 0; const n = Season.count(d.k), e = EVENTS.find(e => e.id === d.ev); if (out.first) { if (n === 2) { Meta.give('stamp', 'ev:' + d.k); out.news.push('Etkinlik damgası'); } if (n === 4) Meta.give('frame', 'mevsim'); if (n === 6) { Meta.give('cover', 'ev:' + e.id); Meta.give('title', 'mevsim'); out.gold += 300; } } }
      }
    } else if (d.mode === 'tour') {
      r = Modes.race(g); const R = S.tour[d.k] ||= { st: {}, cup: 0 }, o = R.st[d.no]; out.prev = o?.s || 0; out.record = r.s > out.prev; out.first = won && o?.p !== 100; if (out.record) R.st[d.no] = { s: r.s, p: r.p, m: r.m, t: r.t, g: r.stars };
      league = Math.max(0, r.s - out.prev) / 10; out.gold = out.first ? 40 : 0; const c = Tour.cup(d.k); out.season = Tour.total(d.k);
      if (c > (R.cup || 0)) { R.cup = c; S.own.trophy['tur:' + d.k] = c; Meta.cheer({ k: 'item', kind: 'trophy', id: 'tur:' + d.k, name: ['', 'Bronz', 'Gümüş', 'Altın'][c] + ' turnuva kupası' }); Meta.give('stamp', 'tur:' + d.k); if (c >= 2) Meta.give('frame', 'turnuva'); if (c === 3) { Meta.give('title', 'sampiyon'); Meta.give('cover', 'turnuva'); } out.gold += [0, 60, 120, 250][c]; }
      if (out.record) Net.post('t_' + d.k, { s: Tour.total(d.k), t: 0, m: Tour.count(d.k) });
    } else if (d.past) { r = Modes.race(g);       // eski bir günün bağlantısı: oynanır ama seriye, takvime ve altına yazılmaz
    } else if (d.mode === 'daily') {
      r = Modes.race(g); const k = d.day, o = S.drace[k], top = Modes.dailyBest(); out.prev = o?.s || 0; out.record = r.s > out.prev; if (out.record) S.drace[k] = { s: r.s, p: r.p, m: r.m, t: r.t, cb, n: (o?.n || 0) + 1, f: o ? o.f ?? o.s : r.s }; else if (o) o.n = (o.n || 0) + 1;   // f: ilk deneme
      league = Math.max(0, r.s - out.prev) / 10; if (won) Object.assign(out, store.winDaily({ total: r.s, used: r.m, spent: r.t }, d.level, k), { prev: o?.s || 0, record: r.s > (o?.s || 0) }); if (top && r.s > top) (out.news ||= []).unshift('Tüm günlerin en yüksek puanı'); if (out.record) Net.post('d_' + k, { s: r.s, t: r.t, m: r.m });
    } else if (d.mode === 'meydan') {
      r = Modes.race(g); r.s = 0; out.gold = Chal.mine(d.ch, r, won);
    } else if (d.mode === 'zen') {
      r = { p: 100, s: 0, t: Math.round(g.spent), m: g.used, stars: 0 }; const Z = S.zen.done[d.level.id] ||= {}; out.first = !Z[d.n]; Z[d.n] = (Z[d.n] || 0) + 1; out.gold = out.first ? 10 + d.n * 2 : 3; Zen.done(out);
    } else { r = Modes.race(g); Duel.mine(d, r); if (won) out.gold = 20; }
    if (won && d.level.set) S.pics[d.level.id] ||= store.today();
    S.gold += out.gold - (d.mode === 'daily' && won ? out.gold : 0);      // günlük ödül winDaily içinde eklendi
    delete S.runs[d.key]; const m = Meta.done({ mode: d.past ? 'meydan' : d.mode, id: d.level.id, title: d.level.title, score: r.s, stars: r.stars, spent: r.t, used: r.m, lost: !won, combo: cb, league, record: won && out.record && out.prev > 0 && d.mode !== 'zen', recText: { marathon: 'Etap rekoru', daily: 'Günün yeni rekoru', tour: 'Turnuva rekoru', event: 'Etkinlik rekoru' }[d.mode] });
    return { r: { ...r, cb }, out: { ...out, ...m } };
  },
  dailyBest: () => Math.max(0, ...Object.values(store.S.drace).map(r => r.s)),
  // Ekrandan gelen bilgiyi tarife çevirir
  def(mode, p) {
    if (mode === 'daily') { const d = store.daily(p?.day), past = d.key !== store.today(); return Modes.make({ mode, key: past ? 'daily:gecmis' : 'daily', past, day: d.key, level: d.level, n: d.n, mech: [], seed: d.seed, factor: CFG.daily.factor, limit: CFG.daily.time }); }
    if (mode === 'marathon') return Marathon.def(p.ym, p.no); if (mode === 'tour') return Tour.defs(p.k)[p.no - 1]; if (mode === 'event') return Season.defs(EVENTS.find(e => e.id === p.ev))[p.no - 1];
    if (mode === 'zen') return Zen.def(p.id, p.n); if (mode === 'code') return Duel.def(p.duel); if (mode === 'canli') return Live.def(p.code, p.i); if (mode === 'meydan') return Chal.def(p.ch); return null;
  },
};
