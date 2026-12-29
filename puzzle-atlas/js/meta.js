// Oyuncunun modlar üstü ilerlemesi: seviye, görevler, lig, koleksiyon, geçmiş ve kutlamalar.
const Cal = {
  iso: d => store.today(d),
  // Oyunun günü herkes için Türkiye saatiyle (UTC+3) 00.00'da değişir; telefonun saat dilimi sonucu değiştirmez.
  // off: cihaz saati yanlışsa sunucu saatine göre düzeltme (ms), sure: sunucu saati alındı mı
  off: 0, sure: false,
  now() { const t = new Date(Date.now() + Cal.off); return new Date(t.getTime() + (180 + t.getTimezoneOffset()) * 6e4); },
  async sync() {
    if (location.hostname === 'localhost' || !/^http/.test(location.protocol)) return;
    try { const r = await fetch('LISANSLAR.txt?t=' + Math.random(), { method: 'HEAD', cache: 'no-store' }), d = Date.parse(r.headers.get('date')); if (!d) return; const off = d + (+r.headers.get('age') || 0) * 1000 - Date.now(), was = Cal.off; Cal.off = Math.abs(off) > 12e4 ? off : 0; Cal.sure = true; store.unskew(); if (Cal.off !== was) { League.roll(); store.subs.forEach(f => f()); } } catch {}
  },
  parse: k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d || 1); },
  monday(d = Cal.now()) { return Cal.iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7)); },
  month: (d = Cal.now()) => Cal.iso(d).slice(0, 7),
  days: k => { const [y, m] = k.split('-').map(Number); return new Date(y, m, 0).getDate(); },
  // Bu hafta sonunun cumartesisi. Hafta içindeyse gelecek cumartesi.
  saturday(d = Cal.now()) { const w = d.getDay(); return Cal.iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + (w === 0 ? -1 : 6 - w))); },
  weekend: (d = Cal.now()) => [0, 6].includes(d.getDay()),
  ends: { day: () => { const d = Cal.now(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); }, week: () => { const d = Cal.parse(Cal.monday()); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7); }, month: () => { const d = Cal.now(); return new Date(d.getFullYear(), d.getMonth() + 1, 1); }, weekend: () => { const d = Cal.parse(Cal.saturday()); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + (Cal.weekend() ? 2 : 0)); } },
  left(to) { const s = Math.max(0, (to - Cal.now()) / 1000), d = s / 86400 | 0, h = s / 3600 % 24 | 0, m = s / 60 % 60 | 0; return d ? `${d} gün ${h} sa` : `${h} sa ${String(m).padStart(2, '0')} dk`; },
};

// Kazanılabilen her şey. rare: nadir
const TITLES = { gezgin: ['Gezgin', 'Başlangıç unvanı'], kasif: ['Kaşif', '10 bölüm tamamla'], dunya: ['Dünya Gezgini', '15 farklı ülkeyi keşfet'], usta: ['Globix Ustası', 'Bir ülkenin bütün bölümlerini bitir ve 20. seviyeye ulaş'],
  maraton: ['Maratoncu', 'Bir maratonda 20 etap tamamla'], sampiyon: ['Hafta Sonu Şampiyonu', 'Bir turnuvada altın kupa kazan'], mevsim: ['Mevsim Yolcusu', 'Bir mevsim etkinliğini bitir'], duellocu: ['Düellocu', '5 düello kazan'], elmas: ['Elmas Yıldız', 'Elmas Lig’e çık'], mimar: ['Şehir Mimarı', 'Bir ülkenin 15 şehrini de canlandır'] };
