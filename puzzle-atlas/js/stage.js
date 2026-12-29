// Tarifli modların ortak parçaları: sonuç penceresi, öğretici, sıralama tablosu, fotoğraf kaynağı.
const stageName = d => d.mode === 'daily' ? 'Günün Resmi' : d.mode === 'marathon' ? `Maraton, ${d.no}. etap` : d.mode === 'tour' ? `Turnuva ${d.no}/4` : d.mode === 'event' ? `${EVENTS.find(e => e.id === d.ev).name} ${d.no}/6` : d.mode === 'zen' ? 'Zen Modu' : d.mode === 'meydan' ? 'Meydan okuma' : 'Düello';
const stageBest = d => (d.mode === 'daily' ? store.S.drace[d.day]?.s : d.mode === 'marathon' ? store.S.mar[d.ym]?.st[d.no]?.s : d.mode === 'tour' ? Tour.rec(d.k).st[d.no]?.s : d.mode === 'event' ? store.S.ev[d.k]?.st[d.no]?.s : 0) || 0;
const Credit = ({ l, b = BY[l.pic || l.id] }) => b ? html`<p class="credit">Fotoğraf: <a href=${'https://www.flickr.com/photos/' + b[1]} target="_blank" rel="noopener" translate="no">${b[0]}</a>, <a href="https://creativecommons.org/licenses/by/2.0/deed.tr" target="_blank" rel="noopener">CC BY 2.0</a>. Kırpıldı, rengi düzenlendi.</p>` : html`<p class="credit">Yapay zekâ ile üretilmiş temsili görsel.</p>`;
const stageCard = (d, r) => ({ mode: d.mode, level: d.level, head: stageName(d), title: d.level.title, big: num(r.s), unit: 'puan', stars: r.stars, facts: [[r.m, 'hamle'], [mmss(r.t), 'süre'], r.cb === undefined ? ['%' + r.p, 'tamamlandı'] : [r.cb, 'en yüksek kombo']], ask: d.mode === 'daily' ? 'Bugün sen de dene!' : 'Rekorumu geçebilir misin?', text: `GLOBIX, ${stageName(d)}: ${d.level.title} görselini ${r.m} hamlede, ${mmss(r.t)} sürede ${r.p === 100 ? 'tamamladım' : 'yüzde ' + r.p + ' tamamladım'}. ${num(r.s)} puan!` });

