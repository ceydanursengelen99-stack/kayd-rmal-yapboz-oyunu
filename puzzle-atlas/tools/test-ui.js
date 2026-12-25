require('./orta');
// node tools/test-ui.js <parça> — oyunu gerçek fare/dokunma olaylarıyla oynar. Sunucu: python3 -m http.server 8123
const {chromium}=require('playwright');const part=process.argv[2]||'levels';
require('fs').mkdirSync('/tmp/pa-shots',{recursive:true});const SH='/tmp/pa-shots/';let bad=0;const ok=(c,m)=>{console.log((c?'GEÇTİ ':'KALDI ')+m);if(!c)bad++};
(async()=>{
const b=await chromium.launch();
const mk=async(o={})=>{const c=await b.newContext({viewport:{width:390,height:800},...o});const p=await c.newPage();p.on('pageerror',e=>{console.log('SAYFA HATASI',e.message);bad++});
  await p.goto('http://localhost:8123/');await p.waitForSelector('#play');await p.evaluate(()=>{store.S.set.music=false;store.S.set.timed=true;for(const m in MECH)store.S.tut[m]=1});return p};
const st=p=>p.evaluate(()=>{const g=PA_GAME.g;return{cells:g.cells,n:g.n,left:g.left,used:g.used,score:g.score,combo:g.combo,phase:PA_GAME.phase,assisted:g.assisted,won:g.won}});
const ready=async p=>{await p.waitForFunction(()=>window.PA_GAME&&['preview','play'].includes(PA_GAME.phase));if(await p.evaluate(()=>PA_GAME.phase)==='preview')await p.click('.board');await p.waitForFunction(()=>PA_GAME.phase==='play')};
const drag=async(p,from,dr,dc)=>{const bx=await p.locator('.board').boundingBox(),n=(await st(p)).n,c=bx.width/n,x=bx.x+(from%n+.5)*c,y=bx.y+(Math.floor(from/n)+.5)*c;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dc*c/2,y+dr*c/2,{steps:3});await p.mouse.move(x+dc*c,y+dr*c,{steps:3});await p.mouse.up()};
const best=p=>p.evaluate(()=>{const g=PA_GAME.g,m=g.aid();return m&&{opt:m.opt,turn:m.turn,from:m.from,dr:m.dr,dc:m.dc}});
const solve=async p=>{for(let k=0;k<200;k++){const s=await st(p);if(s.won||s.phase!=='play')break;const m=await best(p);if(m.opt!==undefined)await p.click('#opt-'+m.opt);else if(m.turn!==undefined){const x=await p.locator('.board').boundingBox(),c=x.width/s.n;await p.mouse.click(x.x+(m.turn%s.n+.5)*c,x.y+((m.turn/s.n|0)+.5)*c)}else await drag(p,m.from,m.dr,m.dc)}};
const perm=c=>[...c].sort((a,b)=>a-b).every((v,i)=>v===i);

if(part==='levels'){ // node tools/test-ui.js levels 1 13 : bu aralığı sırayla, gerçek sürüklemeyle bitirir
  const A=+process.argv[3]||1,Z=+process.argv[4]||50,p=await mk();await p.evaluate(a=>{for(const m in MECH)store.S.tut[m]=1;for(let i=1;i<a;i++)store.S.levels['tr-'+i]={best:3000,assisted:0,stars:2,date:'2026-01-01',plays:1};store.save()},A);await p.click('#play');let rep=[],pics=new Set();
  for(let no=A;no<=Z;no++){
    await ready(p);const L=await p.evaluate(()=>({no:PA_GAME.level.no,n:PA_GAME.level.n,b:PA_GAME.g.budget,t:PA_GAME.full,bg:document.querySelector('.tile i').style.backgroundImage}));
    if(L.no!==no){ok(false,'bölüm sırası '+no+' beklenirken '+L.no);break}
    if(L.bg.includes('data:'))ok(false,no+' görsel yüklenmedi');pics.add(L.bg);
    await solve(p);const s=await st(p);if(!s.won){ok(false,no+' çözülemedi');break}
    await p.waitForSelector('.win',{timeout:5000});rep.push(`${no}:${L.n}×${L.n} ${s.used}/${L.b} ${L.t}sn`);
    const x=await p.evaluate(n=>{const f=PA_GAME.g.finish();return[f.total,store.best('tr-'+n,true),f.links+f.complete+f.clean+f.bonus+f.timeBonus,f.timeBonus>0]},no);if(x[0]!==x[1]||x[0]!==x[2]||!x[3])ok(false,no+' puan kaydı '+x);
    if(no===3||no===40){await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/pa-shots/w'+no+'.png'})}
    if(no<Z)await p.click('#next')
  }
  console.log(rep.join('  '));ok(rep.length===Z-A+1&&pics.size===rep.length,`${A}-${Z} arası sürükleyerek bitirildi, hepsinin fotoğrafı farklı`);
  if(Z===50){
    await p.waitForSelector('#fest',{timeout:4000});await p.locator('#fest .cta').click();ok(await p.locator('#next').count()===0&&(await p.textContent('.soonmsg')).includes('50 bölümünü tamamladın'),'50. bölümden sonra bitiş mesajı');
    ok((await p.evaluate(()=>[store.countryDone(COUNTRIES[0]),store.countryOpen(COUNTRIES[1]),store.countryOpen(COUNTRIES[2])]))+''==='true,true,false','50 bitince yalnızca Yunanistan açılır');
    await p.click('#tomap');await p.waitForTimeout(500);await p.screenshot({path:'/tmp/pa-shots/w2.png'});await p.click('#back');await p.waitForTimeout(400);await p.screenshot({path:'/tmp/pa-shots/w3x.png'});await p.click('#back');
    await p.evaluate(()=>App.go('album'));ok(await p.textContent('#have')==='50/50','koleksiyon 50/50');await p.waitForTimeout(600);await p.screenshot({path:'/tmp/pa-shots/w4.png'});await p.locator('.album button').nth(23).click();await p.waitForTimeout(400);await p.click('#close');await p.click('#back');
    await p.click('#n-passport');ok((await p.textContent('.pp')).includes('50/100')&&await p.locator('#cstamps .got').count()===1&&await p.locator('#sstamps .got').count()===5,'pasaport 50/50, Türkiye damgası verildi');await p.click('#back');
    const t=await p.evaluate(()=>store.totalScore()+'');await p.reload();await p.waitForSelector('#play');ok(await p.evaluate(()=>store.totalScore()+'')===t,'yeniden açılışta kayıt duruyor')}
  else ok(await p.evaluate(()=>!store.countryOpen(COUNTRIES[1])),'50 bitmeden Yunanistan kilitli');
}
if(part==='time'){
  const p=await mk(),T=()=>p.evaluate(()=>PA_GAME.g.time);await p.click('#play');await p.waitForFunction(()=>window.PA_GAME?.phase==='preview');const T0=await T();await p.waitForTimeout(600);ok(T0>=180&&await T()===T0,'önizlemede süre akmıyor');
  await ready(p);await p.waitForTimeout(1500);const a=await T();ok(a<=T0&&a>T0-3,'oyunda süre akıyor '+a.toFixed(1));
  await p.evaluate(()=>{store.S.jok.hint=0;store.save()});await p.click('#j-hint');await p.waitForSelector('#buy');const b1=await T();await p.waitForTimeout(1200);ok(await T()===b1,'pencere açıkken süre duruyor');await p.click('#close');
  await p.click('#j-peek');await p.waitForTimeout(150);const c=await T();await p.waitForTimeout(1200);ok(await T()===c,'resme bakarken süre duruyor');await p.waitForTimeout(4000);
  const c2=await T();await p.click('#back');await p.waitForTimeout(300);await p.evaluate(()=>{store.S.runs.level.game.used=1;store.save()});await p.reload();await p.waitForSelector('#play');await p.click('#play');await ready(p);const d=await T();ok(Math.abs(d-c2)<1.5,'çıkıp dönünce süre kaldığı yerden '+d.toFixed(1)+' / '+c2.toFixed(1));
  await p.evaluate(()=>{PA_GAME.g.time=11.2});await p.waitForTimeout(400);await p.screenshot({path:'/tmp/pa-shots/t1.png'});await p.evaluate(()=>{PA_GAME.g.time=.3});await p.waitForSelector('.sheet.small');ok((await p.textContent('.sheet h2'))==='Süre bitti','süre bitince oyun durur');await p.waitForTimeout(400);await p.screenshot({path:'/tmp/pa-shots/t2.png'});
  const l0=(await st(p)).left;await p.click('#buytime');await p.waitForTimeout(200);const e=await T(),g=await p.evaluate(()=>store.S.gold);ok(e>29&&e<=30&&g===190&&(await st(p)).left===l0,'60 altınla 30 saniye');
  await solve(p);await p.waitForSelector('.win');const r=await p.evaluate(()=>PA_GAME.g.finish());ok(r.assisted&&r.timeBonus===0,'satın alınan süre puana çevrilmez, rekor yardımlı');
  const q=await mk();await q.evaluate(()=>App.go('game',{mode:'endless'}));await ready(q);const e0=await q.evaluate(()=>PA_GAME.g.time);await solve(q);await q.waitForFunction(()=>PA_GAME.stage===2);ok(await q.evaluate(()=>PA_GAME.g.time>95&&PA_GAME.g.time<=100.1),'sonsuz modda yeni görsel süre kazandırır, en çok 60 sn devreder');
  await q.waitForFunction(()=>PA_GAME.phase==='preview');await ready(q);await q.evaluate(()=>{PA_GAME.g.time=.1});await q.waitForSelector('#finish');ok(true,'sonsuz modda süre bitince seçenekler');
  const w=await mk();await w.click('#daily');await w.click('#dplay');await ready(w);const D=await w.evaluate(()=>{const s=new Set,o=store.today;for(let i=0;i<30;i++){store.today=()=>o(new Date(2026,11,20+i));s.add(store.daily().level.id)}store.today=o;return{n:PA_GAME.g.n,t:PA_GAME.full,u:s.size,own:!LEVELS.some(l=>l.img===PA_GAME.level.img),b:PA_GAME.g.budget,par:PA_GAME.g.par}});ok(D.n===6&&D.t===240&&D.u===30&&D.own&&D.b<D.par*1.4,'günlük yarış: 6×6, 4 dk, kendi fotoğrafı, 30 gün tekrar yok '+JSON.stringify(D));await w.waitForTimeout(500);await w.screenshot({path:'/tmp/pa-shots/t3.png'});
  await w.evaluate(()=>{PA_GAME.g.time=.1});await w.waitForSelector('#again');ok(await w.locator('#buytime').count()===0,'günlük yarışta ek süre yok');
  // önceki sürümden kalan kayıt
  const o=await mk();await o.evaluate(()=>{const g=Game.create({n:4,seed:5,factor:2});g.used=2;const j=g.toJSON();delete j.time;delete j.extraTime;store.S.levels={'tr-1':{best:2000,assisted:0,stars:3}};store.S.runs.level={game:{...Game.create({n:3,seed:1,factor:2}).toJSON(),used:1,time:undefined},level:'tr-2',day:store.today()};store.S.runs.daily={game:j,level:'tr-9',day:store.today()};store.save()});await o.reload();await o.waitForSelector('#play');await o.click('#play');await ready(o);ok(await o.evaluate(()=>PA_GAME.level.id==='tr-2'&&PA_GAME.g.time>85),'önceki sürümün kaydı açılıyor');await o.goto('http://localhost:8123/');await o.waitForSelector('#daily');await o.click('#daily');await o.click('#dplay');await ready(o);ok(await o.evaluate(()=>PA_GAME.g.n===6),'eski günlük oyun yenisiyle değişti');
}
if(part==='world'){
  const p=await mk();await p.click('#n-world');await p.waitForTimeout(400);await p.screenshot({path:'/tmp/pa-shots/g1.png'});
  const inn=()=>p.evaluate(()=>{const b=document.querySelector('.wbox').getBoundingClientRect();return[...document.querySelectorAll('.pins button')].filter(e=>{const r=e.firstElementChild.getBoundingClientRect();return r.left>=b.left-2&&r.right<=b.right+2&&r.top>=b.top-2&&r.bottom<=b.bottom+2}).map(e=>e.dataset.id)});
  let v=await inn();ok(['792','300','380','250','724','620','276'].every(i=>v.includes(i)),'açılışta bütün Avrupa rotası görünüyor '+v.length);
  await p.locator('[data-c="392"] .sinfo').click();await p.waitForTimeout(1100);v=await inn();ok(v.includes('392')&&!v.includes('792'),'karta dokununca Japonya’ya uçuyor');await p.screenshot({path:'/tmp/pa-shots/g2.png'});
  await p.click('#go-jp');ok((await p.textContent('.toast')).includes('kilitli'),'kilitli ülke açıklaması');
  await p.click('#whole');await p.waitForTimeout(1000);v=await inn();ok(v.length===8,'bütün dünya görünümünde 8 durak');await p.screenshot({path:'/tmp/pa-shots/g3.png'});
  await p.locator('[data-c="792"] .sinfo').click();await p.waitForTimeout(1100);await p.screenshot({path:'/tmp/pa-shots/g4.png'});const tr=()=>p.evaluate(()=>document.querySelector('.wbox svg>g').getAttribute('transform')),t0=await tr();const b=await p.locator('.wbox').boundingBox();await p.mouse.move(b.x+60,b.y+90);await p.mouse.down();await p.mouse.move(b.x+130,b.y+150,{steps:5});await p.mouse.up();ok(await tr()!==t0,'sürükleyerek gezinme');await p.click('#zin');await p.click('#zout');
  const fps=await p.evaluate(()=>new Promise(r=>{document.querySelector('[data-c="392"] .sinfo').click();let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<900?requestAnimationFrame(f):r(Math.round(n/.9))};requestAnimationFrame(f)}));console.log('uçuş sırasında kare/sn (yazılımsal çizim):',fps);
  await p.click('#go-tr');await p.waitForSelector('#lv-1',{state:'attached'});ok(await p.locator('.node.soon').count()===0&&await p.locator('.node').count()===50,'bölüm haritasında 50 bölüm');
  const q=await mk({viewport:{width:1280,height:720}});await q.click('#n-world');await q.waitForTimeout(500);await q.screenshot({path:'/tmp/pa-shots/g5.png'});
}
if(part==='rules'){
  const p=await mk();await p.click('#play');await ready(p);let s=await st(p);
  // görüntü kontrolü: her parça doğru yerde ve doğru kesilmiş
  const img=await p.evaluate(()=>{const c=PA_GAME.g.cells,n=PA_GAME.g.n,B=document.querySelector('.board').getBoundingClientRect(),w=B.width/n;return[...document.querySelectorAll('.tile')].every((d,v)=>{const r=d.getBoundingClientRect(),q=c.indexOf(v),f=d.firstChild.style;return Math.abs(r.left-B.left-q%n*w)<1&&Math.abs(r.top-B.top-Math.floor(q/n)*w)<1&&Math.abs(parseFloat(f.backgroundPosition)+v%n*w)<1})});
  await p.waitForTimeout(100);ok(img,'parçalar doğru kesildi ve yerleşti');
  // tahta dışına sürükleme: hamle gitmez
  await p.waitForTimeout(200);await drag(p,0,-2,-2);let a=await st(p);ok(a.left===s.left&&''+a.cells===''+s.cells,'tahta dışına sürükleme hamle harcamaz');
  // başarısız hamle: bağ kurmayan takas
  const nb=await p.evaluate(()=>{const g=PA_GAME.g,n=g.n;const L=Engine.links(g.cells,n);for(let f=0;f<n*n;f++)for(let q=0;q<n*n;q++){const G=Engine.group(g.cells,n,f),dr=(q/n|0)-(f/n|0),dc=q%n-f%n,x=!G.includes(q)&&Engine.shift(g.cells,n,G,dr,dc);if(x&&[...Engine.links(x,n)].every(k=>L.has(k)))return[f,q]}});
  const bx=await p.locator('.board').boundingBox(),c=bx.width/3;for(const q of nb)await p.mouse.click(bx.x+(q%3+.5)*c,bx.y+(Math.floor(q/3)+.5)*c);
  a=await st(p);ok(a.left===s.left-1&&a.score===0&&a.combo===0,'dokun-dokun takas çalışır, başarısız hamle 1 hak alır, puan vermez');
  // kombo
  let m=await best(p);await drag(p,m.from,m.dr,m.dc);const s1=await st(p);m=await best(p);const pre=await p.evaluate(()=>PA_GAME.g.scored.length);await drag(p,m.from,m.dr,m.dc);const s2=await st(p);const fr=await p.evaluate(x=>PA_GAME.g.scored.length-x,pre);
  ok(s1.combo===1&&s2.combo===(fr?2:0)&&s2.score-s1.score===[0,100,250,450,700][Math.min(4,fr)]*2,`kombo ×2 puanı doğru (${fr} bağ = ${s2.score-s1.score})`);
  await p.waitForTimeout(250);await p.screenshot({path:'/tmp/pa-shots/r1.png'});
  // geri al
  if(!s2.won){await p.click('#j-undo');const s3=await st(p);ok(s3.score===s1.score&&s3.combo===1&&s3.left===s1.left&&''+s3.cells===''+s1.cells&&s3.assisted,'geri al hamle, kombo, puan ve dizilimi eski haline getirir')}
  // jokerler
  const j=()=>p.evaluate(()=>({...store.S.jok}));let j0=await j();await p.click('#j-hint');ok(await p.locator('.tile.hint').count()>0&&await p.locator('.goal').count()===await p.locator('.tile.hint').count()&&(await j()).hint===j0.hint-1,'ipucu taşınacak parçayı ve yerini gösterir');
  let q=await st(p);await p.click('#j-magnet');let q2=await st(p);ok(q2.left===q.left&&q2.score>=q.score&&(await j()).magnet===j0.magnet-1&&perm(q2.cells),'mıknatıs bağ kurar, hamle harcamaz');
  if(!(q2.won)){await p.click('#j-extra');ok((await st(p)).left===q2.left+5,'ek hamle +5');await p.click('#j-peek');ok(await p.locator('img.peek').isVisible(),'resim gösteriliyor');await p.waitForTimeout(5200);ok(await p.locator('img.peek').count()===0,'5 sn sonra kapanıyor')}
  await p.evaluate(()=>{store.S.jok.hint=0;store.save()});const g0=await p.evaluate(()=>store.S.gold);await p.click('#j-hint');await p.click('#buy');ok(await p.evaluate(()=>store.S.gold)===g0-40&&(await j()).hint===1,'altınla joker alımı');
  // devam etme
  const w=await st(p);await p.reload();await p.waitForSelector('#play');await p.click('#play');await p.waitForFunction(()=>window.PA_GAME?.phase==='play');const w2=await st(p);ok(''+w.cells===''+w2.cells&&w.score===w2.score&&w.left===w2.left,'yarım kalan bölüm kaldığı yerden açılıyor');
  // yenilgi + altınla 5 hamle
  const lose=()=>p.evaluate(()=>{const g=PA_GAME.g;g.used=g.budget+g.extra+g.gift-1});
  const waste=async()=>{const m=await p.evaluate(()=>{const g=PA_GAME.g,n=g.n;for(const grp of Engine.groups(g.cells,n))for(let dr=-2;dr<3;dr++)for(let dc=-2;dc<3;dc++){const x=Engine.shift(g.cells,n,grp,dr,dc);if(x&&!Engine.solved(x))return[grp[0],dr,dc]}});await drag(p,...m)};
  await p.evaluate(()=>{store.S.gold=100;store.S.jok.extra=0;store.save()});await lose();await waste();await p.waitForSelector('#buytime');await p.waitForTimeout(400);await p.screenshot({path:'/tmp/pa-shots/r3.png'});await p.click('#buytime');await p.waitForTimeout(200);ok((await st(p)).left===5&&(await st(p)).phase==='play'&&await p.evaluate(()=>store.S.gold)===40,'hamle bitince 60 altınla +5');
  await lose();await waste();await p.waitForSelector('#again');ok(await p.locator('#buytime').count()===0,'altın yetmeyince teklif çıkmaz');await p.click('#again');await ready(p);ok((await st(p)).used===0,'yeniden başlat');
  // yardımlı rekor ayrı
  await p.click('#j-hint');await solve(p);await p.waitForSelector('.win');ok(await p.evaluate(()=>store.S.levels['tr-1'].best===0&&store.S.levels['tr-1'].assisted>0&&store.record()===0),'jokerli puan yalnızca yardımlı rekora yazılır');
}
if(part==='modes'){
  const p=await mk();await p.evaluate(()=>App.go('game',{mode:'endless'}));const seen=[];
  for(let i=0;i<4;i++){await ready(p);seen.push(await p.evaluate(()=>PA_GAME.level.id+':'+PA_GAME.g.n+'×'+PA_GAME.g.n+' hak '+PA_GAME.g.left+' puan '+PA_GAME.g.score));const s=await p.evaluate(()=>PA_GAME.stage);await solve(p);if(i===0){await p.waitForTimeout(900);await p.screenshot({path:'/tmp/pa-shots/m1.png'})}await p.waitForFunction(x=>PA_GAME.stage===x+1&&PA_GAME.phase!=='won',s,{timeout:8000})}
  console.log(seen.join(' | '));ok(new Set(seen.map((x,i)=>i&&x.split(':')[0]===seen[i-1].split(':')[0])).has(true)===false,'sonsuz mod: yeni fotoğrafa geçiyor, görsel üst üste tekrarlanmıyor');
  await ready(p);await p.evaluate(()=>{const g=PA_GAME.g;g.combo=0;g.used=g.budget+g.extra+g.gift-1});const m=await best(p);await drag(p,m.from,m.dr,m.dc);await p.waitForSelector('#finish');await p.click('#finish');await p.waitForTimeout(1400);await p.screenshot({path:'/tmp/pa-shots/m2.png'});ok(await p.evaluate(()=>store.S.endless.best>0&&store.totalScore()===0),'sonsuz rekor kaydedildi, bölüm puanından ayrı');
  await p.click('#tohome');
  await p.click('#daily');await p.click('#dplay');await ready(p);const d1=(await st(p)).cells+'';const p2=await mk();await p2.click('#daily');await p2.click('#dplay');await ready(p2);ok(d1===(await st(p2)).cells+''&&await p.locator('.jokers').count()===0,'günlük yarış: farklı oyuncularda aynı dizilim, joker yok');await solve(p);await p.waitForSelector('.win');ok(await p.evaluate(()=>store.S.daily[store.today()]>0),'günlük puan kaydı');await p.click('#todaily');await p.click('#back');
  await p.evaluate(()=>App.go('ranks'));ok(await p.locator('.chips button').count()===7,'çevrimiçi kapalıyken arkadaş sekmesi yok');for(let i=0;i<7;i++){await p.locator('.chips button').nth(i).click();if(i===1)await p.screenshot({path:'/tmp/pa-shots/m3.png'})}await p.click('#back');
  await p.evaluate(()=>App.go('quests'));await p.click('#gift');await p.waitForTimeout(400);await p.screenshot({path:'/tmp/pa-shots/m4.png'});const g9=await p.evaluate(()=>store.S.gold);await p.click('#claim');ok(await p.evaluate(()=>store.S.gold)===g9+25,'giriş ödülü 1. gün +25');ok((await p.textContent('.sheet')).includes('Yarın yine gel'),'hediye günde bir kez');await p.click('#close');
  ok(await p.evaluate(()=>{const y=Cal.now();y.setDate(y.getDate()-1);store.S.login={last:store.today(y),day:6};const a=store.loginState().day;store.S.login.day=7;const b=store.loginState().day;y.setDate(y.getDate()-3);store.S.login={last:store.today(y),day:5};const c=store.loginState().day;return a===7&&b===1&&c===1}),'7 günlük seri ve sıfırlanma');
  await p.evaluate(()=>App.go('menu'));
  await p.click('#settings');for(const k of ['music','sfx','vib','timed']){const v=await p.getAttribute('#s-'+k,'aria-checked');await p.click('#s-'+k);if(v===await p.getAttribute('#s-'+k,'aria-checked'))ok(false,k)}await p.waitForTimeout(300);await p.screenshot({path:'/tmp/pa-shots/m5.png'});await p.click('#credits');await p.waitForTimeout(300);ok((await p.textContent('.sheet')).includes('yapay zekâ ile üretildi'),'görseller hakkında açıklaması');await p.click('#close');
  // bozuk görsel
  const p3=await mk();await p3.route('**/img/tr-1.jpg*',r=>r.abort());await p3.reload();await p3.waitForSelector('#play');await p3.click('#play');await p3.waitForSelector('#retry');await p3.waitForTimeout(700);await p3.screenshot({path:SH+'m6.png'});
  ok(await p3.evaluate(()=>PA_GAME.phase==='error'&&PA_GAME.g.spent===0&&PA_GAME.g.used===0),'görsel yüklenmezse uyarı çıkar, süre ve hamle harcanmaz');await p3.click('#retry');await p3.waitForTimeout(3000);ok(await p3.locator('#retry').count()===1,'yeniden deneme de başarısızsa düğme kalır');await p3.unroute('**/img/tr-1.jpg*');await p3.click('#retry');await ready(p3);ok(true,'Tekrar dene ile bölüm açılır');
}
if(part==='cut'){ // cut <klasör> <sıra> <toplam>: 80 görselin karışık tahtasını çeker; tools/check-cut.py kaynakla karşılaştırır
  const [,,,dir,k,N]=process.argv,p=await mk({viewport:{width:390,height:800},deviceScaleFactor:2}),out=[];
  await p.evaluate(()=>{for(const l of LEVELS)store.S.levels[l.id]={best:3000,assisted:0,stars:2,date:'2026-01-01',plays:1};store.save()});
  const ids=await p.evaluate(()=>[...LEVELS,...DAILY].map(l=>l.id));
  for(const id of ids.filter((_,i)=>i%N==k)){
    await p.goto('http://localhost:8123/');await p.waitForSelector('#play');await p.evaluate(()=>{Special.MAP={}});
    if(id[1]==='r'){await p.evaluate(i=>App.go('game',{mode:'level',levelId:i}),id);await p.waitForFunction(i=>window.PA_GAME?.level?.id===i,id)}
    else{await p.evaluate(i=>{const o=store.today;let d=0;while(store.daily().level.id!==i&&++d<40)store.today=(x=new Date())=>{const y=new Date(x);y.setDate(y.getDate()+d);return o(y)}},id);await p.click('#daily');await p.click('#dplay')}
    await ready(p);await p.waitForFunction(()=>!document.getAnimations().some(a=>a.effect?.target?.closest?.('.tile')&&a.playState==='running'));await p.waitForTimeout(900);const x=await p.evaluate(()=>({id:PA_GAME.level.id,pic:PA_GAME.level.pic||PA_GAME.level.id,title:PA_GAME.level.title,n:PA_GAME.g.n,cells:PA_GAME.g.cells}));if(x.id!==id)ok(false,id+' yerine '+x.id+' açıldı');
    await p.locator('.board').screenshot({path:`${dir}/${id}.png`});await p.evaluate(()=>{document.querySelector('.board')});out.push(x)}
  require('fs').writeFileSync(`${dir}/b${k}.json`,JSON.stringify(out));ok(out.length>0,out.length+' tahta çekildi');
}
if(part==='extras'){
  // süre isteğe bağlı
  let p=await mk();await p.evaluate(()=>{store.S.set.timed=false;store.save()});await p.reload();await p.waitForSelector('#play');await p.click('#play');await ready(p);
  ok(await p.evaluate(()=>PA_GAME.g.time===null)&&(await p.textContent('#timebtn')).includes('süresiz'),'ilk bölümler varsayılan olarak süresiz');await p.waitForTimeout(700);await p.screenshot({path:SH+'x1.png'});
  await p.click('#timebtn');ok(await p.evaluate(()=>PA_GAME.g.time>88&&store.S.set.timed),'saate dokununca süre açılır');await p.click('#timebtn');ok(await p.evaluate(()=>PA_GAME.g.time===null&&!store.S.set.timed),'yeniden dokununca kapanır');
  let m=await best(p);await drag(p,m.from,m.dr,m.dc);await p.click('#timebtn');ok(await p.evaluate(()=>PA_GAME.g.time===null),'hamleden sonra değişmez');
  await p.reload();await p.waitForSelector('#play');await p.click('#play');await ready(p);ok(await p.evaluate(()=>PA_GAME.g.time===null&&PA_GAME.g.used===1&&PA_GAME.g.spent>0),'süresiz oyun kaldığı yerden süresiz devam eder');
  await solve(p);await p.waitForTimeout(700);ok(await p.evaluate(()=>document.querySelector('.fullpic')?.src.endsWith('img/tr-1.jpg')),'tam görsel gösteriliyor');await p.screenshot({path:SH+'x2.png'});await p.waitForSelector('.win');await p.waitForTimeout(800);await p.screenshot({path:SH+'x3.png'});
  ok((await p.textContent('.sum')).includes('Süresiz oyun')&&await p.evaluate(()=>{const r=store.S.levels['tr-1'];return r.mv>0&&r.tm>0&&r.cb>0}),'süresiz sonuç ve kişisel rekorlar yazıldı');
  await p.click('#zoomimg');const im=await p.locator('.full img').boundingBox();ok(Math.abs(im.width-im.height)<2,'görsel tam ekran, kırpılmadan açılır');await p.click('#close');
  // en iyi değerler yalnızca iyileşince değişir
  ok(await p.evaluate(()=>{const l=LEVELS[0],r=store.S.levels['tr-1'],b={total:1,stars:1,assisted:false,used:99,spent:999,maxCombo:1};const o=[r.mv,r.tm,r.cb,r.best]+'';store.winLevel(l,b);const q=store.S.levels['tr-1'];const same=[q.mv,q.tm,q.cb,q.best]+''===o;const w=store.winLevel(l,{...b,used:2,spent:.5,maxCombo:30});const h=store.winLevel(l,{...b,used:1,spent:1,assisted:true});return same&&w.news.length===3&&h.news.length===0&&store.S.levels['tr-1'].mv===2}),'rekorlar yalnızca iyileşince ve jokersiz değişir');
  // durak ödülü: 10. bölüm
  p=await mk();await p.evaluate(()=>{for(let i=1;i<10;i++)store.S.levels['tr-'+i]={best:3000,assisted:0,stars:2,date:'2026-01-01',plays:1};store.save()});await p.click('#play');await ready(p);await solve(p);await p.waitForSelector('#claim-tr-d1');await p.waitForTimeout(500);await p.screenshot({path:SH+'x4.png'});
  const g0=await p.evaluate(()=>[store.S.gold,store.S.jok.hint]);await p.click('#claim-tr-d1 button');const g1=await p.evaluate(()=>[store.S.gold,store.S.jok.hint]);ok(g1[0]===g0[0]+100&&g1[1]===g0[1]+1&&await p.evaluate(()=>!store.claimStop(STOPS[0])),'durak ödülü bir kez verilir');
  await p.click('#share');await p.waitForSelector('#scard',{timeout:8000});await p.waitForTimeout(500);await p.screenshot({path:SH+'x5.png'});const c=await p.evaluate(async()=>{const i=document.querySelector('#scard');await i.decode();return[i.naturalWidth,i.naturalHeight,i.src]});require('fs').writeFileSync(SH+'kart.jpg',Buffer.from(c[2].split(',')[1],'base64'));ok(c[0]===1080&&c[1]===1350,'paylaşım kartı oluştu');
  const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#savecard')]);ok(dl.suggestedFilename()==='globix.jpg','kart kaydedilir');await p.context().grantPermissions(['clipboard-read','clipboard-write']);await p.click('#chcopy');await p.waitForTimeout(400);ok((await p.evaluate(()=>navigator.clipboard.readText())).includes('Kelebekler Vadisi'),'metin kopyalanır');
  // telefon paylaşımı (tarayıcı desteği taklit edilir)
  await p.click('#close');await p.evaluate(()=>{navigator.canShare=()=>true;navigator.share=async d=>{window.SENT=d.files[0].size}});await p.click('#share').catch(()=>{});await p.waitForSelector('#sendcard');await p.click('#sendcard');ok(await p.evaluate(()=>SENT>20000),'Kartı gönder, resmi paylaşıma verir');await p.click('#close');
  // ülke ödülü: 50 bölüm bitmiş eski kayıt (yeni alanlar yok)
  p=await mk();await p.evaluate(()=>{const L={};for(let i=1;i<=50;i++)L['tr-'+i]={best:3000,assisted:0,stars:2,date:'2026-01-01',plays:1};localStorage.setItem('puzzle-atlas-v1',JSON.stringify({v:1,name:'Eski',gold:77,jok:{hint:1,peek:0,undo:4,magnet:2,extra:3},levels:L,daily:{'2026-12-01':4000},endless:{best:900,assisted:0,runs:[]},set:{music:false,sfx:true,vib:true,lang:'tr'},since:'2026-11-01'}));store.save=()=>{}});await p.reload();await p.waitForSelector('#play');
  ok(await p.evaluate(()=>store.S.gold===77&&store.S.name==='Eski'&&store.S.jok.undo===4&&store.totalScore()===150000&&store.S.daily['2026-12-01']===4000&&store.rewards()===6),'eski kayıt korunur, geçmiş ödüller alınabilir');
  await p.click('#n-passport');for(let i=1;i<6;i++)await p.click(`#claim-tr-d${i} button`);await p.click('#claim-tr button');ok(await p.evaluate(()=>store.S.gold===77+1000+1000&&store.S.jok.undo===4+1+3&&store.rewards()===0),'beş durak ve ülke ödülü');await p.click('#tshare');await p.waitForSelector('#scard');await p.waitForTimeout(400);await p.screenshot({path:SH+'x6.png'});await p.click('#close');await p.click('#cert-tr');await p.waitForSelector('#scard');ok((await p.getAttribute('#scard','alt')).includes('50 bölüm'),'başarı belgesi yeniden açılır');
  // günlük: ödül, seri, vize, rekorlar
  p=await mk();await p.evaluate(()=>{for(const i of [1,2])store.S.daily[store.today(store.day(i))]=3000;store.save()});await p.click('#daily');ok((await p.textContent('#streak')).includes('2 gün'),'seri dünden sürüyor');await p.click('#dplay');await ready(p);const gg=await p.evaluate(()=>{store.S.xp=9e5;return store.S.gold});await solve(p);await p.waitForSelector('#dmsg');await p.waitForTimeout(700);await p.screenshot({path:SH+'x7.png'});
  ok(await p.evaluate(g=>{const l=store.daily().level,S=store.S;return S.gold===g+60&&S.world[l.id]>0&&store.streak()===3&&S.dlog[store.today()].n===1},gg),'günlük yarış: altın 50+10, vize, 3 günlük seri');await p.click('#todaily');await p.waitForTimeout(500);await p.screenshot({path:SH+'x8.png'});ok((await p.textContent('#drec')).includes('1/30'),'günlük sayfası güncellendi');
  await p.click('#dplay');await ready(p);await solve(p);await p.waitForSelector('#dmsg');ok(await p.evaluate(g=>store.S.gold===g+60&&store.S.dlog[store.today()].n===2,gg),'aynı gün ikinci kez altın yok');await p.click('#todaily');await p.click('#back');await p.evaluate(()=>App.go('album'));await p.locator('.chips button').nth(2).click();ok(await p.textContent('#have')==='1/30','günlük görsel Dünya koleksiyonunda');await p.locator('.album .ph img').first().click();await p.waitForSelector('#prec');ok(true,'koleksiyondan yeniden açılıyor');
}
if(part==='buttons'){ // her ekrandaki her düğmeye basar; hiçbir şey değişmiyorsa hata
  const p=await mk();await p.evaluate(()=>{for(let i=1;i<=10;i++)store.S.levels['tr-'+i]={best:3000,assisted:0,stars:2,date:'2026-01-01',plays:1};store.S.world['daily-3']=4000;store.S.gold=900;store.save()});const save=await p.evaluate(()=>localStorage.getItem('puzzle-atlas-v1'));let total=0;const dead=[];
  const snap=()=>p.evaluate(()=>document.querySelector('#root').innerHTML.replace(/style="[^"]*"/g,'')+(document.querySelector('.wbox svg>g')?.getAttribute('transform')||'')+localStorage.getItem('puzzle-atlas-v1')+(document.querySelector('.toast.on')?.textContent||'')+document.querySelectorAll('.toast.on').length+(window.PA_GAME?.g?.cells||''));
  const S={lig:['#n-quests','#q-league'],gorev:['#n-quests'],profil:['#n-profile'],maraton:['#marathon'],etap:['#marathon','#st-1'],zen:['#zen'],turnuva:['#n-quests','#q-tour'],etkinlik:['#n-quests','#q-event'],duello:['#n-profile','#x-duel'],menu:[],daily:['#daily'],world:['#n-world'],passport:['#n-passport'],album:['#n-profile','#x-album'],dunya:['#n-profile','#x-album','.chips button:nth-child(3)'],ranks:['#n-profile','#x-ranks'],country:['#play','G','#back'],settings:['#settings'],gift:['#n-quests','#gift'],gold:['#gold'],photo:['#n-profile','#x-album','.album button'],credits:['#settings','#credits'],game:['#play','G'],joker:['#play','G','J','#j-hint'],win:['#play','G','W'],lost:['#play','G','L'],share:['#play','G','W','#share'],endless:['E','G','L'],stage:['E','G']};
  const only=process.argv.slice(3);
  for(const [name,path] of Object.entries(S)){if(only.length&&!only.includes(name))continue;let i=0,n=1;for(;i<n;i++){
    await p.goto('about:blank');await p.goto('http://localhost:8123/');await p.evaluate(s=>{store.save=()=>{};localStorage.setItem('puzzle-atlas-v1',s);sessionStorage.clear()},save);await p.reload();await p.waitForSelector('#play');await p.evaluate(()=>{window.open=()=>{window.OP=1}});
    let bad2=null,bad2e='';for(const s of path){try{if(s==='G')await ready(p);else if(s==='E')await p.evaluate(()=>App.go('game',{mode:'endless'}));else if(s==='W'){await solve(p);await p.waitForSelector('.win');await p.waitForTimeout(300)}else if(s==='J')await p.evaluate(()=>{store.S.jok.hint=0;store.save()});else if(s==='L'){await p.evaluate(()=>{PA_GAME.g.time=.05});await p.waitForSelector('.sheet.small')}else await p.locator(s).first().click({timeout:3000})}catch(e){bad2=s;bad2e=e.message.slice(0,900)}}
    if(bad2){ok(false,name+' ekranına ulaşılamadı: '+bad2+' '+i+'/'+n+' '+bad2e);break}await p.waitForTimeout(name==='share'?900:name==='passport'?1700:350);
    const root=await p.locator('.veil').count()?'.veil >> nth=-1 >> ':'',q=p.locator(root?root+':is(button,a[href]):visible':{country:'.mhead button,.tstop button,.node i',world:'.top button,.vchip,.zoom button,.rail button,.pins .pb,.visas i'}[name]||'button:visible,a[href]:visible');const all=await q.count();const pick=/^(album|dunya)$/.test(name)?[0,1,2,3,4,9,10,11,12,13]:name==='country'?[0,1,2,3,11,12,13]:name==='world'&&!root?[...Array(24).keys()]:name==='passport'?[...Array(12).keys()]:name==='daily'?[0,1,2,29]:name==='credits'?[0,1,2]:name==='world'?null:null;const idx=pick?pick.filter(x=>x<all):[...Array(all).keys()];n=idx.length;const e=q.nth(idx[i]);
    const lab=await e.evaluate(x=>{x=x.closest('button')||x;return(x.id||x.getAttribute('aria-label')||x.textContent).trim().slice(0,40)}).catch(()=>'?');if(name==='world'){const r=await e.boundingBox(),w=await p.locator('.wbox').boundingBox();if(await e.evaluate(x=>!!x.closest('.pins,.visas'))&&(r.x<0||r.x+r.width>390||r.y<w.y||r.y+r.height>w.y+w.height))continue}if(await e.isDisabled().catch(()=>false))continue;if(await e.getAttribute('aria-pressed')==='true')continue;
    const s0=await snap();total++;if(await e.evaluate(x=>x.tagName==='A'&&(x.hasAttribute('download')||x.target==='_blank'&&/^https/.test(x.href))||x.closest('button')?.getAttribute('aria-current')==='page'))continue;if(name==='game'&&lab==='j-undo'){const m=await best(p);await drag(p,m.from,m.dr,m.dc);continue}
    try{await e.click({timeout:2500,force:name==='world'})}catch(x){dead.push(name+': '+lab+' (basılamadı)');continue}await p.waitForTimeout(450);if(await snap()===s0)dead.push(name+': '+lab)}}
  console.log('basılan düğme',total);ok(!dead.length,'işe yaramayan düğme yok '+dead.join(' | '));
}
if(part==='touch'){
  const p=await mk({hasTouch:true,isMobile:true});const cd=await p.context().newCDPSession(p);await p.tap('#play');await p.waitForFunction(()=>window.PA_GAME?.phase==='preview');await p.tap('.board');await p.waitForFunction(()=>PA_GAME.phase==='play');
  const td=async(m)=>{const bx=await p.locator('.board').boundingBox(),n=(await st(p)).n,c=bx.width/n,x=bx.x+(m.from%n+.5)*c,y=bx.y+(Math.floor(m.from/n)+.5)*c;const t=(type,k)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+m.dc*c*k,y:y+m.dr*c*k}]});await t('touchStart',0);for(const k of [.2,.5,.8,1])await t('touchMove',k);await t('touchEnd')};
  let k=0;while(!(await st(p)).won&&k++<20){await td(await best(p));await p.waitForTimeout(30)}ok((await st(p)).won,'parmakla sürükleyerek bölüm bitti ('+(await st(p)).used+' hamle)');ok(await p.evaluate(()=>scrollY===0&&document.scrollingElement.scrollTop===0),'sürüklerken sayfa kaymadı');
  for(const [w,h] of [[320,568],[360,640],[390,844],[430,932],[720,900],[820,1180],[1280,720],[844,390]]){const q=await mk({viewport:{width:w,height:h}});const o=[];
    const over=()=>q.evaluate(()=>{const W=innerWidth,H=innerHeight,r=[];if(document.documentElement.scrollWidth>W)r.push('yatay taşma');for(const e of document.querySelectorAll('button,.board,.hud>div,.gname,.tot'))if(!e.closest('.pins,.chips,.rail')){const b=e.getBoundingClientRect();if(b.width&&(b.left<-1||b.right>W+1))r.push((e.id||e.className)+' yatay');if(e.closest('.game')&&(b.bottom>H+1||b.top<-1))r.push((e.id||e.className)+' dikey')}return r});
    o.push(...await over());await q.screenshot({path:`/tmp/pa-shots/v${w}a.png`});await q.click('#play');await ready(q);await q.waitForTimeout(700);o.push(...await over());const B=await q.locator('.board').boundingBox();await q.screenshot({path:`/tmp/pa-shots/v${w}b.png`});
    for(const s of ['world','country','album','passport','ranks']){await q.goto('http://localhost:8123/');await q.waitForSelector('#play');if(s==='country'){await q.click('#n-world');await q.click('#go-tr')}else await q.evaluate(s=>App.go(s),s);await q.waitForTimeout(350);o.push(...(await over()).map(x=>s+' '+x))}
    ok(!o.length,`${w}×${h} taşma yok, tahta ${Math.round(B.width)}px ${o.join('; ')}`);await q.context().close()}
}
await b.close();console.log(part,bad?bad+' SORUN':'tamam')})().catch(e=>{console.log('ÇÖKTÜ',e.message.slice(0,600));process.exit(1)});
