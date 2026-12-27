// Gizemli Yapbozlar: her ülkede iki gizli fotoğraf. 1–25. bölümler ilkini, 26–50. bölümler ikincisini parça parça açar.
// Parça ayrıca saklanmaz, tamamlanan bölümden hesaplanır: aynı bölüm ikinci parça veremez, eski bölümlerin parçaları kendiliğinden gelir.
// S.giz[id] yalnızca ödülün verildiği gündür; ödül bu yüzden bir kez verilir.
const Gizem = {
  N: 25, GOLD: [300, 500], XP: [150, 250],
  ALL: [
    { id: 'g-tr-1', c: 'tr', k: 0, title: 'Kapadokya’da gün doğumu', land: 'Nevşehir, Türkiye', fact: 'Balonlar rüzgârın en sakin olduğu gün doğumunda havalanır. Pilotlar yönü, farklı yükseklikteki rüzgârları seçerek ayarlar.' },
    { id: 'g-tr-2', c: 'tr', k: 1, title: 'İstanbul’da gün batımı', land: 'İstanbul, Türkiye', fact: 'Süleymaniye Camii’ni Mimar Sinan, Haliç’e bakan tepenin üzerine kurdu. Yapımı 1550’lerde yaklaşık yedi yıl sürdü.' },
    { id: 'g-gr-1', c: 'gr', k: 0, title: 'Santorini’de gün batımı', land: 'Santorini, Yunanistan', fact: 'Santorini’nin hilal biçimi, yaklaşık 3.600 yıl önceki büyük yanardağ patlamasından kalan çukurun kenarıdır.' },
    { id: 'g-gr-2', c: 'gr', k: 1, title: 'Meteora’da ışık ve sis', land: 'Teselya, Yunanistan', fact: 'Meteora “havada asılı” demektir. Keşişler malzemeyi yüzyıllarca ağ ve halatlarla yukarı çekti.' },
  ].map(g => ({ ...g, country: g.c, img: `img/${g.id}.jpg`, small: `img/${g.id}k.webp`, from: g.k * 25 + 1, to: g.k * 25 + 25 })),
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
  return html`<section class="gzsec" id="gzsec"><h2 class="sech">Gizemli Yapbozlar <small>${Gizem.ALL.filter(Gizem.full).length}/${Gizem.ALL.length}</small></h2><p class="lead">Her yeni bölüm bir parça açar. 25 parça gizli fotoğrafı ortaya çıkarır.</p>
    <div class="gzgrid">${Gizem.ALL.map(g => { const c = COUNTRIES.find(c => c.code === g.c), on = store.countryOpen(c), n = Gizem.count(g), full = n === 25; return html`<button key=${g.id} id=${'gz-' + g.id} class=${full ? 'don' : on ? '' : 'lk'} onClick=${() => open({ k: 'gizem', id: g.id })}><${GizBoard} g=${g}/><b>${full ? g.title : `${c.name}, ${g.k + 1}. gizem`}</b><small>${full ? 'Koleksiyonunda' : `${n}/25 parça`}</small></button>`; })}</div></section>`;
}
function GizemModal({ m, open, go, W }) {
  const g = Gizem.of(m.id), c = COUNTRIES.find(c => c.code === g.c), n = Gizem.count(g), nx = Gizem.levels(g).find(l => store.status(g.c, l.no) === 'open'), prev = Gizem.ALL.find(x => x.c === g.c && x.k === g.k - 1);
  if (n === 25) return W(g.title, html`<button class="zoomimg gzbig" id="zoomimg" aria-label="Görseli büyüt" onClick=${() => open({ k: 'full', level: g })}><img src=${g.img} alt=${g.title}/></button><div class="fact"><h3><${Flag} c=${g.c}/> ${g.land}</h3><p>${g.fact}</p><${GizCredit} g=${g}/></div>`);
  return W(`${c.name}, ${g.k + 1}. gizem`, html`<${GizBoard} g=${g} big=${n > 0}/><p class="gzn"><b>${n}/25</b> parça</p><p>${!store.countryOpen(c) ? `${c.name} açılınca başlar.` : nx ? `${nx.no}. bölümü tamamlayınca yeni parça gelir.` : `${prev ? prev.to : 0}. bölümü tamamlayınca başlar.`}</p><p class="gzpr"><${I3} k="gift" s=${28}/> ${Gizem.GOLD[g.k]} altın, ${Gizem.XP[g.k]} deneyim${g.k ? ', özel pasaport kapağı' : ''} ve koleksiyona özel fotoğraf</p>
    ${nx && store.countryOpen(c) && html`<button class="cta" id="gzgo" onClick=${() => playLevel(nx, open, go)}><${Icon} k="play"/> ${nx.no}. bölümü oyna</button>`}`);
}
const GizCredit = ({ g, b = GBY[g.id] }) => b ? html`<p class="credit">Fotoğraf: <a href=${b[1]} target="_blank" rel="noopener" translate="no">${b[0]}</a>, <a href=${b[3]} target="_blank" rel="noopener" translate="no">${b[2]}</a>. Kırpıldı.</p>` : null;
// kimlik: [fotoğrafçı, sayfa, lisans, lisans metni]
const GBY = {
 "g-tr-1": [
  "rheins",
  "https://commons.wikimedia.org/wiki/File:Balloons_over_Cappadocia_-_2014.10_-_panoramio.jpg",
  "CC BY 3.0",
  "https://creativecommons.org/licenses/by/3.0/deed.tr"
 ],
 "g-tr-2": [
  "Jorge Franganillo",
  "https://commons.wikimedia.org/wiki/File:Istanbul_sunset_(54490714777).jpg",
  "CC BY 2.0",
  "https://creativecommons.org/licenses/by/2.0/deed.tr"
 ],
 "g-gr-1": [
  "Edgardo W. Olivera",
  "https://commons.wikimedia.org/wiki/File:Atardecer_en_Oia,_Santorini,_Grecia.jpg",
  "CC BY 2.0",
  "https://creativecommons.org/licenses/by/2.0/deed.tr"
 ],
 "g-gr-2": [
  "Jolovema",
  "https://commons.wikimedia.org/wiki/File:DSC_0548_meteora_monastery_2.jpg",
  "CC BY 4.0",
  "https://creativecommons.org/licenses/by/4.0/deed.tr"
 ]
};
