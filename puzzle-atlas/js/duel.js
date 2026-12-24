// Kodlu düello: sunucu gerekmez. Meydan okuyan oynar, sonucunu taşıyan kodu gönderir; arkadaşı aynı tahtayı oynar ve yanıt kodu yollar.
const Duel = {
  // Oyuncunun kalıcı kodu. Çevrimiçi hesap açılınca da aynı kod kullanılır.
  me() { const D = store.S.duels; if (!D.uid) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; D.uid = [...Array(6)].map(() => A[Math.random() * A.length | 0]).join(''); store.quiet(); } return D.uid; },
  code: () => 'PA-' + Duel.me(),
  clean: s => { const m = String(s).toUpperCase().match(/(?:PA-?)?([A-HJ-NP-Z2-9]{6})$/); return m ? m[1] : ''; },
  pool: () => [...LEVELS.filter(l => store.done(l.id) || l.no <= 5), ...DAILY, ...PICS.filter(p => !['t'].includes(p.set) && !p.set.startsWith('ev'))],
  // Benzersiz düello kimliği: zaman + 40 bit rastgele
  newId() { const b = new Uint8Array(5); (globalThis.crypto || { getRandomValues: a => a.forEach((_, i) => { a[i] = Math.random() * 256; }) }).getRandomValues(b); return Date.now().toString(36) + [...b].map(x => x.toString(36).padStart(2, '0')).join(''); },
  create(n, to = '', re = false) { const P = Duel.pool(), id = Duel.newId(), e = { id, lv: P[Math.random() * P.length | 0].id, n, seed: Math.random() * 2 ** 31 | 0, at: store.today(), from: 'me', to, me: null, them: null, ...(re && { re: 1 }) }; e.k = Duel.rules(e); store.S.duels.open[id] = e; store.save(); return e; },
  // Yarışın kuralları kodla taşınır: b hamle hakkı, s süre, h dizilimin özeti. İki oyuncu da bunları kullanır.
  rules(e) { const c = CFG.duel[e.n], g = Modes.game(Modes.make({ mode: 'code', level: PIC(e.lv), n: e.n, mech: [], seed: e.seed, factor: c.factor, limit: c.time })); return { b: g.budget, s: g.time, h: Engine.hash(g.cells.join()) }; },
  def(id) { const e = store.S.duels.open[id]; if (!e || !PIC(e.lv)) return null; const c = CFG.duel[e.n]; return Modes.make({ mode: 'code', key: 'code:' + id, duel: id, level: PIC(e.lv), n: e.n, mech: [], seed: e.seed, factor: c.factor, limit: e.k?.s || c.time, budget: e.k?.b }); },
  mine(d, r) { const e = store.S.duels.open[d.duel]; if (!e || e.me) return; e.me = e.rk ? Room.read(e.rk, Room.pack(e.rk, e.n, r)) : { s: r.s, t: r.t, m: r.m, p: r.p }; if (e.them) Duel.settle(e); if (e.rk && Live.c === e.rk) Live.say(Live.end(e)); },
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
  A: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', SZ: [4, 5, 6], LV: { 4: [1, 20], 5: [15, 40], 6: [31, 50] },     // görselin zorluğu da seçimle artar
  enc(v, n) { let s = ''; for (; n--; v = Math.floor(v / 32)) s = Room.A[v % 32] + s; return s; }, dec: s => [...s].reduce((v, c) => v * 32 + Room.A.indexOf(c), 0),
  hash: (s, m) => Engine.hash('oda ' + s) % m,
  make(n, seed = Math.random() * 2 ** 23 | 0) { const v = Room.SZ.indexOf(+n) * 2 ** 23 + seed; return Room.enc(v * 32 + Room.hash(v, 32), 6); },
  show: c => c.slice(0, 3) + '-' + c.slice(3),
  parse(c) { const x = Room.dec(c), v = Math.floor(x / 32), n = Room.SZ[Math.floor(v / 2 ** 23)]; if (!n || Room.hash(v, 32) !== x % 32) return null; const [a, b] = Room.LV[n], L = LEVELS.filter(l => l.no >= a && l.no <= b); return { n, seed: v % 2 ** 23, lv: L[Room.hash('foto ' + c, L.length)].id }; },
  // Mesajın içinden düello kodunu bulur
  find(t) { const s = String(t).toUpperCase(), K = '([A-HJ-NP-Z2-9]{3})', m = s.match(/#D-([A-HJ-NP-Z2-9]{6})(?![A-Z0-9])/) || s.match(new RegExp('^\\s*' + K + '[-\\s]?' + K + '\\s*$')) || s.match(new RegExp('(?:^|[\\s:])' + K + '-' + K + '(?![-A-Z0-9])')); return m ? m.slice(1).join('') : ''; },
  open(c) { const D = store.S.duels, id = 'oda' + c; if (D.open[id]) return D.open[id]; if (D.fin[id]) return null; const p = Room.parse(c); if (!p) return null; const e = D.open[id] = { id, rk: c, ...p, at: store.today(), from: 'me', to: '', me: null, them: null }; e.k = Duel.rules(e); store.save(); return e; },
  // Yazılanı işler: { id } açılacak düello, { err } ya da null (düello kodu değil)
  take(t) {
    if (/PD\d\.|#m-/i.test(t)) return null;      // uzun kod ya da meydan okuma bağlantısı
    const r = Room.code8(t); if (r) { const e = Object.values(store.S.duels.open).find(e => e.rk && !e.r && Room.read(e.rk, r)); return e ? e.me ? { id: e.id, err: Room.add(e.id, r) } : { err: 'Bu bir sonuç kodu. Önce kendi oyununu bitir.' } : { err: 'Bu sonuç kodunun düellosu bu cihazda yok.' }; }
    if (/^\s*PA-/i.test(t)) return { err: 'Bu oyuncu kodu. Arkadaşından düello kodunu iste ya da aşağıdan arkadaş ekle.' };
    const c = Room.find(t); if (!c) return null; if (!Room.parse(c)) return { err: 'Kod hatalı. Harfleri arkadaşınla bir daha karşılaştır.' };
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
  add(id, t, who) {
    const e = store.S.duels.open[id], s = Room.code8(t); if (!e?.me) return 'Önce kendi oyununu bitir.'; if (e.r) return ''; if (!s) return 'Sonuç kodu 8 harf ya da rakamdır, örneğin ABCD-2345.'; if (!who && s === Room.pack(e.rk, e.n, e.me).replace('-', '')) return 'Bu senin kendi sonuç kodun. Arkadaşınınkini yaz.';
    const r = Room.read(e.rk, s); if (!r) return 'Bu sonuç başka bir düelloya ait ya da yanlış yazıldı.'; e.them = { u: '', n: String(who || '').trim().slice(0, 20) || 'Arkadaşın', ...r }; Duel.settle(e); store.save(); return '';
  },
  invite: e => `GLOBIX’te düello yapalım! ${SIZES[e.n][0]}, ${e.n}×${e.n}. Düello kodu: ${Room.show(e.rk)}\nDokun, aynı tahta açılsın: ${Chal.base()}#d-${e.rk.toLowerCase()}`,
  reply: (e, c) => `GLOBIX düellomuz (${Room.show(e.rk)}): ${e.me.p === 100 ? `${e.me.m} hamlede bitirdim, ${num(e.me.s)} puan` : `%${e.me.p} tamamladım`}. Sonuç kodum: ${c}`,
  boot() { const h = location.hash; if (!/^#d-/i.test(h)) return null; try { history.replaceState(null, '', location.pathname + location.search); } catch {} return Room.take(h) || { err: 'Düello bağlantısı eksik ya da bozuk.' }; },
};

// Kodla düellonun canlı yanı (js/online.js CANLI doluysa): oda/{kod}/{a|b} iki oyuncunun durumu, oda/{kod}/go ortak başlangıç anı.
// Bağlantı yoksa düello sonuç kodlarıyla aynen sürer.
const Live = {
  on: () => !!CANLI, c: '', es: null, d: null, off: 0, ok: false, me: null, want: null, busy: 0, last: 0, held: 0,
  draw() { store.subs.forEach(f => f()); }, url: p => `${CANLI}/oda/${Live.c}${p}.json`, now: () => Date.now() + Live.off,
  // Ekran açıkken odaya bağlı tutar; son ekran kapanınca bağlantı birkaç saniye sonra bırakılır
  hold(e) { if (!CANLI || !e?.rk || e.r) return () => {}; Live.held++; clearTimeout(Live.bye); if (Live.c !== e.rk) { Live.stop(); Live.c = e.rk; Live.id = e.id; Live.listen(); } return () => { Live.held--; clearTimeout(Live.bye); Live.bye = setTimeout(() => Live.held || Live.stop(), 2500); }; },
  stop() { Live.es?.close(); clearTimeout(Live.re); clearInterval(Live.beat); clearTimeout(Live.wt); Object.assign(Live, { c: '', es: null, d: null, ok: false, me: null, want: null, seat: '', sent: 0, t: 0 }); },
  listen() {
    const c = Live.c, es = Live.es = new EventSource(Live.url('')), take = (ev, merge) => {
      if (Live.c !== c) return; const { path, data } = JSON.parse(ev.data), P = path.split('/').filter(Boolean), last = P.pop(); let o = Live.d ||= {};
      if (!last) { if (merge) Object.assign(o, data); else Live.d = data || {}; }
      else { for (const k of P) o = o[k] ||= {}; if (merge) Object.assign(o[last] ||= {}, data); else if (data === null) delete o[last]; else o[last] = data; }
      Live.ok = true; Live.sync(); Live.draw();
    };
    es.addEventListener('put', ev => take(ev)); es.addEventListener('patch', ev => take(ev, 1)); es.onerror = () => { if (Live.c !== c) return; Live.ok = false; Live.draw(); if (es.readyState === 2) { clearTimeout(Live.re); Live.re = setTimeout(() => Live.c === c && Live.listen(), 4000); } };
    clearInterval(Live.beat); Live.beat = setInterval(() => { if (Live.entry() && !Live.entry().me && !document.hidden) Live.say({}); }, 8000);
  },
  entry: () => store.S.duels.open[Live.id],
  sync() { // odaya otur, rakibin sonucu geldiyse karşılaştır
    const u = Duel.me(), D = Live.d, e = Live.entry(); if (!e) return; const s = ['a', 'b'].find(s => D[s]?.u === u);
    if (s) { Live.seat = s; if (D[s].t && D[s].t !== Live.t) { Live.t = D[s].t; if (Live.sent) Live.off = D[s].t - Live.sent; } }
    if (!s || e.me && !D[s].r) Live.say(e.me ? Live.end(e) : {});
    const r = Live.rival(); if (r?.r && e.me && !e.r) { if (!Room.add(e.id, r.r, r.n)) { Sound.play(e.r === 'w' ? 'record' : 'drop'); Live.draw(); } }
  },
  full: () => !!Live.d?.a && !!Live.d?.b && !['a', 'b'].some(s => Live.d[s].u === Duel.me()),
  rival: () => { const D = Live.d; return D && !Live.full() ? ['a', 'b'].map(s => D[s]).find(x => x && x.u !== Duel.me()) || null : null; },
  here: () => { const r = Live.rival(); return !!r && r.s === 0 && Live.now() - r.t < 25000; },
  end: e => ({ s: 2, k: e.me.p, m: e.me.m, r: Room.pack(e.rk, e.n, e.me).replace('-', '') }),
  // En son durumu yollar; arka arkaya hamlelerde saniyede bir istekle yetinir
  say(o) { if (!CANLI || !Live.c || !Live.d || Live.full()) return; Live.me = { s: 0, k: 0, m: 0, ...Live.me, ...o }; Live.want = 1; Live.send(); },
  async send() {
    if (Live.busy || !Live.want) return; const c = Live.c, wait = 900 - (Date.now() - Live.last); clearTimeout(Live.wt); if (wait > 0 && !Live.me.r) { Live.wt = setTimeout(Live.send, wait); return; }
    const D = Live.d || {}, u = Duel.me(), s = ['a', 'b'].find(s => D[s]?.u === u) || ['a', 'b'].find(s => !D[s]); if (!s || D[s]?.r) { Live.want = null; return; }
    Live.busy = 1; Live.want = null; Live.last = Live.sent = Date.now(); let ok = 0;
    try { const x = await fetch(Live.url('/' + s), { method: 'PUT', body: JSON.stringify({ u, n: String(store.S.name || 'Gezgin').slice(0, 20), ...Live.me, t: { '.sv': 'timestamp' } }) }); ok = x.ok || x.status === 400 || x.status === 401 && D[s]; } catch {}
    Live.busy = 0; if (Live.c === c && (!ok || Live.want)) { Live.want = 1; clearTimeout(Live.wt); Live.wt = setTimeout(Live.send, ok ? 900 : 2500); }
  },
  // Ortak başlangıç: ilk dokunanın yazdığı an geçerli olur, iki taraf da ondan 3,5 saniye sonra başlar
  async go() { try { const r = await fetch(Live.url('/go'), { method: 'PUT', body: '{".sv":"timestamp"}' }); return r.ok || r.status === 401; } catch { return false; } },
  left: () => Live.d?.go ? Live.d.go + 3500 - Live.now() : null,
};

// Bağlantıyla meydan okuma: bir bölümü bitiren oyuncu, aynı tahtayı açan bir bağlantı gönderir. Az hamle kazanır, eşitse az süre.
// Sunucu gerekmez; sonuç bağlantının içindedir. Biçim: #m-<bölüm>-<tohum>-<hak>-<hamle>-<süre>-<bayrak>-<özet>-<oyuncu>-<ad>-<sağlama>
const Chal = {
  base() { const L = globalThis.location; return L && /^https?:$/.test(L.protocol) && !/claude/.test(L.hostname) && window.self === window.top ? L.origin + L.pathname : CFG.page; },
  level: k => LEVELS.find(l => l.id === String(k).split('-').slice(0, 2).join('-')),
  key: (l, seed) => l.id + '-' + (seed >>> 0).toString(36),
  tile(l, seed, b) { return Modes.make({ mode: 'meydan', key: 'meydan:' + Chal.key(l, seed), ch: Chal.key(l, seed), level: l, n: l.n, mech: Special.of(l), seed, factor: CFG.moveFactor(l.no, ZOR[l.id]), budget: b, limit: null }); },
  def(k) { const e = store.S.ch[k], l = Chal.level(k); return e && l ? Chal.tile(l, e.seed, e.b) : null; },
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
      if (!l || x.seed >= 2 ** 32 || !/^[A-Z2-9]{6}$/.test(x.u) || x.r.mv < 1 || x.r.mv > 500 || x.r.tm > 86400 || x.r.a > 999) return { err: 'Bu meydan okuma açılamadı.' };
      const low = Modes.game({ ...Chal.tile(l, x.seed), budget: 0 }); if (Chal.sign(low) !== sg) return { err: 'Oyunun sürümleri farklı. İkiniz de sayfayı yenileyip yeni bir meydan okuma başlatın.' };
      if (x.b < low.budget || x.b > low.budget * 2 + CFG.help.least) return { err: 'Bu meydan okuma açılamadı.' }; return x;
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
  clean(e, k) { const N = (...a) => a.every(v => Number.isFinite(v) && v >= 0), R = m => m && N(m.mv, m.tm, m.a); return !!Chal.level(k) && e && N(e.seed, e.b, e.n, e.t) && (e.me === null || R(e.me)) && e.them && Object.values(e.them).every(m => R(m) && typeof m.n === 'string'); },
  card(k) {
    const e = store.S.ch[k], l = Chal.level(k), hide = Special.of(l).includes('blind'), t = hide ? 'Gizli görsel' : l.title, mv = e.me.mv, o = Chal.top(e), v = Chal.verdict(e), a = `GLOBIX’te ${hide ? 'gizli görseli' : l.title + ' görselini'} ${mv} hamlede bitirdim${e.me.j ? ' (jokerle)' : ''}.`;
    return { mode: 'level', level: l, hide, ch: k, head: 'Meydan okuma', title: t, big: num(mv), unit: 'hamlede bitirdim', facts: [[mmss(e.me.tm), 'süre'], [`${l.n}×${l.n}`, 'boyut'], e.me.j ? ['Jokerle', 'çözüm'] : ['Jokersiz', 'çözüm']], ask: 'Sen kaç hamlede bitirirsin?', text: v === 'w' ? `${a} ${o.n} ${o.mv} hamlede kalmıştı. Beni geçebilir misin?` : v ? `${a} ${v === 't' ? 'Berabere kaldık!' : 'Bu sefer sen kazandın.'} Rövanş için aynı tahtayı yeniden dene:` : `${a} Sen kaç hamlede bitirirsin? Dokun, aynı tahta açılsın:` };
  },
  // Adres çubuğundan gelen meydan okumayı bir kez okur, sonra adresi temizler
  boot() { let h = ''; try { h = decodeURIComponent(location.hash); } catch {} if (!/^#m-/.test(h)) return null; try { history.replaceState(null, '', location.pathname + location.search); } catch {} return Chal.take(h) || { err: 'Bağlantı eksik ya da bozuk. Arkadaşından yeniden göndermesini iste.' }; },
};
