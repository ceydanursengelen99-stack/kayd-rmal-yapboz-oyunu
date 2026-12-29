// Paylaşım kartı: puanı, görseli ve bilgileri tek resimde toplar. Paylaşma desteklenmiyorsa kaydetme ve metin kopyalama kalır.
const APP_URL = () => /localhost/.test(location.hostname) ? '' : Chal.base();
const scoreCard = (l, r, mode) => ({ level: l, head: `${COUNTRIES.find(c => c.code === l.country).name}, bölüm ${l.no}`, title: l.title, big: num(r.total), unit: 'puan', stars: r.stars, facts: [[r.used, 'hamle'], [mmss(r.spent), 'süre'], [r.maxCombo, 'en yüksek kombo']], ask: 'Rekorumu geçebilir misin?',
  text: `GLOBIX’te ${l.title} yapbozunu ${r.used} hamlede tamamladım. Sen rekorumu geçebilir misin?` });
// Tohumu olmayan eski yarışlar için: r = Game.result({ score, stage, last })
const endlessCard = r => ({ mode: 'endless', level: r.last, head: 'Rekor Yarışı', title: `${r.stage - 1} fotoğraf tamamlandı`, big: num(r.score), unit: 'puan', facts: [[r.used, 'hamle'], [mmss(r.spent), 'süre'], [r.maxCombo, 'en yüksek kombo']], ask: 'Rekorumu geçebilir misin?', text: `GLOBIX Rekor Yarışı’nda ${num(r.score)} puan yaptım. Sen rekorumu geçebilir misin?` });
const countryCard = c => { const L = LEVELS.filter(l => l.country === c.code); return { level: L.at(-1), head: 'Başarı belgesi', title: `${c.name} tamamlandı`, big: `${c.total}/${c.total}`, unit: 'bölüm', facts: [[num(L.reduce((s, l) => s + store.best(l.id), 0)), 'puan'], [`${store.totalStars(c.code)}/${L.length * 3}`, 'yıldız'], [new Date((store.S.claims[c.code] || store.today()) + 'T12:00').toLocaleDateString(LOC(), { day: 'numeric', month: 'short', year: 'numeric' }), 'tarih']], ask: store.S.name, text: `GLOBIX’te ${c.name} yolculuğunu tamamladım: ${c.total} bölüm, ${store.totalStars(c.code)} yıldız.` }; };

