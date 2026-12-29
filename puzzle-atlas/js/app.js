const Top = ({ title, go, to = 'menu', children }) => html`<header class="top"><button class="round" id="back" onClick=${() => go(to)} aria-label="Geri dön"><${Icon} k="back"/></button><h1>${title}</h1><div class="topr">${children}</div></header>`;
const Gold = ({ open }) => html`<button class="gold" id="gold" onClick=${() => open({ k: 'gold' })} aria-label=${store.S.gold + ' altın'}><${I3} k="coin" s=${30}/><b><${Count} v=${store.S.gold}/></b><span class="gplus"><${Icon} k="plus"/></span></button>`;

const Stamp = ({ cls = '', a, b }) => html`<svg class=${'stamp ' + cls} viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="60" cy="60" r="54" stroke-width="3"/><circle cx="60" cy="60" r="46" stroke-width="1.4"/><path d="M12 46H108M12 74H108" stroke-width="1.6"/></g><g fill="currentColor" text-anchor="middle"><text x="60" y="66" font-size=${a.length > 7 ? 14 : 19} font-weight="800">${a}</text><text x="60" y="38" font-size="11">${b}</text><path d="M50 82h20l-10 14z"/></g></svg>`;

const LAND_ALL = WORLD.countries.map(c => c.d).join('');
function World({ go, open }) {
  const box = useRef(), art = useRef(), g = useRef(), pins = useRef(), visas = useRef(), plane = useRef(), ship = useRef(), rail = useRef(), V = useRef({ k: 1, x: 0, y: 0, pts: new Map(), moved: 0, raf: 0 }).current;
  const [sel, setSel] = useState(COUNTRIES.find(c => store.countryOpen(c) && !store.countryDone(c))?.id || '792');
  const apply = () => {
    const b = box.current; if (!b) return; const W = b.clientWidth, H = b.clientHeight, m = Math.min(W / WORLD.w, H / WORLD.h);
    V.k = Math.max(m, Math.min(12, V.k)); const w = WORLD.w * V.k, h = WORLD.h * V.k;
    V.x = w < W ? (W - w) / 2 : Math.max(W - w, Math.min(0, V.x)); V.y = h < H ? (H - h) / 2 : Math.max(H - h, Math.min(0, V.y));
    art.current.style.transform = `translate(${V.x.toFixed(2)}px,${V.y.toFixed(2)}px) scale(${V.k.toFixed(4)})`; art.current.classList.toggle('near', V.k > 1.6);
    g.current.setAttribute('transform', `translate(${V.x.toFixed(2)} ${V.y.toFixed(2)}) scale(${V.k.toFixed(4)})`);
    // Simgeler birbirine binmesin: yakın düşenler küçük adımlarla ayrılır, seçili ülkenin adının altında kalan vize gizlenir
    const far = V.k < 1.5, A = [], pz = Math.max(Math.min(62, H * .33, W * .142), Math.min(136, V.k * 19.2)); pins.current.style.setProperty('--s', pz.toFixed(1) + 'px'); for (const p of pins.current.children) { const [x, y] = WORLD.pin[p.dataset.id]; A.push({ p, x: V.x + x * V.k, y: V.y + y * V.k, r: far ? 8 : pz * .47, m: p.classList.contains('cur') ? 0 : 1 }); p.classList.toggle('far', far); }
    const cur = A.find(a => !a.m); for (const p of visas.current.children) A.push({ p, x: V.x + p.dataset.x * V.k, y: V.y + p.dataset.y * V.k, r: far ? 6 : 14, m: 3 });
    for (let q = 0; q < 5; q++) for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], b = A[j], dx = b.x - a.x, dy = b.y - a.y, w = a.r + b.r; if (dx > w || dx < -w || dy > w || dy < -w) continue; const d = Math.hypot(dx, dy) || 1, o = w - d; if (o <= 0 || !(a.m + b.m)) continue; const k = o / d / (a.m + b.m); a.x -= dx * k * a.m; a.y -= dy * k * a.m; b.x += dx * k * b.m; b.y += dy * k * b.m; }
    for (const a of A) { a.p.style.transform = `translate(${a.x.toFixed(1)}px,${a.y.toFixed(1)}px)`; if (a.m === 3) a.p.classList.toggle('under', !!cur && Math.abs(a.x - cur.x) < 74 && a.y > cur.y + 10 && a.y < cur.y + pz * .3 + 46); } visas.current.classList.toggle('far', far);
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
  const route = ms => { const b = box.current, k = Math.min(b.clientWidth / 170, b.clientHeight / 88); fly(540, 220 + (b.clientWidth < 500 ? 30 : 4) / k, k, ms); };       // Portekiz'den Türkiye'ye bütün Avrupa rotası
  const whole = () => { const b = box.current; fly(688, 232, Math.min(b.clientWidth / 500, b.clientHeight / 170), 800); };   // Portekiz'den Japonya'ya bütün rota
  const focus = (id, scroll = true) => { setSel(id); const [x, y] = WORLD.pin[id]; fly(x, y, id === '792' ? Math.min(7, box.current.clientWidth / 66) : 6); if (scroll) rail.current.querySelector(`[data-c="${id}"]`)?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); Sound.play('tap'); };
  useEffect(() => {
    const b = box.current; route(0);
    const wh = e => { e.preventDefault(); stop(); const r = b.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * .002), e.clientX - r.left, e.clientY - r.top); };
    b.addEventListener('wheel', wh, { passive: false }); const ro = new ResizeObserver(apply); ro.observe(b);
    // Uçak, rotadaki bacakları sırayla uçar.
    let pr = 0, t0 = performance.now(); const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, Q = COUNTRIES.slice(1).map((c, i) => bend(COUNTRIES[i], c));
    const trip = now => { const T = 3200, u = Math.max(0, now - t0) / T, i = Math.floor(u) % Q.length, e = u % 1, t = e * e * (3 - 2 * e), [x1, y1, cx, cy, x2, y2] = Q[i], q = 1 - t, x = q * q * x1 + 2 * q * t * cx + t * t * x2, y = q * q * y1 + 2 * q * t * cy + t * t * y2, dx = q * (cx - x1) + t * (x2 - cx), dy = q * (cy - y1) + t * (y2 - cy);
      if (plane.current) plane.current.style.transform = `translate(${V.x + x * V.k}px,${V.y + y * V.k}px) rotate(${Math.atan2(dy, dx) * 57.3 + 90}deg) scale(${.7 + .5 * Math.sin(Math.PI * t)})`; const sp = SHIP.length - 1, su = now / 5200 % (2 * sp), sb = su > sp, sv = sb ? 2 * sp - su : su, si = Math.min(sp - 1, Math.floor(sv)), sf = sv - si, [ax, ay] = SHIP[si], [bx, by] = SHIP[si + 1];
      if (ship.current) ship.current.style.transform = `translate(${V.x + (ax + (bx - ax) * sf) * V.k}px,${V.y + (ay + (by - ay) * sf) * V.k + Math.sin(now / 420) * 1.5}px) scale(${(sb ? 1 : -1) * Math.min(1, V.k / 4 + .3)},${Math.min(1, V.k / 4 + .3)})`;
      pr = requestAnimationFrame(trip); };
    if (calm) plane.current.style.display = ship.current.style.display = 'none'; else pr = requestAnimationFrame(trip);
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
    if (!store.countryOpen(c)) return open({ k: 'toast', text: `${c.name} kilitli. Önce ${COUNTRIES[i - 1].name} için ${COUNTRIES[i - 1].total} bölümü tamamla.` });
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
      <div class="mart" ref=${art} style=${{ width: WORLD.w + 'px', height: WORLD.h + 'px' }} aria-hidden="true"><img src="img/ui/dunya.webp" alt="" draggable="false"/><img class="eu" src="img/ui/avrupa.webp" alt="" draggable="false"/></div>
      <svg aria-label="Dünya haritası"><g ref=${g}>
        ${WORLD.sea.map(([n, x, y, s], i) => html`<text key=${i} x=${x} y=${y} font-size=${s}>${n}</text>`)}
        <g class="land">${WORLD.countries.map((c, i) => { const r = COUNTRIES.find(x => x.id === c.id), on = r && store.countryOpen(r); return html`<path key=${i} d=${c.d} class=${(on ? store.countryDone(r) ? 'full' : 'on' : r ? 'route' : '') + (c.id === sel ? ' cur' : '')} onClick=${() => tap(c.id)}/>`; })}</g>
        ${legs.map((d, i) => html`<path key=${i} class=${'leg' + (store.countryDone(COUNTRIES[i]) ? ' flown' : '')} d=${d}/>`)}</g></svg>
      <div class="pins" ref=${pins}>${COUNTRIES.map((c, i) => { const on = store.countryOpen(c), fin = store.countryDone(c); return html`<button key=${c.id} data-id=${c.id} class=${(on ? 'on' : '') + (fin ? ' fin' : '') + (c.id === sel ? ' cur' : '')} aria-label=${`${i + 1}. durak, ${c.name}${on ? '' : ', kilitli'}`} onClick=${() => tap(c.id)}>
        <span class="pb"><${Um} k=${c.code}/><em>${fin ? html`<${Icon} k="check"/>` : on ? i + 1 : html`<${Icon} k="lock"/>`}</em></span>${c.id === sel && html`<b><${Flag} c=${c.code}/>${c.name}</b>`}</button>`; })}</div>
      <div class="visas" ref=${visas}>${DAILY.filter(l => !COUNTRIES.some(c => c.code === l.country) && (store.S.world[l.id] || store.acik('daily'))).map(l => { const ok = store.S.world[l.id], w = store.dailyIn(l); return html`<button key=${l.id} data-x=${l.at[0]} data-y=${l.at[1]} class=${ok ? 'got' : w ? '' : 'now'} aria-label=${l.land + (ok ? ', vizen var' : w ? '' : ', bugünün resmi')} onClick=${() => { if (V.moved > 10) return; ok ? open({ k: 'photo', level: l }) : w ? open({ k: 'toast', text: `${l.land}, ${w} gün sonra Günün Resmi olacak.` }) : go('daily'); }}><i><${Flag} c=${l.country}/></i></button>`; })}</div>
      <i class="cloud c1"/><i class="cloud c2"/><div class="ship" ref=${ship} aria-hidden="true"><${I3} k="ship" s=${34}/></div><div class="plane" ref=${plane} aria-hidden="true"><svg viewBox="-14 -14 28 28"><path d="M0-12C2.4-12 3.4-8 3.4-5L13 2.5V6L3.4 3.5 2.4 9 6 11.5V13.5L0 12-6 13.5V11.5L-2.4 9-3.4 3.5-13 6V2.5L-3.4-5C-3.4-8-2.4-12 0-12Z"/></svg></div>
      ${(store.acik('daily') || visaN() > 0) && html`<button class="vchip" id="visas" onClick=${() => go('passport')}><${I3} k="book" s=${24}/> ${store.acik('daily') ? `${visaN()}/${DAILY.length} vize` : `${visaN()} vize`}</button>`}
      <div class="zoom"><button class="round" id="whole" aria-label="Bütün rotayı göster" onClick=${whole}><${Icon} k="compass"/></button><button class="round" id="zin" aria-label="Yakınlaştır" onClick=${() => { stop(); zoom(1.5); }}><${Icon} k="plus"/></button><button class="round" id="zout" aria-label="Uzaklaştır" onClick=${() => { stop(); zoom(1 / 1.5); }}><${Icon} k="minus"/></button></div>
    </div>
    <div class="rail" ref=${rail}>${COUNTRIES.map((c, i) => { const on = store.countryOpen(c), n = store.cleared(c.code), has = LEVELS.some(l => l.country === c.code); return html`<div key=${c.id} data-c=${c.id} class=${'stop s-' + c.code + (c.id === sel ? ' cur' : '') + (on ? '' : ' lk')}><${Um} k=${c.code}/>
      <button class="sinfo" onClick=${() => focus(c.id, false)}><${Flag} c=${c.code}/><span><b style=${{ '--n': Math.max(...T(c.name).split(' ').map(w => w.length)) }}>${c.name}</b><small>${!on ? `${i + 1}. durak` : has ? `${n}/${c.total} bölüm` : 'Hazırlanıyor'}</small></span></button>
      <div class="bar"><i style=${{ width: n / c.total * 100 + '%' }}/></div>
      ${c.id === sel && on && has && html`<div class="sx"><span><${I3} k="star" s=${20}/>${store.totalStars(c.code)}/${c.total * 3}</span>${LEVELS.filter(l => l.country === c.code && store.done(l.id)).slice(-2).map(l => html`<img key=${l.id} src=${BLANK} style=${mini(l)} alt=""/>`)}</div>`}
      <button class=${'sgo' + (on && has ? '' : ' off')} id=${'go-' + c.code} onClick=${() => enter(c)}>${on && has ? html`Bölümler <${Icon} k="next"/>` : html`<${Icon} k="lock"/> ${on ? 'Yakında' : 'Kilitli'}`}</button></div>`; })}</div></section>`;
}

const setName = s => s === 'm' ? 'Maraton' : s === 't' ? 'Turnuva' : s[0] === 'z' ? 'Zen: ' + ZEN[s.slice(2)] : EVENTS.find(e => e.id === s.slice(3)).name;
const visaN = () => DAILY.filter(l => store.S.world[l.id]).length;
const setOpen = s => s === 'm' ? store.acik('marathon') : s === 't' ? store.acik('tour') : s[0] === 'z' || store.acik('events');
function Album({ go, open }) {
  const [f, setF] = useState('all'), W = f === 'world', Q = f === 'ozel', got = l => W ? store.S.world[l.id] : Q ? store.S.pics[l.id] : store.done(l.id), list = W ? DAILY.filter(l => got(l) || store.acik('daily')) : Q ? PICS.filter(l => got(l) || setOpen(l.set)) : LEVELS.filter(l => f === 'all' ? l.country === 'tr' : l.country === f || l.cats.includes(f)), have = list.filter(got).length;
  return html`<section class="page albm"><${Top} title="Koleksiyonlarım" go=${go}><span class="chip" id="have">${have}/${list.length}</span></${Top}>
    <${GizemSection} open=${open}/>
    <div class="chips" role="group" aria-label="Kategori">${[['all', 'Türkiye'], ['gr', 'Yunanistan'], ...(store.acik('daily') || visaN() ? [['world', 'Dünya']] : []), ['ozel', 'Özel'], ...Object.entries(CATS)].map(([k, n]) => html`<button key=${k} aria-pressed=${f === k} onClick=${() => setF(k)}>${n}</button>`)}</div>
    <div class="album">${list.map(l => { const d = got(l), wait = W && !d && store.dailyIn(l); return html`<button key=${l.id} class=${d ? '' : 'hid'} data-l=${l.no || l.id} onClick=${() => d ? open({ k: 'photo', level: l }) : open({ k: 'toast', text: W ? wait ? `${l.land}, ${wait} gün sonra Günün Resmi olacak.` : `${l.land} bugün Günün Resmi!` : Q ? `${setName(l.set)} oynarken açılır.` : `${COUNTRIES.find(c => c.code === l.country).name}, ${l.no}. bölümü tamamlayınca açılır.` })}>
      <span class="ph">${d ? html`<img src=${BLANK} style=${mini(l)} alt=""/>` : html`<${Icon} k="lock"/>`}</span><b>${d ? l.title : W ? l.land : 'Keşfedilmedi'}</b>${d ? W || Q ? html`<small>${l.land || setName(l.set)}</small>` : html`<${Stars} n=${store.S.levels[l.id].stars}/>` : html`<small>${W ? wait ? wait + ' gün sonra' : 'Bugün' : Q ? setName(l.set) : 'Bölüm ' + l.no}</small>`}</button>`; })}</div></section>`;
}

const gun = k => new Date(k + 'T12:00').toLocaleDateString(LOC(), { day: 'numeric', month: 'short', year: 'numeric' });
function Ranks({ go, at }) {
  const [tab, setTab] = useState(at === 'endless' && !store.S.endless.runs.length ? 'me' : at || 'me'), S = store.S, W = store.week(); useEffect(() => { Net.refresh(true); }, []);
  const fr = Net.A && [{ name: Net.A.name + ' (sen)', total: store.totalScore() }, ...(Net.pairs || []).filter(p => p.ok).map(p => Net.who(p.o))].sort((a, b) => b.total - a.total).map(x => [x.name, x.total]);
  const lv = LEVELS.filter(l => store.best(l.id, true)).map(l => [`${l.country === 'gr' ? 'Yunanistan, b' : 'B'}ölüm ${l.no}, ${l.title}`, store.best(l.id, true)]).sort((a, b) => b[1] - a[1]);
  const T = {
    me: ['Rekorlarım', '', []],
    all: ['Bölüm', 'Tek bölümdeki en yüksek yardımsız puanların', lv.slice(0, 10)],
    ...(S.endless.runs.length && { endless: ['Rekor Yarışı', 'En iyi yarışların', S.endless.runs.map(r => [`${r.stage - 1} fotoğraf${r.assisted ? ', yardımlı' : ''}`, r.score])] }),
    ...((store.acik('daily') || Object.keys(S.daily).length > 0) && { daily: ['Günlük', 'Günün Resmi puanların', Object.entries(S.daily).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 10).map(([d, s]) => [new Date(d + 'T12:00').toLocaleDateString(LOC(), { day: 'numeric', month: 'long' }) + (S.drace[d] ? '' : ' (eski puanlama)'), s])],
    week: ['Haftalık', `Bu haftanın toplamı: ${num(W.reduce((s, d) => s + d.score, 0))}`, W.filter(d => d.score).map(d => [d.day, d.score])] }),
    country: ['Ülke', 'Bölüm rekorlarının ülkelere göre toplamı (yardımsız)', COUNTRIES.map(c => [c.name, LEVELS.filter(l => l.country === c.code).reduce((s, l) => s + store.best(l.id, true), 0)]).filter(x => x[1])],
    ...(store.acik('marathon') && { mar: ['Maraton', 'Aylık sezon puanların', Object.keys(S.mar).filter(Marathon.count).sort().reverse().map(k => [gunAy(k), Marathon.total(k)])] }),
    ...(Net.on && { friends: ['Arkadaş', 'Bölümlerdeki toplam puan', fr || null] }),
  }, [, sub, rows] = T[tab];
  return html`<section class="page rnk"><${Top} title="Rekorlarım" go=${go}/>
    <div class="chips" role="group" aria-label="Sıralama">${Object.entries(T).map(([k, v]) => html`<button key=${k} aria-pressed=${tab === k} onClick=${() => setTab(k)}>${v[0]}</button>`)}</div>
    ${tab === 'me' ? html`<${MyRecords}/>` : rows === null ? html`<div class="empty"><${Icon} k="lock"/><h2>Önce kayıt ol</h2><p>Arkadaşlarınla sıralamayı görmek için hesap gerekiyor.</p><button class="cta" onClick=${() => go('friends')}>Kayıt ol ya da giriş yap</button></div>`
      : html`<p class="lead">${sub}</p>${rows.length ? html`<ol class="ranks">${rows.map(([a, b], i) => html`<li key=${i}><i>${i + 1}</i><span>${a}</span><b>${num(b)}</b></li>`)}</ol>` : html`<div class="empty"><${I3} k="trophy" s=${84}/><h2>Henüz rekor yok</h2><p>İlk yardımsız rekorun burada görünecek.</p></div>`}${!['friends', 'me'].includes(tab) && html`<p class="foot">Yalnızca kendi rekorların listelenir.</p>`}`}</section>`;
}

// ---------- Pencereler ----------
// Dil seçimi: Ayarlar'da ve ilk girişte
const LangPick = () => html`<div class="langs" role="group" aria-label="Oyunun dili">${Object.entries(Lang.ALL).map(([k, n]) => html`<button type="button" key=${k} id=${'lang-' + k} lang=${k} translate="no" aria-pressed=${Lang.now === k} onClick=${() => { store.S.set.lang = k; Lang.set(k); Sound.play('tap'); store.save(); }}><${Flag} c=${Lang.FLAG[k]}/><b>${n}</b></button>`)}</div>`;
// Çevrilmeyecek adlar: oyuncunun ve arkadaşlarının yazdığı adlar
const Names = () => { const S = store.S, L = [S.name, Live.d?.a?.n, Live.d?.b?.n, ...Object.values(S.duels.friends).map(f => f.n), ...S.duels.log.map(x => x.n), ...Object.values(S.duels.open).map(e => e.them?.n), ...Object.values(S.ch).flatMap(e => Object.values(e.them).map(x => x.n))]; return new Set(L.filter(n => n && !['Gezgin', 'Bilgisayar', 'Arkadaşın'].includes(n))); };
// İlk giriş: dil, ad ve avatar. Hepsi isteğe bağlıdır, geçilirse "Gezgin" adıyla başlar.
function Hos({ close }) {
  const S = store.S, [name, setName] = useState(''), end = keep => { if (keep) S.name = name.trim().slice(0, 20) || 'Gezgin'; else { S.name = 'Gezgin'; S.prof.av = 0; } S.hos = 1; Sound.play('win'); store.save(); close(); App.chal(); };
  return html`<div class="veil"><form class="sheet small hos" id="hos" role="dialog" aria-label="Hoş geldin!" onSubmit=${e => { e.preventDefault(); end(1); }}>
    <h2>Hoş geldin!</h2><p>Dünya turuna çıkmadan önce seni tanıyalım.</p><${LangPick}/>
    <div class="hname"><label for="hname">Adın ya da takma adın</label><input id="hname" maxlength="20" autocomplete="off" spellcheck="false" placeholder="Gezgin" value=${name} onChange=${e => setName(e.target.value)}/></div>
    <div class="hav"><span>Avatarını seç</span><div class="avs" id="havs">${AV.slice(0, 8).map((_, i) => html`<button type="button" key=${i} aria-label=${AVN[i]} aria-pressed=${S.prof.av === i} onClick=${() => { S.prof.av = i; Sound.play('tap'); store.save(); }}><${Face} i=${i} s=${46}/></button>`)}</div></div>
    <button class="cta" id="hosgo"><${Icon} k="play"/> Oyna, başlayalım!</button><button type="button" class="txt" id="hosskip" onClick=${() => end(0)}>Şimdilik geç</button></form></div>`;
}
function Modal({ m, close, open, go }) {
  const S = store.S, W = (title, body) => html`<div class="veil" onClick=${e => e.target === e.currentTarget && close()}><div class="sheet small" role="dialog" aria-label=${title}><button class="round x" id="close" onClick=${close} aria-label="Kapat"><${Icon} k="x"/></button><h2>${title}</h2>${body}</div></div>`;
  const [ask, setAsk] = useState(false), N = { hos: Hos, race: RaceModal, unfriend: UnfriendModal, erase: EraseModal, share: ShareModal, chal: ChalModal, rekor: RekorModal, gizem: GizemModal, gzfull: GizFull, kayit: KayitModal, oda: OdaModal, odaquit: OdaQuit, rnew: RoomNew, room: RoomModal }[m.k];
  if (m.k === 'city') { const q = City.list(m.c)[m.i], k = City.at(m.c, m.i), p = City.price(m.c, m.i), few = p - S.gold; return W(q.name, html`<p>${q.sub}</p><${CityStage} key=${m.c + m.i} c=${m.c} i=${m.i} k=${k}/>
    <p class="crent"><${I3} k="coin" s=${26}/> ${k > 2 ? html`Bu şehir günde <b>${k * CFG.city.rent} altın</b> getiriyor.` : html`Bu kademe günde <b>+${CFG.city.rent} altın</b> getirir.`}</p>
    ${k > 2 ? html`<button class="cta" id="cityok" onClick=${close}><${Icon} k="check"/> Tamamlandı</button>` : html`<button class="cta" id="raise" disabled=${few > 0} onClick=${() => { if (City.raise(m.c, m.i)) { close(); } }}><span>${City.STEP[k][0]}</span><span class="cprice"><${I3} k="coin" s=${26}/> ${num(p)}</span></button>${few > 0 && html`<p class="muted">${num(few)} altının eksik. Bölüm bitirerek ve görevlerle kazanabilirsin.</p>`}`}`); }
  if (m.k === 'skins') { const now = Skin.now(), pic = store.current() || LEVELS[0]; return W('Taş Atölyesi', html`<p class="sgold"><${I3} k="coin" s=${26}/> <b>${num(S.gold)}</b></p><div class="skins" id="skins">${Object.entries(SKINS).map(([id, [n, how]]) => { const own = !!S.own.skin[id], pay = typeof how === 'number'; return html`<button key=${id} id=${'sk-' + id} aria-pressed=${now === id} class=${own ? 'own' : ''} onClick=${() => { if (own) { Skin.wear(id); Sound.play('pick'); } else if (!pay) open({ k: 'toast', text: how + '.' }); else if (Skin.buy(id)) { Sound.play('coin'); Sound.buzz(20); } else open({ k: 'toast', text: `${num(how - S.gold)} altının eksik.` }); }}>
      <span class="skp board" data-skin=${id} aria-hidden="true">${[0, 1, 2, 3].map(j => html`<i key=${j}><u style=${{ backgroundImage: `url("${pic.img}")`, backgroundPosition: `${j % 2 * 100}% ${(j / 2 | 0) * 100}%` }}/></i>`)}</span><b>${n}</b><small>${now === id ? 'Seçili' : own ? 'Kullan' : pay ? html`<${I3} k="coin" s=${18}/> ${num(how)}` : html`<${I3} k="lock" s=${18}/> Ödül`}</small></button>`; })}</div><p class="muted">Yalnızca görünüşü değiştirir, oyunu kolaylaştırmaz. Altın taş, bir ülkenin 15 şehrini de altın şehir yapınca gelir.</p>`); }
  if (m.k === 'rules') return W(m.list.map(k => MECH[k].name).join(' + '), html`<ul class="mech" id="rules">${m.list.map(k => html`<li key=${k} class=${'mk-' + k}><${I3} k=${M3[k]} s=${42}/><span><b>${MECH[k].d}</b><small>${MECH[k].how}</small></span></li>`)}</ul>`);
  if (m.k === 'lesson') return html`<${Lesson} list=${[m.m]} solo=${true} done=${close}/>`;
  if (m.k === 'dres') return W('Düello sonucu', html`<${CodeResult} e=${m.e} open=${open} go=${go}/>`);
  if (m.k === 'etap') { const d = Marathon.def(m.ym, m.no), r = S.mar[m.ym]?.st[m.no]; return W(`${m.no}. etap`, html`<p>${d.n}×${d.n}, ${d.n * d.n} parça${d.limit ? `, ${mmss(d.limit)} süre` : ''}</p><ul class="mech">${d.mech.map(k => html`<li key=${k} class=${'mk-' + k}><${I3} k=${M3[k]} s=${42}/><span><b>${MECH[k].name}</b><small>${MECH[k].how}</small></span></li>`)}</ul>${r && html`<p>Rekorun <b>${num(r.s)}</b>. En az ${r.m} hamle, en hızlı ${mmss(r.t)}.</p>`}<button class="cta" id="etapgo" onClick=${() => go('game', { mode: 'marathon', ym: m.ym, no: m.no })}><${Icon} k="play"/> ${r ? 'Tekrar oyna' : 'Başla'}</button>`); }
  if (N) return html`<${N} m=${m} close=${close} go=${go} open=${open} W=${W}/>`;
  if (m.k === 'full') return html`<div class="veil full" onClick=${close}><button class="round x" id="close" onClick=${close} aria-label="Kapat"><${Icon} k="x"/></button><img src=${m.level.img} alt=${m.level.title}/><p>${where(m.level)}</p></div>`;
  if (m.k === 'iade') return W('Yunanistan yenilendi', html`<${I3} k="coin" s=${84} c="mid"/><p>Yunanistan artık yepyeni görsellerle 26 bölüm. Bitirdiğin bölümler, yıldızların ve altının duruyor.</p>${m.g > 0 && html`<p>Haritadan kalkan şehirlere harcadığın <b id="iadeg">${num(m.g)} altın</b> geri verildi.</p>`}<button class="cta" id="iadeok" onClick=${close}>Tamam</button>`);
  if (m.k === 'cev') return W('Oyun sadeleşti', html`<${I3} k="coin" s=${84} c="mid"/><p>Jokerler kalktı. Elindekilerin yerine <b id="cevg">${num(m.g)} altın</b> eklendi.</p><p>Hamlen ya da süren biterse ${CFG.goOn.price[0]} altınla kaldığın yerden devam edebilirsin.</p><button class="cta" id="cevok" onClick=${close}>Tamam</button>`);
  if (m.k === 'gold') return W('Altınların', html`<${I3} k="coin" s=${84} c="mid"/><p class="huge">${num(S.gold)}</p><p>Bölüm bitirerek, görevlerle ve her gün girerek kazanırsın. ${City.stars() ? `Şehirlerin günde ${City.daily()} altın getiriyor.` : 'Canlandırdığın şehirler de her gün altın getirir.'}</p>
    <div class="ways2"><button id="gocity" onClick=${() => { const c = COUNTRIES.find(c => store.level(c.code, 1) && City.ready(c.code).length); go('country', c ? { code: c.code, town: City.ready(c.code).at(-1) } : {}); }}><${I3} k="map" s=${44}/><b>Şehirleri canlandır</b></button><button id="goskins" onClick=${() => open({ k: 'skins' })}><${I3} k="stones" s=${44}/><b>Taş Atölyesi</b></button></div>${store.loginState().ready ? html`<button class="cta" id="gogift" onClick=${() => open({ k: 'login' })}><${Icon} k="gift"/> Bugünkü hediyeni al</button>` : html`<button class="cta" id="goquest" onClick=${() => go('quests')}><${Icon} k="check"/> Görevlerle altın kazan</button>`}`);
  if (m.k === 'login') { const s = store.loginState(); return W('Günlük giriş ödülü', html`<div class="days">${CFG.login.map((g, i) => html`<div key=${i} class=${i + 1 < s.day || i + 1 === s.day && !s.ready ? 'got' : i + 1 === s.day ? 'now' : ''}><span>${i + 1}. gün</span><b>${i + 1 < s.day || i + 1 === s.day && !s.ready ? html`<${Icon} k="check"/>` : g}</b></div>`)}</div>
    ${s.ready ? html`<button class="cta" id="claim" onClick=${() => { store.claimLogin(); Sound.play('coin'); }}><${Icon} k="gift"/> ${CFG.login[s.day - 1]} altını al</button>`
      : html`<p>Bugünkü ödülünü aldın. Yarın yine gel.</p>`}`); }
  if (m.k === 'settings') { const tog = (k, n, i) => html`<button class="set" id=${'s-' + k} role="switch" aria-checked=${S.set[k]} onClick=${() => { S.set[k] = !S.set[k]; store.save(); if (k === 'music') S.set[k] ? Sound.music() : Sound.stopMusic(); Sound.play('tap'); if (k === 'vib') Sound.buzz(20); }}><${I3} k=${{ music: 'music', sound: 'bell', vib: 'bolt', star: 'spark', daily: 'watch' }[i]} s=${30}/><span>${n}</span><i/></button>`;
    const vol = (k, n) => html`<label class="set vol"><span>${n}</span><input type="range" id=${'s-' + k} min="0.1" max="1" step="0.1" value=${S.set[k]} style=${{ '--v': (S.set[k] - .1) / .9 * 100 + '%' }} onInput=${e => { S.set[k] = +e.target.value; Sound.levels(); store.save(); }} onChange=${() => k === 'vs' && Sound.play('coin')}/></label>`;
    return W('Ayarlar', html`<div class="set lngs"><span>Oyunun dili</span><${LangPick}/></div>${tog('music', 'Müzik', 'music')}${S.set.music && vol('vm', 'Müzik düzeyi')}${tog('sfx', 'Ses efektleri', 'sound')}${S.set.sfx && vol('vs', 'Efekt düzeyi')}${tog('vib', 'Titreşim', 'vib')}${tog('anim', 'Animasyonlar', 'star')}${S.set.anim && html`<div class="set fxs"><span>Kombo efektleri</span><div class="seg3" role="group" aria-label="Kombo efektleri">${['Sade', 'Normal', 'Güçlü'].map((t, i) => html`<button key=${i} id=${'fx-' + i} aria-pressed=${S.set.fx === i} onClick=${() => { S.set.fx = i; store.save(); Sound.play('tap'); }}>${t}</button>`)}</div></div>`}${tog('timed', `İlk ${CFG.gentle} bölümde süre`, 'daily')}
      <button class="set" id="teachme" onClick=${() => { close(); go('game', { mode: 'level', levelId: 'tr-1', teach: 1 }); }}><${I3} k="bulb" s=${26}/><span>Öğreticiyi oyna</span><${Icon} k="next"/></button>
      <button class="set" id="kayit" onClick=${() => open({ k: 'kayit' })}><${I3} k="book" s=${28}/><span>Kaydını sakla ya da geri yükle</span><${Icon} k="next"/></button>
      <button class="set" id="credits" onClick=${() => open({ k: 'credits' })}><${Icon} k="info"/><span>Görseller hakkında</span><${Icon} k="next"/></button>
      <button class="set" id="privacy" onClick=${() => open({ k: 'privacy' })}><${Icon} k="lock"/><span>Gizlilik</span><${Icon} k="next"/></button>
      ${Net.on && (Net.A ? html`<div class="set"><${Face} i=${Net.A.av} s=${36}/><span>${Net.A.name}</span><button class="txt" id="signout" onClick=${async () => { try { await Net.signOut(); close(); go('auth'); } catch (e) { open({ k: 'toast', text: 'Çıkış yapılmadı: ilerlemen kaydedilemedi. ' + Net.say(e) }); } }}>Çıkış yap</button></div>` : html`<button class="set" id="tologin" onClick=${() => { close(); go('auth'); }}><${Icon} k="users"/><span>Kayıt ol ya da giriş yap</span><${Icon} k="next"/></button>`)}
      <p class="muted">${Net.A ? 'İlerlemen hesabına kaydedilir, başka cihazda giriş yapınca geri gelir.' : store.persistent ? 'İlerlemen bu tarayıcıda saklanır, başka cihaza kendiliğinden taşınmaz.' : 'Bu tarayıcı kayda izin vermiyor. Sayfayı kapatınca ilerlemen silinir.'}</p>
      ${ask ? html`<div class="row"><button class="sec" onClick=${() => setAsk(false)}>Vazgeç</button><button class="sec danger" id="wipe" onClick=${async () => { const { guest } = store.S; store.reset(); Object.assign(store.S, { guest, wiped: true, ...(Net.A && { name: Net.A.name }) }); store.save(); await Net.push(); location.reload(); }}>Evet, sil</button></div>` : html`<button class="txt" id="reset" onClick=${() => setAsk(true)}>Bütün ilerlemeyi sil</button>`}${Net.A && html`<button class="txt" id="erase" onClick=${() => open({ k: 'erase' })}>Hesabımı sil</button>`}`); }
  if (m.k === 'photo') { const l = m.level, r = S.levels[l.id], W2 = !l.no, X2 = !!l.set; return html`<div class="veil" onClick=${e => e.target === e.currentTarget && close()}><div class="sheet win" role="dialog" aria-label=${l.title}><button class="round x" id="close" onClick=${close} aria-label="Kapat"><${Icon} k="x"/></button><figure><button class="zoomimg" id="zoomimg" aria-label="Görseli büyüt" onClick=${() => open({ k: 'full', level: l })}><img src=${l.img} alt=${l.title}/></button>${!W2 && html`<${Stars} n=${r.stars} big/>`}</figure>
    <div class="fact"><h3><${Flag} c=${l.country}/> ${where(l)}</h3><p>${l.fact}</p><${Credit} l=${l}/></div>
    ${!X2 && html`<dl class="sum" id="prec">${(W2 ? [['Günün Resmi rekoru', num(S.world[l.id])]] : [['Rekor', r.best ? num(r.best) : '–'], ['Yardımlı rekor', r.assisted ? num(r.assisted) : '–'], ['Bölüm', l.no], ['En az hamle', r.mv || '–'], ['En hızlı', r.tm ? mmss(r.tm) : '–'], ['En uzun kombo', r.cb || '–']]).map(([a, b]) => html`<div key=${a}><dt>${a}</dt><dd>${b}</dd></div>`)}</dl>`}
    ${!W2 && html`<button class="cta" id="replay" onClick=${() => { playLevel(l, open, go); }}><${Icon} k="retry"/> Tekrar oyna</button>`}</div></div>`; }
  if (m.k === 'privacy') return W('Gizlilik', html`<div class="priv"><p><b>${GIZLILIK.ozet}</b></p>${GIZLILIK.bolum.map(([a, b]) => html`<h3 key=${a}>${a}</h3><p>${b}</p>`)}${Sayac.url() && html`<button class="set" id="s-say" role="switch" aria-checked=${S.set.say !== false} onClick=${() => { S.set.say = S.set.say === false; store.save(); Sound.play('tap'); }}><${I3} k="map" s=${30}/><span>Adsız bölüm sayımı</span><i/></button>`}<p class="muted">Son güncelleme: ${GIZLILIK.tarih}</p></div>`);
  if (m.k === 'credits') return W('Görseller hakkında', html`<p>Bölümlerdeki ${LEVELS.length}, Günün Resmi’ndeki ${DAILY.length} ve Yunanistan gizemlerindeki 2 görsel yapay zekâ ile üretildi. Yerleri temsil ederler; gerçek seyahat fotoğrafı değildirler.</p><p>Maraton, turnuva, etkinlik ve Sonsuz görselleri gerçek fotoğraflardır. Creative Commons BY 2.0 lisansıyla kullanılır; kırpıldı, renkleri düzenlendi ve yapay zekâ ile büyütüldü.</p><p>Türkiye gizemlerinin dünyaları bu oyun için 3B çizildi.</p><ul class="cred" id="credlist">${PICS.filter(l => BY[l.id]).map(l => html`<li key=${l.id}><b>${l.title}</b><span><a href=${'https://www.flickr.com/photos/' + BY[l.id][1]} target="_blank" rel="noopener" translate="no">${BY[l.id][0]}</a></span></li>`)}</ul><p class="muted"><a href="https://creativecommons.org/licenses/by/2.0/deed.tr" target="_blank" rel="noopener">Lisans: CC BY 2.0</a></p><p class="muted">Ankara minyatüründeki Atatürk portresi: 1932, kamu malı, <a href="https://commons.wikimedia.org/wiki/File:Ataturk1930s.jpg" target="_blank" rel="noopener">Wikimedia Commons</a>.</p><p class="muted">Harita: Natural Earth (kamu malı). Renkli simgeler, logo, rozetler, minyatürler ve gezgin avatarları bu oyun için çizildi. Çizgi simgeler: Lucide (ISC). Bayraklar: country-flag-icons (MIT). Yazı tipleri: Baloo 2 ve Figtree (SIL OFL 1.1). Yazılım: React (MIT), htm (Apache 2.0). <a href="LISANSLAR.txt" target="_blank" rel="noopener">Lisans metinleri</a></p>`);
  if (m.k === 'travel') { const c = COUNTRIES.find(x => x.code === m.code), n = COUNTRIES[COUNTRIES.indexOf(c) + 1], has = n && LEVELS.some(l => l.country === n.code); return W(`${c.name} tamamlandı!`, html`<div class="tvl"><span class="tvs"><${CountryStamp} c=${c} ok=${true} date=${S.claims[c.code] && gun(S.claims[c.code])}/></span>${n && html`<svg viewBox="0 0 300 70" aria-hidden="true"><path d="M40 58Q150-22 260 58"/></svg><span class="tvf a"><${Flag} c=${c.code}/></span><span class="tvf b"><${Flag} c=${n.code}/></span><span class="tvp"><${I3} k="plane" s=${46}/></span>`}</div>
    <p>${c.total} bölümün hepsini bitirdin. ${num(CFG.countryGold(c))} altın eklendi; damgan pasaportunda.</p>${n && html`<p><b>${n.name}</b> ${has ? 'kapılarını açtı.' : 'sıradaki durak. Bölümleri hazırlanıyor.'}</p>`}
    ${has ? html`<button class="cta" id="flynext" onClick=${() => { close(); go('country', { code: n.code }); }}>${n.name} yolculuğuna başla</button>` : html`<button class="cta" id="flynext" onClick=${() => { close(); go('world'); }}>Dünya haritası</button>`}<button class="sec" id="tshare" onClick=${() => open({ k: 'share', card: countryCard(c) })}><${Icon} k="share"/> Belgeyi paylaş</button>`); }
  if (m.k === 'text') return W(m.title, html`<${CopyBox} text=${m.text}/>`);
  return null;
}
const SCREENS = { league: LeaguePage, quests: QuestsPage, profile: ProfilePage, marathon: MarathonPage, zen: ZenPage, tour: TourPage, events: EventsPage, duel: DuelPage, menu: Menu, world: World, country: Country, album: Album, passport: Passport, ranks: Ranks, game: GameScreen, daily: Daily, auth: Auth, friends: Friends };
// Beklenmedik bir hatada boş sayfa yerine çıkış yolu gösterir
class Guard extends React.Component {
  constructor(p) { super(p); this.state = { bad: false }; }
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? html`<section class="page"><div class="empty" id="oops" role="alert"><${Icon} k="retry"/><h2>Bir şey ters gitti</h2><p>İlerlemen kayıtlı. Ana sayfaya dönüp devam edebilirsin.</p><button class="cta" onClick=${() => location.reload()}>Ana sayfaya dön</button></div></section>` : this.props.children; }
}
function App({ init }) {
  const [sc, setSc] = useState(init), [modal, setModal] = useState(null), [toast, setToast] = useState(null), [, f] = useState(0), tt = useRef();
  useEffect(() => { let au = store.S.gold; const s = () => { f(x => x + 1); if (!Meta.hold) { if (store.S.gold > au && App.screen.props?.mode !== 'zen') coinBurst(Math.min(16, 6 + (store.S.gold - au) / 15 | 0)); au = store.S.gold; } if (Net.said) { const text = Net.said; Net.said = ''; open({ k: 'toast', text }); } }; store.subs.add(s); const nid = setInterval(() => { if (!document.hidden && App.screen.name !== 'game') Net.refresh(); }, 45000); let day = store.today(); const roll = () => { Sound.sleep(document.hidden); if (document.hidden) return; const d = store.today(); if (d === day) return; day = d; store.sync(); League.roll(); if (App.screen.name !== 'game') f(x => x + 1); }, rid = setInterval(roll, 20000); document.addEventListener('visibilitychange', roll); const w = () => Sound.wake(); addEventListener('pointerdown', w); addEventListener('keydown', w); return () => { clearInterval(nid); clearInterval(rid); store.subs.delete(s); removeEventListener('pointerdown', w); removeEventListener('keydown', w); }; }, []);
  const chal = () => { const q = Gun.boot(); if (q) { if (q.err) { go('daily'); return open({ k: 'toast', text: q.err }); } return go('game', { mode: 'daily', day: q.day }); }      // Günün Resmi bağlantısı tanışma ekranını beklemez
    if (!store.S.hos) return open({ k: 'hos' }); const d = Room.boot(); if (d) return d.err ? open({ k: 'toast', text: d.err }) : d.oda ? open({ k: 'oda', code: d.oda, host: d.host, bot: d.bot }) : open({ k: 'room', id: d.id }); const k = Rekor.boot(); if (k) return k.err ? open({ k: 'toast', text: k.err }) : open({ k: 'rekor', key: k.k }); const r = Chal.boot(); if (r) r.err ? open({ k: 'toast', text: r.err }) : open({ k: 'chal', key: r.k });
    else if (store.S.iade) { const g = store.S.iade; store.S.iade = 0; store.save(); open({ k: 'iade', g }); }
    else if (store.S.cev) { const g = store.S.cev; store.S.cev = 0; store.save(); if (Object.keys(store.S.levels).length) open({ k: 'cev', g }); } }; App.chal = chal; useEffect(() => { if (Gizem.settle()) store.save(); chal(); Sayac.flush(); addEventListener('hashchange', chal); return () => removeEventListener('hashchange', chal); }, []);
  const go = useCallback((name, props = {}) => { setModal(null); store.sync(); if (name === 'game' && props.rk && !store.S.rk[props.rk]) name = 'menu'; if (name === 'game' && props.mode === 'meydan' && !Chal.def(props.ch)) name = 'menu'; if (name === 'game' && props.mode === 'canli' && !Live.def(props.code, props.i)) name = 'duel'; if (name === 'game' && props.mode === 'code' && (store.S.duels.open[props.duel]?.me || !Duel.def(props.duel))) name = 'duel'; if (name !== 'zen' && props.mode !== 'zen') Zen.run = 0; League.roll(); Sound.theme(Sound.themeFor(name, props)); Sound.play('tap'); setSc({ name, props, key: Math.random() }); App.screen = { name, props }; }, []);
  const open = useCallback(m => { if (m.k === 'toast') { setToast(m.text); clearTimeout(tt.current); tt.current = setTimeout(() => setToast(null), 2600); } else setModal(m); }, []);
  T.names = Names(); App.open = open; App.go = go; const C = SCREENS[sc.name]; App.paused = !!modal; const nav = sc.name === 'country' || NAV.some(n => n[0] === sc.name); document.documentElement.classList.toggle('noanim', !store.S.set.anim);
  return html`<div class=${'app' + (nav ? ' hasnav' : '')} key=${sc.key + Lang.now} data-s=${sc.name}><${Guard}><${C} ...${sc.props} go=${go} open=${open}/></${Guard}>${nav && html`<${Nav} at=${sc.name === 'country' ? 'world' : sc.name} go=${go}/>`}</div>
    ${modal && html`<${Guard} key=${modal.k}><${Modal} m=${modal} close=${() => setModal(null)} open=${open} go=${go}/></${Guard}>`}<${Cheers}/><div class=${'toast' + (toast ? ' on' : '')} role="status">${toast}</div>`;
}
{
  const hot = window.claude?.hot, start = d => {
    store.load(d?.S); store.listen(); Net.init(); Cal.sync(); for (const c of COUNTRIES) Country.seen[c.code] = store.cleared(c.code); const s = d?.screen, okay = s && SCREENS[s.name] && !['duel', 'code', 'canli', 'meydan'].includes(s.props?.mode);
    App.screen = okay ? s : { name: Net.on && !Net.A && (!store.S.guest || Net.invite) ? 'auth' : 'menu', props: {} };
    if (Net.A && Net.invite) Net.useInvite().then(() => { Net.refresh(); });
    ReactDOM.createRoot(document.getElementById('root')).render(html`<${App} init=${{ ...App.screen, key: 0 }}/>`);
  };
  hot?.snapshot?.(() => ({ S: store.S, screen: App.screen }));
  hot?.ready ? hot.ready(start) : start(hot?.data);
}
