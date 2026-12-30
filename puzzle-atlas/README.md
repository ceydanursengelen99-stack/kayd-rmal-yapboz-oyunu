# GLOBIX — World Puzzle
Eski adı Puzzle Atlas. Klasör adı ve kayıt anahtarı (`puzzle-atlas-v1`) eski oyuncuların ilerlemesi kaybolmasın diye değişmedi.
Çalıştırma: `python3 -m http.server 8123` ve http://localhost:8123
- `js/config.js` puan, hamle, altın, elenince altınla devam (`goOn`) ve sonsuz mod sayıları
- Bölüm zorluğu: `CFG.sizes` tahta boyu (ülkeye göre), `CFG.rank` zorluk basamağı (`l.r`; hamle, süre ve kolaylıklar buna bakar), `Special.MAP` özel kurallar. Yunanistan orta-zor başlar, İtalya onun bıraktığı yerden zora çıkar; öğretici yalnızca Türkiye’dedir. Yeni 6×6 için düz alanı az fotoğraf seç
- `js/levels.js` ülkeler ve bölümler (yeni içerik yalnızca buraya eklenir)
- `js/engine.js` saf oyun kuralları, `js/board.js` tahta ve sürükleme, `js/game-screen.js` oyun ekranı, `js/app.js` diğer ekranlar
- `js/content.js` Yunanistan'ın 26 (`yn-1`…`yn-26`) ve İtalya'nın 50 bölümü (`it-1`…`it-50`; ikisi de yapay zekâ üretimi), maraton/turnuva/etkinlik/Zen görselleri ve onların fotoğraf kaynakları (CC BY 2.0; kaynak metin `tools/icerik.txt`)
- `js/meta.js` seviye, lig, görev, unvan, kapak, mühür; `js/modes.js` takvim ve bütün yarış tarifleri; `js/duel.js` düello: kodla, canlı oda (`Live`) ve bilgisayara karşı (`Bot`; hızı `PACE`)
- `css/style.css` yerleşim, `css/tema.css` renk ve 3D görünüm, `js/cizim.js` logo, gezgin avatarları ve 3D simgeler (`img/ui/ikon.webp`)
- `css/globix.css` GLOBIX görünümü (başında menü, pasaport ve lig kuralları); `js/yol.js` ülke yolundaki bölge çizimleri; simgeleri üretme `tools/ikon.js`
- Minyatür şehirler: `tools/3b/sehir.py` (şehirler ve ülke sahneleri; İtalya’nınkiler `italya.py`, şenlikleri `italya_sus.py`), haritaya `ulke.py` içindeki `SEH` sırasıyla yerleşir; tabelaları `js/yol.js` `cities` çizer, ikisinin sırası aynı olmalı. Dünya haritasındaki 8 ülke minyatürü `tools/3b/ulkemini.py` → `img/ui/ulkeler.webp`, zemin `tools/3b/dunya.py`, deniz dokusu `deniz.py`, bulutlar `bulut.py`. Tamamlanan ülkenin başkenti `js/app.js` `BAS` ve `BASKENT` listesindedir (yeni ülkede bir satır eklenir), resmi `img/sehir` altındaki gündüz karesidir
- Şehirlerin canlanma kademeleri: `tools/3b/kademe.py <tr|gr|it> img/sehir hepsi 13` her şehir için iki şerit çizer. `<ülke><sıra>.webp` akşam sahnesidir (uykuda, ışıklar, şenlik, altın; pencerede `CityStage`, kutlamada `CityPic`), `<ülke><sıra>g.webp` gündüz sahnesidir (haritada `CityFx`, minyatürün üstüne oturur). Her şehrin şenlik süsü `tools/3b/susler.py` içinde kendi adıyla durur, anlatan yazı `City.FEST` içindedir; balon yalnızca Nevşehir’dedir. `sehir.py` içinde bir şehir değişirse ikisi de yeniden çizilmeli. Resimler yalnız gerektiğinde iner
- `css/globix.css` GLOBIX görünümü; sonundaki V4 bölümü elektrik mavisi kimliği, ortak düğme ve sekme biçimini, ülke haritasını tutar. `js/kure.js` ana menüdeki fotoğraf küresi (WebGL, olmazsa `img/ui/kure-sabit.webp`)
- `js/yol.js` ülke haritası: yol, duraklar, beş bölge, sandıklar, canlı süsler; manzaralar `img/ulke/<ülke><0–4>.webp` (telefon, orta bölüm) ve `…g.webp` (geniş ekran, bütün manzara); ikisi de `tools/3b/ulke.py` çiziminden `topla.py ulke` ile çıkar, ardından `hiza.py` `CY` değerlerini ölçer. Yolun ölçüleri iki dosyada aynı olmalı
- `tools/3b/` logo, simge, avatar, minyatür, küre ve kabartma harita çizimlerini üreten Blender betikleri; çıktıları `img/ui/`
- `css/harita.css` en son yüklenir: tam ekran dünya haritası, ülke yolu, durak taşları ve telefonun sade menüsü
- `js/stage.js` sonuç penceresi, öğretici, sıralama tablosu; `js/screens.js` ana menü, alt gezinme ve yeni sayfalar
- Yeni maraton teması, etkinlik tarihi ya da mekanik: `js/modes.js` başındaki listeler. Yeni görsel: `js/content.js`
- `js/gizlilik.js` gizlilik metni ve iletişim adresi; değişince `node tools/gizlilik.js` ile `gizlilik.html` yenilenir
- `js/tabs.js` aynı oyunun iki sekmede açılması ve ödüllerin bir kez verilmesi; kayıt birleştirme `js/store.js` içinde (`join`)
- Dil: kodda bütün yazılar Türkçedir. `js/i18n.js` başka dil seçiliyse yazıyı ekrana çıkarken çevirir. Bu dosya üretilir: çeviriler `tools/dil/*.txt` (`Türkçe|İngilizce|Almanca|İspanyolca|Fransızca`; `$` değişen parça, `<>` araya giren öğe, `tekil~çoğul`), üreten `node tools/dil.js`. Yeni bir yazı ekleyince satırını da ekle; eksikleri `node tools/test-dil.js kural|ilk|ekran|oyun` bulur. Kayıt: `js/store.js`
- `js/sayfalar.js` sekmeli sayfalar (görevler, profil, pasaport, koleksiyon, Günün Resmi, rekorlar, düello), `css/revizyon.css` bunların görünümü; en son yüklenir. Avatarlar `img/av/<sıra>.webp` ve büyük boyu `<sıra>b.webp`, adları `js/cizim.js` `AVN` (sıra kayıtta durur, değiştirme)
- `js/daily.js` Günün Resmi ödülleri, kişisel rekorlar; `js/share.js` paylaşım kartı ve başarı belgesi; `js/flags.js` bayraklar
- Görseller: `img/<kimlik>.jpg` (tr-1…tr-50, yn-1…yn-26 (Yunanistan), it-1…it-50 (İtalya), g-gr-1, g-gr-2, g-it-1, g-it-2 ve daily-1…daily-30 yapay zekâ üretimi; x-… gerçek fotoğraf). Paketten hazırlama: `python3 tools/gorsel.py <açılmış zip>`. Hepsi 1440 px: `tools/buyut.py` Real-ESRGAN ile büyütür (ücretsiz, işlemcide). Listelerdeki küçük görseller 50’şerlik tabakalardadır (`img/t/`); görsel eklenince `python3 tools/kucuk.py` çalıştır
- Aylık maraton: `js/modes.js` içinde `Marathon` (50 etap). Her ay `js/content.js` içindeki `TEAMS` listesinden sıradaki 50 yer gelir; yeni takım eklemek tekrarı geciktirir
GLOBIX denetimleri: `node tools/test-globix.js`
Beş oyuncu denemesi: `node tools/test-oyuncu.js 1` … `6`
Bölüm sayısı değişirse: `COUNTRIES` total, `STOPS`, `CFG.sizes`, `Special.MAP`, `ZOR` ve (gizem için) `Gizem.ROWS` birlikte değişir; harita resmi `tools/3b/ulke.py` + `topla.py` ile yeniden çizilir. Yunanistan’ın eski gr-27…50 kayıtları silinmez, puana ve toplam yıldıza sayılır (`SWAP`, `Kayit.GOC[2]`).

