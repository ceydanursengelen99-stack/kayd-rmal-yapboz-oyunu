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
