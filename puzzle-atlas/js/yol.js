// Bölüm yolunun bölgeleri ve 3B minyatürleri. Minyatürler tek sayfada durur: img/ui/mini.webp, 6×4 hücre (tools/3b/minyatur.py)
const MINI = 'kule kubbe sutun ev dag traverten cam koy selale balon baca lale kilim davul cay cezve cini baklava kizkulesi kopru beyaz zeytin amfora degirmen'.split(' ');
const YOL = (() => {
  const TR = [['Tarih ve şehirler', ['kule', 'kubbe', 'sutun', 'ev']], ['Doğa ve manzaralar', ['dag', 'traverten', 'cam', 'koy', 'selale']], ['Kültür ve gelenekler', ['kilim', 'lale', 'davul', 'ev']], ['Mutfak ve el sanatları', ['cay', 'cini', 'baklava', 'cezve']], ['Türkiye’nin simgeleri', ['balon', 'kizkulesi', 'kopru', 'baca', 'kubbe', 'degirmen']]];
  const GR = [['Beyaz adalar', ['beyaz', 'koy', 'degirmen', 'zeytin']], ['Antik kentler', ['sutun', 'amfora', 'zeytin']], ['Mavi koylar', ['koy', 'beyaz', 'dag']], ['Bağlar ve zeytinlikler', ['zeytin', 'amfora', 'cam']], ['Efsaneler ülkesi', ['sutun', 'dag', 'amfora']]];
  return { zones: c => c === 'gr' ? GR : TR };
})();
const Mini = ({ k, s = 90, c = '' }) => { const i = Math.max(0, MINI.indexOf(k)); return html`<s class=${'mini ' + c} aria-hidden="true" style=${{ width: s + 'px', height: s + 'px', backgroundPosition: `${i % 6 * 20}% ${(i / 6 | 0) / 3 * 100}%` }}/>`; };
