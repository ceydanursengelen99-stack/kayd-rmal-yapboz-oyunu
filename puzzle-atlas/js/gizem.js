// Gizemli Yapbozlar: her ülkede iki gizli dünya. Resimler bu oyun için 3B çizildi, gündüzü ve gecesi vardır (tools/3b/gizem.py). Bölümlerin ilk yarısı ilkini, ikinci yarısı ikincisini parça parça açar.
// Yunanistan ve İtalya'nın gizemleri yapay zekâ üretimi görseldir (cg: 0), geceleri yoktur. Parça sayısı ülkenin bölüm sayısının yarısıdır; tahtanın düzeni ROWS'tadır.
// Parça ayrıca saklanmaz, tamamlanan bölümden hesaplanır: aynı bölüm ikinci parça veremez, eski bölümlerin parçaları kendiliğinden gelir.
// S.giz[id] yalnızca ödülün verildiği gündür; ödül bu yüzden bir kez verilir.
const Gizem = {
  // Parça sayısı → her sıradaki parça sayısı
  ROWS: { 25: [5, 5, 5, 5, 5], 13: [3, 2, 3, 2, 3] },
  GOLD: [300, 500], XP: [150, 250],
  ALL: [
    { id: 'g-tr-1', c: 'tr', k: 0, title: 'Türkiye Adaları', land: 'Türkiye', fact: 'On bir şehir aynı denizde buluştu. Galata Kulesi, Truva Atı, Sümela, Pamukkale… Hepsini bulabilir misin?' },
    { id: 'g-tr-2', c: 'tr', k: 1, title: 'Karlı Anadolu', land: 'Türkiye', fact: 'Yedi şehir kar altında. Ortadaki turkuaz kubbe Konya’daki Mevlana Müzesi’dir. Geceye çevir, pencereler yansın.' },
    { id: 'g-gr-1', c: 'gr', k: 0, cg: 0, title: 'Santorini’de mavi saat', land: 'Yunanistan', fact: 'Güneş batınca gökyüzü kısa bir süre laciverte döner. Fotoğrafçılar buna mavi saat der.' },
    { id: 'g-gr-2', c: 'gr', k: 1, cg: 0, title: 'Meteora’da gün batımı', land: 'Yunanistan', fact: 'Meteora’daki altı manastır bugün hâlâ kullanılıyor. Eskiden yukarıya ip merdivenle ya da ağla çıkılırdı.' },
    { id: 'g-it-1', c: 'it', k: 0, cg: 0, title: 'Venedik’te mavi saat', land: 'İtalya', fact: 'Gondolun iki yanı eşit değildir. Sol tarafı daha geniş yapılır, böylece tek kürekle düz gidebilir.' },
    { id: 'g-it-2', c: 'it', k: 1, cg: 0, title: 'Dağ gölünde gün batımı', land: 'İtalya', fact: 'Kuzey İtalya’nın büyük gölleri, buzulların oyduğu vadileri doldurur. Göller kıyıların havasını yumuşatır.' },
  ].map(g => { const n = COUNTRIES.find(c => c.code === g.c).total / 2; return { cg: 1, ...g, n, country: g.c, img: `img/${g.id}.webp`, night: g.cg === 0 ? '' : `img/${g.id}n.webp`, small: `img/${g.id}k.webp`, from: g.k * n + 1, to: g.k * n + n }; }),
  // Tahtanın hücreleri, 0–1 arası: x, y, en, boy
  cells: n => { const R = Gizem.ROWS[n], h = 1 / R.length; return R.flatMap((m, r) => [...Array(m)].map((_, i) => ({ x: i / m, y: r * h, w: 1 / m, h }))); },
  of: id => Gizem.ALL.find(g => g.id === id),
  set: l => Gizem.ALL.find(g => g.c === l.country && l.no >= g.from && l.no <= g.to),
  perm: id => { const r = Engine.rng(Engine.hash(id)), a = [...Array(Gizem.of(id).n).keys()]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; },
  levels: g => LEVELS.filter(l => l.country === g.c && l.no >= g.from && l.no <= g.to),
  have: g => { const p = Gizem.perm(g.id); return new Set(Gizem.levels(g).filter(l => store.done(l.id)).map(l => p[l.no - g.from])); },
  count: g => Gizem.levels(g).filter(l => store.done(l.id)).length,
  full: g => Gizem.count(g) === g.n,
  // İlk kez tamamlanan bölümün parçası
  piece(l) { const g = Gizem.set(l); return g && { id: g.id, at: Gizem.perm(g.id)[l.no - g.from], n: Gizem.count(g) }; },
  // Tamamlanıp ödülü verilmemiş yapbozların ödülünü verir
  settle() {
    const S = store.S; let any = false;
    for (const g of Gizem.ALL) { if (S.giz[g.id] || !Gizem.full(g)) continue; any = true; S.giz[g.id] = store.today(); S.gold += Gizem.GOLD[g.k]; Meta.cheer({ k: 'gizem', g: g.id }); Meta.addXp(Gizem.XP[g.k]); if (g.k) Meta.give('cover', 'giz-' + g.c); }
    return any;
  },
};
// Tahta: alınmayan parçaların üstü kapalıdır. neu: şimdi yerine uçan parça
const GizBoard = ({ g, neu = -1, big }) => { const H = Gizem.have(g), full = H.size === g.n; return html`<span class=${'gzb' + (full ? ' full' : '') + (neu >= 0 ? ' fly' : '')} style=${{ backgroundImage: H.size ? `url(${big ? g.img : g.small})` : 'none' }} aria-hidden="true">${(!full || neu >= 0) && Gizem.cells(g.n).map((c, i) => { const at = { left: c.x * 100 + '%', top: c.y * 100 + '%', width: c.w * 100 + '%', height: c.h * 100 + '%' }; return !H.has(i) ? html`<i key=${i} class="no" style=${at}/>` : i === neu ? html`<i key=${i} class="nw" style=${{ ...at, backgroundImage: `url(${g.small})`, backgroundSize: `${100 / c.w}% ${100 / c.h}%`, backgroundPosition: `${c.x / (1 - c.w) * 100}% ${c.y / (1 - c.h) * 100}%` }}/>` : html`<i key=${i} style=${at}/>`; })}</span>`; };
// Başarı ekranındaki parça
const GizWin = ({ p, open }) => { const g = Gizem.of(p.id); return html`<button class="gzwin" id="gzwin" onClick=${() => open({ k: 'gizem', id: g.id })}><${GizBoard} g=${g} neu=${p.at}/><span><b>${p.n === g.n ? 'Gizem çözüldü!' : 'Gizemli parça!'}</b><small>${p.n}/${g.n}</small></span></button>`; };
// Koleksiyon ekranındaki bölüm
// Etkin gizem: açık ülkelerde bitmemiş ilk yapboz. Hepsi bittiyse sonuncusu.
Gizem.active = () => { const L = Gizem.ALL.filter(g => store.countryOpen(COUNTRIES.find(c => c.code === g.c))); return L.find(g => !Gizem.full(g)) || L.at(-1) || Gizem.ALL[0]; };
const gzOdul = g => `${Gizem.GOLD[g.k]} altın, ${Gizem.XP[g.k]} deneyim${g.k ? ', özel pasaport kapağı' : ''}`;
function GizemSection({ open, go }) {
  const a = Gizem.active(), ac = COUNTRIES.find(c => c.code === a.c), an = Gizem.count(a), af = an === a.n, nx = Gizem.levels(a).find(l => store.status(a.c, l.no) === 'open');
  return html`<section class="gzsec" id="gzsec"><div class="gzana krem"><button class="gzb0" id=${'gz-' + a.id} aria-label=${`${ac.name}, ${a.k + 1}. gizem`} onClick=${() => open({ k: 'gizem', id: a.id })}><${GizBoard} g=${a}/></button>
      <div><h2 class="kh"><${Flag} c=${a.c}/> ${af ? a.title : `${ac.name}, ${a.k + 1}. gizem`}</h2><div class="bar"><i style=${{ width: an / a.n * 100 + '%' }}/><b>${an}/${a.n} parça</b></div>
        <p class="gzod"><${I3} k=${af ? 'chesto' : 'chest'} s=${46}/><span><small>${af ? 'Ödül alındı' : 'Tamamlanınca'}</small><b>${gzOdul(a)}</b></span></p>${nx ? html`<button class="cta" id="gzoyna" onClick=${() => playLevel(nx, open, go)}><${Icon} k="play"/> ${nx.no}. bölümü oyna</button>` : ''}</div></div>
    <h2 class="sech">Bütün gizemler <small>${Gizem.ALL.filter(Gizem.full).length}/${Gizem.ALL.length}</small></h2><p class="lead">Her yeni bölüm bir parça açar. Bölümü yeniden oynamak parça kazandırmaz.</p>
    <div class="gzgrid">${Gizem.ALL.filter(g => g !== a).map(g => { const c = COUNTRIES.find(c => c.code === g.c), on = store.countryOpen(c), n = Gizem.count(g), full = n === g.n; return html`<button key=${g.id} id=${'gz-' + g.id} class=${full ? 'don' : on && n ? '' : 'lk'} onClick=${() => open({ k: 'gizem', id: g.id })}><span class="gzk"><${GizBoard} g=${g}/>${!full && !n && html`<em><${I3} k="lock" s=${34}/></em>`}</span><b><${Flag} c=${g.c}/> ${full ? g.title : `${c.name}, ${g.k + 1}. gizem`}</b><small>${full ? 'Koleksiyonunda' : `${n}/${g.n} parça`}</small></button>`; })}</div></section>`;
}
function GizemModal({ m, open, go, W }) {
  const g = Gizem.of(m.id), c = COUNTRIES.find(c => c.code === g.c), n = Gizem.count(g), nx = Gizem.levels(g).find(l => store.status(g.c, l.no) === 'open'), prev = Gizem.ALL.find(x => x.c === g.c && x.k === g.k - 1);
  if (n === g.n) return W(g.title, html`<${GizScene} g=${g} open=${open}/>${!g.cg && html`<p class="credit">Yapay zekâ ile üretilmiş temsili görsel.</p>`}<div class="fact"><h3><${Flag} c=${g.c}/> ${g.land}</h3><p>${g.fact}</p></div>`);
  return W(`${c.name}, ${g.k + 1}. gizem`, html`<${GizBoard} g=${g} big=${n > 0}/><p class="gzn"><b>${n}/${g.n}</b> parça</p><p>${!store.countryOpen(c) ? `${c.name} açılınca başlar.` : nx ? `${nx.no}. bölümü tamamlayınca yeni parça gelir.` : `${prev ? prev.to : 0}. bölümü tamamlayınca başlar.`}</p><p class="gzpr"><${I3} k="gift" s=${28}/> ${Gizem.GOLD[g.k]} altın, ${Gizem.XP[g.k]} deneyim${g.k ? ', özel pasaport kapağı' : ''}${g.cg ? ' ve gündüzü gecesi olan özel bir 3B dünya' : ' ve koleksiyonuna özel bir görsel'}</p>
    ${nx && store.countryOpen(c) && html`<button class="cta" id="gzgo" onClick=${() => playLevel(nx, open, go)}><${Icon} k="play"/> ${nx.no}. bölümü oyna</button>`}`);
}
// Gündüz ve gece aynı karedir, üst üste durur. Gece resmi ilk istendiğinde iner.
const GizPic = ({ g, n, was }) => html`<span class="gzpic"><img src=${g.img} alt=${g.title}/>${was && g.night && html`<img class=${'nt' + (n ? ' on' : '')} src=${g.night} alt="" aria-hidden="true"/>`}</span>`;
const useNight = m => { const [n, set] = useState(!!m), [was, seen] = useState(!!m); return [n, was, () => { seen(true); set(!n); }]; };
const GizSwitch = ({ g, n, on }) => g.night && html`<button class="gzsw" id="gzsw" onClick=${e => { e.stopPropagation(); on(); }}><i class=${n ? 'sun' : 'moon'} aria-hidden="true"/>${n ? 'Gündüze çevir' : 'Geceye çevir'}</button>`;
function GizScene({ g, open }) {
  const [n, was, flip] = useNight(false);
  return html`<div class="gzbig"><button class="zoomimg" id="zoomimg" aria-label="Görseli büyüt" onClick=${() => open({ k: 'gzfull', id: g.id, n })}><${GizPic} g=${g} n=${n} was=${was}/></button><${GizSwitch} g=${g} n=${n} on=${flip}/></div>`;
}
// Tam ekran: resme dokununca o nokta yakınlaşır, parmakla gezilir, yeniden dokununca uzaklaşır
function GizFull({ m, open }) {
  const g = Gizem.of(m.id), [n, was, flip] = useNight(m.n), [z, setZ] = useState(null), box = useRef();
  React.useLayoutEffect(() => { const b = box.current; if (z) { b.scrollLeft = z[0] * b.scrollWidth - b.clientWidth / 2; b.scrollTop = z[1] * b.scrollHeight - b.clientHeight / 2; } }, [z]);
  return html`<div class="veil gzfull" role="dialog" aria-label=${g.title}><div class=${'gzbox' + (z ? ' in' : '')} ref=${box}><button aria-label=${z ? 'Uzaklaştır' : 'Yakınlaştır'} onClick=${e => { const r = e.currentTarget.getBoundingClientRect(), key = !e.detail; setZ(z ? null : key ? [.5, .5] : [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]); }}><${GizPic} g=${g} n=${n} was=${was}/></button></div>
    <button class="round x" id="close" onClick=${() => open({ k: 'gizem', id: g.id })} aria-label="Kapat"><${Icon} k="x"/></button><${GizSwitch} g=${g} n=${n} on=${flip}/></div>`;
}
// Kutlama: gündüz açılır, biraz sonra akşam olur
function GizReveal({ g }) { const [n, was, flip] = useNight(false); useEffect(() => { if (!g.night) return; const t = setTimeout(flip, 2600); return () => clearTimeout(t); }, []); return html`<${GizPic} g=${g} n=${n} was=${was}/>`; }
