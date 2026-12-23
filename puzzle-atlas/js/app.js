const Top = ({ title, go, to = 'menu', children }) => html`<header class="top"><button class="round" id="back" onClick=${() => go(to)} aria-label="Geri dön"><${Icon} k="back"/></button><h1>${title}</h1><div class="topr">${children}</div></header>`;
const Gold = ({ open }) => html`<button class="gold" id="gold" onClick=${() => open({ k: 'gold' })} aria-label=${store.S.gold + ' altın'}><${Icon} k="coin"/><b><${Count} v=${store.S.gold}/></b><${Icon} k="plus"/></button>`;

const Globe = () => html`<svg class="globe" viewBox="0 0 240 240" aria-hidden="true">
  <defs><clipPath id="gc"><circle cx="120" cy="120" r="100"/></clipPath><radialGradient id="gs" cx=".34" cy=".28" r=".85"><stop stop-color="#fff" stop-opacity=".45"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0b1d17" stop-opacity=".75"/></radialGradient><linearGradient id="go" x2="0" y2="1"><stop stop-color="#7fa393"/><stop offset="1" stop-color="#47705f"/></linearGradient></defs>
  <circle cx="120" cy="120" r="100" fill="url(#go)"/>
  <g clip-path="url(#gc)"><g class="spin"><path d=${GLOBE_LAND} transform="translate(0 20)" fill="#ead9b0"/><path d=${GLOBE_LAND} transform="translate(400 20)" fill="#ead9b0"/></g>
    <g fill="none" stroke="#fffaf0" stroke-opacity=".22"><ellipse cx="120" cy="120" rx="34" ry="100"/><ellipse cx="120" cy="120" rx="72" ry="100"/><path d="M20 120H240M34 70H206M34 170H206"/></g></g>
  <circle cx="120" cy="120" r="100" fill="url(#gs)"/>
  <path d="M6 158C40 214 186 206 232 92" fill="none" stroke="#c79a3b" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>
  <g class="orbit"><path d="M0-9C2-9 3-6 3-3L11 3V6L3 4 2 9 5 11V13L0 12-5 13V11L-2 9-3 4-11 6V3L-3-3C-3-6-2-9 0-9Z" fill="#fffaf0"/></g></svg>`;
const Logo = () => html`<div class="logo"><svg viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="3" width="42" height="42" rx="11" fill="#ead9b0"/><path d="M24 3v13a5 5 0 1 0 0 8v0M3 24h12M24 24v6a5 5 0 1 1 0 8v7M24 24h7a5 5 0 1 1 8 0h6" fill="none" stroke="#17352b" stroke-width="2.6"/></svg><h1>Puzzle Atlas</h1></div>`;

const Stamp = ({ cls = '', a, b }) => html`<svg class=${'stamp ' + cls} viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="60" cy="60" r="54" stroke-width="3"/><circle cx="60" cy="60" r="46" stroke-width="1.4"/><path d="M12 46H108M12 74H108" stroke-width="1.6"/></g><g fill="currentColor" text-anchor="middle"><text x="60" y="66" font-size=${a.length > 7 ? 14 : 19} font-weight="800">${a}</text><text x="60" y="38" font-size="11">${b}</text><path d="M50 82h20l-10 14z"/></g></svg>`;

