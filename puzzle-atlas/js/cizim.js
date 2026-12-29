// Görsel katman: 3D simgeler, gezgin avatarları, logo, altın efekti ve ülke sahneleri. Oyun kuralı içermez.
// 3D simgeler tek görselde durur (img/ui/ikon.webp, 8 sütun × 10 satır). Hepsi bu oyun için çizildi: tools/ikon.js
const I3K = 'coin gift gear trophy cal lotus globe map compass bag plane ship bulb pic magnet watch plus star glow medal crown gem lock key fire swords home book quest camera inf puzzle brain orb hour target spin check music clover fly mount spark bolt podium ribbon handshake m1 m2 m3 tr gr it fr es pt de jp flower snow sun leaf island tent shell bell tick flag bus rocket party heart pin run stones chest chesto'.split(' ');
const I3 = ({ k, s = 32, c = '' }) => { const i = Math.max(0, I3K.indexOf(k)); return html`<s class=${'i3 ' + c} aria-hidden="true" style=${{ width: s + 'px', height: s + 'px', backgroundPosition: `${i % 8 / 7 * 100}% ${(i / 8 | 0) / 9 * 100}%` }}/>`; };
// Çizgi simge adı → 3D simge
const TO3 = { trophy: 'trophy', gift: 'gift', coin: 'coin', flame: 'fire', star: 'star', compass: 'compass', map: 'map', passport: 'book', rare: 'gem', endless: 'inf', magnet: 'magnet', daily: 'cal', plane: 'plane', eye: 'orb', lock: 'lock', users: 'swords', album: 'camera', music: 'music', undo: 'spin', hint: 'bulb' };
const Pic3 = ({ k, s }) => TO3[k] ? html`<${I3} k=${TO3[k]} s=${s}/>` : html`<${Icon} k=${k}/>`;
const M3 = { rot: 'spin', miss: 'puzzle', mem: 'brain', blind: 'orb', lock: 'lock', time: 'hour', perf: 'target' };
const EV3 = { kis: 'snow', sakura: 'flower', festival: 'party', akdeniz: 'island', sonbahar: 'leaf', aurora: 'glow', yilbasi: 'bell' };
// Ana menünün arka planı: oyuncunun bulunduğu ülke
const HEROES = { tr: 'tr-1', gr: 'gr-4', it: 'it-1', fr: 'daily-8', es: 'daily-14', pt: 'daily-15', de: 'daily-16', jp: 'daily-1' };
// Geminin denizdeki rotası (Atlas Okyanusu – Doğu Akdeniz), harita birimiyle
const SHIP = [[452, 262], [470, 253], [484, 250.6], [500, 249], [516, 245], [530, 247], [541, 253], [560, 255.5], [575, 258], [587, 255]];

// ---------- Gezginler ----------
// Kayıtta yalnızca sıra numarası durur; sıra değişmez, böylece oyuncunun seçimi korunur. Resimler: img/av/<no>.webp ve büyükleri <no>b.webp (tools/avatar-kes.py). Gerçek kişi değildirler.
const AVN = ['Kadın kâşif', 'Pilot', 'Kaptan', 'Dağcı', 'Ressam', 'Kış gezgini', 'Başörtülü gezgin', 'Kampçı', 'Maceracı gezgin', 'Dalgıç', 'Bisikletçi', 'Erkek kâşif', 'Müziksever', 'Doğa gezgini', 'Fotoğrafçı', 'Yaz gezgini'];
const AV = AVN;
const AV8 = [0, 11, 6, 3, 4, 7, 14, 2];      // ilk giriş ve kayıttaki kısa liste; hepsi Profil'de
const Face = ({ i = 0, s = 44 }) => { const k = AV[i] ? i : 0; return html`<s class="face" data-av=${k} aria-hidden="true" style=${{ width: s + 'px', height: s + 'px', backgroundImage: `url(img/av/${k}${s > 64 ? 'b' : ''}.webp)` }}/>`; };
// Avatarı bilinmeyen rakip: uydurma yüz yerine adının ilk harfi
const Initial = ({ n, s = 64 }) => html`<span class="initial" style=${{ width: s + 'px', height: s + 'px', fontSize: s * .5 + 'px' }} aria-hidden="true">${(n || '?').trim()[0]?.toLocaleUpperCase(LOC())}</span>`;

// Logo: 3B yazı img/ui/logo.webp (tools/3b/logo.py), alt başlığı da resmin içinde; bütün ekranlarda aynı dosya kullanılır
const Logo = () => html`<div class="logo"><h1 class="vh">GLOBIX — World Puzzle</h1><img src="img/ui/logo.webp" width="960" height="396" alt=""/></div>`;

// Ödül kazanılınca yukarı uçan altınlar
function coinBurst(n = 12) {
  if (!store.S.set.anim || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const b = document.createElement('div'); b.className = 'coins'; b.setAttribute('aria-hidden', 'true');
  b.innerHTML = [...Array(n)].map((_, i) => `<i class="i3" style="--x:${(Math.random() * 220 - 110) | 0}px;--y:${(-Math.random() * 90 - 30) | 0}px;animation-delay:${i * 45}ms"></i>`).join('');
  document.body.append(b); setTimeout(() => b.remove(), 1900);
}

