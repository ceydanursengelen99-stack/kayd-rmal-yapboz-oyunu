// Günün Resmi sayfası, ödül kutuları ve kişisel rekorlar.
function StopClaim({ s }) {
  const [got, set] = useState(false);
  return html`<div class="claim" id=${'claim-' + s.id}><${I3} k=${got ? 'chesto' : 'chest'} s=${52}/><span><b>${s.name} tamam!</b><small>${got ? 'Ödülün eklendi' : `${s.gold} altın`}</small></span>${got ? html`<${Icon} k="check"/>` : html`<button class="cta" onClick=${() => { if (store.claimStop(s)) { set(true); Sound.play('chest'); } }}>Al</button>`}</div>`;
}
function CountryClaim({ c, open }) {
  return html`<div class="claim big" id=${'claim-' + c.code}><${I3} k="trophy" s=${48}/><span><b>${c.name} tamamlandı!</b><small>${num(CFG.countryGold(c))} altın</small></span><button class="cta" onClick=${() => { if (store.claimCountry(c)) { Sound.play('chest'); open({ k: 'travel', code: c.code }); } }}>Al</button></div>`;
}
const until = () => { const s = (Cal.ends.day() - Cal.now()) / 1000; return `${s / 3600 | 0} sa ${String(s / 60 % 60 | 0).padStart(2, '0')} dk`; };
function Daily({ go, open }) {
  const [, f] = useState(0); useEffect(() => { const id = setInterval(() => f(x => x + 1), 15000); return () => clearInterval(id); }, []);
  const S = store.S, d = store.daily(), l = d.level, mine = S.drace[d.key], best = mine?.s || 0, done = S.daily[d.key], log = S.dlog[d.key], A = store.dailyStats(), run = S.runs.daily, going = run && run.day === d.key && run.level === l.id && run.game.n === d.n && run.game.spent > 0, streak = store.streak();
  const days = [...Array(28)].map((_, i) => { const x = store.day(27 - i), k = store.today(x); return { k, n: x.getDate(), on: S.daily[k], now: i === 27, x }; });
  const vs = Gun.vs(d.key), full = mine?.p === 100;
  return html`<section class="page dailyp"><${Top} title="Günün Resmi" go=${go}><span class="chip" id="streak"><${I3} k="fire" s=${22}/> ${streak} gün</span></${Top}>
    <div class=${'dhero' + (done ? ' seen' : '')}><${Photo} l=${l} alt=${l.title}/><div><${Flag} c=${l.country}/><b>${l.land}</b><span>${l.title}</span></div></div>
    <div class="dbox"><p>${best ? full ? html`<b class="dres" id="dbest">${mine.m} hamle, ${mmss(mine.t)}</b> Bugünün resmini bitirdin.` : html`<b class="dres" id="dbest">%${mine.p}</b> Az kaldı, bir daha dene!` : html`<span class="facts"><i><${I3} k="puzzle" s=${26}/>${CFG.daily.size ** 2} parça</i><i><${I3} k="watch" s=${26}/>${mmss(CFG.daily.time)}</i><i><${I3} k="coin" s=${26}/>${CFG.daily.gold + CFG.daily.streakGold * Math.min(CFG.daily.streakMax, streak)} altın</i></span>Bugün herkes aynı resmi yapıyor.`}</p>
      ${vs && html`<p class="gvs" id="gvs"><b>Arkadaşın</b> <span>${vs.m} hamle, ${mmss(vs.t)}</span></p>`}
      <button class="cta" id="dplay" onClick=${() => go('game', { mode: 'daily' })}><${Icon} k="play"/> ${going ? 'Devam et' : done ? 'Yeniden oyna' : 'Oyna'}</button>${full && html`<button class="sec" id="dshare" onClick=${() => open({ k: 'share', card: Gun.card(d.key, l, mine) })}><${Icon} k="share"/> Sonucunu paylaş</button>`}
      <p class="muted">${streak ? `${streak} günlük serin var. ` : ''}Yeni resme ${until()} kaldı.</p></div>
    ${Net.on && html`<h2 class="sech">Bugünün sıralaması</h2><${Board} bid=${'d_' + d.key} mine=${best} go=${go}/>`}
    <h2 class="sech">Rekorların</h2><div class="tiles" id="drec">${[['En yüksek puan', A.best ? num(A.best) : '–'], ['En hızlı', A.time ? mmss(A.time) : '–'], ['En az hamle', A.moves || '–'], ['En uzun seri', A.long ? A.long + ' gün' : '–'], ['Tamamlanan gün', A.days], ['Vizeler', `${DAILY.filter(l => S.world[l.id]).length}/${DAILY.length}`]].map(([a, b]) => html`<div key=${a}><b>${b}</b><span>${a}</span></div>`)}</div>
    <h2 class="sech">Son 4 hafta</h2><div class="cal">${days.map(x => html`<button key=${x.k} class=${(x.on ? 'got' : '') + (x.now ? ' now' : '')} aria-label=${x.x.toLocaleDateString(LOC(), { day: 'numeric', month: 'long' }) + (x.on ? ', ' + num(x.on) + ' puan' : ', oynanmadı')} onClick=${() => open({ k: 'toast', text: `${x.x.toLocaleDateString(LOC(), { day: 'numeric', month: 'long' })}: ${x.on ? num(x.on) + ' puan' + (S.drace[x.k] ? '' : ' (eski puanlama)') : x.now ? 'henüz tamamlamadın' : 'oynanmadı'}` })}>${x.on ? html`<${Icon} k="check"/>` : x.n}</button>`)}</div></section>`;
}
// Kişisel rekorlar: yalnızca yardımsız oyunlardan
function MyRecords() {
  const S = store.S, R = LEVELS.map(l => ({ l, r: S.levels[l.id] })).filter(x => x.r && x.r.best), top = (k, lo) => R.filter(x => x.r[k]).sort((a, b) => lo ? a.r[k] - b.r[k] : b.r[k] - a.r[k])[0], b = top('best'), c = top('cb'), A = store.dailyStats();
  const fast = [3, 4, 5, 6].map(n => { const x = R.map(x => ({ l: x.l, r: (x.r.n || CFG.was(x.l.no)) === n ? x.r : x.r.eski?.[n] || {} })).filter(x => x.r.tm).sort((a, b) => a.r.tm - b.r.tm)[0]; return [`En hızlı ${n}×${n}`, x ? mmss(x.r.tm) : '–', x?.l.title]; });
  const rows = [['En yüksek puan', b ? num(b.r.best) : '–', b?.l.title], ['En uzun kombo', store.maxCombo() || '–', c && c.r.cb >= (S.endless.cb || 0) ? c.l.title : S.endless.cb ? 'Rekor Yarışı' : ''], ...fast, ['Koleksiyonum', num(Zen.total()), 'Zen Modu’nda tamamlanan görsel'], ['En iyi seri', S.zen.best || '–', 'üst üste görsel'], ...(S.endless.best ? [['Rekor Yarışı', num(S.endless.best), S.endless.runs[0] && `en çok ${Math.max(...S.endless.runs.map(r => r.stage)) - 1} görsel`]] : []), ...(A.best || store.acik('daily') ? [['Günün Resmi', A.best ? num(A.best) : '–', A.long ? `en uzun seri ${A.long} gün` : '']] : [])];
  return html`<p class="lead">Altınla devam etmeden aldığın en iyi sonuçların</p><div class="tiles rec" id="myrec">${rows.map(([a, v, s]) => html`<div key=${a}><b>${v}</b><span>${a}</span>${s && html`<small>${s}</small>`}</div>`)}</div>`;
}