function StageSheet({ r, out, up, d, url, go, open, again, back }) {
  const gun = d.mode === 'daily', vs = gun && out.won && Gun.vs(d.day), neu = gun && !Object.keys(store.S.levels).length, l = d.level, won = out.won, zen = d.zen, code = d.mode === 'code' && store.S.duels.open[d.duel], next = d.mode === 'marathon' ? d.no < Marathon.STAGES && d.ym === Cal.month() && { mode: 'marathon', ym: d.ym, no: d.no + 1 } : d.mode === 'tour' ? d.no < 4 && Cal.weekend() && { mode: 'tour', k: d.k, no: d.no + 1 } : d.mode === 'event' ? d.no < 6 && { mode: 'event', ev: d.ev, no: d.no + 1 } : null;
  const rk = code?.rk, hide = !won && d.mech.includes('blind') || rk, rec = out.record && out.prev > 0, race = ['daily', 'tour', 'code'].includes(d.mode);
  const rows = zen || rk || code?.r ? [] : [['Hamle', r.m], ['Süre', mmss(r.t)], ...(won ? [] : [['Tamamlanan', '%' + r.p]]), ...(r.cb && !(gun && won) ? [['En yüksek kombo', r.cb]] : []), ...(gun && won ? [] : won && race ? [['Kalan hamle', `${r.left} × ${CFG.race.perMove}`], ['Kalan süre', `${r.sec} sn × ${CFG.race.perSecond}`]] : won ? [['Hamle verimi', '%' + r.mv], ['Hız', '%' + r.tm]] : []), ...(out.gold ? [['Altın', '+' + out.gold]] : [])];
  return html`<div class="veil">${won && !zen && html`<${Confetti}/>`}<div class=${'sheet win sm-' + d.mode + (won ? '' : ' lost') + (rec ? ' nrec' : '') + (gun && won ? ' gunw' : '')} id="stageend">
    ${!hide && html`<figure><button class="zoomimg" id="zoomimg" aria-label="Görseli büyüt" onClick=${() => open({ k: 'full', level: l })}><img src=${url} alt=${l.title}/></button>${won && !zen && html`<${Stars} n=${r.stars} big/>`}</figure>`}
    ${zen ? html`<h2>${l.title}</h2><div class="zsum" id="zsum"><div><b><${Count} v=${out.total} from=${out.total - 1}/></b><span>görsel koleksiyonunda</span></div><div class=${out.newBest ? 'new' : ''}><b>${out.run}</b><span>${out.newBest ? 'yeni en iyi serin!' : `üst üste, en iyin ${out.best}`}</span></div></div>` : html`
      ${!won && html`<h2>${up ? 'Süre bitti' : 'Hamleler bitti'}</h2>`}
      ${rec && html`<p class="newrec"><${I3} k="trophy" s=${30}/> ${{ daily: 'Bugünkü en iyi sonucun', marathon: 'Yeni etap rekoru', tour: 'Yeni turnuva rekoru', event: 'Yeni etkinlik rekoru' }[d.mode] || 'Yeni rekor'}</p>`}
      ${rk && won && !code.r && html`<h2>Tamamladın!</h2>`}${(won || race) && !code?.r && html`<p class="huge" id="total"><${Count} v=${r.s} from=${0} ms=${1200}/></p>`}
      ${!won && !race && html`<p>%${r.p} tamamladın. Bu etabı istediğin kadar deneyebilirsin.</p>`}${!won && race && d.mode !== 'code' && html`<p>Bitiremediğin için tamamlanan yüzde puan oldu.</p>`}`}
    ${out.news?.length > 0 && html`<ul class="news" id="news">${out.news.map(x => html`<li key=${x}><${I3} k="gift" s=${22}/> ${x}</li>`)}</ul>`}
    ${rows.length > 0 && html`<dl class="sum">${rows.map(([a, b]) => html`<div key=${a}><dt>${a}</dt><dd class=${a === 'Altın' ? 'g' : ''}>${a === 'Altın' && html`<${I3} k="coin" s=${20}/>`}${b}</dd></div>`)}</dl>`}
    ${!out.old && !rk && !(gun && won) && html`<p class="xpl" id="xpl"><${I3} k="bolt" s=${22}/>+${out.xp} deneyim${out.lig ? `, +${num(out.lig)} lig puanı` : ''}${out.season && won ? `. Toplam: ${num(out.season)}` : ''}</p>`}
    ${!hide && html`<${Fact} l=${l}/>`}
    ${vs && html`<p class=${'gvs' + (Gun.cmp(r, vs) < 0 ? ' w' : '')} id="gvs">${Gun.cmp(r, vs) < 0 ? html`<b>Arkadaşını geçtin!</b> <span>O ${vs.m} hamle, ${mmss(vs.t)} yapmıştı.</span>` : Gun.cmp(r, vs) ? html`<b>Arkadaşın önde</b> <span>${vs.m} hamle, ${mmss(vs.t)}</span>` : html`<b>Berabere!</b>`}</p>`}
    ${gun && won && (!vs || d.past || out.streak > 1) && html`<p class="soonmsg" id="dmsg">${d.past ? `${Gun.ad(d.day)} resmini bitirdin. Bugün yeni bir resim var.` : out.streak > 1 ? `${out.streak} gündür üst üste oynuyorsun!` : 'Yarın yeni bir resim geliyor. Üst üste gelirsen serin büyür.'}</p>`}
    ${gun && won && html`<button class="cta" id="share" onClick=${() => open({ k: 'share', card: Gun.card(d.day, l, r) })}><${Icon} k="share"/> Sonucunu paylaş</button>`}
    ${out.old && html`<p class="soonmsg" id="olddone">Bu düello daha önce sonuçlandı. Geçerli olan ilk sonucun gösteriliyor.</p>`}${code && html`<${CodeResult} e=${code} open=${open} go=${go}/>`}
    ${next && (won || d.mode === 'tour') && html`<button class="cta" id="next" onClick=${() => go('game', next)}>Sıradaki <${Icon} k="next"/></button>`}
    ${zen && html`<button class="cta" id="znext" onClick=${() => go('game', { mode: 'zen', id: Zen.next(d.n, l.id), n: d.n })}>Sıradaki görsel <${Icon} k="next"/></button>`}
    ${d.mode !== 'code' && html`<div class="row"><button class=${won ? 'sec' : 'cta'} id="again" onClick=${again}><${Icon} k="retry"/> Tekrar</button>${neu ? html`<button class="sec" id="totr" onClick=${() => playLevel(LEVELS[0], open, go)}><${Icon} k="play"/> Dünya turuna başla</button>` : d.past ? html`<button class="sec" id="totoday" onClick=${() => go('daily')}><${Icon} k="play"/> Bugünün resmi</button>` : ''}${!neu && !d.past && html`<button class="sec" id=${gun ? 'todaily' : 'tohome'} onClick=${back}><${Icon} k="back"/> ${{ daily: 'Takvim', marathon: 'Etaplar', tour: 'Turnuva', event: 'Etkinlik', zen: 'Resim seç' }[d.mode]}</button>`}${!hide && !gun && html`<button class="sec" id="share" onClick=${() => open({ k: 'share', card: zen ? { ...stageCard(d, r), big: `${d.n}×${d.n}`, unit: 'parça', stars: 0, facts: [[r.m, 'hamle'], [l.land || 'Dünya', 'rota'], [d.n * d.n, 'parça']], ask: 'Bir nefes al.', text: `GLOBIX Zen Modu’nda ${l.title} görselini tamamladım. Koleksiyonumda ${num(Zen.total())} görsel var!` } : stageCard(d, r) })}><${Icon} k="share"/> Paylaş</button>`}</div>`}
    ${d.mode === 'code' && html`<button class="txt" id="tohome" onClick=${back}>Düello sayfası</button>`}
  </div></div>`;
}
// ---------- Bağlantıyla meydan okuma ----------
const ChTable = ({ e }) => html`<ol class="cht" id="cht">${Chal.table(e).map((x, i) => html`<li key=${i} class=${(x.me ? 'me' : '') + (i ? '' : ' one')}>${x.me ? html`<${Face} i=${store.S.prof.av} s=${42}/>` : html`<${Initial} n=${x.n} s=${42}/>`}<span><b>${x.n}</b><small>${mmss(x.tm)}${x.a > 1 ? `, ${x.a}. deneme` : ''}${x.j ? ', ek hakla' : ''}</small></span><strong>${x.mv}<small> hamle</small></strong></li>`)}</ol>`;
const chHead = e => { const v = Chal.verdict(e), t = Chal.top(e); return { w: 'Kazandın!', l: `${t?.n} önde`, t: 'Berabere!' }[v] || 'Cevap bekleniyor'; };
const chWhy = e => { const t = Chal.top(e), d = t && Math.abs(t.mv - e.me.mv); return !t ? 'Arkadaşın cevabını gönderince burada karşılaştırırsınız.' : !Chal.cmp(e.me, t) ? 'Hamle ve süre aynı.' : d ? `${d} hamle farkla.` : 'Hamleler eşit, daha hızlı bitiren önde.'; };
// Meydan okuma penceresi: oynanmadıysa davet, oynandıysa sonuç
function ChalModal({ m, open, go, W }) {
  const e = store.S.ch[m.key], l = Chal.level(m.key); if (!e) return W('Meydan okuma', html`<p>Bu meydan okuma artık kayıtlı değil.</p>`); const t = Chal.top(e), hide = Special.of(l).includes('blind'), run = store.S.runs['meydan:' + m.key], play = () => go('game', { mode: 'meydan', ch: m.key }), mech = Special.of(l);
  if (e.me) return W(chHead(e), html`<p>${l.title}. ${chWhy(e)}</p><${ChTable} e=${e}/><button class="cta" id="chsendback" onClick=${() => open({ k: 'share', card: Chal.card(m.key) })}><${Icon} k="share"/> ${t ? 'Cevabını gönder' : 'Bağlantıyı gönder'}</button><button class="sec" id="chagain" onClick=${play}><${Icon} k="retry"/> Aynı tahtayı yeniden oyna</button>`);
  return W(`${t.n} sana meydan okuyor!`, html`<div class="chpic">${hide ? html`<${I3} k="compass" s=${96}/>` : html`<img src=${BLANK} style=${mini(l)} alt=${l.title}/>`}<span><b>${t.mv}</b> hamle</span></div>
    <p>${hide ? 'Gizli görseli' : html`<b>${l.title}</b> görselini`} ${t.mv} hamlede bitirdi${t.j ? ' (ek hakla)' : ''}. Aynı tahta seni bekliyor!</p>
    <p class="muted">Parçaları sürükleyip resmi tamamla. Az hamlede bitiren kazanır, eşitlikte süreye bakılır. ${e.b} hamle hakkın var, süre sınırı yok.${mech.length ? ` Kural: ${mech.map(k => MECH[k].name).join(' ve ')}.` : ''}</p>
    <button class="cta" id="chgo" onClick=${play}><${Icon} k="play"/> ${run ? 'Devam et' : 'Kabul et ve oyna'}</button>`);
}
// Meydan okuma tahtası bitince
function ChalSheet({ r, out, d, url, go, open, again }) {
  const e = store.S.ch[d.ch], l = d.level, won = out.won, t = e && Chal.top(e), v = e && Chal.verdict(e), neu = !Object.keys(store.S.levels).length, home = () => neu ? playLevel(LEVELS[0], open, go) : go('menu');
  if (!e) return html`<div class="veil"><div class="sheet small"><h2>Meydan okuma silinmiş</h2><button class="cta" onClick=${() => go('menu')}>Ana menü</button></div></div>`;
  const beat = won && t && Chal.cmp({ mv: r.m, tm: r.t }, t);
  return html`<div class="veil">${won && beat < 0 && html`<${Confetti}/>`}<div class=${'sheet win chw' + (won ? '' : ' lost')} id="chend">
    ${won && html`<figure><button class="zoomimg" id="zoomimg" aria-label="Görseli büyüt" onClick=${() => open({ k: 'full', level: l })}><img src=${url} alt=${l.title}/></button></figure>`}
    <h2>${won ? t ? beat < 0 ? 'Kazandın!' : beat ? `${t.n} önde kaldı` : 'Berabere!' : `${r.m} hamlede bitti!` : 'Hamleler bitti'}</h2>
    <p>${won ? t ? `Sen ${r.m}, ${t.n} ${t.mv} hamlede bitirdi.` : 'Sonucun kaydedildi.' : `%${r.p} tamamladın. İstediğin kadar yeniden deneyebilirsin.`}</p>
    ${e.me && html`<${ChTable} e=${e}/>`}
    ${(out.gold > 0 || out.xp > 0) && html`<p class="xpl" id="xpl">${out.gold > 0 && html`<${I3} k="coin" s=${22}/>+${out.gold} altın, `}<${I3} k="bolt" s=${22}/>+${out.xp} deneyim</p>`}
    ${won && html`<button class="cta" id="chsendback" onClick=${() => open({ k: 'share', card: Chal.card(d.ch) })}><${Icon} k="share"/> ${t ? 'Cevabını gönder' : 'Bağlantıyı gönder'}</button>`}
    <div class="row"><button class=${won ? 'sec' : 'cta'} id="again" onClick=${again}><${Icon} k="retry"/> Yeniden dene</button><button class="sec" id="tohome" onClick=${home}>${neu ? 'Dünya turuna başla' : 'Ana menü'}</button></div></div></div>`;
}

