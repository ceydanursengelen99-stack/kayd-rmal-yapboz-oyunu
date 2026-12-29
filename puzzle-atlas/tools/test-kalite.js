require('./orta');
// node tools/test-kalite.js <parça> — kalite güncellemesinin denetimleri. Sunucu: python3 -m http.server 8123
// parçalar: cozum1..4 puan saat foto ulke yol en1 en2 duello hiz sigma
const {chromium}=require('playwright'),part=process.argv[2];let bad=0;const ok=(c,m)=>{console.log((c?'GEÇTİ ':'KALDI ')+m);if(!c)bad++};
(async()=>{
const b=await chromium.launch(),U='http://127.0.0.1:8123/';
const mk=async(o={})=>{const {day,save,url=U,sync,...r}=o,c=await b.newContext({viewport:{width:390,height:844},...r}),p=await c.newPage();if(day)await p.clock.install({time:new Date(day)});if(!sync)await p.route('**/LISANSLAR.txt*',r=>r.abort());
  p.on('pageerror',e=>{console.log('SAYFA HATASI',e.message.slice(0,200));bad++});p.on('console',m=>{if(m.type()==='error'&&!/ERR_|404/.test(m.text())){console.log('KONSOL',m.text().slice(0,200));bad++}});
  if(save)await p.addInitScript(s=>{if(!localStorage.getItem('puzzle-atlas-v1'))localStorage.setItem('puzzle-atlas-v1',s)},JSON.stringify({v:1,sv:3,...save}));
  await p.goto(url);await p.waitForSelector('#play');return p};
const V=(p,f,a)=>p.evaluate(f,a),wait=(p,ms)=>p.waitForTimeout(ms);
const start=async p=>{await p.waitForFunction(()=>window.PA_GAME&&['preview','play'].includes(PA_GAME.phase),null,{timeout:15000});if(await V(p,()=>PA_GAME.phase)==='preview')await p.click('.board');await p.waitForFunction(()=>PA_GAME.phase==='play',null,{timeout:9000})};
const done=n=>Object.fromEntries([...Array(n)].map((_,i)=>['tr-'+(i+1),{best:5000,assisted:0,stars:2,gold:0}]));

if(/^cozum/.test(part)){ // her bulmacayı yalnızca oyuncunun yapabildiği işlemlerle, kendi hamle hakkı içinde çözer
  const p=await mk();const k=+part[5];
  const R=await V(p,k=>{
    const solve=g=>{const seen=new Set();let i=0;while(!g.won&&i++<400){
      if(g.miss||g.rot?.some(Boolean)||g.locks?.length){seen.add(g.cells.join());if(!g.step(seen)){seen.clear();if(!g.step(seen))return 'tıkandı'}continue}
      const n=g.n,how=nx=>{for(const G of Engine.groups(g.cells,n,g.links()))for(let r=1-n;r<n;r++)for(let c=1-n;c<n;c++){const x=Engine.shift(g.cells,n,G,r,c);if(x&&x.join()===nx.join())return[G[0],r,c]}},run=f=>{let c=g.cells,k=0,first;while(!Engine.solved(c)&&k<90){const x=f(c);first||=x;c=x;k++}return[k,first]};
      const A=run(c=>Engine.homeMove(c,n)),B=run(c=>{const m=Engine.bestMove(c,n);return m&&m.net>0?m.next:Engine.homeMove(c,n)}),m=how(A[0]<B[0]?A[1]:B[1]);if(!m||!g.move(...m))return g.left<=0?'hamle bitti':'taşınamadı'}
      return g.won?'':'bitmedi'};
    const L=[];
    if(k<=2)for(const l of LEVELS.filter(l=>l.country==='tr'&&l.no%2===k-1))for(let s=0;s<3;s++)L.push(['bölüm '+l.no,Game.create({n:l.n,seed:l.no*97+s*13+5,factor:CFG.moveFactor(l.no,ZOR[l.id])})]);
    if(k===3)for(let i=1;i<=50;i++)L.push(['etap '+i,Modes.game(Marathon.def(Cal.month(),i))]);
    if(k===4){for(let i=1;i<=50;i+=2)L.push(['ocak etap '+i,Modes.game(Marathon.def('2027-01',i))]);for(const d of Tour.defs(Tour.key()))L.push(['turnuva '+d.no,Modes.game(d)]);L.push(['günlük',store.daily().def?Modes.game(store.daily().def):Game.create({n:CFG.daily.size,seed:7,factor:CFG.daily.factor})]);for(const e of EVENTS)for(const d of Season.defs(e))L.push([e.id+' '+d.no,Modes.game(d)])}
    const bad=[];let m={};for(const [n,g] of L){const r=solve(g);if(r)bad.push(n+': '+r);if(!g.free&&g.left<0)bad.push(n+': hak aşıldı');(m[g.n]||=[]).push(g.used/g.budget)}
    return{n:L.length,bad,doluluk:Object.fromEntries(Object.entries(m).map(([n,a])=>[n,(a.filter(isFinite).reduce((s,x)=>s+x,0)/a.length*100|0)+'%']))}},k);
  console.log(JSON.stringify(R.doluluk));ok(!R.bad.length,`${R.n} bulmacanın hepsi hamle hakkı içinde çözüldü ${R.bad.slice(0,6)}`);
}
if(part==='puan'){
  const p=await mk();const R=await V(p,()=>{const o={},S=CFG.score;
    const mk=(c,x={})=>new Game({n:3,cells:c,par:3,budget:10,time:60,...x});
    // [0,1] yan yana değilken yan yana getir, boz, yeniden kur
    let g=mk([1,0,2,3,4,5,6,7,8]);const links=g.links().size;const a=g.move(0,0,1);o.ilk=[g.score,g.won];
    g=mk([0,3,2,1,4,5,6,7,8]);const seen=[];for(let i=0;i<8;i++){const c=g.cells,k=c.indexOf(3),t=k===1?[1,2,-1]:[3,-2,1];const r=g.move(k,k===1?1:-1,k===1?-1:1);if(!r)break;seen.push(g.score);if(g.won)break}o.bozkur=seen;
    g=Game.create({n:4,seed:3,factor:2,time:100});g.combo=9;o.carpan=g.mult===S.comboMax;
    g=mk([...Array(9).keys()]);g.used=4;g.score=700;g.time=20.9;let f=g.finish();o.ornek=[f.total,700+S.complete+S.clean+6*S.perMoveLeft+20*S.perSecond];
    g.addMoves(5);f=g.finish();o.ekhamle=[f.bonusMoves,f.clean];g=mk([...Array(9).keys()]);g.time=0;g.used=10;f=g.finish();o.sifir=[f.bonus,f.timeBonus];
    g=mk([...Array(9).keys()]);g.time=20;g.addTime(30);f=g.finish();o.eksure=[f.seconds,f.clean];
    g=Game.create({n:3,seed:4,factor:3,time:60});const m=g.hint();g.undo();o.geriyok=g.assisted===false;g.move(m.from,m.dr,m.dc);const s1=g.score;g.undo();o.geri=[g.score===0,g.assisted];
    g=Game.create({n:3,seed:4,factor:3,time:60});const t0=g.used;o.gecersiz=[g.move(0,-1,0),g.used===t0];
    // kuramsal üst sınır: bütün bağlantılar tek tek, en yüksek çarpanla
    o.yaris=[Modes.race(Object.assign(mk([1,0,2,3,4,5,6,7,8]),{used:10})).s<CFG.race.done,Duel.verdict({s:9,t:9,p:100},{s:9,t:8,p:100}),Duel.verdict({s:9,t:9,p:100},{s:9,t:9,p:100})];
    const l=LEVELS[0];store.S.levels={};const W=f=>store.winLevel(l,f);o.imza=store.winLevel.length;return o});console.log(JSON.stringify(R));
  ok(R.ornek[0]===R.ornek[1],'örnek hesap: 700 + 1000 + 500 + 6×100 + 20×5 = '+R.ornek[1]);ok(R.ekhamle[0]===6&&R.ekhamle[1]===0,'satın alınan hamle bonusa çevrilmez, yardımsız ödülü düşer');ok(R.eksure[0]===20&&R.eksure[1]===0,'satın alınan süre puana çevrilmez');ok(R.sifir.join()==='0,0','hamle ve süre sıfırken bonus sıfır');ok(R.carpan,'kombo çarpanı 5’te durur');
  ok(R.bozkur.length<2||R.bozkur.every((x,i)=>i<2||x<=Math.max(...R.bozkur.slice(0,2))+2250),'bozup kurarak puan artmıyor '+R.bozkur);ok(R.geri[0]&&R.geri[1],'geri alma puanı da geri alır, oyun yardımlı sayılır');ok(R.gecersiz[0]===null&&R.gecersiz[1],'geçersiz hamle hak harcamaz');ok(R.yaris[0]===true&&R.yaris[1]==='l'&&R.yaris[2]==='t','bitirmeyen bitirenin altında; eşit puanda hızlı kazanır; tam eşitlik berabere');
  // bozup kurma: 200 rastgele hamlelik oyunlarda toplam bağlantı puanı, bağlantı sayısının tavanını aşamaz
  ok(await V(p,()=>{for(let s=0;s<40;s++){const g=Game.create({n:3,seed:s,factor:99}),R=Engine.rng(s);for(let i=0;i<200&&!g.won;i++)g.move(R()*9|0,(R()*3|0)-1,(R()*3|0)-1);if(g.scored.length!==new Set(g.scored).size||g.scored.length>12||g.score>12*700*5)return false}return true}),'8.000 rastgele hamlede hiçbir bağlantı iki kez puan vermedi');
}
if(part==='saat'){
  const key=async o=>{const p=await mk(o),r=await V(p,()=>[store.today(),store.daily().level.id,JSON.stringify(Tour.key())]);await p.context().close();return r.join()};
  const T='2026-12-23T20:59:00Z',T2='2026-12-23T21:01:00Z',Z=['Europe/Istanbul','America/Los_Angeles','Asia/Tokyo','Pacific/Kiritimati'];
  const a=await Promise.all(Z.map(timezoneId=>key({day:T,timezoneId}))),c=await Promise.all(Z.map(timezoneId=>key({day:T2,timezoneId})));ok(new Set(a).size===1&&a[0].startsWith('2026-12-23'),'dört saat diliminde aynı gün: '+a[0]);ok(new Set(c).size===1&&c[0].startsWith('2026-12-24'),'00.00’da (TSİ) herkeste birlikte yenilenir: '+c[0]);
  // saati ileri alan oyuncu: sunucu saati düzeltir
  const p=await mk({sync:1});await V(p,()=>{window.R0=Date.now;Date.now=()=>R0()+3*864e5;return Cal.sync()});ok(await V(p,()=>Math.abs(Cal.off+3*864e5)<9e4&&store.today()===Cal.iso(new Date(R0()+(180+new Date().getTimezoneOffset())*6e4))),'telefon saati 3 gün ileri alınınca oyunun günü değişmedi');
  const q=await mk();await V(q,()=>{store.S.gold=0});const g1=await V(q,()=>store.claimLogin()),g2=await V(q,()=>store.claimLogin());ok(g1>0&&g2===0,'giriş ödülü günde bir kez');ok(await V(q,()=>{const n=Date.now;Date.now=()=>n()-2*864e5;const r=store.claimLogin();Date.now=n;return r===0}),'saat geri alınınca yeniden ödül yok');
  await V(q,()=>store.save());await q.reload();await q.waitForSelector('#play');ok(await V(q,()=>store.claimLogin())===0,'yenileyince ödül tekrarlanmıyor');
  await V(q,()=>App.go('daily'));await q.click('#dplay');await start(q);await wait(q,1500);const t1=await V(q,()=>[PA_GAME.g.time,PA_GAME.g.cells.join()]);await q.reload();await q.waitForSelector('#play');await wait(q,2500);await V(q,()=>App.go('daily'));await q.click('#dplay');await start(q);await wait(q,700);const t2=await V(q,()=>[PA_GAME.g.time,PA_GAME.g.cells.join()]);ok(t2[1]===t1[1]&&t2[0]<t1[0]-2,`yenilemek süre kazandırmıyor: ${t1[0].toFixed(1)} → ${t2[0].toFixed(1)}`);
}
if(part==='foto'){
  let n=0;const p=await mk();await p.route('**/img/tr-7.jpg*',r=>++n<3?r.abort():r.continue());await V(p,()=>App.go('game',{mode:'level',levelId:'tr-3'}));await start(p);ok(n===3,'yükleme iki kez başarısız olunca üçüncüde kendiliğinden açıldı');
  const s=await mk();await s.route('**/img/tr-7.jpg*',async r=>{await new Promise(f=>setTimeout(f,3000));r.continue()});await V(s,()=>App.go('game',{mode:'level',levelId:'tr-3'}));await wait(s,2000);ok(await V(s,()=>PA_GAME.phase==='load'&&PA_GAME.g.spent===0),'fotoğraf yüklenirken süre işlemiyor');await start(s);const tm=await V(s,()=>[PA_GAME.g.time,PA_GAME.level.id]);ok(tm[0]===null||tm[0]>179,'yüklenince süre tam başlıyor '+tm);
  const d=await mk();const id=await V(d,()=>store.daily().level.img);await d.route('**/'+id+'*',r=>r.abort());await V(d,()=>App.go('daily'));await wait(d,2600);ok(await d.locator('.dhero .photo i').count()===1&&(await d.textContent('.dhero')).length>10,'günlük kart: fotoğraf gelmese de küçük önizleme ve açıklama var: '+(await d.locator('.dhero small').allTextContents()));
  const e=await mk();await V(e,()=>App.go('daily'));await e.waitForSelector('.dhero .photo img');await wait(e,500);ok(await V(e,()=>{const i=document.querySelector('.dhero .photo img'),c=getComputedStyle(i);return i.naturalWidth>800&&c.filter==='none'&&c.objectFit==='cover'}),'günlük kartta fotoğraf net ve oranı korunuyor');
}
if(part==='ulke'){
  const p=await mk({save:{levels:done(49),gold:100}});ok(await V(p,()=>!store.countryOpen(COUNTRIES[1])),'49 bölümle Yunanistan kilitli');
  const q=await mk({save:{levels:done(50),gold:100,giz:{'g-tr-1':'x','g-tr-2':'x'}}});ok(await V(q,()=>store.countryOpen(COUNTRIES[1])),'50 bölümle Yunanistan açık');await V(q,()=>{store.claimCountry(COUNTRIES[0]);store.save()});const g=await V(q,()=>store.S.gold);ok(await V(q,()=>store.claimCountry(COUNTRIES[0]))===false&&g===1800,'ülke ödülü bir kez: '+g);await q.reload();await q.waitForSelector('#play');ok(await V(q,()=>store.countryOpen(COUNTRIES[1])&&store.S.gold===1800&&!store.claimCountry(COUNTRIES[0])),'yeniden açılınca kilit açık, ödül tekrarlanmıyor');
  await V(q,()=>App.go('world'));await wait(q,600);ok(await q.locator('.pins .fin').count()===1&&await q.locator('.pins .on').count()===2,'haritada damga ve ikinci açık ülke');await V(q,()=>App.go('passport'));await wait(q,1700);await q.click('#sk-damga');await q.click('#kc-tr');ok((await q.textContent('.cfact')).includes('Ankara')&&await q.locator('#cert-tr').count()===1,'pasaportta ülke bilgisi ve damga');
  for(const raw of ['{bozuk','null','{"levels":null,"gold":"x"}','[]']){const x=await b.newContext(),y=await x.newPage();await y.addInitScript(s=>localStorage.setItem('puzzle-atlas-v1',s),raw);await y.goto(U);ok(await y.waitForSelector('#play',{timeout:8000}).then(()=>1,()=>0),'bozuk kayıtla açılıyor: '+raw.slice(0,14));await x.close()}
}
if(part==='yol'){
  for(const w of [320,375,390,430,768,1024,1440]){const p=await mk({viewport:{width:w,height:800},save:{levels:done(13)}});await V(p,()=>App.go('country',{code:'tr'}));await wait(p,500);
    const r=await V(p,()=>{const N=[...document.querySelectorAll('.node i')].map(e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}),P=document.querySelector('.tin svg path'),m=P.getScreenCTM(),L=P.getTotalLength(),S=[];for(let i=0;i<=6000;i++){const q=P.getPointAtLength(L*i/6000).matrixTransform(m);S.push([q.x,q.y])}
      return[N.length,Math.max(...N.map(n=>Math.min(...S.map(s=>Math.hypot(s[0]-n[0],s[1]-n[1])))))]});ok(r[0]===50&&r[1]<2.5,`${w} px: çizgi 50 düğümün ortasından geçiyor, en büyük sapma ${r[1].toFixed(2)} px`);await p.context().close()}
  const p=await mk({save:{levels:done(13)}});await V(p,()=>App.go('world'));await wait(p,900);const over=()=>V(p,()=>{const R=[...document.querySelectorAll('.pins button:not(.under) .pb,.visas button:not(.under) i')].map(e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width/2]}).filter(r=>r[2]);let k=0;R.forEach((a,i)=>R.slice(i+1).forEach(b=>{if(Math.hypot(a[0]-b[0],a[1]-b[1])<(a[2]+b[2])*.86)k++}));return R.length<9?99:k});
  ok(await over()===0,'harita açılışında üst üste simge yok');for(const x of ['#whole','.zoom button:nth-child(2)']){await p.locator(x).first().click();await wait(p,1200);const o=await over();ok(o===0,`harita ${x} sonrası üst üste simge: ${o}`)}
}
if(/^en/.test(part)){
  const PG=[['menu'],['world'],['country',{code:'tr'}],['daily'],['marathon'],['zen'],['tour'],['events'],['league'],['quests'],['passport'],['profile'],['album'],['ranks'],['duel'],['game',{mode:'level',levelId:'tr-14'}],['game',{mode:'endless'}],['game',{mode:'daily'}]];
  for(const w of part==='en1'?[320,375,390,430]:[768,1024,1440]){const h=w<700?Math.round(w*(w===320?1.775:2.1)):w===768?1024:w===1024?768:900,p=await mk({viewport:{width:w,height:h},hasTouch:w<800,save:{levels:done(13),gold:1240,tut:{lock:1},name:'Çok Uzun İsimli Gezgin'}}),F=[];
    for(const g of PG){await V(p,g=>App.go(...g),g);await wait(p,g[0]==='game'?1300:g[0]==='passport'?1500:350);
      const r=await V(p,()=>{const W=innerWidth,o=[],vis=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width&&r.height&&c.visibility!=='hidden'&&+c.opacity>.05};if(document.scrollingElement.scrollWidth>W+1)o.push('yana kayma '+document.scrollingElement.scrollWidth);document.querySelectorAll('.gsky,.gsea,.palm').forEach(e=>e.style.display='none');const pg=document.querySelector('.page,.gmenu,.game');if(pg&&pg.scrollWidth>pg.clientWidth+1&&getComputedStyle(pg).overflowX!=='hidden')o.push('sayfa taşması '+(pg.scrollWidth-pg.clientWidth));
        const scr=e=>{for(let x=e.parentElement;x;x=x.parentElement){const c=getComputedStyle(x);if(/auto|scroll/.test(c.overflowX)&&x.scrollWidth>x.clientWidth+2)return 1}};
        for(const e of document.querySelectorAll('button,a[href],input')){if(!vis(e)||e.disabled||e.closest('.pins,.visas'))continue;const r=e.getBoundingClientRect(),n=e.id||e.className||e.textContent.slice(0,12);const b=getComputedStyle(e,'::before'),ex=b.content!=='none'&&b.position==='absolute'?Math.max(0,-parseFloat(b.top)||0)*2:0;if(r.width+ex<43.5||r.height+ex<43.5)o.push(`küçük ${n} ${r.width|0}×${r.height|0}`);if((r.left<-1||r.right>W+1)&&!scr(e))o.push('dışarıda '+n)}
        for(const e of document.querySelectorAll('.gname span,.gname b,.top h1,.sech,.wbody h2')){if(vis(e)&&(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow==='hidden'||e.matches('.gname span')&&e.scrollHeight>e.clientHeight+6))o.push('kesik '+e.textContent.slice(0,24))}
        return[...new Set(o)]});if(r.length)F.push(g[0]+(g[1]?.mode||'')+': '+r.slice(0,6).join('; '))}
    // en uzun adlı bölüm
    const T=await V(p,()=>LEVELS.filter(l=>!Special.of(l).length).sort((a,b)=>b.title.length-a.title.length)[0].id);await V(p,id=>App.go('game',{mode:'level',levelId:id}),T);await wait(p,900);if(await V(p,()=>{const e=document.querySelector('.gname span');return e.scrollHeight>e.clientHeight+3}))F.push('uzun ad kesik');
    ok(!F.length,`${w}×${h}: ${PG.length} ekranda taşma, küçük düğme, kesik ad yok${F.length?'\n   '+F.join('\n   '):''}`);await p.context().close()}
}
if(part==='duello'){
  const A=await mk(),B=await mk(),C=await mk();const code=await V(A,()=>{store.S.name='Ayşe';const e=Duel.create(4);e.me={s:7000,t:60,m:0,p:100};const d=Duel.def(e.id),g=Modes.game(d);const m=g.budget-5;e.me={s:CFG.race.done+500+Math.floor(g.time-60)*10,t:60,m,p:100};store.save();return Duel.pack(e)});
  ok(await V(A,c=>/kendi kodun/.test(Duel.take(c).err),code),'kendi kodunu kullanamaz');ok(await V(B,c=>/okunamadı/.test(Duel.take(c.slice(0,-3)+'zzz').err),code),'bozulmuş kod reddedilir');
  const r=await V(B,c=>{const t=Duel.take(c),e=t.ok,g=Modes.game(Duel.def(e.id));return[e.id,g.cells.join(),g.budget,g.time,e.lv]},code),a=await V(A,id=>{const g=Modes.game(Duel.def(id));return[id,g.cells.join(),g.budget,g.time,store.S.duels.open[id].lv]},r[0]);ok(r.join()===a.join(),'iki tarayıcıda aynı kimlik, dizilim, hamle, süre, fotoğraf');
  ok(await V(B,()=>store.S.duels.log.length===0),'bitmeden sonuç yazılmıyor');const back=await V(B,id=>{const e=store.S.duels.open[id],g=Modes.game(Duel.def(id));Duel.mine({duel:id},{s:CFG.race.done+300+Math.floor(g.time-80)*10,t:80,m:g.budget-3,p:100});store.save();return[Duel.pack(e),e.r,store.S.duels.l]},r[0]);ok(back[1]==='l'&&back[2]===1,'ikinci oyuncuda yenilgi');
  ok(await V(A,c=>{const t=Duel.take(c);return t.ok?.r==='w'&&store.S.duels.w===1},back[0]),'birinci oyuncuda galibiyet');ok(await V(A,c=>/sonuçlandı/.test(Duel.take(c).err)&&store.S.duels.w===1,back[0]),'kullanılmış kod yeniden sayılmaz');ok(await V(B,c=>/sonuçlandı/.test(Duel.take(c).err),code),'biten davet yeniden açılmaz');
  ok(await V(C,c=>/başka bir oyuncunun|kayıtlı değil/.test(Duel.take(c).err),back[0]),'üçüncü kişi yanıt kodunu kullanamaz');
  ok(await V(A,()=>{const e=Duel.create(4);const n=Object.keys(store.S.duels.open).length;Duel.drop(e.id);return Object.keys(store.S.duels.open).length===n-1&&store.S.duels.log.length===1}),'iptal edilen davet iz bırakmıyor');await A.reload();await A.waitForSelector('#play');ok(await V(A,()=>store.S.duels.w===1&&store.S.duels.log.length===1),'sonuç yeniden açılınca duruyor');
}
if(part==='sigma'){ // ana menü ve sonuç pencereleri kaydırmadan sığar; ilk bölüm öğreticisi; yüksek kombo sarsıntısı
  const play=async p=>{await start(p);for(let i=0;i<120&&!await V(p,()=>PA_GAME.g.won);i++){const m=await V(p,()=>{const m=PA_GAME.g.aid();return{t:m.turn,f:m.turn??m.from,r:m.dr,c:m.dc,n:PA_GAME.g.n}}),x=await p.locator('.board').boundingBox(),c=x.width/m.n,X=x.x+(m.f%m.n+.5)*c,Y=x.y+((m.f/m.n|0)+.5)*c;if(m.t!==undefined){await p.mouse.click(X,Y);continue}await p.mouse.move(X,Y);await p.mouse.down();await p.mouse.move(X+m.c*c,Y+m.r*c,{steps:3});await p.mouse.up()}};
  await Promise.all([[320,568],[360,640],[375,667],[390,664],[390,844],[412,915],[768,1024],[1280,720],[1366,650]].map(async([w,h],i)=>{const p=await mk({viewport:{width:w,height:h},save:{levels:done(9),gold:900,tut:{rot:1}}});await wait(p,700);const m=await V(p,()=>{document.querySelectorAll('.gsky,.gsea,.palm').forEach(e=>e.style.display='none');const e=document.querySelector('.gmenu');return e.scrollHeight-e.clientHeight});await V(p,()=>App.go('game',{mode:'level',levelId:'tr-10'}));await play(p);await p.waitForSelector('.win',{timeout:15000});await wait(p,1600);
    const r=await V(p,()=>{const s=document.querySelector('.sheet.win'),b=document.querySelector('#next').getBoundingClientRect(),f=document.querySelector('.win figure').getBoundingClientRect();return[s.scrollHeight-s.clientHeight,b.bottom<=innerHeight,f.height|0]});ok(m<=1&&r[0]<=1&&r[1]&&r[2]>=68,`${w}×${h}: menü taşma ${m}, ödüllü sonuç penceresi taşma ${r[0]}, fotoğraf ${r[2]} px`)}));
  const p=await mk();await V(p,()=>{window.BZ=[];Object.defineProperty(navigator,'vibrate',{value:x=>{BZ.push([].concat(x).length);return true}});const f=Element.prototype.animate;window.QK=0;Element.prototype.animate=function(...a){if(this.classList.contains('game'))QK++;return f.apply(this,a)}});
  await p.click('#play');await start(p);await p.waitForSelector('.hand');ok(/Parıldayan/.test(await p.textContent('#teach')),'ilk bölümde öğretici açıldı');await play(p);await wait(p,2500);ok(await V(p,()=>QK===0),'ilk bölümde ekran sarsılmıyor');await V(p,()=>{for(let i=1;i<10;i++)store.S.levels['tr-'+i]={best:1,assisted:0,stars:1,plays:1};window.PA_GAME=null;App.go('game',{mode:'level',levelId:'tr-10'})});await play(p);await wait(p,500);ok(await V(p,()=>PA_GAME.g.maxCombo<4||QK>0&&BZ.includes(3)),'yüksek komboda telefon titredi, ekran sarsıldı '+await V(p,()=>[PA_GAME.g.maxCombo,QK,BZ]));
  const q=await mk();await q.click('#play');await start(q);await q.click('#tskip');ok(/Sıra sende/.test(await q.textContent('#teach'))&&await q.locator('.hand').count()===0,'öğretici atlanabiliyor');await V(q,()=>{store.S.set.vib=false;store.S.set.anim=false;window.B=0;Object.defineProperty(navigator,'vibrate',{value:()=>{B++}});quake(document.querySelector('.game'),5)});ok(await V(q,()=>B===0&&!document.querySelector('.game').getAnimations().length),'ayarlar kapalıyken titreşim ve sarsıntı yok');
  const s=await mk({save:{levels:done(9)}});await s.click('#settings');await s.click('#teachme');await start(s);ok(await s.locator('#teach').count()===1,'öğretici ayarlardan yeniden açılıyor');
}
if(part==='hiz'){
  const p=await mk({save:{levels:done(12)}}),c=await p.context().newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:4});await c.send('Performance.enable');
  const heap=async()=>{await c.send('HeapProfiler.collectGarbage');return(await c.send('Performance.getMetrics')).metrics.find(m=>m.name==='JSHeapUsedSize').value/1e6},nodes=()=>V(p,()=>document.querySelectorAll('*').length);const P=['menu','world','daily','marathon','passport','zen'];for(const x of P){await V(p,x=>App.go(x),x);await wait(p,150)}await V(p,()=>App.go('menu'));await wait(p,400);const h0=await heap(),n0=await nodes();for(let i=0;i<6;i++)for(const x of P){await V(p,x=>App.go(x),x);await wait(p,90)}await V(p,()=>App.go('game',{mode:'level',levelId:'tr-12'}));await start(p);await V(p,()=>App.go('menu'));await wait(p,600);const h1=await heap(),n1=await nodes();ok(h1-h0<6&&Math.abs(n1-n0)<60,`36 sayfa geçişinden sonra bellek ${h0.toFixed(1)} → ${h1.toFixed(1)} MB, öğe ${n0} → ${n1}`);
  await V(p,()=>App.go('game',{mode:'level',levelId:'tr-12'}));await start(p);const bx=await p.locator('.board').boundingBox();await V(p,()=>{window.F=[];let t=performance.now();const f=n=>{F.push(n-t);t=n;window.FR=requestAnimationFrame(f)};requestAnimationFrame(f);window.LT=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>LT=Math.max(LT,e.duration))).observe({entryTypes:['longtask']})});
  await p.mouse.move(bx.x+40,bx.y+40);await p.mouse.down();for(let i=0;i<60;i++)await p.mouse.move(bx.x+40+i*3,bx.y+40+i*2);await p.mouse.up();const f=await V(p,()=>{cancelAnimationFrame(FR);const s=F.slice(3).sort((a,b)=>a-b);return[1000/s[s.length>>1],s[s.length*.95|0],LT]});console.log(`4 kat yavaş işlemci, sürükleme: ortanca ${f[0].toFixed(0)} kare/sn, %95 kare ${f[1].toFixed(0)} ms, en uzun iş ${f[2]|0} ms`);ok(f[2]<200,'sürüklerken 200 ms üstü takılma yok');
}
console.log(part,bad?bad+' SORUN':'tamam');await b.close();process.exit(bad?1:0)})().catch(e=>{console.log('ÇÖKTÜ',e.message.slice(0,300));process.exit(1)});
