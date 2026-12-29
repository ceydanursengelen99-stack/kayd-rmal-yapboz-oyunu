// Bölüm zorluğu: hamlelerinin belli bir oranı boşa giden oyuncuların bölümü ilk denemede bitirme payı. node tools/sim-zorluk.js
// Gerçek oyuncu verisi değildir; eğrinin düzgün olup olmadığını gösterir. %40 savrukluk "sıradan oyuncu" sayılır.
const fs=require('fs'),vm=require('vm'),J=f=>fs.readFileSync(__dirname+'/../js/'+f,'utf8');
const {CFG,Engine,L,Z}=vm.runInNewContext(['config','engine','levels','content'].map(f=>J(f+'.js')).join('')+';({CFG,Engine,L:LEVELS,Z:ZOR})',{});
const pool={};for(const n of [3,4,5,6])pool[n]=[...Array(40)].map((_,i)=>Engine.solve(Engine.shuffle(n,Engine.rng(i+9)),n));
const pay=(l,w,h=0)=>{const r=Engine.rng(l.no*50+7);let win=0;const N=2000;for(let k=0;k<N;k++){const par=pool[l.n][k%40],lim=Math.ceil(par*CFG.moveFactor(l.r,Z[l.id],l.n))+Math.ceil(par*h);let u=par;for(let i=0;i<par;i++)while(r()<w)u++;if(u<=lim)win++}return Math.round(win/N*100)};
let bad=0;const ok=(c,m)=>{console.log((c?'GEÇTİ ':'KALDI ')+m);if(!c)bad++};
for(const c of ['tr','gr','it']){const A=L.filter(l=>l.country===c),P=A.map(l=>pay(l,.4));console.log(c,'%40 savruk:',P.join(' '));
  for(const w of [.2,.5])console.log(c,`%${w*100} savruk:`,A.map(l=>pay(l,w)).join(' '));
  ok(Math.min(...P)>=65,c+': sıradan oyuncu için en zor bölüm %'+Math.min(...P)+' (en az 65)');
  const d=P.slice(1).map((x,i)=>P[i]-x),m=Math.max(...d);ok(m<=15,c+`: art arda iki bölüm arasında en büyük düşüş ${m} puan (${d.indexOf(m)+1}→${d.indexOf(m)+2}, en çok 15)`);
  ok(P.slice(c==='gr'?18:35).reduce((a,b)=>a+b)/(c==='gr'?8:15)<P.slice(5,14).reduce((a,b)=>a+b)/9-3,c+': son bölümler ilk bölümlerden hâlâ zor');
  const h=A.slice(-1)[0];ok(pay(h,.5,.3)>=pay(h,.5)+20,c+`: çok zorlanan oyuncuda destek işe yarıyor (son bölüm %${pay(h,.5)} → %${pay(h,.5,.3)})`)}
process.exit(bad?1:0)
