// Kayıt/giriş, arkadaşlar ve arkadaşla yarış ekranları.
const AV = [['compass', '#2f6a63', '#f5eedd'], ['plane', '#b98a2c', '#fffbf2'], ['star', '#7c4a3a', '#f3d9a4'], ['flame', '#c4553a', '#fff1dc'], ['map', '#5d7a62', '#fffbf2'], ['trophy', '#ead9b0', '#1a4134'], ['album', '#3d5a80', '#eaf2f8'], ['hand', '#6b4a73', '#f4e6f6'], ['passport', '#8c2f22', '#f3d9a4'], ['rare', '#10181d', '#e8c877'], ['magnet', '#d9a945', '#2a1e05'], ['endless', '#1d4f86', '#eaf2f8'], ['music', '#a9bda2', '#0f2a21'], ['daily', '#e2725b', '#fff5ec'], ['eye', '#4a6fc4', '#eef3ff'], ['gift', '#7c2f55', '#ffe1ec']];
const AVN = ['Pusula', 'Uçak', 'Yıldız', 'Ateş', 'Harita', 'Kupa', 'Albüm', 'El', 'Pasaport', 'Mücevher', 'Mıknatıs', 'Sonsuz', 'Nota', 'Takvim', 'Göz', 'Armağan'];
const Face = ({ i = 0, s = 44 }) => { const [k, b, c] = AV[i] || AV[0]; return html`<span class="face" style=${{ background: b, color: c, width: s + 'px', height: s + 'px' }}><${Icon} k=${k}/></span>`; };

function AuthForm({ done }) {
  const [tab, setTab] = useState('up'), [name, setName] = useState(''), [pass, setPass] = useState(''), [show, setShow] = useState(false), [av, setAv] = useState(0), [err, setErr] = useState(''), [busy, setBusy] = useState(false), up = tab === 'up';
  const send = async e => {
    e.preventDefault(); if (busy) return; const n = Net.nick(name);
    if (!n.ok || n.name.length > 16) return setErr('Kullanıcı adı 3-16 karakter olmalı. Harf, rakam, boşluk ve alt çizgi kullanabilirsin.');
    if (pass.length < 6) return setErr('Şifre en az 6 karakter olmalı.');
    setBusy(true); setErr('');
    try { await (up ? Net.signUp(name, pass, av) : Net.signIn(name, pass)); Sound.play('win'); done(); } catch (x) { setErr(Net.say(x)); setBusy(false); }
  };
  return html`<form class="auth" onSubmit=${send}>
    <div class="tabs" role="group" aria-label="Hesap">${[['up', 'Kayıt ol'], ['in', 'Giriş yap']].map(([k, n]) => html`<button type="button" key=${k} id=${'t-' + k} aria-pressed=${tab === k} onClick=${() => { setTab(k); setErr(''); }}>${n}</button>`)}</div>
    ${Net.invite && html`<p class="inv"><b>${Net.invite}</b> seni yarışmaya davet etti. ${up ? 'Kayıt olunca' : 'Giriş yapınca'} isteğin otomatik gönderilir.</p>`}
    <label for="nick">Kullanıcı adı</label><input id="nick" name="username" maxlength="16" autocomplete="username" autocapitalize="off" spellcheck="false" value=${name} onChange=${e => setName(e.target.value)}/>
    <label for="pass">Şifre</label><div class="pw"><input id="pass" name="password" type=${show ? 'text' : 'password'} autocomplete=${up ? 'new-password' : 'current-password'} value=${pass} onChange=${e => setPass(e.target.value)}/><button type="button" aria-pressed=${show} aria-label="Şifreyi göster" onClick=${() => setShow(!show)}><${Icon} k="eye"/></button></div>
    ${up && html`<fieldset><legend>Simgen</legend><div class="avs">${AV.slice(0, 8).map((_, i) => html`<button type="button" key=${i} aria-label=${AVN[i]} aria-pressed=${av === i} onClick=${() => setAv(i)}><${Face} i=${i} s=${46}/></button>`)}</div></fieldset>
      <p class="muted">Gerçek adını yazman gerekmez. E-posta istemiyoruz, bu yüzden unutulan şifre geri alınamaz: bir yere not et.</p>`}
    <p class="err" role="alert">${err}</p>
    <button class="cta" id="authgo" disabled=${busy}>${busy ? 'Bekle…' : up ? 'Kayıt ol ve başla' : 'Giriş yap'}</button></form>`;
}
const Auth = ({ go }) => html`<section class="page authp"><div class="ahead"><${Logo}/><p>Hesabınla arkadaşlarını ekle, onlarla yarış.</p></div>
  <${AuthForm} done=${() => go('menu')}/><button class="txt" id="guest" onClick=${() => { store.S.guest = true; store.save(); go('menu'); }}>Şimdilik kayıtsız oyna</button></section>`;

