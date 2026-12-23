// Sonsuz modun hamle ekonomisi: çözücünün üstüne, oranı `boş` olan boşa hamle eklenmiş oyuncular. node tools/sim-endless.js
const fs=require('fs'),vm=require('vm'),J=f=>fs.readFileSync(__dirname+'/../js/'+f,'utf8');
const {CFG,Engine,Game}=vm.runInNewContext(J('config.js')+J('engine.js')+';({CFG,Engine,Game})',{}),E=CFG.endless,cap=E.carry||(()=>1e9),gc=E.giftCap??1e9;
const pool={};for(const n of [3,4,5,6])pool[n]=[...Array(60)].map((_,i)=>Engine.solve(Engine.shuffle(n,Engine.rng(i+9)),n));
for(const w of [0,.15,.3,.5,.8]){const r=[],l=[];for(let g=0;g<200;g++){const rnd=Engine.rng(g*7+1),pk=n=>pool[n][rnd()*60|0];let st=1,par=pk(3),left=Math.ceil(par*E.startFactor);
  for(;st<60;){const waste=[...Array(par)].reduce(a=>a+(rnd()<w),0),gift=Math.min(gc,Math.floor(par*(1-w)**2/5)*E.comboGift);left+=gift-par-waste;if(left<0)break;st++;par=pk(E.size(st));left=Math.min(left,cap(par))+Math.ceil(par*E.gain(st))}r.push(st);l.push(left)}
  r.sort((a,b)=>a-b);console.log(`boşa hamle %${w*100}: ortanca ${r[100]-1} görsel, en iyi %10 ${r[180]-1}, en kötü %10 ${r[20]-1}`)}

// Puan: tahtayı çözücüyle bitiren bir oyuncunun görsel başına kazancı; renk eşikleri (CFG.tints) buna göre kaçıncı görselde geçilir
const T={3:20,4:35,5:60,6:95};for(const w of [0,.4]){const P={};for(const n of [3,4,5,6]){let t=0;const N=n>4?3:8;for(let k=0;k<N;k++){const g=Game.create({n,seed:k+3,factor:9,endless:true}),rnd=Engine.rng(k+1);let i=0;while(!g.won&&i++<200){if(rnd()<w){g.combo=0;g.used++}const m=g.hint();if(!m)break;g.move(m.from,m.dr,m.dc)}t+=g.score+15*E.moveBonus+T[n]*E.secBonus}P[n]=Math.round(t/N)}
  let sum=0,at={};for(let s=1;s<=200;s++){sum+=P[E.size(s)];for(const [v] of CFG.tints)if(v&&sum>=v&&!at[v])at[v]=s}console.log('boşa hamle %'+w*100,'görsel başına',JSON.stringify(P),'eşik → görsel',JSON.stringify(at))}
