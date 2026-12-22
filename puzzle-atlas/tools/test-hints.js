// İpucunu körü körüne izleyen oyuncu hamle hakkı içinde bitirebiliyor mu?
const fs=require('fs'),vm=require('vm'),path=require('path'),J=f=>fs.readFileSync(path.join(__dirname,'../js',f),'utf8');
const {CFG,Game}=vm.runInNewContext(J('config.js')+J('engine.js')+';({CFG,Game})',{});
for(const [n,no,N] of [[3,1,300],[4,10,150],[5,17,120],[5,20,60],[6,45,25]]){let fail=0,worst=0;for(let s=0;s<N;s++){const G=Game.create({n,seed:s*7+no,factor:CFG.moveFactor(no)});while(!G.won&&G.left>0){const m=G.hint();G.move(m.from,m.dr,m.dc)}if(!G.won)fail++;worst=Math.max(worst,G.used/G.budget)}console.log(`${n}×${n} bölüm ${no}: ${N} oyunda ${fail} takılma, en kötü kullanım %${Math.round(worst*100)}`)}
