const { useState, useEffect, useRef, useCallback } = React;
const HTM = {}, html = (...a) => (HTM[Lang.now] ||= htm.bind(T.make(React.createElement))).apply(null, a);      // her dilin kendi hazır parçaları var
const Icon = ({ k, c = '' }) => html`<svg class=${'ic ic-' + k + ' ' + c} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: ICONS[k] }} />`;
// Türkiye bayrağı burada, diğerleri js/flags.js içinde
const Flag = ({ c }) => FLAGS[c] ? html`<svg class="flag" viewBox=${FLAGS[c][0]} preserveAspectRatio="xMidYMid slice" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: FLAGS[c][1] }}/>` : html`<svg class="flag" viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="30" height="20" fill="#e30a17"/><circle cx="10" cy="10" r="5" fill="#fff"/><circle cx="11.25" cy="10" r="4" fill="#e30a17"/><path fill="#fff" d="M13.7 10l4.5-1.46-2.8 3.83V7.63l2.8 3.83z"/></svg>`;
const Stars = ({ n, big }) => html`<span class=${'stars' + (big ? ' big' : '')} role="img" aria-label=${n + ' yıldız'}>${[1, 2, 3].map(i => html`<svg key=${i} viewBox="0 0 24 24" class=${i <= n ? 'on' : ''} style=${{ animationDelay: i * .18 + 's' }} dangerouslySetInnerHTML=${{ __html: ICONS.star }} />`)}</span>`;
function Count({ v, from, ms = 600, wait = 0 }) {
  const [x, set] = useState(from ?? v), cur = useRef(from ?? v);
  useEffect(() => {
    const a = cur.current, t0 = performance.now() + (wait && FXON() ? wait : 0); let id;
    if (a === v) return;
    const f = now => { const k = Math.max(0, Math.min(1, (now - t0) / ms)); cur.current = a + (v - a) * (1 - (1 - k) ** 3); set(cur.current); if (k < 1) id = requestAnimationFrame(f); };
    id = requestAnimationFrame(f); return () => cancelAnimationFrame(id);
  }, [v]);
  return num(x);
}

