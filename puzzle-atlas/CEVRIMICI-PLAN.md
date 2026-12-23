# Gerçek çevrimiçi rekabet planı

**Şu anki durum:** Yayındaki oyunda çevrimiçi sistem kapalı. Arkadaş düellosu kodla taşınan, sırayla oynanan bir yarıştır; eş zamanlı değildir. Kod denetimi yanlışlıkla ya da basitçe değiştirilmiş skorları eler, kararlı bir hileciyi durdurmaz. Bunun için sunucu gerekir.

## Hazır olan ve eksik olan

| Parça | Durum |
|---|---|
| Kullanıcı kimliği (kullanıcı adı, şifre) | Kodu var (`js/net.js`), sunucuya bağlı değil |
| Kalıcı veri tabanı ve kayıt eşitleme | Kodu ve erişim kuralları var (`server/firestore.rules`), bağlı değil |
| Arkadaşlık isteği, kabul, silme | Kodu var, bağlı değil |
| Yarış daveti ve sonuç | Kodu var, bağlı değil |
| Skor doğrulama | **Yok.** Kurallar yalnızca sınırları denetler, puanı oyuncunun cihazı bildirir |
| Eş zamanlı oyun | **Yok.** İki oyuncu ayrı ayrı başlar, rakibin ilerlemesi aralıklarla yenilenir |

## Aşamalar

1. **Bağlantı.** Firebase projesi açılır, E-posta/Şifre girişi etkinleştirilir, kurallar yüklenir, `js/online.js` doldurulur. Artifact sayfası dış sunucuya bağlanamayabileceği için oyun GitHub Pages’te çalıştırılır. Gizlilik metni önce güncellenir.
2. **Kimlik ve davet.** Kodlu düellolar hesaba taşınır. Düello belgesi: kimlik, iki oyuncu, görsel, tohum, hamle hakkı, süre, durum (bekliyor, kabul, oynanıyor, bitti), sonuçlar. Durum yalnızca ileri gider, sonuç bir kez yazılır.
3. **Skor doğrulama.** Oyun, puan yerine hamle listesini ve zamanlarını gönderir. Sunucudaki işlev aynı `js/engine.js` ile tahtayı baştan oynatıp puanı kendisi hesaplar. Başlangıç ve bitiş saatini de sunucu tutar. Sıralamalar ancak bundan sonra güvenilir olur.
4. **Eş zamanlı yarış.** İki oyuncu “hazırım” deyince sunucu ortak bir başlangıç anı verir. İlerleme canlı kanaldan gider, bağlantı koparsa 20 saniye beklenir, dönmeyen oyuncunun son durumu sayılır.
5. **Açılış öncesi.** Hesap silme, uygunsuz ad bildirimi, istek sınırı, iki gerçek telefonla deneme.

## Karar gerektirenler
- 3. aşamadaki sunucu işlevi Firebase’in ücretli planını gerektirebilir. Güncel fiyat, başlamadan önce Firebase’in sitesinden kontrol edilmeli.
- Hesap açılınca KVKK ve mağaza kuralları için gizlilik metni ile bir iletişim adresi zorunlu hâle gelir.

## Sunucu kurulumu (hesap sahibinin yapacağı adımlar)
1. https://console.firebase.google.com > proje oluştur (Google Analytics kapalı).
2. Authentication > Get started > Email/Password > Enable.
3. Firestore Database > Create database > konum: Avrupa (sonradan değişmez) > production mode.
4. Firestore > Rules: `server/firestore.rules` içeriğini yapıştır > Publish.
5. Project settings > General: Project ID ve Web API Key. Bu ikisi gizli değildir. Hizmet hesabı anahtarı (JSON) hiçbir yere yazılmaz.
6. GitHub deposu > Settings > Pages > Deploy from a branch > main, / (root).

Sonra `js/online.js` içindeki `SUNUCU` doldurulur ve `node tools/gizlilik.js` çalıştırılır. Claude sayfasında oyun çevrimdışı kalır: sayfa dış sunucuya bağlanamaz, sayfanın kendi veritabanına da bağlantıyla gelen misafirler yazamaz.
