// Kodlu düello: sunucu gerekmez. Meydan okuyan oynar, sonucunu taşıyan kodu gönderir; arkadaşı aynı tahtayı oynar ve yanıt kodu yollar.
const Duel = {
  // Oyuncunun kalıcı kodu. Çevrimiçi hesap açılınca da aynı kod kullanılır.
  me() { const D = store.S.duels; if (!D.uid) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; D.uid = [...Array(6)].map(() => A[Math.random() * A.length | 0]).join(''); store.quiet(); } return D.uid; },
  code: () => 'PA-' + Duel.me(),
  clean: s => { const m = String(s).toUpperCase().match(/(?:PA-?)?([A-HJ-NP-Z2-9]{6})$/); return m ? m[1] : ''; },
  pool: () => [...LEVELS.filter(l => store.done(l.id) || l.no <= 5 && l.country !== 'it'), ...DAILY, ...PICS.filter(p => !['t'].includes(p.set) && !p.set.startsWith('ev'))],
  // Benzersiz düello kimliği: zaman + 40 bit rastgele
  newId() { const b = new Uint8Array(5); (globalThis.crypto || { getRandomValues: a => a.forEach((_, i) => { a[i] = Math.random() * 256; }) }).getRandomValues(b); return Date.now().toString(36) + [...b].map(x => x.toString(36).padStart(2, '0')).join(''); },
  create(n, to = '', re = false) { const P = Duel.pool(), id = Duel.newId(), e = { id, lv: P[Math.random() * P.length | 0].id, n, seed: Math.random() * 2 ** 31 | 0, at: store.today(), from: 'me', to, me: null, them: null, ...(re && { re: 1 }) }; e.k = Duel.rules(e); store.S.duels.open[id] = e; store.save(); return e; },
  // Yarışın kuralları kodla taşınır: b hamle hakkı, s süre, h dizilimin özeti. İki oyuncu da bunları kullanır.
  rules(e) { const c = CFG.duel[e.n], g = Modes.game(Modes.make({ mode: 'code', level: PIC(e.lv), n: e.n, mech: [], seed: e.seed, factor: c.factor, limit: c.time })); return { b: g.budget, s: g.time, h: Engine.hash(g.cells.join()) }; },
  def(id) { const e = store.S.duels.open[id]; if (!e || !PIC(e.lv)) return null; const c = CFG.duel[e.n]; return Modes.make({ mode: 'code', key: 'code:' + id, duel: id, level: PIC(e.lv), n: e.n, mech: [], seed: e.seed, factor: c.factor, limit: e.k?.s || c.time, budget: e.k?.b }); },
  mine(d, r) { const e = store.S.duels.open[d.duel]; if (!e || e.me) return; e.me = e.rk ? Room.read(e.rk, Room.pack(e.rk, e.n, r)) : { s: r.s, t: r.t, m: r.m, p: r.p }; if (e.them) Duel.settle(e); },
  verdict: (a, b) => a.s !== b.s ? (a.s > b.s ? 'w' : 'l') : a.p === 100 && a.t !== b.t ? (a.t < b.t ? 'w' : 'l') : 't',
  settle(e) { const D = store.S.duels; if (e.r) return; e.r = Duel.verdict(e.me, e.them); Duel.log({ id: e.id, n: e.them.n, u: e.them.u, lv: e.lv, size: e.n, me: e.me, them: { s: e.them.s, t: e.them.t, m: e.them.m, p: e.them.p }, r: e.r, d: store.today(), seed: e.seed, from: e.from, k: e.k, ...(e.rk && { rk: e.rk }) }); if (e.them.u) D.friends[e.them.u] = { n: e.them.n }; Duel.trim(); },
  log(x) { const D = store.S.duels; if (D.fin[x.id] || D.log.some(o => o.id === x.id)) return; D.fin[x.id] = 1; D.log = [x, ...D.log].slice(0, 40); D[x.r]++; Meta.unlock(); },
  trim() { const O = store.S.duels.open; Object.values(O).filter(e => e.r).sort((a, b) => b.id.localeCompare(a.id)).slice(20).forEach(e => delete O[e.id]); },
  sum: s => Engine.hash('atlas düello ' + s).toString(36).padStart(7, '0'),
  // Kod: kimlik, görsel, boyut, tohum, oyuncu kodu, ad, puan, süre, hamle, yüzde, hamle hakkı, süre sınırı, dizilim özeti, yanıtsa kime, rövanş mı
  pack(e) { const k = e.k || Duel.rules(e), b = new TextEncoder().encode(JSON.stringify([e.id, e.lv, e.n, e.seed, Duel.me(), store.S.name.slice(0, 20), e.me.s, e.me.t, e.me.m, e.me.p, k.b, k.s, k.h, e.from === 'me' ? '' : e.from, e.re ? 1 : 0])), s = btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return `PD2.${s}.${Duel.sum(s)}`; },
  unpack(text) {
    const m = String(text).replace(/\s+/g, '').match(/PD[12]\.([\w-]+)\.([a-z0-9]{7})/); if (!m || Duel.sum(m[1]) !== m[2]) return null;
    try { const [id, lv, n, seed, u, name, s, t, mv, p, b, lim, h, to, re] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); return /^[a-z0-9]{6,30}$/.test(id) && /^[A-Z2-9]{6}$/.test(u) && PIC(lv) && CFG.duel[n] && [seed, s, t, mv, p].every(Number.isFinite) ? { id, lv, n, seed, to: to || '', re: !!re, k: b === undefined ? null : { b, s: lim, h }, them: { u, n: String(name).slice(0, 20) || 'Arkadaşın', s, t, m: mv, p } } : null; } catch { return null; }
  },
  // Yapıştırılan kodu işler. { ok: açılacak düello } ya da { err }
  take(text) {
    const x = Duel.unpack(text), D = store.S.duels; if (!x) return { err: 'Bu kod okunamadı. Mesajın tamamını kopyalayıp yapıştır.' }; if (x.them.u === Duel.me()) return { err: 'Bu senin kendi kodun. Onu arkadaşına gönder.' };
    const bad = Duel.check(x); if (bad) return { err: bad }; let e = D.open[x.id]; if (e?.r || D.fin[x.id] || !e && D.log.some(o => o.id === x.id)) return { err: 'Bu düello zaten sonuçlandı. İlk sonuç geçerli.' };
    if (x.to && x.to !== Duel.me()) return { err: 'Bu yanıt kodu başka bir oyuncunun düellosuna ait.' }; if (!e && x.to) return { err: 'Bu yanıtın ait olduğu düello bu cihazda kayıtlı değil.' };
    if (!e) { e = D.open[x.id] = { id: x.id, lv: x.lv, n: x.n, seed: x.seed, k: x.k || Duel.rules(x), at: store.today(), from: x.them.u, me: null, them: x.them, ...(x.re && { re: 1 }) }; D.friends[x.them.u] ||= { n: x.them.n }; store.save(); return { ok: e }; }
    if (e.them) return { ok: e }; if (!e.me) return { err: 'Önce kendi oyununu bitir, sonra yanıt kodunu yapıştır.' }; if (e.seed !== x.seed || PIC(e.lv) !== PIC(x.lv) || e.n !== x.n) return { err: 'Bu yanıt başka bir tahtaya ait.' };
    e.them = x.them; Duel.settle(e); store.save(); return { ok: e };
  },
  // Koddaki sonuç oyunun kurallarıyla tutarlı mı? Elle değiştirilmiş ya da başka sürümden gelen kodu eler; gerçek hile koruması sunucu ister.
  check(x) {
    const m = x.them, k = Duel.rules(x), b = x.k ? x.k.b : k.b, lim = x.k ? x.k.s : k.s, R = CFG.race, whole = [m.s, m.t, m.m, m.p, b, lim].every(v => Number.isInteger(v) && v >= 0);
    if (x.k && x.k.h !== k.h) return 'Oyunun sürümleri farklı. İkiniz de sayfayı yenileyip yeni bir düello başlatın.';
    const sec = (m.s - R.done - (b - m.m) * R.perMove) / R.perSecond;
    return whole && b > 0 && b < 1000 && lim >= 30 && lim <= 3600 && m.p <= 100 && m.m <= b && m.t <= lim + 1 && (m.p === 100 ? m.m > 0 && Number.isInteger(sec) && Math.abs(lim - m.t - sec) <= 2 : m.s === m.p * 50) ? '' : 'Bu koddaki sonuç oyunun kurallarına uymuyor.';
  },
  accept(id) { const e = store.S.duels.open[id]; if (e) { e.ok = 1; store.save(); } },
  drop(id) { delete store.S.duels.open[id]; delete store.S.runs['code:' + id]; store.save(); },
  unfriend(u) { delete store.S.duels.friends[u]; store.save(); },
  // Biten düellonun kaydı; bitmediyse null. Geçmişteki kayıttan kod yeniden üretilebilir (entry).
  result: e => store.S.duels.log.find(x => x.id === e.id) || null,
  entry: x => ({ ...x, n: x.size, them: { ...x.them, n: x.n, u: x.u } }),
  // Düello sayfasının dört listesi
  lists() {
    const O = Object.values(store.S.duels.open).filter(e => !e.r).sort((a, b) => b.id.localeCompare(a.id)), going = e => e.ok || store.S.runs['code:' + e.id], got = O.filter(e => e.from !== 'me' && !e.me);
    return { inv: got.filter(e => !going(e)), acc: got.filter(going), wait: O.filter(e => e.from === 'me'), done: store.S.duels.log };
  },
  text(e) { const l = PIC(e.lv), res = e.me.p === 100 ? num(e.me.s) + ' puan' : '%' + e.me.p + ' tamamladım'; return (e.from !== 'me' ? `GLOBIX düellosunu oynadım (${l.title}, ${e.n}×${e.n}: ${res}). Yanıt kodumu Düello sayfasına yapıştır:` : `GLOBIX’te ${e.re ? 'rövanş istiyorum' : 'sana meydan okuyorum'}! ${l.title}, ${e.n}×${e.n}: ${res}. Kodu oyundaki Düello sayfasına yapıştır:`) + `\n${Duel.pack(e)}`; },
  add(code, name) { const u = Duel.clean(code), n = name.trim().slice(0, 20); if (!u) return 'Kod PA- ile başlar ve 6 karakterdir.'; if (u === Duel.me()) return 'Bu senin kendi kodun.'; if (!n) return 'Arkadaşının adını da yaz.'; const F = store.S.duels.friends, old = F[u]; F[u] = { n }; store.save(); return old ? n + ' güncellendi.' : n + ' eklendi.'; },
  stats(u) { const L = store.S.duels.log.filter(x => x.u === u), c = r => L.filter(x => x.r === r).length; return { w: c('w'), l: c('l'), t: c('t') }; },
  // Canlı (çevrimiçi) yarışların sonucunu da aynı geçmişe yazar
  sync() { for (const p of Net.pairs || []) if (p.ok && p.race && Net.over(p) && !store.S.duels.log.some(x => x.id === p.race.id)) { const f = m => ({ s: m.t, t: 0, m: m.m, p: m.s === 'done' ? 100 : 0 }); Duel.log({ id: p.race.id, n: Net.who(p.o).name, u: '', lv: p.race.lv, size: p.race.n, me: f(p.mine), them: f(p.theirs), r: { win: 'w', lose: 'l', tie: 't' }[verdict(p)], d: store.today(), on: 1 }); store.quiet(); } },
};

