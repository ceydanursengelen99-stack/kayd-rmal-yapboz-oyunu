// Oyunun bütün ayarlanabilir sayıları burada. Kodun başka yerinde sabit puan/altın/hamle yok.
const CFG = {
  score: {
    links: [0, 100, 250, 450, 700],   // tek hamlede 1, 2, 3, 4+ yeni bağlantı
    comboMax: 5,                      // en büyük çarpan
    complete: 1000,
    clean: 500,                       // joker kullanmadan bitirme
    perMoveLeft: 100,
    perSecond: 5,                     // kalan her saniye
  },
  // Hamle hakkı = çözücünün bulduğu çözüm uzunluğu × katsayı
  moveFactor: no => no <= 2 ? 3 : no <= 5 ? 2.6 : no <= 10 ? 2.1 : no <= 14 ? 1.9 : no <= 19 ? 1.7 : no <= 35 ? 1.6 : 1.5,
  // Süre (saniye). Yalnızca oynarken akar: pencere açıkken, resim gösterilirken ve sekme arkadayken durur.
  // Her yeni tahta boyunda süre önce bollaşır, sonra yavaşça kısalır.
  time: no => no <= 5 ? 180 : no <= 10 ? 240 : no <= 14 ? 210 : no <= 17 ? 360 : no <= 20 ? 330 : no <= 27 ? 310 : no <= 35 ? 290 : no <= 40 ? 480 : no <= 45 ? 450 : 420,
  easyLevels: 5,                      // bu bölümlerde süre isteğe bağlıdır (Ayarlar ya da saate dokunma)
  timeLow: 15,                        // son bu kadar saniyede uyarı
  extraTime: 30, extraTimePrice: 60,   // aynı altınla, hamle bitince extraMoves kadar hamle
  star3: par => Math.ceil(par * 1.25) + 1,      // bu kadar hamle veya altı: 3 yıldız
  star2: (par, budget) => Math.ceil((CFG.star3(par) + budget) / 2),
  extraMoves: 5,
  previewMs: 3000,
  peekMs: 5000,
  tutorialLevels: 3,
  quakeFrom: 4,                       // bu çarpandan başlayarak telefon ve ekran sarsılır
  gold: { start: 250, base: 15, perStar: 15, firstClear: 25, replay: 0.4, record: 10 },
  jokers: {
    hint:   { start: 3, price: 40 },
    peek:   { start: 3, price: 20 },
    magnet: { start: 2, price: 80 },
    undo:   { start: 3, price: 30 },
    extra:  { start: 1, price: 60 },
  },
  login: [25, 35, 50, 60, 75, 100, 200],        // 7 günlük giriş ödülü (altın)
  endless: {
    size: stage => stage <= 2 ? 3 : stage <= 6 ? 4 : 5,
    startFactor: 2.2,
    gain: stage => Math.max(1, 1.5 - stage * 0.05), // yeni görselin çözümü × bu = kazanılan hamle
    carry: par => Math.ceil(par * .5) + 3,             // önceki görselden en çok bu kadar hamle devreder
    startTime: 100, timeGain: { 3: 40, 4: 75, 5: 130 },
    timeCarry: 60,                              // devreden en çok süre (sn)
    giftCap: 1,                                 // görsel başına en çok kombo hediyesi
    comboGift: 1,                               // 5'li komboda ek hamle
    previewMs: 1800,
  },
  // Arkadaşla yarış: parça sayısına göre hamle katsayısı ve süre
  duel: { 4: { factor: 1.9, time: 150 }, 5: { factor: 1.7, time: 240 }, 6: { factor: 1.6, time: 360 } }, duelPerSecond: 10,
  daily: { size: 6, factor: 1.35, time: 240, previewMs: 1500, perSecond: 10, gold: 50, streakGold: 5, streakMax: 10 },
  lockIdle: 4,                                  // kilitli bulmacada bu kadar sonuçsuz hamleden sonra bir kilit kendiliğinden açılır
  // Günlük yarış ve turnuva puanı: tamamlanma + kalan hamle + kalan süre
  race: { done: 5000, perMove: 100, perSecond: 10 },
  cineMs: 2600,                                 // biten görselin sinematik gösterimi
  countryGold: 1000, countryJokers: 3,          // ülke tamamlama ödülü
};