const playLevel = (l, open, go) => (go || App.go)('game', { mode: 'level', levelId: l.id });
const Pick3 = ({ list, now, pre, on }) => html`<div class="pick3">${list.map(([id, n, d], i) => html`<button key=${id} id=${pre + id} class=${'p3 p3' + i} aria-pressed=${now === undefined ? null : now === id} onClick=${() => on(id)}><b>${n}</b><span>${d}</span></button>`)}</div>`;
// ---------- Kısa kodla düello ----------
function RoomNew({ open, W }) { return W('Düello zorluğu', html`<p>Seçimin iki tarafta da aynı olur.</p><${Pick3} pre="rn-" list=${LEV.map(n => [n, SIZES[n][0], n === 3 ? CANLI ? '3×3 ve rahat 5×5, sade fotoğraflar' : `3×3, ${mmss(CFG.duel[3].time)}, sade fotoğraflar` : `${n}×${n}, ${mmss(CFG.duel[n].time)}`])} on=${n => CANLI ? open({ k: 'oda', code: Room.make(n), host: true }) : open({ k: 'room', id: Room.open(Room.make(n)).id })}/>`); }
function RoomSend({ text: t0, id }) {
  const text = T(t0), box = useRef(), [cp, set] = useState('');
  return html`<div class="row"><a class="cta wa" id=${id} href=${'https://wa.me/?text=' + encodeURIComponent(text)} target="_blank" rel="noopener"><${Icon} k="share"/> WhatsApp</a><button class="sec" id=${id + 'c'} onClick=${async () => set(await copyText(box.current, text))}>Kopyala</button></div><textarea class="rtext" ref=${box} readonly rows="2" aria-label="Gönderilecek mesaj" value=${text}/>${cp && html`<p class="muted" role="status">${cp === 'no' ? 'Kopyalanamadı. Kutudaki metne basılı tutup kopyala.' : 'Kopyalandı, mesaja yapıştır.'}</p>`}`;
}
function RoomModal({ m, open, go, W }) {
  const e = store.S.duels.open[m.id]; if (!e) return W('Düello', html`<p>Bu düello artık kayıtlı değil.</p>`);
  if (e.me) return W('Kodla düello', html`<${RoomEnd} e=${e} open=${open}/>`);
  const run = store.S.runs['code:' + e.id]?.endAt;
  return W('Düello kodu', html`<p class="rcode" id="rcode">${Room.show(e.rk)}</p><p><b>${SIZES[e.n][0]}</b>, ${e.n}×${e.n}, ${e.k.b} hamle, ${mmss(e.k.s)}</p>
    <ol class="rsteps"><li>Arkadaşın bu kodu Düello sayfasına girsin.</li><li>“3, 2, 1” deyip birlikte başlayın.</li><li>Bitince sonuç kodlarınızı karşılaştırın.</li></ol>
    <button class="cta" id="rgo" onClick=${() => go('game', { mode: 'code', duel: e.id })}><${Icon} k="play"/> ${run ? 'Devam et (süre akıyor)' : 'Başla'}</button>${!run && html`<${RoomSend} id="rwa" text=${Room.invite(e)}/>`}`);
}
// Biten kodlu düello: kendi sonuç kodun ve arkadaşınınkini gireceğin kutu, ikisi de varsa karşılaştırma
function RoomEnd({ e, open }) {
  const x = Duel.result(e), n = e.n > 0 ? e.n : e.size, [t, setT] = useState(''), [err, setErr] = useState(''), mine = Room.pack(e.rk, n, e.me);
  const add = ev => { ev.preventDefault(); const r = Room.add(e.id, t); if (r) return setErr(r); setErr(''); const v = Duel.result(e)?.r; Sound.play(v === 'w' ? 'record' : 'drop'); };
  return html`<div class="rend">${x ? html`<${Versus} x=${x}/>` : html`<p class="myres">Sonuç kodun</p>`}${x ? html`<p class="muted">Arkadaşın da görsün: sonuç kodun <b id="rmine">${mine}</b></p>` : html`<p class="rcode" id="rmine">${mine}</p><${RoomSend} id="rsw" text=${Room.reply(e, mine)}/>
    <form class="radd" onSubmit=${add}><label for="rthem">Arkadaşının sonuç kodu</label><div><input id="rthem" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="300" placeholder="ABCD-2345" value=${t} onChange=${ev => { setT(ev.target.value); setErr(''); }}/><button class="cta" id="radd" disabled=${!t.trim()}>Karşılaştır</button></div><p class="err" role="alert">${err}</p></form>`}
    ${x && html`<button class="cta" id="ragain" onClick=${() => CANLI ? open({ k: 'rnew' }) : open({ k: 'room', id: Room.open(Room.make(n)).id })}><${Icon} k="retry"/> Yeni kodla rövanş</button>`}</div>`;
}