Test: `bash tools/run-all.sh /tmp/pa-log 1` … `34` (4. grup için sona açılmış görsel paketinin yolu). Sonsuz mod ekonomisi: `node tools/sim-endless.js`. Bölüm zorluğu: `node tools/sim-zorluk.js`. Harita: `tools/world.js`.

## Çevrimiçi kısım
Hesap, arkadaş ve yarış `js/net.js` + `js/social.js` içinde, ayarı `js/online.js` (null iken kapalı). Sunucu: Firebase ücretsiz plan; E-posta/Şifre girişi açık, Firestore kuralları `server/firestore.rules`.
Test: Firebase yerel sürümü (auth 9099, firestore 8085, proje `demo-atlas`) açıkken `node tools/test-net.js` ve ardından `node tools/test-boards.js`. Ses: `node tools/test-audio.js`. Müzikleri dosyaya yazıp ölçmek için: `node tools/muzik.js <klasör>`.

## Gizli modlar
Menüyü sade tutmak için Hafta Sonu Turnuvası ve Etkinlikler gizlidir; Aylık Maraton 20 bölüm bitince açılır. Ayar `js/config.js` içinde: `kapali` ve `maratonAt`. Bir modu açmak için adını `kapali` listesinden sil (`daily`, `tour`, `events`): menü, görevler, lig, pasaport, harita ve koleksiyon kendiliğinden uyar (`store.acik`). Testlerde `ACIK=1` gizli modları açar (`tools/orta.js`); oyuncunun gördüğü sade hali `tools/test-sade.js` sınar.

