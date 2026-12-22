// Sonsuz modun hamle ekonomisi: çözücünün üstüne, oranı `boş` olan boşa hamle eklenmiş oyuncular. node tools/sim-endless.js
const fs=require('fs'),vm=require('vm'),J=f=>fs.readFileSync(__dirname+'/../js/'+f,'utf8');
const {CFG,Engine}=vm.runInNewContext(J('config.js')+J('engine.js')+';({CFG,Engine})',{}),E=CFG.endless,cap=E.carry||(()=>1e9),gc=E.giftCap??1e9;
const pool={};for(const n of [3,4,5])pool[n]=[...Array(60)].map((_,i)=>Engine.solve(Engine.shuffle(n,Engine.rng(i+9)),n));
for(const w of [0,.15,.3,.5,.8]){const r=[],l=[];for(let g=0;g<200;g++){const rnd=Engine.rng(g*7+1),pk=n=>pool[n][rnd()*60|0];let st=1,par=pk(3),left=Math.ceil(par*E.startFactor);
  for(;st<60;){const waste=[...Array(par)].reduce(a=>a+(rnd()<w),0),gift=Math.min(gc,Math.floor(par*(1-w)**2/5)*E.comboGift);left+=gift-par-waste;if(left<0)break;st++;par=pk(E.size(st));left=Math.min(left,cap(par))+Math.ceil(par*E.gain(st))}r.push(st);l.push(left)}
  r.sort((a,b)=>a-b);console.log(`boşa hamle %${w*100}: ortanca ${r[100]-1} görsel, en iyi %10 ${r[180]-1}, en kötü %10 ${r[20]-1}`)}
