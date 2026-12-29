// Kalıcı oyuncu verisi (localStorage) ve ilerleme kuralları.
const store = {
  KEY: 'puzzle-atlas-v1', S: null, subs: new Set(), persistent: true,
  fresh: () => Meta.fill({ v: 1, sv: Kayit.SV, name: 'Gezgin', since: store.today(), gold: CFG.gold.start, jok: {},
    levels: {}, endless: { best: 0, assisted: 0, cb: 0, runs: [] }, daily: {}, login: { last: '', day: 0 }, guest: false, outbox: {}, runs: { level: null, daily: null, endless: null },
    claims: {}, bas: [], world: {}, dlog: {}, fail: { id: '', n: 0 }, set: { music: true, sfx: true, vm: .8, vs: .8, vib: true, anim: true, fx: globalThis.navigator?.deviceMemory <= 2 ? 0 : 1, timed: false, zor: 1, lang: Lang.guess() }, hos: 0 }),
  today: (d = Cal.now()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
  // Hasarlı kaydı onarır: beklenen türde olmayan alanın yerine yenisi konur, gerisi korunur
  mend(f, o) {
    if (o === undefined || f === null) return o; const T = x => x === null ? 'null' : Array.isArray(x) ? 'array' : typeof x;
    if (T(f) !== T(o) || T(f) === 'number' && !Number.isFinite(o)) return f; if (T(f) !== 'object') return o;
    const r = { ...o }; for (const k in f) if (k in o) r[k] = store.mend(f[k], o[k]); return r;
  },
  jokGold: j => Object.entries(CFG.jokerGold).reduce((s, [k, p]) => s + (Number.isFinite(j?.[k]) && j[k] > 0 ? Math.floor(j[k]) * p : 0), 0),
  clean(o) {
    const r = store.mend(store.fresh(), o), obj = x => x && typeof x === 'object' && !Array.isArray(x), keep = (m, f) => m && Object.fromEntries(Object.entries(m).filter(([k, v]) => f(v, k)));
    r.levels = keep(r.levels, (v, k) => obj(v) && PIC(k)) || {}; for (const k of ['daily', 'world']) r[k] = keep(r[k], (v, id) => Number.isFinite(v) && (k === 'daily' || PIC(id))) || {}; r.dlog = keep(r.dlog, obj) || {}; if (r.pics) r.pics = keep(r.pics, (v, k) => PIC(k));
    if (r.duels) { const res = x => obj(x) && ['s', 't', 'm', 'p'].every(k => Number.isFinite(x[k])); r.duels.open = keep(r.duels.open, (e, k) => obj(e) && e.id === k && PIC(e.lv) && CFG.duel[e.n] && Number.isFinite(e.seed) && (!e.me || res(e.me)) && (!e.them || res(e.them))) || {}; r.duels.log = (r.duels.log || []).filter(x => obj(x) && x.id && PIC(x.lv) && res(x.me) && res(x.them)); r.duels.friends = keep(r.duels.friends, obj) || {}; }
    const jg = store.jokGold(r.jok); if (jg) { r.gold += jg; r.cev = (r.cev || 0) + jg; } r.jok = {};      // jokerler V5.4'te kalktı: elde kalanlar altın olur, yalnızca bir kez
    if (r.set && ![0, 1, 2].includes(r.set.zor)) r.set.zor = 1; if (r.set && !Lang.ALL[r.set.lang]) r.set.lang = 'tr'; r.hos ??= 1;      // eski kayıtlar Türkçe sürer, tanışma ekranı onlara çıkmaz
    if (r.ch) r.ch = keep(r.ch, Chal.clean); if (r.rk) r.rk = keep(r.rk, Rekor.clean);
    if (r.giz) r.giz = keep(r.giz, (v, k) => typeof v === 'string' && Gizem.of(k)); if (r.gvs && !(typeof r.gvs.d === 'string' && Number.isFinite(r.gvs.m) && Number.isFinite(r.gvs.t))) r.gvs = null; if (r.say && !(obj(r.say.k) && obj(r.say.s))) r.say = null;
    if (r.city) r.city = keep(r.city, v => [1, 2, 3].includes(v)); if (r.rent && !/^\d{4}-\d\d-\d\d$/.test(r.rent)) r.rent = '';
    if (r.mar) r.mar = keep(r.mar, v => obj(v) && obj(v.st) && Array.isArray(v.got)); for (const k in r.runs || {}) if (!obj(r.runs[k])) r.runs[k] = null; return r;
  },
  load(raw) {
    const F = store.fresh(); let o = null;      // raw yalnızca tarayıcı kaydı yoksa kullanılır: diskteki daha yenidir
    try { store.last = localStorage.getItem(store.KEY); o = JSON.parse((store.last || 'null').replace(/"(x-[\w]+-\d+)(?=["|:])/g, (m, id) => SWAP[id] ? '"' + SWAP[id] : m)); } catch { try { const s = localStorage.getItem(store.KEY); if (s) localStorage.setItem(store.KEY + '-yedek', s); } catch { store.persistent = false; } }
    o ??= raw; if (o && o.v === 1) o = store.clean(Kayit.yukselt(o, store.last));
    store.S = o && o.v === 1 ? Meta.fill({ ...F, ...o, set: { ...F.set, ...o.set }, endless: { ...F.endless, ...o.endless }, runs: { ...F.runs, ...o.runs } }, o) : F;
    Lang.set(store.S.set.lang);
    // Süresi geçmiş yarım oyunlar
    const R = store.S.runs, live = { marathon: Cal.month(), tour: Cal.saturday(), event: Season.current() && Season.key(Season.current()) }; for (const k in R) { const [m, id] = k.split(':'); if (m in live && id !== live[m]) delete R[k]; }
    store.base = JSON.stringify(store.S); League.roll();
  },
  save() { store.quiet(); store.subs.forEach(f => f()); },
  // Diske yazar. Başka sekme bu arada yazdıysa iki değişiklik birleştirilir, eski kayıt yenisinin üstüne konmaz.
  last: null, base: '{}',                       // last: diskte son gördüğümüz metin, base: o andaki kaydımız
  quiet(force) {
    try {
      const raw = localStorage.getItem(store.KEY);
      if (!force && raw !== null && raw !== store.last) { let d; try { d = JSON.parse(raw); } catch {} if (d && d.v === 1) store.join(store.S, JSON.parse(store.base), store.clean(d)); }
      const s = JSON.stringify(store.S); localStorage.setItem(store.KEY, s); store.last = store.base = s; store.persistent = true;
    } catch { store.persistent = false; }
  },
  // Başka sekmenin yazdığı daha yeni kaydı alır
  sync() {
    let raw; try { raw = localStorage.getItem(store.KEY); } catch { return false; }
    if (raw === null || raw === store.last) return false; store.load(); store.subs.forEach(f => f()); return true;
  },
  // Üç yönlü birleştirme: m bizim, b ortak eski, d diskteki. m yerinde değişir.
  SUM: ['gold', 'xp', 'solved', 'w', 'l', 'pts', 'cev'], LOW: ['fast', 'mv', 'tm'],
  join(m, b, d, path = '') {
    const obj = x => x && typeof x === 'object' && !Array.isArray(x), J = JSON.stringify; if (!obj(b)) b = {};
    for (const k of new Set([...Object.keys(m), ...Object.keys(d)])) {
      const mk = m[k], dk = d[k], bk = b[k], p = path ? path + '.' + k : k;
      if (J(mk) === J(bk)) { if (dk === undefined) delete m[k]; else m[k] = dk; continue; }
      if (J(dk) === J(bk) || J(dk) === J(mk)) continue;
      if (/^duels\.open\.[^.]+\.(me|them|r)$/.test(p)) { if (dk) m[k] = dk; continue; }        // düelloda ilk yazılan sonuç geçerlidir
      if (/^runs\./.test(p)) { if ((dk?.at || 0) > (mk?.at || 0)) m[k] = dk; continue; }         // yarım oyun bölünmez
      if (typeof mk === 'number' && typeof dk === 'number') m[k] = store.SUM.includes(k) ? dk + mk - (bk || 0) : store.LOW.includes(k) ? Math.min(mk || dk, dk || mk) : Math.max(mk, dk);
      else if (Array.isArray(mk) && Array.isArray(dk)) { const s = new Set(); m[k] = [...mk, ...dk].filter(x => { const t = x?.id || J(x); return !s.has(t) && s.add(t); }).slice(0, 60); }
      else if (obj(mk) && obj(dk)) store.join(mk, bk, dk, p);
      else if (mk === undefined || mk === null) m[k] = dk;
    }
  },
  // Oyun iki sekmede açıksa: öteki sekmenin kaydını al, üstüne eski hâli yazma
  listen() { addEventListener('storage', e => { if (e.key === store.KEY && e.newValue) store.sync(); }); addEventListener('pageshow', store.sync); document.addEventListener('visibilitychange', () => { if (!document.hidden) store.sync(); }); },
  reset() { try { for (const k of ['-yedek', '-geri', '-surum']) localStorage.removeItem(store.KEY + k); } catch {} try { localStorage.removeItem('pa-sekme'); } catch {} const lang = Lang.now; store.S = store.fresh(); store.S.set.lang = lang; store.S.hos = 1; store.quiet(true); store.save(); },

  // --- ilerleme ---
  done: id => !!store.S.levels[id],
  // Yalnızca oyunda olan bölümler sayılır: Yunanistan'ın eski 27-50 kayıtları durur ama ilerlemeyi taşırmaz
  cleared: code => LEVELS.filter(l => l.country === code && store.done(l.id)).length,
  countryDone: c => store.cleared(c.code) >= c.total,
  countryOpen(c) { const i = COUNTRIES.indexOf(c); return i === 0 || store.countryDone(COUNTRIES[i - 1]); },
  level: (code, no) => LEVELS.find(l => l.country === code && l.no === no),
  // 'soon' = henüz hazırlanmadı, 'done', 'open' = sıradaki, 'locked'
  status(code, no) {
    const l = store.level(code, no); if (!l) return 'soon';
    if (store.done(l.id)) return 'done';
    return no === 1 || store.done(`${code}-${no - 1}`) ? 'open' : 'locked';
  },
  current: () => LEVELS.find(l => store.status(l.country, l.no) === 'open') || null,
  best: (id, clean) => { const r = store.S.levels[id]; return !r ? 0 : clean === undefined ? Math.max(r.best, r.assisted) : clean ? r.best : r.assisted; },
  totalScore: () => Object.keys(store.S.levels).reduce((s, k) => s + store.best(k), 0),
  totalStars: c => c ? LEVELS.reduce((s, l) => s + (l.country === c && store.S.levels[l.id]?.stars || 0), 0) : Object.values(store.S.levels).reduce((s, r) => s + r.stars, 0),
  maxCombo: () => Math.max(store.S.endless.cb || 0, ...Object.values(store.S.levels).map(r => r.cb || 0), 0),   // yardımsız oyunlardaki en uzun kombo
  record: () => Math.max(0, ...Object.keys(store.S.levels).map(k => store.best(k, true))),   // genel rekor: yardımsız

  winLevel(l, r, z = 1, n = l.n) {
    const news = store.personal(l, r, n), S = store.S, G = CFG.gold, old = S.levels[l.id], first = !old, key = r.assisted ? 'assisted' : 'best';
    const rec = old || { best: 0, assisted: 0, stars: 0, date: store.today(), plays: 0 };
    const isRecord = r.total > rec[key], overall = !r.assisted && r.total > store.record();
    let gold = G.base + G.perStar * r.stars; gold = first ? gold + G.firstClear : Math.round(gold * G.replay);
    if (isRecord && !first) gold += G.record; gold = Math.round(gold * CFG.zorluk[z].gold);
    S.levels[l.id] = { ...rec, ...news.rec, [key]: Math.max(rec[key], r.total), stars: Math.max(rec.stars, r.stars), plays: rec.plays + 1 };
    S.gold += gold; S.runs.level = null; const c = COUNTRIES.find(c => c.code === l.country), full = first && store.countryDone(c); if (full) Meta.cheer({ k: 'stamp', code: c.code }); if (first) Sayac.add(l.id);
    const giz = first && Gizem.piece(l); if (first) Gizem.settle(); const gift = first && l.id === CFG.city.gift && !City.at('tr', 0) && City.raise('tr', 0, true);
    const m = Meta.done({ mode: 'level', first, id: l.id, title: l.title, score: r.total, stars: r.stars, spent: r.spent, used: r.used, assisted: r.assisted, combo: r.maxCombo, record: isRecord && rec[key] > 0, recText: overall ? 'Yeni genel rekor' : r.assisted ? 'Yeni yardımlı rekor' : 'Yeni bölüm rekoru' });
    return { ...m, gold, first, full, gift, giz, isRecord, overall, prev: rec[key], news: news.list, stop: STOPS.find(s => first && s.c === l.country && store.stopReady(s) && l.no >= s.from && l.no <= s.to) };
  },
  // Yardımsız oyunlarda bölümün kişisel rekorları: mv en az hamle, tm en kısa süre, cb en uzun kombo
  // Bölümün tahta boyu değiştiyse eski boyun rekorları `eski` altında kalır, yeni boy baştan sayar
  personal(l, r, n = l.n) {
    let o = store.S.levels[l.id] || {}; const rec = {}, list = [], pn = o.n || CFG.was(l.no); if (r.assisted) return { rec, list }; rec.n = n;
    if (pn !== n && (o.mv || o.tm)) { const e = o.eski || {}; rec.eski = { ...e, [pn]: { mv: o.mv, tm: o.tm } }; o = { ...o, ...(e[n] || { mv: 0, tm: 0 }) }; rec.mv = o.mv; rec.tm = o.tm; }
    if (!o.mv || r.used < o.mv) { rec.mv = r.used; if (o.mv) list.push(`En az hamle: ${r.used}`); }
    if (r.spent > 0 && (!o.tm || r.spent < o.tm)) { rec.tm = r.spent; if (o.tm) list.push(`En hızlı: ${mmss(r.spent)}`); }
    if (r.maxCombo > (o.cb || 0)) { rec.cb = r.maxCombo; if (o.cb) list.push(`En uzun kombo: ${r.maxCombo}`); }
    return { rec, list };
  },
  // Bu mod oyuncuya gösterilsin mi? Lig, maraton ya da turnuva açılınca gelir; Günün Resmi tek başına ligi açmaz.
  acik(id) {
    if (id === 'league') return ['tour', 'marathon'].some(store.acik); if (CFG.kapali.includes(id)) return false;
    return id !== 'marathon' || LEVELS.filter(l => store.done(l.id)).length >= CFG.maratonAt || Object.keys(store.S.mar).some(k => Marathon.count(k));
  },
  // --- ödüller: her biri yalnızca bir kez alınır ---
  stopDone: s => LEVELS.filter(l => l.country === s.c && l.no >= s.from && l.no <= s.to && store.done(l.id)).length,
  stopReady: s => store.stopDone(s) === s.to - s.from + 1 && !store.S.claims[s.id],
  claimStop(s) { if (!store.stopReady(s)) return false; const S = store.S; S.claims[s.id] = store.today(); S.gold += s.gold; store.save(); return true; },
  countryReady: c => store.countryDone(c) && !store.S.claims[c.code],
  claimCountry(c) { if (!store.countryReady(c)) return false; const S = store.S; S.claims[c.code] = store.today(); S.gold += CFG.countryGold(c); store.save(); return true; },
  rewards: () => STOPS.filter(store.stopReady).length + COUNTRIES.filter(store.countryReady).length,
  // r: Game.result({ score, stage }) — bitmiş oyunun değişmez sonucu
  endEndless(r, key = 'endless') {
    const { stage } = r, g = r, E = store.S.endless, b = g.assisted ? 'assisted' : 'best', isRecord = g.score > E[b], prev = E[b];
    E[b] = Math.max(E[b], g.score);
    if (!g.assisted) E.cb = Math.max(E.cb || 0, g.maxCombo);
    E.runs = [...E.runs, { score: g.score, stage, date: store.today(), assisted: g.assisted, cb: g.maxCombo }].sort((a, b) => b.score - a.score).slice(0, 10);
    const gold = CFG.endless.gold(stage - 1); store.S.gold += gold;
    key === 'endless' ? store.S.runs.endless = null : delete store.S.runs[key]; const m = Meta.done({ mode: 'endless', title: `${stage - 1} görsel`, score: g.score, spent: g.spent, used: g.used, assisted: g.assisted, combo: g.maxCombo, count: stage - 1, lost: stage < 2, record: isRecord && prev > 0, recText: 'Rekor Yarışı rekoru' }); return { ...m, isRecord, prev, gold };
  },
  winDaily(r, l, k = store.today()) {
    const S = store.S, D = S.daily, prev = D[k] || 0, o = S.dlog[k], top = store.dailyStats(), first = !prev, visa = !S.world[l.id];
    D[k] = Math.max(prev, r.total); S.world[l.id] = Math.max(S.world[l.id] || 0, r.total);
    S.dlog[k] = { f: o?.f ?? r.total, m: Math.min(o?.m ?? 999, r.used), t: Math.min(o?.t ?? 9999, r.spent), n: (o?.n || 0) + 1 };
    const streak = store.streak(), gold = first ? CFG.daily.gold + CFG.daily.streakGold * Math.min(CFG.daily.streakMax, streak - 1) : 0, news = [];
    if (top.days) { if (top.time && r.spent < top.time) news.push(`En hızlı: ${mmss(r.spent)}`); if (top.moves && r.used < top.moves) news.push(`En az hamle: ${r.used}`); }
    S.gold += gold; S.runs.daily = null; store.save(); return { isRecord: r.total > prev, prev, gold, news, streak, visa };
  },
  day(back) { const d = Cal.now(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - back); },
  streak() { const D = store.S.daily; let i = D[store.today()] ? 0 : 1, n = 0; while (D[store.today(store.day(i))]) { i++; n++; } return n; },
  dailyStats() {
    const D = store.S.daily, K = Object.keys(D).filter(k => D[k]).sort(), L = Object.values(store.S.dlog); let run = 0, long = 0, last = 0;
    for (const k of K) { const [y, m, g] = k.split('-').map(Number), n = Math.round(Date.UTC(y, m - 1, g) / 864e5); run = n === last + 1 ? run + 1 : 1; last = n; long = Math.max(long, run); }
    return { days: K.length, best: Modes.dailyBest() || Math.max(0, ...K.map(k => D[k])), long, time: L.length ? Math.min(...L.map(x => x.t)) : 0, moves: L.length ? Math.min(...L.map(x => x.m)) : 0 };
  },
  // Bu günlük görsel kaç gün sonra gelecek? (0 = bugün)
  dailyIn(l) { const i = DAILY.indexOf(store.daily().level); return (DAILY.indexOf(l) - i + DAILY.length) % DAILY.length; },
  daily(k = store.today()) {
    const h = Engine.hash('puzzle-atlas ' + k);
    const [y, m, g] = k.split('-').map(Number), no = Math.round(Date.UTC(y, m - 1, g) / 864e5);
    return { key: k, level: DAILY[no % DAILY.length], seed: h, n: CFG.daily.size };
  },
  week() { // bu haftanın (Pzt-Paz) günlük puanları
    const d = Cal.now(), m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7);
    return [...Array(7)].map((_, i) => { const x = new Date(m.getFullYear(), m.getMonth(), m.getDate() + i); return { key: store.today(x), day: x.toLocaleDateString(LOC(), { weekday: 'long' }), score: store.S.daily[store.today(x)] || 0 }; });
  },
  // --- giriş ödülü ---
  loginState() {
    const { last, day } = store.S.login, now = Cal.now(), y = store.today(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
    if (last >= store.today()) return { ready: false, day };
    return { ready: true, day: last === y ? day % 7 + 1 : 1 };
  },
  // Saati ileri kalmış bir cihazın yazdığı tarihleri, sunucu saati bilinince bugüne çeker
  unskew() { const S = store.S, k = store.today(); let c = 0; if (S.login.last > k) { S.login.last = k; c = 1; } if (S.quest.day > k) { S.quest.day = k; c = 1; } if (S.rent > k) { S.rent = k; c = 1; } if (S.lig.week > Cal.monday()) { S.lig.week = Cal.monday(); c = 1; } if (c) store.save(); },
  claimLogin() { const s = store.loginState(); if (!s.ready) return 0; const g = CFG.login[s.day - 1]; store.S.login = { last: store.today(), day: s.day }; store.S.gold += g; store.save(); return g; },
};

