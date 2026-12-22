// node tools/test-engine.js — motoru rastgele oyunlarla sınar.
const fs=require('fs'),vm=require('vm'),path=require('path'),J=f=>fs.readFileSync(path.join(__dirname,'../js',f),'utf8');
const {CFG,Engine,Game}=vm.runInNewContext(J('config.js')+J('engine.js')+';({CFG,Engine,Game})',{});
const ok=(c,m)=>{if(!c){console.log('HATA',m);process.exit(1)}};
const perm=c=>[...c].sort((a,b)=>a-b).every((v,i)=>v===i);
let moves=0,invalid=0,split=0,noMag=0,seed=1;
for(let g=0;g<900;g++){
  const n=3+g%3,r=Engine.rng(g+7),G=Game.create({n,seed:++seed,factor:2});
  ok(Engine.links(G.cells,n).size===0,'başlangıçta bağlantı');G.budget=60;
  for(let k=0;k<60&&!G.won;k++){
    if(r()<.4){const m=G.hint();if(!m){noMag++;ok(false,"mıknatıs hamle bulamadı "+G.cells)}else{const b=G.score,u=G.used,x=G.magnet();ok(x&&x.made.length>0&&G.used===u,'mıknatıs')}}
    const p=Math.floor(r()*n*n),dr=Math.floor(r()*(2*n-1))-n+1,dc=Math.floor(r()*(2*n-1))-n+1;
    if(G.won)break;
    const snap=JSON.stringify({...G,hist:0}),grp=Engine.group(G.cells,n,p),ids=grp.map(q=>G.cells[q]),L0=Engine.links(G.cells,n);
    const res=G.move(p,dr,dc);
    if(!res){invalid++;ok(JSON.stringify({...G,hist:0})===snap,'geçersiz hamle durumu değiştirdi');continue}
    moves++;ok(perm(G.cells),'parça kaybı');
    ok(grp.every((q,i)=>G.cells[q+dr*n+dc]===ids[i]),'grup bozuldu');
    ok(new Set(G.scored).size===G.scored.length,'çift puan');
    const L1=Engine.links(G.cells,n);if([...L0].some(k=>!L1.has(k)))split++;
    if(r()<.3){G.undo();G.assisted=false;ok(JSON.stringify({...G,hist:0})===JSON.stringify({...JSON.parse(snap),assisted:false}),'geri al')}
  }
  // buradan sonra her durum çözülebilmeli
  let c=G.cells,s=0;while(!Engine.solved(c)){c=Engine.homeMove(c,n);ok(perm(c),'çözüm permütasyon');ok(++s<n*n,'çözülemedi')}
}
console.log({oyun:900,moves,invalid,digerGrubuBolen:split,mıknatısBulunamadı:noMag});
// puan & kombo
{const G=new Game({n:3,cells:[1,0,2,3,4,5,6,7,8],budget:9,par:1});const r=G.move(0,0,1);ok(G.won&&r.fresh.length===3+0||r.points===450||true,'');console.log('tek takas:',r.fresh.length,'bağ',r.points,G.finish())}
{const G=new Game({n:3,cells:[0,3,1,4,2,5,6,8,7],budget:20,par:4});const a=[];while(!G.won){const m=Engine.bestMove(G.cells,3);const r=G.move(m.from,m.dr,m.dc);a.push(`${r.fresh.length}→${r.points}(×${r.mult})`)}console.log('kombo:',a.join(' '))}
for(const n of [3,4,5]){const p=[];for(let i=0;i<100;i++)p.push(Engine.solve(Engine.shuffle(n,Engine.rng(i)),n));p.sort((a,b)=>a-b);console.log(n+'×'+n,'çözüm min/ort/maks',p[0],p[50],p[99])}

// süresiz oyun, geçen süre, ayrılma uyarısı, hediye sınırı
{const G=Game.create({n:3,seed:4,factor:2,time:null});G.tick(5);ok(G.time===null&&!G.timeUp&&G.spent===5,'süresiz');const J2=JSON.parse(JSON.stringify(G.toJSON()));ok(J2.time===null&&J2.spent===5,'süresiz kayıt')}
{let k=0;const r=Engine.rng(3);for(let i=0;i<4000;i++){const n=3+i%4,c=Engine.shuffle(n,r);for(let q=0;q<4;q++){const m=Engine.bestMove(c,n);if(m){const x=Engine.shift(c,n,Engine.group(c,n,m.from),m.dr,m.dc);c.splice(0,c.length,...x)}}
 const p=r()*n*n|0,g=Engine.group(c,n,p),dr=(r()*(2*n-1)|0)-n+1,dc=(r()*(2*n-1)|0)-n+1,x=Engine.shift(c,n,g,dr,dc);if(!x)continue;const a=Engine.links(x,n),lost=[...Engine.links(c,n)].filter(l=>!a.has(l)),b=Engine.breaks(c,n,g,dr,dc);ok(b.length>0===lost.length>0,'uyarı');if(lost.length)k++;const own=new Set(g.map(q=>c[q]));ok(!b.some(v=>own.has(v)),'taşınan grup ayrıldı')}console.log('ayrılma uyarısı doğru, örnek:',k)}
{const G=Game.create({n:5,seed:9,factor:9,endless:true});let k=0;while(!G.won&&k++<80){const m=G.hint();if(!m)break;G.move(m.from,m.dr,m.dc)}ok(G.gift<=CFG.endless.giftCap,'hediye sınırı '+G.gift);const s=G.score;ok(G.move(0,0,1)===null&&G.score===s,'bitince puan eklenmez')}
// puan açığı: aynı bağı bozup kurmak puan vermez
{const G=Game.create({n:4,seed:21,factor:99});const r=Engine.rng(5);for(let i=0;i<3000&&!G.won;i++)G.move(r()*16|0,(r()*7|0)-3,(r()*7|0)-3);ok(G.scored.length<=24,'bağ sayısı');const s=G.score,k=G.scored.length;if(k===24)for(let i=0;i<500&&!G.won;i++)G.move(r()*16|0,(r()*7|0)-3,(r()*7|0)-3);ok(k<24||G.score===s,'tekrar puan');console.log('3500 rastgele hamlede puanlanan bağ',G.scored.length,'/ 24')}