// ---------- Canlı oda ----------
const liveWhy = (y, r, n) => y === 'q' ? (r === 'w' ? `${n} oyundan ayrıldı.` : 'Oyundan ayrıldın.') : y === 's' ? (r === 't' ? 'Süre doldu, ikiniz de aynı yerdeydiniz.' : r === 'w' ? 'Süre doldu, sen daha öndeydin.' : `Süre doldu, ${n} daha öndeydi.`) : r === 'w' ? 'Bulmacayı önce sen tamamladın.' : `${n} bulmacayı senden önce tamamladı.`;
const useOda = (code, host, bot) => useEffect(() => Live.hold(code, host, bot), [code]);
// Başlangıç anı gelince iki cihazda birden sayar ve oyunu açar
function useStart(i, go, code) {
  const [n, setN] = useState(0), at = Live.c === code ? Live.r(i)?.go : 0, won = Live.r(i)?.win;
  useEffect(() => { if (!at || won) return; loadPhoto(Live.def(code, i).level); let last = 0; const f = () => { const l = Math.min(3, Math.ceil((at + Live.WAIT - Live.now()) / 1000)); if (l <= 0) { clearInterval(id); return go('game', { mode: 'canli', code, i, host: Live.host, bot: Live.bot ?? undefined }); } if (l !== last) { last = l; setN(l); Sound.play('tick'); } }, id = setInterval(f, 50); f(); return () => clearInterval(id); }, [at, i]);
  return n;
}
// İki oyuncu yan yana: avatar, ad, seviye
const isBot = p => p?.bot >= 0;
const BotFace = ({ s }) => html`<s class="face botf" aria-hidden="true" style=${{ width: s + 'px', height: s + 'px', background: 'none' }}><svg viewBox="0 0 64 64" width="100%" height="100%"><circle cx="32" cy="32" r="32" fill="#7fd8ff"/><path d="M32 8v9" stroke="#14215d" stroke-width="3.5" stroke-linecap="round"/><circle cx="32" cy="8.5" r="4" fill="#ff477e"/><rect x="5" y="29" width="8" height="13" rx="4" fill="#ffd325"/><rect x="51" y="29" width="8" height="13" rx="4" fill="#ffd325"/><rect x="10" y="16" width="44" height="37" rx="13" fill="#fff"/><rect x="15" y="22" width="34" height="22" rx="9" fill="#14215d"/><circle cx="25" cy="31" r="4.2" fill="#00e5f5"/><circle cx="39" cy="31" r="4.2" fill="#00e5f5"/><path d="M27 38q5 4 10 0" stroke="#00e5f5" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg></s>`;
const PFace = ({ p, s }) => isBot(p) ? html`<${BotFace} s=${s}/>` : html`<${Face} i=${p.av} s=${s}/>`;
const OdaSide = ({ p, s = 72, w }) => html`<div class=${'os' + (w ? ' w' : '')}>${w && html`<${I3} k="crown" s=${34}/>`}${p ? html`<${PFace} p=${p} s=${s}/>` : html`<${Initial} n="?" s=${s}/>`}<b>${p ? p.n : 'Bekleniyor'}</b><small>${isBot(p) ? Bot.NAME[p.bot] + ' rakip' : p ? `Seviye ${p.lv}` : 'Kodu gönder'}</small></div>`;
const odaMe = () => ({ n: store.S.name, av: store.S.prof.av, lv: Meta.level() });
const OdaVs = ({ mid, w }) => { const r = Live.rival(); return html`<div class="ovs" id="ovs"><${OdaSide} p=${odaMe()} w=${w === 'w'}/><div class="om">${mid || html`<${I3} k="swords" s=${48}/>`}</div><${OdaSide} p=${r} w=${w === 'l'}/></div>`; };
const Count3 = ({ n }) => html`<p class="rcount" id="rcount" role="status" key=${n}>${n}</p>`;
function OdaModal({ m, open, go, close, W }) {
  const bot = m.bot >= 0; useOda(m.code, m.host, m.bot); const i = Live.next(), n = useStart(i, go, m.code), p = Room.parse(m.code), D = Live.def(m.code, i) || { n: p.n, limit: CFG.duel[p.n].time }, host = Live.c ? Live.host : m.host, r = Live.rival(), here = Live.here(), G = Live.games(), sc = Live.score(), [late, setLate] = useState(false), [busy, setBusy] = useState(0);
  useEffect(() => { const id = setTimeout(() => setLate(true), 6000); return () => clearTimeout(id); }, []);
  useEffect(() => { if (here && !bot) Sound.play('record'); }, [here]);
  if (n) return W('Hazır ol!', html`<${OdaVs}/><${Count3} n=${n}/>`);
  const info = html`<p class="oinf"><b>${SIZES[p.n][0]}</b>, ${D.n}×${D.n}, ${mmss(D.limit)}. İlk bitiren kazanır.</p>`;
  if (!Live.ok && late) return W('Bağlantı yok', html`<p id="onone">Düello sunucusuna ulaşılamadı. İnternetini kontrol et, bağlanınca oda kendiliğinden açılır.</p><button class="sec" id="ooff" onClick=${() => { const e = Room.open(m.code); Live.leave(); e ? open({ k: 'room', id: e.id }) : close(); }}>Bağlantısız oyna, sonuç kodlarını karşılaştır</button>`);
  if (Live.full()) return W('Oda dolu', html`<p id="ofull">Bu odada zaten iki kişi var. Yeni bir kod oluştur.</p><button class="cta" onClick=${() => open({ k: 'rnew' })}>Yeni kod</button>`);
  return W(bot ? 'Bilgisayara karşı' : 'Düello odası', html`${!here && !bot && html`<p class="rcode" id="rcode">${Room.show(m.code)}</p>`}<${OdaVs}/>
    <p class=${'rwho' + (here ? ' on' : '')} id="rwho" role="status">${bot ? 'Rakibin bilgisayar. Hazır olunca başlat!' : !Live.ok ? 'Bağlanıyor…' : Live.empty() ? 'Oda henüz açık değil. Kodu kontrol et ya da arkadaşının odayı açmasını iste.' : here ? (host ? `${r.n} geldi! Oyunu başlatabilirsin.` : `Hazırsın. ${r.n} oyunu başlatınca birlikte oynayacaksınız.`) : r?.s === 4 ? `${r.n} odadan ayrıldı.` : r ? `${r.n} şu an oyun ekranında değil.` : 'Arkadaşın bekleniyor…'}</p>
    ${host ? html`<fieldset class="ogs" id="ogs"><legend>Kaç oyun oynansın?</legend><div>${[1, 3, 5].map(g => html`<button key=${g} id=${'og-' + g} aria-pressed=${G === g} disabled=${i > 0 && !sc.over} onClick=${() => { if (Live.d?.a) Live.d.a.g = g; Live.say({ g }); Sound.play('tap'); Live.draw(); }}><b>${g}</b><span>${g === 1 ? 'tek oyun' : `${(g + 1) / 2} alan kazanır`}</span></button>`)}</div></fieldset>
      <button class="cta" id="ostart" disabled=${!here || !Live.seat || busy} onClick=${async () => { setBusy(1); if (!await Live.start(i)) { setBusy(0); open({ k: 'toast', text: 'Başlatılamadı. İnternetini kontrol et.' }); } }}><${Icon} k="play"/> Oyunu başlat</button>`
    : r && html`<p class="oinf" id="oinf"><b>${G === 1 ? 'Tek oyun' : `${G} oyunluk maç, ${(G + 1) / 2} alan kazanır`}</b></p>`}${info}
    ${host && !here && !bot && html`<${RoomSend} id="rwa" text=${Room.invite({ rk: m.code, n: p.n })}/>`}`);
}
// Oyun sırasında iki oyuncunun durumu
function OdaBar({ i, pct }) {
  const r = Live.rival(), s = Live.score(i), a = Live.seat || 'a', b = a === 'a' ? 'b' : 'a', on = r?.i === i, k = on ? r.k : 0, t = !Live.ok ? 'bağlanıyor…' : !r || r.s === 4 ? 'ayrıldı' : !Live.here() ? 'bağlantısı koptu' : on ? `%${k}` : '%0', Z = s.over ? { a: 0, b: 0 } : s;
  const side = (p, id, k, t) => html`<div class="ob" id=${id}><${PFace} p=${p} s=${38}/><span><b>${p.n}</b><small>${isBot(p) ? Bot.NAME[p.bot] : `Sv. ${p.lv}`} · <em>${t}</em></small><i><u style=${{ width: k + '%' }}/></i></span></div>`;
  return html`<div class="obar" id="obar">${side(odaMe(), 'ome', pct, `%${pct}`)}<strong id="oscore">${Z[a]}–${Z[b]}</strong>${side(r || { n: 'Arkadaşın', av: 0, lv: 1 }, 'rival', k, t)}</div>`;
}
function OdaEnd({ w, r, d, go }) {
  const i = d.no + 1, n = useStart(i, go, d.c), s = Live.score(i), a = Live.seat || 'a', b = a === 'a' ? 'b' : 'a', rv = Live.rival(), name = rv?.n || 'Arkadaşın', me = Live.me?.rd >= i, he = rv?.rd >= i, gone = !rv || rv.s === 4, G = Live.games(), big = s.over && G > 1, quit = () => { Live.leave(); go('duel'); };
  const head = big ? (s.over === 't' ? 'Maç berabere!' : s.over === a ? 'Maçı kazandın!' : `Maçı ${name} kazandı`) : r === 'w' ? 'Kazandın!' : r === 't' ? 'Berabere!' : `${name} kazandı`;
  return html`<div class="veil"><div class="sheet small oend" id="oend" role="dialog" aria-label=${head}>${(big ? s.over === a : r === 'w') && html`<${Confetti}/>`}<h2 id="dres">${head}</h2><p>${liveWhy(w.y, r, name)}</p>
    <${OdaVs} w=${big ? s.over === a ? 'w' : s.over === b ? 'l' : '' : r} mid=${html`<strong class="osc" id="osc">${s[a]}–${s[b]}</strong>`}/>
    <p class="ores" id="ores"><span>%${w['k' + a]}, ${w['m' + a]} hamle</span><span>%${w['k' + b]}, ${w['m' + b]} hamle</span></p>
    ${n ? html`<${Count3} n=${n}/>` : gone ? html`<p class="rwho" id="rwho" role="status">${name} odadan ayrıldı.</p>` : html`<h3 id="oask">${s.over ? 'Rövanş ister misin?' : `${s.n + 1}. oyuna hazır mısın?`}</h3>${(me || he) && html`<p class=${'rwho' + (he ? ' on' : '')} id="rwho" role="status">${me ? he ? 'Başlıyor…' : `${name} bekleniyor…` : s.over ? `${name} rövanş istiyor!` : `${name} hazır!`}</p>`}
      ${!me && html`<button class="cta" id="onext" onClick=${() => { Sound.play('tap'); Live.say({ rd: i, s: 0 }); Live.sync(); Live.draw(); }}><${Icon} k="play"/> ${s.over ? 'Evet, rövanş!' : 'Hazırım'}</button>`}`}
    ${!n && html`<button class="txt" id="oquit" onClick=${quit}>${gone || s.over ? 'Düello sayfası' : 'Maçtan çık'}</button>`}</div></div>`;
}
const OdaQuit = ({ close, go, W }) => W('Oyundan çık', html`<p>${Live.bot !== null ? 'Şimdi çıkarsan maç yarıda kalır.' : 'Şimdi çıkarsan bu oyunu arkadaşın kazanır.'}</p><div class="row"><button class="sec" id="ostay" onClick=${close}>Devam et</button><button class="sec danger" id="oleave" onClick=${() => { Live.leave(); go('duel'); }}>Çık</button></div>`);

