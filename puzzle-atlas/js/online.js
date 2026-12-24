// Çevrimiçi hesap ayarı. SUNUCU null iken oyun kayıtsız ve tek kişilik çalışır.
// Firebase projesi açılınca: { key: 'AIza…', project: 'proje-kimligi' }  (bu iki değer gizli değildir; veriyi server/firestore.rules korur)
// Doldurduktan sonra: node tools/gizlilik.js (gizlilik metni hesaplı sürüme geçer)
const SUNUCU = null;
// Claude sayfası dış sunucuya bağlanamaz; oyun orada çevrimdışı kalır, GitHub Pages adresinde çevrimiçi olur.
const ONLINE = SUNUCU && !/claude/.test(globalThis.location?.hostname || '') ? SUNUCU : null;
// Kodla düelloda rakibi canlı görmek: Firebase Realtime Database adresi, 'https://….firebasedatabase.app'. Hesap gerekmez.
// Adres gizli değildir; yazılabilecekleri server/canli-kurallar.json sınırlar. Doldurduktan sonra: node tools/gizlilik.js
const CANLI_ADRES = 'https://globix-89fc0-default-rtdb.europe-west1.firebasedatabase.app';
const CANLI = CANLI_ADRES && !/claude/.test(globalThis.location?.hostname || '') ? CANLI_ADRES : null;
