// Oyunun bütün ayarlanabilir sayıları burada. Kodun başka yerinde sabit puan/altın/hamle yok.
const CFG = {
  score: {
    links: [0, 100, 250, 450, 700],   // tek hamlede 1, 2, 3, 4+ yeni bağlantı
    comboMax: 5,                      // en büyük çarpan
    complete: 1000,
    clean: 500,                       // altınla devam etmeden bitirme
    perMoveLeft: 100,
    perSecond: 5,                     // kalan her saniye
  },
  // Bölümlerin tahta boyu, sırayla. Türkiye 3×3 ile başlar, 5×5'e kadar yavaşça çıkar; büyük tahtadan sonra küçüğü dinlendirir.
  // Yunanistan'a 50 bölüm oynamış oyuncu gelir: orta zorlukla başlar, 3×3 yoktur, sonlara doğru dört 6×6 vardır (yalnızca düz alanı az fotoğraflarda; çok gökyüzü olan 6×6'da parçalar birbirinin aynısı olur).
  sizes: { tr: '3334443444' + '4543454354' + '4543545435' + '5453545545' + '5545355455', gr: '4454545455' + '4555455565' + '565656', it: '4454545545' + '5554555554' + '5555655556' + '5565565556' + '5565656556' },
  // İtalya'ya 76 bölüm oynamış oyuncu gelir: 4×4 yalnızca ilk 20'de dinlendirir, 25. bölümden sonra 6×6'lar sıklaşır.
  size: (no, c = 'tr') => +(CFG.sizes[c] || CFG.sizes.gr)[no - 1],
  // Zorluk basamağı (l.r): hamle hakkı, süre ve kolaylıklar bölüm numarasına değil buna bakar. Yunanistan, Türkiye'nin 30. bölümünün zorluğunda başlar, finalini geçer. İtalya 38'den başlar, aynı tavana daha büyük tahtalarla varır.
  rank: (no, c = 'tr') => c === 'tr' ? no : c === 'it' ? 38 + no * 22 / 50 : 30 + no * 30 / CFG.sizes.gr.length,
  was: no => no <= 5 ? 3 : no <= 14 ? 4 : no <= 35 ? 5 : 6,      // V5.1 öncesi boylar: eski rekorlar ve eski meydan okuma bağlantıları için
  gentle: 10,                         // bu basamağa kadar hak bol, süre isteğe bağlı, fotoğraflar sade, özel kural yok
  ease: no => no <= 10 ? .6 : no <= 20 ? .3 : 0,      // puana çevrilmeyen ek hamle payı
  // Hamle hakkı = çözücünün bulduğu çözüm uzunluğu × katsayı. Tahta boyuna bağlıdır, ilerledikçe yavaşça sıkılaşır; 10'un katları biraz zordur.
  // zor: görselin kendi zorluğu (content.js ZOR, 0-9). Parçaları birbirine benzeyen görselde hak artar.
  moveFactor: (no, zor = 0, n = CFG.size(no)) => no <= CFG.gentle ? 3 : { 3: 3, 4: 2.6, 5: 2.35, 6: 2.32 }[n] - no / 50 * .5 - (no % 10 ? 0 : .06) + zor / 9 * .15,
  // Tahtanın ne kadarı hazır birleşmiş başlar, 5'lik yüzde. İlerledikçe azalır.
  warm: no => no <= 3 ? 3 : no <= 10 ? 2 : 0,
  warmMax: { pct: .25, grup: 3 },      // hazır başlangıcın üst sınırı: bağlantı payı ve birleşik parça sayısı
  // Aynı bölümde üst üste bu kadar kaybedince yeni denemede ek hamle ve süre (oran). Karşılıksızdır, puana çevrilmez.
  help: { from: 2, step: .1, max: .3, least: 3 },
  // Bölümlerde artık zorluk seçilmez (hep 1). 0 ve 2 yalnızca V5.1'de yarım kalan oyunlar için durur. ease: puana çevrilmeyen ek hamle, mv: hamle hakkı çarpanı (cap: en çok bu katsayı), tm: süre çarpanı (0 = süresiz)
  zorluk: [
    { name: 'Kolay', d: 'Süre yok, kısmen hazır', ease: .6, mv: 1, tm: 0, gold: 1 },
    { name: 'Orta', d: 'Dengeli hamle ve süre', ease: 0, mv: 1, tm: 1, gold: 1 },
    { name: 'Zor', d: 'Az hamle, kısa süre, 1,5 kat altın', ease: 0, mv: .88, cap: 2, tm: .75, gold: 1.5 },
  ],
  // Süre (saniye). Yalnızca oynarken akar: pencere açıkken, resim gösterilirken ve sekme arkadayken durur.
  time: (no, n = CFG.size(no)) => Math.round({ 3: 180, 4: 240, 5: 360, 6: 540 }[n] * (1 - no / 500) / 5) * 5,
  timeLow: 15,                        // son bu kadar saniyede uyarı
  goOn: { price: [90, 150, 240], moves: 5, time: 30 },   // price: aynı oyunda 1., 2., 3. ve sonraki devam; yeniden başlayınca başa döner. elenince altınla devam: hamle bittiyse hamle, süre bittiyse saniye
  star3: par => Math.ceil(par * 1.25) + 1,      // bu kadar hamle veya altı: 3 yıldız
  star2: (par, budget) => Math.ceil((CFG.star3(par) + budget) / 2),
  previewMs: 3000,
  tutorialLevels: 3,
  // Kombo enerjisi: iki doğru birleşme arasındaki süre (saniye), tahta boyuna göre. Bölüm süresinden bağımsızdır; dolunca kombo sıfırlanır.
  comboTime: { 3: 5, 4: 7, 5: 9, 6: 12, big: 15 },
  comboFor: n => CFG.comboTime[Math.max(3, n)] ?? CFG.comboTime.big,
  // Enerji çubuğunun rengi: [kalan oran, renk]. Aradaki renkler yumuşakça karışır. 60-100 yeşil, 25-60 sarı, 1-25 mercan ve kırmızı
  energy: [[.64, '#3fd04a'], [.56, '#ffd325'], [.32, '#ffc21a'], [.22, '#ff7845'], [.1, '#ff3d58']],
  energyLow: 2,                       // son bu kadar saniyede çubuk hafifçe titrer
  // Kombo kademeleri: rakamın rengi ve efektin gücü. Puan çarpanından bağımsızdır: çarpan comboMax'ta durur, kombo büyümeye devam eder.
  // 1 turkuaz · 2 altın · 3 turuncu ve altın · 4 mor ve pembe · 5 altın, mor, turkuaz · 6 çok renkli · 7 özel renk geçişi
  combos: [1, 4, 6, 9, 13, 20, 30].map((from, i) => ({ from, k: i + 1 })),
  tier: n => { let t = null; for (const c of CFG.combos) if (n >= c.from) t = c; return t; },
  // Kutlama yazıları. s: büyük kutlamanın ses basamağı (yoksa yalnızca yazı çıkar), vib: titreşim deseni. 30'dan sonra her 10 komboda sonuncusu yinelenir
  cheers: [
    { at: 3, t: 'Güzel!' },
    { at: 5, t: 'Harika!', s: 2, vib: [30, 30, 40] },
    { at: 8, t: 'Muhteşem!' },
    { at: 10, t: 'İnanılmaz!', s: 3, vib: [40, 40, 60] },
    { at: 15, t: 'Efsanevi!', s: 4, vib: [50, 40, 50, 40, 90] },
    { at: 20, t: 'Globix Ustası!', s: 5, vib: [60, 40, 60, 40, 110] },
    { at: 30, t: 'Kusursuz Seri!', s: 6, vib: [70, 40, 70, 40, 130] },
  ],
  cheer: n => CFG.cheers.find(c => c.at === n) || (n > 30 && n % 10 === 0 ? CFG.cheers[CFG.cheers.length - 1] : null),
  // Puan rengi: [alt sınır, renk sınıfı]. Yalnızca görünüştür, lig ya da ödül anlamı taşımaz.
  tints: [[1000000, 5], [500000, 4], [100000, 3], [10000, 2], [1000, 1], [0, 0]],
  tint: n => 'tn' + CFG.tints.find(t => (n || 0) >= t[0])[1],
  gold: { start: 250, base: 15, perStar: 15, firstClear: 25, replay: 0.4, record: 10 },
  jokerGold: { hint: 40, peek: 20, magnet: 80, undo: 30, extra: 60 },   // V5.4'te kalkan jokerler: eski kayıtta kalanlar bu altına çevrilir
  // Şehirleri canlandırma: fiyat = (base + sıra × step + ülke × land) × mul[kademe]. Her kademe günde rent altın getirir, en çok keep gün birikir.
  city: { gift: 'tr-3', base: 80, step: 10, land: 60, mul: [1, 2, 3.5], rent: 2, keep: 3 },
  // Meydan okuma bağlantısının açılacağı adres. Oyun kendi sitende açıkken bu değil, sitenin adresi kullanılır.
  page: 'https://ceydanursengelen99-stack.github.io/kayd-rmal-yapboz-oyunu/puzzle-atlas/',
  chal: { gold: 20, perDay: 5, keep: 40 },    // ilk kez biten meydan okumanın altını, günde en çok kaç kez, saklanan kayıt
  login: [25, 35, 50, 60, 75, 100, 200],        // 7 günlük giriş ödülü (altın)
  endless: {
    size: s => s <= 3 ? 3 : s <= 7 ? 4 : s <= 12 ? 5 : s <= 20 ? 6 : s % 3 ? 6 : 5,   // 21'den sonra her üçüncüsü soluklanma tahtası
    moveBonus: 40, secBonus: 5,                 // biten her görselde kalan hamle ve saniye başına puan (satın alınanlar sayılmaz)
    startFactor: 2.2,
    gain: stage => Math.max(1, 1.5 - stage * 0.05), // yeni görselin çözümü × bu = kazanılan hamle
    carry: par => Math.ceil(par * .5) + 3,             // önceki görselden en çok bu kadar hamle devreder
    startTime: 100, timeGain: { 3: 40, 4: 75, 5: 130, 6: 215 },
    timeCarry: 60,                              // devreden en çok süre (sn)
    giftCap: 1,                                 // görsel başına en çok kombo hediyesi
    gold: n => Math.min(120, n * 6),            // biten görsel başına altın, oyun başına en çok 120
    comboGift: 1,                               // 5'li komboda ek hamle
    previewMs: 1800,
  },
  // Arkadaşla yarış: parça sayısına göre hamle katsayısı ve süre
  // Kolay düello: 3×3 ve sade fotoğraflı 5×5; en çok 3 parça hazır birleşik (warmMax). time: saniye, warm: 5'lik yüzde
  duelEasy: { 3: { time: 120, warm: 3 }, 5: { time: 330, warm: 2 } },
  duel: { 3: { factor: 2.4, time: 120 }, 4: { factor: 1.9, time: 150 }, 5: { factor: 1.7, time: 240 }, 6: { factor: 1.6, time: 360 } }, duelPerSecond: 10,
  // Günün Resmi: 16 parça, herkeste aynı, rahat hamle payı. from: bağlantıyla açılabilen ilk gün
  daily: { size: 4, factor: 2, time: 180, previewMs: 2200, from: '2026-12-26', perSecond: 10, gold: 50, streakGold: 5, streakMax: 10 },
  // Menüyü sade tutmak için şimdilik gizli modlar. Birini açmak için adını buradan silmek yeter: menü, görevler, lig,
  // pasaport ve harita kendiliğinden uyar. Adlar: daily (Günün Resmi), tour (Hafta Sonu Turnuvası), events (Etkinlikler), marathon
  kapali: ['tour', 'events'],
  maratonAt: 20,                                // Aylık Maraton bu kadar bölüm bitince açılır
  lockIdle: 4,                                  // kilitli bulmacada bu kadar sonuçsuz hamleden sonra bir kilit kendiliğinden açılır
  // Günlük yarış ve turnuva puanı: tamamlanma + kalan hamle + kalan süre
  race: { done: 5000, perMove: 100, perSecond: 10 },
  cineMs: 2600,                                 // biten görselin sinematik gösterimi
  countryGold: c => Math.round(c.total * 3.4) * 10,          // ülke tamamlama ödülü: bölüm başına 34 altın (50 bölüm: 1.700)
};