const FRAMES = { yok: ['Sade', 'Başlangıç'], yaprak: ['Defne', '5. seviyeye ulaş'], gumus: ['Gümüş Halka', 'Gümüş Lig’e çık'], altin: ['Altın Halka', 'Altın Lig’e çık'], platin: ['Platin Halka', 'Platin Lig’e çık'], elmas: ['Elmas Halka', 'Elmas Lig’e çık'], maraton: ['Maraton Kordonu', 'Bir maratonda 15 etap tamamla'], turnuva: ['Turnuva Tacı', 'Turnuvada dört bulmacayı da bitir'], mevsim: ['Mevsim Çelengi', 'Bir mevsim etkinliğinde 4 bulmaca bitir'] };
const COVERS = { klasik: ['Lacivert Deri', 'Başlangıç kapağı', '#12365e', '#ffe27a', 'compass'], turkiye: ['Türkiye', 'Türkiye’yi tamamla', '#d3283f', '#ffe9b0', 'star'], yunanistan: ['Ege Mavisi', 'Yunanistan’ı tamamla', '#0f86c9', '#ffffff', 'map'], italya: ['Toskana Yeşili', 'İtalya’yı tamamla', '#1f7a4d', '#fff3d6', 'compass'], turnuva: ['Turnuva', 'Bir turnuvada altın kupa kazan', '#6a3fd6', '#ffd34e', 'trophy'], 'giz-tr': ['Karlı Gece', 'Türkiye’nin ikinci gizemini çöz', '#33489a', '#ffe0a3', 'star'], 'giz-gr': ['Akropolis Işığı', 'Yunanistan’ın ikinci gizemini çöz', '#6b4327', '#ffe0ae', 'daily'], 'giz-it': ['Mavi Saat', 'İtalya’nın ikinci gizemini çöz', '#27427f', '#ffd9a0', 'glow'], nadir: ['Mühürdar', '12 nadir mührün hepsini topla', '#20365e', '#7ff0e6', 'rare'] };
// Görevlerin üçünü de bitirince gelen nadir mühürler
const SEALS = [['Pusula Gülü', 'compass'], ['Kervan', 'map'], ['Fener', 'flame'], ['Göçmen Kuş', 'plane'], ['Kutup Yıldızı', 'star'], ['Eski Harita', 'passport'], ['Defne', 'trophy'], ['Sonsuzluk', 'endless'], ['Mıknatıs Taşı', 'magnet'], ['Göz', 'eye'], ['Şafak', 'daily'], ['Hazine', 'gift']];
// Taş görünümleri: [ad, altın fiyatı ya da kazanma yolu]. Yalnızca görünüştür, oyunu kolaylaştırmaz. Renkleri: css/globix.css [data-skin]
const SKINS = { kum: ['Fildişi', 0], ceviz: ['Ceviz', 250], mermer: ['Mermer', 450], cini: ['Turkuaz Çini', 700], yesim: ['Yeşim', 1000], lav: ['Lav Taşı', 1400], gece: ['Gece Taşı', 2000], altin: ['Altın', 'Bir ülkenin 15 şehrini de altın şehir yap'] };
const LEAGUES = [ // up: çevrimdışı yükselme puanı, keep: ligde kalma puanı
  { name: 'Bronz', col: ['#ffb98a', '#a8521d'], up: 1500, keep: 0, gold: 50 }, { name: 'Gümüş', col: ['#f4f8ff', '#8794bd'], up: 3000, keep: 600, gold: 100, frame: 'gumus' }, { name: 'Altın', col: ['#ffe98a', '#e08a00'], up: 5000, keep: 1200, gold: 200, frame: 'altin' },
  { name: 'Platin', col: ['#b5fbf2', '#159a9f'], up: 7000, keep: 2000, gold: 350, frame: 'platin' }, { name: 'Elmas', col: ['#d5c9ff', '#5b3fe0'], up: Infinity, keep: 3000, gold: 600, frame: 'elmas', title: 'elmas' }];
