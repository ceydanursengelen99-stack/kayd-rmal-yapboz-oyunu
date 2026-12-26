// Gizlilik metni: Ayarlar > Gizlilik ve gizlilik.html buradan gelir (değişince: node tools/gizlilik.js).
// ILETISIM: mağazaya koymadan önce e-posta adresini yaz. Boşken metinde iletişim bölümü görünmez.
// Çevrimiçi hesap açılınca (js/online.js) alttaki HESAP bölümü kendiliğinden devreye girer. Reklam/ölçüm eklenirse metin önce güncellenmeli.
const ILETISIM = '';
const GIZLILIK = {
  tarih: '23 Aralık 2026',
  ozet: 'GLOBIX kişisel bilgi toplamaz. Üyelik, reklam ve kullanım takibi yoktur. İlerlemen yalnızca kendi cihazında durur.',
  bolum: [
    ['Cihazında saklananlar', 'Oyuna yazdığın ad ve seçtiğin görünüm, bölüm ilerlemen, puanların, altınların, ayarların, düello ve meydan okuma geçmişin, eklediğin arkadaşların adı ile oyuncu kodu. Bunlar tarayıcının kayıt alanında tutulur, bize gönderilmez. Adın yerine takma ad kullanabilirsin.'],
    ['Paylaştığında', 'Düello kodunda ve meydan okuma bağlantısında oyundaki adın, oyuncu kodun ve o oyunun sonucu bulunur. Günün Resmi bağlantısında ad ve kod yoktur; yalnızca gün, hamle ve süre vardır. Kod, bağlantı ya da paylaşım kartı yalnızca sen gönderirsen ve yalnızca seçtiğin kişiye gider. Bağlantıyı alan herkes içindeki adı ve sonucu görebilir. Göndermek için kullandığın uygulamanın kendi kuralları geçerlidir.'],
    ['Oyunun yayınlandığı site', 'Oyunun dosyaları bir internet sitesinden yüklenir. Her sitede olduğu gibi, barındırma hizmeti IP adresi ve tarayıcı türü gibi bağlantı bilgilerini kendi kurallarına göre işleyebilir.'],
    ['Dış bağlantılar', 'Fotoğraf kaynakları Flickr ve Creative Commons sayfalarına bağlantı verir. Bu siteler yalnızca bağlantıya dokunursan açılır ve kendi gizlilik kurallarını uygular.'],
    ['Çocuklar', 'Oyun çocuklardan da kişisel bilgi istemez. Oyun içinde sohbet, gerçek parayla satın alma ve reklam yoktur.'],
    ['Kayıtlarını silmek', 'Ayarlar bölümündeki “Bütün ilerlemeyi sil” düğmesi cihazındaki oyun kayıtlarını siler ve oyunu baştan başlatır. Tarayıcının site verilerini temizlemek de aynı işi görür. Silinen ilerleme geri getirilemez.'],
    ['Değişiklikler', 'Oyuna hesap, sıralama ya da reklam gibi veri kullanan bir özellik eklenirse bu metin önce güncellenir ve tarihi değişir.'],
  ].concat(ILETISIM ? [['İletişim', 'Soruların için: ' + ILETISIM]] : []),
};
// Hesaplı sürüm: metindeki "bize gönderilmez" gibi cümleler artık doğru olmadığından değiştirilir.
if (typeof ONLINE !== 'undefined' && ONLINE) {
  GIZLILIK.ozet = 'Hesap açmadan oynarsan ilerlemen yalnızca kendi cihazında durur. Hesap açarsan oyun adın, puanların ve ilerlemen sunucuda saklanır. E-posta, telefon ya da gerçek ad istenmez. Reklam ve kullanım takibi yoktur.';
  const B = GIZLILIK.bolum, put = (k, t) => { B.find(b => b[0] === k)[1] = t; };
  put('Cihazında saklananlar', B[0][1].replace('kayıt alanında tutulur, bize gönderilmez.', 'kayıt alanında tutulur. Hesap açmadıysan sunucuya gönderilmez.'));
  B.splice(1, 0,
    ['Hesap açarsan sunucuda saklananlar', 'Kullanıcı adın, seçtiğin görünüm, seviyen, ligin, puanların, oyuncu kodun, oyun ilerlemenin bir kopyası, arkadaşlıkların ve arkadaş yarışlarının sonuçları. Bunlar Google’ın Firebase hizmetinde tutulur; Google, bağlantı sırasında IP adresini de işler. Şifreni Firebase saklar, biz göremeyiz. Kullanıcı adı olarak gerçek adını yazmamanı öneririz.'],
    ['Başkalarının gördükleri', 'Kullanıcı adın, görünümün, seviyen, ligin ve sıralamalardaki puanların hesabı olan öteki oyunculara görünebilir. İlerleme kopyanı oyun içinde yalnızca sen açabilirsin. Arkadaş yarışını yalnızca iki oyuncu görür. Sunucuyu yöneten kişi teknik olarak kayıtlara erişebilir.'],
    ['Hesabını silmek', 'Ayarlar bölümündeki “Hesabımı sil” düğmesi hesabını, adını, ilerleme kopyanı, arkadaşlıklarını ve sıralamalardaki son kayıtlarını siler. Şifreni unutursan geri alma yolu yoktur, çünkü e-posta istemiyoruz.']);
  put('Çocuklar', 'Oyun çocuklardan gerçek ad, e-posta ya da telefon istemez. Çocukların hesap açarken bir büyüğüne danışması gerekir. Oyun içinde sohbet, gerçek parayla satın alma ve reklam yoktur.');
  put('Değişiklikler', 'Veri kullanımı değişirse bu metin önce güncellenir ve tarihi değişir.');
}
// Canlı düello: yalnızca kodla düello sırasında veri gider
if (typeof CANLI_ADRES !== 'undefined' && CANLI_ADRES) {
  const B = GIZLILIK.bolum; if (!(typeof ONLINE !== 'undefined' && ONLINE)) { GIZLILIK.ozet = 'GLOBIX üyelik, e-posta ya da telefon istemez. Reklam ve kişisel takip yoktur. İlerlemen kendi cihazında durur. Kodla düello yaparken oyundaki adın ve o oyunun durumu sunucu üzerinden arkadaşına gider. Bir de hangi bölümün kaç kez bitirildiği adsız olarak sayılır; istersen kapatabilirsin.'; B[0][1] = B[0][1].replace('bize gönderilmez.', 'düello ve adsız bölüm sayımı dışında sunucuya gönderilmez.'); }
  B.splice(1, 0, ['Kodla düelloda sunucuya gidenler', 'Düello kodu oluşturduğunda ya da girdiğinde oyundaki adın, avatarın, seviyen, oyuncu kodun, yüzde kaç tamamladığın, hamle sayın, sonuçların ve saat Google’ın Firebase hizmetine yazılır. Bunları düello kodunu bilen herkes görebilir. Google, bağlantı sırasında IP adresini de işler. Ad olarak takma ad kullanmanı öneririz.'],
    ['Adsız bölüm sayımı', 'Oyuna yeni başlayan biri ilk bölümü açtığında ve bir bölümü ilk kez bitirdiğinde o bölümün sayacı bir artar. Böylece oyuncuların en çok hangi bölümde bıraktığını görüp orayı düzeltiriz. Sayaca adın, oyuncu kodun, puanın ya da cihazını tanıtan bir bilgi yazılmaz ve sayılar kimseye bağlanamaz. Sayaç Google’ın Firebase hizmetinde durur; Google, bağlantı sırasında IP adresini de işler. Ayarlar, Gizlilik ekranındaki “Adsız bölüm sayımı” düğmesiyle kapatabilirsin.']);
  GIZLILIK.tarih = '26 Aralık 2026';
}