## Şehir hedefi, Günün Resmi, paylaşım, bölüm sayacı (V5.5)
- **Şehir:** 3. bölüm bitince ilk şehir (Nevşehir) ücretsiz canlanır (`CFG.city.gift`). Her bölümün sonunda `City.goal` sıradaki hedefi seçer: altını yeten ya da eksik şehir, sıradaki şehir, bir üst kademe. Her canlandırmada kutlama çıkar (`CityPic`, `Cheers`).
- **Günün Resmi:** eski günlük yarışın sade hali. 16 parça, 3 dakika, herkeste aynı resim ve dizilim, seri. Ayar: `CFG.daily`. Tek başına ligi açmaz.
- **Paylaşım:** `Gun` (`js/duel.js`). Bağlantı `#g-<yyyyaagg>-<hamle>-<saniye>-<sağlama>`; ad ve oyuncu kodu taşımaz, resmi tanışma penceresini beklemeden açar. Eski bir günün bağlantısı o günün resmini açar ama seriye ve altına yazılmaz. `CFG.daily.from` öncesi ve gelecek günler açılmaz; boyut ya da hamle payı değişirse eski günlerin dizilimi de değişir.
- **Kombo ve enerji:** her yeni doğru bağlantı komboyu bir artırır ve enerjiyi doldurur; enerji bitince yalnızca kombo sıfırlanır. Süre tahta boyuna göredir (`CFG.comboTime`: 3×3 5, 4×4 7, 5×5 9, 6×6 12, 7×7 ve üstü 15 sn). Rakamın rengi kombo seviyesi (`CFG.combos`), çubuğun rengi kalan süredir (`CFG.energy`), yazılar `CFG.cheers`. Zen'de kapalı (`pace: 0`). Bölümler dışındaki modlarda resme bakmak, arka plana almak ve yenilemek süreyi durdurmaz (`KSUR`, `beat`).
- **Sade başlangıç:** Türkiye 1-3. bölümlerde puan, kombo ve rekor kutusu yok (`R.simple`). Kombo 4. bölümde tanıtılır. 3. bölümü geçen oyuncu geri dönünce hepsini görür.
- **Bölüm sayacı:** `Sayac` (`js/store.js`). `sayac/basla` ve `sayac/<bölüm>` sayılarını birer artırır, başka hiçbir şey göndermez. Yalnızca bu sürümle başlayanlar sayılır. Ayarlar, Gizlilik ekranından kapatılır; tarayıcısı izleme istemeyen sayılmaz. **Çalışması için `server/canli-kurallar.json` Firebase konsolunda yayınlanmalıdır**; yayınlanana kadar sayılar cihazda bekler. Okuma: Firebase konsolu, Realtime Database, Veri, `sayac`.

## Rekor Yarışı, Gizemli Yapbozlar, kayıt yedeği (V6)
- **Sonsuz sayfası:** iki sekme. *Rekor Yarışı* (`js/rekor.js`) tohumdan kurulur: aynı tohum herkese aynı fotoğrafları ve dizilişleri verir. İpucu, ek hak ve altınla devam yoktur. Sonuç `S.endless` ve meydan okumalar `S.rk` içinde. Bağlantı `#r-<tohum>-<puan>-…-<sağlama>`. *Zen Modu* `Zen` (`js/modes.js`), puanı yarışa karışmaz.
- **Gizemli Yapbozlar:** `js/gizem.js`. Parçalar saklanmaz, tamamlanan bölümden hesaplanır; `S.giz` yalnızca ödül günüdür. Yeni ülke için `Gizem.ALL` listesine iki satır, `tools/3b/gizem.py` içindeki `SAHNE` listesine iki sahne eklenir. Çıktılar `img/g-<ülke>-<1|2>.webp` (gündüz), `…n.webp` (gece, ikisi de 2048 px) ve `…k.webp` (300 px küçük) olur.
- **Kayıt:** `js/kayit.js`. `S.sv` içerik sürümü, `Kayit.GOC` yükseltme adımları. Yükseltmeden önceki hâl `puzzle-atlas-v1-surum`, geri yüklemeden önceki hâl `-geri` anahtarında durur. Dosyaya alma ve geri yükleme Ayarlar’da. Kendiliğinden bulut kaydı için sunucu gerekir; GitHub Pages yalnızca dosya sunar.
- **Görünüm:** `css/cila.css` en son yüklenir. Taşlar `js/board.js` içinde tuvale çizilir; fotoğraf eğilmez, birleşen kenarda çizgi ve gölge kalmaz. Arka plan `tools/3b/gok.py`, minyatürlerin mat malzemesi `tools/3b/ortak.py` `mat`.
- Testler: `node tools/test-rekor.js <kural|akis|ekran>`, `node tools/test-gizem.js <kazan|gecmis|ekran|yedek>`.

## Site paketi
`python3 tools/paket.py <boş klasör>` siteye yüklenecek zip’i üretir (V8.2: 175 MB). Büyük fotoğraflar aynı pikselde WebP olur; oyunun kendi dosyaları değişmez.
