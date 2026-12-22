// Paylaşım kartı: puanı, görseli ve bilgileri tek resimde toplar. Paylaşma desteklenmiyorsa kaydetme ve metin kopyalama kalır.
const APP_URL = () => /^https?:$/.test(location.protocol) && !/claude|localhost/.test(location.hostname) && window.self === window.top ? location.origin + location.pathname : '';
const scoreCard = (l, r, mode) => ({ level: l, head: `${COUNTRIES.find(c => c.code === l.country).name}, bölüm ${l.no}`, title: l.title, big: num(r.total), unit: 'puan', stars: r.stars, facts: [[r.used, 'hamle'], [mmss(r.spent), 'süre'], ['×' + Math.min(r.maxCombo, CFG.score.comboMax), 'kombo']], ask: 'Rekorumu geçebilir misin?',
  text: `Puzzle Atlas’ta ${l.title} görselini ${r.used} hamlede tamamladım: ${num(r.total)} puan. Rekorumu geçebilir misin?` });
const countryCard = c => { const L = LEVELS.filter(l => l.country === c.code); return { level: L.at(-1), head: 'Başarı belgesi', title: `${c.name} tamamlandı`, big: `${c.total}/${c.total}`, unit: 'bölüm', facts: [[num(L.reduce((s, l) => s + store.best(l.id), 0)), 'puan'], [`${store.totalStars(c.code)}/${L.length * 3}`, 'yıldız'], [new Date((store.S.claims[c.code] || store.today()) + 'T12:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }), 'tarih']], ask: store.S.name, text: `Puzzle Atlas’ta ${c.name} yolculuğunu tamamladım: ${c.total} bölüm, ${store.totalStars(c.code)} yıldız.` }; };

async function cardImage(c) {
  try { await Promise.all([document.fonts.load('80px Marcellus'), document.fonts.load('800 80px Figtree')]); } catch {}
  let im = null; try { im = await createImageBitmap(await (await fetch(c.level.img)).blob()); } catch { try { im = new Image(); im.crossOrigin = 'anonymous'; im.src = c.level.img; await im.decode(); } catch { im = null; } }
  const make = pic => {
    const v = document.createElement('canvas'), x = v.getContext('2d'); v.width = 1080; v.height = 1350;
    const g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#24574a'); g.addColorStop(1, '#0f2a21'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    const T = (s, px, y, font, col, al = 'center') => { x.font = font; x.fillStyle = col; x.textAlign = al; x.fillText(s, px, y); }, box = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
    T('Puzzle Atlas', 70, 98, '56px Marcellus', '#f5eedd', 'left'); T(c.head, 1010, 94, '600 34px Figtree', '#e0b85c', 'right');
    x.save(); box(70, 136, 940, 700, 44); x.clip(); if (pic) x.drawImage(pic, 0, pic.height * .128, pic.width, pic.width * 700 / 940, 70, 136, 940, 700); else { x.fillStyle = '#1f7378'; x.fillRect(70, 136, 940, 700); x.save(); x.translate(-130, 150); x.scale(1.34, 1.34); x.fillStyle = '#ead9b0'; for (const c of WORLD.countries) x.fill(new Path2D(c.d)); x.restore(); } x.restore();
    x.lineWidth = 6; x.strokeStyle = '#ead9b0'; box(70, 136, 940, 700, 44); x.stroke();
    let f = 66; do { x.font = `${f}px Marcellus`; f -= 4; } while (x.measureText(c.title).width > 900); T(c.title, 540, 940, x.font, '#f5eedd');
    x.font = '800 120px Figtree'; const w = x.measureText(c.big).width; x.font = '600 44px Figtree'; const u = x.measureText(c.unit).width, X = 540 - (w + 18 + u) / 2; T(c.big, X, 1066, '800 120px Figtree', '#e0b85c', 'left'); T(c.unit, X + w + 18, 1066, '600 44px Figtree', '#f5eedd', 'left');
    if (c.stars) for (let i = 0; i < 3; i++) { const cx = 450 + i * 90, cy = 836; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 19 : 44; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); x.fillStyle = i < c.stars ? '#f0c35a' : '#a9bda2'; x.lineWidth = 7; x.strokeStyle = '#0f2a21'; x.stroke(); x.fill(); }
    c.facts.forEach(([a, b], i) => { const px = 70 + i * 320; x.fillStyle = '#ffffff17'; box(px, 1100, 300, 120, 26); x.fill(); T(String(a), px + 150, 1158, '800 46px Figtree', '#fff'); T(b, px + 150, 1200, '600 30px Figtree', '#a9bda2'); });
    T(c.ask, 540, 1296, '46px Marcellus', '#f5eedd'); return v;
  };
  let v = make(im), url; try { url = v.toDataURL('image/jpeg', .9); } catch { v = make(null); url = v.toDataURL('image/jpeg', .9); }
  const blob = await new Promise(r => v.toBlob(r, 'image/jpeg', .9)); return { url, file: new File([blob], 'puzzle-atlas.jpg', { type: 'image/jpeg' }) };
}
function ShareModal({ m, open, W }) {
  const [c, setC] = useState(null), text = m.card.text + (APP_URL() ? '\n' + APP_URL() : ''); useEffect(() => { let on = true; cardImage(m.card).then(x => on && setC(x), () => on && setC({})); return () => { on = false; }; }, []);
  const can = c?.file && navigator.canShare?.({ files: [c.file] }), top = window.self === window.top;
  const send = async () => { try { await navigator.share({ files: [c.file], text }); } catch (e) { if (e.name !== 'AbortError') open({ k: 'toast', text: 'Paylaşım açılamadı. Resmi kaydedip gönderebilirsin.' }); } };
  const copy = async () => { try { await navigator.clipboard.writeText(text); open({ k: 'toast', text: 'Metin kopyalandı, istediğin yere yapıştır.' }); } catch { open({ k: 'text', title: 'Paylaşım metni', text }); } };
  return W('Paylaş', html`${!c ? html`<div class="spin2" role="status" aria-label="Kart hazırlanıyor"/>` : c.url ? html`<img class="scard" id="scard" src=${c.url} alt=${m.card.text}/>` : html`<p>${text}</p>`}
    ${can && html`<button class="cta" id="sendcard" onClick=${send}><${Icon} k="share"/> Kartı gönder</button>`}
    ${c?.url && (top ? html`<a class="sec" id="savecard" href=${c.url} download="puzzle-atlas.jpg">Resmi kaydet</a>` : html`<p class="muted">Resmi kaydetmek için üstüne basılı tut.</p>`)}
    <button class="sec" id="copytext" onClick=${copy}>Metni kopyala</button>`);
}
