# Test ve düzeltme listesi (23 Aralık 2026)

Denemeler masaüstü Chromium’da, telefon ekranı boyutunda ve gerçek fare/dokunma olaylarıyla yapıldı.

## Bulunan ve düzeltilen hatalar

| # | Hata | Neden | Düzeltme |
|---|---|---|---|
| 1 | “Kopyalandı” yazıyor, pano boş | Tarayıcının “oldu” yanıtına güveniliyordu | Kod, seçilebilir bir pencerede açılıyor. İki yolla kopyalanıyor, izin varsa pano okunup doğrulanıyor. Doğrulanamıyorsa öyle yazıyor |
| 2 | Aynı düello iki sekmede iki sonuç verdi | Her sekme kendi belleğindeki oyunu bitiriyordu | Oyunu tek sekme yürütüyor, öteki duruyor. Biten düello ikinci kez sonuçlanmıyor |
| 3 | İkinci sekme fazladan deneyim puanı veriyordu | Sonuç tekrar işleniyordu | İlk sonuç geçerli, tekrarında ödül yok |
| 4 | Eski sekme yeni kaydın üzerine yazabiliyordu | Bütün kayıt tek parça yazılıyordu | Yazmadan önce diskteki kayıt okunup iki sekmenin değişikliği birleştiriliyor |
| 5 | Aynı ödül iki sekmeden alınabilirdi | Ödül eski kayda bakılarak veriliyordu | Her ödülden önce en yeni kayıt alınıyor |
| 6 | Sayfa güncellenirken eski anlık görüntü yeni kaydın yerine geçebilirdi | Anlık görüntü diskten önce geliyordu | Önce disk okunuyor |
| 7 | Yenilemede son 4 saniyelik süre kaybolabiliyordu | Süre 4 saniyede bir yazılıyordu | Sayfa kapanırken de yazılıyor |
| 8 | Düello kimliğinin rastgele kısmı kısaydı | 1.296 olasılık | Zaman ve 40 bit rastgele sayı |
| 9 | Üç kişi arasında yanıt kodları karışabiliyordu | Kodda alıcı yoktu | Yanıt kodu kime ait olduğunu taşıyor |
| 10 | Değiştirilmiş skor kodu kabul ediliyordu | Yalnızca yazım denetleniyordu | Puan; hamle, süre ve kuralla tutarlı değilse reddediliyor |
| 11 | Bozuk bir düello kaydı sayfayı çökertebilirdi | Alan denetimi yoktu | Bozuk kayıt açılışta ayıklanıyor |

1 ve 2 numaraları gerçek kullanıcı testi bildirdi. Diğerleri inceleme sırasında bulundu.

## Düello sayfası
- Dört ayrı liste: bekleyen davetler, kabul edilenler, sonuç bekleyenler, tamamlananlar.
- Kod; görseli, dizilimi, hamle hakkını ve süreyi taşıyor. İki tarafta birebir aynı olduğu denendi.
- Sonuçta iki oyuncunun puanı, süresi, hamlesi, tamamlama yüzdesi ve kazanan yan yana.
- Rövanş, aynı arkadaşa yeni kimlikli bir düello açıyor. Eski kodlar hâlâ geçerli.

## Mod denemeleri

| Mod | Görsel gelmezse | Süre | Yenileme | Ödül bir kez | İki sekme |
|---|---|---|---|---|---|
| Dünya keşfi | geçti | geçti | geçti | geçti | geçti |
| Günlük yarış | geçti | geçti | geçti | geçti | geçti |
| Aylık maraton | geçti | geçti | geçti | geçti | geçti |
| Zen | geçti | geçti | geçti | geçti* | geçti |
| Düello | geçti | geçti | geçti | geçti | geçti |

*Zen’de her yeni bitiriş bilerek 3 altın verir; ilk bitirme ödülü bir kezdir.

## Aylık maraton
- Aralık 2026’nın 50 etabının tamamı arayüzden tek tek oynanıp bitirildi.
- 24 ayın 1.200 etabı hamle hakkı içinde çözüldü.
- 27 mekanik birleşimi 600 oyunda 17.872 rastgele işlemle zorlandı: kilitli parça oynamadı, ters ya da eksik parça bağlanmadı, parça kaybolmadı, her tahta sonunda bitirilebildi.

## Denenmeyenler
- Gerçek Android ve iPhone, Safari ve Firefox.
- Yayındaki sayfada pano. İzinsiz bir çerçeve taklit edildi: kod görünüyor ve yanlış “kopyalandı” yazmıyor.
- Ses ve titreşim, gerçek çevrimiçi sunucu.

Tekrar çalıştırma: `node tools/test-kararli.js sekme` (ayrıca `kayit`, `pano`, `liste`, `mod`) ve `node tools/test-modes.js karma`.