// ms aralığıyla yenilenen arkadaş verisi (sayfa arkadayken durur)
function usePairs(ms, full) { useEffect(() => { Net.refresh(full); const id = setInterval(() => { if (!document.hidden) Net.refresh(); }, ms); return () => clearInterval(id); }, []); }
const SIZES = { 4: ['Kolay', '16 parça'], 5: ['Orta', '25 parça'], 6: ['Zor', '36 parça'] };
const raceLevel = r => PIC(r.lv) || LEVELS[0];
const pts = m => m.s === 'done' ? num(m.t) + ' puan' : m.t + ' bağlantı, tamamlayamadı';
const verdict = p => p.mine.t > p.theirs.t ? 'win' : p.mine.t < p.theirs.t ? 'lose' : 'tie';

function Friends({ go, open }) {
  const [q, setQ] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false); usePairs(12000, true);
  if (!Net.A) return html`<section class="page"><${Top} title="Arkadaşlar" go=${go}/><${AuthForm} done=${() => go('friends')}/></section>`;
  const act = async f => { if (busy) return; setBusy(true); try { await f(); } catch (e) { open({ k: 'toast', text: Net.say(e) }); await Net.refresh(); } setBusy(false); };
  const share = async () => {
    const text = `Puzzle Atlas’ta benimle yarış! Kullanıcı adım: ${Net.A.name}`, url = Net.link();
    if (navigator.share) try { return await navigator.share({ title: 'Puzzle Atlas', text, url }); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text + '\n' + url); open({ k: 'toast', text: 'Davet bağlantısı kopyalandı.' }); } catch { open({ k: 'text', title: 'Davet bağlantın', text: text + '\n' + url }); }
  };
  const P = Net.pairs || [], inn = P.filter(p => !p.ok && p.from !== Net.A.uid), out = P.filter(p => !p.ok && p.from === Net.A.uid), fr = P.filter(p => p.ok).sort((a, b) => (b.race && !b.mine) - (a.race && !a.mine) || (b.race?.at || 0) - (a.race?.at || 0));
  const row = (p, sub, body) => { const w = Net.who(p.o); return html`<li key=${p.id} data-f=${w.key || ''}><div class="fr"><${Face} i=${w.av}/><span><b>${w.name}</b><small>${sub}</small></span>${p.ok && html`<button class="more" aria-label=${w.name + ' arkadaşlıktan çıkar'} onClick=${() => open({ k: 'unfriend', pair: p })}><${Icon} k="x"/></button>`}</div>${body}</li>`; };
  const play = p => go('game', { mode: 'duel', pairId: p.id });
  const race = p => {
    const r = p.race, w = Net.who(p.o); if (w.gone) return null;
    if (!r || Net.stale(p)) return html`<button class="cta race" disabled=${busy} onClick=${() => open({ k: 'race', pair: p })}><${Icon} k="flame"/> Yarışa çağır</button>`;
    const l = raceLevel(r), info = html`<div class="rinfo"><img src=${BLANK} style=${mini(l)} alt=""/><span><b>${SIZES[r.n][0]}, ${r.n}×${r.n}</b><small>${l.title}</small></span></div>`;
    if (Net.over(p)) { const v = verdict(p); return html`<div class=${'res ' + v}><b>${v === 'win' ? 'Kazandın' : v === 'lose' ? 'Kaybettin' : 'Berabere'}</b><small>Sen ${pts(p.mine)}. ${w.name} ${pts(p.theirs)}.</small></div><button class="cta race" disabled=${busy} onClick=${() => open({ k: 'race', pair: p })}><${Icon} k="retry"/> Rövanş iste</button>`; }
    if (p.mine && p.mine.s !== 'play') return html`${info}<p class="wait">Sen bitirdin: ${pts(p.mine)}. ${p.theirs ? `${w.name} şu an oynuyor.` : `${w.name} henüz başlamadı.`}</p>`;
    return html`${info}<p class="wait">${p.theirs ? p.theirs.s === 'play' ? `${w.name} şu an oynuyor.` : `${w.name} bitirdi. Sıra sende!` : r.from === Net.A.uid ? 'Çağrın gönderildi. Beklemeden başlayabilirsin.' : `${w.name} seni yarışa çağırdı!`}</p>
      <div class=${p.mine ? '' : 'row'}><button class="cta race go" onClick=${() => play(p)}><${Icon} k="play"/> ${p.mine ? 'Devam et' : 'Başla'}</button>${!p.mine && html`<button class="sec drop" disabled=${busy} onClick=${() => act(() => Net.drop(p))}>${r.from === Net.A.uid ? 'Vazgeç' : 'Reddet'}</button>`}</div>`;
  };
  return html`<section class="page friends"><${Top} title="Arkadaşlar" go=${go} to="duel"/>
    <div class="mecard"><${Face} i=${Net.A.av} s=${54}/><span><small>Kullanıcı adın</small><b id="myname">${Net.A.name}</b><small>${Duel.code()}</small></span><button class="cta" id="invite" onClick=${share}><${Icon} k="share"/> Davet et</button></div>
    <form class="addf" onSubmit=${e => { e.preventDefault(); act(async () => { setMsg(await Net.add(q)); setQ(''); }); }}><label for="fq">Kullanıcı adı ya da PA- koduyla ekle</label><div><input id="fq" maxlength="16" autocomplete="off" autocapitalize="off" spellcheck="false" value=${q} onChange=${e => { setQ(e.target.value); setMsg(''); }}/><button class="cta" id="fadd" disabled=${busy || !q.trim()}>Ekle</button></div><p role="status">${msg}</p></form>
    ${Net.err && html`<p class="neterr" role="alert">${Net.err} <button class="txt" onClick=${() => Net.refresh()}>Yenile</button></p>`}
    ${inn.length > 0 && html`<h2 class="sech">Gelen istekler</h2><ul class="fl" id="inn">${inn.map(p => row(p, 'Seninle arkadaş olmak istiyor', html`<div class="row"><button class="cta yes" disabled=${busy} onClick=${() => act(() => Net.accept(p))}>Kabul et</button><button class="sec" disabled=${busy} onClick=${() => act(() => Net.remove(p))}>Sil</button></div>`))}</ul>`}
    ${fr.length > 0 && html`<h2 class="sech">Arkadaşların</h2><ul class="fl" id="fr">${fr.map(p => row(p, p.wins + p.losses ? `Yarışlar: sen ${p.wins}, ${Net.who(p.o).name} ${p.losses}` : 'Henüz yarışmadınız', race(p)))}</ul>`}
    ${out.length > 0 && html`<h2 class="sech">Gönderdiğin istekler</h2><ul class="fl" id="outq">${out.map(p => row(p, 'Yanıt bekleniyor', html`<button class="txt" disabled=${busy} onClick=${() => act(() => Net.remove(p))}>İsteği geri çek</button>`))}</ul>`}
    ${Net.pairs ? P.length === 0 && html`<div class="empty"><${Icon} k="users"/><h2>Henüz arkadaşın yok</h2><p>Davet bağlantını gönder ya da kullanıcı adını yazarak ekle.</p></div>` : !Net.err && html`<p class="lead">Yükleniyor…</p>`}</section>`;
}