// Kısa kodla düello: 6 haneli kod tahtanın kendisidir (boyut + tohum + sağlama). Kodu giren herkes aynı tahtayı açar, sunucu gerekmez.
// Bitince 8 haneli sonuç kodu (hamle, yüzde, kalan saniye, oyuncu izi, sağlama) karşılaştırılır. Kayıt Duel ile ortaktır.
const Room = {
  A: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', SZ: [4, 5, 6, 3],     // SZ sırası kodun parçasıdır: 4 eski Kolay, 3 yenisi.
  // Düello fotoğrafları dünyanın her yerinden gelir; Kolay'da yalnızca sade olanlar. Liste kodun parçasıdır: değişirse eski kodlar başka fotoğraf açar, bu yüzden İtalya eklenmedi.
  P: {}, pics(n) { return Room.P[n] ||= n === 3 ? SADE.map(k => LEVELS.find(l => l.pic === k) || PIC(k)) : n === 4 ? LEVELS.filter(l => l.no <= 20 && l.country !== 'it') : (r => [...LEVELS.filter(l => l.country !== 'it' && (n > 5 || ZOR[l.id] < 8)), ...DAILY, ...PICS.filter(p => p.set !== 't' && !p.set.startsWith('ev'))].map(l => [r(), l]).sort((a, b) => a[0] - b[0]).map(x => x[1]))(Engine.rng(n)); },
  enc(v, n) { let s = ''; for (; n--; v = Math.floor(v / 32)) s = Room.A[v % 32] + s; return s; }, dec: s => [...s].reduce((v, c) => v * 32 + Room.A.indexOf(c), 0),
  hash: (s, m) => Engine.hash('oda ' + s) % m,
  make(n, seed = Math.random() * 2 ** 23 | 0) { const v = Room.SZ.indexOf(+n) * 2 ** 23 + seed; return Room.enc(v * 32 + Room.hash(v, 32), 6); },
  show: c => c.slice(0, 3) + '-' + c.slice(3),
  parse(c) { const x = Room.dec(c), v = Math.floor(x / 32), n = Room.SZ[Math.floor(v / 2 ** 23)]; if (!n || Room.hash(v, 32) !== x % 32) return null; const L = Room.pics(n); return { n, seed: v % 2 ** 23, lv: L[Room.hash('foto ' + c, L.length)].id }; },
  // Mesajın içinden düello kodunu bulur
  find(t) { const s = String(t).toUpperCase(), K = '([A-HJ-NP-Z2-9]{3})', m = s.match(/#D-([A-HJ-NP-Z2-9]{6})(?![A-Z0-9])/) || s.match(new RegExp('^\\s*' + K + '[-\\s]?' + K + '\\s*$')) || s.match(new RegExp('(?:^|[\\s:])' + K + '-' + K + '(?![-A-Z0-9])')); return m ? m.slice(1).join('') : ''; },
  open(c) { const D = store.S.duels, id = 'oda' + c; if (D.open[id]) return D.open[id]; if (D.fin[id]) return null; const p = Room.parse(c); if (!p) return null; const e = D.open[id] = { id, rk: c, ...p, at: store.today(), from: 'me', to: '', me: null, them: null }; e.k = Duel.rules(e); store.save(); return e; },
  // Yazılanı işler: { id } açılacak düello, { err } ya da null (düello kodu değil)
  take(t) {
    if (/PD\d\.|#m-/i.test(t)) return null;      // uzun kod ya da meydan okuma bağlantısı
    const r = Room.code8(t); if (r) { const e = Object.values(store.S.duels.open).find(e => e.rk && !e.r && Room.read(e.rk, r)); return e ? e.me ? { id: e.id, err: Room.add(e.id, r) } : { err: 'Bu bir sonuç kodu. Önce kendi oyununu bitir.' } : { err: 'Bu sonuç kodunun düellosu bu cihazda yok.' }; }
    if (/^\s*PA-/i.test(t)) return { err: 'Bu oyuncu kodu. Arkadaşından düello kodunu iste ya da aşağıdan arkadaş ekle.' };
    const c = Room.find(t); if (!c) return null; if (!Room.parse(c)) return { err: 'Kod hatalı. Harfleri arkadaşınla bir daha karşılaştır.' };
    if (CANLI && !store.S.duels.open['oda' + c]?.me && !store.S.duels.fin['oda' + c]) return { oda: c };
    const e = Room.open(c); return e ? { id: e.id } : { err: 'Bu kodla oynadınız. Yeni bir kod oluşturun.' };
  },
  code8(t) { const s = String(t).toUpperCase(), K = '([A-HJ-NP-Z2-9]{4})', m = s.match(new RegExp('^\\s*' + K + '[-\\s]?' + K + '\\s*$')) || s.match(new RegExp('[\\s:]' + K + '-' + K + '(?![-A-Z0-9])')); return m ? m[1] + m[2] : ''; },
  left(e, r) { return r.p === 100 ? Math.max(0, Math.round((r.s - CFG.race.done - (e.b - r.m) * CFG.race.perMove) / CFG.race.perSecond)) : 0; },
  rule(c) { return Duel.rules(Room.parse(c)); },
  pack(c, n, r, u = Duel.me()) { const k = Room.rule(c), d = (r.m * 128 + r.p) * 512 + Room.left(k, r), g = Room.hash('kim ' + u, 16), s = Room.enc((d * 16 + g) * 4096 + Room.hash([c, d, g], 4096), 8); return s.slice(0, 4) + '-' + s.slice(4); },
  read(c, t) {
    const s = String(t).replace('-', ''), x = Room.dec(s), h = x % 4096, y = Math.floor(x / 4096), g = y % 16, d = Math.floor(y / 16), sec = d % 512, p = Math.floor(d / 512) % 128, m = Math.floor(d / 65536), k = Room.rule(c), R = CFG.race;
    if (Room.hash([c, d, g], 4096) !== h || p > 100 || m > k.b || sec > k.s || p === 100 && !m) return null; return { s: p === 100 ? R.done + (k.b - m) * R.perMove + sec * R.perSecond : p * 50, t: p === 100 ? k.s - sec : 0, m, p };
  },
  // Arkadaşın sonucunu ekler; sorun varsa yazısını döndürür
  add(id, t) {
    const e = store.S.duels.open[id], s = Room.code8(t); if (!e?.me) return 'Önce kendi oyununu bitir.'; if (e.r) return ''; if (!s) return 'Sonuç kodu 8 harf ya da rakamdır, örneğin ABCD-2345.'; if (s === Room.pack(e.rk, e.n, e.me).replace('-', '')) return 'Bu senin kendi sonuç kodun. Arkadaşınınkini yaz.';
    const r = Room.read(e.rk, s); if (!r) return 'Bu sonuç başka bir düelloya ait ya da yanlış yazıldı.'; e.them = { u: '', n: 'Arkadaşın', ...r }; Duel.settle(e); store.save(); return '';
  },
  invite: e => `GLOBIX’te düello yapalım! ${SIZES[e.n][0]}, ${e.n}×${e.n}. Düello kodu: ${Room.show(e.rk)}\nDokun, aynı tahta açılsın: ${Chal.base()}#d-${e.rk.toLowerCase()}`,
  reply: (e, c) => `GLOBIX düellomuz (${Room.show(e.rk)}): ${e.me.p === 100 ? `${e.me.m} hamlede bitirdim, ${num(e.me.s)} puan` : `%${e.me.p} tamamladım`}. Sonuç kodum: ${c}`,
  boot() { const h = location.hash; if (!/^#d-/i.test(h)) { const x = Live.saved(); return x && !Live.c ? { oda: x.c, host: x.host, bot: x.bot } : null; } try { history.replaceState(null, '', location.pathname + location.search); } catch {} return Room.take(h) || { err: 'Düello bağlantısı eksik ya da bozuk.' }; },
};

// Canlı oda (js/online.js CANLI doluysa): oda/{kod} altında iki oyuncunun durumu (a: kuran, b: gelen) ve her oyunun başlangıcı ile kazananı durur.
// s: 0 hazır, 1 oynuyor, 2 bitirdi, 3 süresi doldu, 4 ayrıldı. Kazananı ilk yazan belirler, sunucu ikinci yazıyı kabul etmez.
const Live = {
  WAIT: 3500, LOOK: 3100, c: '', es: null, d: null, off: 0, ok: false, held: 0, bot: null, SES: 'pa-oda',      // WAIT: 3-2-1, LOOK: resme bakma süresi
  draw() { store.subs.forEach(f => f()); }, url: p => `${CANLI}/oda/${Live.c}${p}.json`, now: () => Date.now() + Live.off,
  // Ekran açıkken odada tutar; oda ve oyun ekranı kapanınca birkaç saniye sonra odadan çıkılır
  hold(c, host, bot) { const b = bot >= 0; if (!c || !CANLI && !b) return () => {}; Live.held++; clearTimeout(Live.bye); if (Live.c !== c) { const old = Live.saved(); Live.stop(); Live.c = c; Live.host = host || b; Live.me = { s: 0, k: 0, m: 0, i: 0, rd: 0, ...(Live.host && { g: 3 }) }; if (b) Bot.sit(bot, old?.c === c && old.d); else { Live.keep(); Live.listen(); } } return () => { Live.held--; clearTimeout(Live.bye); Live.bye = setTimeout(() => Live.held || Live.leave(), Live.bot !== null && !Live.r(0) ? 0 : 2500); }; },
  keep() { try { sessionStorage.setItem(Live.SES, JSON.stringify({ c: Live.c, host: Live.host, t: Date.now(), ...(Live.bot !== null && { bot: Live.bot, d: Live.d }) })); } catch {} },
  saved() { try { const x = JSON.parse(sessionStorage.getItem(Live.SES)); return x && (CANLI || x.bot >= 0) && Date.now() - x.t < 36e5 && Room.parse(x.c) ? x : null; } catch { return null; } },
  leave() { if (!Live.c) return; if (Live.seat && Live.bot === null) { const b = Live.body({ s: 4 }); fetch(Live.url('/' + Live.seat), { method: 'PUT', body: b, keepalive: true }).catch(() => {}); } for (const k in store.S.runs) if (k.startsWith('canli:')) delete store.S.runs[k]; try { sessionStorage.removeItem(Live.SES); } catch {} Live.stop(); store.quiet(); },
  stop() { Live.es?.close(); clearTimeout(Live.re); clearInterval(Live.beat); clearTimeout(Live.wt); Object.assign(Live, { bot: null, c: '', es: null, d: null, ok: false, me: null, want: 0, seat: '', sent: 0, t: 0, dec: -1, st: -1 }); },
  listen() {
    const c = Live.c; Live.es?.close(); const es = Live.es = new EventSource(Live.url('')), take = (ev, merge) => {
      if (Live.c !== c || Live.es !== es) return; const { path, data } = JSON.parse(ev.data), P = path.split('/').filter(Boolean), last = P.pop(); let o = Live.d ||= {};
      if (!last) { if (merge) Object.assign(o, data); else Live.d = data || {}; }
      else { for (const k of P) o = o[k] ||= {}; if (merge) Object.assign(o[last] ||= {}, data); else if (data === null) delete o[last]; else o[last] = data; }
      Live.ok = true; Live.sync(); Live.draw();
    };
    es.addEventListener('put', ev => take(ev)); es.addEventListener('patch', ev => take(ev, 1)); es.onerror = () => { if (Live.c !== c || Live.es !== es) return; Live.ok = false; Live.draw(); if (es.readyState === 2) { clearTimeout(Live.re); Live.re = setTimeout(() => Live.c === c && Live.listen(), 3000); } };
    clearInterval(Live.beat); Live.beat = setInterval(() => { if (!document.hidden) Live.say({}); Live.draw(); }, 8000);
  },
  wake() { if (!Live.c || !CANLI || Live.bot !== null) return; if (document.hidden) { Live.hid = Date.now(); return; } if (!Live.ok || Date.now() - (Live.hid || Date.now()) > 15000) Live.listen(); Live.say({}); },
  // Oturacağım yer: kuran a, gelen b. Gelen, kuran odadaysa oturabilir.
  spot() { const D = Live.d, u = Duel.me(), free = x => !x || x.u === u || x.s === 4 || Live.now() - x.t > 6e5; return Live.host ? (free(D.a) ? 'a' : '') : D.a && D.a.u !== u && free(D.b) ? 'b' : ''; },
  sync() {
    const D = Live.d, u = Duel.me(); if (!Live.host && D.a?.u === u) Live.host = true;          // kendi kodunu yazan kurucudur
    const s = Live.host ? 'a' : 'b', x = D[s], mine = x?.u === u;
    if (mine) { if (!Live.seat) { Live.seat = s; if (x.g) Live.me.g = x.g; if (!Live.me.s && x.s !== 4 && x.i >= Live.me.i) Object.assign(Live.me, { s: x.s, k: x.k, m: x.m, i: x.i }); Live.me.rd = Math.max(Live.me.rd, x.rd || 0); if (x.s === 4) Live.say({}); } if (x.t !== Live.t) { Live.t = x.t; if (Live.sent) Live.off = x.t - Live.sent; } }
    else { if (Live.seat) Live.seat = ''; if (Live.spot()) Live.say({}); }
    const r = Live.rival(), n = Live.next(); if (Live.host && n > 0 && !Live.r(n)?.go && r && r.rd === n && Live.me.rd === n && r.s !== 4) Live.start(n);
  },
  full: () => !!Live.d && !Live.seat && !Live.spot() && !!Live.d.a, empty: () => !!Live.d && !Live.host && !Live.d.a,
  rival: () => Live.d && !Live.full() ? Live.d[Live.host ? 'b' : 'a'] || null : null,
  here: () => { const r = Live.rival(); return !!r && r.s !== 4 && (Live.bot !== null || Live.now() - r.t < 25000); },
  r: i => Live.d?.r?.['g' + i], next() { let i = 0; while (Live.r(i)?.win) i++; return i; },
  games: () => Live.d?.a?.g || 3,
  // Maçın durumu: a ve b'nin aldığı oyunlar; over: maç bitti, kazanan a, b ya da t
  score(upto = Live.next()) { const G = Live.games(); let s = { a: 0, b: 0, n: 0, over: '' }; for (let i = 0; i < upto; i++) { if (s.over) s = { a: 0, b: 0, n: 0, over: '' }; const w = Live.r(i)?.win; if (!w) break; if (w.s !== 't') s[w.s]++; s.n++; if (Math.max(s.a, s.b) > G / 2 || s.n >= G) s.over = s.a > s.b ? 'a' : s.b > s.a ? 'b' : 't'; } return s; },
  // Kod yalnızca ilk oyunu değil bütün maçı belirler: her oyunda başka görsel ve dizilim
  // Kolay düello: oynanacak yeri kalan ilk dizilişin tohumu. Hesap yalnızca koda bağlıdır, iki oyuncuda aynı çıkar.
  tohum(s, n) { const T = Live.th ||= {}, w = CFG.duelEasy[n].warm; if (T[s + n / 10]) return T[s + n / 10]; let x = s; for (let k = 0; k < 40 && !Engine.roomy(Engine.warm(Engine.shuffle(n, Engine.rng(x)), n, w), n); k++) x += 104729; return T[s + n / 10] = x; },
  def(c, i) { const p = Room.parse(c || ''); if (!p) return null; const L = Room.pics(p.n), ez = p.n === 3; if (ez) p.n = Live.size(i); return Modes.make({ mode: 'canli', key: `canli:${c}:${i}`, c, no: i, level: L[(Room.hash('foto ' + c, L.length) + i * 7) % L.length], n: p.n, ez, mech: [], seed: ez ? Live.tohum(p.seed + i * 7919, p.n) : p.seed + i * 7919, factor: 2, warm: ez ? CFG.duelEasy[p.n].warm : 0, limit: ez ? CFG.duelEasy[p.n].time : CFG.duel[p.n].time }); },
  size: i => Live.bot === 0 ? Bot.size(i) : [3, 3, 5, 3, 5][i % 5],      // Kolay düellonun boyları
  // Düello göstergesi: iki oyuncu da 0'dan başlar, son parça gelince 100 olur
  pct(i, g) { const k = Live.c + i + g.n, B = Live.bas?.k === k ? Live.bas : Live.bas = { k, c: Modes.game(Live.def(Live.c, i)).cells }; return Engine.near(g.cells, B.c, g.n); },
  lim: i => Live.def(Live.c, i)?.limit || 0,
  endAt: i => { const go = Live.r(i)?.go; return go ? go - Live.off + Live.WAIT + Live.LOOK + Live.lim(i) * 1000 : 0; },
  body: o => JSON.stringify({ u: Duel.me(), n: String(store.S.name || 'Gezgin').slice(0, 20), av: store.S.prof.av || 0, lv: Meta.level(), ...Live.me, ...o, t: { '.sv': 'timestamp' } }),
  // En son durumu yollar; arka arkaya hamlelerde saniyede bir istekle yetinir
  say(o) { if (Live.bot !== null) return Bot.say(o); if (!CANLI || !Live.c || !Live.me) return; Object.assign(Live.me, o); if (!Live.d) return; Live.want = 1; Live.send(); },
  async send() {
    if (Live.busy || !Live.want || !Live.c) return; const c = Live.c, wait = 800 - (Date.now() - (Live.last || 0)); clearTimeout(Live.wt); if (wait > 0) { Live.wt = setTimeout(Live.send, wait); return; }
    const s = Live.seat || Live.spot(); if (!s) { Live.want = 0; return; } Live.busy = 1; Live.want = 0; Live.last = Live.sent = Date.now(); let ok = 0;
    try { const x = await fetch(Live.url('/' + s), { method: 'PUT', body: Live.body() }); ok = x.ok || x.status === 401 || x.status === 400; } catch {}
    Live.busy = 0; if (Live.want || !ok && Live.c === c) { Live.want = 1; clearTimeout(Live.wt); Live.wt = setTimeout(Live.send, ok ? 300 : 2500); }
  },
  async start(i) { if (Live.bot !== null) return Bot.start(i); if (Live.st === i) return true; Live.st = i; let ok = 0; try { const r = await fetch(Live.url(`/r/g${i}/go`), { method: 'PUT', body: '{".sv":"timestamp"}' }); ok = r.ok || r.status === 401; } catch {} if (!ok) Live.st = -1; return !!ok; },
  // Oyunu bitirir. how: f tamamladı, s süre doldu, q rakip ayrıldı. Bağlantı koparsa yazana kadar yeniden dener.
  async decide(i, how, me, t) {
    if (Live.dec === i) return; Live.dec = i; const c = Live.c, r = Live.rival(), rv = r?.i === i ? r : { k: 0, m: 0 }, my = Live.seat, ot = my === 'a' ? 'b' : 'a', s = how !== 's' || me.k > rv.k ? my : me.k < rv.k ? ot : 't';
    const b = JSON.stringify({ s, y: how, ['k' + my]: me.k, ['m' + my]: me.m, ['k' + ot]: how === 'f' ? Math.min(99, rv.k) : rv.k, ['m' + ot]: rv.m, t: Math.max(0, Math.round(t)) });
    if (Live.bot !== null) return Bot.win(i, JSON.parse(b)); while (Live.c === c && !Live.r(i)?.win) { let x; try { x = await fetch(Live.url(`/r/g${i}/win`), { method: 'PUT', body: b }); } catch {} if (x && !x.ok && x.status !== 401 && x.status < 500) return; await new Promise(f => setTimeout(f, 1500)); }
  },
  // Biten oyunu geçmişe yazar (bir kez)
  record(d, w) {
    if (Live.bot !== null) return Bot.record(d, w); const id = `canli-${d.c}-${d.no}`, D = store.S.duels, r = Live.rival(), a = Live.seat, b = a === 'a' ? 'b' : 'a', f = x => ({ s: w['k' + x], t: w.t, m: w['m' + x], p: w['k' + x] }), res = w.s === 't' ? 't' : w.s === a ? 'w' : 'l'; if (D.fin[id]) return res;
    Duel.log({ id, n: r?.n || 'Arkadaşın', u: r?.u || '', lv: d.level.id, size: d.n, me: f(a), them: f(b), r: res, d: store.today(), live: w.y }); if (r?.u) D.friends[r.u] ||= { n: r.n };
    if (res === 'w') store.S.gold += 10; Meta.done({ mode: 'canli', id: d.level.id, title: d.level.title, score: 0, spent: w.t, used: w['m' + a], lost: res !== 'w' }); store.save(); return res;
  },
};
// Bilgisayar rakip: canlı odanın ikinci koltuğuna oturur, sunucu gerekmez. Bir insan gibi adım adım ilerler; ne zaman biteceği oyunun başında bellidir, oyuncuya göre değişmez.
const Bot = {
  N: { 3: 0, 5: 1, 6: 2 }, NAME: ['Kolay', 'Orta', 'Zor'], PACE: [.95, .8, .72], GOLD: [3, 6, 10],      // PACE: sürenin ortalama ne kadarında bitirir
  // Kolay rakibe karşı ilk 3 oyun 3×3, sonra sade fotoğraflı 5×5 ile dönüşümlü. Boy oyun başlarken yazılır, yenilenince değişmez.
  size(i) { const k = (store.S.duels.bot?.k || 0) + Math.max(0, i - Live.next()); return Live.r(i)?.n || (k < 3 || k % 2 ? 3 : 5); },
  sit(v, d) {
    Object.assign(Live, { bot: v, seat: 'a', ok: true, off: 0 }); Live.d = d || { a: { g: 3 }, b: { u: 'BOT', n: 'Bilgisayar', bot: v, av: 0, lv: 0, s: 0, k: 0, m: 0, i: 0, rd: 0 }, r: {} };
    if (d) { Live.me.g = d.a.g; Live.me.rd = d.a.rd || 0; } Bot.say({}); Live.beat = setInterval(Bot.think, 250); Live.draw();
  },
  say(o) { Object.assign(Live.me, o); const D = Live.d; if (!D) return; D.a = { u: Duel.me(), n: store.S.name, av: store.S.prof.av, lv: Meta.level(), ...Live.me }; if (Live.me.rd > D.b.rd) D.b.rd = Live.me.rd; Live.keep(); },
  start(i) { if (!Live.r(i)) { Live.d.r['g' + i] = { go: Date.now(), n: Bot.size(i) }; Object.assign(Live.d.b, { s: 0, k: 0, m: 0, i }); Live.keep(); Live.draw(); } return true; },
  win(i, w) { const g = Live.r(i); if (!g || g.win) return; g.win = w; Live.keep(); Live.draw(); },
  // Oyunun planı: T bitiş saniyesi, at her hamlesinin anı. Kodla aynı çıkar, sayfa yenilense de değişmez.
  plan(c, i, v, n = Room.parse(c).n, lim = CFG.duel[n].time) { const r = Engine.rng(Engine.hash(`bot ${c} ${i}`)), T = lim * Bot.PACE[v] * (.86 + r() * .28), M = Math.round(n * n * (1.1 + r() * .4)), w = [...Array(M)].map((_, j) => (1.5 - j / M) * (.4 + r() * 1.2)), sum = w.reduce((a, b) => a + b, 0); let x = 0; return { T, at: w.map(y => (x += y) / sum * T) }; },
  think() {
    const i = Live.next(), g = Live.r(i), b = Live.d?.b; if (!g || g.win) return; const t = (Date.now() - g.go - Live.WAIT - Live.LOOK) / 1000; if (t < 0) return;
    const lim = Live.lim(i), P = Bot.P?.k === Live.c + i ? Bot.P : Bot.P = { k: Live.c + i, ...Bot.plan(Live.c, i, Live.bot, Live.bot ? undefined : Bot.size(i), lim) }, m = P.at.filter(x => x <= Math.min(t, lim)).length, k = Math.min(99, Math.floor((m / P.at.length) ** 1.15 * 100)), s = t >= lim ? 3 : 1;
    if (t >= P.T && P.T < lim) { Object.assign(b, { s: 2, k: 100, m: P.at.length }); return Bot.win(i, { s: 'b', y: 'f', ka: Math.min(99, Live.me.k), kb: 100, ma: Live.me.m, mb: P.at.length, t: Math.round(P.T) }); }
    if (b.m !== m || b.s !== s) { Object.assign(b, { s, k, m, i }); Live.draw(); }
  },
  // Arkadaş düellolarından ayrı sayılır, geçmiş listesine girmez
  record(d, w) {
    const S = store.S, id = d.c + d.no, B = S.duels.bot ||= { w: 0, l: 0, t: 0 }, res = w.s === 't' ? 't' : w.s === 'a' ? 'w' : 'l'; if (B.last === id) return res; B.last = id; B[res]++; if (!Live.bot) B.k = (B.k || 0) + 1; if (res === 'w') S.gold += Bot.GOLD[Live.bot];
    Meta.done({ mode: 'bot', id: d.level.id, title: d.level.title, score: 0, spent: w.t, used: w.ma, lost: res !== 'w' }); store.save(); return res;
  },
};
if (globalThis.document) { document.addEventListener('visibilitychange', () => Live.wake()); addEventListener('online', () => Live.wake()); }

// Bağlantıyla meydan okuma: bir bölümü bitiren oyuncu, aynı tahtayı açan bir bağlantı gönderir. Az hamle kazanır, eşitse az süre.
// Sunucu gerekmez; sonuç bağlantının içindedir. Biçim: #m-<bölüm>-<tohum>-<hak>-<hamle>-<süre>-<bayrak>-<özet>-<oyuncu>-<ad>-<sağlama>
const Chal = {
  base() { const L = globalThis.location; return L && /^https?:$/.test(L.protocol) && !/claude/.test(L.hostname) && window.self === window.top ? L.origin + L.pathname : CFG.page; },
  level: k => LEVELS.find(l => l.id === String(k).split('-').slice(0, 2).join('-')),
  key: (l, seed) => l.id + '-' + (seed >>> 0).toString(36),
  // Tohumun 2^32 üstü tahtayı anlatır: boy × 16 + hazır pay. Eski bağlantılarda boştur, onlar eski boy ve kurallarla açılır.
  pack: (seed, n, w, c) => (seed >>> 0) + (128 + n * 16 + (w || (c === 'gr' ? 12 : 11))) * 2 ** 32,      // 128: V5.2 kuralları; pay 11: hazır pay yok, V6.5 kuralları; 12: 26 bölümlü Yunanistan
  tile(l, seed, b) { const c = Math.floor(seed / 2 ** 32), v = c % 16, gr = l.country === 'gr', z = gr && v < 12 ? +Special.Z65[l.no - 1] : ZOR[l.id], r = v > 11 || !gr ? l.r : v > 10 ? 30 + l.no * .6 : l.no; return Modes.make({ mode: 'meydan', key: 'meydan:' + Chal.key(l, seed), ch: Chal.key(l, seed), level: l, n: c ? c >> 4 & 7 : CFG.was(l.no), warm: c % 16 > 10 ? 0 : c % 16, mech: c > 127 ? v > 11 ? Special.of(l) : v > 10 ? Special.o65(l) : Special.o64(l) : c ? Special.o51(l) : Special.was(l), seed, factor: c ? CFG.moveFactor(r, z, c >> 4 & 7) * (c > 127 ? 1 : .8) : 1.68, budget: b, limit: null }); },
  def(k) { const e = store.S.ch[k], l = Chal.level(k); return e && l ? Chal.tile(l, e.seed, e.b) : null; },
  okSeed(s) { const c = Math.floor(s / 2 ** 32), n = c >> 4 & 7; return Number.isSafeInteger(s) && c < 256 && (!c || n > 2 && n < 7 && c % 16 <= (c > 127 ? 12 : 10)); },
  sign: g => (Engine.hash([g.cells, g.rot, g.miss?.ok, g.locks?.map(x => x.v)].join('|')) % 46656).toString(36),
  sum: s => (Engine.hash('meydan ' + s) % 1679616).toString(36).padStart(4, '0'),
  name: { to: s => BigInt('0x' + [...new TextEncoder().encode(s)].map(x => x.toString(16).padStart(2, '0')).join('')).toString(36), from: s => { let v = 0n; for (const c of s) v = v * 36n + BigInt(parseInt(c, 36)); let h = v.toString(16); if (h.length % 2) h = '0' + h; return new TextDecoder().decode(Uint8Array.from(h.match(/../g), x => parseInt(x, 16))); } },
  link(k) {
    const e = store.S.ch[k], l = Chal.level(k), m = e.me, x = n => Math.round(n).toString(36), g = Modes.game(Chal.tile(l, e.seed, e.b));
    const s = ['m', l.country + l.no, x(e.seed), x(e.b), x(m.mv), x(m.tm), x(m.a * 2 + (m.j ? 1 : 0)), Chal.sign(g), Duel.me().toLowerCase(), Chal.name.to((store.S.name || 'Gezgin').trim().slice(0, 20) || 'Gezgin')].join('-');
    return Chal.base() + '#' + s + '-' + Chal.sum(s);
  },
  parse(text) {
    const m = String(text).toLowerCase().match(/(?:^|[^a-z0-9])(m-([a-z]{2})(\d{1,2})((?:-[a-z0-9]{1,48}){8}))-([a-z0-9]{4})(?![a-z0-9])/); if (!m) return null; if (Chal.sum(m[1]) !== m[5]) return { err: 'Bağlantı eksik ya da bozuk. Arkadaşından yeniden göndermesini iste.' };
    try {
      const [sd, b, mv, tm, fl, sg, u, nm] = m[4].slice(1).split('-'), n = s => parseInt(s, 36), l = LEVELS.find(l => l.id === m[2] + '-' + m[3]), x = { l, seed: n(sd), b: n(b), u: u.toUpperCase(), n: Chal.name.from(nm).replace(/[\u0000-\u001f\u007f\ufffd]/g, '').trim().slice(0, 20) || 'Arkadaşın', r: { mv: n(mv), tm: n(tm), a: Math.max(1, n(fl) >> 1), j: n(fl) & 1 } };
      if (!l && m[2] === 'gr') return { err: 'Yunanistan yenilendi, bu bölüm artık yok. Arkadaşından yeni bir meydan okuma iste.' };
      if (!l || !Chal.okSeed(x.seed) || !/^[A-Z2-9]{6}$/.test(x.u) || x.r.mv < 1 || x.r.mv > 500 || x.r.tm > 86400 || x.r.a > 999) return { err: 'Bu meydan okuma açılamadı.' };
      const low = Modes.game({ ...Chal.tile(l, x.seed), budget: 0 }); if (Chal.sign(low) !== sg) return { err: 'Oyunun sürümleri farklı. İkiniz de sayfayı yenileyip yeni bir meydan okuma başlatın.' };
      if (x.b < low.budget || x.b > low.budget * 2.6 + CFG.help.least) return { err: 'Bu meydan okuma açılamadı.' }; return x;
    } catch { return { err: 'Bu meydan okuma açılamadı.' }; }
  },
  // Kazanılan bölümü meydan okumaya çevirir
  from(l, r, o) { const k = Chal.key(l, o.seed), C = store.S.ch; if (!C[k]) { C[k] = { seed: o.seed, b: o.b, at: store.today(), t: Date.now(), n: 1, me: { mv: r.used, tm: r.spent, a: 1, j: r.assisted ? 1 : 0 }, them: {} }; Chal.trim(); store.save(); } return k; },
  // Gelen bağlantı: { k } açılacak kayıt ya da { err }
  take(text) {
    const x = Chal.parse(text); if (!x || x.err) return x; const k = Chal.key(x.l, x.seed), C = store.S.ch; if (x.u === Duel.me()) return C[k] ? { k, own: 1 } : { err: 'Bu senin kendi bağlantın. Onu arkadaşına gönder.' };
    const e = C[k] ||= { seed: x.seed, b: x.b, at: store.today(), t: Date.now(), n: 0, me: null, them: {} }, o = e.them[x.u]; if (!o || Chal.cmp(x.r, o) < 0) e.them[x.u] = { ...x.r, n: x.n }; else o.n = x.n;
    e.t = Date.now(); Chal.trim(); store.save(); return { k };
  },
  cmp: (a, b) => a.mv - b.mv || a.tm - b.tm,
  // Sıralı sonuçlar; bitirmeyen en sonda
  table: e => [...(e.me ? [{ ...e.me, me: 1, n: 'Sen' }] : []), ...Object.values(e.them)].sort((a, b) => Chal.cmp(a, b) || (a.me ? -1 : 1)),
  top: e => Object.values(e.them).sort(Chal.cmp)[0],
  verdict(e) { const t = Chal.top(e); if (!t || !e.me) return ''; const c = Chal.cmp(e.me, t); return c < 0 ? 'w' : c > 0 ? 'l' : 't'; },
  // Biten oyun: ilk denemeden sonra daha iyi sonuç kalır, kaçıncı denemede geldiği de yazılır
  mine(k, r, won) {
    const S = store.S, e = S.ch[k]; if (!e) return 0; e.n++; e.t = Date.now(); if (!won) return 0; const m = { mv: r.m, tm: r.t, a: e.n, j: 0 }, first = !e.me; if (first || Chal.cmp(m, e.me) < 0) e.me = m;
    if (!first) return 0; e.w = store.today(); return Object.values(S.ch).filter(x => x.w === e.w).length <= CFG.chal.perDay ? CFG.chal.gold : 0;
  },
  trim() { const C = store.S.ch; Object.entries(C).reverse().sort((a, b) => b[1].t - a[1].t).slice(CFG.chal.keep).forEach(([k]) => Chal.drop(k)); },
  drop(k) { delete store.S.ch[k]; delete store.S.runs['meydan:' + k]; },
  clean(e, k) { const N = (...a) => a.every(v => Number.isFinite(v) && v >= 0), R = m => m && N(m.mv, m.tm, m.a); return !!Chal.level(k) && e && N(e.seed, e.b, e.n, e.t) && Chal.okSeed(e.seed) && (e.me === null || R(e.me)) && e.them && Object.values(e.them).every(m => R(m) && typeof m.n === 'string'); },
  card(k) {
    const e = store.S.ch[k], l = Chal.level(k), N = Chal.tile(l, e.seed).n, hide = Special.of(l).includes('blind'), t = hide ? 'Gizli görsel' : l.title, mv = e.me.mv, o = Chal.top(e), v = Chal.verdict(e), a = `GLOBIX’te ${hide ? 'gizli görseli' : l.title + ' yapbozunu'} ${mv} hamlede tamamladım${e.me.j ? ' (ek hakla)' : ''}.`;
    return { mode: 'level', level: l, hide, ch: k, head: 'Meydan okuma', title: t, big: num(mv), unit: 'hamlede tamamladım', facts: [[mmss(e.me.tm), 'süre'], [`${N}×${N}`, 'boyut'], e.me.j ? ['Ek hakla', 'çözüm'] : ['Ek haksız', 'çözüm']], ask: 'Rekorumu geçebilir misin?', text: v === 'w' ? `${a} ${o.n} ${o.mv} hamlede kalmıştı. Sen rekorumu geçebilir misin?` : v ? `${a} ${v === 't' ? 'Berabere kaldık!' : 'Bu sefer sen kazandın.'} Rövanşa var mısın?` : `${a} Sen rekorumu geçebilir misin?` };
  },
  // Adres çubuğundan gelen meydan okumayı bir kez okur, sonra adresi temizler
  boot() { let h = ''; try { h = decodeURIComponent(location.hash); } catch {} if (!/^#m-/.test(h)) return null; try { history.replaceState(null, '', location.pathname + location.search); } catch {} return Chal.take(h) || { err: 'Bağlantı eksik ya da bozuk. Arkadaşından yeniden göndermesini iste.' }; },
};

// Günün Resmi'nin paylaşımı. Bağlantıda yalnızca gün, hamle ve süre vardır: #g-<yyyyaagg>-<hamle>-<saniye>-<sağlama>. Ad ve kod taşımaz.
const Gun = {
  ad: k => new Date(k + 'T12:00').toLocaleDateString(LOC(), { day: 'numeric', month: 'long' }),
  link(k, r) { const s = ['g', k.replace(/-/g, ''), r.m, r.t].join('-'); return Chal.base() + '#' + s + '-' + Chal.sum(s); },
  parse(h) {
    const m = String(h).toLowerCase().match(/^#?(g-(\d{4})(\d\d)(\d\d)-(\d{1,3})-(\d{1,4}))-([a-z0-9]{4})$/); if (!m || Chal.sum(m[1]) !== m[7]) return null;
    const d = `${m[2]}-${m[3]}-${m[4]}`, x = new Date(d + 'T12:00'); return +m[5] > 0 && d >= CFG.daily.from && d <= store.today() && x.getDate() === +m[4] ? { d, m: +m[5], t: +m[6] } : null;
  },
  // Adres çubuğundaki bağlantı: { day } hemen oynanacak gün ya da { err }
  boot() {
    const h = location.hash; if (!/^#g-/i.test(h)) return null; try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    const x = Gun.parse(h); if (!x) return { err: 'Bağlantı eksik ya da bozuk. Bugünün resmini oynayabilirsin.' };
    const o = store.S.drace[x.d]; if (!o || o.m !== x.m || o.t !== x.t) { store.S.gvs = x; store.quiet(); } return { day: x.d };
  },
  vs: k => store.S.gvs?.d === k ? store.S.gvs : null,
  // Az hamle kazanır, eşitse az süre
  cmp: (r, v) => r.m - v.m || r.t - v.t,
  card: (k, l, r) => ({ mode: 'daily', level: l, link: Gun.link(k, r), head: 'Günün Resmi', title: l.title, big: num(r.m), unit: 'hamle', facts: [[mmss(r.t), 'süre'], [`${CFG.daily.size}×${CFG.daily.size}`, 'boyut'], [Gun.ad(k), 'gün']], ask: 'Geçebilir misin?', text: `GLOBIX, ${Gun.ad(k)}: ${r.m} hamle, ${mmss(r.t)}. Geçebilir misin?` }),
};
