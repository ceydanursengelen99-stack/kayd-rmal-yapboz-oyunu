// Günlük yarış sayfası, ödül kutuları ve kişisel rekorlar.
const JADET = { hint: 'ipucu', peek: 'resim', undo: 'geri alma', magnet: 'mıknatıs', extra: 'ek hamle' };
function StopClaim({ s }) {
  const [got, set] = useState(false);
  return html`<div class="claim" id=${'claim-' + s.id}><${I3} k=${got ? 'chesto' : 'chest'} s=${52}/><span><b>${s.name} tamam!</b><small>${got ? 'Ödülün eklendi' : `${s.gold} altın ve 1 ${JADET[s.jok]} jokeri`}</small></span>${got ? html`<${Icon} k="check"/>` : html`<button class="cta" onClick=${() => { if (store.claimStop(s)) { set(true); Sound.play('chest'); } }}>Al</button>`}</div>`;
}
function CountryClaim({ c, open }) {
  return html`<div class="claim big" id=${'claim-' + c.code}><${I3} k="trophy" s=${48}/><span><b>${c.name} tamamlandı!</b><small>${num(CFG.countryGold)} altın ve her jokerden ${CFG.countryJokers} tane</small></span><button class="cta" onClick=${() => { if (store.claimCountry(c)) { Sound.play('chest'); open({ k: 'travel', code: c.code }); } }}>Al</button></div>`;
}
const until = () => { const s = (Cal.ends.day() - Cal.now()) / 1000; return `${s / 3600 | 0} sa ${String(s / 60 % 60 | 0).padStart(2, '0')} dk`; };
function Daily({ go, open }) {
  const [, f] = useState(0); useEffect(() => { const id = setInterval(() => f(x => x + 1), 15000); return () => clearInterval(id); }, []);
  const S = store.S, d = store.daily(), l = d.level, mine = S.drace[d.key], best = mine?.s || 0, done = S.daily[d.key], log = S.dlog[d.key], A = store.dailyStats(), run = S.runs.daily, going = run && run.day === d.key && run.level === l.id && run.game.spent > 0, streak = store.streak();
  const days = [...Array(28)].map((_, i) => { const x = store.day(27 - i), k = store.today(x); return { k, n: x.getDate(), on: S.daily[k], now: i === 27, x }; });
  return html`<section class="page dailyp"><${Top} title="Günlük Yarış" go=${go}><span class="chip" id="streak"><${I3} k="fire" s=${22}/> ${streak} gün</span></${Top}>
    <div class=${'dhero' + (done ? ' seen' : '')}><${Photo} l=${l} alt=${l.title}/><${I3} k="trophy" s=${104}/><div><${Flag} c=${l.country}/><b>${l.land}</b><span>${l.title}</span></div></div>
    <div class="count"><${I3} k="watch" s=${40}/><span>Yarışın bitmesine</span><b>${until()}</b></div>
    <div class="dbox"><p>${best ? html`Bugünkü rekorun <b id="dbest">${num(best)}</b>. %${mine.p} tamamlandı, ${mine.m} hamle, ${mmss(mine.t)}. İlk denemen ${num(mine.f ?? mine.s)}, toplam ${mine.n} deneme.` : html`<span class="facts"><i><${I3} k="puzzle" s=${26}/>36 parça</i><i><${I3} k="watch" s=${26}/>${mmss(CFG.daily.time)}</i><i><${I3} k="coin" s=${26}/>${CFG.daily.gold + CFG.daily.streakGold * Math.min(CFG.daily.streakMax, streak)} altın</i></span>Dizilim herkeste aynı, joker yok.`}</p>
      <button class="cta" id="dplay" onClick=${() => go('game', { mode: 'daily' })}><${Icon} k="play"/> ${going ? 'Devam et' : done ? 'Rekorunu geliştir' : 'Yarışa başla'}</button>${best > 0 && html`<button class="sec" id="dshare" onClick=${() => open({ k: 'share', card: stageCard({ mode: 'daily', level: l }, { ...mine, stars: 0 }) })}><${Icon} k="share"/> Skor kartını paylaş</button>`}
      <p class="muted">Yeni yarış her gün Türkiye saatiyle 00.00’da başlar.</p></div>
    ${Net.on && html`<h2 class="sech">Bugünün sıralaması</h2>`}<${Board} bid=${'d_' + d.key} mine=${best} go=${go}/>
    <h2 class="sech">Puan nasıl hesaplanır?</h2><p class="lead">Bitirme ${num(CFG.race.done)}, kalan her hamle ${CFG.race.perMove}, kalan her saniye ${CFG.race.perSecond} puan. Bitiremezsen her yüzde 50 puandır. İstediğin kadar deneyebilirsin: lige o günün en iyi puanı girer, ilk denemen ayrıca saklanır. Süre başlayınca oyundan çıksan da akar.</p>
    <h2 class="sech">Rekorların</h2><div class="tiles" id="drec">${[['En yüksek puan', A.best ? num(A.best) : '–'], ['En hızlı', A.time ? mmss(A.time) : '–'], ['En az hamle', A.moves || '–'], ['En uzun seri', A.long ? A.long + ' gün' : '–'], ['Tamamlanan gün', A.days], ['Vizeler', `${DAILY.filter(l => S.world[l.id]).length}/${DAILY.length}`]].map(([a, b]) => html`<div key=${a}><b>${b}</b><span>${a}</span></div>`)}</div>
    <h2 class="sech">Son 4 hafta</h2><div class="cal">${days.map(x => html`<button key=${x.k} class=${(x.on ? 'got' : '') + (x.now ? ' now' : '')} aria-label=${x.x.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + (x.on ? ', ' + num(x.on) + ' puan' : ', oynanmadı')} onClick=${() => open({ k: 'toast', text: `${x.x.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}: ${x.on ? num(x.on) + ' puan' + (S.drace[x.k] ? '' : ' (eski puanlama)') : x.now ? 'henüz tamamlamadın' : 'oynanmadı'}` })}>${x.on ? html`<${Icon} k="check"/>` : x.n}</button>`)}</div></section>`;
}
// Kişisel rekorlar: yalnızca yardımsız oyunlardan
function MyRecords() {
  const S = store.S, R = LEVELS.map(l => ({ l, r: S.levels[l.id] })).filter(x => x.r && x.r.best), top = (k, lo) => R.filter(x => x.r[k]).sort((a, b) => lo ? a.r[k] - b.r[k] : b.r[k] - a.r[k])[0], b = top('best'), c = top('cb'), A = store.dailyStats();
  const fast = [3, 4, 5, 6].map(n => { const x = R.filter(x => x.l.n === n && x.r.tm).sort((a, b) => a.r.tm - b.r.tm)[0]; return [`En hızlı ${n}×${n}`, x ? mmss(x.r.tm) : '–', x?.l.title]; });
  const rows = [['En yüksek puan', b ? num(b.r.best) : '–', b?.l.title], ['En uzun kombo', store.maxCombo() || '–', c && c.r.cb >= (S.endless.cb || 0) ? c.l.title : S.endless.cb ? 'Sonsuz Mod' : ''], ...fast, ['Sonsuz mod', S.endless.best ? num(S.endless.best) : '–', S.endless.runs[0] && `en çok ${Math.max(...S.endless.runs.map(r => r.stage)) - 1} görsel`], ['Günlük yarış', A.best ? num(A.best) : '–', A.long ? `en uzun seri ${A.long} gün` : '']];
  return html`<p class="lead">Jokersiz oyunlardaki en iyi sonuçların</p><div class="tiles rec" id="myrec">${rows.map(([a, v, s]) => html`<div key=${a}><b>${v}</b><span>${a}</span>${s && html`<small>${s}</small>`}</div>`)}</div>`;
}
// Ana menüde yer almayan iki serbest mod
function FreePlay({ go }) {
  const r = store.S.runs.endless, on = r && (r.stage > 1 || r.game.used);
  return html`<h2 class="sech">Serbest oyun</h2><div class="cont" id="freeplay">${[['endless', 'inf', 'Sonsuz Mod', on ? `Devam et: ${r.stage}. görseldesin` : 'Bitirdikçe yeni görsel gelir, rekorunu kır', () => go('game', { mode: 'endless' })], ['zen', 'lotus', 'Zen Modu', 'Resmini seç, süresiz ve hamlesiz oyna', () => go('zen')]].map(([id, k, t, d, f]) => html`<div key=${id}><button id=${id} onClick=${f}><${I3} k=${k} s=${46}/><span><b>${t}</b><small>${d}</small></span></button></div>`)}</div>`;
}