const QUESTS = {
  uc: { t: 'Üç bulmaca tamamla', need: 3, gold: 40, xp: 60, on: () => true, go: ['menu'] },
  temiz: { t: 'Yardım almadan bir bölüm bitir', need: 1, gold: 35, xp: 50, on: e => e.mode === 'level' && !e.assisted, go: ['world'] },
  yildiz: { t: 'Bir bölümden üç yıldız kazan', need: 1, gold: 40, xp: 50, on: e => e.mode === 'level' && e.stars === 3, go: ['world'] },
  gunluk: { t: 'Günün Resmi’ni bitir', need: 1, gold: 45, xp: 60, on: e => e.mode === 'daily', go: ['daily'] },
  zen: { t: 'Zen Modu’nda bir görsel tamamla', need: 1, gold: 30, xp: 50, on: e => e.mode === 'zen', go: ['zen', { m: 'zen' }] },
  etap: { t: 'Bir maraton etabı bitir', need: 1, gold: 40, xp: 60, on: e => e.mode === 'marathon', go: ['marathon'] },
  rekor: { t: 'Kişisel rekorunu geliştir', need: 1, gold: 45, xp: 60, on: e => e.record, go: ['ranks'] },
  kombo: { t: 'Bir bölümde 4’lü kombo yap', need: 1, gold: 35, xp: 50, on: e => ['level', 'endless'].includes(e.mode) && e.combo >= 4, go: ['world'] },
  hizli: { t: 'Bir bulmacayı 2 dakikanın altında bitir', need: 1, gold: 40, xp: 50, on: e => e.spent > 0 && e.spent < 120 && !['zen', 'endless'].includes(e.mode), go: ['menu'] },
};
const QUEST_MODE = { gunluk: 'daily', etap: 'marathon' };   // bu görevler yalnızca modu açıkken çıkar
const MODE_NAME = { level: 'Bölüm', daily: 'Günün Resmi', endless: 'Rekor Yarışı', duel: 'Düello', code: 'Düello', canli: 'Canlı düello', bot: 'Bilgisayarla düello', marathon: 'Maraton', zen: 'Zen Modu', tour: 'Turnuva', event: 'Etkinlik', meydan: 'Meydan okuma' };

