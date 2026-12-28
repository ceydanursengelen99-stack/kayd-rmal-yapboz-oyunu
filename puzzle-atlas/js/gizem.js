// Gizemli Yapbozlar: her ülkede iki gizli dünya. Resimler bu oyun için 3B çizildi, gündüzü ve gecesi vardır (tools/3b/gizem.py). 1–25. bölümler ilkini, 26–50. bölümler ikincisini parça parça açar.
// Parça ayrıca saklanmaz, tamamlanan bölümden hesaplanır: aynı bölüm ikinci parça veremez, eski bölümlerin parçaları kendiliğinden gelir.
// S.giz[id] yalnızca ödülün verildiği gündür; ödül bu yüzden bir kez verilir.
const Gizem = {
  N: 25, GOLD: [300, 500], XP: [150, 250],
  ALL: [
    { id: 'g-tr-1', c: 'tr', k: 0, title: 'Türkiye Adaları', land: 'Türkiye', fact: 'On bir şehir aynı denizde buluştu. Galata Kulesi, Truva Atı, Sümela, Pamukkale… Hepsini bulabilir misin?' },
    { id: 'g-tr-2', c: 'tr', k: 1, title: 'Karlı Anadolu', land: 'Türkiye', fact: 'Yedi şehir kar altında. Ortadaki turkuaz kubbe Konya’daki Mevlana Müzesi’dir. Geceye çevir, pencereler yansın.' },
    { id: 'g-gr-1', c: 'gr', k: 0, title: 'Ege’nin İncileri', land: 'Yunanistan', fact: 'On bir durak aynı denizde. Ortada Santorini var. Yel değirmenleri Mikonos’un, deniz feneri Hanya’nın.' },
    { id: 'g-gr-2', c: 'gr', k: 1, title: 'Tanrılar Vadisi', land: 'Yunanistan', fact: 'Yedi durak tek vadide. Ortada Akropolis, solunda Delfi, sağında kayaların tepesindeki Meteora manastırları var.' },
  ].map(g => ({ ...g, country: g.c, img: `img/${g.id}.webp`, night: `img/${g.id}n.webp`, small: `img/${g.id}k.webp`, from: g.k * 25 + 1, to: g.k * 25 + 25 })),
  of: id => Gizem.ALL.find(g => g.id === id),
  set: l => Gizem.ALL.find(g => g.c === l.country && l.no >= g.from && l.no <= g.to),
  perm: id => { const r = Engine.rng(Engine.hash(id)), a = [...Array(25).keys()]; for (let i = 24; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; },
  levels: g => LEVELS.filter(l => l.country === g.c && l.no >= g.from && l.no <= g.to),
  have: g => { const p = Gizem.perm(g.id); return new Set(Gizem.levels(g).filter(l => store.done(l.id)).map(l => p[l.no - g.from])); },
  count: g => Gizem.levels(g).filter(l => store.done(l.id)).length,
  full: g => Gizem.count(g) === Gizem.N,
  // İlk kez tamamlanan bölümün parçası
  piece(l) { const g = Gizem.set(l); return g && { id: g.id, at: Gizem.perm(g.id)[l.no - g.from], n: Gizem.count(g) }; },
  // Tamamlanıp ödülü verilmemiş yapbozların ödülünü verir
  settle() {
    const S = store.S; let any = false;
    for (const g of Gizem.ALL) { if (S.giz[g.id] || !Gizem.full(g)) continue; any = true; S.giz[g.id] = store.today(); S.gold += Gizem.GOLD[g.k]; Meta.cheer({ k: 'gizem', g: g.id }); Meta.addXp(Gizem.XP[g.k]); if (g.k) Meta.give('cover', 'giz-' + g.c); }
    return any;
  },
};
// 5×5 tahta: alınmayan parçaların üstü kapalıdır. neu: şimdi yerine uçan parça
const GizBoard = ({ g, neu = -1, big }) => { const H = Gizem.have(g), full = H.size === 25; return html`<span class=${'gzb' + (full ? ' full' : '') + (neu >= 0 ? ' fly' : '')} style=${{ backgroundImage: H.size ? `url(${big ? g.img : g.small})` : 'none' }} aria-hidden="true">${(!full || neu >= 0) && [...Array(25)].map((_, i) => H.has(i) ? i === neu ? html`<i key=${i} class="nw" style=${{ backgroundImage: `url(${g.small})`, backgroundPosition: `${i % 5 * 25}% ${(i / 5 | 0) * 25}%` }}/>` : html`<i key=${i}/>` : html`<i key=${i} class="no"/>`)}</span>`; };
// Başarı ekranındaki parça
const GizWin = ({ p, open }) => { const g = Gizem.of(p.id); return html`<button class="gzwin" id="gzwin" onClick=${() => open({ k: 'gizem', id: g.id })}><${GizBoard} g=${g} neu=${p.at}/><span><b>${p.n === 25 ? 'Gizem çözüldü!' : 'Gizemli parça!'}</b><small>${p.n}/25</small></span></button>`; };
// Koleksiyon ekranındaki bölüm
function GizemSection({ open }) {
  return html`<section class="gzsec" id="gzsec"><h2 class="sech">Gizemli Yapbozlar <small>${Gizem.ALL.filter(Gizem.full).length}/${Gizem.ALL.length}</small></h2><p class="lead">Her yeni bölüm bir parça açar. 25 parça gizli bir dünyayı ortaya çıkarır.</p>
    <div class="gzgrid">${Gizem.ALL.map(g => { const c = COUNTRIES.find(c => c.code === g.c), on = store.countryOpen(c), n = Gizem.count(g), full = n === 25; return html`<button key=${g.id} id=${'gz-' + g.id} class=${full ? 'don' : on ? '' : 'lk'} onClick=${() => open({ k: 'gizem', id: g.id })}><${GizBoard} g=${g}/><b>${full ? g.title : `${c.name}, ${g.k + 1}. gizem`}</b><small>${full ? 'Koleksiyonunda' : `${n}/25 parça`}</small></button>`; })}</div></section>`;
}
function GizemModal({ m, open, go, W }) {
  const g = Gizem.of(m.id), c = COUNTRIES.find(c => c.code === g.c), n = Gizem.count(g), nx = Gizem.levels(g).find(l => store.status(g.c, l.no) === 'open'), prev = Gizem.ALL.find(x => x.c === g.c && x.k === g.k - 1);
  if (n === 25) return W(g.title, html`<${GizScene} g=${g} open=${open}/><div class="fact"><h3><${Flag} c=${g.c}/> ${g.land}</h3><p>${g.fact}</p></div>`);
  return W(`${c.name}, ${g.k + 1}. gizem`, html`<${GizBoard} g=${g} big=${n > 0}/><p class="gzn"><b>${n}/25</b> parça</p><p>${!store.countryOpen(c) ? `${c.name} açılınca başlar.` : nx ? `${nx.no}. bölümü tamamlayınca yeni parça gelir.` : `${prev ? prev.to : 0}. bölümü tamamlayınca başlar.`}</p><p class="gzpr"><${I3} k="gift" s=${28}/> ${Gizem.GOLD[g.k]} altın, ${Gizem.XP[g.k]} deneyim${g.k ? ', özel pasaport kapağı' : ''} ve gündüzü gecesi olan özel bir 3B dünya</p>
    ${nx && store.countryOpen(c) && html`<button class="cta" id="gzgo" onClick=${() => playLevel(nx, open, go)}><${Icon} k="play"/> ${nx.no}. bölümü oyna</button>`}`);
}
// Gündüz ve gece aynı karedir, üst üste durur. Gece resmi ilk istendiğinde iner.
const GizPic = ({ g, n, was }) => html`<span class="gzpic"><img src=${g.img} alt=${g.title}/>${was && html`<img class=${'nt' + (n ? ' on' : '')} src=${g.night} alt="" aria-hidden="true"/>`}</span>`;
const useNight = m => { const [n, set] = useState(!!m), [was, seen] = useState(!!m); return [n, was, () => { seen(true); set(!n); }]; };
const GizSwitch = ({ n, on }) => html`<button class="gzsw" id="gzsw" onClick=${e => { e.stopPropagation(); on(); }}><i class=${n ? 'sun' : 'moon'} aria-hidden="true"/>${n ? 'Gündüze çevir' : 'Geceye çevir'}</button>`;
function GizScene({ g, open }) {
  const [n, was, flip] = useNight(false);
  return html`<div class="gzbig"><button class="zoomimg" id="zoomimg" aria-label="Görseli büyüt" onClick=${() => open({ k: 'gzfull', id: g.id, n })}><${GizPic} g=${g} n=${n} was=${was}/></button><${GizSwitch} n=${n} on=${flip}/></div>`;
}
// Tam ekran: resme dokununca o nokta yakınlaşır, parmakla gezilir, yeniden dokununca uzaklaşır
function GizFull({ m, open }) {
  const g = Gizem.of(m.id), [n, was, flip] = useNight(m.n), [z, setZ] = useState(null), box = useRef();
  React.useLayoutEffect(() => { const b = box.current; if (z) { b.scrollLeft = z[0] * b.scrollWidth - b.clientWidth / 2; b.scrollTop = z[1] * b.scrollHeight - b.clientHeight / 2; } }, [z]);
  return html`<div class="veil gzfull" role="dialog" aria-label=${g.title}><div class=${'gzbox' + (z ? ' in' : '')} ref=${box}><button aria-label=${z ? 'Uzaklaştır' : 'Yakınlaştır'} onClick=${e => { const r = e.currentTarget.getBoundingClientRect(), key = !e.detail; setZ(z ? null : key ? [.5, .5] : [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]); }}><${GizPic} g=${g} n=${n} was=${was}/></button></div>
    <button class="round x" id="close" onClick=${() => open({ k: 'gizem', id: g.id })} aria-label="Kapat"><${Icon} k="x"/></button><${GizSwitch} n=${n} on=${flip}/></div>`;
}
// Kutlama: gündüz açılır, biraz sonra akşam olur
function GizReveal({ g }) { const [n, was, flip] = useNight(false); useEffect(() => { const t = setTimeout(flip, 2600); return () => clearTimeout(t); }, []); return html`<${GizPic} g=${g} n=${n} was=${was}/>`; }
