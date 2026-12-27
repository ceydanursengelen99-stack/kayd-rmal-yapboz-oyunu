// Hesap, bulut kaydı, arkadaşlar ve yarış. Firebase'in REST arayüzünü kullanır, ek kütüphane yok.
const Net = {
  KEY: 'puzzle-atlas-oturum', on: !!ONLINE, A: null,   // A: { uid, key, name, av, id, rt, exp }
  pairs: null, people: {}, err: '', invite: '',
  draw() { store.subs.forEach(f => f()); },
  init() {
    if (!Net.on) return;
    try { Net.A = JSON.parse(localStorage.getItem(Net.KEY)); } catch {}
    const q = new URLSearchParams(location.search).get('ekle'); if (q) { try { sessionStorage.setItem('pa-ekle', q); history.replaceState(null, '', location.pathname); } catch {} }
    try { Net.invite = Net.nick(sessionStorage.getItem('pa-ekle') || '').key; } catch {}
    store.subs.add(Net.changed); addEventListener('online', () => Net.refresh()); document.addEventListener('visibilitychange', () => { if (document.hidden) Net.push(); else Net.refresh(); });
    if (Net.A) { Net.sig = localStorage.getItem('pa-sig') || ''; Net.pull().then(() => { Net.changed(); Net.refresh(); }); }
  },
  keep() { try { Net.A ? localStorage.setItem(Net.KEY, JSON.stringify(Net.A)) : localStorage.removeItem(Net.KEY); } catch {} },

  // --- istek katmanı ---
  MSG: { EMAIL_EXISTS: 'Bu kullanıcı adı alınmış. Başka bir ad dene.', INVALID_LOGIN_CREDENTIALS: 'Kullanıcı adı ya da şifre yanlış.', EMAIL_NOT_FOUND: 'Kullanıcı adı ya da şifre yanlış.', INVALID_PASSWORD: 'Kullanıcı adı ya da şifre yanlış.',
    TOO_MANY_ATTEMPTS_TRY_LATER: 'Çok fazla deneme oldu. Birkaç dakika sonra yeniden dene.', WEAK_PASSWORD: 'Şifre en az 6 karakter olmalı.', OFFLINE: 'Bağlantı kurulamadı. İnternetini kontrol edip yeniden dene.', RESOURCE_EXHAUSTED: 'Sunucu bugünkü sınırına ulaştı. Yarın yeniden dene.' },
  say: e => Net.MSG[e.code] || 'Bir sorun oldu. Biraz sonra yeniden dene.',
  async http(url, body, headers = {}, method = 'POST') {
    let r; const stop = new AbortController(), id = setTimeout(() => stop.abort(), 12000);
    try { r = await fetch(url, { method, headers, body: body == null ? undefined : body instanceof URLSearchParams ? body : JSON.stringify(body), signal: stop.signal }); const j = await r.json().catch(() => ({})); if (r.ok) return j; const e = (Array.isArray(j) ? j[0] : j).error || {}; throw { code: (e.status && e.status !== 'INVALID_ARGUMENT' ? e.status : String(e.message || r.status)).split(' ')[0], http: r.status }; }
    catch (e) { throw e.code && e.http ? e : { code: 'OFFLINE' }; } finally { clearTimeout(id); }
  },
  auth: (m, body) => Net.http(`${ONLINE.auth || 'https://identitytoolkit.googleapis.com'}/v1/accounts:${m}?key=${ONLINE.key}`, body, { 'Content-Type': 'application/json' }),
  async token() {
    const A = Net.A; if (!A) throw { code: 'SIGNED_OUT' };
    if (Date.now() < A.exp) return A.id;
    return Net.ref ??= Net.http(`${ONLINE.token || 'https://securetoken.googleapis.com'}/v1/token?key=${ONLINE.key}`, new URLSearchParams({ grant_type: 'refresh_token', refresh_token: A.rt }))
      .then(r => { A.id = r.id_token; A.rt = r.refresh_token; A.exp = Date.now() + r.expires_in * 1000 - 12e4; Net.keep(); return A.id; })
      .catch(e => { if (e.http === 400) { Net.A = null; Net.pairs = null; Net.keep(); Net.draw(); } throw e; }).finally(() => { Net.ref = null; });
  },
  root: () => `projects/${ONLINE.project}/databases/(default)/documents`,
  async db(m, body) { const t = await Net.token(); return Net.http(`${ONLINE.db || 'https://firestore.googleapis.com'}/v1/${Net.root()}${m}`, body, { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }); },
  enc: v => v === null ? { nullValue: null } : typeof v === 'string' ? { stringValue: v } : typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'number' ? { integerValue: String(Math.round(v)) } : Array.isArray(v) ? { arrayValue: { values: v.map(Net.enc) } } : { mapValue: { fields: Net.fields(v) } },
  fields: o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Net.enc(v)])),
  dec: v => 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'mapValue' in v ? Net.obj(v.mapValue.fields) : 'arrayValue' in v ? (v.arrayValue.values || []).map(Net.dec) : 'timestampValue' in v ? Date.parse(v.timestampValue) : 'nullValue' in v ? null : Object.values(v)[0],
  obj: (f = {}) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, Net.dec(v)])),
  async get(paths) { if (!paths.length) return []; const r = await Net.db(':batchGet', { documents: paths.map(p => `${Net.root()}/${p}`) }), m = {}; for (const x of r) if (x.found) m[x.found.name.slice(Net.root().length + 1)] = Net.obj(x.found.fields); return paths.map(p => m[p] || null); },
  // mask verilirse yalnızca o alanlar değişir; must: belge var mı yok mu şartı; now: sunucu saati yazılacak alan
  put: (p, o, { mask, must, now } = {}) => ({ update: { name: `${Net.root()}/${p}`, fields: Net.fields(o) }, ...(mask && { updateMask: { fieldPaths: mask } }), ...(must !== undefined && { currentDocument: { exists: must } }), ...(now && { updateTransforms: [{ fieldPath: now, setToServerValue: 'REQUEST_TIME' }] }) }),
  del: p => ({ delete: `${Net.root()}/${p}` }),
  commit: writes => Net.db(':commit', { writes }),

  // --- hesap ---
  nick(s) { const name = s.trim().replace(/\s+/g, ' '), key = name.toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, c => 'cgiosuaiu'['çğıöşüâîû'.indexOf(c)]).replace(/ /g, '_'); return { name, key, ok: /^[a-z0-9_]{3,16}$/.test(key) }; },
  mail: k => k + '@oyuncu.example.com',
  card() { return { name: Net.A.name, key: Net.A.key, av: Net.A.av, total: store.totalScore(), stars: store.totalStars(), lv: Object.keys(store.S.levels).length, code: Duel.me(), xp: store.S.xp, lig: store.S.lig.tier, ti: store.S.prof.title, fr: store.S.prof.frame }; },
  open(r, o) { Net.A = { uid: r.localId, id: r.idToken, rt: r.refreshToken, exp: Date.now() + r.expiresIn * 1000 - 12e4, ...o }; },
  async signUp(nick, pass, av) {
    const { name, key } = Net.nick(nick), r = await Net.auth('signUp', { email: Net.mail(key), password: pass, returnSecureToken: true });
    Net.open(r, { name, key, av }); store.S.name = name; store.S.prof.av = av; await Net.profile(); Net.keep(); Net.sig = ''; await Net.push(true); await Net.useInvite(); await Net.refresh();
  },
  profile() { const u = Net.A.uid; return Net.commit([Net.put('names/' + Net.A.key, { uid: u }, { must: false }), Net.put('codes/' + Duel.me(), { uid: u, key: Net.A.key }), Net.put('users/' + u, Net.card())]); },
  async signIn(nick, pass) {
    const { name, key } = Net.nick(nick), r = await Net.auth('signInWithPassword', { email: Net.mail(key), password: pass, returnSecureToken: true });
    Net.open(r, { name, key, av: 0 });
    try { const [u, s] = await Net.get(['users/' + r.localId, 'saves/' + r.localId]); if (u) { Net.A.name = u.name; Net.A.av = u.av; } else await Net.profile(); if (s) Net.merge(JSON.parse(s.j)); } catch (e) { Net.A = null; throw e; }
    store.S.name = Net.A.name; store.S.prof.av = Net.A.av; store.S.guest = false; Net.keep(); Net.sig = ''; store.save(); await Net.push(true).catch(() => {}); await Net.useInvite(); await Net.refresh();
  },
  async signOut() { await Net.push(true); Net.A = null; Net.pairs = null; Net.people = {}; Net.keep(); store.reset(); },
  async erase(pass) {
    const r = await Net.auth('signInWithPassword', { email: Net.mail(Net.A.key), password: pass, returnSecureToken: true }), A = Net.A; Net.open(r, { name: A.name, key: A.key, av: A.av });
    await Net.load(); await Net.commit([...Net.pairs.map(p => Net.del('pairs/' + p.id)), Net.del('saves/' + A.uid), Net.del('names/' + A.key), Net.del('codes/' + Duel.me()), ...Object.keys(store.S.sent || {}).slice(-300).map(b => Net.del(`boards/${b}/e/${A.uid}`)), Net.del('users/' + A.uid)]);
    await Net.auth('delete', { idToken: r.idToken }); Net.A = null; Net.pairs = null; Net.keep(); store.reset();
  },

  // --- bulut kaydı ---
  DATA: ['levels', 'gold', 'jok', 'endless', 'daily', 'login', 'since', 'claims', 'world', 'dlog', 'xp', 'solved', 'fast', 'quest', 'seals', 'hist', 'prof', 'own', 'lig', 'mar', 'tour', 'ev', 'drace', 'tut', 'pics', 'zen', 'duels', 'city', 'rent', 'ch', 'rk', 'giz'],
  snap: () => JSON.stringify(Object.fromEntries(Net.DATA.map(k => [k, store.S[k]]))),
  merge(c) { // buluttaki kayıt ile bu cihazdakini birleştirir; hiçbir rekor kaybolmaz
    const S = store.S, empty = !Object.keys(S.levels).length, M = Math.max, L = { ...c.levels };
    for (const [k, r] of Object.entries(S.levels)) { const o = L[k]; L[k] = o ? { ...o, best: M(o.best, r.best), assisted: M(o.assisted, r.assisted), stars: M(o.stars, r.stars), plays: M(o.plays || 1, r.plays || 1), ...(o.mv || r.mv ? { mv: Math.min(o.mv || 999, r.mv || 999) } : {}), ...(o.tm || r.tm ? { tm: Math.min(o.tm || 9999, r.tm || 9999) } : {}), ...(o.cb || r.cb ? { cb: M(o.cb || 0, r.cb || 0) } : {}) } : r; }
    const runs = [...c.endless.runs, ...S.endless.runs].filter((r, i, a) => a.findIndex(x => JSON.stringify(x) === JSON.stringify(r)) === i).sort((a, b) => b.score - a.score).slice(0, 10), daily = { ...c.daily };
    for (const [k, v] of Object.entries(S.daily)) daily[k] = M(daily[k] || 0, v);
    const world = { ...c.world }, dlog = { ...S.dlog, ...c.dlog }; for (const [k, v] of Object.entries(S.world)) world[k] = M(world[k] || 0, v);
    for (const [k, v] of Object.entries(S.dlog)) { const o = c.dlog?.[k]; if (o) dlog[k] = { f: o.f, m: Math.min(o.m, v.m), t: Math.min(o.t, v.t), n: M(o.n, v.n) }; }
    Object.assign(S, { claims: { ...S.claims, ...c.claims }, world, dlog, levels: L, daily, endless: { best: M(c.endless.best, S.endless.best), assisted: M(c.endless.assisted, S.endless.assisted), runs }, gold: empty ? c.gold + store.jokGold(c.jok) : M(c.gold + store.jokGold(c.jok), S.gold), jok: {}, login: c.login.last > S.login.last ? c.login : S.login, since: c.since < S.since ? c.since : S.since });
    Net.mergeMeta(c, empty);
  },
  // Yeni alanların birleştirilmesi: her kayıtta iyi olan kalır
  mergeMeta(c, empty) {
    const S = store.S, M = Math.max, F = Meta.fresh(); c = Object.fromEntries(Object.keys(F).map(k => [k, c[k] === undefined ? F[k] : c[k]])); const uniq = (a, k) => a.filter((x, i) => a.findIndex(y => k(y) === k(x)) === i);
    const best = (a = {}, b = {}) => { const o = { ...a }; for (const k in b) if (!o[k] || b[k].s > o[k].s) o[k] = b[k]; return o; }, deep = (a, b, f) => { const o = { ...a }; for (const k in b) o[k] = o[k] ? f(o[k], b[k]) : b[k]; return o; };
    const lig = !S.lig.week || c.lig.week > S.lig.week ? c.lig : c.lig.week === S.lig.week ? { ...S.lig, tier: M(S.lig.tier, c.lig.tier), pts: M(S.lig.pts, c.lig.pts), best: M(S.lig.best, c.lig.best), log: uniq([...S.lig.log, ...c.lig.log], x => x.week).slice(0, 12) } : S.lig;
    Object.assign(S, { xp: M(S.xp, c.xp), solved: M(S.solved, c.solved), fast: Math.min(S.fast || 1e6, c.fast || 1e6) % 1e6, seals: { ...c.seals, ...S.seals }, tut: { ...c.tut, ...S.tut }, pics: { ...S.pics, ...c.pics }, drace: best(c.drace, S.drace), lig,
      quest: c.quest.day === S.quest.day ? { ...S.quest, p: deep(S.quest.p, c.quest.p, M), got: uniq([...S.quest.got, ...c.quest.got], x => x) } : c.quest.day > S.quest.day ? c.quest : S.quest,
      hist: uniq([...S.hist, ...c.hist], x => JSON.stringify(x)).sort((a, b) => b.d.localeCompare(a.d)).slice(0, 40), prof: empty ? { ...S.prof, ...c.prof } : S.prof, own: Object.fromEntries(Object.keys(F.own).map(k => [k, { ...c.own[k], ...S.own[k] }])),
      mar: deep(S.mar, c.mar, (a, b) => ({ st: best(a.st, b.st), got: uniq([...a.got, ...b.got], x => x) })), tour: deep(S.tour, c.tour, (a, b) => ({ st: best(a.st, b.st), cup: M(a.cup || 0, b.cup || 0) })), ev: deep(S.ev, c.ev, (a, b) => ({ st: best(a.st, b.st) })),
      ch: deep(S.ch, c.ch, (a, b) => { const w = [a.me, b.me].filter(Boolean).sort(Chal.cmp)[0] || null; return { ...a, n: M(a.n, b.n), t: M(a.t, b.t), me: w, them: deep(a.them, b.them, (x, y) => Chal.cmp(x, y) <= 0 ? x : y) }; }), city: deep(S.city, c.city, M), rent: S.rent > c.rent ? S.rent : c.rent,
      zen: { ...S.zen, done: deep(S.zen.done, c.zen.done, (a, b) => deep(a, b, M)) },
      duels: { uid: c.duels.uid || S.duels.uid, open: { ...c.duels.open, ...S.duels.open }, fin: { ...c.duels.fin, ...S.duels.fin }, friends: { ...c.duels.friends, ...S.duels.friends }, log: uniq([...S.duels.log, ...c.duels.log], x => x.id).slice(0, 40), w: M(S.duels.w, c.duels.w), l: M(S.duels.l, c.duels.l), t: M(S.duels.t, c.duels.t) } });
  },
  async pull() { // açılışta: başka cihazda yazılmış daha yeni kayıt varsa birleştir
    try { const [s] = await Net.get(['saves/' + Net.A.uid]); if (s && !store.S.wiped && Net.A.uid + Engine.hash(s.j) !== Net.sig) { Net.merge(JSON.parse(s.j)); store.save(); } } catch {}
  },
  changed() { if (!Net.A || Net.pt) return; Net.pt = setTimeout(() => { Net.pt = 0; Net.push(); }, 5000); },
  async push(must) {
    if (!Net.A) return; const j = Net.snap(), sig = Net.A.uid + Engine.hash(j); if (sig === Net.sig) return;
    try { await Net.commit([Net.put('saves/' + Net.A.uid, { j }), Net.put('users/' + Net.A.uid, Net.card()), ...(Net.coded === Duel.me() ? [] : [Net.put('codes/' + Duel.me(), { uid: Net.A.uid, key: Net.A.key })])]); Net.coded = Duel.me(); Net.sig = sig; delete store.S.wiped; store.quiet(); try { localStorage.setItem('pa-sig', sig); } catch {} } catch (e) { if (must) throw e; }
  },

  // --- arkadaşlar ---
  pid: (a, b) => a < b ? a + '_' + b : b + '_' + a,
  async load() {
    const r = await Net.db(':runQuery', { structuredQuery: { from: [{ collectionId: 'pairs' }], where: { fieldFilter: { field: { fieldPath: 'u' }, op: 'ARRAY_CONTAINS', value: { stringValue: Net.A.uid } } }, limit: 100 } });
    Net.pairs = r.filter(x => x.document).map(x => Net.view(x.document.name.split('/').pop(), Net.obj(x.document.fields)));
  },
  view(id, d) { const u = Net.A.uid, first = d.u[0] === u, o = d.u[first ? 1 : 0], r = d.race || null; return { ...d, id, o, race: r, wins: first ? d.wa : d.wb, losses: first ? d.wb : d.wa, mine: r?.p[u] || null, theirs: r?.p[o] || null }; },
  async peek(pid) { // tek arkadaşlığı yenile (yarış sırasında)
    if (!Net.A) return; try { await Net.flush(); const [d] = await Net.get(['pairs/' + pid]); if (d) { const v = Net.view(pid, d), i = (Net.pairs ||= []).findIndex(p => p.id === pid); i < 0 ? Net.pairs.push(v) : Net.pairs[i] = v; Net.draw(); } } catch {}
  },
  async refresh(full) {
    if (!Net.A) return; if (Net.busy) return Net.busy;
    return Net.busy = (async () => {
      try {
        await Net.flush(); await Net.flushBoards(); await Net.settle(); await Net.load(); const need = Net.pairs.map(p => p.o).filter(o => full || !Net.people[o]);
        (await Net.get(need.map(o => 'users/' + o))).forEach((d, i) => { Net.people[need[i]] = d || { name: 'Silinmiş hesap', av: 0, total: 0, lv: 0, gone: true }; }); Duel.sync(); Net.err = '';
      } catch (e) { Net.err = Net.say(e); } finally { Net.busy = null; Net.draw(); }
    })();
  },
  who: o => Net.people[o] || { name: 'Oyuncu', av: 0, total: 0, lv: 0 },
  alerts: () => (Net.pairs || []).filter(p => !p.ok ? p.from !== Net.A?.uid : p.race && !p.mine).length,
  // Kullanıcı adı ya da PA- kodu
  async add(nick) { const m = nick.trim().match(/^PA-?([A-Z2-9]{6})$/i); if (!m) return Net.addName(nick); if (m[1].toUpperCase() === Duel.me()) return 'Bu senin kendi kodun.'; const [c] = await Net.get(['codes/' + m[1].toUpperCase()]); return c ? Net.addName(c.key) : 'Bu kodda bir oyuncu bulunamadı.'; },
  async addName(nick) { // sonucu ekranda gösterilecek cümle olarak döndürür
    const { key, ok } = Net.nick(nick); if (!ok) return 'Kullanıcı adını eksiksiz yaz.'; if (key === Net.A.key) return 'Bu senin kendi kullanıcı adın.';
    const [n] = await Net.get(['names/' + key]); if (!n) return 'Bu adda bir oyuncu bulunamadı.';
    await Net.load(); const old = Net.pairs.find(p => p.o === n.uid);
    if (old) { if (old.ok) return 'Zaten arkadaşsınız.'; if (old.from === Net.A.uid) return 'İsteğin zaten gönderilmiş, yanıt bekleniyor.'; await Net.accept(old); return 'Artık arkadaşsınız!'; }
    const u = [Net.A.uid, n.uid].sort(); await Net.commit([Net.put('pairs/' + u.join('_'), { u, from: Net.A.uid, ok: false, wa: 0, wb: 0 }, { must: false })]); await Net.refresh(); return 'Arkadaşlık isteği gönderildi.';
  },
  async useInvite() { const k = Net.invite; if (!k || !Net.A) return; Net.invite = ''; try { sessionStorage.removeItem('pa-ekle'); } catch {} try { Net.said = `${k}: ` + await Net.add(k); } catch (e) { Net.said = Net.say(e); } },
  async accept(p) { await Net.commit([Net.put('pairs/' + p.id, { ok: true }, { mask: ['ok'], must: true })]); await Net.refresh(); },
  async remove(p) { await Net.commit([Net.del('pairs/' + p.id)]); await Net.refresh(); },
  // --- sıralamalar: boards/{tablo}/e/{oyuncu}. Tablolar: d_gün, m_ay, t_cumartesi, w_pazartesi_lig ---
  post(bid, o) { if (!Net.on || !Net.A) return; store.S.bout[bid] = o; store.quiet(); clearTimeout(Net.bt); Net.bt = setTimeout(() => Net.flushBoards().catch(() => {}), 800); },
  async flushBoards() {
    if (Net.bbusy || !Net.A || !Object.keys(store.S.bout).length) return Net.bbusy; return Net.bbusy = (async () => { try { for (const [bid, o] of Object.entries(store.S.bout)) {
      try { await Net.commit([Net.put(`boards/${bid}/e/${Net.A.uid}`, { n: Net.A.name, av: Net.A.av, s: o.s, t: o.t, m: o.m })]); (store.S.sent ||= {})[bid] = 1; } catch (e) { if (e.code !== 'PERMISSION_DENIED') throw e; }
      if (store.S.bout[bid] === o) { delete store.S.bout[bid]; store.quiet(); } } } finally { Net.bbusy = null; } })();
  },
  row: d => ({ ...Net.obj(d.fields), id: d.name.split('/').pop() }),
  async count(bid, over) { const r = await Net.db(`/boards/${bid}:runAggregationQuery`, { structuredAggregationQuery: { structuredQuery: { from: [{ collectionId: 'e' }], ...(over !== undefined && { where: { fieldFilter: { field: { fieldPath: 's' }, op: 'GREATER_THAN', value: Net.enc(over) } } }) }, aggregations: [{ alias: 'n', count: {} }] } }); return +r[0].result.aggregateFields.n.integerValue; },
  // İlk 50, kendi sıram ve toplam oyuncu
  async top(bid) {
    await Net.flushBoards(); const r = await Net.db(`/boards/${bid}:runQuery`, { structuredQuery: { from: [{ collectionId: 'e' }], orderBy: [{ field: { fieldPath: 's' }, direction: 'DESCENDING' }], limit: 50 } }), rows = r.filter(x => x.document).map(x => Net.row(x.document)).sort((a, b) => b.s - a.s || a.t - b.t);
    const [me] = await Net.get([`boards/${bid}/e/${Net.A.uid}`]), [all, over] = me ? await Promise.all([Net.count(bid), Net.count(bid, me.s)]) : [await Net.count(bid), 0], at = rows.findIndex(x => x.id === Net.A.uid); return { rows, me: me && { ...me, id: Net.A.uid }, all, rank: me ? at >= 0 ? at + 1 : over + 1 : 0 };
  },
  async mates(bid) { if (!Net.pairs) await Net.load(); const F = Net.pairs.filter(p => p.ok).map(p => p.o), ids = [Net.A.uid, ...F], g = await Net.get(ids.map(u => `boards/${bid}/e/${u}`)); return { rows: g.map((x, i) => x && { ...x, id: ids[i] }).filter(Boolean).sort((a, b) => b.s - a.s || a.t - b.t), none: F.length === 0 }; },
  // Biten haftanın gerçek sırası: ilk %20 yükselir, son %20 düşer. Beş oyuncudan azsa puan hedefi geçerlidir.
  async settle() {
    const L = store.S.lig, w = L.wait; if (!w || !Net.A) return; const bid = League.bid(w.week, w.tier), [me] = await Net.get([`boards/${bid}/e/${Net.A.uid}`]), all = await Net.count(bid), rank = me ? await Net.count(bid, me.s) + 1 : 0; if (L.wait !== w) return;
    const k = all >= 5 && rank ? Math.max(1, Math.floor(all * .2)) : 0, dir = !k ? League.goal(w.tier, w.pts) : rank <= k ? 1 : rank > all - k ? -1 : 0, old = League.bid(); delete L.wait; League.finish(w.week, w.pts, dir, rank, all);
    if (L.pts > 0 && League.bid() !== old) { delete store.S.bout[old]; Net.commit([Net.del(`boards/${old}/e/${Net.A.uid}`)]).catch(() => {}); Net.post(League.bid(), { s: L.pts, t: 0, m: 0 }); } store.save();
  },
  link: () => location.origin + location.pathname + '?ekle=' + Net.A.key,

  // --- yarış ---
  STALE: 48 * 36e5,
  over: p => ['mine', 'theirs'].every(k => p[k] && p[k].s !== 'play'),
  stale: p => p.race && !Net.over(p) && Date.now() - p.race.at > Net.STALE,
  async challenge(p, n) {
    const all = Duel.pool(), l = all[Math.random() * all.length | 0], race = { id: Date.now().toString(36), from: Net.A.uid, lv: l.id, n, seed: Math.random() * 2 ** 31 | 0, p: {} };
    await Net.commit([Net.put('pairs/' + p.id, { race }, { mask: ['race'], must: true, now: 'race.at' })]); await Net.refresh(); return Net.pairs.find(x => x.id === p.id);
  },
  async drop(p) { await Net.commit([Net.put('pairs/' + p.id, { race: null }, { mask: ['race'], must: true })]); await Net.refresh(); },
  // Durumumu yazar. Bitmiş sonuç, gönderilene kadar cihazda saklanır.
  async report(pid, rid, m) {
    if (m.s !== 'play') { store.S.outbox = { ...store.S.outbox, [pid]: { rid, m } }; store.quiet(); await Net.last; return Net.refresh(); }
    if (Net.last) return; Net.last = Net.write(pid, rid, m).catch(() => {}).finally(() => { Net.last = null; }); return Net.last;
  },
  async write(pid, rid, m) {
    const u = Net.A.uid;
    for (let i = 0; ; i++) {
      const [d] = await Net.get(['pairs/' + pid]); if (!d?.race || d.race.id !== rid || d.race.p[u] && d.race.p[u].s !== 'play') return;
      const race = { ...d.race, p: { ...d.race.p, [u]: m } }, pt = x => race.p[x] && race.p[x].s !== 'play' ? race.p[x].t : -1, [a, b] = d.u.map(pt), fin = m.s !== 'play' && a >= 0 && b >= 0;
      try { return await Net.commit([Net.put('pairs/' + pid, { race: { p: { [u]: m } }, wa: d.wa + (fin && a > b), wb: d.wb + (fin && b > a) }, { mask: ['race.p.`' + u + '`', 'wa', 'wb'], must: true })]); }
      catch (e) { if (e.code === 'OFFLINE' || i > 2) throw e; }        // iki taraf aynı anda bitirdiyse güncel belgeyle yeniden dene
    }
  },
  async flush() { for (const [pid, x] of Object.entries(store.S.outbox || {})) { try { await Net.write(pid, x.rid, x.m); } catch (e) { if (!['PERMISSION_DENIED', 'NOT_FOUND'].includes(e.code)) throw e; } if (store.S.outbox[pid]?.rid === x.rid) { delete store.S.outbox[pid]; store.quiet(); } } },
};
