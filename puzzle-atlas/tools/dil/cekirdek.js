// Dil: oyunun yazıları kodda Türkçedir, başka dil seçiliyse ekrana çıkarken çevrilir. Bu dosyayı elle değiştirme: çeviriler tools/dil/ içinde, üreten: node tools/dil.js
const Lang = {
  ALL: { tr: 'Türkçe', en: 'English', de: 'Deutsch', es: 'Español', fr: 'Français' }, FLAG: { tr: 'tr', en: 'gb', de: 'de', es: 'es', fr: 'fr' }, LOC: { tr: 'tr-TR', en: 'en-GB', de: 'de-DE', es: 'es-ES', fr: 'fr-FR' },
  now: 'tr',
  // Tarayıcının dillerinden oyunun bildiği ilki; hiçbiri yoksa İngilizce
  guess() { if (!globalThis.document) return 'tr'; const L = (navigator.languages?.length ? navigator.languages : [navigator.language || 'tr']).map(x => String(x).slice(0, 2).toLowerCase()); return L.find(x => Lang.ALL[x]) || 'en'; },
  set(l) { Lang.now = Lang.ALL[l] ? l : 'tr'; if (globalThis.document) document.documentElement.lang = Lang.now; },
};
const LOC = () => Lang.LOC[Lang.now], num = x => Math.round(x).toLocaleString(LOC());
// T(yazı): seçili dildeki karşılığı. Önce birebir, sonra içinde değişen parçalar olan kalıplar ($), sonra cümle ve virgül parçaları denenir.
const T = (() => {
  const I = { en: 0, de: 1, es: 2, fr: 3 }, C = {}, LET = /\p{L}/u, SENT = /[.!?:…] |\n/; let P;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rules = () => P ||= Object.keys(DIL).filter(k => k.includes('$')).map(k => { const bits = k.split('$'), lit = bits.reduce((a, b) => b.length > a.length ? b : a, ''); return { k, lit, n: bits.join('').length, re: new RegExp('^' + bits.map(esc).join('([^]+?)') + '$') }; }).sort((a, b) => b.n - a.n);
  const pct = s => s.replace(/%(\d+)/g, Lang.now === 'en' ? '$1%' : '$1\u00a0%');
  // Çevirideki $ (sırayla) ya da $1, $2 yerlerini doldurur; "tekil~çoğul" ilk sayıya göre seçilir
  const fill = (t, a, raw) => { if (t.includes('~')) { const v = raw.map(x => x.replace(/^\+/, '')).find(x => /^\d/.test(x)), [o, m] = t.split('~'); t = v === '1' ? o : m; } let i = 0; return t.replace(/\$(\d?)/g, (_, d) => a[d ? d - 1 : i++] ?? ''); };
  const leaf = (s, m) => { if (LET.test(s)) { m.n++; if (T.log) T.log.add(s); } return pct(s); };
  function run(s, m, d) {
    if (!LET.test(s)) return pct(s); if (T.names.has(s)) return s;
    const e = DIL[s]; if (e) { const x = e[I[Lang.now]]; return x.includes('~') ? x.split('~')[1] : x; }
    if (d > 6) return leaf(s, m); let best = null;
    const tryAll = wide => { for (const r of rules()) { if (!s.includes(r.lit)) continue; const x = r.re.exec(s); if (!x) continue; const raw = x.slice(1); if (!wide && raw.some(y => SENT.test(y))) continue; const q = { n: 0 }, log = T.log; T.log = null; const a = raw.map(y => trim(y, q, d + 1)); T.log = log; const out = fill(DIL[r.k][I[Lang.now]], a, raw); if (!q.n) return out; if (!best || q.n < best.n) best = { n: q.n, out, raw }; } return null; };
    let r = tryAll(false); if (r !== null) return r;
    const cut = re => { const L = s.split(re); if (L.length < 2) return null; const q = { n: 0 }, log = T.log; T.log = null; const out = L.map((x, i) => i % 2 ? x : trim(x, q, d + 1)).join(''); T.log = log; return { n: q.n, out, L }; };
    for (const re of [/(?<=[.!?:…])( |\n)|(\n)/, /(, | · )/, /( \()|(?<=.)(\))$/]) { const L = s.split(re).filter(x => x !== undefined); if (L.length < 2) continue; const q = { n: 0 }, log = T.log; T.log = null; const out = L.map(x => /^([ \n,·()]+)$/.test(x) ? x : trim(x, q, d + 1)).join(''); T.log = log; if (!q.n) return out; if (!best || q.n < best.n) best = { n: q.n, out, raw: L }; }
    r = tryAll(true); if (r !== null) return r;
    if (best) { m.n += best.n; if (T.log) best.raw.forEach(y => trim(y, { n: 0 }, d + 1)); return best.out; } return leaf(s, m);
  }
  const trim = (s, m, d) => { const a = s.match(/^\s*/)[0], b = s.length > a.length ? s.match(/\s*$/)[0] : ''; return a + run(s.slice(a.length, s.length - b.length), m, d) + b; };
  const T = s => {
    if (Lang.now === 'tr' || typeof s !== 'string' || !s) return s; if (T.names.has(s)) return s; const c = C[Lang.now] ||= new Map(); let v = c.get(s);
    if (v === undefined || T.log) { v = trim(s, { n: 0 }, 0); if (c.size > 4000) c.clear(); c.set(s, v); } return v;
  };
  T.names = new Set(); T.log = null;            // names: oyuncu adları çevrilmez. log: testte çevirisi bulunamayanları toplar
  // Parçaları (yazı, sayı, öğe) olan bir öğenin çocukları. Araya öğe giren cümleler "<>" ile tek kalıpta çevrilir.
  const txt = x => typeof x === 'string' || typeof x === 'number', none = x => x === null || x === undefined || x === false || x === true;
  T.kids = k => {
    if (Lang.now === 'tr') return k; if (k.some(x => Array.isArray(x) && x.some(txt))) k = k.map(x => Array.isArray(x) ? T.kids(x) : x); if (!k.some(txt)) return k;
    if (k.some(x => !txt(x) && !none(x)) && k.some(x => typeof x === 'string' && LET.test(x))) {
      const el = [], key = k.map(x => txt(x) ? x : none(x) ? '' : (el.push(x), '<>')).join(''), t = key.trim(), hit = whole(t); if (hit) { const out = []; hit.split('<>').forEach((s, i) => { if (s) out.push(s); if (i < el.length) out.push(el[i]); }); return out; }
    }
    const out = []; let at = -1;
    for (const x of k) { if (txt(x)) { if (at < 0) { at = out.length; out.push(String(x)); } else { out[at] += x; out.push(null); } } else { out.push(x); if (!none(x)) { if (at >= 0) out[at] = T(out[at]); at = -1; } } }
    if (at >= 0) out[at] = T(out[at]); return out;
  };
  const whole = s => { const f = DIL[s]; if (f) return f[I[Lang.now]]; for (const r of rules()) { if (!r.k.includes('<>') || !s.includes(r.lit)) continue; const x = r.re.exec(s); if (x && !x.slice(1).some(y => y.includes('<>'))) return fill(DIL[r.k][I[Lang.now]], x.slice(1).map(y => trim(y, { n: 0 }, 1)), x.slice(1)); } return null; };
  T.PROPS = ['aria-label', 'title', 'placeholder', 'alt', 'aria-valuetext'];
  // React.createElement yerine: yalnızca gerçek sayfa öğelerinin yazılarını çevirir
  T.make = R => (type, p, ...k) => { if (Lang.now !== 'tr' && typeof type === 'string' && p?.translate !== 'no') { if (p) for (const a of T.PROPS) if (typeof p[a] === 'string') p = { ...p, [a]: T(p[a]) }; k = T.kids(k); } return R(type, p, ...k); };
  return T;
})();
