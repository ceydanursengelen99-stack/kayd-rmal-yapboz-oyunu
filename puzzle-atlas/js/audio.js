// Bütün sesler ve müzikler WebAudio ile oyun içinde üretilir; ses dosyası ve telif sorunu yok.
// Müzik teması: root = kök nota (MIDI), sc = dizi, bar = ölçü süresi (sn), ch = [A, B] bölümlerinin akorları (dizinin sesleri; sayı verilirse üçlü),
// A ve B = dörder ölçülük ezgi (her karakter bir vuruş: 0-9,a-c dizinin sesi, z kökün altı, . uzatma), v = [A çalgısı, B çalgısı], ac = eşlik çalgısı,
// ar = eşlik (0-5 akorun sesi, c bütün akor), ba = bas (0 kök, 1 beşli), dr = vurmalı (d düm, t tek, s çıngırak, k derin vuruş), pd = yaylı düzeyi, amb = doğa sesi, g = düzey ayarı
const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], penta: [0, 2, 4, 7, 9], hicaz: [0, 1, 4, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11], insen: [0, 1, 5, 7, 10], phryg: [0, 1, 3, 5, 7, 8, 10] };
const INS = [[0, 2, 3], [1, 2, 4], [0, 3, 5], [0, 2, 3]];
const THEME = {
  menu: { root: 55, sc: 'major', bar: 2.7, ch: [[0, 4, 5, 3], [3, 0, 1, 4]], A: ['4..42.4.', '6..54.1.', '5..42.0.', '3.4.5...'], B: ['7..65.3.', '4...2.4.', '5..43.1.', '4.6.8...'], v: ['kalimba', 'flute'], ac: 'gitar', ar: '01213121', ba: '0....1..', dr: 's.s.s.ss', g: 0.65 },
  tr: { root: 50, sc: 'hicaz', bar: 2.9, ch: [[0, 3, 1, 0], [3, 6, 1, 0]], A: ['4..34.2.', '3.2.3.5.', '5.4.3.1.', '2.1.0...'], B: ['7..65.3.', '6..53.1.', '3.4.3.1.', '2.1.0...'], v: ['saz', 'ney'], ac: 'gitar', ar: '0.2.1.2.', ba: '0...1...', dr: 'dt.td.t.', g: 0.81 },
  gr: { root: 52, sc: 'dorian', bar: 2.6, ch: [[0, 3, 6, 0], [2, 6, 3, 0]], A: ['0.2.4.2.', '3.5.7.5.', '6..53.1.', '2.1.0...'], B: ['9..86.4.', '8..76.3.', '7.6.5.3.', '4.2.0...'], v: ['mando', 'saz'], ac: 'gitar', ar: '..c...c.', ba: '0...1...', dr: 'd..td.t.', g: 0.81 },
  it: { root: 57, sc: 'major', bar: 2.2, ch: [[0, 3, 4, 0], [5, 1, 4, 0]], A: ['4..2.4', '5..3.5', '6..8.6', '7.....'], B: ['9..7.5', '8..5.3', '6..546', '7.....'], v: ['mando', 'mando'], ac: 'gitar', ar: '012321', ba: '0..1..', dr: 's..s..', g: 0.78 },
  fr: { root: 53, sc: 'minor', bar: 2.1, ch: [[0, 3, 4, 0], [5, 6, 2, 4]], A: ['4...2.', '5...3.', '4.5.6.', '7.....'], B: ['9...7.', '8...6.', '6.5.4.', '4.....'], v: ['akord', 'akord'], ac: 'gitar', ar: '..c.c.', ba: '0.....', dr: '..s.s.', g: 0.81 },
  es: { root: 52, sc: 'hicaz', bar: 2.5, ch: [[3, 6, 1, 0], [0, 1, 0, 1]], A: ['5..43.5.', '6.5.3.1.', '5.4.3.1.', '2.1.0...'], B: ['4.3.2.0.', '3.2.1.3.', '4.5.4.2.', '1.3.5...'], v: ['gitar', 'gitar'], ac: 'gitar', ar: '01232123', ba: '0...1...', dr: 'k..t..tt', g: 0.76 },
  pt: { root: 50, sc: 'minor', bar: 3.4, ch: [[0, 3, 4, 0], [5, 2, 4, 0]], A: ['4..34.2.', '5..43.0.', '4.5.6.4.', '2.1.0...'], B: ['7..65.2.', '6..54.2.', '4.3.1.4.', '0.......'], v: ['mando', 'saz'], ac: 'gitar', ar: '0.1.2.1.', ba: '0...1...', pd: .8, g: 0.88 },
  de: { root: 55, sc: 'major', bar: 2.2, ch: [[0, 4, 3, 0], [5, 3, 4, 0]], A: ['4...2.', '1...4.', '3...5.', '4.....'], B: ['5...7.', '7...5.', '6.5.4.', '2.....'], v: ['flute', 'celes'], ac: 'gitar', ar: '..c.c.', ba: '0.....', dr: '..s.s.', g: 0.61 },
  jp: { root: 57, sc: 'insen', bar: 4, ch: [INS, INS], A: ['3...2.1.', '2.......', '3.2.5...', '3...2...'], B: ['7..65...', '6..42...', '3.2.0...', '0.......'], v: ['koto', 'ney'], ac: 'koto', ar: '0...2...', ba: '0.......', pd: 1.1, g: 0.98 },
  race: { root: 50, sc: 'minor', bar: 2, ch: [[0, 5, 2, 6], [0, 5, 2, 6]], A: ['4...4.2.', '5...2.0.', '4...6.4.', '6...3.1.'], B: ['7..67.9.', '9..87.5.', '9..86.4.', '8...6...'], v: ['marim', 'celes'], ac: 'marim', ar: '01213121', ba: '0..00.1.', dr: 'kstskkts', g: 0.61 },
  marathon: { root: 48, sc: 'dorian', bar: 2.4, ch: [[0, 3, 0, 6], [0, 3, 0, 6]], A: ['0.2.4...', '5.4.3...', '4.2.0...', '1.3.6...'], B: ['7..67...', '7..53...', '4.5.4.2.', '3.1.z...'], v: ['gitar', 'kalimba'], ac: 'marim', ar: '0.1.2.1.', ba: '0..0..1.', dr: 'k.s.k.st', g: 0.72 },
  tour: { root: 53, sc: 'lydian', bar: 2.1, ch: [[0, 1, 4, 0], [0, 1, 4, 0]], A: ['4.2.4.7.', '8.5.3.5.', '8.6.4.6.', '7...4...'], B: ['9..87.4.', '8..75.3.', '6.8.b...', '7.......'], v: ['marim', 'celes'], ac: 'gitar', ar: '01213121', ba: '0..0.1..', dr: 'k.tsk.ts', g: 0.67 },
  zen0: { root: 48, sc: 'penta', bar: 6, ch: [[[0, 2, 3], [4, 5, 7], [1, 3, 4], [0, 2, 3]], [[4, 5, 7], [0, 2, 3], [1, 3, 4], [0, 2, 3]]], A: ['3...2...', '4.......', '3...1...', '0.......'], B: ['5...4...', '7.......', '6...4...', '3.......'], v: ['kalimba', 'kalimba'], ac: 'piyano', ar: '0...1.2.', ba: '0.......', pd: 1.3, amb: 'wave', g: 0.82 },
  zen1: { root: 53, sc: 'major', bar: 5, ch: [[0, 5, 3, 4], [3, 0, 1, 4]], A: ['4...2.1.', '2.......', '5...3.2.', '1.......'], B: ['7...5...', '4...2...', '3...5...', '6.......'], v: ['piyano', 'piyano'], ac: 'piyano', ar: '0.1.2.1.', ba: '0.......', pd: 1.1, amb: 'rain', g: 0.81 },
  zen2: { root: 50, sc: 'dorian', bar: 6, ch: [[0, 3, 0, 6], [2, 3, 6, 0]], A: ['4......5', '7.......', '9...7.4.', '6.......'], B: ['6...4...', '5...3...', '3...1...', '0.......'], v: ['flute', 'kalimba'], ac: 'gitar', ar: '0.1.2...', ba: '0.......', pd: 1.2, amb: 'wind', g: 0.58 },
  zen3: { root: 45, sc: 'lydian', bar: 6.5, ch: [[0, 1, 0, 4], [0, 1, 5, 4]], A: ['4.......', '3.......', '2...4...', '1.......'], B: ['7.......', '8.......', '9...7...', '6.......'], v: ['kase', 'celes'], ac: 'piyano', ar: '0..1..2.', ba: '0.......', pd: 1.5, g: 0.81 },
  kis: { root: 60, sc: 'lydian', bar: 2.6, ch: [[0, 1, 5, 0], [0, 1, 4, 0]], A: ['7.4.2.', '8.5.3.', '9.7.5.', '7.....'], B: ['4.7.9.', '5.8.a.', '4.6.8.', '7.....'], v: ['celes', 'flute'], ac: 'piyano', ar: '0.1.2.', ba: '0.....', dr: 's.....', amb: 'wind', g: 0.7 },
  sakura: { root: 55, sc: 'insen', bar: 3.8, ch: [INS, INS], A: ['5...3.2.', '4...2...', '3.2.0...', '2.......'], B: ['7...5...', '6.4.2...', '5.3.0...', '0.......'], v: ['ney', 'koto'], ac: 'koto', ar: '0.1.2...', ba: '0.......', pd: 1.1, g: 0.68 },
  akdeniz: { root: 52, sc: 'phryg', bar: 2.8, ch: [[0, 1, 0, 6], [2, 1, 6, 0]], A: ['4...2.0.', '3.2.1...', '4.5.4.2.', '3.1.z...'], B: ['6..54.2.', '5..43.1.', '3.2.1.z.', '0.......'], v: ['mando', 'gitar'], ac: 'gitar', ar: '01213121', ba: '0...1...', dr: 'd..t.dt.', amb: 'wave', g: 0.77 },
  sonbahar: { root: 50, sc: 'minor', bar: 3.6, ch: [[0, 5, 3, 6], [0, 3, 5, 6]], A: ['4...2...', '5..42...', '3.4.5...', '3...1...'], B: ['7...4...', '7...5...', '5.4.2...', '6.......'], v: ['akord', 'piyano'], ac: 'gitar', ar: '0.1.2.1.', ba: '0...1...', pd: 1.1, amb: 'wind', g: 0.75 },
  festival: { root: 55, sc: 'major', bar: 2.1, ch: [[0, 3, 4, 3], [0, 3, 4, 0]], A: ['4.4.2.4.', '5.5.3.5.', '6.5.4.1.', '3.5.7...'], B: ['9.8.7.4.', '7.6.5.3.', '8.7.6.4.', '7.......'], v: ['akord', 'mando'], ac: 'gitar', ar: '..c...cc', ba: '0...1...', dr: 'ks.sktss', g: 0.79 },
  aurora: { root: 45, sc: 'lydian', bar: 5, ch: [[0, 1, 4, 0], [5, 1, 4, 0]], A: ['4...7...', '8...5...', '6...8...', '7.......'], B: ['9...7...', '8...a...', 'b...8...', '7.......'], v: ['celes', 'flute'], ac: 'piyano', ar: '01213121', ba: '0.......', pd: 1.4, g: 0.75 },
  yilbasi: { root: 60, sc: 'major', bar: 2.3, ch: [[0, 5, 3, 4], [0, 3, 4, 0]], A: ['4.2.4.7.', '5.7.9.7.', '7.5.3.5.', '4.6.8...'], B: ['9..87.4.', 'a..97.5.', '8.7.6.4.', '7.......'], v: ['celes', 'celes'], ac: 'gitar', ar: '0.2.1.2.', ba: '0...1...', dr: 'ssssssss', g: 0.68 },
};
// Telli çalgılar: d süre, t sönme, br parlaklık, b süzgeç, pos vuruş yeri, w çift tel akort farkı, g düzey
const STR = { gitar: { d: 2.6, t: 3.2, br: .38, b: .5, pos: .28, g: 1 }, saz: { d: 2.2, t: 2.2, br: .75, b: .3, pos: .14, w: 1.004, g: .8 }, mando: { d: 1.6, t: 1.6, br: .6, b: .4, pos: .2, w: 1.003, g: .75 }, koto: { d: 3, t: 3.4, br: .7, b: .35, pos: .1, g: .85 } };
// Vurulan çalgılar: p = [frekans oranı, düzey, sönme]
const MOD = {
  kalimba: { d: 2, g: 1, p: [[1, 1, 1.5], [2, .18, .7], [5.4, .1, .18], [8.9, .04, .08]] }, marim: { d: 1.2, g: 1, p: [[1, 1, .8], [3.93, .28, .22], [9.6, .1, .07]] }, celes: { d: 2.6, g: .8, p: [[1, 1, 2.2], [2, .12, 1.4], [3, .22, .9], [5.2, .1, .35]] },
  piyano: { d: 3.2, g: 1, p: [[1, 1, 3.4], [2.001, .5, 2.4], [3.004, .22, 1.6], [4.009, .12, 1.1], [5.02, .06, .7], [6.03, .03, .5]] }, kase: { d: 6, g: .9, p: [[1, 1, 6], [1.004, .7, 6], [2.76, .3, 3.5], [5.4, .1, 1.6]] }, bas: { d: 1.8, g: 1, p: [[1, 1, 1.6], [2, .45, 1], [3, .16, .6], [4, .06, .3]] },
};
// Üflemeli ve körüklü çalgılar: h armonikler, det akort kaymaları, vr/vd titreşim hızı ve derinliği, up giriş süresi
const WIND = { flute: { h: [1, .32, .12, .04, .02], det: [0], vr: 5, vd: 9, up: .07, g: .7 }, ney: { h: [1, .55, .3, .12, .08, .03], det: [0, 3], vr: 4.5, vd: 16, up: .12, g: .4 }, akord: { h: [1, .6, .5, .35, .28, .16, .1, .06], det: [-6, 7], vr: 5.5, vd: 3, up: .05, g: .28 }, yayli: { h: [1, .48, .27, .15, .08, .04, .02] } };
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
  // İki ayrı kanal: bus efektler, mm müzik. Sıkıştırıcı üst üste binen seslerin çatlamasını önler. dk: önemli seslerde müziği kısar, rev: mekân yankısı
  build() {
    const a = Sound.ac, c = a.createDynamicsCompressor(); c.connect(a.destination); Sound.bus = a.createGain(); Sound.bus.connect(c); Sound.mm = a.createGain(); Sound.mm.connect(c); Sound.levels();
    Sound.dk = a.createGain(); Sound.dk.connect(Sound.mm); Sound.rev = a.createConvolver(); Sound.rev.buffer = Sound.room(); const w = a.createGain(); w.gain.value = .5; Sound.rev.connect(w).connect(Sound.dk);
  },
  room() { const a = Sound.ac, R = a.sampleRate, N = R * 2 | 0, b = a.createBuffer(2, N, R), r = Engine.rng(7); for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); let p = 0; for (let i = R * .012 | 0; i < N; i++) { const t = i / N, k = .55 - .42 * t; p += k * (r() * 2 - 1 - p); x[i] = p * (1 - t) ** 3; } } return b; },
  duck(d) { const a = Sound.ac, g = Sound.dk?.gain; if (!g) return; g.cancelScheduledValues(a.currentTime); g.setTargetAtTime(.35, a.currentTime, .05); g.setTargetAtTime(1, a.currentTime + d, .5); },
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
  play(k, x = 1, y = 2) {
    if (!store.S.set.sfx || !Sound.ac) return; const n = Sound.note;
    const P = [523, 587, 659, 784, 880, 1047, 1175, 1319], dk = { win: 1.4, record: 1.2, league: 1.4, stamp: 1.2, tier: 1, chest: 1.1, fail: .9 }[k]; if (dk) Sound.duck(dk);
    try { ({
      pick: () => n(420, 0, .07, .09, 'triangle'),
      drag: () => n(300, 0, .035, .03, 'triangle'),
      drop: () => n(230, 0, .09, .1, 'triangle', 150),
      bad: () => n(180, 0, .14, .07, 'triangle', 130),
      turn: () => { n(340, 0, .06, .07, 'triangle', 520); n(700, .05, .05, .03); },
      open: () => { n(180, 0, .05, .1, 'square'); n(660, .07, .12, .06, 'triangle'); n(990, .13, .22, .06, 'triangle'); },
      // Yerine oturan parça: kısa bir "tık", tok bir vuruş (y = grubun boyu, büyük grup daha pes) ve üstüne yükselen tını
      merge: () => { const b = Math.min(12, y) / 12; n(2300, 0, .018, .05, 'square', 1100); n(1250, .004, .03, .06, 'triangle', 700); n(175 - 45 * b, 0, .1 + .05 * b, .17 + .05 * b, 'sine', 90 - 30 * b); for (let i = 0; i < Math.min(4, x); i++) { n(P[i + 1], .03 + i * .06, .34, .12); n(P[i + 1] * 2, .03 + i * .06, .18, .045); n(P[i + 1] * 1.5, .05 + i * .06, .3, .03, 'triangle'); } },
      soft: () => { for (let i = 0; i < Math.min(3, x); i++) n(P[i] / 2, i * .12, .9, .07); },
      // Kombo sesi her adımda bir nota yükselir, sekizincide bir üst oktava geçip orada kalır
      combo: () => { const i = Math.min(11, x - 1), f = P[i % 8] * (i > 7 ? 2 : 1); n(f, .1, .28, .09, 'triangle'); n(f * 1.26, .16, .26, .06, 'triangle'); if (x > 3) n(f / 2, .1, .22, .05); if (x > 8) [2, 2.52, 3].forEach((m, k) => n(f * m, .2 + k * .05, .3, .022)); },
      // Enerji bitti: iki kısa, sönük nota
      fade: () => { n(440, 0, .16, .045, 'sine', 370); n(330, .11, .26, .035, 'sine', 262); },
      // Büyük kutlama: kademe büyüdükçe uzayan kısa fanfar; 6. basamak (30 kombo) kendi bitişiyle ayrılır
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
    if (Sound.timer || !store.S.set.music || !Sound.ac) return; const T = THEME[Sound.name] || THEME.menu, a = Sound.ac; Sound.playing = Sound.name; Sound.out(1.2); if (T.amb) Sound.ambient(T.amb);
    // Ölçüler saate göre önceden sıraya konur, bu yüzden ritim ekrandaki işlerden etkilenmez
    let i = 0, at = a.currentTime + .15; const go = () => { if (document.hidden || a.state !== 'running') return; if (at < a.currentTime) at = a.currentTime + .1; if (at < a.currentTime + .7) { Sound.bar(T, i++, at); at += T.bar; } };
    Sound.timer = setInterval(go, 200); Sound.first = setTimeout(go, 20);
  },
  out(up) { const a = Sound.ac, m = Sound.mus = a.createGain(), w = a.createGain(); m.gain.setValueAtTime(0, a.currentTime); m.gain.linearRampToValueAtTime(1, a.currentTime + up); m.connect(Sound.dk); w.gain.value = .5; m.connect(w).connect(Sound.rev); },
  midi: (T, k) => { const s = SCALE[T.sc], o = Math.floor(k / s.length); return T.root + s[k - o * s.length] + 12 * o; },
  fold(m, lo) { while (m < lo) m += 12; while (m >= lo + 12) m -= 12; return m; },
  // Bir ölçü. Sıra: A sakin, A, B, A, ezgisiz ara, B, A; sonra başa döner
  bar(T, i, at) {
    const f = i >> 2, q = i & 3, sec = 'aABA-BA'[f % 7], X = sec === 'B' ? 1 : 0, c = T.ch[X][q], C = Array.isArray(c) ? c : [c, c + 2, c + 4], n = T.A[0].length, st = T.bar / n, r = Engine.rng(Engine.hash(Sound.name + i)), V = Sound.voice, M = C.map(k => Sound.midi(T, k)), g = T.g || 1;
    const acc = M.map(m => Sound.fold(m, 53)).sort((x, y) => x - y), all = [...acc, ...acc.map(m => m + 12)], root = Sound.fold(M[0], 38), t = j => at + j * st + r() * .012;
    acc.forEach((m, j) => Sound.pad(m, at, T.bar, .016 * (T.pd || .7) * g, (j - 1) * .7));
    const each = (P, F) => { if (P) for (let j = 0; j < n; j++) if (P[j] !== '.') { let e = j + 1; while (e < n && P[e] === '.') e++; F(P[j], j, (e - j) * st); } };
    each(T.ba, (x, j, d) => V('bas', root + (x === '1' ? Sound.fold(M[2] - M[0], 0) : 0), t(j), d, .15 * g, 0));
    each(T.ar, (x, j, d) => x === 'c' ? all.slice(0, 4).forEach((m, k) => V(T.ac, m, t(j) + k * .014, d * 1.6, .035 * g, -.35)) : V(T.ac, all[+x], t(j), d * 2.2, (.055 + r() * .02) * g, -.35));
    if (sec !== '-') { const v = T.v[X]; each(T[X ? 'B' : 'A'][q], (x, j, d) => { const k = x === 'z' ? -1 : parseInt(x, 16), m = Sound.midi(T, k) + (T.root < 58 ? 12 : 0); V(v, m, t(j), d * 1.15, (j % 4 ? .125 : .15) * g, .2); if (sec === 'A' && f % 7 === 3 && T.dr) V('kalimba', m + (m < 76 ? 12 : 0), t(j), d, .035 * g, .5); }); }
    if (T.dr && sec !== 'a') each(T.dr, (x, j) => V(x, 0, t(j), .3, (x === 's' ? .022 : x === 't' ? .045 : .1) * (j % 2 ? .7 : 1) * g, x === 's' ? .45 : 0));
  },
  // Çalgı sesi: her üç notada bir örnek hesaplanıp saklanır, aradaki notalar hızı değiştirilerek çalınır. Uzun üflemeliler doğrudan üretilir.
  bank: new Map(),
  smp(v, m) {
    const k = v + (m = Math.round(m / 3) * 3), B = Sound.bank; let o = B.get(k); if (o) return o; if (B.size > 70) B.clear();
    const a = Sound.ac, R = 32000, r = Engine.rng(Engine.hash(k)), f = 440 * 2 ** ((m - 69) / 12), buf = n => { const b = a.createBuffer(1, n | 0, R); return [b, b.getChannelData(0)]; }, S = STR[v], D = MOD[v]; let b, x, f0 = f;
    if (S) { // Gerilmiş tel (Karplus-Strong): süzülmüş gürültü telin boyunda dönüp söner
      [b, x] = buf(R * S.d); const add = (det, g) => { const F = f * det, N = Math.round(R / F - S.b), e = new Float32Array(N), L = 10 ** (-3 / (F * S.t * (220 / F) ** .5)); let p = 0; for (let i = 0; i < N; i++) { p += S.br * (r() * 2 - 1 - p); e[i] = p; } const h = Math.max(1, N * S.pos | 0), y = new Float32Array(x.length); for (let i = 0; i < y.length; i++) { const z = i < N ? e[i] - e[(i + N - h) % N] : L * ((1 - S.b) * y[i - N] + S.b * (i > N ? y[i - N - 1] : 0)); y[i] = z; x[i] += z * g; } f0 = R / (N + S.b) / det; }; add(1, 1); if (S.w) { const z = f0; add(S.w, .7); f0 = z; }
    } else if (D) { [b, x] = buf(R * D.d); for (const [q, g, t] of D.p) { const w = 2 * Math.PI * f * q / R; if (w > 2.6) continue; const c = 2 * Math.cos(w), T = t * (262 / f) ** .4, k = Math.exp(-6.9 / (T * R)); let y1 = 0, y2 = -Math.sin(w), e = g; for (let i = 0; i < x.length; i++) { x[i] += y1 * e; const y = c * y1 - y2; y2 = y1; y1 = y; e *= k; } } }
    else { [b, x] = buf(R * .35); let p = 0, h = 0; for (let i = 0; i < x.length; i++) { const t = i / R, w = r() * 2 - 1; p += .35 * (w - p); if (v === 's') { h = w - p; x[i] = h * Math.min(1, t / .012) * Math.exp(-t * 38); } else if (v === 't') x[i] = Math.sin(2 * Math.PI * 410 * t) * Math.exp(-t * 60) + Math.sin(2 * Math.PI * 655 * t) * .5 * Math.exp(-t * 75) + (w - p) * .5 * Math.exp(-t * 90); else { const lo = v === 'k' ? 48 : 82; x[i] = Math.sin(2 * Math.PI * (lo * t + (v === 'k' ? 2.2 : 1.3) * (1 - Math.exp(-t * 28)))) * Math.exp(-t * (v === 'k' ? 15 : 19)) + p * .25 * Math.exp(-t * 130); } } }
    let mx = 0; const N = x.length, E = R * .05; for (let i = 0; i < N; i++) mx = Math.max(mx, Math.abs(x[i])); for (let i = 0; i < N; i++) x[i] *= (i < 40 ? i / 40 : 1) * (N - i < E ? (N - i) / E : 1) / mx;
    B.set(k, o = { b, f: f0, v: S?.g || D?.g || 1 }); return o;
  },
  to(g, pan) { const a = Sound.ac; if (a.createStereoPanner && pan) { const p = a.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(Sound.mus); } else g.connect(Sound.mus); },
  voice(v, m, s, d, vol, pan) {
    const a = Sound.ac, g = a.createGain(), G = g.gain, f = 440 * 2 ** ((m - 69) / 12), W = WIND[v]; Sound.to(g, pan);
    if (W) {
      vol *= W.g; const l = a.createOscillator(), z = a.createGain(), up = Math.min(W.up, d / 3); l.frequency.value = W.vr; z.gain.setValueAtTime(0, s); z.gain.linearRampToValueAtTime(W.vd, s + Math.min(.5, d)); l.connect(z);
      for (const c of W.det) { const o = a.createOscillator(); o.setPeriodicWave(Sound.wave(v)); o.frequency.value = f; o.detune.value = c; z.connect(o.detune); o.connect(g); o.start(s); o.stop(s + d + .3); }
      G.setValueAtTime(0, s); G.linearRampToValueAtTime(vol, s + up); G.setTargetAtTime(vol * .75, s + up, .4); G.setTargetAtTime(0, s + d * .92, .06); l.start(s); l.stop(s + d + .3); return;
    }
    const o = Sound.smp(v, m), n = v === 'mando' && d > .5 ? Math.min(12, d / .11 | 0) : 1; vol *= o.v; G.setValueAtTime(vol, s); if (STR[v] || v === 'bas') G.setTargetAtTime(0, s + Math.max(d, .25), .12);
    // Mandolin uzun notaları titretir
    for (let i = 0; i < n; i++) { const b = a.createBufferSource(), u = a.createGain(), t = s + i * .11; b.buffer = o.b; b.playbackRate.value = m ? f / o.f : 1; u.gain.setValueAtTime(i ? .35 + .2 * Math.sin(Math.PI * i / n) : 1, t); if (i < n - 1) u.gain.setTargetAtTime(0, t + .1, .03); b.connect(u).connect(g); b.start(t); b.stop(t + Math.min(o.b.duration * 1.3, d + 1.2)); }
  },
  wv: {}, wave(v) { const W = WIND[v].h; return Sound.wv[v] ||= Sound.ac.createPeriodicWave(new Float32Array(W.length + 1), new Float32Array([0, ...W])); },
  // Yaylı zemini: her ses iki hafif akortsuz, tizleri yumuşatılmış testere dişi; ölçüler birbirine karışarak bağlanır
  pad(m, s, d, vol, pan) { const a = Sound.ac, g = a.createGain(), f = 440 * 2 ** ((m - 69) / 12), x = Math.min(1.2, d * .35); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(vol, s + x); g.gain.setValueAtTime(vol, s + d); g.gain.linearRampToValueAtTime(0, s + d + x); Sound.to(g, pan); for (const c of [-7, 6]) { const o = a.createOscillator(); o.setPeriodicWave(Sound.wave('yayli')); o.frequency.value = f; o.detune.value = c; o.connect(g); o.start(s); o.stop(s + d + x + .05); } },
  // Süzülmüş gürültüden yağmur, dalga ve rüzgâr
  ambient(k) {
    const a = Sound.ac, N = a.sampleRate * 6, b = a.createBuffer(1, N, a.sampleRate), x = b.getChannelData(0); let p = 0; for (let i = 0; i < N; i++) { p = k === 'rain' ? Math.random() * 2 - 1 : p * .97 + (Math.random() * 2 - 1) * .03; x[i] = p; } for (let i = 0; i < 4000; i++) x[i] = x[i] * i / 4000 + x[N - 4000 + i] * (1 - i / 4000);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), l = a.createOscillator(), m = a.createGain(), v = { rain: .012, wave: .16, wind: .1 }[k]; s.buffer = b; s.loop = true; f.type = k === 'rain' ? 'highpass' : 'lowpass'; f.frequency.value = { rain: 1800, wave: 700, wind: 420 }[k]; g.gain.value = v; l.frequency.value = k === 'wave' ? .11 : .07; m.gain.value = v * (k === 'rain' ? .2 : .7); l.connect(m).connect(g.gain); s.connect(f).connect(g).connect(Sound.mus); s.start(); l.start(); Sound.loop = [s, l];
  },
  stopMusic() { clearInterval(Sound.timer); clearTimeout(Sound.first); Sound.timer = 0; Sound.playing = ''; const m = Sound.mus, a = Sound.ac, L = Sound.loop; Sound.loop = null; if (m && a) { m.gain.cancelScheduledValues(a.currentTime); m.gain.setTargetAtTime(0, a.currentTime, .25); setTimeout(() => { L?.forEach(x => { try { x.stop(); } catch {} }); m.disconnect(); }, 1500); } },
  buzz(p) { if (store.S.set.vib && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate?.(p); } catch {} },
};
