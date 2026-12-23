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
  mine(d, r) { const e = store.S.duels.open[d.duel]; if (!e || e.me) return; e.me = { s: r.s, t: r.t, m: r.m, p: r.p }; if (e.them) Duel.settle(e); },
  verdict: (a, b) => a.s !== b.s ? (a.s > b.s ? 'w' : 'l') : a.p === 100 && a.t !== b.t ? (a.t < b.t ? 'w' : 'l') : 't',
  settle(e) { const D = store.S.duels; if (e.r) return; e.r = Duel.verdict(e.me, e.them); Duel.log({ id: e.id, n: e.them.n, u: e.them.u, lv: e.lv, size: e.n, me: e.me, them: { s: e.them.s, t: e.them.t, m: e.them.m, p: e.them.p }, r: e.r, d: store.today(), seed: e.seed, from: e.from, k: e.k }); if (e.them.u) D.friends[e.them.u] = { n: e.them.n }; Duel.trim(); },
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
  text(e) { const l = PIC(e.lv), res = e.me.p === 100 ? num(e.me.s) + ' puan' : '%' + e.me.p + ' tamamladım'; return (e.from !== 'me' ? `Puzzle Atlas düellosunu oynadım (${l.title}, ${e.n}×${e.n}: ${res}). Yanıt kodumu Düello sayfasına yapıştır:` : `Puzzle Atlas’ta ${e.re ? 'rövanş istiyorum' : 'sana meydan okuyorum'}! ${l.title}, ${e.n}×${e.n}: ${res}. Kodu oyundaki Düello sayfasına yapıştır:`) + `\n${Duel.pack(e)}`; },
  add(code, name) { const u = Duel.clean(code), n = name.trim().slice(0, 20); if (!u) return 'Kod PA- ile başlar ve 6 karakterdir.'; if (u === Duel.me()) return 'Bu senin kendi kodun.'; if (!n) return 'Arkadaşının adını da yaz.'; const F = store.S.duels.friends, old = F[u]; F[u] = { n }; store.save(); return old ? n + ' güncellendi.' : n + ' eklendi.'; },
  stats(u) { const L = store.S.duels.log.filter(x => x.u === u), c = r => L.filter(x => x.r === r).length; return { w: c('w'), l: c('l'), t: c('t') }; },
  // Canlı (çevrimiçi) yarışların sonucunu da aynı geçmişe yazar
  sync() { for (const p of Net.pairs || []) if (p.ok && p.race && Net.over(p) && !store.S.duels.log.some(x => x.id === p.race.id)) { const f = m => ({ s: m.t, t: 0, m: m.m, p: m.s === 'done' ? 100 : 0 }); Duel.log({ id: p.race.id, n: Net.who(p.o).name, u: '', lv: p.race.lv, size: p.race.n, me: f(p.mine), them: f(p.theirs), r: { win: 'w', lose: 'l', tie: 't' }[verdict(p)], d: store.today(), on: 1 }); store.quiet(); } },
};
