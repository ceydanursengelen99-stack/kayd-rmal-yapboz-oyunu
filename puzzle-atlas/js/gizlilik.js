// Gizlilik metni: Ayarlar > Gizlilik ve gizlilik.html buradan gelir (değişince: node tools/gizlilik.js).
// ILETISIM: mağazaya koymadan önce e-posta adresini yaz. Boşken metinde iletişim bölümü görünmez.
// Çevrimiçi hesap (js/online.js) ya da reklam/ölçüm eklenirse bu metin önce güncellenmeli.
const ILETISIM = '';
const GIZLILIK = {
  tarih: '23 Aralık 2026',
  ozet: 'Puzzle Atlas kişisel bilgi toplamaz. Üyelik, reklam ve kullanım takibi yoktur. İlerlemen yalnızca kendi cihazında durur.',
  bolum: [
    ['Cihazında saklananlar', 'Oyuna yazdığın ad ve seçtiğin görünüm, bölüm ilerlemen, puanların, altın ve jokerlerin, ayarların, düello geçmişin ve eklediğin arkadaşların adı ile oyuncu kodu. Bunlar tarayıcının kayıt alanında tutulur, bize gönderilmez. Adın yerine takma ad kullanabilirsin.'],
    ['Paylaştığında', 'Düello kodunda oyundaki adın, oyuncu kodun ve o oyunun sonucu bulunur. Kod ya da paylaşım kartı yalnızca sen gönderirsen ve yalnızca seçtiğin kişiye gider. Göndermek için kullandığın uygulamanın kendi kuralları geçerlidir.'],
    ['Oyunun yayınlandığı site', 'Oyunun dosyaları bir internet sitesinden yüklenir. Her sitede olduğu gibi, barındırma hizmeti IP adresi ve tarayıcı türü gibi bağlantı bilgilerini kendi kurallarına göre işleyebilir.'],
    ['Dış bağlantılar', 'Fotoğraf kaynakları Flickr ve Creative Commons sayfalarına bağlantı verir. Bu siteler yalnızca bağlantıya dokunursan açılır ve kendi gizlilik kurallarını uygular.'],
    ['Çocuklar', 'Oyun çocuklardan da kişisel bilgi istemez. Oyun içinde sohbet, gerçek parayla satın alma ve reklam yoktur.'],
    ['Kayıtlarını silmek', 'Ayarlar bölümündeki “Bütün ilerlemeyi sil” düğmesi cihazındaki oyun kayıtlarını siler ve oyunu baştan başlatır. Tarayıcının site verilerini temizlemek de aynı işi görür. Silinen ilerleme geri getirilemez.'],
    ['Değişiklikler', 'Oyuna hesap, sıralama ya da reklam gibi veri kullanan bir özellik eklenirse bu metin önce güncellenir ve tarihi değişir.'],
  ].concat(ILETISIM ? [['İletişim', 'Soruların için: ' + ILETISIM]] : []),
};