const LAND_ALL = WORLD.countries.map(c => c.d).join('');
function World({ go, open }) {
  const box = useRef(), g = useRef(), pins = useRef(), visas = useRef(), plane = useRef(), rail = useRef(), V = useRef({ k: 1, x: 0, y: 0, pts: new Map(), moved: 0, raf: 0 }).current;
  const [sel, setSel] = useState(COUNTRIES.find(c => store.countryOpen(c) && !store.countryDone(c))?.id || '792');
  const apply = () => {
    const b = box.current; if (!b) return; const W = b.clientWidth, H = b.clientHeight, m = Math.min(W / WORLD.w, H / WORLD.h);
    V.k = Math.max(m, Math.min(12, V.k)); const w = WORLD.w * V.k, h = WORLD.h * V.k;
    V.x = w < W ? (W - w) / 2 : Math.max(W - w, Math.min(0, V.x)); V.y = h < H ? (H - h) / 2 : Math.max(H - h, Math.min(0, V.y));
    g.current.setAttribute('transform', `translate(${V.x.toFixed(2)} ${V.y.toFixed(2)}) scale(${V.k.toFixed(4)})`);
    for (const p of pins.current.children) { const [x, y] = WORLD.pin[p.dataset.id]; p.style.transform = `translate(${V.x + x * V.k}px,${V.y + y * V.k}px)`; p.classList.toggle('far', V.k < 1.5); }
    for (const p of visas.current.children) { p.style.transform = `translate(${V.x + p.dataset.x * V.k}px,${V.y + p.dataset.y * V.k}px)`; } visas.current.classList.toggle('far', V.k < 1.5);
  };
  const stop = () => { cancelAnimationFrame(V.raf); V.raf = 0; };
  const zoom = (f, cx, cy) => { const b = box.current; cx ??= b.clientWidth / 2; cy ??= b.clientHeight / 2; const o = V.k; V.k = Math.max(.2, Math.min(12, V.k * f)); V.x = cx - (cx - V.x) * V.k / o; V.y = cy - (cy - V.y) * V.k / o; apply(); };
  // Haritayı [x, y] noktasını ortalayacak biçimde k yakınlığına uçurur. Uzak yolculukta önce biraz uzaklaşır.
  const fly = (x, y, k, ms = 900) => {
    stop(); const b = box.current, W = b.clientWidth, H = b.clientHeight, k0 = V.k, x0 = (W / 2 - V.x) / k0, y0 = (H / 2 - V.y) / k0;
    const at = u => { const far = Math.hypot(x - x0, y - y0), dip = Math.min(1.1, far / 160) * Math.sin(Math.PI * u); V.k = Math.exp(Math.log(k0) + (Math.log(k) - Math.log(k0)) * u - dip); V.x = W / 2 - (x0 + (x - x0) * u) * V.k; V.y = H / 2 - (y0 + (y - y0) * u) * V.k; apply(); };
    if (!ms || matchMedia('(prefers-reduced-motion:reduce)').matches) return at(1);
    const t0 = performance.now(), f = now => { if (!box.current) return; const t = Math.min(1, (now - t0) / ms); at(t * t * (3 - 2 * t)); V.raf = t < 1 ? requestAnimationFrame(f) : 0; }; V.raf = requestAnimationFrame(f);
  };
  const route = ms => { const b = box.current; fly(546, 226, Math.min(b.clientWidth / 172, b.clientHeight / 96), ms); };       // Portekiz'den Türkiye'ye bütün Avrupa rotası
  const whole = () => { const b = box.current; fly(688, 232, Math.min(b.clientWidth / 470, b.clientHeight / 170), 800); };   // Portekiz'den Japonya'ya bütün rota
  const focus = (id, scroll = true) => { setSel(id); const [x, y] = WORLD.pin[id]; fly(x, y, id === '792' ? Math.min(7, box.current.clientWidth / 66) : 6); if (scroll) rail.current.querySelector(`[data-c="${id}"]`)?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); Sound.play('tap'); };
  useEffect(() => {
    const b = box.current; route(0);
    const wh = e => { e.preventDefault(); stop(); const r = b.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * .002), e.clientX - r.left, e.clientY - r.top); };
    b.addEventListener('wheel', wh, { passive: false }); const ro = new ResizeObserver(apply); ro.observe(b);
    // Uçak, rotadaki bacakları sırayla uçar.
    let pr = 0, t0 = performance.now(); const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, Q = COUNTRIES.slice(1).map((c, i) => bend(COUNTRIES[i], c));
    const trip = now => { const T = 3200, u = Math.max(0, now - t0) / T, i = Math.floor(u) % Q.length, e = u % 1, t = e * e * (3 - 2 * e), [x1, y1, cx, cy, x2, y2] = Q[i], q = 1 - t, x = q * q * x1 + 2 * q * t * cx + t * t * x2, y = q * q * y1 + 2 * q * t * cy + t * t * y2, dx = q * (cx - x1) + t * (x2 - cx), dy = q * (cy - y1) + t * (y2 - cy);
      if (plane.current) plane.current.style.transform = `translate(${V.x + x * V.k}px,${V.y + y * V.k}px) rotate(${Math.atan2(dy, dx) * 57.3 + 90}deg) scale(${.7 + .5 * Math.sin(Math.PI * t)})`; pr = requestAnimationFrame(trip); };
    if (calm) plane.current.style.display = 'none'; else pr = requestAnimationFrame(trip);
    return () => { cancelAnimationFrame(pr); stop(); ro.disconnect(); b.removeEventListener('wheel', wh); };
  }, []);
  const down = e => { stop(); V.pts.set(e.pointerId, [e.clientX, e.clientY]); if (V.pts.size === 1) V.moved = 0; };
  const move = e => {
    const o = V.pts.get(e.pointerId); if (!o) return; const P = [...V.pts.values()], r = box.current.getBoundingClientRect();
    const dist = () => { const q = [...V.pts.values()]; return Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]); }, d0 = P.length > 1 ? dist() : 0;
    V.pts.set(e.pointerId, [e.clientX, e.clientY]); V.moved += Math.abs(e.clientX - o[0]) + Math.abs(e.clientY - o[1]);
    if (P.length > 1) { const q = [...V.pts.values()]; zoom(dist() / Math.max(1, d0), (q[0][0] + q[1][0]) / 2 - r.left, (q[0][1] + q[1][1]) / 2 - r.top); } else { V.x += e.clientX - o[0]; V.y += e.clientY - o[1]; apply(); }
  };
  const upp = e => V.pts.delete(e.pointerId);
  const enter = c => {
    const i = COUNTRIES.indexOf(c);
    if (!store.countryOpen(c)) return open({ k: 'toast', text: `${c.name} kilitli. Önce ${COUNTRIES[i - 1].name} için 50 bölümü tamamla.` });
    if (!LEVELS.some(l => l.country === c.code)) return open({ k: 'toast', text: `${c.name} bölümleri hazırlanıyor.` });
    go('country', { code: c.code });
  };
  const tap = id => { if (V.moved > 10) return; const c = COUNTRIES.find(c => c.id === id); if (!c) return open({ k: 'toast', text: 'Bu ülke henüz rotada değil.' }); focus(id); };
  // Duraklar arası yay biçimli uçuş yolu
  const bend = (a, b) => { const [x1, y1] = WORLD.pin[a.id], [x2, y2] = WORLD.pin[b.id], d = Math.hypot(x2 - x1, y2 - y1); return [x1, y1, (x1 + x2) / 2, (y1 + y2) / 2 - d * .28, x2, y2]; };
  const arc = (a, b) => { const p = bend(a, b); return `M${p[0]} ${p[1]}Q${p[2]} ${p[3]} ${p[4]} ${p[5]}`; };
  const legs = COUNTRIES.slice(1).map((c, i) => arc(COUNTRIES[i], c)), cur = store.current();
  return html`<section class="page world"><${Top} title="Dünya Haritam" go=${go}><span class="chip">${COUNTRIES.filter(store.countryDone).length}/${COUNTRIES.length} ülke</span></${Top}>
    <div class="wbox" ref=${box} onPointerDown=${down} onPointerMove=${move} onPointerUp=${upp} onPointerCancel=${upp} onPointerLeave=${upp}>
      <svg aria-label="Dünya haritası"><defs>
        <linearGradient id="sea" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2=${WORLD.h}><stop stop-color="#0f3a4a"/><stop offset=".42" stop-color="#1f7378"/><stop offset=".6" stop-color="#23807c"/><stop offset="1" stop-color="#0d3444"/></linearGradient>
        <linearGradient id="lnd" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2=${WORLD.h}><stop stop-color="#eef0e6"/><stop offset=".15" stop-color="#c3ceb4"/><stop offset=".3" stop-color="#8fae83"/><stop offset=".42" stop-color="#b7bd8a"/><stop offset=".49" stop-color="#dcc48d"/><stop offset=".57" stop-color="#cdbf85"/><stop offset=".65" stop-color="#7ba473"/><stop offset=".78" stop-color="#b5b980"/><stop offset="1" stop-color="#9db18c"/></linearGradient>
        <linearGradient id="hot" x2="0" y2="1"><stop stop-color="#f8d987"/><stop offset="1" stop-color="#d99a2b"/></linearGradient></defs>
      <g ref=${g}><rect x="-600" y="-600" width=${WORLD.w + 1200} height=${WORLD.h + 1200} fill="url(#sea)"/><path class="shelf" d=${LAND_ALL}/><path class="under" d=${LAND_ALL} transform="translate(0 .9)"/><path class="grid" d=${WORLD.grid}/>
        ${WORLD.sea.map(([n, x, y, s], i) => html`<text key=${i} x=${x} y=${y} font-size=${s}>${n}</text>`)}
        <g class="land">${WORLD.countries.map((c, i) => { const r = COUNTRIES.find(x => x.id === c.id), on = r && store.countryOpen(r); return html`<path key=${i} d=${c.d} class=${(on ? store.countryDone(r) ? 'full' : 'on' : r ? 'route' : '') + (c.id === sel ? ' cur' : '')} onClick=${() => tap(c.id)}/>`; })}</g>
        ${legs.map((d, i) => html`<path key=${i} class=${'leg' + (store.countryDone(COUNTRIES[i]) ? ' flown' : '')} d=${d}/>`)}</g></svg>
      <div class="pins" ref=${pins}>${COUNTRIES.map((c, i) => { const on = store.countryOpen(c), own = LEVELS.filter(l => l.country === c.code), pic = on && own.length && (own.find(l => !store.done(l.id)) || own.at(-1)); return html`<button key=${c.id} data-id=${c.id} class=${(on ? 'on' : '') + (c.id === sel ? ' cur' : '')} aria-label=${`${i + 1}. durak, ${c.name}${on ? '' : ', kilitli'}`} onClick=${() => tap(c.id)}>
        <span class="pb" style=${pic ? mini(pic) : null}>${!pic && html`<${Flag} c=${c.code}/>`}<em>${i + 1}</em></span>${c.id === sel && html`<b>${c.name}</b>`}</button>`; })}</div>
      <div class="visas" ref=${visas}>${DAILY.filter(l => !COUNTRIES.some(c => c.code === l.country)).map(l => { const ok = store.S.world[l.id], w = store.dailyIn(l); return html`<button key=${l.id} data-x=${l.at[0]} data-y=${l.at[1]} class=${ok ? 'got' : w ? '' : 'now'} aria-label=${l.land + (ok ? ', vizen var' : w ? '' : ', bugünün yarışı')} onClick=${() => { if (V.moved > 10) return; ok ? open({ k: 'photo', level: l }) : w ? open({ k: 'toast', text: `${l.land}, ${w} gün sonra günlük yarışta.` }) : go('daily'); }}><i><${Flag} c=${l.country}/></i></button>`; })}</div>
      <div class="plane" ref=${plane} aria-hidden="true"><svg viewBox="-12 -12 24 24"><path d="M0-10C2-10 3-7 3-4L11 2V5L3 3 2 8 5 10V12L0 11-5 12V10L-2 8-3 3-11 5V2L-3-4C-3-7-2-10 0-10Z"/></svg></div>
      <button class="vchip" id="visas" onClick=${() => go('passport')}><${Icon} k="passport"/> ${DAILY.filter(l => store.S.world[l.id]).length}/${DAILY.length} vize</button>
      <div class="zoom"><button class="round" id="whole" aria-label="Bütün rotayı göster" onClick=${whole}><${Icon} k="compass"/></button><button class="round" id="zin" aria-label="Yakınlaştır" onClick=${() => { stop(); zoom(1.5); }}><${Icon} k="plus"/></button><button class="round" id="zout" aria-label="Uzaklaştır" onClick=${() => { stop(); zoom(1 / 1.5); }}><${Icon} k="minus"/></button></div>
    </div>
    <div class="rail" ref=${rail}>${COUNTRIES.map((c, i) => { const on = store.countryOpen(c), n = store.cleared(c.code), has = LEVELS.some(l => l.country === c.code); return html`<div key=${c.id} data-c=${c.id} class=${'stop' + (c.id === sel ? ' cur' : '')}>
      <button class="sinfo" onClick=${() => focus(c.id, false)}><${Flag} c=${c.code}/><span><b>${c.name}</b><small>${!on ? `${i + 1}. durak, kilitli` : has ? `${n}/${c.total} bölüm` : 'Hazırlanıyor'}</small></span></button>
      <div class="bar"><i style=${{ width: n / c.total * 100 + '%' }}/></div>
      <button class=${'sgo' + (on && has ? '' : ' off')} id=${'go-' + c.code} onClick=${() => enter(c)}>${on && has ? html`Bölümler <${Icon} k="next"/>` : html`<${Icon} k="lock"/> ${on ? 'Yakında' : 'Kilitli'}`}</button></div>`; })}</div></section>`;
}

