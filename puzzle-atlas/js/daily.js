// Ödül kutuları ve Günün Resmi'nin geri sayımı. Sayfanın kendisi js/sayfalar.js içinde.
function StopClaim({ s }) {
  const [got, set] = useState(false);
  return html`<div class="claim" id=${'claim-' + s.id}><${I3} k=${got ? 'chesto' : 'chest'} s=${52}/><span><b>${s.name} tamam!</b><small>${got ? 'Ödülün eklendi' : `${s.gold} altın`}</small></span>${got ? html`<${Icon} k="check"/>` : html`<button class="cta" onClick=${() => { if (store.claimStop(s)) { set(true); Sound.play('chest'); } }}>Al</button>`}</div>`;
}
function CountryClaim({ c, open }) {
  return html`<div class="claim big" id=${'claim-' + c.code}><${I3} k="trophy" s=${48}/><span><b>${c.name} tamamlandı!</b><small>${num(CFG.countryGold(c))} altın</small></span><button class="cta" onClick=${() => { if (store.claimCountry(c)) { Sound.play('chest'); open({ k: 'travel', code: c.code }); } }}>Al</button></div>`;
}
const until = () => { const s = (Cal.ends.day() - Cal.now()) / 1000; return `${s / 3600 | 0} sa ${String(s / 60 % 60 | 0).padStart(2, '0')} dk`; };