const duelLine = m => m.p === 100 ? `${num(m.s)} puan, ${m.m} hamle${m.t ? ', ' + mmss(m.t) : ''}` : `%${m.p} tamamladı`;
const shareText = (text, open, title = 'Kodu gönder') => open({ k: 'text', title, text });
// Panoya yazar ve gerçekten yazılıp yazılmadığına bakar: 'yes' okunup doğrulandı, 'maybe' tarayıcı kabul etti ama okutmuyor, 'no' yazılmadı
async function copyText(box, text) {
  const put = e => { e.clipboardData.setData('text/plain', text); e.preventDefault(); }, quick = p => Promise.race([p, new Promise((_, no) => setTimeout(no, 1500))]); let sent = false;
  box.focus(); box.select(); box.setSelectionRange(0, text.length);
  document.addEventListener('copy', put); try { sent = document.execCommand('copy'); } catch {} document.removeEventListener('copy', put);
  try { await quick(navigator.clipboard.writeText(text)); sent = true; } catch {}
  try { if ((await navigator.permissions.query({ name: 'clipboard-read' })).state === 'granted') return (await quick(navigator.clipboard.readText())).replace(/\r/g, '') === text ? 'yes' : 'no'; } catch {}
  return sent ? 'maybe' : 'no';
}
const COPY = { yes: 'Kopyalandı. Panodan okunup doğrulandı.', maybe: 'Kopyalama isteği gönderildi, ama bu tarayıcı panoyu denetletmiyor. Yapıştırınca metin çıkmazsa yukarıdan seçip elle kopyala.', no: 'Tarayıcı kopyalamaya izin vermedi. Metin seçili: üstüne basılı tutup “Kopyala”yı seç ya da Ctrl+C (Mac’te ⌘C) kullan.' };
function CopyBox({ text: t0 }) {
  const text = T(t0), box = useRef(), [st, setSt] = useState(''), send = async () => { try { await navigator.share({ text }); } catch (e) { if (e.name !== 'AbortError') setSt('Paylaşım menüsü açılamadı. Metni kopyalayıp gönderebilirsin.'); } };
  return html`<textarea id="sharetext" ref=${box} readonly rows="7" aria-label="Gönderilecek metin" value=${text} onFocus=${e => e.target.select()}/>
    <button class="cta" id="docopy" onClick=${async () => { setSt(''); setSt(COPY[await copyText(box.current, text)]); }}><${Icon} k="check"/> Kopyala</button>
    ${navigator.share && html`<button class="sec" id="dosend" onClick=${send}><${Icon} k="share"/> Uygulama seçip gönder</button>`}
    <p class="muted" id="copied" role="status">${st || 'Metni kopyalayıp arkadaşına mesajla gönder.'}</p>`;
}
// Sonuç karşılaştırması: puan, süre, hamle ve kazanan
function Versus({ x }) {
  const a = x.me, b = x.them, line = (n, v, w) => html`<tr key=${n}><th scope="row">${n}</th>${[a, b].map((m, i) => html`<td key=${i} class=${w && w(m, i ? a : b) ? 'w' : ''}>${v(m)}</td>`)}</tr>`;
  const why = x.live ? liveWhy(x.live, x.r, x.n) : x.r === 't' ? 'Puanlarınız ve süreleriniz eşit.' : a.s === b.s ? 'Puanlar eşit, daha hızlı bitiren kazandı.' : `Puan farkı ${num(Math.abs(a.s - b.s))}.`;
  return html`${x.r === 'w' && html`<${Confetti}/>`}<div class="face2"><span class=${x.r === 'w' ? 'w' : ''}>${x.r === 'w' && html`<${I3} k="crown" s=${44}/>`}<${Face} i=${store.S.prof.av} s=${76}/><b>Sen</b></span><${I3} k=${x.r === 't' ? 'handshake' : 'swords'} s=${52}/><span class=${x.r === 'l' ? 'w' : ''}>${x.r === 'l' && html`<${I3} k="crown" s=${44}/>`}<${Initial} n=${x.n} s=${76}/><b>${x.n}</b></span></div><h2 id="dres">${{ w: 'Kazandın!', l: `${x.n} kazandı`, t: 'Berabere' }[x.r]}</h2><p>${why}</p><table class="cmp" id="cmp"><thead><tr><td/><th scope="col" class=${x.r === 'w' ? 'w' : ''}>Sen</th><th scope="col" class=${x.r === 'l' ? 'w' : ''}>${x.n}</th></tr></thead><tbody>
    ${!x.live && html`${line('Puan', m => num(m.s), (m, o) => m.s > o.s)}${line('Süre', m => mmss(m.t))}`}${line('Hamle', m => m.m)}${line('Tamamlanan', m => '%' + m.p)}</tbody></table>`;
}
function CodeResult({ e, open, go }) {
  if (e.live) return html`<${Versus} x=${e}/><button class="cta" onClick=${() => open({ k: 'rnew' })}><${I3} k="swords" s=${28}/> Yeni düello</button>`;
  if (e.rk) return html`<${RoomEnd} e=${e} open=${open}/>`;
  const x = Duel.result(e), l = PIC(e.lv), n = e.n > 0 ? e.n : e.size, reply = x && x.from && x.from !== 'me' && x.seed !== undefined;
  return html`${x && html`<${Versus} x=${x}/><p class="muted">${l.title}, ${n}×${n}. İkiniz de aynı görseli, aynı dizilimi, aynı hamle hakkını ve aynı süreyi kullandınız.</p>`}
    ${!x && html`<p>Sonucun kaydedildi. Şimdi kodu arkadaşına gönder, o da aynı tahtayı çözsün.</p>`}${reply && html`<p>${x.n} sonucu görsün diye yanıt kodunu gönder.</p>`}
    ${(!x || reply) && html`<button class="cta" id="sendduel" onClick=${() => shareText(Duel.text(x ? Duel.entry(x) : e), open, x ? 'Yanıt kodun' : 'Meydan okuma kodun')}><${Icon} k="share"/> ${x ? 'Yanıt kodunu gönder' : 'Meydan okuma kodunu gönder'}</button>`}
    ${x?.u && html`<button class="sec" id="rematch" onClick=${() => go('game', { mode: 'code', duel: Duel.create(n, x.u, true).id })}><${Icon} k="retry"/> Rövanş iste</button>`}`;
}

