// Kaydın sürümü, güvenli yükseltme, dosyaya alma ve geri yükleme.
// S.v (=1) kaydın genel biçimidir ve değişmez; S.sv içerik sürümüdür. Yeni alanlar Meta.fill ile kendiliğinden tamamlanır,
// anlamı değişen bir alan için GOC listesine bir adım eklenir. Yükseltmeden önceki kayıt '-surum' anahtarında durur.
const Kayit = {
  SV: 3,
  GOC: { // eski sürüm → yeni sürüm adımı
    1: S => S,      // 2: Rekor Yarışı (rk) ve Gizemli Yapbozlar (giz) eklendi; ikisi de boş başlar, gizem parçaları tamamlanan bölümlerden hesaplanır
    // 3: Yunanistan 50 bölümden 26'ya, haritası 15 şehirden 8'e indi. Bölüm kayıtları (gr-27…50 da) durur.
    // Kalambaka ve Olimpia yeni sıralarına geçer; haritadan kalkan şehirlere harcanan altın geri verilir (S.iade: bir kez gösterilir).
    2: S => {
      const o = S.city && typeof S.city === 'object' ? S.city : {}, C = { ...o }, F = CFG.city; let g = 0;
      for (let i = 6; i < 15; i++) { const k = Math.min(3, C['gr:' + i] | 0); delete C['gr:' + i]; if (i !== 11 && i !== 12) for (let j = 0; j < k; j++) g += Math.round((F.base + i * F.step + F.land) * F.mul[j] / 10) * 10; }
      if (o['gr:12']) C['gr:6'] = o['gr:12']; if (o['gr:11']) C['gr:7'] = o['gr:11'];
      const R = { ...S.runs }; if (/^gr-(2[7-9]|[345]\d)$/.test(R.level?.level)) R.level = null; const played = Object.keys(S.levels || {}).some(k => k.startsWith('gr-'));
      return { ...S, city: C, runs: R, gold: (Number.isFinite(S.gold) ? S.gold : 0) + g, ...(played && { iade: g || -1 }) };
    },
  },
  set(k, v) { try { localStorage.setItem(store.KEY + k, v); return true; } catch { return false; } },
  get(k) { try { return localStorage.getItem(store.KEY + k); } catch { return null; } },
  yukselt(o, raw) {
    let v = Number.isInteger(o.sv) ? o.sv : 1; if (v >= Kayit.SV) return o;
    if (raw) Kayit.set('-surum', raw); for (; v < Kayit.SV; v++) o = Kayit.GOC[v]?.(o) || o; return { ...o, sv: Kayit.SV };
  },
  sum: s => (Engine.hash(s) >>> 0).toString(36),
  metin() { const s = JSON.stringify(store.S); return JSON.stringify({ oyun: 'globix', sv: Kayit.SV, gun: store.today(), sum: Kayit.sum(s), kayit: s }); },
  // Metni okur ve denetler; hiçbir şeyi değiştirmez
  oku(t) {
    try {
      const x = JSON.parse(String(t).trim()); if (x?.oyun !== 'globix' || typeof x.kayit !== 'string') return { err: 'Bu bir GLOBIX kaydı değil.' };
      if (Kayit.sum(x.kayit) !== x.sum) return { err: 'Kayıt eksik ya da bozuk. Dosyayı yeniden al.' };
      if (x.sv > Kayit.SV) return { err: 'Bu kayıt oyunun daha yeni bir sürümünden. Önce sayfayı yenile.' };
      let o = JSON.parse(x.kayit); if (!o || o.v !== 1) return { err: 'Bu bir GLOBIX kaydı değil.' }; o = store.clean(Kayit.yukselt(o));
      return { o, gun: x.gun, ozet: { n: Object.keys(o.levels).length, gold: o.gold, best: o.endless?.best || 0, name: o.name } };
    } catch { return { err: 'Bu bir GLOBIX kaydı değil.' }; }
  },
  // Şimdiki kayıt '-geri' anahtarına alınır, sonra yenisi yazılır. Yazılamazsa eskisi kalır.
  yukle(o) {
    const now = JSON.stringify(store.S); if (!Kayit.set('-geri', now)) return false;
    try { localStorage.setItem(store.KEY, JSON.stringify(o)); } catch { return false; } store.load(); Gizem.settle(); store.save(); return true;
  },
  geri() { const g = Kayit.get('-geri'); if (!g) return false; const now = JSON.stringify(store.S); try { localStorage.setItem(store.KEY, g); } catch { return false; } Kayit.set('-geri', now); store.load(); store.save(); return true; },
  indir() {
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([Kayit.metin()], { type: 'application/json' })); a.href = u; a.download = `globix-kayit-${store.today()}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  },
};
function KayitModal({ W, close, open, go }) {
  const [x, setX] = useState(null), [err, setErr] = useState(''), [txt, setTxt] = useState(''), S = store.S, file = useRef(), see = t => { const r = Kayit.oku(t); r.err ? (setErr(r.err), setX(null)) : (setErr(''), setX(r)); };
  const done = ok => { if (!ok) return setErr('Kayıt yazılamadı. Bir şey değişmedi.'); Lang.set(store.S.set.lang); close(); go('menu'); open({ k: 'toast', text: 'Kayıt yüklendi.' }); };
  if (x) return W('Bu kayıt yüklensin mi?', html`<dl class="sum sm3" id="kozet"><div><dt>Bölüm</dt><dd>${x.ozet.n}</dd></div><div><dt>Altın</dt><dd>${num(x.ozet.gold)}</dd></div><div><dt>Rekor Yarışı</dt><dd>${num(x.ozet.best)}</dd></div></dl><p>Şu anki ilerlemen (${Object.keys(S.levels).length} bölüm, ${num(S.gold)} altın) bunun yerine geçer. İstersen sonra geri alabilirsin.</p><p class="err" role="alert">${err}</p><button class="cta" id="kyes" onClick=${() => done(Kayit.yukle(x.o))}>Evet, yükle</button><button class="sec" id="kno" onClick=${() => setX(null)}>Vazgeç</button>`);
  return W('Kaydını sakla', html`<p>Kaydın yalnızca bu tarayıcıda duruyor. Dosyaya alırsan başka cihazda ya da tarayıcı verilerin silinince geri yükleyebilirsin.</p>
    <button class="cta" id="ksave" onClick=${() => { Kayit.indir(); open({ k: 'toast', text: 'Kayıt dosyası indiriliyor.' }); }}>Dosyaya kaydet</button>
    <button class="sec" id="kopen" onClick=${() => file.current.click()}>Dosyadan geri yükle</button><input ref=${file} id="kfile" type="file" accept=".json,application/json,text/plain" hidden onChange=${async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 4e6) return setErr('Bu bir GLOBIX kaydı değil.'); see(await f.text()); }}/>
    <p class="err" role="alert" id="kerr">${err}</p>${Kayit.get('-geri') && html`<button class="txt" id="kback" onClick=${() => done(Kayit.geri())}>Son yüklemeyi geri al</button>`}
    <p class="muted">Dosyada ilerlemen ve oyuncu adın bulunur. Kendiliğinden bulut kaydı yok.</p>`);
}
