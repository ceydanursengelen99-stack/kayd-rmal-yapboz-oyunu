// Aynı oyunun birden fazla sekmede açılması. Bir oyunu tek sekme yürütür: son açan devralır, öteki donar ve sonuç yazamaz.
const Tabs = {
  id: Math.random().toString(36).slice(2), KEY: 'pa-sekme',
  map() { try { return JSON.parse(localStorage.getItem(Tabs.KEY)) || {}; } catch { return {}; } },
  take(k) { const { [k]: _, ...m } = Tabs.map(); try { localStorage.setItem(Tabs.KEY, JSON.stringify(Object.fromEntries([...Object.entries(m).slice(-40), [k, Tabs.id]]))); } catch {} },
  mine(k) { const v = Tabs.map()[k]; return !v || v === Tabs.id; },      // sahiplik bırakılmaz: uyuyan bir sekme uyanınca eski oyunu bitiremesin
  // Kaydı değiştiren işlemler önce diskteki en yeni kaydı alır; aynı ödül iki sekmeden iki kez kazanılamaz
  guard() {
    let deep = 0; const wrap = (o, names) => names.forEach(n => { const f = o[n]; o[n] = (...a) => { if (!deep) store.sync(); deep++; try { return f.apply(o, a); } finally { deep--; } }; });
    wrap(store, ['winLevel', 'endEndless', 'claimStop', 'claimCountry', 'claimLogin', 'buy']); wrap(Meta, ['claim', 'claimSeal']); wrap(Marathon, ['claim']); wrap(City, ['raise', 'claimRent']); wrap(Skin, ['buy', 'wear']); wrap(Modes, ['finish']); wrap(Chal, ['from', 'take']);
    wrap(Room, ['open', 'add']); wrap(Duel, ['create', 'accept', 'drop', 'take', 'add', 'unfriend']);
  },
};
Tabs.guard();