// Mekaniklerin elle denenen kısa öğreticisi: 2×2'lik gerçek bir tahta
const LESSON = {
  rot: () => new Game({ n: 2, cells: [0, 1, 2, 3], free: true, rot: [0, 0, 0, 2] }), miss: () => new Game({ n: 2, cells: [0, 1, 2, 3], free: true, miss: { v: 1, opts: [{ x: .5, y: .5 }, { x: 1, y: 0 }, { x: 0, y: .5 }], ok: 1, bad: [] } }),
  mem: () => new Game({ n: 2, cells: [1, 0, 3, 2], free: true }), blind: () => new Game({ n: 2, cells: [2, 3, 0, 1], free: true }), lock: () => new Game({ n: 2, cells: [3, 0, 1, 2], free: true, locks: [{ v: 2, need: 1 }] }),
  time: () => new Game({ n: 2, cells: [3, 0, 1, 2], free: true, time: 40 }), perf: () => new Game({ n: 2, cells: [1, 0, 3, 2], par: 1, budget: 1 }),
};
function Lesson({ list, done, solo }) {
  const [i, setI] = useState(0), [won, setWon] = useState(false), [look, setLook] = useState(false), [, f] = useState(0), host = useRef(), R = useRef({}).current, m = list[i], M = MECH[m], pic = PIC('daily-8');
  const start = () => {
    clearTimeout(R.t); const g = R.g = LESSON[m](), v = R.v; setWon(false); v.G = g; v.locked = false; v.el.classList.toggle('mem', m === 'mem'); v.whole(false); v.setup(2, pic.img, g.cells); if (m === 'mem') { v.locked = true; setLook(true); R.t = setTimeout(() => { setLook(false); v.locked = false; }, 2200); } f(x => x + 1);
  };
  const after = res => { const v = R.v, g = R.g; v.update(g.cells); if (res.made?.length) { v.attract(res); setTimeout(() => { if (R.v !== v || !v.el.isConnected) return; v.celebrate({ ...res, points: 0 }); Sound.play('merge', res.made.length); }, JOIN); } if (res.opened?.length) { Sound.play('open'); v.pulse(res.opened); } f(x => x + 1); if (g.won) { v.locked = true; setTimeout(() => { if (R.v === v && R.g === g) { v.whole(true); Sound.play('win'); setWon(true); } }, 420); } else if (g.lost) setTimeout(start, 700); };
  useEffect(() => { R.v = new BoardView(host.current, (p, dr, dc) => { const r = R.g.move(p, dr, dc); if (!r) return false; after(r); return true; }); R.v.onTurn = p => { const r = R.g.rotate(p); if (!r) return false; Sound.play('turn'); after(r); return true; }; window.PA_LESSON = R; const c = setInterval(() => { if (m === 'time' && R.g?.time && !R.g.won) { R.g.time = Math.max(1, R.g.time - .5); f(x => x + 1); } }, 500); start(); return () => { clearInterval(c); clearTimeout(R.t); R.v.destroy(); R.v = null; }; }, [m]);
  const next = () => { store.S.tut[m] = 1; store.save(); Sound.play('tap'); if (i + 1 < list.length) setI(i + 1); else done(); };
  return html`<div class="veil"><div class="sheet small lesson" id="lesson" role="dialog" aria-label=${M.name}><p class="lk1"><${I3} k=${M3[m]} s=${64}/></p><h2>${M.name}</h2><p>${M.how}</p>
    <div class="lwrap"><div class="board" ref=${host}/>${look && html`<img class="peek" src=${pic.img} alt=""/>`}</div>
    ${m === 'miss' && R.g?.miss && html`<div class="tray"><div>${R.g.miss.opts.map((o, k) => html`<button key=${k} id=${'opt-' + k} disabled=${R.g.miss.bad.includes(k)} aria-label=${`${k + 1}. seçenek`} onClick=${() => { const r = R.g.guess(k); if (!r) return; if (r.wrong) { Sound.play('bad'); f(x => x + 1); } else after(r); }} style=${{ backgroundImage: `url("${pic.img}")`, backgroundSize: '200% 200%', backgroundPosition: `${o.x * 100}% ${o.y * 100}%` }}/>`)}</div></div>`}
    ${m === 'time' && R.g && html`<p class="ltime"><b>${Math.ceil(R.g.time)}</b> saniye</p>`}${m === 'perf' && html`<p class="ltime"><b>${R.g ? Math.max(0, R.g.left) : 1}</b> hamlen var</p>`}
    ${won ? html`<button class="cta" id="lnext" onClick=${next}><${Icon} k="check"/> ${i + 1 < list.length ? 'Anladım, sıradaki' : solo ? 'Anladım' : 'Anladım, başla'}</button>` : html`<button class="txt" id="lskip" onClick=${next}>Öğreticiyi geç</button>`}</div></div>`;
}