## Yeni görünüm (23 Aralık 2026)
- `tools/run-all.sh` grupları yeni görünümle yeniden çalıştırıldı. `test-tema.js` eklendi: ek süre düğmesi, yazı karşıtlığı, yana taşma.
- Bulunup düzeltilen: sonuç ekranındaki büyük düğme sürekli büyüyüp küçülüyordu, artık yalnızca parlıyor.
- Görsel kesim testi eskiydi (Yunanistan eklenmeden önceki akış). Yenilendi: 130 görsel doğru bölümde. 3.588 parçadan 3'ünde sütun dokusu yüzünden 3-4 piksellik ölçüm oynaması var.
- Düello testi bilgisayar çok yüklüyken bir kez kaldı, tek başına üç kez geçti.
- Denenmeyen: gerçek telefon, Safari, Firefox, çevrimiçi sunucu testleri.
- Yeni görünüm kısa ekranlarda ve dik tablette tahtayı küçültmüştü (768×1024'te 744 → 656 piksel). Düzeltildi; 16 ekran boyutunda eskisinden küçük değil. `test-tema.js` bunu ve titreşim/animasyon ayarlarını denetliyor.
- İşlemci 4 kat yavaşlatılmışken yedi ekranda saniyede 60 kare ölçüldü (masaüstü Chromium).
- Ana menü, harita ve bulmaca ekranı ikinci kez elden geçti: pul, kart etiketleri, dağ/orman/çöl çizimli harita, bulutlar, Eyfel simgesi, bilgi paneli hizası. Harita yakınlaştırılıp sürüklenirken, işlemci 4 kat yavaşken saniyede 44 kare.

## Premium kalite güncellemesi (23 Aralık 2026)
Bütün denemeler masaüstü Chromium'da, telefon/tablet boyutu taklit edilerek yapıldı.

| # | Test | Sonuç |
|---|---|---|
| 1 | Ana menü ve bütün ekranlardaki düğmeler | geçti |
| 2 | 50 Türkiye bölümünün başlangıç verisi | geçti |
| 3 | Çözülebilirlik: 50 bölüm (3'er dizilim), maraton, turnuva, günlük, etkinlik | geçti |
| 4 | Süre ve hamle | geçti |
| 5 | Kombo ve puan | geçti |
| 6 | İpucu ve jokerler | geçti |
| 7 | Kazanma, kaybetme | geçti |
| 8 | Ülke kilidi, yeniden açılınca kalması | geçti |
| 9 | Günlük yenileme, 4 saat dilimi, telefon saatini değiştirme | geçti |
| 10 | 50 maraton etabı | geçti |
| 11 | 7 mekanik ve birleşimleri | geçti |
| 12 | Zen | geçti |
| 13 | Sonsuz | geçti |
| 14 | İki ayrı tarayıcı oturumuyla düello | geçti |
| 15 | Haftalık lig geçti; çevrimiçi sıralama | test edilemedi (sunucu yok) |
| 16 | Görevler | geçti |
| 17 | Ödüllerin bir kez verilmesi | geçti |
| 18 | Pasaport ve koleksiyon | geçti |
| 19 | Kayıt korunması, bozuk kayıt | geçti |
| 20 | Görsel yüklenmemesi | geçti |
| 21 | Ses düzeyi ve ayarları geçti; kulakla dinleme | test edilemedi |
| 22 | 320, 375, 390, 430, 768, 1024, 1440 piksel | geçti (gerçek telefon, Safari, Firefox test edilemedi) |
| 23 | Yenileme, yarım oyun | geçti |
| 24 | Hız ve bellek (işlemci 4 kat yavaş) | geçti; gerçek telefonda ölçülmedi |
| 25 | Konsol hatası | geçti |

- Kesim ölçümü 3.588 parçanın 3'ünde "kaldı" yazıyor (Akropolis Müzesi, Attalos Stoası): 3-4/720 piksel, tekrar eden sütun dokusunun ölçümü şaşırtması.
- Düello testi arkadaşın hep daha yavaş olacağını varsayıyordu, yoğun bilgisayarda kalıyordu; bekleme rakibin süresine bağlandı. Üç uzun düğme testi 16. gruba bölündü.
- Örnek puan: 700 bağlantı + 1.000 tamamlama + 500 yardımsız + 6 hamle × 100 + 20 saniye × 5 = 2.900. Satın alınan hamle ve süre puana çevrilmez.

### Ekonomi
| Kaynak | Altın |
|---|---|
| Bölüm, ilk bitiriş, 2 yıldız | 70 |
| Aynı bölümün tekrarı | 18 |
| 50 bölüm + 5 durak + ülke ödülü | 3.500 + 1.000 + 1.000 = 5.500 |
| 7 günlük giriş | 545 |

İpucu 40, bakma 20, mıknatıs 80, geri al 30, ek hamle 60. Bir bölüm yaklaşık bir jokeri karşılıyor. Gerçek parayla satış yok.
Sonsuz mod benzetimi: hamlelerinin %30'u boşa giden oyuncu ortanca 9 görsel, %15'i boşa giden 15 görsel tamamlıyor.

### Sunucu isteyenler
Çevrimiçi sıralama ve lig, cihazlar arası kayıt, canlı düello, hileye karşı sunucu denetimi. Bugünkü kayıt ve düello kodu cihazda üretildiği için kararlı biri değiştirebilir.

## Ekrana sığma, sarsıntı ve öğretici (23 Aralık 2026)
- Ana menü ve bölüm sonu penceresi 9 ekran boyutunda (320×568 – 1366×650) kaydırmadan sığıyor: `node tools/test-kalite.js sigma`. Bölüm yolu, albüm gibi uzun listeler kayar, kaydırma çubuğu görünmez.
- ×4 ve ×5 komboda telefon titrer, ekran sarsılır. Titreşim ve animasyon ayarlarına uyar. iPhone tarayıcısı titreşimi desteklemediği için orada yalnızca ekran sarsılır. Gerçek telefonda denenmedi.
- İlk bölümde 6 adımlı öğretici; atlanabilir, Ayarlar'dan yeniden oynanır.

## GLOBIX V3.0 (23 Aralık 2026)
Bütün denemeler masaüstü Chromium'da, telefon/tablet boyutu taklit edilerek yapıldı. Gerçek telefon, Safari ve Firefox test edilemedi.

| # | Test | Sonuç |
|---|---|---|
| 1 | Eski kayıtlar | Geçti |
| 2 | Yeni ad eski kaydı bozmuyor (anahtar aynı) | Geçti |
| 3 | GLOBIX bütün ekranlarda | Geçti (16 ekran) |
| 4 | 50 Türkiye bölümü | Geçti, hepsi sürükleyerek bitirildi |
| 5 | Öğretici | Geçti |
| 6 | Ana menü referansa uygun | Geçti (gözle karşılaştırma) |
| 7 | Küre ana görsel | Geçti (390×844'te ekranın %40'ı) |
| 8 | Fotoğraf kalitesi | Geçti (gözle) |
| 9 | Simgeler aynı tarzda | Geçti (gözle); ok, çarpı, kilit gibi küçük işaretler çizgi simge |
| 10 | Düğme karşıtlığı | Düz zeminli yazılar geçti; renk geçişli düğmeler yalnızca gözle bakıldı |
| 11 | Mobil taşma | Geçti |
| 12 | Masaüstü boşluğu | Geçti (1024, 1366, 1440, 1920) |
| 13 | Menü düğmeleri | Geçti |
| 14 | Küre haritayı açıyor | Geçti |
| 15 | Harita yakınlaştırma ve sürükleme | Geçti |
| 16 | Yol, durakların ortasından geçiyor | Geçti |
| 17 | Ülke kilitleri | Geçti |
| 18 | Her 50 bölümde yeni ülke | Geçti (Türkiye → Yunanistan → İtalya kilidi). İtalya ve sonrasının bölümleri henüz yok |
| 19 | Kombo her yerde aynı | Geçti (oyun, kayıt, sonuç penceresi, kart) |
| 20 | Kombo kademeleri | Geçti |
| 21 | Bağı bozup yeniden kurarak puan | Geçti, puan gelmiyor |
| 22 | Sonsuz toplam korunuyor | Geçti |
| 23 | Saat görseli bekliyor | Geçti |
| 24 | Rekor kaydı | Geçti |
| 25 | Jokerli/jokersiz ayrımı | Geçti |
| 26 | Paylaşım kartı doğru | Geçti |
| 27 | 50 maraton etabı çözülebilir | Geçti |
| 28 | Günlük yarış herkeste aynı | Geçti |
| 29 | Zen baskısız | Geçti |
| 30 | İki oturumla düello | Geçti |
| 31 | Sunucu isteyenler gizli | Geçti |
| 32 | Ses ayarları | Geçti; sesin kendisi kulakla dinlenemedi |
| 33 | Azaltılmış hareket | Geçti |
| 34 | Ödüller bir kez | Geçti |
| 35 | Yenilemede kayıp yok | Geçti |
| 36 | Yüklenmeyen görsel | Geçti |
| 37 | Hızlı hamleler | Geçti |
| 38 | Konsol hatası | Geçti |
| 39 | Animasyon oyunu yavaşlatmıyor | Geçti (masaüstü); gerçek telefonda test edilemedi |
| 40 | İlerleme ekranlar arasında tutarlı | Geçti |

- Bilinen kalan: kesim ölçümü 3.588 parçanın 2'sinde "kaldı" yazıyor (Akropolis Müzesi, Knossos Sarayı). Kayma 3-6/720 piksel; tekrar eden dokuda ölçümün şaşırması olarak değerlendirildi, tek tek kanıtlanmadı.
- İki test kuyruğu birden çalışınca bölüm testleri 170 saniyelik sınırı aştı; tek başına çalıştırılınca hepsi geçti.
- Test sırasında bulunup düzeltilenler: arkadaştan yarış gelince alt menüde uyarı noktası yoktu (çevrimiçi kısım); 360 ve 1024 genişlikte mod düğmesi yazısı taşıyordu; sonsuz sonuç penceresinde kutular boşluk bırakıyordu; 320 genişlikte pasaport başlığı kesiliyordu.
- Çevrimiçi kod kapalı duruyor; yerel Firebase kopyasında 59 denetimin hepsi geçti. Gerçek sunucuda denenmedi.
- Sonsuz mod: hamlelerinin %15'i boşa giden oyuncu ortanca 14, %30'u boşa giden 9 görsel tamamlıyor. Renk eşikleri kusursuz oyunda 1., 2., 8., 20. ve 34. görselde; %40 boşa hamlede 1., 3., 12., 35. ve 64. görselde geçiliyor.
- Ana menü ilk açılışta yaklaşık 2,6 MB (sıkıştırmasız) indiriyor. İşlemci 4 kat yavaşken yerel sunucudan 2 saniyede açıldı; gerçek ağ hızı ölçülmedi.

## GLOBIX V4.0: yeni kimlik ve ülke haritası (23 Aralık 2026)
Denemeler masaüstü Chromium'da, telefon ve bilgisayar boyutlarıyla yapıldı. Tekrarlamak için: `node tools/test-harita.js`.

| # | Zorunlu test | Sonuç |
|---|---|---|
| 1 | Bölümler aşağıdan yukarıya | Geçti |
| 2 | 50 bölüm ve zorlukları korunuyor | Geçti (Türkiye 50, Yunanistan 50) |
| 3 | Eski ilerleme korunuyor | Geçti |
| 4 | Açılışta etkin bölüme odaklanma, bitince kameranın yukarı çıkması | Geçti |
| 5 | Bitmiş bölüm yeniden oynanıyor | Geçti |
| 6 | Kilitli bölüm açılmıyor | Geçti |
| 7 | Yol bütün durakların ortasından geçiyor | Geçti (8 ekran boyutu, en büyük sapma 1 piksel) |
| 8 | Bölge kartı doğru | Geçti |
| 9 | Yıldızlar kayıtla aynı | Geçti |
| 10 | Bölge ödülü bir kez | Geçti |
| 11 | 50. bölümden sonra yeni ülke | Geçti |
| 12 | Telefonda ve bilgisayarda hizalama | Geçti |
| 13 | Paneller durakları kapatmıyor | Geçti (320–1440 piksel ve yatay telefon) |
| 14 | Canlandırmalar kaydırmayı bozmuyor | Bilgisayarda geçti. Gerçek telefonda test edilemedi |
| 15 | Konsol hatası yok | Geçti |

### Eksik görseller
Manzaralar ücretli üretim kullanılmadan, Blender'da yazılan kendi 3B sahnelerimizle çizildi. Referanstaki el boyaması gerçekliğe ulaşmıyorlar. Daha iyi çizim gerektirenler: Kapadokya, Galata sokakları, Karadeniz yaylası ve çay bahçeleri, Mardin taş evleri, antik kentler, Pamukkale'nin su dokusu, Yunan adaları. Dosyalar `img/ulke/` içinde; aynı ölçüde yeni resim konursa kod değişmeden çalışır.

## GLOBIX V4.1: minyatür şehirler ve yeni dünya haritası (23 Aralık 2026)
Kredi harcanmadı; bütün şehirler Blender'da yazılan kendi 3B sahnelerimiz.

- Ülke haritasında Türkiye ve Yunanistan için 15'er adlı minyatür şehir var. Tabelaların durak, bölüm adı ve sandıkla çakışmadığı iki ülkede, 8 ekran boyutunda ölçüldü (`node tools/test-harita.js 16`).
- Dünya haritasında 8 ülkenin minyatürü var. Avrupa'daki 7 ülke açılışta ekranda (`node tools/test-harita.js 17`). Japonya için "bütün rota" düğmesi gerekiyor.
- Testin bulduğu ve düzeltilen kusurlar: dört şehir tabelası telefonda sandığın üstüne biniyordu; yatay telefonda dünya haritası okunmayacak kadar dardı; 320 genişlikte ad etiketi düğmenin altında kalıyordu.
- Şehirler gerçek yerlerinde değil, bölüm yolunun boşluklarında duruyor. Yapılar sadeleştirilmiş minyatürlerdir, birebir ölçekli değildir.
- Gerçek telefonda, Safari ve Firefox'ta denenmedi.
- Bütün test grupları (1-18) ve altı oyuncu denemesi çalıştırıldı. Günlük yarışta süre testi, başka testlerle aynı anda koşarken 0,92 saniye saptı; tek başına koşunca geçti. Kesim ölçümü yine birkaç Yunanistan görselinde 3-4 piksel kayma yazdı (bilinen durum, bu güncelleme o görsellere dokunmadı).

## Zorluk düzeltmesi (V4.2)

- Sorun: hamle hakkı tahta boyuyla basamak basamak daralıyordu. 15, 20 ve 36. bölümlerde zorluk birden sıçrıyordu.
- Yeni eğri dalgalıdır: her tahta boyu rahat başlar, 10'un katları biraz zordur, hemen sonrası soluklanma bölümüdür. Parçaları birbirine benzeyen görselde hak biraz artar. 11. bölümden sonra süreler de uzadı.
- Aynı bölümde üst üste iki kez kaybeden, yeni denemede karşılıksız ek hamle ve süre alır (en az 3 hamle; %10, %20, en çok %30). Oyun "yardımlı" sayılmaz, destekten artan hamle ve süre puana dönmez.
- `tools/sim-zorluk.js`, hamlelerinin %40'ı boşa giden bir oyuncunun Türkiye bölümlerini ilk denemede bitirme payını hesaplar: 15-35. bölümler ortalama %55'ten %89'a, 36-50. bölümler %27'den %86'ya çıktı. En zor bölüm %74. Bu bir hesaptır, gerçek oyuncu verisi değildir; süre baskısını içermez.
- `tools/test-zorluk.js` desteği gerçek oyunda dener.
- Bölüm sırası, tahta boyları, kayıtlar, puan ve altın kuralları değişmedi. Yarım kalmış oyunlar eski haklarıyla sürer. Günlük yarış, maraton, düello ve sonsuz mod etkilenmedi.
- 1-19. gruplar ve altı oyuncu denemesi çalıştırıldı. "7 günlük seri" testi, Türkiye'de gece yarısı ile 03.00 arasında yanlış günü kullandığı için kalıyordu; testin tarihi düzeltildi, oyunda hata yoktu. Harita kaydırma hızı ölçümü başka testlerle aynı anda koşunca kaldı, tek başına geçti. Bilinen 4 piksellik kesim farkı (gr-46) sürüyor.

## Arkadaş denemesinden gelen yorum (V4.3)

| Yorum | Neden | Düzeltme |
|---|---|---|
| İpucu yanlış veriyor, son iki parçada başka taşları gösteriyor | Yanlış duran bir parça ile yerinde duran komşusu parlıyordu. 6×6'da son iki parça yanlışken 630 durumun 595'inde böyleydi | Taşınacak parça parlıyor, gideceği yer çerçeveleniyor, parmak yolu gösteriyor. Büyük grup yerine kolay hamle yeğleniyor. Mıknatıs ve çözücü aynı kaldı |
| Menü karışık, renkler gereksiz canlı | Beş ayrı renkte beş büyük düğme, desenli zemin | Sakin mavi zemin, tek belirgin "Oyna" düğmesi, öteki dört mod aynı renkte. Rekor yokken rekor kutusu çıkmıyor. Oyundaki jokerler de tek renk |
| Çok foto duruyor, taş gibi ve kaydırmalı olsun | Parçalar düz kesilmiş fotoğraftı | Parçaların altından taş kenarı görünüyor. Sürüklerken öteki parçalar o anda yer açıyor. Kısa ve hızlı kaydırış parçayı bir kare itiyor |

- `tools/test-ipucu.js` bütün son iki parça durumlarını (1.086) ve yalnız ipucuyla oynanan 672 oyunu dener. `tools/test-dokunus.js` kaydırmayı gerçek ekranda dener.
- Testler sırasında ikinci bir ipucu hatası bulundu: yaklaşık 1.200 oyunda bir ipucu aynı hamleler arasında dönüyordu. Artık yalnızca çözüme kalan yolu kısaltan hamle gösteriliyor, döngü olamaz.
- 1-20. gruplar ve altı oyuncu denemesi çalıştırıldı. Yatay telefonda "Aylık Maraton" yazısı taşıyordu, düzeltildi. Harita açılış canlandırması testi, başka testlerle aynı anda koşunca bir kez kaldı, tek başına geçti. Gerçek telefon, Safari ve Firefox denenmedi.

## V4.4 — Bölümlere yeni kurallar

Maratondaki kurallar artık Dünya Keşfi'nde de var (`js/modes.js` içinde `Special`). Türkiye ve Yunanistan'da 19'ar özel bölüm bulunur, arka arkaya iki özel bölüm gelmez.

| Kural | Türkiye'de ilk bölüm |
|---|---|
| Rotasyon | 7 |
| Kilitli Parçalar | 12 |
| Kayıp Parça | 17 |
| Hafıza | 21 |
| Kör Keşif | 29 |

- Her kural önce tek başına ve kolay bir görselde gelir. İlk seferinde elle denenen öğretici açılır, sonra adının yazdığı sarı etikete dokununca kısa anlatım açılır.
- İpucu, mıknatıs ve geri al jokerleri bu kuralları tanır. İpucu kilitli parçayı oynatmayan hamleyi, ters parçayı ya da doğru seçeneği gösterir.
- `tools/test-ozel.js`: 1.156 rastgele özel tahtanın hepsi yalnız ipucunu izleyerek bitti; en kötüsünde hamle hakkının %57'si harcandı.
- `tools/test-ozelui.js`: beş kural gerçek dokunuşla bitirildi, yenileyince kaldığı yerden sürdü; 7 ekran boyunda çakışma yok.
- Maraton ve etkinlik tahtaları önceki sürümle birebir aynı (142/142). Yarım kalmış eski bir bölüm kaydı kuralsız olarak sürer.
- Gerçek telefon, Safari ve Firefox denenmedi. Zorluğun oyuncuya nasıl geldiği gerçek oyuncularla ölçülmedi.
- 1-21. gruplar ve altı oyuncu denemesi çalıştırıldı. Kesim testinde 3.588 parçadan 4'ü (gr-21, gr-34, gr-46; ince çizgili, birbirine benzeyen parçalar) 720 pikselde 3-4 piksel kayık ölçülüyor. V4.3'te de aynı parçada aynı sonuç çıktı; bu sürümle gelmedi, gözle fark edilmiyor.

## V4.5 — Altının amacı

- **Şehirler** (`js/meta.js` içinde `City`, fiyatlar `CFG.city`): haritadaki 30 şehir, bulundukları bölüm bitince altınla üç kademede canlanır: ışıklar, şenlik, altın şehir. Türkiye'nin tamamı 14.660 altın tutar. İlk kademe 80 altınla başlar.
- **Şehir geliri:** her kademe günde 2 altın getirir. Ertesi gün başlar, en çok üç günlük birikir, haritadan toplanır. Saati ileri alıp geri çevirmek gelir vermez.
- **Taş Atölyesi** (`SKINS`): 8 taş görünümü. Fildişi baştan açık, altısı 250-2.000 altın, Altın taş bir ülkenin bütün şehirleri altın şehir olunca gelir. Oyunu kolaylaştırmaz. 15 şehri canlandıran "Şehir Mimarı" unvanını alır.
- `tools/test-sehir.js`: fiyat, gelir, bozuk kayıt, iki sekme, gerçek dokunuşla satın alma, yenileme ve 7 ekran boyu.
- Eski kayıtlar korunur. Sunucu kapalı olduğu için şehir kayıtlarının buluta gidişi denenmedi, yalnızca birleştirme kuralı yazıldı.
- 320 pikselde yeni tabelalar dört sandığa 3 piksel değiyordu, düzeltildi.
- Fiyatların gerçek oyuncuya nasıl geldiği ölçülmedi. Gerçek telefon, Safari ve Firefox denenmedi.
- 1-22. gruplar ve altı oyuncu denemesi çalıştırıldı. Özet komutu adı "n" ya da "g" ile biten kayıtları atlıyordu, düzeltildi. Bu yüzden görünmeyen Zen ipucu testi hep iki parça bekliyordu; oyun doğruydu, test düzeltildi.
- Kesim testinde kalan tek parça gr-34'te (benzer ince çizgiler): 720 pikselde 6 piksel ölçüldü, benzerlik 1.0. Kesim kodu bu sürümde değişmedi.

## V4.6 — Bağlantıyla meydan okuma

- Bir bölümü bitirince "Meydan oku" düğmesi aynı tahtayı açan bir bağlantı hazırlar: "9 hamlede bitirdim. Sen kaç hamlede bitirirsin?" WhatsApp'tan gönderilebilir, kopyalanabilir ya da resimli kartla paylaşılabilir (`js/duel.js` içinde `Chal`).
- Arkadaş bağlantıya dokununca davet açılır; bölüm onda kilitli olsa da aynı görseli, dizilimi, kuralı ve hamle hakkını oynar. Joker ve süre sınırı yok. Az hamle kazanır, eşitlikte az süre. Cevabı da aynı tür bir bağlantıdır.
- Kaçıncı denemede ve jokerle mi bitirildiği iki tarafa da yazılır. Kendi bölüm ilerlemesi değişmez. İlk bitirişte 20 altın verilir, günde en çok 5 kez.
- Sunucu yoktur: sonuç bağlantının içindedir. Sağlama kaza sonucu bozulmayı ve basit değiştirmeyi eler, kararlı bir hileciyi durdurmaz.
- `tools/test-meydan.js`: 100 bölümün hepsinde bağlantı aynı tahtayı kuruyor; iki ayrı tarayıcı arasında gönder, oyna, cevap ver döngüsü gerçek sürüklemeyle denendi; 7 ekran boyunda pencereler sığıyor.
- Oyun Claude adresindeyken bağlantı `CFG.page` adresini, kendi sitendeyken sitenin adresini kullanır. Bağlantının yayındaki Claude sayfasında ve gerçek WhatsApp'ta açılması buradan denenemedi.
- 1-23. gruplar ve altı oyuncu denemesi çalıştırıldı. Kaydırma hızı testi başka testlerle aynı anda koşunca kaldı, tek başına geçti. Kesim testinde gr-34 görselinde bilinen küçük ölçüm sapması sürüyor (4/720).

## V4.7 — Kısa kodla düello, zorluk seçimi, fotoğraf sırası

- **Kısa kod:** Düello sayfasında "Düello kodu oluştur" 6 haneli bir kod verir (ABC-234). Arkadaş kodu yazınca ya da bağlantıya dokununca aynı görsel, dizilim, hamle hakkı ve süre açılır (`js/duel.js` içinde `Room`). Kod tahtanın kendisidir, sunucu gerekmez.
- Bitince 8 haneli sonuç kodu çıkar; iki taraf birbirinin kodunu girince puan, süre ve hamle karşılaştırılır. Rakibin hamleleri canlı görünmez, bunun için sunucu gerekir.
- **Zorluk:** Bölüm ana menüden ya da haritadan açılınca Kolay, Orta, Zor sorulur. Kolay: süre yok, ek hamle. Orta: önceki kurallar. Zor: az hamle, dörtte üç süre, 1,5 kat altın. Yarım kalan bölümde ayrıca "Devam et" çıkar; "Sonraki bölüm" sormadan aynı zorlukla başlar.
- **Fotoğraf sırası:** 100 fotoğraf parça benzerliği, ayrıntı azlığı ve tekrar eden desene göre ölçüldü (`tools/zorluk-foto.py`), ilk 10 bölüm elle seçildi. Bölüm kimlikleri aynı kaldığı için yıldız, altın ve ilerleme korunur; eski oyuncunun bitirdiği bölümde başka bir fotoğraf görünebilir.
- `tools/test-oda.js`: 600 kod, 300 sonuç kodu, iki tarayıcı arasında baştan sona düello, üç zorluk ve 7 ekran boyu. Öteki testlerde zorluk sorusunu `tools/orta.js` "Orta" ile yanıtlar.
- 24 grup ve altı oyuncu denemesi çalıştırıldı. Çıkan hatalar düzeltilip ilgili gruplar yeniden geçti: sıradan 8 harfli bir kelime sonuç kodu sanılıyordu, sonuç kodunun sağlaması zayıftı (256'da 1, şimdi 4096'da 1).
- Grup 4 (parça kesimi) 3.588 parçanın 5'inde ölçüm uyarısı veriyor. Kareler gözle bakıldı, kesim doğru; fark taşın çerçevesinden geliyor.
- Denenmedi: gerçek telefon, Safari, Firefox, WhatsApp, claude.ai üzerindeki yayında bağlantının açılması.

## Canlı düello odası (gerçek sunucuda denendi)

- Kodu oluşturan odayı kurar; arkadaşı gelince iki tarafta da ad, avatar ve seviye görünür. Oyunu yalnızca kuran başlatır, 3-2-1 sonrası ikisi aynı anda oynar.
- Maç 1, 3 ya da 5 oyundur. İlk tamamlayanla oyun iki tarafta da biter. Süre dolarsa önde olan kazanır, çıkan oyunu kaybeder, hamle sınırı yoktur. Sonra sıradaki oyun ya da rövanş sorulur; iki taraf da kabul edince başlar.
- Kod `js/duel.js` içindeki `Live` ve `js/stage.js` içindeki `Oda…` bileşenleri; sunucu Firebase Realtime Database, kurallar `server/canli-kurallar.json`. Kazananı oyuncunun cihazı bildirir: kararlı biri hile yapabilir.
- `js/online.js` içindeki `CANLI_ADRES` boşken (ve Claude sayfasında) düello sonuç kodlarıyla sürer.
- `tools/test-canli.js` veritabanının yerel sürümünde geçti: kurallar, üç oyunluk maç ve rövanş, süre dolması, ayrılma, yenileme, bağlantı yokluğu, 7 ekran boyu. Kurallar, üç oyunluk maç, süre dolması ve ayrılma 24 Aralık 2026’da gerçek veritabanında da geçti (`CANLI_DB=…`). Gerçek telefonda denenmedi.

## Müzik (V4.8)

- 23 müzik yeniden yazıldı: elle yazılmış ezgiler, telli, üflemeli ve vurmalı çalgı sesleri, bas, ritim, yankı. Hepsi oyun içinde üretilir; ses dosyası ve telif sorunu yok.
- `tools/muzik.js` ölçümü: akort farkı en çok 2 sent, vurgulu notalar akorun içinde, düzeyler −24,7 ile −26 LUFS arasında, patlama yok. Telefonda ve kulakla denenmedi.

## Yeni menü: Düello ve Serbest Oyun (V5.0)

- Ana menü: Oyna, Düello, Serbest Oyun, Günlük Yarış, Aylık Maraton. Zen ile Sonsuz, Serbest Oyun'da birleşti.
- **Serbest Oyun:** süre, hamle sınırı ve kaybetmek yok; "Sıradaki görsel" o boyda bitirilmemiş bir görsel getirir. Koleksiyonum tamamlanan her görselde artar (eski Zen görselleri sayılır), 10, 25, 50, 100, 250, 500 ve 1000 görselde altın verir. En iyi seri, Serbest Oyun'dan ayrılmadan üst üste bitirilen görsel sayısıdır. Yarım Sonsuz oyunu buradan sürdürülür, eski Sonsuz rekoru Rekorlar'da durur.
- **Bilgisayara karşı:** Kolay 4×4, Orta 5×5, Zor 6×6; 1, 3 ya da 5 oyun ve rövanş. İnternet gerekmez. Rakibin bitiş süresi oyunun başında bellidir ve oyuncuya göre değişmez. Ortanca bitiş (400 deneme): Kolay 144/150 sn (yüzde 31'inde yetişemez, önde olan kazanır), Orta 192/240 sn, Zor 258/360 sn. Bu süreler tahmindir, gerçek oyuncularla ayarlanmadı. Galibiyetler arkadaş düellolarından ayrı sayılır.
- `tools/test-bot.js` (25. grup): plan, üç oyunluk maç, yenileme, yenilgi, rövanş, ayrı sayaç, sunucuya istek gitmemesi, Serbest Oyun kayıtları ve 7 ekran boyu geçti.
- 25 grup ve altı oyuncu denemesi çalıştırıldı. Aynı anda koşarken zaman aşımına uğrayan parçalar yeniden koşunca geçti. Grup 4 parça kesimindeki bilinen ölçüm uyarısı sürüyor. Gerçek telefon, Safari ve Firefox denenmedi.

## Kolaylaştırma (V5.1)

- Tahta boyları `js/config.js` `sizes` içinde: 1-3 3×3, 4-7 kolay 4×4, 8'den sonra 3×3, 4×4, 5×5 karışık, 6×6 yalnızca 39, 43, 47 ve 50. bölümlerde. Önceden 15-35 hep 5×5, 36-50 hep 6×6 idi. İlk özel kural 8. bölümde gelir.
- **Kolay:** tahtanın bir kısmı birleşmiş başlar (`CFG.warm`), süre yok, ek hamle payı yüzde 60. 4-7. bölümler Orta'da da biraz hazır gelir. Zor'da hazır parça yok. Ortalama çözüm Kolay'da 4×4 için 9 hamleden 4-5'e, 5×5 için 16'dan 9'a iner.
- **Kolay bilgisayar rakip:** ilk 3 oyun 3×3 (2:00), sonraki 4 oyun 4×4 (3:30), sonra karışık; ortanca bitişi 115 ve 199 sn. İki taraf da aynı hazır yüzdeyle başlar.
- Boyu değişen bölümde yıldız ve en iyi puan durur; eski hamle ve süre rekoru `eski` altında saklanır, yeni boy baştan sayar. Yarım oyunlar ve eski meydan okuma bağlantıları eski boylarıyla açılır.
- `tools/test-boy.js` (26. grup). 26 grup, altı oyuncu ve canlı düello (yerel sunucu) çalıştırıldı; yük altında zaman aşımına uğrayanlar tek başına geçti. Bölüm 1-50 gerçek sürüklemeyle bitirildi. Grup 4'teki bilinen ölçüm uyarısı 1 parçada sürüyor. Gerçek oyuncu ve telefonla denenmedi.

## Diller, ilk giriş ve gerçekten kolay başlangıç (V5.2)
- **Bölümler:** zorluk sorusu kalktı. Türkiye ve Yunanistan'da 1-3. bölümler 3×3, 11. bölüme kadar en çok 4×4, ilk 5×5 12. bölümde; 6×6 yok. İlk 10 bölümde süre ve özel kural yok, fotoğraflar tek ve belirgin konulu olanlardan elle seçildi. Dokunup döndürme ilk kez 22. bölümde.
- **Düello:** Kolay, Orta, Zor sorulmaya devam ediyor. Kolay: ilk 3 oyun 3×3, sonra 3×3 ve sade fotoğraflı 5×5 (240 sn, ortalama yarıya yakını hazır). Görseller dünyanın her yerinden: Kolay'da 41 görsel ve 24 ülke, Orta ve Zor'da 74 ülke; Türkiye payı %10-13.
- **İlk giriş:** yeni oyuncuya dil, ad ve avatar sorulur, geçilebilir. Eski kaydı olana sorulmaz. Düello bağlantısıyla gelen önce bu pencereyi görür, ardından düello açılır.
- **Diller:** Türkçe, İngilizce, Almanca, İspanyolca, Fransızca; ilk girişte tarayıcının dili, bilinmeyen dilde İngilizce. 2.200'den fazla yazı ve 436 fotoğrafın adı ile bilgisi çevrildi.
- `tools/test-dil.js` (27. grup): dört dilde bütün sayfa ve pencereleri iki telefon boyunda gezer, taşan ve çevrilmemiş yazı arar; ayrıca gerçek sürüklemeyle bölüm, Serbest Oyun ve bilgisayar düellosu oynar.
- Bulunan hatalar: 11-20. bölümlerde sayfa yenilenince süre çubuğunun tam boyu yanlıştı; oyun başlığındaki bölüm adı ve kalan süre yazıları çevrilmiyordu.
- **Eksikler:** çevirileri anadili o dil olan biri okumadı. `gizlilik.html` sayfası ve kapalı duran hesap ekranları yalnızca Türkçe. Oyunun içindeki gizlilik metni beş dilde. Arapça yok: sağdan sola yazıldığı için bütün ekranların ayrıca düzenlenmesi gerekir. Gerçek telefon, Safari ve Firefox denenmedi.

## Sade menü (V5.3)
- Ana menü: Oyna, Düello, Sonsuz. 20 bölüm bitince haber çıkar ve Maraton eklenir; maratona önceden başlamış oyuncuda hemen görünür. "Serbest Oyun" adı "Sonsuz" oldu; süreli eski oyunun kayıtları "Eski Sonsuz" adıyla durur.
- Günlük Yarış, Hafta Sonu Turnuvası ve Etkinlikler silinmedi, gizlendi. Menü, profil, görevler, lig, rekorlar, pasaport, harita ve koleksiyondaki yolları ve ipuçları da kalktı. Kazanılmış kupa, unvan, çerçeve, vize ve rekorlar görünmeye devam eder.
- Lig puanı yalnızca yarış modlarından geldiği için lig, Maraton ile birlikte açılır; gizliyken kimse lig düşmez. Bugünün görevlerinde gizli moda bağlı bir görev varsa, bitmediyse yapılabilir bir görevle değişir.
- `tools/test-sade.js` (28. grup): yeni oyuncu, 120 günün görevleri, 20. bölümün gerçek sürüklemeyle bitirilmesi, eski kayıt, beş dilde sekiz ekran boyu. Gizli modların kendi testleri `ACIK=1` ile sürüyor.

## Jokersiz bölümler, elenince altınla devam (V5.4)
- Bölümde İpucu, Mıknatıs, Geri al, Ek hamle ve Ek süre düğmeleri kalktı. Tek düğme kaldı: Resme bak. Ücretsiz, hamle harcamaz, süreyi durdurur ve sonucu yardımlı saydırmaz. Gizli resimli bölümlerde (29, 36, 47) görünmez. Sonsuz’daki ücretsiz düğmeler aynen duruyor.
- Elenince yalnızca biten şey teklif edilir: hamle bittiyse +5 hamle, süre bittiyse +30 saniye, ikisi de 60 altın (`CFG.goOn`). Altın yetmezse yalnızca ücretsiz “Yeniden başla” çıkar.
- Eski kayıttaki jokerler eski satış fiyatıyla altına çevrilir (`CFG.jokerGold`, `store.clean`) ve oyuncuya bir kez haber verilir. Yenileme, iki sekme ve bozuk sayılar denendi. Joker veren sandık, ülke ve maraton ödülleri aynı değerde altın veriyor.
- Yeni denetim: `node tools/test-devam.js` (29. grup). Düğme ve pencere 5 dilde, 8 ekran boyutunda taşmıyor.
- Denenmeyen: gerçek telefon, Safari ve Firefox. Yeni çevirileri ana dili olan biri okumadı.

## Şehir hedefi, Günün Resmi, paylaşım, bölüm sayacı (V5.5)
- `node tools/test-gun.js` (30. grup): Günün Resmi iki oyuncuda aynı, seri, altın bir kez, 30 günde 30 ayrı resim, eski 6×6 yarım oyun; bağlantı yeni gelen, geçmiş gün, bozuk, kesik, gelecek gün ve kendi bağlantısı; ilk şehir armağanı, hedef satırı, üç kademenin kutlaması; ilk üç bölümde kombo ve rekor yok; sayaç bir kez, reddedilince sessiz, sonra yeniden, kapatınca ve eski oyuncuda istek yok. Oyunlar gerçek sürüklemeyle bitirildi.
- Bitiş pencereleri 5 dilde, 8 ekran boyutunda kaydırmadan sığıyor: olağan sonuç, rekorlu sonuç, sandıklı sonuç, şehir kutlaması, Günün Resmi sonucu, paylaşım. Bu sırada eski bir sorun da düzeldi: yatık telefonda bitiş penceresi kaydırma istiyordu, artık iki sütun.
- `node tools/test-sayac.js`: sayaç kuralları Firebase’in yerel sürümünde sınandı. Yalnızca bir artırma kabul ediliyor; elle sayı, azaltma, silme, başka ad ve dışarıdan okuma reddediliyor. Yirmi eşzamanlı artırma kaybolmadı. Düello yeni kurallarla da çalışıyor (`tools/test-canli.js`).
- Denenmeyen: gerçek telefon, Safari, Firefox, WhatsApp içinden açılan bağlantı ve yayındaki Firebase’te sayaç (kurallar henüz yayınlanmadı). Yeni çevirileri ana dili olan biri okumadı.

## Fotoğraf kalitesi (V5.6)
- Bir oyuncu web’de görsellerin düşük kaliteli durduğunu söyledi. Ölçüm: tahta 1920×1080 ekranda 1038, retina dizüstünde 1716 gerçek piksel çiziliyor; görseller 900 ve 1080 px idi, yapay zekâ görsellerinin aslı 627 px.
- 436 görselin hepsi 1440 px oldu, küçük görseller 240’tan 320 px’e çıktı. Kadraj ve renk aynı. Bir görsel ortalama 200 yerine yaklaşık 350 KB.
- Büyütme olmayan ayrıntıyı geri getirmez: aslı zayıf fotoğraflar daha temiz görünür ama yeni çekilmiş gibi olmaz.

## 3 boyutlu bölüm sonu (V5.7)
- Türkiye bölümlerinde bulmaca bitince fotoğraf derinlik kazanır; parmak ya da fareyle sahne döner. Bulmaca sırasında resim sabittir. 4,2 saniye sürer, oyuncu oynatırken en çok 12 saniyeye uzar, dokununca geçer.
- 48 bölümde var. İznik çinisi (5) ve ebru (18) düz desen olduğu için eski gösterimle biter.
- Ayarlardan animasyonlar kapatılınca, cihazda azaltılmış hareket açıkken, WebGL yokken ya da derinlik dosyası inmezse düz fotoğraf görünür ve bölüm olağan biter.
- `node tools/test-derin.js` (31. grup): dönme, uzama, sürükleme, atlama, bütün yedek durumlar, 5 ekran boyutu.
- Bilinen kusur: martı kanadı, dal gibi ince kenarlarda dikkatli bakınca hafif bozulma olur. Oyun dosyadan (file://) açılırsa tarayıcı izin vermediği için düz fotoğraf görünür.
- Denenmeyen: gerçek telefonda akıcılık, Safari, Firefox. Yavaş cihazda çizim çözünürlüğü kendiliğinden düşer.

## Bölüm sonu yenilendi (V5.8)
- V5.7 hatası: bölüm sırası ile fotoğraf numarası farklı olduğu hâlde derinlik dosyası bölüm numarasıyla seçiliyordu; çoğu bölüm başka fotoğrafın derinliğiyle çiziliyordu. Artık fotoğrafın adıyla seçiliyor, test 50 bölümde eşleşmeyi denetliyor.
- Yavaş cihazda çözünürlük 240 piksele kadar düşüp bulanıklaşıyordu. Artık en çok %70'e iner; yine yetişmezse net düz fotoğrafa döner, kart eğilmeye devam eder.
- Siyah bantlı karanlık gösterim yerine parlak mavi zemin, ışık hüzmeleri, yıldızlar ve parmakla eğilen kart geldi. Kart bütün ülkelerde ve modlarda, fotoğrafın içindeki derinlik Türkiye'nin 48 bölümünde.
- Bölüm sonunda artık 4,6 saniye (derinliği olmayan görsellerde 3 saniye), oynatırken en çok 12 saniye.

## Yayın öncesi cila (V6.0, 27 Aralık 2026)
Denemeler masaüstü Chromium’da, telefon ekranı boyutlarında ve gerçek fare/dokunma olaylarıyla yapıldı.

| Konu | Sonuç | Nasıl denendi |
|---|---|---|
| İlk bölüm öğreticisi | Başarılı | `test-dil ilk`, `test-gun ilk`, `test-sade yeni` |
| Normal bulmaca çözümü | Başarılı | `test-ui levels`: Türkiye’nin 50 bölümü sırayla, sürükleyerek |
| Son iki yanlış parçada ipucu | Başarılı | `test-ipucu`, `test-hints`, `test-dokunus` |
| Yanlış ve doğru hamle, art arda hızlı hamle | Başarılı | `test-tahta`: 90 rastgele hareket, çok parmak, iptal edilen dokunuş |
| Kombo puanı; sonuçta ve kartta aynı en yüksek kombo | Başarılı | `test-globix kombo`, `test-rekor kural` |
| Rekor Yarışı toplam puanı | Başarılı | `test-rekor kural`, `akis` |
| Zen Modu, puanın yarışa karışmaması | Başarılı | `test-new zen`, `test-ui modes` |
| Özel bölüm mekanikleri | Başarılı | `test-ozel`, `test-ozelui`, `test-modes` (600 oyun) |
| Gizem parçası kazanma | Başarılı | `test-gizem kazan` |
| 25 ve 50 parça ödülleri | Başarılı | `test-gizem kazan`, `test-ui levels 18 25`, `45 50` |
| Ödülün ikinci kez alınamaması | Başarılı | `test-gizem kazan`, `gecmis`, `test-globix odul` |
| Şehir canlandırma | Başarılı | `test-sehir`, `test-gun sehir` |
| Ülke kilitleri | Başarılı | `test-new ulke`, `test-globix odul` |
| Meydan okuma bağlantısı | Başarılı | `test-meydan`, `test-rekor akis` |
| İki ayrı oyuncunun skorunu karşılaştırma | Başarılı | İki ayrı tarayıcı oturumu: `test-meydan akis` |
| Yenilemeden sonra kayıt | Başarılı | `test-kararli kayit` |
| Eski kaydın yeni sürüme geçmesi, yedekten dönme | Başarılı | `test-gizem gecmis`, `yedek`, `test-ui extras` |
| Beş dilde arayüz (çeviri eksiği, taşma) | Başarılı | `test-dil ekran`, `oyun` 320 ve 390 px |
| Ekran boyutları (320’den 1440’a, 844×390) | Başarılı | `test-gun ekran`, `test-gizem ekran`, `test-sehir ekran`, `test-harita` |
| Tarayıcı konsol hataları | Başarılı | Testler konsol ve sayfa hatasında kalır |
| Fotoğraf parçalarının doğru kesilmesi | Başarılı | `test-ui cut`: 130 görsel, 2.300 parça. Az dokulu 3 parça ayrıca gözle karşılaştırıldı |
| Gerçek iPhone ve Android telefon | Test Edilemedi | Elimde cihaz yok |
| Safari ve Firefox | Test Edilemedi | Yalnızca Chromium var |
| Gerçek telefonda 60 kare/saniye | Test Edilemedi | Deneme bilgisayarında ekran kartı yok |
| Çevirilerin ana dili konuşanlarca okunması | Test Edilemedi | |
| Buluta kayıt | Test Edilemedi | Bu özellik yok; sunucu gerekir. Dosyaya yedekleme var |

Bu turda düzeltilenler
- Hızlı art arda sürüklemede taş parmağın gerisinde kalıyordu.
- Taşınan taşın altında krem yüzey görünüyordu; birleşen taşlarda çizgi kalıyordu.
- Dünya haritasında ülke modelleri birbirini ve bayrakları kapatıyordu; “Yunanistan” iki satıra bölünüyordu.
- Kombo rozeti yazının son harfinin üstüne biniyordu.
- 320×568’de sandıklı başarı ekranı 5 piksel taşıyordu; yatay telefonda “Yarışa başla” ekranın altında kalıyordu.
- Gizem kutlamasında arkadaki yazılar görünüyordu.
- Sonuç ekranındaki gizem ve şehir kutuları 700 pikselden geniş ekranlarda ters (aynalı) çıkıyordu: sınıf adı menüdeki eski bir süslemeyle çakışıyordu. Oyuncu bildirdi; `test-gizem ekran` artık bunu da denetler.

## Hazır başlayan bölümler (V6.1)
Oyuncu bildirdi: 6. bölüm %54 bitmiş, 11 parçası birleşik açılıyordu. İlk bölümleri kolaylaştıran `CFG.warm` 4–10. bölümlerde tahtanın ortalama yarısını hazır veriyordu. Artık ilk 10 bölümde en çok %25 bağlantı ve 3 parçalık küme hazır gelir, 3×3’te en az 3, 4×4’te en az 6 hamle kalır; 11. bölümden sonra hazır parça yoktur. Hiç dokunulmamış eski oyunlar yeniden dağıtılır, başlanmış oyunlar sürer. Kolay düellodaki 5×5 tahta da (yarıya yakını hazırdı) aynı sınıra uydu, süresi 4 dakikadan 5,5 dakikaya çıktı. Denetim: `test-basla`.

## Şehir canlandırma sahneleri (V6.2)

Şehir penceresindeki numaralı liste ve minyatürün üstüne yapıştırılmış düz balon, yıldız ve çizgiler kaldırıldı. 30 şehrin her kademesi artık kendi 3B çizimidir: yanan pencereler ve sokak lambaları, asılı bayrak ve ampul dizileri, çadırlar, sıcak hava balonları, altın kuşak ve altın çatılar.

- Pencere önce şehrin bugünkü hâlini gösterir, sonra sıradaki kademeye geçer. Üç karta dokununca o kademe görünür.
- Kutlama akşam sahnesinde açılır; altın şehirde havai fişek vardır. Hareketi azalt açıksa geçiş ve fişek yoktur.
- Haritada gündüz çizimi, minyatürün üstüne ölçülerek oturtuldu.
- Fiyat, gelir, ödül ve kayıtlar değişmedi. Çizimler toplam 6,2 MB; şehir başına yaklaşık 0,2 MB ve yalnız gerektiğinde iner.
- Selanik’in altın kademesinde bayrak da altına boyanıyordu, düzeltildi. Bir günlük görevin eksik çevirisi eklendi.
- Bazı şehirlerde (Ankara, Atina, Mardin, Selanik gibi) kiremit çatı az olduğundan altın görünüm çoğunlukla kuşaktadır.

Test: şehir (kural, akış, ekran, resim), gün sonu ve kutlama, harita, dört dilde ekran, 320–1440 px ve yatık telefon. Gerçek telefonda denenmedi.

Bütün takım (32 grup) çalıştırıldı. Makine yoğunken süre aşımına düşen gruplar tek başına yeniden koşuldu ve geçti. Kutlama resminin dar ekranda kutusundan birkaç piksel taşması bu sırada bulundu ve düzeltildi.

## V6.3: Gizemli Yapboz dünyaları (28 Aralık 2026)

- Dört gizem fotoğrafı (853–1200 piksel, yerleri bölümlerde de geçiyordu) kaldırıldı. Yerlerine bu oyun için çizilen dört 3B dünya geldi: Türkiye Adaları, Karlı Anadolu, Ege’nin İncileri, Tanrılar Vadisi. Her biri 2048 piksel; gündüzü ve gecesi var.
- Gece resmi yalnızca istenince iner. Tam ekranda dokunulan yer yakınlaşır.
- Düzeltilen: tamamlanan resim 390 genişlikte sağdan taşıyordu, yatay telefonda pencere alttan kesiliyordu. İkisi de `test-gizem.js ekran` içinde sekiz boyda denetleniyor.
- Gerçek telefonda denenmedi.

## V6.4: Her şehre kendi süsü (28 Aralık 2026)

İstek: “Bütün minyatürlere uçan balon niye ekliyorsun, o Kapadokya’ya özel.” Eskiden 30 şehrin şenliği aynıydı: renkli flama ve balon.

- 30 şehrin şenliği ayrı ayrı çizildi (`tools/3b/susler.py`). Balon yalnızca Nevşehir’de. Ankara’da Türk bayrakları, Atatürk’lü bayrak ve Atatürk posterleri, ışık dizileri var.
- Şehir penceresi ve şenlik kutlaması o şehrin süsünü beş dilde anlatıyor. Kart ve şenlik resmi de aynı süsü gösteriyor.
- Ülke haritasında gezen balonlar yalnızca ilk Türkiye bölgesinde (Kapadokya) kaldı, ötekilerin yerine martılar geldi.
- Türkiye ve Yunanistan’ın dört gizem dünyası yeni süslerle yeniden çizildi, balonlar kalktı.
- Bulunan ve düzeltilen: yeni satır, yatay telefonda kutlamanın “Devam” düğmesini ekranın dışına itiyordu. Santorini’nin iki çiçeği tepsinin dışında duruyordu.
- Yeni testler: 30 şenlik yazısı birbirinden farklı ve “balon” yalnızca Nevşehir’de geçiyor, ikinci kart o şehrin süsünü anlatıyor, kutlama yedi ekran boyunda kaydırmadan sığıyor.
- Denenmeyen: gerçek telefon. Bütün denemeler masaüstü Chromium’da telefon boyutunda yapıldı.
- Kararsız test: “günlük: yarım oyun” süre ölçümü, testler aynı anda çalışınca 0,6 saniyelik sınırı aştı (0,65–0,85). Tek başına 0,00 saniye farkla geçti. Önceki sürümde de aynı ölçüm sınıra yakındı (0,49).

## V6.5: Yunanistan orta-zor (28 Aralık 2026)

Şikâyet: “Yunanistan çok basitleşiyor, anlatmaya yeniden başlıyor.” İkisi de doğruydu: zorluk eğrisi ve ilk üç bölümün öğreticisi iki ülkede aynıydı.

- Öğretici ve ipucu sözleri yalnızca Türkiye’de.
- Yunanistan’da 3×3 tahta, süresiz oyun, hazır birleşik parça ve ek hamle yok. Boylar 4×4 ve 5×5, dört bölüm 6×6 (35, 39, 42, 44).
- Özel kurallar 3. bölümde başlıyor (önceden 12), ikili kurallar daha sık.
- Bulunan ve düzeltilen: 50. bölümü 6×6 ve dönük yapınca gökyüzü yüzünden 11 parça birbirinin aynısı oluyordu. 6×6’lar düz alanı az fotoğraflara verildi, dönük parça kuralı düz gökyüzlü fotoğraflardan alındı.
- Eski sürümde gönderilmiş meydan okuma bağlantıları (Yunanistan’ın 50 bölümü denendi) aynı tahtayla açılıyor. Boyu değişen bölümde eski rekor saklanıyor, yeni boy baştan sayılıyor.
- Zorluk sayıları benzetimdir, gerçek oyuncu verisi değildir. Gerçek telefonda denenmedi.
- Kararsız “günlük: yarım oyun” testi: kaydedilen ve açılışta okunan süre birebir aynı ölçüldü (3 tekrar). Test kendi bekleme süresini de sayıyordu; artık diske yazılan süreye bakıyor.

## Devam fiyatı (29 Aralık 2026)

Elenince altınla devam 60 yerine aynı oyunda sırayla 90, 150, 240 altın. Yeniden başlayınca 90’a döner; yarım oyun sayfa yenilenince fiyat başa dönmez. Testler: `test-devam.js pencere`.

## V6.6: 26 bölümlü yeni Yunanistan (29 Aralık 2026)
- Yeni testler: `tools/test-yunan.js` (içerik, eski kayıt, oyun, ekran) ve grup 33.
- Denenen: 26 + 2 görselin yüklenmesi; 1., 13. ve 26. bölümün baştan sona çözülmesi; iki 13 parçalık gizem; ülke ödülü; 8 ekran boyunda harita; beş dil.
- Eski kayıt: 30 Yunanistan bölümü bitmiş kayıtta 80 bölüm, puan ve yıldız duruyor; kalkan şehirlerin altını bir kez geri geliyor.
- Test sırasında bulunan ve düzeltilen: harita yüksekliği 50 bölüme göre kalmıştı, altın yol kayıyordu; ülke adı ilerleme sayısına değiyordu.
- Denenmeyen: gerçek telefon.

## V6.7: 50 bölümlü İtalya (29 Aralık 2026)
- Görseller paketteki numara sırasıyla: `it-1`…`it-50`, gizemler `g-it-1`, `g-it-2`. Kırpılmadı, süzgeç uygulanmadı. 627 pikselden 1440 (gizemler 2048) piksele büyütüldü; büyütürken oluşan küçük renk sapması özgün renklere geri oturtuldu (her görselde ortalama renk farkı 255’te 0,5’in altında).
- Boylar: 1–10. bölüm ortalama 20,5 parça; sonraki onluklarda 23,2 → 27,2 → 28,3 → 29,4. 3×3 yok; 6×6 ilk kez 25. bölümde ve hiç arka arkaya gelmiyor. 19 özel kurallı bölüm var.
- Zorluk benzetimi (`sim-zorluk.js`, gerçek oyuncu verisi değildir): hamlelerinin %40’ı boşa giden oyuncu 1. bölümü %97, 50. bölümü %70 oranında ilk denemede bitiriyor.
- Yeni testler: `tools/test-italya.js` (içerik, eski kayıt, oyun, ekran) ve grup 34.
- Düello ve kodla oynanan oda, İtalya fotoğraflarını yalnızca bölümü bitirene gösterir; eski düello kodları aynı fotoğrafı açar.
- Harita: 15 şehir minyatürü 8 ekran boyunda ve 5 dilde çakışmasız, taşmasız; her şehrin şenliği farklı.
- Kesim denetimi: 156 görselin hepsi doğru bölümde, 3307 parçada kayma 0.
- Bütün test grupları koşuldu. İlk koşuda kalanlar: Manarola'nın çevirisi eksikti ve üç şehir etiketi 320 pikselde taşıyordu (oyunda düzeltildi); koleksiyon, kesim ve 5–6. oyuncu testleri İtalya'dan ve gizemlerden önceki duruma göre yazılmıştı (testler güncellendi). Düzeltmelerden sonra hepsi geçti.
- Denenmeyen: gerçek telefon.

## V6.7.1: Yunanistan görsellerinin renk ve doğallığı (29 Aralık 2026)
- Büyütme, 26 bölüm ve 2 gizem görselini koyulaştırıp sertleştirmişti (kanal ortalaması 255'te en çok 4,75 kaymış). Paketteki özgün görsellerle yeniden harmanlandı: bölüm ve gizem görsellerinde kayma en çok 0,75; yapay keskinleştirme yarıya indi.
- Sıra, oran, 26 bölüm ve 13 + 13 gizem düzeni zaten pakete uygundu, değişmedi.
- Yeniden koşulan: Yunanistan (içerik, eski kayıt, oyun, ekran), gizemler, kesim denetimi, 5. oyuncu. Hepsi geçti. Denenmeyen: gerçek telefon.

## V6.7.2: İtalya görsellerinin doğallığı (29 Aralık 2026)
- 50 bölüm ve 2 gizem görselinde yapay keskinleştirme yarıya indi; renk kayması 255'te en çok 0,54. Sıra ve oran değişmedi.
- Yeniden koşulan: İtalya (içerik, eski kayıt, oyun, ekran), gizemler, kesim denetimi. Hepsi geçti. Denenmeyen: gerçek telefon.

## V6.7.3: Yunanistan 9. bölümün yeni görseli (29 Aralık 2026)
- `yn-9` (Halk dansı) sonradan gönderilen 1254 piksellik görselle değişti; kırpılmadı, süzgeç uygulanmadı, 1440 piksele büyütüldü. Zorluk ölçümü eskisiyle aynı düzeyde (0,6 → 0,8), bölüm ayarı değişmedi. Artık paketteki 09 numaralı dosya kullanılmıyor.
- Yeniden koşulan: Yunanistan (içerik, eski kayıt, oyun, ekran), kesim denetimi. Hepsi geçti. Denenmeyen: gerçek telefon.

## V6.8: Birleşme hareketi (29 Aralık 2026)
- Bırakılan parça ile komşusu bir an ayrılıp mıknatıs gibi çekilir, yaklaşık 0,14 sn'de çarpışır. O anda ses, titreşim, ek yeri ışığı ve kıvılcım başlar; grup yaylanır, dış çizgisi parlar, üstünden ışık geçer, çevredeki parçalar hafifçe itilir. Zen modunda hepsi daha yumuşaktır.
- Bulunan eski hata: bırakılan parça 0,3 saniyeye kadar boş görünebiliyordu. İlk çözüm parçaların altına kopya koymaktı; gerçek neden V6.9'da bulundu (aşağıda) ve kopya kaldırıldı.
- Akıcılık: 390×844 ekranda en uzun kare 17 ms.
- Yeni test: `tools/test-birles.js` (grup 12). Animasyon kapalı, hareketi azalt ve efekt kapalı ayarlarında süs çıkmaz, parçalar yalnızca yerine oturur.
- Bütün test grupları yeniden koşuldu (161 komut ve kesim denetimi), hepsi geçti. Denenmeyen: gerçek telefon; sesin ve titreşimin hissi.

## V6.9: Manyetik taşlar (29 Aralık 2026)
- Taş yüzeyi: sırlı üst ışık, ince yan pah, alt kalınlık, yumuşak gölge, tahta boyuna göre 5-12 px köşe. Fotoğraf taşın tamamını kaplar. Bağlı kenarda çizgi, köşe ve gölge çizilmez.
- Dokununca taş ya da grup %4 büyüyüp yükselir. Sığan bir yere yaklaşınca hafifçe çekilir; çekim her yuvada aynıdır, doğru yeri ele vermez.
- Kombo efektleri altı kademedir. Puan, kombo ve zorluk kuralları (`js/engine.js`) değişmedi.
- Son parçada ışık son birleşim yerinden bütün taşlara yayılır.
- Boş parça hatasının nedeni: bırakılan parçanın `set` sınıfı, ayar düğmesinin `.set>i` biçimini de alıyordu. Sınıfın adı değişti. İki tarayıcı kipinde 11-12 hamlelik ölçümde boş kare %0.
- Yeni test: `tools/test-tas.js` yuzey, tut, mek, kombo (grup 12).
- Tam koşu: 165 komut ve kesim denetimi. 163'ü ilk seferde geçti. Harita kaydırma hızı makine yükünde kaldı, tek başına 3 kez geçti. Oyuncu 6, harita kapanırken nadir görülen eski bir çökmeyi buldu; düzeltildi (`js/yol.js` pan) ve yeniden geçti.
- Denenmeyen: gerçek telefon, titreşimin ve sesin hissi.

## V7.0: Kaydırma yok (29 Aralık 2026)
- Hiçbir ekran ya da pencere aşağı yukarı kaymıyor. Sığmayan içerik kendiliğinden sayfalara bölünüyor (`js/sayfa.js`): ‹ 2/5 › düğmeleri, yana çekme, bilgisayarda tekerlek ve Page Up/Down.
- Ülke haritası parmakla kaymıyor. Aşağı/yukarı okları (ya da bir çekme hareketi) tam bir ekran ilerletiyor, bölge numaraları o bölgeye götürüyor. Harita sıradaki bölümde açılıyor.
- Albüm telefonda dört sütun, gizemler üç sütun, giriş ekranı tek sayfa. Yan tutulan telefonda sayfa düğmeleri başlıkta, ders penceresi iki sütun.
- Bölüm sonunda bilgi metni açılınca yerini puan dökümü veriyor; metne yeniden dokununca döküm dönüyor.
- Bulunan eski hata: geniş ekranda “Altınların” ve iki duyuru penceresi iki sütuna dağılıyordu. Düzeltildi.
- Yeni kalıcı test: `tools/test-sayfa.js`, 9 ekran boyu (320×568 – 1440×900) ve beş dil. Kayan alan, kesilen yazı, basılamayan ya da hiçbir sayfada görünmeyen düğme arar; haritada her durağın okla bütün hâlde göründüğünü denetler.
- Yana doğru kayan iki yer bilerek kaldı: dünya haritasındaki ülke kartları ve albümün ülke seçme şeridi.
- `test-ui.js rules` paralel koşuda iki satırda kaldı, yalnız koşunca üç kez üst üste geçti.
- Denenmeyen: gerçek telefon. Denemeler masaüstü Chromium’un telefon taklidiyle yapıldı.

## V7.1: Kombo ve enerji paneli (29 Aralık 2026)
- Oyun ekranının üstünde lacivert panel: puan, büyük kombo rakamı, rekor, enerji çubuğu ve kalan süre; altında ayrı tamamlanma çubuğu.
- Kural değişikliği: kombo artık boşa giden hamlede değil, süre bitince sıfırlanır. Puan tablosu ve ×5 çarpan sınırı aynı.
- Ölçüm (gerçek saatle): 3×3 5,0 · 4×4 7,0 · 5×5 9,0 · 6×6 12 sn (sapma 0,75 sn'nin altında). 7×7 ve üstü 15 sn yalnızca kural testinde denendi.
- Tahta, 10 ekran boyunun hiçbirinde V7.0'dan küçük değil. Eksik parçalı maraton etaplarında kullanılmayan bir satır kaldırılarak yer korundu.
- Yeni kalıcı test: `tools/test-kombo.js` (grup 36): kural, akis, hiz, renk, adil, efekt, ekran (beş dil).
- Tam koşu: 213 komut ve kesim denetimi. İlk koşuda bulunan üç kusur düzeltildi: geri alınan hamlede kombo süresi eski hâline dönmüyordu (yalnızca Zen'de geri alma var), kör etapta “Gizli görsel” yazısı kaybolmuştu, ×5'te ekran kıpırdamıyordu. Harita akıcılığı ve oda testi makine yükünde kalmıştı; yeniden koşunca ikisi de geçti. Düzeltmelerden sonra tam koşu yinelenmedi, etkilenen 21 komut yeniden koşuldu ve geçti.
- Sonuç, rekor kaydı ve paylaşım kartı aynı mühürlü en uzun komboyu okur.
- Denenmeyen: gerçek telefon; sesin ve titreşimin hissi.

## V8.0: Görsel revizyon ve 16 yeni avatar (29 Aralık 2026)
- Görevler, Profil, Pasaport, Koleksiyon, Günün Resmi, Rekorlar, Düello, Rekor Yarışı ve Zen adlı sekmelere ayrıldı. Şartname dikey kaydırma öneriyordu; oyunun “kaydırma yok” kuralı korundu, sığmayan sekme sayfalara bölünür.
- 16 yeni avatar eski sıra ve numaralarla geldi; kayıttaki seçim değişmez, bilinmeyen numara ilk avatarı gösterir.
- Yeni: Günün Resmi takvimi (gerçek ay, oynanan günün gerçek resmi), koleksiyonda büyük gizem kartı, menüde ayrı Rekor Yarışı düğmesi, sonuç ekranında ve paylaşım kartında avatar.
- Bölge adları gerçek bölümlere uyduruldu. Bölümler, görseller, kurallar, fiyatlar ve kayıt biçimi değişmedi.
- Testlerin bulduğu ve düzeltilen kusurlar: kısa telefonda küre küçülüyordu, 1366×650 ve 1280×720'de menü taşıyordu, bildirim rozetinin yazısı soluktu, 320 px'te unvanlar ve gizem penceresi sığmıyordu, kapalı etkinliğin adı sekmede geçiyordu, küredeki kart son fotoğrafın yalnızca bir köşesini gösteriyordu.
- Yeni kalıcı test: `tools/test-revizyon.js` (grup 37): avatar, gorev, takvim, sekme, rekor, duello, gizem, kilit.
- Tam koşu: 223 komutun 222'si geçti; canlı oda akışı makine yükünde kaldı, tek başına geçti. Tam koşudan sonra küre kartı düzeltildi; menü ve avatar testleri yeniden koşuldu, ayrıca 16 yeni ekran boyu ve sekme denemesi eklendi. Hepsi geçti.
- Denenmeyen: gerçek telefon ve tablet, Safari, sesin ve titreşimin hissi. Rekorlar ve sıralamalar bu cihazdadır, çevrimiçi doğrulanmaz.

## V8.0.1: Rekor Yarışı ve Zen yeniden tek düğmede (30 Aralık 2026)
- Menüde tek “Sonsuz” düğmesi var; Rekor Yarışı ve Zen aynı sayfanın sekmeleri. Yarım kalan yarış varsa onu, yoksa son kullanılan sekmeyi açar. Zen görevinin Git düğmesi doğrudan Zen sekmesine gider.
- Yeniden koşulan: menü, Sonsuz, Zen, görevler, beş dil ve üç ekran boyunda sayfa denetimi (20 komut). Hepsi geçti. Denenmeyen: gerçek telefon.

## V8.1: Tam ekran haritalar, başkent minyatürü, sade telefon menüsü (30 Aralık 2026)
- Dünya haritası bütün ekranı kaplıyor: kenarlar dokulu okyanus, uzakta yalnız bayrak ve kilit, yaklaştıkça ülke minyatürleri. Kartlar küçüldü, kilit koşulu ayrı satırda.
- Tamamlanan ülkenin başkenti haritaya kalıcı yerleşir (Ankara, Atina, Roma). İlk görünüşü bir kez kutlanır (`S.bas`). Eski kayıtta ülke zaten bitmişse başkent hemen gelir.
- Bölüm haritası kesilmiş ada değil, kesintisiz manzara: 13 bölge resmi yeniden çizildi, her biri telefon ve geniş ekran için iki boyda. Havada duran süs minyatürleri kalktı. Sıradaki bölüm fotoğraflı ve ışıklı kare taş, bitenler fotoğraf ve yıldızlı, kilitliler gri. Gizli görselli bölümün fotoğrafı haritada görünmez. Şehirler canlandıkça bölgenin renkleri belirginleşir.
- Telefon menüsü: büyük Oyna, tek sıra oyun düğmesi, dört sekme. Pasaport telefonda Profil içinde. Geniş ekranda alt menü aynı.
- Bölümler, sıra, kurallar, ödüller, fiyatlar ve kayıtlar değişmedi.
- Testlerin bulduğu ve düzeltilen kusurlar: pusula düğmesi haritayı bozuyordu, 320 px'te Portekiz ve harita uçları kesiliyordu, ülke adı bazı genişliklerde sayıya değiyordu.
- Yeni kalıcı test: `tools/test-manzara.js` (grup 38): dunya, baskent, bolum, menu; sekiz ekran boyu.
- Tam koşu: 250 ayrı komut ve kesim denetimi. Bir komut kaldı: uzak görünümde simgeler üst üste biniyordu. Düzeltildi (sığmayan simge gizlenir, yaklaşınca döner). Düzeltmeden sonra tam koşu yinelenmedi; haritaya, menüye ve dillere dokunan 56 komut yeniden koşuldu, hepsi geçti.
- Denenmeyen: gerçek telefon ve tablet, Safari.

## V8.2: Parmakla kayan bölüm haritası, daha sade telefon menüsü (30 Aralık 2026)
- Bölüm haritası parmakla (bilgisayarda tekerlekle) serbestçe kayar; 1-2-3 ve ok düğmeleri kalktı. Uzağa kaydırınca sağ altta sıradaki bölüme dönüş düğmesi çıkar. V7.0'daki “harita kaymaz” kararının yerini alır; öteki sayfalar hâlâ kaymaz.
- Telefon menüsü: Oyna, Günün Resmi, Diğer oyunlar (Sonsuz, Düello, Maraton bir pencerede). Avatar ve seviye yalnız Profil'de, küre çevresinde uçan resimler telefonda yok. Geniş ekran menüsü aynı.
- `tools/test-manzara.js` `kaydir`: gerçek dokunma hareketiyle iki yöne kaydırma, kaydırırken bölüm açılmaması, dönüş düğmesi.
- Tam koşu: 251 komut ve kesim denetimi; 249'u geçti. Kalan ikisi eski menü düzenini bekleyen testlerdi, güncellendi ve geçti. Ardından altın sayısının logoya değmesi düzeltildi; menü testleri yeniden koşuldu.
- Denenmeyen: gerçek telefon ve tablet, Safari.
- Küçük site paketi (`tools/paket.py`, 175 MB): 22 deneme paketin üstünde koşuldu ve geçti.

## V8.3: Düelloda yaklaşma göstergesi (31 Aralık 2026)
- Bulunan hatalar: kolay düelloda hazır birleşik parçalar sayıldığı için iki oyuncu hamle yapmadan ortalama %17 ile başlıyordu; rakibinki önce %0 görünüp sıçrıyordu. Kenar bağlantısı sayıldığından son hamleye kala 3×3'te ancak %69'a geliyordu. Yüzde, 12,5 piksellik yazının içindeydi ve dar ekranda kırpılabiliyordu.
- Yeni hesap (`Engine.near`, `Live.pct`): başlangıçtan beri birleşen parçaların payı. Her oyun %0'dan başlar, son parça gelince %100 olur. Yalnız canlı düello ve bilgisayara karşı düello kullanır. Süre dolunca kazananı da bu sayı belirler.
- Yüzde büyük ve çubuğun yanında, çubuk daha kalın, önde olanın yüzdesi sarı. Oyun bitince kazananınki %100 olur. Sayfa yenilenince önceki durum sunucudan geri alınır.
- Yeni test: `tools/test-canli.js yuzde` (iki sayfa, yerel Firebase): her hamlede iki ekran aynı sayıyı gösteriyor. `tools/test-bot.js kural` hesabı 3×3-6×6 için sınar.
- `test-canli.js mac` düello geçmişini eski yerinde arıyordu, V8.2'de de kalıyordu; güncellendi.
- Canlı düellonun altı parçası ve tam koşunun 251 komutu geçti.
- Denenmeyen: iki gerçek telefon, Safari.