const CARDCOL = { level: ['#1c9df0', '#0a4c93'], endless: ['#00aef0', '#073f86'], daily: ['#ff8a4a', '#a8301a'], event: ['#ff8a4a', '#a8301a'], marathon: ['#9a63fa', '#43198f'], tour: ['#9a63fa', '#43198f'], zen: ['#49b86a', '#17603f'] };
async function cardImage(c) {
  try { await Promise.all([document.fonts.load('800 80px "Baloo 2"'), document.fonts.load('800 80px Figtree')]); } catch {}
  let im = null; if (!c.hide) try { im = await createImageBitmap(await (await fetch(c.level.img)).blob()); } catch { try { im = new Image(); im.crossOrigin = 'anonymous'; im.src = c.level.img; await im.decode(); } catch { im = null; } }
  const load = async u => { try { const i = new Image(); i.src = u; await i.decode(); return i; } catch { return null; } }, av = AV[store.S.prof.av] ? store.S.prof.av : 0, [logo, sky, yuz] = await Promise.all([load('img/ui/logo.webp'), load('img/ui/arka-dik.webp'), load(`img/av/${av}b.webp`)]);
  c = { ...c, ...Object.fromEntries(['head', 'title', 'big', 'unit', 'ask'].map(k => [k, T(String(c[k]))])), facts: c.facts.map(f => f.map(y => T(String(y)))) };
  const make = pic => {
    const v = document.createElement('canvas'), x = v.getContext('2d'); v.width = 1080; v.height = 1350;
    const g = x.createLinearGradient(0, 0, 0, 1350), k = CARDCOL[c.mode] || CARDCOL.level; g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    if (pic && sky) { x.globalAlpha = .34; x.drawImage(sky, 0, 0, sky.width, sky.width * 1.25, 0, 0, 1080, 1350); x.globalAlpha = 1; } const d = x.createLinearGradient(0, 800, 0, 1350); d.addColorStop(0, k[1] + '00'); d.addColorStop(.35, k[1]); d.addColorStop(1, k[1]); x.fillStyle = d; x.fillRect(0, 800, 1080, 550);
    const W = (s, px, y, font, col, al = 'center') => { x.font = font; x.fillStyle = col; x.textAlign = al; x.fillText(s, px, y); }, box = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
    if (pic && logo) x.drawImage(logo, 56, 14, 296, 122); else { W('GLOBIX', 70, 98, 'italic 900 72px Figtree', '#ffffff', 'left'); W('World Puzzle', 74, 126, '800 22px Figtree', '#ffffff', 'left'); } W(c.head, 1010, 90, '800 36px Figtree', '#fff3b8', 'right');
    x.save(); box(70, 146, 940, 690, 44); x.clip(); if (pic) x.drawImage(pic, 0, pic.height * .128, pic.width, pic.width * 690 / 940, 70, 146, 940, 690); else { x.fillStyle = '#22b4ee'; x.fillRect(70, 146, 940, 690); x.save(); x.translate(-130, 150); x.scale(1.34, 1.34); x.fillStyle = '#a5e07c'; for (const c of WORLD.countries) x.fill(new Path2D(c.d)); x.restore(); } x.restore();
    x.lineWidth = 6; x.strokeStyle = '#ffffff'; box(70, 146, 940, 690, 44); x.stroke();
    let f = 66; do { x.font = `800 ${f}px "Baloo 2"`; f -= 4; } while (x.measureText(c.title).width > 900); W(c.title, 540, 940, x.font, '#ffffff');
    x.font = '800 120px Figtree'; const w = x.measureText(c.big).width; x.font = '600 44px Figtree'; const u = x.measureText(c.unit).width, X = 540 - (w + 18 + u) / 2; W(c.big, X, 1066, '800 120px Figtree', '#ffd34e', 'left'); W(c.unit, X + w + 18, 1066, '600 44px Figtree', '#ffffff', 'left');
    if (pic && yuz) { x.beginPath(); x.arc(166, 806, 84, 0, 7); x.fillStyle = '#ffffff'; x.fill(); x.drawImage(yuz, 88, 728, 156, 156); }      // oyuncunun avatarı
    if (c.stars) for (let i = 0; i < 3; i++) { const cx = 450 + i * 90, cy = 836; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 19 : 44; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fillStyle = i < c.stars ? '#ffd34e' : '#cfd8ff'; x.lineWidth = 7; x.strokeStyle = '#12365e'; x.stroke(); x.fill(); }
    c.facts.forEach(([a, b], i) => { const px = 70 + i * 320; x.fillStyle = '#ffffff30'; box(px, 1100, 300, 120, 26); x.fill(); W(String(a), px + 150, 1158, '800 46px Figtree', '#fff'); W(b, px + 150, 1200, '600 30px Figtree', '#e4eafc'); });
    W(c.ask, 540, 1296, '800 46px "Baloo 2"', '#ffffff'); return v;
  };
  let v = make(im), url; try { url = v.toDataURL('image/jpeg', .9); } catch { v = make(null); url = v.toDataURL('image/jpeg', .9); }
  const blob = await new Promise(r => v.toBlob(r, 'image/jpeg', .9)); return { url, file: new File([blob], 'globix.jpg', { type: 'image/jpeg' }) };
}
function ShareModal({ m, open, W }) {
  const ch = m.card.ch && store.S.ch[m.card.ch] ? m.card.ch : '', [noname] = useState(store.S.name === 'Gezgin' && !Net.A), [cp, setCp] = useState(''), box = useRef();
  const [c, setC] = useState(null), rk = m.card.rk && store.S.rk[m.card.rk] ? m.card.rk : '', url = ch ? Chal.link(ch) : rk ? Rekor.link(rk) : m.card.link || APP_URL(), text = T(m.card.text) + (url ? '\n' + url : ''); useEffect(() => { let on = true; cardImage(m.card).then(x => on && setC(x), () => on && setC({})); return () => { on = false; }; }, []);
  const can = c?.file && navigator.canShare?.({ files: [c.file] }), top = window.self === window.top;
  const send = async () => { try { await navigator.share({ files: [c.file], text }); } catch (e) { if (e.name !== 'AbortError') open({ k: 'toast', text: 'Paylaşım açılamadı. Resmi kaydedip gönderebilirsin.' }); } };
  const copy = () => open({ k: 'text', title: 'Paylaşım metni', text });
  if (ch || rk || m.card.link) return W(ch || rk ? 'Meydan oku' : 'Sonucunu paylaş', html`<div class="chs">${!c ? html`<div class="spin2" role="status" aria-label="Kart hazırlanıyor"/>` : c.url && html`<img class="scard" id="scard" src=${c.url} alt=${m.card.text}/>`}<p>${ch ? html`Arkadaşın bağlantıya dokununca <b>aynı tahta</b> açılır. Az hamlede bitiren kazanır, eşitlikte süre bakar.` : rk ? html`Arkadaşın <b>aynı fotoğraflar ve aynı dizilişle</b> başlar. Çok puan yapan kazanır.` : 'Arkadaşın dokununca aynı resim hemen açılır.'}</p></div>
    ${(ch || rk) && noname && html`<div class="chn"><label for="chname">Seni hangi adla görsün?</label><${NameInput} id="chname"/></div>`}
    <a class="cta wa" id="chwa" href=${'https://wa.me/?text=' + encodeURIComponent(text)} target="_blank" rel="noopener"><${Icon} k="share"/> WhatsApp’tan gönder</a>
    <div class="row"><button class="sec" id="chcopy" onClick=${async () => setCp(await copyText(box.current, text))}>Kopyala</button>${can ? html`<button class="sec" id="sendcard" onClick=${send}>Resimli gönder</button>` : top && navigator.share ? html`<button class="sec" id="chsend" onClick=${async () => { try { await navigator.share({ text }); } catch {} }}>Başka uygulama</button>` : top && c?.url ? html`<a class="sec" id="savecard" href=${c.url} download="globix.jpg">Resmi kaydet</a>` : ''}</div>
    <textarea id="chtext" ref=${box} readonly rows="2" aria-label="Gönderilecek metin" value=${text} onFocus=${e => e.target.select()}/><p class="muted" id="copied" role="status">${cp === 'no' ? 'Kopyalanamadı. Kutudaki metne basılı tutup kopyala.' : cp ? 'Kopyalandı, mesaja yapıştır.' : ''}</p>`);
  return W('Paylaş', html`${!c ? html`<div class="spin2" role="status" aria-label="Kart hazırlanıyor"/>` : c.url ? html`<img class="scard" id="scard" src=${c.url} alt=${m.card.text}/>` : html`<p>${text}</p>`}
    ${can && html`<button class="cta" id="sendcard" onClick=${send}><${Icon} k="share"/> Kartı gönder</button>`}
    ${c?.url && (top ? html`<a class="sec" id="savecard" href=${c.url} download="globix.jpg">Resmi kaydet</a>` : html`<p class="muted">Resmi kaydetmek için üstüne basılı tut.</p>`)}
    <button class="sec" id="copytext" onClick=${copy}>Metni kopyala</button>`);
}