function Country({ go, open, code }) {
  code ||= store.current()?.country || LEVELS.at(-1).country; const own = LEVELS.filter(l => l.country === code), curL = own.find(l => store.status(code, l.no) === 'open');
  // Yol: her on bölümün başında bir durak kartı vardır.
  const c = COUNTRIES.find(c => c.code === code), n = store.cleared(c.code), cur = useRef(), G = 150, X = i => 50 + 29 * Math.sin(i * .95), Y = i => 70 + (i - 1) * 104 + (Math.floor((i - 1) / 10) + 1) * G - 40, H = Y(c.total) + 80;
  useEffect(() => { cur.current?.scrollIntoView({ block: 'center' }); }, []);
  const pts = [...Array(c.total)].map((_, i) => [X(i + 1), Y(i + 1)]), path = a => a.map(([x, y], i) => i ? `C${a[i - 1][0]} ${(a[i - 1][1] + y) / 2} ${x} ${(a[i - 1][1] + y) / 2} ${x} ${y}` : `M${x} ${y}`).join('');
  return html`<section class="page"><${Top} title=${c.name} go=${go} to="world"><span class="chip"><${Icon} k="star"/> ${store.totalStars(code)}/${own.length * 3}</span></${Top}>
    <div class="chead">${code === 'tr' ? html`<svg viewBox="0 0 300 130" aria-hidden="true"><path d=${TR_SHAPE}/></svg>` : html`<div class="cst"><${CountryStamp} c=${c} ok=${store.countryDone(c)}/></div>`}<div><b>${n}/${c.total}</b><span>bölüm tamamlandı</span><div class="bar"><i style=${{ width: n / c.total * 100 + '%' }}/></div></div></div>
    ${store.countryReady(c) && html`<div class="cwrap"><${CountryClaim} c=${c} open=${open}/></div>`}
    <div class="trail" style=${{ height: H + 'px' }}>
      <svg viewBox=${`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden="true"><path d=${path(pts)}/><path class="walk" d=${path(pts.slice(0, Math.min(own.length, n + 1)))}/></svg>
      ${STOPS.filter(s => s.c === code).map((s, i) => { const k = store.stopDone(s), all = s.to - s.from + 1, got = store.S.claims[s.id]; return html`<div key=${s.id} id=${s.id} class=${'tstop' + (got ? ' got' : k ? ' in' : '')} style=${{ top: Y(s.from) - G - 8 + 'px' }}><img src=${BLANK} style=${mini(own[s.to - 1])} alt=""/><span><small>${i + 1}. durak, bölüm ${s.from}-${s.to}</small><b>${s.name}</b><small>${got ? 'Ödül alındı' : `${k}/${all}, ödül ${s.gold} altın ve joker`}</small></span>${store.stopReady(s) ? html`<button class="cta" onClick=${() => { if (store.claimStop(s)) { Sound.play('coin'); open({ k: 'toast', text: `${s.gold} altın ve 1 ${JADET[s.jok]} jokeri eklendi.` }); } }}>Ödülü al</button>` : got ? html`<${Icon} k="check"/>` : html`<${Icon} k="gift"/>`}</div>`; })}
      ${pts.map(([x, y], i) => { const no = i + 1, s = store.status(c.code, no), l = store.level(c.code, no), st = { left: x + '%', top: y + 'px' };
        const side = x > 50 ? ' lft' : '';
        return html`<button key=${no} id=${'lv-' + no} ref=${s === 'open' || !curL && no === own.length ? cur : null} class=${'node ' + s + side} style=${st} onClick=${() => s === 'locked' ? open({ k: 'toast', text: `Önce ${no - 1}. bölümü tamamla.` }) : s === 'done' ? open({ k: 'photo', level: l }) : go('game', { mode: 'level', levelId: l.id })}>
          <i style=${s === 'done' ? mini(l) : null}>${s === 'locked' ? html`<${Icon} k="lock"/>` : s === 'open' ? html`<b>${no}</b>` : null}</i>
          <span><b>${s === 'done' || s === 'open' ? l.title : 'Bölüm ' + no}</b>${s === 'done' ? html`<${Stars} n=${store.S.levels[l.id].stars}/>` : html`<small>${l.n}×${l.n}${s === 'open' ? ', sıradaki' : ''}</small>`}</span></button>`; })}
    </div></section>`;
}

const setName = s => s === 'm' ? 'Maraton' : s === 't' ? 'Turnuva' : s[0] === 'z' ? 'Zen: ' + ZEN[s.slice(2)] : EVENTS.find(e => e.id === s.slice(3)).name;
function Album({ go, open }) {
  const [f, setF] = useState('all'), W = f === 'world', Q = f === 'ozel', got = l => W ? store.S.world[l.id] : Q ? store.S.pics[l.id] : store.done(l.id), list = W ? DAILY : Q ? PICS : LEVELS.filter(l => f === 'all' ? l.country === 'tr' : l.country === f || l.cats.includes(f)), have = list.filter(got).length;
  return html`<section class="page"><${Top} title="Koleksiyonlarım" go=${go}><span class="chip" id="have">${have}/${list.length}</span></${Top}>
    <div class="chips" role="group" aria-label="Kategori">${[['all', 'Türkiye'], ['gr', 'Yunanistan'], ['world', 'Dünya'], ['ozel', 'Özel'], ...Object.entries(CATS)].map(([k, n]) => html`<button key=${k} aria-pressed=${f === k} onClick=${() => setF(k)}>${n}</button>`)}</div>
    <div class="album">${list.map(l => { const d = got(l), wait = W && !d && store.dailyIn(l); return html`<button key=${l.id} class=${d ? '' : 'hid'} data-l=${l.no || l.id} onClick=${() => d ? open({ k: 'photo', level: l }) : open({ k: 'toast', text: W ? wait ? `${l.land}, ${wait} gün sonra günlük yarışta.` : `${l.land} bugün günlük yarışta!` : Q ? `${setName(l.set)} oynarken açılır.` : `${COUNTRIES.find(c => c.code === l.country).name}, ${l.no}. bölümü tamamlayınca açılır.` })}>
      <span class="ph">${d ? html`<img src=${BLANK} style=${mini(l)} alt=""/>` : html`<${Icon} k="lock"/>`}</span><b>${d ? l.title : W ? l.land : 'Keşfedilmedi'}</b>${d ? W || Q ? html`<small>${l.land || setName(l.set)}</small>` : html`<${Stars} n=${store.S.levels[l.id].stars}/>` : html`<small>${W ? wait ? wait + ' gün sonra' : 'Bugün' : Q ? setName(l.set) : 'Bölüm ' + l.no}</small>`}</button>`; })}</div></section>`;
}

const gun = k => new Date(k + 'T12:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
function Ranks({ go }) {
  const [tab, setTab] = useState('me'), S = store.S, W = store.week(); useEffect(() => { Net.refresh(true); }, []);
  const fr = Net.A && [{ name: Net.A.name + ' (sen)', total: store.totalScore() }, ...(Net.pairs || []).filter(p => p.ok).map(p => Net.who(p.o))].sort((a, b) => b.total - a.total).map(x => [x.name, x.total]);
  const lv = LEVELS.filter(l => store.best(l.id, true)).map(l => [`${l.country === 'gr' ? 'Yunanistan, b' : 'B'}ölüm ${l.no}, ${l.title}`, store.best(l.id, true)]).sort((a, b) => b[1] - a[1]);
  const T = {
    me: ['Rekorlarım', '', []],
    all: ['Bölüm', 'Tek bölümdeki en yüksek yardımsız puanların', lv.slice(0, 10)],
    endless: ['Sonsuz', 'En iyi sonsuz mod oyunların', S.endless.runs.map(r => [`${r.stage - 1} görsel${r.assisted ? ', yardımlı' : ''}`, r.score])],
    daily: ['Günlük', 'Günlük yarış puanların', Object.entries(S.daily).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 10).map(([d, s]) => [new Date(d + 'T12:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + (S.drace[d] ? '' : ' (eski puanlama)'), s])],
    week: ['Haftalık', `Bu haftanın toplamı: ${num(W.reduce((s, d) => s + d.score, 0))}`, W.filter(d => d.score).map(d => [d.day, d.score])],
    country: ['Ülke', 'Bölüm rekorlarının ülkelere göre toplamı (yardımsız)', COUNTRIES.map(c => [c.name, LEVELS.filter(l => l.country === c.code).reduce((s, l) => s + store.best(l.id, true), 0)]).filter(x => x[1])],
    mar: ['Maraton', 'Aylık sezon puanların', Object.keys(S.mar).filter(Marathon.count).sort().reverse().map(k => [gunAy(k), Marathon.total(k)])],
    ...(Net.on && { friends: ['Arkadaş', 'Bölümlerdeki toplam puan', fr || null] }),
  }, [, sub, rows] = T[tab];
  return html`<section class="page"><${Top} title="Rekorlarım" go=${go}/>
    <div class="chips" role="group" aria-label="Sıralama">${Object.entries(T).map(([k, v]) => html`<button key=${k} aria-pressed=${tab === k} onClick=${() => setTab(k)}>${v[0]}</button>`)}</div>
    ${tab === 'me' ? html`<${MyRecords}/>` : rows === null ? html`<div class="empty"><${Icon} k="lock"/><h2>Önce kayıt ol</h2><p>Arkadaşlarınla sıralamayı görmek için hesap gerekiyor.</p><button class="cta" onClick=${() => go('friends')}>Kayıt ol ya da giriş yap</button></div>`
      : html`<p class="lead">${sub}</p>${rows.length ? html`<ol class="ranks">${rows.map(([a, b], i) => html`<li key=${i}><i>${i + 1}</i><span>${a}</span><b>${num(b)}</b></li>`)}</ol>` : html`<div class="empty"><${Icon} k="trophy"/><h2>Henüz rekor yok</h2><p>İlk yardımsız rekorun burada görünecek.</p></div>`}${!['friends', 'me'].includes(tab) && html`<p class="foot">Yalnızca kendi rekorların listelenir.</p>`}`}</section>`;
}

// ---------- Pencereler ----------
function Modal({ m, close, open, go }) {
  const S = store.S, W = (title, body) => html`<div class="veil" onClick=${e => e.target === e.currentTarget && close()}><div class="sheet small" role="dialog" aria-label=${title}><button class="round x" id="close" onClick=${close} aria-label="Kapat"><${Icon} k="x"/></button><h2>${title}</h2>${body}</div></div>`;
  const [ask, setAsk] = useState(false), N = { race: RaceModal, unfriend: UnfriendModal, erase: EraseModal, share: ShareModal }[m.k];
  if (m.k === 'lesson') return html`<${Lesson} list=${[m.m]} solo=${true} done=${close}/>`;
  if (m.k === 'dres') return W('Düello sonucu', html`<${CodeResult} e=${m.e} open=${open}/>`);
  if (m.k === 'etap') { const d = Marathon.def(m.ym, m.no), r = S.mar[m.ym]?.st[m.no]; return W(`${m.no}. etap`, html`<p>${d.n}×${d.n}, ${d.n * d.n} parça${d.limit ? `, ${mmss(d.limit)} süre` : ''}</p><ul class="mech">${d.mech.map(k => html`<li key=${k}><${Icon} k=${MECH[k].ic}/><span><b>${MECH[k].name}</b><small>${MECH[k].how}</small></span></li>`)}</ul>${r && html`<p>Rekorun <b>${num(r.s)}</b>. En az ${r.m} hamle, en hızlı ${mmss(r.t)}.</p>`}<button class="cta" id="etapgo" onClick=${() => go('game', { mode: 'marathon', ym: m.ym, no: m.no })}><${Icon} k="play"/> ${r ? 'Tekrar oyna' : 'Başla'}</button>`); }
  if (N) return html`<${N} m=${m} close=${close} go=${go} open=${open} W=${W}/>`;
  if (m.k === 'full') return html`<div class="veil full" onClick=${close}><button class="round x" id="close" onClick=${close} aria-label="Kapat"><${Icon} k="x"/></button><img src=${m.level.img} alt=${m.level.title}/><p>${where(m.level)}</p></div>`;
  if (m.k === 'joker') { const k = m.joker, p = CFG.jokers[k].price; return W(JNAME[k], html`<p>Bu jokerden kalmadı. Altınla ya da reklam izleyerek 1 tane alabilirsin.</p>
    <button class="cta" id="buy" disabled=${S.gold < p} onClick=${() => { if (store.buy(k)) { Sound.play('coin'); close(); } }}><${Icon} k="coin"/> ${p} altınla al</button>${S.gold < p && html`<p class="muted">${S.gold} altının var.</p>`}
    <button class="sec" id="adj" onClick=${() => Ads.rewarded(k, () => { store.S.jok[k]++; store.save(); Sound.play('coin'); close(); })}><${Icon} k="ad"/> Reklam izle, 1 tane al</button>`); }
  if (m.k === 'gold') return W('Altınların', html`<p class="huge">${num(S.gold)}</p><p>Altınla joker alınır. Bölüm tamamladıkça ve her gün giriş yaptıkça kazanırsın.</p><button class="cta" id="adg" onClick=${() => Ads.rewarded('gold', () => { store.S.gold += CFG.gold.ad; store.save(); Sound.play('coin'); })}><${Icon} k="ad"/> Reklam izle, ${CFG.gold.ad} altın al</button>`);
  if (m.k === 'login') { const s = store.loginState(); return W('Günlük giriş ödülü', html`<div class="days">${CFG.login.map((g, i) => html`<div key=${i} class=${i + 1 < s.day || i + 1 === s.day && !s.ready ? 'got' : i + 1 === s.day ? 'now' : ''}><span>${i + 1}. gün</span><b>${i + 1 < s.day || i + 1 === s.day && !s.ready ? html`<${Icon} k="check"/>` : g}</b></div>`)}</div>
    ${s.ready ? html`<button class="cta" id="claim" onClick=${() => { store.claimLogin(); Sound.play('coin'); }}><${Icon} k="gift"/> ${CFG.login[s.day - 1]} altını al</button>`
      : !S.login.doubled || S.login.doubled !== store.today() ? html`<button class="cta" id="dbl" onClick=${() => Ads.rewarded('double', () => { S.gold += CFG.login[s.day - 1]; S.login.doubled = store.today(); store.save(); Sound.play('coin'); })}><${Icon} k="ad"/> Reklam izle, ödülü ikiye katla</button>` : html`<p>Bugünkü ödülünü aldın. Yarın yine gel.</p>`}`); }
  if (m.k === 'settings') { const tog = (k, n, i) => html`<button class="set" id=${'s-' + k} role="switch" aria-checked=${S.set[k]} onClick=${() => { S.set[k] = !S.set[k]; store.save(); if (k === 'music') S.set[k] ? Sound.music() : Sound.stopMusic(); Sound.play('tap'); if (k === 'vib') Sound.buzz(20); }}><${Icon} k=${i}/><span>${n}</span><i/></button>`;
    return W('Ayarlar', html`${tog('music', 'Müzik', 'music')}${tog('sfx', 'Ses efektleri', 'sound')}${tog('vib', 'Titreşim', 'vib')}${tog('anim', 'Animasyonlar', 'star')}${tog('timed', `İlk ${CFG.easyLevels} bölümde süre`, 'daily')}
      <button class="set" id="credits" onClick=${() => open({ k: 'credits' })}><${Icon} k="info"/><span>Görseller hakkında</span><${Icon} k="next"/></button>
      ${Net.on && (Net.A ? html`<div class="set"><${Face} i=${Net.A.av} s=${36}/><span>${Net.A.name}</span><button class="txt" id="signout" onClick=${async () => { try { await Net.signOut(); close(); go('auth'); } catch (e) { open({ k: 'toast', text: 'Çıkış yapılmadı: ilerlemen kaydedilemedi. ' + Net.say(e) }); } }}>Çıkış yap</button></div>` : html`<button class="set" id="tologin" onClick=${() => { close(); go('auth'); }}><${Icon} k="users"/><span>Kayıt ol ya da giriş yap</span><${Icon} k="next"/></button>`)}
      <p class="muted">${Net.A ? 'İlerlemen hesabına kaydedilir, başka cihazda giriş yapınca geri gelir.' : store.persistent ? 'İlerlemen bu tarayıcıda saklanır, başka cihaza taşınmaz.' : 'Bu tarayıcı kayda izin vermiyor. Sayfayı kapatınca ilerlemen silinir.'}</p>
      ${ask ? html`<div class="row"><button class="sec" onClick=${() => setAsk(false)}>Vazgeç</button><button class="sec danger" id="wipe" onClick=${async () => { const { guest } = store.S; store.reset(); Object.assign(store.S, { guest, wiped: true, ...(Net.A && { name: Net.A.name }) }); store.save(); await Net.push(); location.reload(); }}>Evet, sil</button></div>` : html`<button class="txt" id="reset" onClick=${() => setAsk(true)}>Bütün ilerlemeyi sil</button>`}${Net.A && html`<button class="txt" id="erase" onClick=${() => open({ k: 'erase' })}>Hesabımı sil</button>`}`); }
  if (m.k === 'photo') { const l = m.level, r = S.levels[l.id], W2 = !l.no, X2 = !!l.set; return html`<div class="veil" onClick=${e => e.target === e.currentTarget && close()}><div class="sheet win" role="dialog" aria-label=${l.title}><button class="round x" id="close" onClick=${close} aria-label="Kapat"><${Icon} k="x"/></button><figure><button class="zoomimg" id="zoomimg" aria-label="Görseli büyüt" onClick=${() => open({ k: 'full', level: l })}><img src=${l.img} alt=${l.title}/></button>${!W2 && html`<${Stars} n=${r.stars} big/>`}</figure>
    <div class="fact"><h3>${where(l)}</h3><p>${l.fact}</p><${Credit} l=${l}/></div>
    ${!X2 && html`<dl class="sum" id="prec">${(W2 ? [['Günlük yarış rekoru', num(S.world[l.id])]] : [['Rekor', r.best ? num(r.best) : '–'], ['Yardımlı rekor', r.assisted ? num(r.assisted) : '–'], ['Bölüm', l.no], ['En az hamle', r.mv || '–'], ['En hızlı', r.tm ? mmss(r.tm) : '–'], ['En uzun kombo', r.cb || '–']]).map(([a, b]) => html`<div key=${a}><dt>${a}</dt><dd>${b}</dd></div>`)}</dl>`}
    ${!W2 && html`<button class="cta" id="replay" onClick=${() => { close(); go('game', { mode: 'level', levelId: l.id }); }}><${Icon} k="retry"/> Tekrar oyna</button>`}</div></div>`; }
  if (m.k === 'credits') return W('Görseller hakkında', html`<p>Türkiye’nin ${LEVELS.filter(l => l.country === 'tr').length} bölümündeki ve günlük yarıştaki ${DAILY.length} görsel yapay zekâ ile üretildi. Yerleri temsil ederler; gerçek seyahat fotoğrafı değildirler.</p><p>Yunanistan, maraton, turnuva, etkinlik ve Zen görselleri gerçek fotoğraflardır. Creative Commons BY 2.0 lisansıyla kullanılır; kırpıldı ve renkleri düzenlendi.</p><ul class="cred" id="credlist">${[...LEVELS, ...PICS].filter(l => BY[l.id]).map(l => html`<li key=${l.id}><b>${l.title}</b><span><a href=${'https://www.flickr.com/photos/' + BY[l.id][1]} target="_blank" rel="noopener">${BY[l.id][0]}</a></span></li>`)}</ul><p class="muted"><a href="https://creativecommons.org/licenses/by/2.0/deed.tr" target="_blank" rel="noopener">Lisans: CC BY 2.0</a></p><p class="muted">Harita: Natural Earth (kamu malı). İkonlar: Lucide (ISC). Bayraklar: country-flag-icons (MIT). Yazı tipleri: Marcellus ve Figtree (SIL OFL 1.1). Yazılım: React (MIT), htm (Apache 2.0). <a href="LISANSLAR.txt" target="_blank" rel="noopener">Lisans metinleri</a></p>`);
  if (m.k === 'text') return W(m.title, html`<textarea id="sharetext" readonly rows="5" value=${m.text} onFocus=${e => e.target.select()}/>`);
  return null;
}
function DemoAd({ ad }) {
  const [s, set] = useState(DemoAds.seconds);
  useEffect(() => { const id = setInterval(() => set(x => x - 1), 1000); return () => clearInterval(id); }, []);
  useEffect(() => { if (s <= 0) ad.done(true); }, [s]);
  return html`<div class="ad" role="dialog" aria-label="Demo reklam"><span class="tag">Demo reklam, gerçek değildir</span><button class="round x" id="adclose" onClick=${() => ad.done(false)} aria-label="Kapat, ödül verilmez"><${Icon} k="x"/></button>
    <${Icon} k="plane" c="fly"/><h2>Burada ödüllü reklam oynayacak</h2><p>Sonuna kadar izlersen ödül verilir. Erken kapatırsan verilmez.</p><b class="sec5">${Math.max(0, s)}</b><div class="bar"><i style=${{ animationDuration: DemoAds.seconds + 's' }}/></div></div>`;
}

const SCREENS = { league: LeaguePage, quests: QuestsPage, profile: ProfilePage, marathon: MarathonPage, zen: ZenPage, tour: TourPage, events: EventsPage, duel: DuelPage, menu: Menu, world: World, country: Country, album: Album, passport: Passport, ranks: Ranks, game: GameScreen, daily: Daily, auth: Auth, friends: Friends };
// Beklenmedik bir hatada boş sayfa yerine çıkış yolu gösterir
class Guard extends React.Component {
  constructor(p) { super(p); this.state = { bad: false }; }
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? html`<section class="page"><div class="empty" id="oops" role="alert"><${Icon} k="retry"/><h2>Bir şey ters gitti</h2><p>İlerlemen kayıtlı. Ana sayfaya dönüp devam edebilirsin.</p><button class="cta" onClick=${() => location.reload()}>Ana sayfaya dön</button></div></section>` : this.props.children; }
}
function App({ init }) {
  const [sc, setSc] = useState(init), [modal, setModal] = useState(null), [toast, setToast] = useState(null), [ad, setAd] = useState(null), [, f] = useState(0), tt = useRef();
  useEffect(() => { const s = () => { f(x => x + 1); if (Net.said) { const text = Net.said; Net.said = ''; open({ k: 'toast', text }); } }; store.subs.add(s); const nid = setInterval(() => { if (!document.hidden && App.screen.name !== 'game') Net.refresh(); }, 45000); DemoAds.ui = setAd; let day = store.today(); const roll = () => { if (document.hidden) return; const d = store.today(); if (d === day) return; day = d; League.roll(); if (App.screen.name !== 'game') f(x => x + 1); }, rid = setInterval(roll, 20000); document.addEventListener('visibilitychange', roll); const w = () => Sound.wake(); addEventListener('pointerdown', w); addEventListener('keydown', w); return () => { clearInterval(nid); clearInterval(rid); store.subs.delete(s); removeEventListener('pointerdown', w); removeEventListener('keydown', w); }; }, []);
  const go = useCallback((name, props = {}) => { setModal(null); League.roll(); Sound.theme(Sound.themeFor(name, props)); Sound.play('tap'); setSc({ name, props, key: Math.random() }); App.screen = { name, props }; }, []);
  const open = useCallback(m => { if (m.k === 'toast') { setToast(m.text); clearTimeout(tt.current); tt.current = setTimeout(() => setToast(null), 2600); } else setModal(m); }, []);
  App.go = go; const C = SCREENS[sc.name]; App.paused = !!modal || !!ad; const nav = NAV.some(n => n[0] === sc.name); document.documentElement.classList.toggle('noanim', !store.S.set.anim);
  return html`<div class=${'app' + (nav ? ' hasnav' : '')} key=${sc.key}><${Guard}><${C} ...${sc.props} go=${go} open=${open}/></${Guard}>${nav && html`<${Nav} at=${sc.name} go=${go}/>`}</div>
    ${modal && html`<${Guard} key=${modal.k}><${Modal} m=${modal} close=${() => setModal(null)} open=${open} go=${go}/></${Guard}>`}${ad && html`<${DemoAd} ad=${ad}/>`}<${Cheers}/><div class=${'toast' + (toast ? ' on' : '')} role="status">${toast}</div>`;
}
{
  const hot = window.claude?.hot, start = d => {
    store.load(d?.S); store.listen(); Net.init(); const s = d?.screen, okay = s && SCREENS[s.name] && !['duel', 'code'].includes(s.props?.mode);
    App.screen = okay ? s : { name: Net.on && !Net.A && (!store.S.guest || Net.invite) ? 'auth' : 'menu', props: {} };
    if (Net.A && Net.invite) Net.useInvite().then(() => { Net.refresh(); });
    ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} init=${{ ...App.screen, key: 0 }}/>`);
  };
  hot?.snapshot?.(() => ({ S: store.S, screen: App.screen }));
  hot?.ready ? hot.ready(start) : start(hot?.data);
}