const Meta = {
  fx: [],                                       // sırada bekleyen kutlamalar
  fresh: () => ({ xp: 0, solved: 0, quest: { day: '', ids: [], p: {}, got: [] }, seals: {}, hist: [], fast: 0,
    prof: { title: 'gezgin', frame: 'yok', cover: 'klasik', av: 0, skin: 'kum' }, own: { title: { gezgin: 1 }, frame: { yok: 1 }, cover: { klasik: 1 }, trophy: {}, stamp: {}, skin: { kum: 1 } }, city: {}, rent: '', ch: {}, rk: {}, giz: {}, gvs: null, say: null,
    lig: { tier: 0, week: '', pts: 0, best: 0, log: [] }, mar: {}, tour: {}, ev: {}, drace: {}, tut: {}, pics: {}, bout: {}, zen: { done: {}, song: 0 }, duels: { uid: '', open: {}, friends: {}, log: [], fin: {}, w: 0, l: 0, t: 0 } }),
  // Eski kayıtlara yeni alanları ekler; var olan ilerleme seviyeye sayılır
  fill(S, o) {
    const F = Meta.fresh(); for (const k in F) S[k] = o?.[k] === undefined ? F[k] : F[k] === null || Array.isArray(F[k]) || typeof F[k] !== 'object' ? o[k] : { ...F[k], ...o[k] };
    S.own = { ...F.own, ...o?.own }; for (const k in F.own) S.own[k] = { ...F.own[k], ...S.own[k] };
    if (o && o.solved === undefined) { S.solved = Object.values(S.levels).reduce((s, r) => s + (r.plays || 1), 0) + Object.values(S.dlog).reduce((s, r) => s + r.n, 0); S.xp = Object.keys(S.levels).length * 60 + Object.keys(S.daily).length * 80; const t = Object.values(S.levels).map(r => r.tm).concat(Object.values(S.dlog).map(r => r.t)).filter(Boolean); S.fast = t.length ? Math.min(...t) : 0; store.S = S; Meta.quietly = true; Meta.unlock(); Meta.quietly = false; }
    return S;
  },
  // Seviye n için toplam deneyim: her seviye bir öncekinden 40 puan uzun
  need: n => (n - 1) * 100 + (n - 1) * (n - 2) * 20,
  level(x = store.S.xp) { let n = 1; while (Meta.need(n + 1) <= x) n++; return n; },
  addXp(k) { const S = store.S, a = Meta.level(); S.xp += k; const b = Meta.level(); if (b > a) { const g = (b - a) * 30; S.gold += g; Meta.cheer({ k: 'level', n: b, gold: g }); } return k; },
  // Süren kutlamalar oyun bitiş görüntüsünün üstüne binmesin diye bekletilir
  hold: false,
  cheer(c) { if (Meta.quietly) return; c = { ...c, id: Math.random() }; ['stamp', 'league', 'city', 'gizem'].includes(c.k) ? Meta.fx.unshift(c) : Meta.fx.push(c); },   // tören, kısa bildirimlerin önüne geçer
  give(kind, id, meta) { const O = store.S.own[kind]; if (O[id]) return false; O[id] = meta || store.today(); if (kind !== 'stamp') Meta.cheer({ k: 'item', kind, id, name: Meta.name(kind, id) }); return true; },
  name(kind, id) { return kind === 'title' ? TITLES[id][0] : kind === 'frame' ? FRAMES[id][0] : kind === 'cover' ? Meta.cover(id)[0] : kind === 'skin' ? SKINS[id][0] : id; },
  cover(id) { if (COVERS[id]) return COVERS[id]; const [t, k] = id.split(':'); if (t === 'mar') { const m = THEMES[+k.split('-')[1] - 1]; return [m.name + ' ' + k.split('-')[0], 'Maratonun 30 etabını bitir', m.col[1], m.col[0], 'flame']; } const e = EVENTS.find(e => e.id === k); return e ? [e.name, 'Etkinliği tamamla', e.col[1], e.col[0], 'star'] : COVERS.klasik; },
  lands() { const S = store.S, s = new Set(Object.keys(S.pics).map(id => PIC(id)?.country).filter(Boolean).concat(Object.keys(S.world).map(id => DAILY.find(l => l.id === id)?.country))); if (Object.keys(S.levels).length) for (const c of COUNTRIES) if (store.cleared(c.code)) s.add(c.code); for (const m of Object.values(S.mar)) for (const r of Object.values(m.st || {})) r.c && s.add(r.c); s.delete(undefined); return s; },
  unlock() {
    const S = store.S, lv = Meta.level(), full = COUNTRIES.filter(store.countryDone);
    if (Object.keys(S.levels).length >= 10) Meta.give('title', 'kasif'); if (Meta.lands().size >= 15) Meta.give('title', 'dunya');
    if (full.length && lv >= 20) Meta.give('title', 'usta'); if (lv >= 5) Meta.give('frame', 'yaprak'); if (S.duels.w >= 5) Meta.give('title', 'duellocu');
    if (full.some(c => c.code === 'tr')) Meta.give('cover', 'turkiye'); if (full.some(c => c.code === 'gr')) Meta.give('cover', 'yunanistan'); if (full.some(c => c.code === 'it')) Meta.give('cover', 'italya');
    if (Object.keys(S.seals).length >= SEALS.length) Meta.give('cover', 'nadir');
  },

  // Modu gizli olan bir ödül, kazanılmadıkça listelerde görünmez: ulaşılamayan bir hedef gösterilmez
  ITEM_MODE: { title: { maraton: 'marathon', sampiyon: 'tour', mevsim: 'events', elmas: 'league' }, frame: { gumus: 'league', altin: 'league', platin: 'league', elmas: 'league', maraton: 'marathon', turnuva: 'tour', mevsim: 'events' }, cover: { turnuva: 'tour' } },
  shown(kind, id) { const m = Meta.ITEM_MODE[kind][id] || (id.startsWith('mar:') ? 'marathon' : id.startsWith('ev:') ? 'events' : ''); return !!store.S.own[kind][id] || !m || store.acik(m); },

  // --- görevler ---
  quests() {
    const S = store.S, k = store.today(), open = id => !QUEST_MODE[id] || store.acik(QUEST_MODE[id]), r = Engine.rng(Engine.hash('gorev ' + k)), pick = L => L.splice(r() * L.length | 0, 1)[0];
    if (k > S.quest.day) {      // saat geri alınırsa görevler yenilenmez
      const pool = Object.keys(QUESTS).filter(open), ids = []; while (ids.length < 3) ids.push(pick(pool));
      S.quest = { day: k, ids, p: {}, got: [] }; store.quiet();
    }
    // Modu sonradan gizlenen görev, bitmediyse yapılabilir bir görevle değişir
    const stuck = id => !open(id) && !S.quest.got.includes(id) && !(S.quest.p[id] >= QUESTS[id].need);
    if (S.quest.ids.some(stuck)) { const pool = Object.keys(QUESTS).filter(id => open(id) && !S.quest.ids.includes(id)); S.quest.ids = S.quest.ids.map(id => stuck(id) ? pick(pool) : id); store.quiet(); }
    return S.quest.ids.map(id => { const q = QUESTS[id], n = Math.min(q.need, S.quest.p[id] || 0); return { id, ...q, n, done: n >= q.need, got: S.quest.got.includes(id) }; });
  },
  claim(id) { const S = store.S, q = Meta.quests().find(q => q.id === id); if (!q || !q.done || q.got) return false; S.quest.got.push(id); S.gold += q.gold; Meta.addXp(q.xp); store.save(); return true; },
  sealReady: () => Meta.quests().every(q => q.got) && !store.S.quest.got.includes('all'),
  claimSeal() { if (!Meta.sealReady()) return null; const S = store.S, left = SEALS.map((_, i) => i).filter(i => !S.seals[i]); S.quest.got.push('all'); const i = left.length ? left[Engine.hash(S.quest.day) % left.length] : -1; if (i >= 0) { S.seals[i] = store.today(); Meta.cheer({ k: 'item', kind: 'seal', id: i, name: SEALS[i][0] }); } else S.gold += 150; Meta.unlock(); store.save(); return i; },
  questDots: () => Meta.quests().filter(q => q.done && !q.got).length + (Meta.sealReady() ? 1 : 0),

  // --- her biten bulmaca buradan geçer ---
  done(e) { // e: { mode, title, id, score, stars, spent, used, assisted, record, combo, lost, league }
    const S = store.S, xp = e.lost ? 5 : ({ zen: 30, level: 40, endless: 30, daily: 80, marathon: 60, tour: 70, event: 50, code: 50, duel: 50, canli: 50, bot: 30 }[e.mode] || 30) + (e.stars || 0) * 10;
    S.hist = [{ m: e.mode, n: e.title, s: Math.round(e.score || 0), t: Math.round(e.spent || 0), u: e.used, d: store.today(), ...(e.lost && { x: 1 }) }, ...S.hist].slice(0, 40);
    if (!e.lost) { S.solved += e.count ?? 1; if (e.spent > 0 && !e.assisted && e.mode !== 'endless' && (!S.fast || e.spent < S.fast)) S.fast = Math.round(e.spent); }
    Meta.quests(); if (!e.lost) for (const id of S.quest.ids) if (QUESTS[id].on(e)) S.quest.p[id] = (S.quest.p[id] || 0) + 1;
    const lig = e.league > 0 && store.acik('league') ? League.add(e.league) : 0; Meta.addXp(xp); Meta.unlock(); if (e.first && !CFG.kapali.includes('marathon') && LEVELS.filter(l => store.done(l.id)).length === CFG.maratonAt && !Object.keys(S.mar).some(k => Marathon.count(k))) Meta.cheer({ k: 'mode', name: 'Aylık Maraton açıldı!' }); if (e.record) Meta.cheer({ k: 'record', text: e.recText || 'Yeni kişisel rekor', big: e.score }); store.save(); return { xp, lig };
  },
};

