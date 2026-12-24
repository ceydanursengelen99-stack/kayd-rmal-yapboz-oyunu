// Bütün sesler ve müzikler WebAudio ile oyun içinde üretilir; ses dosyası ve telif sorunu yok.
// Müzik teması: root = kök nota (MIDI), sc = dizi, ch = akorlar (dizinin kaçıncı sesleri), bar = ölçü süresi, v = çalgı, n = sıklık, amb = doğa sesi
const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], penta: [0, 2, 4, 7, 9], hicaz: [0, 1, 4, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11], insen: [0, 1, 5, 7, 10], phryg: [0, 1, 3, 5, 7, 8, 10] };
const THEME = {
  menu: { root: 55, sc: 'major', ch: [[0, 2, 4], [5, 7, 9], [3, 5, 7], [4, 6, 8]], bar: 5, v: 'bell', n: 3 },
  tr: { root: 50, sc: 'hicaz', ch: [[0, 4], [3, 7], [1, 5], [0, 4]], bar: 4.4, v: 'pluck', n: 6 }, gr: { root: 52, sc: 'dorian', ch: [[0, 2, 4], [3, 5, 7], [6, 8, 10], [0, 2, 4]], bar: 3.8, v: 'trem', n: 5 },
  it: { root: 57, sc: 'major', ch: [[0, 2, 4], [4, 6, 8], [3, 5, 7], [0, 2, 4]], bar: 3.6, v: 'trem', n: 5 }, fr: { root: 53, sc: 'minor', ch: [[0, 2, 4], [3, 5, 7], [4, 6, 8], [0, 2, 4]], bar: 3.9, v: 'reed', n: 4 }, es: { root: 52, sc: 'phryg', ch: [[0, 2, 4], [1, 3, 5], [2, 4, 6], [0, 2, 4]], bar: 3.4, v: 'pluck', n: 7 },
  pt: { root: 50, sc: 'minor', ch: [[0, 2, 4], [5, 7, 9], [3, 5, 7], [4, 6, 8]], bar: 4.8, v: 'pluck', n: 4 }, de: { root: 55, sc: 'major', ch: [[0, 2, 4], [3, 5, 7], [4, 6, 8], [0, 2, 4]], bar: 4, v: 'bell', n: 4 }, jp: { root: 57, sc: 'insen', ch: [[0, 2], [1, 3], [0, 3], [2, 4]], bar: 5, v: 'pluck', n: 4 },
  race: { root: 50, sc: 'minor', ch: [[0, 2, 4], [5, 7, 9], [2, 4, 6], [6, 8, 10]], bar: 2.4, v: 'bell', n: 4, beat: 1 }, marathon: { root: 48, sc: 'dorian', ch: [[0, 2, 4], [3, 5, 7], [0, 2, 4], [6, 8, 10]], bar: 3, v: 'pluck', n: 5, beat: 1 }, tour: { root: 53, sc: 'lydian', ch: [[0, 2, 4], [1, 3, 5], [4, 6, 8], [0, 2, 4]], bar: 2.6, v: 'trem', n: 5, beat: 1 },
  zen0: { root: 48, sc: 'penta', ch: [[0, 2, 4], [1, 3, 5], [2, 4, 6], [0, 3, 5]], bar: 7, v: 'bowl', n: 2, amb: 'wave' }, zen1: { root: 53, sc: 'major', ch: [[0, 2, 4], [3, 5, 7], [5, 7, 9], [4, 6, 8]], bar: 6, v: 'bell', n: 3, amb: 'rain' }, zen2: { root: 50, sc: 'dorian', ch: [[0, 2, 4], [3, 5, 7], [0, 4, 7], [6, 8, 10]], bar: 7, v: 'flute', n: 2, amb: 'wind' }, zen3: { root: 45, sc: 'lydian', ch: [[0, 4, 8], [1, 5, 8], [0, 4, 9], [2, 6, 8]], bar: 8, v: 'bowl', n: 2 },
  kis: { root: 60, sc: 'lydian', ch: [[0, 2, 4], [1, 3, 5], [5, 7, 9], [0, 2, 4]], bar: 5, v: 'bell', n: 5, amb: 'wind' }, sakura: { root: 55, sc: 'insen', ch: [[0, 2], [1, 3], [2, 4], [0, 3]], bar: 5, v: 'flute', n: 3 }, akdeniz: { root: 52, sc: 'phryg', ch: [[0, 2, 4], [1, 3, 5], [0, 2, 4], [6, 8, 10]], bar: 4, v: 'pluck', n: 5, amb: 'wave' }, sonbahar: { root: 50, sc: 'minor', ch: [[0, 2, 4], [5, 7, 9], [3, 5, 7], [6, 8, 10]], bar: 5, v: 'reed', n: 3, amb: 'wind' },
  festival: { root: 55, sc: 'major', ch: [[0, 2, 4], [3, 5, 7], [4, 6, 8], [3, 5, 7]], bar: 2.6, v: 'trem', n: 6, beat: 1 }, aurora: { root: 45, sc: 'lydian', ch: [[0, 4, 8], [1, 5, 9], [4, 6, 10], [0, 4, 8]], bar: 7, v: 'bowl', n: 3 }, yilbasi: { root: 60, sc: 'major', ch: [[0, 2, 4], [5, 7, 9], [3, 5, 7], [4, 6, 8]], bar: 3.6, v: 'bell', n: 6 },
};
const SONGS = [['Kıyı', 'zen0'], ['Yağmur', 'zen1'], ['Orman', 'zen2'], ['Gece', 'zen3']];
const Sound = {
  ac: null, bus: null, mus: null, timer: 0, name: 'menu', playing: '',
  wake() {
    try {
      if (!Sound.ac) { Sound.ac = new (window.AudioContext || window.webkitAudioContext)(); Sound.build(); }
      if (Sound.ac.state === 'suspended') Sound.ac.resume().catch(() => {});
      Sound.music();
    } catch {}
  },
  // İki ayrı kanal: bus efektler, mm müzik. Sıkıştırıcı üst üste binen seslerin çatlamasını önler.
  build() { const a = Sound.ac, c = a.createDynamicsCompressor(); c.connect(a.destination); Sound.bus = a.createGain(); Sound.bus.connect(c); Sound.mm = a.createGain(); Sound.mm.connect(c); Sound.levels(); Sound.mus = a.createGain(); Sound.mus.connect(Sound.mm); },
  levels() { const S = store.S.set; if (Sound.mm) { Sound.mm.gain.value = (S.vm ?? .8) / .8; Sound.bus.gain.value = (S.vs ?? .8) / .8; } },
  // Uygulama arka plana geçince bütün sesler durur
  sleep(on) { const a = Sound.ac; if (a) (on ? a.suspend() : a.resume()).catch(() => {}); },
  note(f, at, d, v, type = 'sine', slide = 0) {
    const a = Sound.ac; if (!a) return;
    const s = a.currentTime + at, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, s);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, s + d);
    g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + Math.min(.02, d / 4)); g.gain.exponentialRampToValueAtTime(.0001, s + d);
    o.connect(g).connect(Sound.bus); o.start(s); o.stop(s + d + .02);
  },
  play(k, x = 1) {
    if (!store.S.set.sfx || !Sound.ac) return; const n = Sound.note;
    const P = [523, 587, 659, 784, 880, 1047, 1175, 1319];
    try { ({
      pick: () => n(420, 0, .07, .09, 'triangle'),
      drag: () => n(300, 0, .035, .03, 'triangle'),
      drop: () => n(230, 0, .09, .1, 'triangle', 150),
      bad: () => n(180, 0, .14, .07, 'triangle', 130),
      turn: () => { n(340, 0, .06, .07, 'triangle', 520); n(700, .05, .05, .03); },
      open: () => { n(180, 0, .05, .1, 'square'); n(660, .07, .12, .06, 'triangle'); n(990, .13, .22, .06, 'triangle'); },
      // Yerine oturan parça: tok bir tıkırtı ve üstüne yükselen tını
      merge: () => { n(160, 0, .09, .16, 'sine', 90); for (let i = 0; i < Math.min(4, x); i++) { n(P[i + 1], .03 + i * .06, .34, .12); n(P[i + 1] * 2, .03 + i * .06, .18, .045); n(P[i + 1] * 1.5, .05 + i * .06, .3, .03, 'triangle'); } },
      soft: () => { for (let i = 0; i < Math.min(3, x); i++) n(P[i] / 2, i * .12, .9, .07); },
      // Kombo sesi her adımda bir nota yükselir, sekizincide bir üst oktava geçip orada kalır
      combo: () => { const i = Math.min(11, x - 1), f = P[i % 8] * (i > 7 ? 2 : 1); n(f, .1, .28, .09, 'triangle'); n(f * 1.26, .16, .26, .06, 'triangle'); },
      // Yeni kademe: kademe büyüdükçe uzayan kısa fanfar; 6. kademe (20 kombo) kendi bitişiyle ayrılır
      tier: () => { const L = [392, 523, 659, 784, 1047, 1319, 1568].slice(0, 2 + x); L.forEach((f, i) => { n(f, .1 + i * .07, .34, .085, 'triangle'); n(f / 2, .1 + i * .07, .3, .04); }); if (x > 5) [1047, 1319, 1568, 2093].forEach(f => n(f, .1 + L.length * .07, .9, .05)); },
      win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => { n(f, i * .1, .6, .11); n(f / 2, i * .1, .6, .06, 'triangle'); }),
      record: () => [784, 1047, 1319, 1568, 1319, 1568].forEach((f, i) => n(f, i * .09, .4, .1, 'triangle')),
      league: () => [392, 523, 659, 784].forEach((f, i) => { n(f, i * .16, .7, .1, 'triangle'); n(f * 1.5, i * .16, .7, .05); }),
      stamp: () => { n(120, 0, .16, .3, 'sine', 55); n(1900, .01, .03, .05, 'square'); [523, 784, 1047].forEach((f, i) => n(f, .3 + i * .09, .7, .08)); },
      fail: () => [392, 349, 330].forEach((f, i) => n(f, i * .16, .4, .07)),
      coin: () => { n(988, 0, .08, .07, 'triangle'); n(1319, .07, .25, .07, 'triangle'); },
      tick: () => n(880, 0, .05, .06, 'triangle'),
      chest: () => { n(150, 0, .1, .16, 'sine', 80); n(320, .1, .22, .06, 'sawtooth', 520); [784, 988, 1175, 1568].forEach((f, i) => n(f, .34 + i * .08, .45, .08, 'triangle')); },
      tap: () => n(520, 0, .05, .05, 'triangle'),
    })[k](); } catch {}
  },
  // Ekrana göre müzik
  themeFor(name, p = {}) {
    if (name === 'zen' || p.mode === 'zen') return SONGS[store.S.zen.song || 0][1]; if (name === 'events' || p.mode === 'event') return p.ev || Season.current()?.id || 'menu'; if (name === 'marathon' || p.mode === 'marathon') return 'marathon'; if (name === 'tour' || p.mode === 'tour') return 'tour';
    if (['daily', 'code', 'duel', 'canli'].includes(p.mode)) return 'race'; const c = name === 'country' ? p.code : p.mode === 'level' ? p.levelId?.split('-')[0] : ''; return THEME[c] ? c : 'menu';
  },
  theme(name) { if (Sound.name === name) return; Sound.name = name; if (Sound.timer) { Sound.stopMusic(); Sound.music(); } },
  music() {
    if (Sound.timer || !store.S.set.music || !Sound.ac) return; const T = THEME[Sound.name] || THEME.menu, a = Sound.ac; Sound.playing = Sound.name; let i = 0;
    Sound.mus = a.createGain(); Sound.mus.gain.setValueAtTime(0, a.currentTime); Sound.mus.gain.linearRampToValueAtTime(1, a.currentTime + 1.5); Sound.mus.connect(Sound.mm); if (T.amb) Sound.ambient(T.amb);
    const bar = () => { if (document.hidden || a.state !== 'running') return; Sound.bar(T, i++, 0); }; const first = setTimeout(bar, 150); Sound.timer = setInterval(bar, T.bar * 1000); Sound.first = first;
  },
  hz: (T, k, up = 0) => { const s = SCALE[T.sc], o = Math.floor(k / s.length); return 440 * 2 ** ((T.root + s[k - o * s.length] + 12 * (o + up) - 69) / 12); },
  // Bir ölçü: altta akor, üstte akorun seslerinde gezen kısa bir ezgi
  bar(T, i, at) {
    const C = T.ch[i % T.ch.length], r = Engine.rng(Engine.hash(Sound.name + i)), L = SCALE[T.sc].length; C.forEach(k => Sound.pad(Sound.hz(T, k), at, T.bar + 1)); Sound.pad(Sound.hz(T, C[0], -1), at, T.bar + 1);
    if (T.beat) for (let b = 0; b < 4; b++) Sound.voice('drum', b % 2 ? 150 : 95, at + b * T.bar / 4, .16, .05);
    let k = C[r() * C.length | 0] + (r() < .5 ? L : 0); for (let j = 0; j < T.n; j++) { if (r() < .8) Sound.voice(T.v, Sound.hz(T, k, 1), at + (j + (r() < .25 ? .5 : 0)) * T.bar / T.n, T.bar / T.n * 1.6, .034); k = Math.max(0, Math.min(L * 2, k + (r() * 5 | 0) - 2)); if (r() < .3) k = C[r() * C.length | 0]; }
  },
  out(o, g, s, d) { o.connect(g).connect(Sound.mus); o.start(s); o.stop(s + d + .05); },
  voice(v, f, at, d, vol) {
    const a = Sound.ac, s = a.currentTime + at, o = a.createOscillator(), g = a.createGain(), G = g.gain; o.frequency.setValueAtTime(f, s); G.setValueAtTime(.0001, s);
    const dec = (k, up = .01) => { G.linearRampToValueAtTime(vol * k, s + up); G.exponentialRampToValueAtTime(.0001, s + d); };
    if (v === 'pluck') { o.type = 'triangle'; dec(1.5, .006); const p = a.createOscillator(), q = a.createGain(); p.type = 'sawtooth'; p.frequency.value = f; q.gain.setValueAtTime(vol * .4, s); q.gain.exponentialRampToValueAtTime(.0001, s + .12); Sound.out(p, q, s, .13); }
    else if (v === 'trem') { o.type = 'triangle'; dec(1.3, .01); const l = a.createOscillator(), m = a.createGain(); l.frequency.value = 11; m.gain.value = vol * .5; l.connect(m).connect(G); l.start(s); l.stop(s + d); }
    else if (v === 'reed') { o.type = 'sawtooth'; G.linearRampToValueAtTime(vol * .4, s + .12); G.linearRampToValueAtTime(.0001, s + d); const l = a.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 1100; o.connect(l).connect(g); g.connect(Sound.mus); o.start(s); o.stop(s + d + .05); return; }
    else if (v === 'flute') { o.type = 'sine'; G.linearRampToValueAtTime(vol, s + .25); G.linearRampToValueAtTime(.0001, s + d); const l = a.createOscillator(), m = a.createGain(); l.frequency.value = 5; m.gain.value = f * .008; l.connect(m).connect(o.frequency); l.start(s); l.stop(s + d); }
    else if (v === 'bowl') { o.type = 'sine'; d *= 1.6; dec(1.1, .05); Sound.part(f * 2.76, s, d * .6, vol * .25); }
    else if (v === 'drum') { o.frequency.exponentialRampToValueAtTime(f / 2, s + d); dec(1.2, .004); }
    else { dec(1); Sound.part(f * 3, s, d * .4, vol * .3); }
    Sound.out(o, g, s, d);
  },
  part(f, s, d, v) { const a = Sound.ac, o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + d); Sound.out(o, g, s, d); },
  pad(f, at, d) { const a = Sound.ac, s = a.currentTime + at, o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.02, s + d * .3); g.gain.linearRampToValueAtTime(0, s + d); Sound.out(o, g, s, d); },
  // Süzülmüş gürültüden yağmur, dalga ve rüzgâr
  ambient(k) {
    const a = Sound.ac, N = a.sampleRate * 6, b = a.createBuffer(1, N, a.sampleRate), x = b.getChannelData(0); let p = 0; for (let i = 0; i < N; i++) { p = k === 'rain' ? Math.random() * 2 - 1 : p * .97 + (Math.random() * 2 - 1) * .03; x[i] = p; } for (let i = 0; i < 4000; i++) x[i] = x[i] * i / 4000 + x[N - 4000 + i] * (1 - i / 4000);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), l = a.createOscillator(), m = a.createGain(), v = { rain: .012, wave: .16, wind: .1 }[k]; s.buffer = b; s.loop = true; f.type = k === 'rain' ? 'highpass' : 'lowpass'; f.frequency.value = { rain: 1800, wave: 700, wind: 420 }[k]; g.gain.value = v; l.frequency.value = k === 'wave' ? .11 : .07; m.gain.value = v * (k === 'rain' ? .2 : .7); l.connect(m).connect(g.gain); s.connect(f).connect(g).connect(Sound.mus); s.start(); l.start(); Sound.loop = [s, l];
  },
  stopMusic() { clearInterval(Sound.timer); clearTimeout(Sound.first); Sound.timer = 0; Sound.playing = ''; const m = Sound.mus, a = Sound.ac, L = Sound.loop; Sound.loop = null; if (m && a) { m.gain.cancelScheduledValues(a.currentTime); m.gain.setTargetAtTime(0, a.currentTime, .25); setTimeout(() => { L?.forEach(x => { try { x.stop(); } catch {} }); m.disconnect(); }, 1500); } },
  buzz(p) { if (store.S.set.vib) try { navigator.vibrate?.(p); } catch {} },
};