function RaceModal({ m, close, go, W }) {
  const [busy, setBusy] = useState(0), [err, setErr] = useState(''), w = Net.who(m.pair.o);
  const start = async n => { setBusy(n); try { await Net.challenge(m.pair, n); close(); go('game', { mode: 'duel', pairId: m.pair.id }); } catch (e) { await Net.refresh(); setErr(e.code === 'PERMISSION_DENIED' ? `${w.name} az önce bir yarış açtı. Arkadaş listesine bak.` : Net.say(e)); setBusy(0); } };
  return W('Yarış', html`<p>İkiniz de aynı görseli aynı karışıklıkla çözersiniz. Yüksek puan kazanır. Joker yok, süre durmaz.</p>
    ${Object.entries(SIZES).map(([n, [a, b]]) => html`<button class="sec diff" key=${n} id=${'d' + n} disabled=${!!busy} onClick=${() => start(+n)}><b>${a}</b><span>${b}, ${mmss(CFG.duel[n].time)}</span></button>`)}<p class="err" role="alert">${err}</p>`);
}
function UnfriendModal({ m, close, W }) {
  const [err, setErr] = useState(''), w = Net.who(m.pair.o);
  return W('Arkadaşlıktan çıkar', html`<p>${w.name} listenden silinir. Aranızdaki yarış sonuçları da silinir.</p><div class="row"><button class="sec" onClick=${close}>Vazgeç</button><button class="sec danger" id="unf" onClick=${async () => { try { await Net.remove(m.pair); close(); } catch (e) { setErr(Net.say(e)); } }}>Çıkar</button></div><p class="err" role="alert">${err}</p>`);
}
function EraseModal({ close, go, W }) {
  const [pass, setPass] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  return W('Hesabını sil', html`<p>Hesabın, arkadaşların, yarışların ve bütün ilerlemen kalıcı olarak silinir.</p><form class="auth" onSubmit=${async e => { e.preventDefault(); setBusy(true); try { await Net.erase(pass); close(); go('auth'); } catch (x) { setErr(Net.say(x)); setBusy(false); } }}><label for="epass">Şifreni yaz</label><input id="epass" type="password" autocomplete="current-password" value=${pass} onChange=${e => setPass(e.target.value)}/><p class="err" role="alert">${err}</p><button class="sec danger" id="erasego" disabled=${busy || pass.length < 6}>Hesabımı kalıcı olarak sil</button></form>`);
}