// Bölüm sayacı: oyuncuların kaçıncı bölümde kaldığını adsız sayar. Sunucuda bölüm başına tek bir sayı durur ve yalnızca bir artırılır;
// ad, kod, puan, saat ya da cihaz bilgisi gönderilmez. Yalnızca bu sürümle oyuna yeni başlayanlar sayılır, her bölüm bir kez.
// Kurallar server/canli-kurallar.json içinde. Sunucu almazsa oyun bunu göstermez, sıradaki denemede yeniden yollar.
const Sayac = {
  url: () => typeof CANLI === 'undefined' ? null : CANLI,
  on: () => store.S.set.say !== false && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1',
  start() { const S = store.S; if (S.say || Object.keys(S.levels).length || !Sayac.on()) return; S.say = { k: {}, s: {} }; Sayac.add('basla'); },
  add(k) { const y = store.S.say; if (!y?.k || !Sayac.on() || y.k[k]) return; y.k[k] = 1; store.quiet(); Sayac.flush(); },
  async flush() {
    if (Sayac.busy || !store.S.say || !Sayac.url() || !Sayac.on()) return; Sayac.busy = true;
    try { for (;;) { const y = store.S.say, k = y && Object.keys(y.k).find(k => !y.s[k]); if (!k) break;
      const r = await fetch(`${Sayac.url()}/sayac/${k}.json?print=silent`, { method: 'PUT', body: '{".sv":{"increment":1}}', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) break; if (store.S.say) { store.S.say.s[k] = 1; store.quiet(); } } } catch {} Sayac.busy = false;
  },
};
