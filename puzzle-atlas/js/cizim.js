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
const HEROES = { tr: 'tr-1', gr: 'gr-4', it: 'daily-2', fr: 'daily-8', es: 'daily-14', pt: 'daily-15', de: 'daily-16', jp: 'daily-1' };
// Geminin denizdeki rotası (Atlas Okyanusu – Doğu Akdeniz), harita birimiyle
const SHIP = [[452, 262], [470, 253], [484, 250.6], [500, 249], [516, 245], [530, 247], [541, 253], [560, 255.5], [575, 258], [587, 255]];

// ---------- Gezginler ----------
// Bütün avatarlar bu tarifle çizilir: zemin, ten, saç, kıyafet, başlık. Gerçek kişi değildir.
const AV = [
  ['Kâşif', '#5fd3ff', '#2f7df0', '#f3b98a', '#5a2f1c', '#c98a3f', 'bob', 'fedora'], ['Pilot', '#ffc56b', '#ff7a3d', '#e8a273', '#2b1b16', '#7a4a2a', 'short', 'pilot'],
  ['Kaptan', '#7ee6e0', '#149aa8', '#f6c7a0', '#8a8f9c', '#1f3f8f', 'beard', 'captain'], ['Dağcı', '#c9b7ff', '#7a5cf0', '#c98255', '#1f1512', '#e2453f', 'curly', 'helmet'],
  ['Fotoğrafçı', '#ffb3c4', '#f0567a', '#f3b98a', '#7b2d1d', '#2b8f7a', 'long', 'beret'], ['Kampçı', '#b9ec8f', '#4fae4a', '#a9683f', '#17110f', '#d98a1f', 'short', 'beanie'],
  ['Rehber', '#ffe27a', '#f5a623', '#f3c39c', '#3b2417', '#9674f5', 'scarf', ''], ['Denizci', '#8fd0ff', '#2a62d8', '#8d5533', '#120d0c', '#ffffff', 'curly', 'band'],
  ['Ressam', '#ffc9e6', '#c95bc7', '#f7cfae', '#d98a2f', '#3a7de0', 'bun', ''], ['Dalgıç', '#7fe3f0', '#1577c9', '#dd9a68', '#2a1a14', '#17306b', 'short', 'mask'],
  ['Bisikletçi', '#d8f07a', '#6fb52e', '#f3b98a', '#b5532a', '#ff5a5f', 'long', 'bike'], ['Arkeolog', '#ffd9a0', '#d9813a', '#b8754a', '#231612', '#a58a5a', 'beard', 'fedora'],
  ['Müzisyen', '#b7a4ff', '#5b3fd0', '#7a4629', '#0f0b0a', '#ffb31f', 'curly', 'phones'], ['Botanikçi', '#c8f5c0', '#2f9c6b', '#f7cfae', '#6b3a20', '#57a84a', 'bun', 'sunhat'],
  ['Gözlemci', '#6f86ff', '#2a2f8f', '#e8a273', '#40302a', '#26dcc4', 'bob', 'glasses'], ['Sörfçü', '#ffd1a3', '#ff6f91', '#d08c5c', '#f0c35a', '#26b7c9', 'long', 'shades']];
const AVN = AV.map(a => a[0]);
const mixc = (h, k) => '#' + [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16); return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)).toString(16).padStart(2, '0'); }).join('');
// 3B avatarlar tek sayfada durur (4×4, img/ui/avatar.webp): tools/3b/avatar.py bu listeden üretir
const Face = ({ i = 0, s = 44 }) => { const k = AV[i] ? i : 0; return html`<s class="face" aria-hidden="true" style=${{ width: s + 'px', height: s + 'px', backgroundPosition: `${k % 4 / 3 * 100}% ${(k / 4 | 0) / 3 * 100}%` }}/>`; };
// Avatarı bilinmeyen rakip: uydurma yüz yerine adının ilk harfi
const Initial = ({ n, s = 64 }) => html`<span class="initial" style=${{ width: s + 'px', height: s + 'px', fontSize: s * .5 + 'px' }} aria-hidden="true">${(n || '?').trim()[0]?.toLocaleUpperCase('tr-TR')}</span>`;

// Logo: 3B yazı img/ui/logo.webp (tools/3b/logo.py), altında oyunun alt başlığı
const Logo = () => html`<div class="logo"><h1 class="vh">GLOBIX — World Puzzle</h1><img src="img/ui/logo.webp" width="840" height="184" alt=""/><p aria-hidden="true"><i/>World Puzzle<i/></p></div>`;

// Ödül kazanılınca yukarı uçan altınlar
function coinBurst(n = 12) {
  if (!store.S.set.anim || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const b = document.createElement('div'); b.className = 'coins'; b.setAttribute('aria-hidden', 'true');
  b.innerHTML = [...Array(n)].map((_, i) => `<i class="i3" style="--x:${(Math.random() * 220 - 110) | 0}px;--y:${(-Math.random() * 90 - 30) | 0}px;animation-delay:${i * 45}ms"></i>`).join('');
  document.body.append(b); setTimeout(() => b.remove(), 1900);
}

