// Kodlu düello: sunucu gerekmez. Meydan okuyan oynar, sonucunu taşıyan kodu gönderir; arkadaşı aynı tahtayı oynar ve yanıt kodu yollar.
const Duel = {
  // Oyuncunun kalıcı kodu. Çevrimiçi hesap açılınca da aynı kod kullanılır.
  me() { const D = store.S.duels; if (!D.uid) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; D.uid = [...Array(6)].map(() => A[Math.random() * A.length | 0]).join(''); store.quiet(); } return D.uid; },
  code: () => 'PA-' + Duel.me(),
  clean: s => { const m = String(s).toUpperCase().match(/(?:PA-?)?([A-HJ-NP-Z2-9]{6})$/); return m ? m[1] : ''; },
  pool: () => [...LEVELS.filter(l => store.done(l.id) || l.no <= 5), ...DAILY, ...PICS.filter(p => !['t'].includes(p.set) && !p.set.startsWith('ev'))],
  create(n, to = '') { const P = Duel.pool(), id = Date.now().toString(36) + (Math.random() * 1296 | 0).toString(36), e = { id, lv: P[Math.random() * P.length | 0].id, n, seed: Math.random() * 2 ** 31 | 0, at: store.today(), from: 'me', to, me: null, them: null }; store.S.duels.open[id] = e; store.save(); return e; },
  def(id) { const e = store.S.duels.open[id]; if (!e || !PIC(e.lv)) return null; const c = CFG.duel[e.n]; return Modes.make({ mode: 'code', key: 'code:' + id, duel: id, level: PIC(e.lv), n: e.n, mech: [], seed: e.seed, factor: c.factor, limit: c.time }); },
  mine(d, r) { const e = store.S.duels.open[d.duel]; if (!e || e.me) return; e.me = { s: r.s, t: r.t, m: r.m, p: r.p }; if (e.them) Duel.settle(e); },
  verdict: (a, b) => a.s !== b.s ? (a.s > b.s ? 'w' : 'l') : a.t !== b.t ? (a.t < b.t ? 'w' : 'l') : 't',
  settle(e) { const D = store.S.duels; if (e.r) return; e.r = Duel.verdict(e.me, e.them); Duel.log({ id: e.id, n: e.them.n, u: e.them.u, lv: e.lv, size: e.n, me: e.me, them: { s: e.them.s, t: e.them.t, m: e.them.m, p: e.them.p }, r: e.r, d: store.today() }); if (e.them.u) D.friends[e.them.u] = { n: e.them.n }; Duel.trim(); },
  log(x) { const D = store.S.duels; if (D.log.some(o => o.id === x.id)) return; D.log = [x, ...D.log].slice(0, 40); D[x.r]++; Meta.unlock(); },
  trim() { const O = store.S.duels.open; Object.values(O).filter(e => e.r).sort((a, b) => b.id.localeCompare(a.id)).slice(20).forEach(e => delete O[e.id]); },
  sum: s => Engine.hash('atlas düello ' + s).toString(36).padStart(7, '0'),
  // Kod: kimlik, görsel, boyut, tohum, oyuncu kodu, ad, puan, süre, hamle, yüzde
  pack(e) { const b = new TextEncoder().encode(JSON.stringify([e.id, e.lv, e.n, e.seed, Duel.me(), store.S.name.slice(0, 20), e.me.s, e.me.t, e.me.m, e.me.p])), s = btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return `PD1.${s}.${Duel.sum(s)}`; },
  unpack(text) {
    const m = String(text).replace(/\s+/g, '').match(/PD1\.([\w-]+)\.([a-z0-9]{7})/); if (!m || Duel.sum(m[1]) !== m[2]) return null;
    try { const [id, lv, n, seed, u, name, s, t, mv, p] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))); return typeof id === 'string' && PIC(lv) && CFG.duel[n] && [seed, s, t, mv, p].every(Number.isFinite) ? { id, lv, n, seed, them: { u, n: String(name).slice(0, 20) || 'Arkadaşın', s, t, m: mv, p } } : null; } catch { return null; }
  },
  // Yapıştırılan kodu işler. { ok: açılacak düello } ya da { err }
  take(text) {
    const x = Duel.unpack(text), D = store.S.duels; if (!x) return { err: 'Bu kod okunamadı. Mesajın tamamını kopyalayıp yapıştır.' }; if (x.them.u === Duel.me()) return { err: 'Bu senin kendi kodun. Onu arkadaşına gönder.' };
    let e = D.open[x.id]; if (!e && D.log.some(o => o.id === x.id)) return { err: 'Bu düello zaten sonuçlandı.' };
    if (!e) { e = D.open[x.id] = { id: x.id, lv: x.lv, n: x.n, seed: x.seed, at: store.today(), from: x.them.u, me: null, them: x.them }; D.friends[x.them.u] ||= { n: x.them.n }; store.save(); return { ok: e }; }
    if (e.r) return { err: 'Bu düello zaten sonuçlandı.' }; if (e.them) return { ok: e }; e.them = x.them; if (e.me) Duel.settle(e); store.save(); return { ok: e };
  },
  text(e) { const l = PIC(e.lv); return `Puzzle Atlas’ta sana meydan okuyorum! ${l.title}, ${e.n}×${e.n}: ${e.me.p === 100 ? num(e.me.s) + ' puan' : '%' + e.me.p + ' tamamladım'}. Kodu oyundaki Düello sayfasına yapıştır:\n${Duel.pack(e)}`; },
  add(code, name) { const u = Duel.clean(code), n = name.trim().slice(0, 20); if (!u) return 'Kod PA- ile başlar ve 6 karakterdir.'; if (u === Duel.me()) return 'Bu senin kendi kodun.'; if (!n) return 'Arkadaşının adını da yaz.'; const F = store.S.duels.friends, old = F[u]; F[u] = { n }; store.save(); return old ? n + ' güncellendi.' : n + ' eklendi.'; },
  stats(u) { const L = store.S.duels.log.filter(x => x.u === u), c = r => L.filter(x => x.r === r).length; return { w: c('w'), l: c('l'), t: c('t') }; },
  // Canlı (çevrimiçi) yarışların sonucunu da aynı geçmişe yazar
  sync() { for (const p of Net.pairs || []) if (p.ok && p.race && Net.over(p) && !store.S.duels.log.some(x => x.id === p.race.id)) { const f = m => ({ s: m.t, t: 0, m: m.m, p: m.s === 'done' ? 100 : 0 }); Duel.log({ id: p.race.id, n: Net.who(p.o).name, u: '', lv: p.race.lv, size: p.race.n, me: f(p.mine), them: f(p.theirs), r: { win: 'w', lose: 'l', tie: 't' }[verdict(p)], d: store.today(), on: 1 }); store.quiet(); } },
};