// Yarış sırasında rakibin durumu
function useRival(pid, ms, on = true) { useEffect(() => { if (!on) return; const f = () => { if (!document.hidden) Net.peek(pid); }; f(); const id = setInterval(f, ms); return () => clearInterval(id); }, [on]); return (Net.pairs || []).find(p => p.id === pid); }
function Rival({ pid, n }) {
  const p = useRival(pid, 5000), all = 2 * n * (n - 1), w = p && Net.who(p.o), t = p?.theirs; if (!p) return html`<p class="nojok">Yarış sürüyor.</p>`;
  return html`<div class="rival" id="rival"><${Face} i=${w.av} s=${38}/><span><b>${w.name}</b><small>${!t ? 'Henüz başlamadı' : t.s === 'play' ? `${t.k}/${all} bağlantı` : t.s === 'done' ? `Bitirdi: ${num(t.t)} puan` : 'Tamamlayamadı'}</small><i><u style=${{ width: (t ? t.k / all * 100 : 0) + '%' }}/></i></span></div>`;
}
function DuelSheet({ m, pid, level: l, url, go, open }) {
  const [t, setT] = useState(null), seen = (Net.pairs || []).find(p => p.id === pid), over = !!t || !!(seen?.race?.id === m.rid && Net.over(seen)); useRival(pid, 5000, !over);
  useEffect(() => { if (over && !t) { setT(seen); Sound.play(verdict(seen) === 'win' ? 'record' : 'drop'); } }, [over]);
  const p = t || seen, w = p ? Net.who(p.o) : { name: 'Rakibin', av: 0 }, v = over && p ? verdict(p) : '', th = p?.race?.id === m.rid && p.theirs, sent = !store.S.outbox?.[pid];
  const side = (av, name, x, win) => html`<div class=${win ? 'w' : ''}><${Face} i=${av} s=${52}/><b>${name}</b><span>${!x ? 'Henüz oynamadı' : x.s === 'play' ? 'Oynuyor…' : x.s === 'done' ? num(x.t) : x.t + ' bağlantı'}</span></div>`;
  return html`<div class="veil">${v === 'win' && html`<${Confetti}/>`}<div class="sheet win duel" id="duelend"><figure><img src=${url} alt=${l.title}/></figure>
    <h2>${v === 'win' ? 'Kazandın!' : v === 'lose' ? `${w.name} kazandı` : v === 'tie' ? 'Berabere' : m.s === 'done' ? 'Görsel tamam!' : 'Tamamlayamadın'}</h2>
    <div class="vs">${side(Net.A?.av, 'Sen', m, v === 'win')}${side(w.av, w.name, th, v === 'lose')}</div>
    ${!v && html`<p>${sent ? `${w.name} bitirince sonuç burada ve Arkadaşlar ekranında görünür.` : 'Sonucun henüz gönderilemedi. Bağlantı gelince otomatik gönderilir.'}</p>`}
    <div class="fact"><h3>${where(l)}</h3><p>${l.fact}</p></div>
    ${v && html`<button class="cta" id="rematch" onClick=${() => open({ k: 'race', pair: p })}><${Icon} k="retry"/> Rövanş iste</button>`}<button class=${v ? 'sec' : 'cta'} id="tofriends" onClick=${() => go('friends')}>Arkadaşlar</button></div></div>`;
}
