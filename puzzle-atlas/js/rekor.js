// Rekor Yarışı: Sonsuz'un yarışmalı yarısı. Bir tohum bütün yarışı belirler: hangi fotoğraf kaçıncı sırada gelir, nasıl karışır,
// başlangıçta kaç hamle ve saniye verilir. Aynı tohumu alan iki oyuncu aynı koşullarda başlar.
// Kayıt: S.rk[anahtar] = { seed, t, n: deneme, me, them: { kod: sonuç + n } }, sonuç = { s: puan, f: biten fotoğraf, cb: kombo, tm: saniye }
const Rekor = {
  V: 1,                                         // kurallar değişirse artar: eski bağlantı yanlış tahta açmaz, uyarı verir
  tohum: () => Math.random() * 2 ** 32 >>> 0,
  key: seed => (seed >>> 0).toString(36),
  // st. görselin tarifi. seen: bu yarışta daha önce gelenler
  kur(seed, st, seen, last) {
    const n = CFG.endless.size(st), r = Engine.rng(Engine.hash(`rekor ${seed >>> 0} ${st}`)), fit = LEVELS.filter(l => n < 5 ? l.n === n : l.n >= 5), left = fit.filter(l => !seen.includes(l.id)), o = (left.length ? left : fit.filter(l => l.id !== last)).sort((a, b) => (ZOR[a.id] || 0) - (ZOR[b.id] || 0) || (a.id < b.id ? -1 : 1));
    // Zorluk görselin kendisinden de gelir: ilerledikçe birbirine benzeyen, ayrıntısı az parçalar seçilir
    const w = Math.max(4, Math.ceil(o.length * .4)), at = Math.max(0, Math.round((o.length - w) * Math.min(1, (st - 1) / 24))), c = o.slice(at, at + w);
    return { n, level: c[r() * c.length | 0], cells: Engine.shuffle(n, r) };
  },
  sign(seed) { const a = Rekor.kur(seed, 1, []), b = Rekor.kur(seed, 2, [a.level.id]); return (Engine.hash([Rekor.V, a.level.id, a.cells, b.level.id, b.cells, JSON.stringify([CFG.score, CFG.endless.startTime, CFG.endless.startFactor])].join('|')) % 46656).toString(36); },
  cmp: (a, b) => b.s - a.s || b.f - a.f || a.tm - b.tm,      // yüksek puan, sonra çok fotoğraf, sonra az süre
  top: e => Object.values(e.them).sort(Rekor.cmp)[0],
  table: e => [...(e.me ? [{ ...e.me, me: 1, n: 'Sen' }] : []), ...Object.values(e.them)].sort((a, b) => Rekor.cmp(a, b) || (a.me ? -1 : 1)),
  verdict(e) { const t = Rekor.top(e); if (!t || !e.me) return ''; const c = Rekor.cmp(e.me, t); return c < 0 ? 'w' : c > 0 ? 'l' : 't'; },
  sonuc: r => ({ s: r.score, f: r.stage - 1, cb: r.maxCombo, tm: r.spent }),
  // Biten yarışı paylaşılabilir kayda çevirir. Yalnızca paylaşınca yazılır.
  from(r) { const k = Rekor.key(r.seed), C = store.S.rk; if (!C[k]) { C[k] = { seed: r.seed, t: Date.now(), n: 1, me: Rekor.sonuc(r), them: {} }; Rekor.trim(); store.save(); } return k; },
  // Kayıtlı bir yarışın yeni denemesi: en iyi sonuç kalır
  mine(k, r) { const e = store.S.rk[k]; if (!e) return; const m = Rekor.sonuc(r); e.n++; e.t = Date.now(); if (!e.me || Rekor.cmp(m, e.me) < 0) e.me = m; store.save(); },
  link(k) {
    const e = store.S.rk[k], m = e.me, x = n => Math.round(n).toString(36), s = ['r', x(e.seed), x(m.s), x(m.f), x(m.cb), x(m.tm), Rekor.sign(e.seed), Duel.me().toLowerCase(), Chal.name.to((store.S.name || 'Gezgin').trim().slice(0, 20) || 'Gezgin')].join('-');
    return Chal.base() + '#' + s + '-' + Chal.sum(s);
  },
  parse(text) {
    const m = String(text).toLowerCase().match(/(?:^|[^a-z0-9])(r((?:-[a-z0-9]{1,48}){8}))-([a-z0-9]{4})(?![a-z0-9])/); if (!m) return null; if (Chal.sum(m[1]) !== m[3]) return { err: 'Bağlantı eksik ya da bozuk. Arkadaşından yeniden göndermesini iste.' };
    try {
      const [sd, s, f, cb, tm, sg, u, nm] = m[2].slice(1).split('-'), n = x => parseInt(x, 36), x = { seed: n(sd), u: u.toUpperCase(), n: Chal.name.from(nm).replace(/[\u0000-\u001f\u007f\ufffd]/g, '').trim().slice(0, 20) || 'Arkadaşın', r: { s: n(s), f: n(f), cb: n(cb), tm: n(tm) } };
      if (!(x.seed >= 0 && x.seed < 2 ** 32) || !/^[A-Z2-9]{6}$/.test(x.u) || !(x.r.s >= 0 && x.r.s < 1e8) || x.r.f > 999 || x.r.cb > 9999 || x.r.tm > 86400) return { err: 'Bu meydan okuma açılamadı.' };
      if (Rekor.sign(x.seed) !== sg) return { err: 'Oyunun sürümleri farklı. İkiniz de sayfayı yenileyip yeni bir meydan okuma başlatın.' }; return x;
    } catch { return { err: 'Bu meydan okuma açılamadı.' }; }
  },
  take(text) {
    const x = Rekor.parse(text); if (!x || x.err) return x; const k = Rekor.key(x.seed), C = store.S.rk; if (x.u === Duel.me()) return C[k] ? { k } : { err: 'Bu senin kendi bağlantın. Onu arkadaşına gönder.' };
    const e = C[k] ||= { seed: x.seed, t: Date.now(), n: 0, me: null, them: {} }, o = e.them[x.u]; if (!o || Rekor.cmp(x.r, o) < 0) e.them[x.u] = { ...x.r, n: x.n }; else o.n = x.n;
    e.t = Date.now(); Rekor.trim(); store.save(); return { k };
  },
  trim() { const C = store.S.rk; Object.entries(C).sort((a, b) => b[1].t - a[1].t).slice(CFG.chal.keep).forEach(([k]) => { delete C[k]; delete store.S.runs['rekor:' + k]; }); },
  clean(e, k) { const N = (...a) => a.every(v => Number.isFinite(v) && v >= 0), R = m => m && N(m.s, m.f, m.cb, m.tm); return !!e && N(e.seed, e.t, e.n) && Rekor.key(e.seed) === k && (e.me === null || R(e.me)) && !!e.them && Object.values(e.them).every(m => R(m) && typeof m.n === 'string'); },
  // r: bitmiş oyunun sonucu; verilmezse kayıttaki en iyi sonuç paylaşılır
  card(k, last) {
    const e = store.S.rk[k], m = e.me, o = Rekor.top(e), v = Rekor.verdict(e), a = `GLOBIX Rekor Yarışı’nda ${num(m.s)} puan yaptım.`;
    return { mode: 'endless', rk: k, level: last || Rekor.kur(e.seed, 1, []).level, head: 'Rekor Yarışı', title: `${m.f} fotoğraf tamamlandı`, big: num(m.s), unit: 'puan', facts: [[m.f, 'fotoğraf'], [mmss(m.tm), 'süre'], [m.cb, 'en yüksek kombo']], ask: 'Rekorumu geçebilir misin?',
      text: v === 'w' ? `${a} ${o.n} ${num(o.s)} puanda kalmıştı. Sen rekorumu geçebilir misin?` : v === 't' ? `${a} Berabere kaldık! Rövanşa var mısın?` : `${a} Sen rekorumu geçebilir misin?` };
  },
  boot() { let h = ''; try { h = decodeURIComponent(location.hash); } catch {} if (!/^#r-/.test(h)) return null; try { history.replaceState(null, '', location.pathname + location.search); } catch {} return Rekor.take(h) || { err: 'Bağlantı eksik ya da bozuk. Arkadaşından yeniden göndermesini iste.' }; },
};

const RkTable = ({ e }) => html`<ol class="cht" id="rkt">${Rekor.table(e).map((x, i) => html`<li key=${i} class=${(x.me ? 'me' : '') + (i ? '' : ' one')}>${x.me ? html`<${Face} i=${store.S.prof.av} s=${42}/>` : html`<${Initial} n=${x.n} s=${42}/>`}<span><b>${x.n}</b><small>${x.f} fotoğraf, ${mmss(x.tm)}</small></span><strong>${num(x.s)}<small> puan</small></strong></li>`)}</ol>`;
const rkHead = e => { const v = Rekor.verdict(e), t = Rekor.top(e); return { w: 'Kazandın!', l: `${t?.n} önde`, t: 'Berabere!' }[v] || 'Cevap bekleniyor'; };
const RkRules = () => html`<ul class="rkr" id="rkrules"><li><${I3} k="puzzle" s=${26}/> 3×3 ile başlar, her fotoğrafta biraz zorlaşır.</li><li><${I3} k="fire" s=${26}/> Üst üste doğru birleştir, kombon puanını katlasın.</li><li><${I3} k="hour" s=${26}/> Hamle ya da süre bitince yarış biter.</li><li><${I3} k="target" s=${26}/> İpucu ve ek hak yok. Herkes için aynı.</li></ul>`;
// Rekor yarışı penceresi: oynanmadıysa davet ve kurallar, oynandıysa karşılaştırma
function RekorModal({ m, open, go, W }) {
  const e = store.S.rk[m.key]; if (!e) return W('Rekor Yarışı', html`<p>Bu meydan okuma artık kayıtlı değil.</p>`); const t = Rekor.top(e), play = () => go('game', { mode: 'endless', rk: m.key });
  if (e.me) return W(rkHead(e), html`<${RkTable} e=${e}/>${!t && html`<p>Arkadaşın cevabını gönderince burada karşılaştırırsınız.</p>`}<button class="cta" id="rksend" onClick=${() => open({ k: 'share', card: Rekor.card(m.key) })}><${Icon} k="share"/> ${t ? 'Cevabını gönder' : 'Bağlantıyı gönder'}</button><button class="sec" id="rkagain" onClick=${play}><${Icon} k="retry"/> Aynı yarışı yeniden oyna</button>`);
  return W(`${t.n} rekoruna meydan okuyor!`, html`<p class="huge" id="rkgoal">${num(t.s)}</p><p>${t.f} fotoğraf bitirdi. Sen de aynı fotoğraflar ve aynı dizilişle başlayacaksın.</p><${RkRules}/><button class="cta" id="rkgo" onClick=${play}><${Icon} k="play"/> ${store.S.runs['rekor:' + m.key] ? 'Devam et' : 'Kabul et ve oyna'}</button>`);
}
// Yarışın bitişi. r: oyunun kesinleşmiş sonucu; kart ve rekorlar da aynı nesneyi kullanır.
function OverSheet({ r, out, rk, go, open, again }) {
  const n = r.stage - 1, big = out.isRecord && out.prev > 0, e = rk && store.S.rk[rk], t = e && Rekor.top(e), m = Rekor.sonuc(r), c = t ? Rekor.cmp(m, t) : 0;
  const share = () => open({ k: 'share', card: r.seed === undefined ? endlessCard(r) : Rekor.card(Rekor.from(r), r.last) });
  return html`<div class="veil">${(out.isRecord || t && c < 0) && html`<${Confetti}/>`}<div class=${'sheet win over' + (big ? ' nrec' : '') + (t ? ' vs' : '')} id="over">
    <p class="ovh"><${I3} k="inf" s=${54}/> Rekor Yarışı</p>
    ${t && html`<h2 id="rkres">${c < 0 ? 'Kazandın!' : c > 0 ? `${t.n} önde kaldı` : 'Berabere!'}</h2>`}
    ${out.isRecord ? html`<p class="newrec"><${I3} k="trophy" s=${30}/> ${out.prev ? 'Yeni' : 'İlk'} ${r.assisted ? 'yardımlı ' : 'kişisel '}rekorun</p>` : html`<p class="muted">${r.assisted ? 'Yardımlı rekorun' : 'Kişisel rekorun'} ${num(out.prev)}</p>`}
    <p class=${'huge ' + CFG.tint(r.score)} id="total"><${Count} v=${r.score} from=${0} ms=${1200}/></p>
    ${e?.me && t ? html`<${RkTable} e=${e}/>` : n > 0 ? html`<div class="solved" id="solved" aria-label=${n + ' fotoğraf çözüldü'}>${r.ids.slice(-7).map((id, i) => html`<img key=${i} src=${BLANK} style=${mini(PIC(id))} alt=${PIC(id).title}/>`)}${n > 7 && html`<b>+${n - 7}</b>`}</div>` : html`<p>Bu kez ilk fotoğraf tamamlanmadı. Köşe parçalarından başlamak işini kolaylaştırır.</p>`}
    <dl class="sum">${!t && html`<div><dt>Fotoğraf</dt><dd>${n}</dd></div>`}<div><dt>En yüksek kombo</dt><dd id="ovcombo">${r.maxCombo}</dd></div>${!t && html`<div><dt>Hamle</dt><dd>${r.used}</dd></div><div><dt>Süre</dt><dd>${mmss(r.spent)}</dd></div>`}<div><dt>Altın</dt><dd class="g"><${I3} k="coin" s=${20}/>+${out.gold}</dd></div><div><dt>Deneyim</dt><dd>+${out.xp}</dd></div></dl>
    <button class="cta" id="again" onClick=${again}><${Icon} k="retry"/> Yeniden oyna</button>
    <div class="row"><button class="sec" id="tohome" onClick=${() => go('zen', { m: 'rekor' })}><${Icon} k="back"/> Sonsuz</button>${r.score > 0 && html`<button class="sec chb" id="share" onClick=${share}><${Icon} k="share"/> Meydan oku</button>`}</div></div></div>`;
}
// Sonsuz sayfasının Rekor Yarışı bölümü
function RekorTab({ go, open }) {
  const S = store.S, E = S.endless, run = S.runs.endless, on = run && (run.stage > 1 || run.game.used > 0), L = Object.entries(S.rk).sort((a, b) => b[1].t - a[1].t), start = fresh => { if (fresh) { S.runs.endless = null; store.quiet(); } go('game', { mode: 'endless' }); };
  const step = [1, 4, 8, 13].map(CFG.endless.size), nerede = on ? CFG.endless.size(run.stage) : 0;
  return html`<div class="rktab" id="rktab"><div class="rkana" data-whole=""><${Buyuk} k="sonsuz"/><div class="rksag"><p class="rkbas">${E.best ? html`<small>Rekor Yarışı rekorun</small>` : ''}<b id="rkbest">${E.best ? num(E.best) : 'İlk rekorunu kır!'}</b></p>
      <ol class="rkyol" aria-label="Tahta her aşamada büyür">${step.map((n, i) => html`<li key=${n} class=${nerede === n ? 'now' : ''}><i style=${mini(PIC(['tr-1', 'gr-1', 'it-1', 'tr-4'][i]))}/><b>${n}×${n}</b></li>`)}</ol>
      <ul class="rkbil"><li><${I3} k="target" s=${28}/>Aynı koşullar</li><li><${I3} k="bulb" s=${28}/>İpucu yok</li><li><${I3} k="fire" s=${28}/>Kombo puanı katlar</li></ul></div>
    <div class="cwrap"><button class="cta" id="rkstart" onClick=${() => start(false)}><${Icon} k="play"/> ${on ? html`${run.stage}. fotoğraftan devam et` : 'Yarışa başla'}</button>${on && html`<button class="sec" id="rknew" onClick=${() => start(true)}><${Icon} k="retry"/> Yeni yarış</button>`}</div></div>
    <h2 class="sech">Arkadaşlarınla</h2>${L.length ? html`<ul class="fl" id="rklist">${L.slice(0, 12).map(([k, e]) => { const t = Rekor.top(e); return html`<li key=${k}><button class="chrow" onClick=${() => open({ k: 'rekor', key: k })}><${I3} k="swords" s=${44}/><span><b>${e.me ? rkHead(e) : `${t.n} seni bekliyor`}</b><small>${e.me ? `Sen ${num(e.me.s)}` : ''}${e.me && t ? ', ' : ''}${t ? `${t.n} ${num(t.s)}` : ''} puan</small></span><${Icon} k="next"/></button></li>`; })}</ul>` : html`<p class="lead">Yarış bitince “Meydan oku”ya dokun. Arkadaşın aynı fotoğraflar ve aynı dizilişle başlar.</p>`}
    ${E.runs.length > 0 && html`<h2 class="sech">En iyi yarışların</h2><ol class="ranks" id="rkruns">${E.runs.slice(0, 5).map((r, i) => html`<li key=${i}><i>${i + 1}</i><span>${r.stage - 1} fotoğraf${r.assisted ? ', yardımlı' : ''}</span><b>${num(r.score)}</b></li>`)}</ol>`}</div>`;
}