// Haftalık lig. Puan yalnızca rekabetçi modlardaki gelişmeden gelir: aynı sonucu tekrarlamak puan kazandırmaz.
const League = {
  roll() { // hafta değiştiyse geçen haftayı sonuçlandırır
    const L = store.S.lig, w = Cal.monday(); if (L.week >= w) return; if (!L.week) { L.week = w; return store.quiet(); }
    if (L.wait) { const o = L.wait; delete L.wait; League.finish(o.week, o.pts, League.goal(o.tier, o.pts)); }
    if (Net.A && L.joined) { L.wait = { week: L.week, tier: L.tier, pts: L.pts }; Object.assign(L, { week: w, pts: 0, joined: false }); store.quiet(); return Net.settle(); }
    // Sunucu yokken kişisel hedef: puan eşiği. Boş geçen her hafta için en çok bir lig düşülür.
    if (L.pts || store.acik('league')) League.finish(L.week, L.pts, League.goal(L.tier, L.pts)); L.week = w; L.pts = 0; store.save();   // lig gizliyken kimse lig düşmez
  },
  goal: (tier, pts) => pts >= LEAGUES[tier].up ? 1 : pts < LEAGUES[tier].keep ? -1 : 0,
  finish(week, pts, dir, rank, count) {
    const S = store.S, L = S.lig, from = L.tier, to = Math.max(0, Math.min(4, from + dir)), gold = pts > 0 ? LEAGUES[from].gold : 0; L.tier = to; L.best = Math.max(L.best, to); S.gold += gold;
    L.log = [{ week, tier: from, pts, dir: to - from, rank: rank || 0, count: count || 0 }, ...L.log].slice(0, 12); const T = LEAGUES[to];
    if (pts > 0 || to !== from) Meta.cheer({ k: 'league', from, to, pts, gold, rank, count }); if (to > from) { if (T.frame) Meta.give('frame', T.frame); if (T.title) Meta.give('title', T.title); }
  },
  add(k) { League.roll(); const L = store.S.lig; k = Math.round(k); L.pts += k; if (Net.on && Net.A) { L.joined = true; Net.post(League.bid(), { s: L.pts, t: 0, m: 0 }); } return k; },
  bid: (w = store.S.lig.week, t = store.S.lig.tier) => `w_${w}_${t}`,
};

