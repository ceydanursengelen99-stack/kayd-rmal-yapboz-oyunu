// Ödüllü reklam katmanı. Gerçek SDK için aynı arayüzle bir sağlayıcı yazıp Ads.provider'a ata:
//   show(placement) -> Promise<boolean>   (true yalnızca reklam sonuna kadar izlenirse)
const Ads = {
  provider: null, busy: false,
  // grant en fazla bir kez çalışır; yarıda kapatılırsa hiç çalışmaz.
  async rewarded(placement, grant) {
    if (Ads.busy) return false;
    Ads.busy = true;
    try { const ok = await Ads.provider.show(placement) === true; if (ok) grant(); return ok; }
    catch { return false; }
    finally { Ads.busy = false; }
  },
};
const DemoAds = {
  seconds: 5, ui: null,       // ui: DemoAd bileşeni bağlanınca dolar
  show: placement => new Promise(res => { let end = false; DemoAds.ui({ placement, done: ok => { if (!end) { end = true; DemoAds.ui(null); res(ok); } } }); }),
};
Ads.provider = DemoAds;