const mmss = s => { s = Math.ceil(Math.max(0, s)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
// Kalan süre: oyun ekranını yeniden çizdirmeden kendi kendine güncellenir.
function Clock({ R, toggle }) {
  const [, f] = useState(0); useEffect(() => { const id = setInterval(() => f(x => x + 1), 200); return () => clearInterval(id); }, []);
  if (R.d?.zen) return null; if (R.d && R.g.time === null) return html`<div class="clock" role="timer"><b id="time">${mmss(R.g.spent)}</b><span>geçen</span></div>`;
   if (R.g.time === null && !toggle) return html`<div class="clock free"><b id="time">∞</b><span>süresiz</span></div>`;
  if (R.g.time === null) return html`<button class="clock free" id="timebtn" onClick=${toggle} aria-label="Süresiz oynuyorsun. Süreyi açmak için dokun"><b id="time">∞</b><span>süresiz</span></button>`;
  const g = R.g, low = g.time <= CFG.timeLow && !g.won;
  return html`<${toggle ? 'button' : 'div'} id="timebtn" onClick=${toggle} class=${'clock' + (low ? ' low' : '')} role="timer" aria-label=${'Kalan süre ' + mmss(g.time)}><b id="time">${mmss(g.time)}</b><span>süre</span><i style=${{ transform: `scaleX(${Math.min(1, g.time / (R.full || 1))})` }}/></${toggle ? 'button' : 'div'}>`;
}

// Enerji çubuğu: rengi ve boyu yalnızca kalan kombo süresini gösterir (rakamın rengi ise kombo seviyesini). Ekranı yeniden çizdirmeden güncellenir.
const mixHex = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const enerjiRengi = p => { const E = CFG.energy; if (p >= E[0][0]) return E[0][1]; for (let i = 1; i < E.length; i++) if (p >= E[i][0]) return mixHex(E[i][1], E[i - 1][1], (p - E[i][0]) / (E[i - 1][0] - E[i][0])); return E[E.length - 1][1]; };
function Enerji({ R }) {
  const el = useRef(), was = useRef({ p: 0, t: '' }).current;
  const f = () => {
    const g = R.g, e = el.current; if (!e) return; const on = g.combo > 0, left = on ? g.comboLeft : 0, p = on ? Math.min(1, left / g.pace) : 0, t = (Math.max(0, Math.ceil(left * 10 - 1e-6)) / 10).toLocaleString(LOC(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    if (p !== was.p) { e.classList.toggle('dol', p > was.p); e.style.setProperty('--p', p.toFixed(4)); if (on) e.style.setProperty('--e', enerjiRengi(p)); was.p = p; }
    const c = !on ? 'e0' : p >= .6 ? 'e1' : p >= .25 ? 'e2' : 'e3', son = on && left <= CFG.energyLow && !g.won; for (const k of ['e0', 'e1', 'e2', 'e3']) e.classList.toggle(k, k === c); e.classList.toggle('son', son); e.parentNode.classList.toggle('az', son);
    if (t !== was.t) { was.t = t; e.lastChild.lastChild.textContent = T(t + ' sn'); }
  };
  useEffect(() => { const id = setInterval(f, 100); return () => clearInterval(id); }, []); useEffect(f);
  return html`<div class="enerji" id="enerji" ref=${el} role="img" aria-label="Kombo enerjisi"><div class="eyol"><i/></div><span class="esure"><${Icon} k="clock"/><b/></span></div>`;
}
// Kombo panelinin ortası: rakam her artışta kısaca büyür, seri bitince eski rakam söner
const KPAR = [0, 3, 6, 8, 10, 11, 12, 12];       // kademeye göre rakamın çevresindeki kıvılcım sayısı
function Kombo({ g, gone }) {
  const n = g.combo, k = n ? CFG.tier(n).k : 0, fx = n && FXON() ? store.S.set.fx : 0;
  return html`<div class=${'kort kt' + k} aria-label=${`Kombo ${n}, puan çarpanı ${g.mult}`}><span>Kombo</span><div class="krak"><${Icon} k="star"/><b id="combo" key=${n} data-n=${'×' + n} class=${n ? 'kgel' : ''}>×${n}</b><${Icon} k="star"/>
    ${!n && gone ? html`<b class="kson" key=${'g' + gone.id} data-n=${'×' + gone.n} aria-hidden="true">×${gone.n}</b>` : ''}
    ${fx ? html`<div class="kpar" key=${'p' + n} aria-hidden="true">${[...Array(KPAR[k])].map((_, i) => html`<i key=${i} style=${{ '--a': i / KPAR[k] * 360 + (n * 37 % 60) + 'deg', '--r': 26 + (i * 7 % 3) * 7 + k * 2 + 'px' }}/>`)}${k > 2 ? html`<u/>` : ''}</div>` : ''}</div></div>`;
}

// Tarifle kurulan modlar (js/modes.js): günlük, maraton, turnuva, etkinlik, Zen, kodlu düello
const STAGED = ['daily', 'marathon', 'tour', 'event', 'zen', 'code', 'canli', 'meydan'];
const HOME = { daily: 'daily', marathon: 'marathon', tour: 'tour', event: 'events', zen: 'zen', endless: 'zen', code: 'duel', canli: 'duel', duel: 'friends' };
// İlk bölümün öğretici adımları: [vurgulanan yer, yazı, düğme]
const TEACH = [['', 'Parıldayan parçayı tut, çerçeveli yere sürükle ve bırak.'], ['', 'Güzel! Birleşen parçalar artık birlikte hareket eder. Bir eşleşme daha yap.'],
  ['moves', 'Her taşıma bir hamle harcar. Hamlelerin bitmeden resmi tamamla.', 'Anladım'],
  ['', 'Sıra sende, resmi tamamla!']];
// Büyük kutlamada (CFG.cheers: ×5, 10, 15, 20, 30) telefon titrer (destekliyorsa) ve ekran hafifçe kıpırdar. Şiddetli sarsıntı yoktur.
const FXON = () => store.S.set.anim && store.S.set.fx > 0 && !matchMedia('(prefers-reduced-motion:reduce)').matches;
const quake = (el, tier) => {
  Sound.buzz(tier.vib); if (!FXON()) return;
  const a = store.S.set.fx > 1 ? 4 : 2; el?.animate([0, -1, .8, -.5, .3, 0].map(k => ({ transform: `translateX(${k * a}px)` })), { duration: 300, easing: 'ease-out' });
};
// mode: 'level' | 'endless' | 'duel' (canlı yarış) ya da STAGED
function GameScreen(P) {
  const { mode, levelId, pairId, go, open } = P, X = STAGED.includes(mode);
  const host = useRef(), view = useRef(), R = useRef({}).current;   // R.g = Game, R.level, R.stage
  if (X && !R.d) R.d = Modes.def(mode, P);
  const D = R.d, mech = () => D?.mech || R.g?.mech || [], has = k => mech().includes(k), LIVE = ['duel', 'code', 'canli', 'daily', 'tour'].includes(mode);   // yarışta süre durmaz: kapatıp açmak süre kazandırmaz
  const KSUR = mode !== 'level' && !D?.zen;      // rekabetçi modlar: resme bakmak, pencere açmak, arka plana almak ya da yenilemek kombo süresini durdurmaz
  const RK = mode === 'duel' ? 'duel:' + pairId : D ? D.key : mode === 'endless' && P.rk ? 'rekor:' + P.rk : mode;             // kayıtlı oyunun anahtarı
  const [, tick] = useState(0), draw = () => tick(x => x + 1);
  const [cine, setCine] = useState(false), [lesson, setLesson] = useState(null);
  const [phase, setPhase] = useState('load'), [url, setUrl] = useState(''), [peek, setPeek] = useState(false), [pass, setPass] = useState(false), [note, setNote] = useState(null), [tip, setTip] = useState('');
  const timers = useRef([]).current, later = (f, ms) => { const id = setTimeout(f, ms); timers.push(id); return id; };
  const set = p => { R.phase = p; if (view.current) view.current.locked = p !== 'play'; setPhase(p); if (LIVE && p === 'play' && !R.endAt) { R.endAt = mode === 'canli' && Live.endAt(P.i) || Date.now() + R.g.time * 1000; persist(); if (mode === 'duel') tell(); } if (mode === 'canli' && p === 'play' && !R.g.won) live(); };
  // Kombo süresini gerçek saate göre akıtır; süre biterse seri söner, oyun sürer
  // Canlı düello: durumumu yolla, kazanan belli olunca oyunu iki tarafta da kapat
  const beat = () => {
    const now = Date.now(), s = (now - (R.cAt || now)) / 1000, g = R.g; R.cAt = now; if (R.phase !== 'play' || !KSUR && (R.look || App.paused || document.hidden)) return;
    const n = g.tickCombo(KSUR ? s : Math.min(1, s)); if (!n) return; R.gone = { n, id: now }; if (!R.simple && !D?.zen) Sound.play('fade'); persist(); draw();
  };
  const yuzde = () => mode === 'canli' && Live.c ? Live.pct(P.i, R.g) : Modes.pct(R.g);
  const live = () => Live.say({ s: 1, i: P.i, k: Math.min(99, yuzde()), m: R.g.used });
  const liveTick = () => { if (R.fin) return; const w = Live.r(P.i)?.win, rv = Live.rival(), me = { k: yuzde(), m: R.g.used }; if (w && Live.seat) return endLive(w); if (!Live.ok || !Live.seat || !rv) return;
    if (R.phase === 'play' && rv.s === 4) Live.decide(P.i, 'q', me, R.g.spent); if (R.out && (rv.s === 3 && rv.i === P.i || Date.now() - R.out > 4000)) Live.decide(P.i, 's', me, R.g.spent); };
  const doneLive = () => { const g = R.g, v = view.current; if (R.over2) return; R.over2 = 1; v.cancel(); v.select(null); set('won'); v.locked = true; persist(); if (g.won) { Live.say({ s: 2, i: P.i, k: 100, m: g.used }); Live.decide(P.i, 'f', { k: 100, m: g.used }, g.spent); v.whole(true); v.el.classList.add('glow'); } else { R.out = Date.now(); Live.say({ s: 3, i: P.i, k: yuzde(), m: g.used }); setTip('Süre doldu, sonuç geliyor…'); } };
  const endLive = w => { R.fin = 1; R.token = null; timers.forEach(clearTimeout); const v = view.current; v.cancel(); v.select(null); v.guide(null); v.el.classList.remove('deal', 'cut'); set('won'); v.locked = true; delete store.S.runs[RK]; Meta.hold = false; const r = Live.record(D, w); setTip(''); Live.say({ s: 2, i: P.i }); if (r === 'w') Sound.buzz([20, 40, 30]); later(() => { Sound.play(r === 'w' ? 'win' : 'fail'); setNote({ k: 'live', w, r }); }, R.g.won ? 900 : 400); };
  const tell = () => { const now = Date.now(); if (now - (R.told || 0) < 4000) return; R.told = now; Net.report(pairId, R.rid, { s: 'play', k: Engine.links(R.g.cells, R.g.n).size, t: R.g.score, m: R.g.used }); };

  const own = () => { if (R.away) return false; if (Tabs.mine(RK)) return true; R.away = true; view.current?.cancel(); view.current?.select(null); set('away'); timers.forEach(clearTimeout); Meta.hold = false; setPeek(false); setCine(false); setNote({ k: 'away' }); return false; };   // oyun başka sekmede açıldıysa burada durur
  const persist = () => { if (R.away) return; store.S.runs[RK] = { rid: R.rid, endAt: R.endAt, game: R.g.toJSON(), sd: R.sd, b0: R.b0, full: R.full, z: R.z, level: R.level.id, stage: R.stage, seen: R.seen, th: R.th, day: D?.day || store.today(), at: Date.now() }; store.save(); };

  const deal = async (resume) => {           // R.g hazır; görseli göster, parçala, karıştır
    const token = R.token = {}; set('load'); setTip(''); setPeek(false); R.look = false;
    const t0 = performance.now(), u = await loadPhoto(R.level); if (R.token !== token || !view.current) return;
    if (R.endAt && u && mode !== 'duel' && mode !== 'canli') { R.endAt += Math.min(2e4, performance.now() - t0); R.ld = 1; }      // görsel beklenirken geçen süre oyuncudan gitmez
    if (!u) { R.retry = () => deal(resume); return set('error'); }
    setUrl(u); const v = view.current, n = R.g.n; v.G = R.g; v.onTurn = onTurn;
    if (has('blind') && !resume) { v.solvedLook = false; v.setup(n, u, R.g.cells); Sound.play('drop'); set('play'); coach(); return; }     // kör keşifte resim hiç gösterilmez
    if (resume) { v.solvedLook = false; v.setup(n, u, R.g.cells); set('play'); check(); return; }
    v.solvedLook = true; v.setup(n, u, [...Array(n * n).keys()]); set('preview');
    R.split = () => {
      if (R.phase !== 'preview') return; clearTimeout(R.pt); set('split');
      const w = view.current; w.whole(false); w.update([...Array(n * n).keys()]); w.el.classList.add('cut');
      later(() => { w.el.classList.add('deal'); w.solvedLook = false; w.update(R.g.cells); Sound.play('drop'); }, 280);
      later(() => { w.el.classList.remove('deal', 'cut'); set('play'); coach(); }, 900);
    };
    R.pt = later(R.split, D ? D.preview : mode === 'endless' ? CFG.endless.previewMs : Special.preview(mech(), n));
  };
  const rkTop = P.rk && store.S.rk[P.rk] ? Rekor.top(store.S.rk[P.rk]) : null;
  const seed = () => Math.random() * 2 ** 32 >>> 0;
  // Rekor Yarışı: sıradaki fotoğrafı ve dizilişi yarışın tohumu belirler (js/rekor.js)
  const pick = () => { R.seen ||= []; R.th ??= seed(); const x = Rekor.kur(R.th, R.stage || 1, R.seen, R.level?.id); R.seen.push(x.level.id); R.level = x.level; return x; };
  // Aynı bölümde üst üste kaybedene destek
  const fails = () => store.S.fail.id === R.level.id ? store.S.fail.n : 0, helpFor = n => n < CFG.help.from ? 0 : Math.min(CFG.help.max, (n - CFG.help.from + 1) * CFG.help.step);
  const make = () => {
    if (D) { R.level = D.level; R.g = Modes.game(D); R.endAt = 0; }
    else if (mode === 'duel') { const r = R.race, c = CFG.duel[r.n]; R.level = raceLevel(r); R.g = Game.create({ n: r.n, seed: r.seed, factor: c.factor, time: c.time, perSecond: CFG.duelPerSecond }); }
    else if (mode === 'endless') { R.stage = 1; R.seen = []; R.th = P.rk ? store.S.rk[P.rk].seed : seed(); R.fair = 1; const x = pick(), par = Engine.solve(x.cells, x.n); R.g = new Game({ n: x.n, cells: x.cells, par, budget: Math.ceil(par * CFG.endless.startFactor), endless: true, time: CFG.endless.startTime }); }
    else { R.level = LEVELS.find(l => l.id === levelId); const w = CFG.warm(R.level.r); for (let k = 0; k < 60; k++) { R.sd = Chal.pack(seed(), R.level.n, w, R.level.country); if (!w || Engine.roomy(Engine.warm(Engine.shuffle(R.level.n, Engine.rng(R.sd)), R.level.n, w), R.level.n)) break; } R.g = Special.of(R.level).length ? Special.game(R.level, R.sd, w) : Game.create({ n: R.level.n, seed: R.sd, warm: w, factor: CFG.moveFactor(R.level.r, ZOR[R.level.id], R.level.n), time: easy() ? null : CFG.time(R.level.r, R.level.n) }); 
      R.z = 1; R.g.ease(helpFor(fails()) + CFG.ease(R.level.r)); R.b0 = R.g.budget + (R.g.eased || 0); }
    R.simple = undefined; R.full = R.g.time; R.best = undefined; R.passed = 0; R.bar0 = store.S.endless.best; R.passed2 = 0;
  };
  const easy = () => R.level.r <= CFG.gentle && !store.S.set.timed;
  // İlk bölümlerde saate dokununca süre açılır/kapanır; yalnızca ilk hamleden önce
  const toggleTime = () => {
    if (!['preview', 'play'].includes(R.phase)) return; if (R.g.used) return open({ k: 'toast', text: 'Süre, ilk hamleden önce açılıp kapatılabilir.' });
    const on = store.S.set.timed = R.g.time === null; R.g.time = on ? CFG.time(R.level.r, R.level.n) : null; R.g.extraTime = 0; R.full = R.g.time; persist(); draw(); Sound.play('tap');
    open({ k: 'toast', text: on ? 'Süre açık. Kalan her saniye puan kazandırır.' : 'Süre kapalı. Rahatça oyna.' });
  };
  const fresh = () => { Tabs.take(RK); R.away = false; Meta.hold = true; make(); persist(); setNote(null); deal(); };

  R.bar0 ??= store.S.endless.best;
  if (!R.g) {                                // ilk çizimden önce: kayıtlı oyunu aç ya da yenisini kur
    Tabs.take(RK);
    if (mode === 'duel') { R.race = Net.pairs.find(p => p.id === pairId).race; R.rid = R.race.id; }
    const s = store.S.runs[RK], l = s && (mode !== 'duel' || s.rid === R.rid) && (!D || s.game.n === D.n) && (mode === 'duel' ? [raceLevel(R.race)] : D ? [D.level] : LEVELS).find(x => x.id === s.level);
    if (l && (mode !== 'level' || s.level === levelId) && (mode !== 'daily' || s.day === D.day) && !(mode === 'level' && !s.game.used && (s.game.n !== l.n || l.no <= 30 && Engine.links(s.game.cells, s.game.n).size > 2 * s.game.n * (s.game.n - 1) * .3))) { R.level = l; R.stage = s.stage; R.g = new Game(s.game); R.sd = s.sd; R.b0 = s.b0; R.th = s.th; R.fair = s.th !== undefined; R.z = s.z ?? 1; R.endAt = s.endAt; R.seen = s.seen; R.full = mode === 'duel' ? CFG.duel[R.g.n].time : D ? D.limit : mode === 'endless' ? CFG.endless.startTime : Math.round((R.g.mech ? Special.time(l, R.g.n) : CFG.time(l.r, R.g.n)) * (mode === 'level' && CFG.zorluk[R.z].tm || 1)); if (s.full !== undefined) R.full = s.full; if (D?.zen) R.g.pace = 0; else if (KSUR && s.at) R.g.tickCombo((Date.now() - s.at) / 1000); if (s.game.time === undefined) R.g.time = R.full; if (s.game.spent === undefined) R.g.spent = Math.max(0, (R.full || 0) - (R.g.time || 0)); R.resume = R.g.used > 0 || R.stage > 1 || !!R.endAt; }
    else make();
  }
  // İlk üç bölüm sade: puan, kombo ve rekor kutusu yok; resim, hamle ve bitirme sevinci var
  R.simple ??= mode === 'level' && R.level.country === 'tr' && R.level.no <= CFG.tutorialLevels && !store.done('tr-' + CFG.tutorialLevels);

  // İlk üç bölümün kısa yönlendirmeleri
  const coach = () => {
    if (R.g.eased && helpFor(fails())) setTip(`Bu denemede ${R.g.eased} ek hamlen var. Bu sefer olacak!`);
    if (mode === 'daily' && !Object.keys(store.S.levels).length) { R.nw = 2; later(showHint, 80); }      // bağlantıyla ilk kez gelen oyuncu
    if (mode === 'level' && R.level.id === 'tr-4' && !store.done('tr-4')) setTip('Yeni: enerji bitmeden yeniden birleştir, kombon ve puanın büyüsün!');
    R.T = null; if (mode !== 'level' || R.level.country !== 'tr' || R.level.no > CFG.tutorialLevels || store.done(R.level.id) && !P.teach) return;
    if (R.level.no === 1) { R.T = 0; draw(); later(point, 80); }
    if (R.level.no === 2) setTip('Birleşen parçalar birlikte taşınır. Büyük grubu taşımak da tek hamledir.');
    if (R.level.no === 3) setTip('Takılırsan “Resme bak” düğmesine dokun. Ücretsizdir.');
  };
  // İlk bölümün adım adım öğreticisi. Hiçbir adım tahtayı kilitlemez: oyuncu oynadıkça da ilerler.
  const point = () => { if (R.T < 2 && R.T !== null && R.phase === 'play' && !R.g.won) showHint(); };
  const teach = n => { R.T = Math.min(n, TEACH.length - 1); if (R.T > 1) view.current.guide(null); draw(); };
  const showHint = () => { const m = R.g.tip(), v = view.current; if (!m) return m; v.select(null);
    v.show(m); if (R.T === null || R.T === undefined) setTip('Parlayan parçayı çerçeveli yere sürükle.'); return m; };

  // Ters duran parçaya dokunuş ve eksik parça seçimi
  const onTurn = p => { if (R.phase !== 'play') return false; if (!own()) return false; beat(); const res = R.g.rotate(p); if (!res) return false; if (!res.made.length) Sound.play('turn'); react(res, true); return true; };
  const pick1 = i => { if (R.phase !== 'play' || R.look || !own()) return; beat(); const res = R.g.guess(i); if (!res) return; if (res.wrong) { Sound.play('bad'); Sound.buzz(60); setTip(R.g.free ? 'Bu değil. 5 saniye gitti.' : 'Bu değil. Bir hamle gitti.'); persist(); draw(); return check(); } setTip(''); react(res); later(() => view.current?.pulse([res.found]), 60); };

  const react = (res, still) => {            // geçerli bir hamlenin sesi ve görüntüsü
    if (D || R.simple) res = { ...res, points: 0, calm: !!D?.zen || R.simple, soft: !!D?.zen };
    const v = view.current; v.guide(null); v.update(R.g.cells);
    if (res.made.length) {
      v.attract(res); later(() => { v.celebrate(res); Sound.play(D?.zen ? 'soft' : 'merge', res.made.length, v.group(v.cells.indexOf(res.made[0] >> 1)).length); const on = !D?.zen && !R.simple && res.fresh.length, J = on && CFG.cheer(res.combo), up = J?.s; if (on && res.combo > 1) Sound.play(up ? 'tier' : 'combo', up || res.combo); if (up) quake(v.el.closest('.game'), J); else Sound.buzz(res.combo > 2 ? [14, 30, 20] : 14); }, JOIN);
      if (mode === 'endless' && !R.passed && R.bar0 > 0 && R.g.score > R.bar0) { R.passed = 1; later(() => { Sound.play('record'); setPass(true); later(() => setPass(false), 2400); }, 700); }
      if (rkTop && !R.passed2 && R.g.score > rkTop.s) { R.passed2 = 1; later(() => { Sound.play('record'); setPass('r'); later(() => setPass(false), 2400); }, 700); }
      setTip(''); if (R.T !== null && R.T !== undefined) teach(R.T + 1);
    } else if (!still) Sound.play('drop');
    if (R.T < 2) later(point, 700); if (R.nw > 0 && !R.g.won) { R.nw--; if (R.nw) later(() => R.phase === 'play' && showHint(), 700); }
    if (res.opened?.length) later(() => { Sound.play('open'); Sound.buzz(25); view.current?.pulse(res.opened); }, 260);
    persist(); if (mode === 'duel' && !R.g.won) tell(); if (mode === 'canli' && !R.g.won) live(); draw(); check();
  };
  const onMove = (p, dr, dc) => { if (R.phase !== 'play' || !own()) return false; beat(); const res = R.g.move(p, dr, dc); if (!res) return false; react(res); return true; };

  const check = () => {
    const g = R.g; if ((g.won || g.lost) && (g.sealed || !own())) return;      // sonucu kesinleşen oyun ikinci kez kaydedilmez
    if (mode === 'duel' && (g.won || g.lost)) return endDuel(); if (mode === 'canli' && (g.won || g.lost)) return doneLive();
    if (D && (g.won || g.lost)) return endStage();
    if (g.won) {
      set('won'); const v = view.current; v.locked = true;
      if (mode === 'endless') return nextStage();
      if (store.S.fail.id === R.level.id) store.S.fail = { id: '', n: 0 };
      const r = g.result(), out = store.winLevel(R.level, r, R.z, g.n); cinema(() => { setNote({ k: 'win', r, out, simple: R.simple, ch: R.sd !== undefined && R.b0 ? { seed: R.sd, b: R.b0 } : null }); });
      const nx = mode === 'level' && store.level(R.level.country, R.level.no + 1); if (nx) loadPhoto(nx);       // sıradaki görsel hazır olsun
    } else if (g.lost) { if (mode === 'level' && !g.fell) { store.S.fail = { id: R.level.id, n: fails() + 1 }; g.fell = true; persist(); } view.current.cancel(); view.current.select(null); set('lost'); if (mode === 'endless') return later(giveUp, 700); later(() => { Sound.play('fail'); setNote({ k: 'lost' }); }, 500); }
  };
  // Biten bulmaca: kenarlar kaybolur, fotoğraf bütün olarak öne çıkar, sonra sonuç gelir. Dokununca atlanır.
  const cinema = then => {
    const v = view.current, calm = !store.S.set.anim; Meta.hold = true; later(() => { Sound.play('win'); Sound.buzz([20, 40, 30]); v.whole(true); v.el.classList.add('glow'); }, 420); later(() => v.finale(), JOIN + 20);
    const end = () => { if (R.over) return; R.over = true; v.el.classList.remove('glow'); setCine(false); Meta.hold = false; then(); store.subs.forEach(f => f()); };
    R.over = false; R.skip = end; if (calm) return later(end, 1000); later(() => { if (!R.over) setCine(true); }, 1150);
    later(end, 1150 + CFG.cineMs);
  };
  const endStage = () => {
    const g = R.g, v = view.current; v.cancel(); v.select(null); set('won'); v.locked = true; const res = Modes.finish(D, g); if (LIVE) R.endAt = 0;
    if (g.won) return cinema(() => setNote({ k: 'stage2', ...res })); later(() => { Sound.play('fail'); Meta.hold = false; setNote({ k: 'stage2', ...res, up: g.timeUp }); store.subs.forEach(f => f()); }, 700);
  };
  const endDuel = () => {
    const g = R.g, v = view.current, k = Engine.links(g.cells, g.n).size, m = g.won ? { s: 'done', k, t: g.result().total, m: g.used } : { s: 'lost', k, t: k, m: g.used }; g.result();
    v.cancel(); v.select(null); set('won'); v.locked = true; delete store.S.runs[RK]; Net.report(pairId, R.rid, m); Meta.done({ mode: 'duel', id: R.level.id, title: R.level.title, score: m.t, spent: g.spent, used: g.used, lost: !g.won });
    later(() => { Sound.play(g.won ? 'win' : 'fail'); if (g.won) { v.whole(true); v.el.classList.add('glow'); } }, 350);
    later(() => { v.el.classList.remove('glow'); Meta.hold = false; setNote({ k: 'duel', m: { ...m, rid: R.rid } }); }, g.won ? 1900 : 1250);
  };
  const nextStage = () => {
    const g = R.g, bonus = g.stageBonus(); g.score += bonus.sum; const st = ++R.stage, prevLevel = R.level, { n, cells } = pick();
    const par = Engine.solve(cells, n), gain = Math.ceil(par * CFG.endless.gain(st));
    const time = Math.min(g.time, CFG.endless.timeCarry) + CFG.endless.timeGain[n], keep = Math.min(g.left, CFG.endless.carry(par)); R.full = Math.max(R.full, time);
    R.g = new Game({ time, n, cells, par, budget: keep + gain, spent: g.spent, score: g.score, combo: g.combo, maxCombo: g.maxCombo, assisted: g.assisted, endless: true });
    persist();
    later(() => { Sound.play('win'); view.current?.whole(true); setNote({ k: 'stage', moves: keep + gain, sec: Math.ceil(time), title: prevLevel.title, bonus }); draw(); }, 350);
    later(() => { setNote(null); deal(); }, 1900);
  };
  const giveUp = () => { if (R.g.sealed || !own()) return; const g = R.g, stage = R.stage, ids = (R.seen || []).slice(0, stage - 1), r = g.result({ score: g.score, stage, ids, last: PIC(ids.at(-1)) || R.level, ...(R.fair && !g.assisted && { seed: R.th }) }), out = store.endEndless(r, RK); if (P.rk) Rekor.mine(P.rk, r); Meta.hold = false; setNote({ k: 'over', r, out }); Sound.play(out.isRecord ? 'record' : 'fail'); };

  useEffect(() => {
    view.current = new BoardView(host.current, onMove);
    Meta.hold = true; if (mode === 'level' && levelId === 'tr-1') Sayac.start(); persist(); const fresh_ = mech().filter(m => !store.S.tut[m]); if (fresh_.length) setLesson(fresh_); else deal(R.resume);
    R.deal = () => { setLesson(null); deal(R.resume); };
    window.PA_GAME = R; R.draw = draw;                      // otomatik testler için
    const snap = () => { const r = store.S.runs[RK]; if (r) { r.game = R.g.toJSON(); r.at = Date.now(); store.quiet(); } };   // süre dahil son hâli sakla
    let last = performance.now(), saved = last;
    const drop = mode === 'canli' ? Live.hold(P.code, P.host, P.bot) : null;
    const clock = setInterval(() => {        // süre yalnızca gerçekten oynanırken akar
      if (mode === 'canli') liveTick();
      if (R.away || !['won', 'lost'].includes(R.phase) && !own()) return; beat(); const now = performance.now(), raw = (now - last) / 1000, dt = Math.min(1, raw), g = R.g; last = now;
      if (LIVE) { if (R.phase !== 'play') return; }        // yarışta süre hiç durmaz
      else if (R.phase !== 'play' || R.look && !D && mode !== 'endless' || App.paused || document.hidden || R.teach && !g.scored.length) return;      // öğretici bölümde süre ilk birleşmeyle başlar
      const a = Math.ceil(g.time); if (LIVE) { const left = Math.max(0, Math.min(g.time - raw, (R.endAt - Date.now()) / 1000)); g.spent += Math.max(0, g.time - left); g.time = left; } else g.tick(dt); const b = Math.ceil(g.time);
      if (g.time !== null && b < a && b <= 10 && b > 0) Sound.play('tick');
      if (g.timeUp) { persist(); draw(); check(); } else if (now - saved > 4000) { saved = now; snap(); }
    }, 100);
    const leave = () => { if (R.phase === 'play' && own()) snap(); }, hid = () => { if (document.hidden) leave(); }; addEventListener('pagehide', leave); document.addEventListener('visibilitychange', hid);
    return () => { drop?.(); Meta.hold = false; clearInterval(clock); removeEventListener('pagehide', leave); document.removeEventListener('visibilitychange', hid); if (R.phase === 'play' && Tabs.mine(RK)) snap(); R.token = null; timers.forEach(clearTimeout); view.current.destroy(); view.current = null; };
  }, []);

  // Elenince altınla devam: hangisi bittiyse yalnızca o eklenir
  const goOn = () => { store.sync(); const g = R.g; if (!own() || mode === 'endless' || R.phase !== 'lost' || store.S.gold < g.goPrice) return; store.S.gold -= g.goPrice; g.cont++; Sound.play('coin'); if (g.timeUp) { g.addTime(CFG.goOn.time); R.full = Math.max(R.full || 0, g.time); } if (g.left <= 0) g.addMoves(CFG.goOn.moves); if (view.current) view.current.locked = false; persist(); setNote(null); set('play'); draw(); };
  // Resme bakmak her zaman ücretsizdir. Bölümde saat durur, maraton ve etkinlikte akar. Sonsuz'da yardım serbesttir.
  const look = () => { if (R.phase !== 'play') return; const on = !R.look; R.look = on; setPeek(on); if (view.current) view.current.locked = on; };
  const zen = { hint: () => { if (R.phase === 'play' && !R.look) showHint(); }, undo: () => { if (R.phase !== 'play' || R.look) return; if (!g.hist.length) return open({ k: 'toast', text: 'Geri alınacak hamle yok.' }); g.undo(); setTip(''); view.current.guide(null); view.current.select(null); view.current.update(g.cells); persist(); draw(); } };
  const back = () => mode === 'canli' && !R.fin ? open({ k: 'odaquit' }) : mode === 'level' ? go('country', { code: R.level.country }) : mode === 'daily' && !Object.keys(store.S.levels).length ? go('menu') : go(HOME[mode] || 'menu', mode === 'marathon' ? { ym: D.ym } : mode === 'zen' ? { m: 'zen' } : mode === 'endless' ? { m: 'rekor' } : {});
  const g = R.g, l = R.level, secret = has('blind') && !g.won, pct = yuzde(), can = store.S.gold >= g.goPrice;
  const clean = !g.assisted, best = mode === 'endless' ? store.S.endless[clean ? 'best' : 'assisted'] : D ? R.best ??= stageBest(D) : mode === 'duel' ? 0 : store.best(l.id, clean);
  const rival = mode === 'meydan' && (e => e && (Chal.top(e) || e.me && { ...e.me, n: 'Sen' }))(store.S.ch[D.ch]) || mode === 'daily' && (v => v && { n: 'Arkadaşın', mv: v.m })(Gun.vs(D.day));
  const T = R.T >= 0 && R.T !== null && !g.won && phase === 'play' ? TEACH[R.T] : null;
  const tray = g.miss && html`<div class="tray" id="tray"><p role="status">${tip || 'Boşluğa hangisi uyuyor?'}</p><div>${g.miss.opts.map((o, i) => html`<button key=${i} id=${'opt-' + i} disabled=${phase !== 'play' || g.miss.bad.includes(i)} aria-label=${`${i + 1}. seçenek`} onClick=${() => pick1(i)} style=${url && phase !== 'load' ? { backgroundImage: `url("${url}")`, backgroundSize: `${g.n * 100}% ${g.n * 100}%`, backgroundPosition: `${o.x / (g.n - 1) * 100}% ${o.y / (g.n - 1) * 100}%` } : null}/>`)}</div></div>`;
  return html`<section class=${'game gm-' + mode} data-teach=${T ? T[0] : ''}>
    <header class="gtop">
      <button class="round" id="back" onClick=${back} aria-label="Geri dön"><${Icon} k="back"/></button>
      <div class="gname"><b>${!secret && l.country && html`<${Flag} c=${l.country}/> `}${mode === 'level' ? html`Bölüm ${l.no}${R.z !== 1 && html` <em class=${'zc z' + R.z} id="zc">${CFG.zorluk[R.z].name}</em>`}` : D ? D.mode === 'marathon' ? `${D.no}. etap` : stageName(D) : mode === 'duel' ? 'Yarış' : `${R.stage}. fotoğraf`}</b>${mech().length ? html`<button class="mchip" id="mchip" aria-label=${mech().map(m => MECH[m].name).join(' ve ') + ', nasıl oynanır?'} onClick=${() => open({ k: 'rules', list: mech() })}>${mech().map(m => html`<${I3} key=${m} k=${M3[m]} s=${20}/>`)}<b>${D && secret ? 'Gizli görsel' : mech().length > 1 ? mech().length + ' kural' : MECH[mech()[0]].s}</b></button>` : html`<span>${secret ? 'Gizli görsel' : l.title}</span>`}</div>
      <${Clock} R=${R} toggle=${mode === 'level' && R.z === 1 && l.r <= CFG.gentle ? toggleTime : null}/>
      ${g.free ? html`<div class="left" role="status"><b>${g.used}</b><span>hamle</span></div>` : html`<div class=${'left' + (g.left <= 3 ? ' low' : '')} role="status"><b>${Math.max(0, g.left)}</b><span>hamle</span></div>`}
    </header>
    <div class=${'hwrap' + (D?.zen || R.simple ? '' : ' kwrap')}>${D?.zen ? html`<div class="hud st"><div><span>Tamamlanan</span><b id="pct">%${pct}</b></div><div/><div class="r"><span>Boyut</span><b>${D.n}×${D.n}</b></div></div>` : R.simple ? '' : html`<div class="hud kpan">
      ${!D ? html`<div class="kyan"><span>Puan${g.mult > 1 && html` <small id="mult">×${g.mult}</small>`}</span><b id="score" key=${CFG.tint(g.score)} class=${CFG.tint(g.score)}><${Count} v=${g.score} wait=${640}/></b></div>`
        : ['daily', 'tour', 'code'].includes(mode) ? html`<div class="kyan"><span>Puan</span><b id="score"><${Count} v=${Modes.race(g).s} wait=${640}/></b></div>` : html`<div class="kyan"><span>En uzun</span><b id="kmax">${g.maxCombo ? '×' + g.maxCombo : '–'}</b></div>`}
      <${Kombo} g=${g} gone=${R.gone}/>
      <div class="kyan r">${mode === 'canli' ? html`<span>Oyun</span><b>${(s => s.over ? 1 : s.n + 1)(Live.score(P.i))}/${Live.games()}</b>` : D ? html`<span>${rival ? rival.n : 'Rekor'}</span><b>${rival ? rival.mv + ' hamle' : best ? num(best) : '–'}</b>` : html`<span>${rkTop ? rkTop.n : clean ? 'Rekor' : 'Yardımlı rekor'}</span><b class=${CFG.tint(rkTop ? rkTop.s : best)}>${rkTop ? num(rkTop.s) : best ? num(best) : '–'}</b>`}</div>
      <${Enerji} R=${R}/>
    </div>`}
    <div class="prog" role="img" aria-label=${`Yüzde ${pct} tamamlandı`}><i style=${{ width: pct + '%' }}/><b>${D?.zen || R.simple ? `%${pct}` : `%${pct} tamamlandı`}</b></div></div>
    <div class="bwrap">
      <div class=${'board p-' + phase + (g.combo && !D?.zen && !g.won ? ' ck' + CFG.tier(g.combo).k : '') + (has('mem') && phase === 'play' ? ' mem' : '')} ref=${host} onClick=${() => phase === 'preview' && mode !== 'canli' && R.split()} />
      ${peek && html`<img class="peek" src=${url} alt=${l.title} style=${{ width: view.current?.el.style.width }}/>`}
      ${phase === 'load' && html`<div class="spin2" role="status" aria-label="Görsel yükleniyor"/>`}
      ${phase === 'error' && html`<div class="loaderr" role="alert"><${I3} k="camera" s=${72}/><b>Görsel yüklenemedi</b><p>Bağlantını kontrol edip yeniden dene. Süren ve hamlen harcanmadı.</p><button class="cta" id="retry" onClick=${() => R.retry()}><${Icon} k="retry"/> Tekrar dene</button></div>`}
      ${phase === 'preview' && html`<p class="look">${has('mem') ? 'Aklında tut! Sonra sise gömülecek.' : mode === 'canli' ? 'Resme iyi bak, birazdan başlıyor!' : 'Resme iyi bak. Başlamak için dokun.'}</p>`}
      ${note?.k === 'stage' && html`<div class="stage"><b>${note.title} tamam!</b><span>+${num(note.bonus.sum)} puan${note.bonus.sum > CFG.score.complete ? ` (hamle ${num(note.bonus.moves)}, süre ${num(note.bonus.secs)})` : ''}</span><small>Sıradaki: ${note.moves} hamle, ${mmss(note.sec)}</small></div>`}
      ${pass && html`<div class="passrec" id="passrec" role="status"><${I3} k="trophy" s=${30}/> ${pass === 'r' ? `${rkTop.n} geride kaldı!` : 'Kişisel rekorunu geçtin!'}</div>`}
    </div>
    <div class="mid"><${Goals} g=${g} mode=${mode} D=${D} simple=${R.simple}/>${T ? html`<div class="teach" id="teach"><p role="status">${T[1]}</p><div><i>${TEACH.map((_, i) => html`<u key=${i} class=${i <= R.T ? 'on' : ''}/>`)}</i>${R.T < TEACH.length - 1 && html`<button class="txt" id="tskip" onClick=${() => teach(TEACH.length)}>Atla</button>`}${T[2] && html`<button class="tok" id="tok" onClick=${() => { Sound.play('tap'); teach(R.T + 1); }}>${T[2]}</button>`}</div></div>` : tray ? !D && tray : html`<p class=${'tip' + (tip ? ' on' : '')} role="status">${tip}</p>`}</div>
    ${mode === 'duel' ? html`<${Rival} pid=${pairId} n=${g.n}/>` : D ? html`<div class="under2">
      ${tray}
      ${D.zen ? html`<nav class="jokers z"><button id="z-look" aria-pressed=${peek} onClick=${look}><span><${I3} k="pic" s=${34}/></span>${peek ? 'Kapat' : 'Resme bak'}</button><button id="z-hint" onClick=${zen.hint}><span><${I3} k="bulb" s=${34}/></span>İpucu</button><button id="z-undo" onClick=${zen.undo}><span><${I3} k="spin" s=${34}/></span>Geri al</button><button id="z-song" onClick=${() => { const Z = store.S.zen; Z.song = ((Z.song || 0) + 1) % SONGS.length; store.save(); Sound.theme(SONGS[Z.song][1]); open({ k: 'toast', text: store.S.set.music ? 'Müzik: ' + SONGS[Z.song][0] : 'Müzik kapalı. Ayarlardan açabilirsin.' }); }}><span><${I3} k="music" s=${34}/></span>${SONGS[store.S.zen.song || 0][0]}</button></nav>`
      : ['marathon', 'event'].includes(mode) && !secret && !has('mem') ? html`<button class="lookb" id="look" aria-pressed=${peek} disabled=${phase !== 'play'} onClick=${look}><${I3} k="pic" s=${30}/> ${peek ? 'Resmi kapat' : 'Resme bak'}<small>süre akar</small></button>`
      : mode === 'canli' ? html`<${OdaBar} i=${P.i} pct=${pct}/>` : html`<p class="nojok">${mode === 'daily' ? 'Bugün herkes aynı resmi yapıyor. Süre hiç durmaz.' : mode === 'code' ? 'Süre hiç durmaz. Arkadaşın da aynı tahtayı çözer.' : mode === 'meydan' ? 'Aynı tahta. Az hamlede bitiren kazanır.' : mode === 'tour' ? 'Turnuvada süre hiç durmaz.' : secret ? 'Resim, bulmaca bitince ortaya çıkar.' : 'Doğru birleşen parçaların sisi kalkar.'}</p>`}</div>` : html`<div class="under2">${secret ? html`<p class="nojok">Resim, bulmaca bitince ortaya çıkar.</p>` : html`<button class="lookb one" id="look" aria-pressed=${peek} disabled=${phase !== 'play'} onClick=${look}><${I3} k="pic" s=${28}/> ${peek ? 'Resmi kapat' : 'Resme bak'}${g.time !== null && html`<small>${mode === 'endless' ? 'süre akar' : 'süre durur'}</small>`}</button>`}</div>`}
    ${cine && html`<div class="cine kart" id="cine" onClick=${() => R.skip()}><i style=${{ backgroundImage: `url("${url}")` }}/><figure><img src=${url} alt=${l.title}/><u/></figure><p><b>${l.title}</b>${l.place && l.place !== l.title ? html`<span>${l.place}</span>` : ''}</p></div>`}
    ${lesson && html`<${Lesson} list=${lesson} done=${() => R.deal()}/>`}
    ${note?.k === 'live' && html`<${OdaEnd} ...${note} d=${D} go=${go}/>`}
    ${note?.k === 'stage2' && html`<${mode === 'meydan' ? ChalSheet : StageSheet} ...${note} d=${D} url=${url} go=${go} open=${open} again=${fresh} back=${back}/>`}
    ${note?.k === 'win' && html`<${WinSheet} ...${note} mode=${mode} level=${l} url=${url} go=${go} open=${open} again=${fresh}/>`}
    ${note?.k === 'duel' && html`<${DuelSheet} m=${note.m} pid=${pairId} level=${l} url=${url} go=${go} open=${open}/>`}
    ${note?.k === 'lost' && html`<div class="veil"><div class="sheet small lose"><div class="ring" style=${{ '--p': pct }}><b>%${pct}</b></div>
      <h2>${g.timeUp ? 'Süre bitti' : 'Hamleler bitti'}</h2>${pct >= 60 ? html`<p class="near" id="near">%${pct} tamam, az kaldı!</p>` : html`<p>${g.timeUp ? 'Komşu renkleri önce gözünle eşleştirmek zaman kazandırır.' : 'Büyük bir grubu taşımak da tek hamle sayılır.'}</p>`}
      ${mode === 'level' && helpFor(fails()) > 0 && html`<p class="helpn" id="helpn"><${I3} k="bulb" s=${28}/> Yeni denemede ek hamle${g.time === null ? '' : ' ve ek süre'} bizden!</p>`}
      ${can && html`<button class="cta gon" id="goon" onClick=${goOn}><${I3} k="coin" s=${30}/><span>${g.goPrice} altınla devam et<small>${g.timeUp ? `+${CFG.goOn.time} saniye` : `+${CFG.goOn.moves} hamle`}</small></span></button>`}
      <button class=${can ? 'sec' : 'cta'} id="again" onClick=${fresh}><${Icon} k="retry"/> Yeniden başla</button>
      ${can && html`<p class="muted" id="gonote">${num(store.S.gold)} altının var. Devam edersen puanın yardımlı rekorlara yazılır.</p>`}
      <button class="txt" onClick=${back}>Bölüm haritası</button>
    </div></div>`}
    ${note?.k === 'away' && html`<div class="veil"><div class="sheet small" id="away"><h2>Oyun başka sekmede açık</h2><p>${mode === 'code' ? 'Bu düello' : 'Bu oyun'} başka bir sekmede sürüyor. Sonuçlar karışmasın diye burada durduruldu; ilerlemen kayıtlı.</p><button class="cta" id="takeover" onClick=${() => go('game', App.screen.props)}><${Icon} k="play"/> Burada devam et</button><button class="txt" onClick=${() => go('menu')}>Ana sayfa</button></div></div>`}
    ${note?.k === 'over' && html`<${OverSheet} ...${note} rk=${P.rk} go=${go} open=${open} again=${fresh}/>`}
  </section>`;
}

// Bölüm sonundaki şehir hedefi: ne kadar altın ya da bölüm kaldığını söyler, dokununca haritada şehri açar
function CityGoal({ c, gift, go, kisa }) {
  const x = gift ? { i: 0, name: City.list('tr')[0].name, k: 'gift', left: 0 } : City.goal(c); if (!x) return null;
  const pct = x.k === 'gold' ? Math.max(4, 100 - x.need / x.p * 100) : x.k === 'ready' || gift ? 100 : 0;
  return html`<button class=${'newtown nt-' + x.k + (gift ? ' done' : '')} id="newtown" onClick=${() => go('country', { code: c, town: x.i })}><${I3} k=${x.k === 'gold' ? 'coin' : 'home'} s=${30}/><span><b>${x.name}</b><small>${gift ? kisa ? 'İlk şehrin canlandı!' : 'İlk şehrin canlandı! Haritada gör.' : x.k === 'gift' ? kisa ? `${x.left} bölüm sonra` : `${x.left} bölüm sonra canlanıyor` : x.k === 'level' ? kisa ? `${x.left} bölüm sonra` : `${x.left} bölüm sonra canlandırabilirsin` : x.k === 'ready' ? kisa ? 'Altının yetiyor!' : ['Canlandırmaya altının yetiyor!', 'Şenlik kurmaya altının yetiyor!', 'Altın şehir yapmaya altının yetiyor!'][x.t] : kisa ? `${num(x.need)} altın kaldı` : [`Canlandırmana ${num(x.need)} altın kaldı`, `Şenlik kurmana ${num(x.need)} altın kaldı`, `Altın şehir yapmana ${num(x.need)} altın kaldı`][x.t]}</small>${pct > 0 && !gift && html`<i><u style=${{ width: pct + '%' }}/></i>`}</span><${Icon} k="next"/></button>`;
}
function WinSheet({ simple, r, out, ch, mode, level: l, url, go, open, again }) {
  const C = COUNTRIES.find(c => c.code === l.country), next = store.level(l.country, l.no + 1), land = COUNTRIES[COUNTRIES.indexOf(C) + 1], first = land && store.level(land.code, 1);
  const share = () => open({ k: 'share', card: ch ? Chal.card(Chal.from(l, r, ch)) : scoreCard(l, r, mode) });
  return html`<div class="veil"><${Confetti}/><div class=${'sheet win' + (out.isRecord && out.prev > 0 ? ' nrec' : '')}>
    <figure><button class="zoomimg" id="zoomimg" aria-label="Görseli büyüt" onClick=${() => open({ k: 'full', level: l })}><img src=${url} alt=${l.title}/></button><span class="wav" aria-hidden="true"><${Avatar} av=${store.S.prof.av} frame=${store.S.prof.frame} s=${48}/></span><${Stars} n=${r.stars} big/></figure>
    ${out.isRecord && out.prev > 0 && html`<p class="newrec"><${I3} k="trophy" s=${30}/> ${out.overall ? 'Yeni genel rekor' : r.assisted ? 'Yeni yardımlı rekor' : 'Yeni bölüm rekoru'}</p>`}
    <p class=${'huge ' + CFG.tint(r.total)} id="total"><${Count} v=${r.total} from=${0} ms=${1300}/></p>
    ${mode === 'level' && html`<div class=${'wgoals' + (out.giz ? ' cift' : '')}>${out.giz && html`<${GizWin} p=${out.giz} open=${open}/>`}<${CityGoal} c=${l.country} gift=${out.gift} go=${go} kisa=${!!out.giz}/></div>`}
    ${out.news?.length > 0 && html`<ul class="news" id="news">${out.news.map(x => html`<li key=${x}><${I3} k="gift" s=${22}/> ${x}</li>`)}</ul>`}
    ${simple ? html`<dl class="sum sm3"><div><dt>Hamle</dt><dd>${r.used}</dd></div><div><dt>Süre</dt><dd>${mmss(r.spent)}</dd></div><div><dt>Altın</dt><dd class="g"><${I3} k="coin" s=${20}/>+<${Count} v=${out.gold} from=${0} ms=${1400}/></dd></div></dl>` : html`<dl class="sum">
      <div><dt>Bağlantılar</dt><dd>${num(r.links)}</dd></div><div><dt>Tamamlama</dt><dd>${num(r.complete)}</dd></div><div><dt>${r.assisted ? 'Yardımlı çözüm' : 'Yardımsız çözüm'}</dt><dd>${r.clean ? num(r.clean) : '–'}</dd></div><div><dt>Kalan ${r.bonusMoves} hamle</dt><dd>${num(r.bonus)}</dd></div>
      <div><dt>${r.timed ? `Kalan ${mmss(r.seconds)} süre` : 'Süresiz oyun'}</dt><dd>${r.timed ? num(r.timeBonus) : '–'}</dd></div><div><dt>En yüksek kombo</dt><dd id="wincombo">${r.maxCombo}</dd></div><div><dt>Altın</dt><dd class="g"><${I3} k="coin" s=${20}/>+<${Count} v=${out.gold} from=${0} ms=${1400}/></dd><dt id="xpl"><${I3} k="bolt" s=${20}/> +${out.xp} deneyim</dt></div>
    </dl>`}
    <${Fact} l=${l}/>
    ${out.stop && html`<${StopClaim} s=${out.stop}/>`}${store.countryReady(C) && html`<${CountryClaim} c=${C} open=${open}/>`}
    ${next ? html`<button class="cta" id="next" onClick=${() => go('game', { mode: 'level', levelId: next.id })}>Sonraki bölüm <${Icon} k="next"/></button>`
      : html`<p class="soonmsg">${store.countryDone(C) ? `${C.name}: ${C.total} bölümünü tamamladın! Damgan pasaportunda. ${land ? first ? `${land.name} kilidi açıldı.` : `Sıradaki durak ${land.name}, bölümleri hazırlanıyor.` : ''}` : 'Bu, ülkenin son bölümü. Eksik kalan bölümleri haritadan tamamlayabilirsin.'}</p>${store.countryDone(C) && first ? html`<button class="cta" id="nextland" onClick=${() => go('country', { code: land.code })}><${Flag} c=${land.code}/> ${land.name} yolculuğu <${Icon} k="next"/></button>` : ''}`}
    <div class="row"><button class="sec" id="again" onClick=${again}><${Icon} k="retry"/> Tekrar</button>${mode === 'level' && html`<button class="sec" id="tomap" onClick=${() => go('country', { code: l.country })}><${Icon} k="map"/> Bölümler</button>`}<button class=${'sec' + (ch ? ' chb' : '')} id="share" onClick=${share}><${Icon} k="share"/> ${ch ? 'Meydan oku' : 'Paylaş'}</button></div>
  </div></div>`;
}
// "Biliyor muydun?" kartı: kısa gelir, dokununca tamamı açılır
function Fact({ l }) { const [more, set] = useState(false); return html`<div class=${'fact' + (more ? ' all' : '')} id="fact" role="button" tabIndex="0" aria-expanded=${more} onClick=${e => e.target.closest('a') || set(!more)} onKeyDown=${e => e.key === 'Enter' && set(!more)}><h3>${FLAGS[l.country] || l.country === 'tr' ? html`<${Flag} c=${l.country}/> ` : ''}${where(l)}</h3><p><b>Biliyor muydun?</b> ${l.fact}</p><${Credit} l=${l}/></div>`; }
const Confetti = () => { const p = useRef([...Array(34)].map((_, i) => ({ left: Math.random() * 100 + '%', background: ['#ffd34e', '#ff6b71', '#26dcc4', '#9674f5', '#79cd65', '#35b8f4'][i % 6], animationDelay: Math.random() * .8 + 's', animationDuration: 2 + Math.random() * 1.4 + 's' }))).current; return html`<div class="confetti" aria-hidden="true">${p.map((s, i) => html`<i key=${i} style=${s}/>`)}</div>`; };

// Geniş ekranda sağ panel: bölümde canlı yıldız hedefleri, öteki kiplerde puanın nasıl oluştuğu
const Goals = ({ g, mode, D, simple }) => {
  const S = CFG.score, R = CFG.race, lim = [CFG.star3(g.par), CFG.star2(g.par, g.budget), g.budget], now = lim.findIndex(x => g.used <= x);
  const rows = mode === 'level' ? null : D?.zen ? [['Süre ve hamle', 'sınırsız'], ['Yardımlar', 'serbest']] : mode === 'canli' ? [['Kazanan', 'ilk bitiren'], ['Süre dolarsa', 'önde olan'], ['Hamle', 'sınırsız']] : mode === 'meydan' ? [['Kazanan', 'az hamle'], ['Eşitlikte', 'az süre']] : mode === 'daily' || mode === 'code' || mode === 'tour' ? [['Tamamlama', num(R.done)], ['Kalan her hamle', '+' + R.perMove], ['Kalan her saniye', '+' + R.perSecond]]
    : mode === 'endless' ? [['Her görsel', '+' + num(S.complete)], ['Yeni bağlantı', '+' + S.links[1]], ['Puan çarpanı', `en çok ×${S.comboMax}`]] : mode === 'level' || mode === 'duel' ? [['Yeni bağlantı', '+' + S.links[1]], ['Puan çarpanı', `en çok ×${S.comboMax}`]] : [['Kalan hamle ve süre', 'yıldızı belirler']];
  return html`<aside class="goals">${rows ? html`<h3>${D?.zen ? 'Zen Modu' : mode === 'canli' ? 'Kurallar' : 'Puanlama'}</h3>${rows.map(([a, b]) => html`<p key=${a}><span>${a}</span><b>${b}</b></p>`)}` : html`<h3>Yıldız hedefi</h3>${[3, 2, 1].map((k, i) => html`<p key=${k} class=${i === now ? 'on' : i < now ? 'off' : ''}><span class="stars">${[1, 2, 3].map(j => html`<${I3} key=${j} k="star" s=${22} c=${j > k ? 'dim' : ''}/>`)}</span><b>${lim[i]} hamle</b></p>`)}${!simple && html`<h3>Bonuslar</h3><p><span>Kalan her hamle</span><b>+${S.perMoveLeft}</b></p>${g.time !== null && html`<p><span>Kalan her saniye</span><b>+${S.perSecond}</b></p>`}<p class=${g.assisted ? 'off' : ''}><span>Yardımsız çözüm</span><b>+${S.clean}</b></p>`}`}</aside>`;
};