// Sıralama tablosu. Sunucu yoksa yalnızca oyuncunun kendi satırı ve açık bir not görünür.
function Board({ bid, mine, go, unit = 'puan', small }) {
  const [tab, setTab] = useState('all'), [d, setD] = useState(null), [err, setErr] = useState(''), live = Net.on && !!Net.A;
  const load = async () => { try { const r = await (tab === 'all' ? Net.top(bid) : Net.mates(bid)); setD({ ...r, tab }); setErr(''); } catch (e) { setErr(Net.say(e)); } };
  useEffect(() => { if (!live) return; setD(null); load(); const id = setInterval(() => { if (!document.hidden) load(); }, 30000); return () => clearInterval(id); }, [bid, tab, live, mine]);
  const row = (x, i) => html`<li key=${x.id} class=${x.id === (Net.A?.uid || 'me') ? 'me' : ''}><i>${i}</i><${Face} i=${x.av} s=${34}/><span>${x.n}${x.id === (Net.A?.uid || 'me') ? ' (sen)' : ''}</span><b>${num(x.s)}</b></li>`;
  // Çevrimiçi sıralama kapalıyken yalnızca oyuncunun kendi sonucu görünür (açmak için: js/online.js)
  if (!live) return html`<div class="bd" data-bid=${bid}>${mine > 0 ? html`<ol class="ranks bl">${row({ id: 'me', n: store.S.name, av: store.S.prof.av, s: mine }, '–')}</ol>` : null}
    ${Net.on && html`<div class="offl" id="offl"><${Icon} k="info"/><p><b>Sıralama için hesap gerekli</b>Kayıt olunca puanın dünya ve arkadaş sıralamasına girer.</p><button class="cta" onClick=${() => go('auth')}>Kayıt ol</button></div>`}</div>`;
  const rows = d?.tab === tab ? d.rows : null;
  return html`<div class="bd" data-bid=${bid}><div class="tabs"><button aria-pressed=${tab === 'all'} onClick=${() => setTab('all')}>Dünya</button><button id="tab-fr" aria-pressed=${tab === 'fr'} onClick=${() => setTab('fr')}>Arkadaşlar</button></div>
    ${err ? html`<p class="neterr">${err} <button class="txt" onClick=${load}>Yenile</button></p>` : !rows ? html`<p class="lead">Yükleniyor…</p>` : rows.length ? html`<ol class="ranks bl" id="blist">${rows.slice(0, small || 50).map((x, i) => row(x, i + 1))}${tab === 'all' && d.me && !rows.slice(0, small || 50).some(x => x.id === Net.A.uid) ? row(d.me, d.rank) : ''}</ol>${tab === 'all' && html`<p class="lead">${num(d.all)} oyuncu${d.rank ? `, sıran ${d.rank}` : ', henüz puanın yok'}</p>`}` : html`<p class="lead">Henüz kimse oynamadı. İlk sen ol!</p>`}${tab === 'fr' && d?.none && html`<button class="sec" onClick=${() => go('friends')}><${Icon} k="users"/> Arkadaş ekle</button>`}</div>`;
}