// Haritadaki minyatür şehirler: altınla üç kademede canlanır, canlanan şehir her gün altın biriktirir. Yerleri YOL.cities içinde.
const City = {
  STEP: [['Işıkları yak', 'Sokaklar ve pencereler ışıldar.'], ['Şenlik kur', ''], ['Altın şehir yap', 'Altın kuşak ve havai fişekler gelir.']],
  // Her şehrin şenliği kendine özeldir; sıra YOL.cities ve tools/3b/susler.py ile aynıdır
  FEST: {
    tr: ['Balonlar havalanır, kilimler asılır.', 'Denizli horozu gelir, dokumalar asılır.', 'Nazar boncukları asılır, gevrek arabası gelir.', 'Karagöz perdesi kurulur, teleferik çalışır.', 'Güvercinler uçar, bakır fenerler yanar.', 'Horon kurulur, bordo mavi flamalar asılır.', 'Mahya yanar, vapur Boğaz’a açılır.', 'Portakallar asılır, şemsiyeler açılır.', 'Yamaç paraşütleri uçar, gulet yelken açar.', 'Türk bayrakları ve Atatürk posterleri asılır.', 'Elmalar asılır, fenerli kayıklar gelir.', 'İnce belli bardakta çay demlenir.', 'İsot dizileri asılır, güvercinler uçar.', 'Semazenler döner, turkuaz fenerler yanar.', 'Bayraklar asılır, gelincikler açar.'],
    gr: ['Süslü eşekler gelir, mavi beyaz bayraklar asılır.', 'Deniz feneri yanar, balıkçı kayıkları döner.', 'Değirmenler ışıldar, pelikan limana iner.', 'Evzonlar nöbete durur, baykuş gelir.', 'Sahilde şemsiyeler yükselir.', 'Zeus’un kartalları uçar, kutsal ateş yanar.', 'Çanlar asılır, ağ asansörü çalışır.', 'Meşale yanar, defne dalları asılır.'],
    it: ['Karnaval maskeleri asılır, gondolcular gelir.', 'Kırmızı haçlı bayraklar asılır, fener yanar.', 'Renkli çamaşırlar asılır, fenerli kayıklar gelir.', 'Zambaklı sancaklar asılır, davullar çalar.', 'Nehir boyunda binlerce mum yanar.', 'Mahalle bayrakları asılır, Palio atları gelir.', 'Pizza fırını yanar, kırmızı uğur boynuzları asılır.', 'Limonlar asılır, plaj şemsiyeleri açılır.', 'Boyalı Sicilya arabası gelir, portakallar asılır.', 'Lejyonerler dizilir, meşaleler yanar.', 'Işıktan kapılar kurulur, zeytin dalları asılır.', 'Mağara evlerinde ışık yanar, kerkenezler uçar.', 'Opera gecesi başlar, kırmızı kalpler asılır.', 'Mole ışıldar, film kamerası kurulur.', 'Sarı tramvay gelir, ipek eşarplar asılır.'] },
  desc: (c, i, k) => k === 2 ? City.FEST[c][i] : City.STEP[k - 1][1],
  list: c => YOL.cities(c),
  at: (c, i) => store.S.city[c + ':' + i] || 0,
  open: (c, i) => store.cleared(c) >= City.list(c)[i].no,
  price(c, i) { const k = City.at(c, i), F = CFG.city; return k > 2 ? 0 : Math.round((F.base + i * F.step + Math.max(0, COUNTRIES.findIndex(x => x.code === c)) * F.land) * F.mul[k] / 10) * 10; },
  // Bir kademe canlandırır. Verdiği ödülün adını da döndürür.
  raise(c, i, free) {      // free: ilk şehir 3. bölümün sonunda armağan olarak canlanır
    const S = store.S, p = free ? 0 : City.price(c, i); if (!free && !p || !City.open(c, i) || S.gold < p) return false;
    S.gold -= p; S.city[c + ':' + i] = City.at(c, i) + 1; S.rent ||= store.today();
    const all = City.list(c).map((_, k) => City.at(c, k)); if (all.every(k => k > 0)) Meta.give('title', 'mimar'); if (all.every(k => k > 2)) Meta.give('skin', 'altin');
    Meta.cheer({ k: 'city', c, i, t: City.at(c, i) }); store.save(); return true;
  },
  // Bölüm sonunda gösterilen hedef: hazır şehir, altını eksik şehir, sıradaki şehir ya da bir üst kademe
  goal(c) {
    const L = City.list(c), n = store.cleared(c), g = store.S.gold, of = i => ({ i, name: L[i].name, t: City.at(c, i), p: City.price(c, i), need: City.price(c, i) - g }), I = L.map((_, i) => i);
    if (c === 'tr' && !City.at(c, 0) && !store.done(CFG.city.gift)) return { ...of(0), k: 'gift', left: +CFG.city.gift.split('-')[1] - n };
    const sleep = I.filter(i => City.open(c, i) && !City.at(c, i)); if (sleep.length) { const x = of(sleep.at(-1)); return { ...x, k: x.need > 0 ? 'gold' : 'ready' }; }
    const nx = I.find(i => !City.open(c, i)), left = nx === undefined ? 99 : L[nx].no - n; if (left < 2) return { ...of(nx), k: 'level', left };
    const up = I.filter(i => City.open(c, i) && City.at(c, i) < 3).sort((a, b) => City.price(c, a) - City.price(c, b))[0]; if (up !== undefined) { const x = of(up); return { ...x, k: x.need > 0 ? 'gold' : 'ready' }; }
    return nx === undefined ? null : { ...of(nx), k: 'level', left };
  },
  stars: () => Object.values(store.S.city).reduce((s, k) => s + k, 0),
  daily: () => City.stars() * CFG.city.rent,
  // Biriken gelir. İlk şehir canlandıktan sonraki günden başlar.
  rent() { const r = store.S.rent; if (!r) return 0; const d = Math.round((Cal.parse(store.today()) - Cal.parse(r)) / 864e5); return Math.max(0, Math.min(CFG.city.keep, d)) * City.daily(); },
  claimRent() { const g = City.rent(); if (!g) return 0; store.S.gold += g; store.S.rent = store.today(); store.save(); return g; },
  // Altını yeten, henüz canlanmamış şehirler
  ready: c => City.list(c).map((_, i) => i).filter(i => City.open(c, i) && !City.at(c, i) && store.S.gold >= City.price(c, i)),
};
const Skin = {
  now() { const k = store.S.prof.skin; return SKINS[k] && store.S.own.skin[k] ? k : 'kum'; },
  buy(k) { const S = store.S, p = SKINS[k]?.[1]; if (S.own.skin[k] || typeof p !== 'number' || S.gold < p) return false; S.gold -= p; S.own.skin[k] = store.today(); S.prof.skin = k; store.save(); return true; },
  wear(k) { if (!store.S.own.skin[k]) return false; store.S.prof.skin = k; store.save(); return true; },
};
