require('./orta');
// Bölüm başında oynanacak yer kalıyor mu: hazır birleşik parça sınırı. node tools/test-basla.js (sunucu: 8123)
const {chromium}=require('playwright');let bad=0;const ok=(c,m)=>{console.log((c?'GEÇTİ ':'KALDI ')+m);if(!c)bad++};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1000,height:577}});p.setDefaultTimeout(12000);p.on('pageerror',e=>ok(false,'sayfa hatası '+e.message));
await p.addInitScript(()=>{if(!localStorage['puzzle-atlas-v1']){const levels={};for(let i=1;i<=50;i++)for(const c of ['tr','gr'])levels[c+'-'+i]={best:3000,assisted:0,stars:2,date:'2026-01-01',plays:1};localStorage['puzzle-atlas-v1']=JSON.stringify({v:1,hos:1,gold:9,levels,tut:{rot:1,miss:1,mem:1,blind:1,lock:1},giz:{'g-tr-1':'x','g-tr-2':'x','g-gr-1':'x','g-gr-2':'x'}})}});
await p.goto('http://localhost:8123/');await p.waitForSelector('#play');
const open=id=>p.evaluate(async id=>{window.PA_GAME=null;App.go('menu');await new Promise(r=>setTimeout(r,60));App.go('game',{mode:'level',levelId:id});for(let i=0;i<200&&window.PA_GAME?.level?.id!==id;i++)await new Promise(r=>setTimeout(r,20));const g=PA_GAME.g,n=g.n;return{pct:Math.round(Engine.links(g.cells,n).size/(2*n*(n-1))*100),grup:Math.max(...Engine.groups(g.cells,n).map(x=>x.length)),par:g.par,n}},id);
let o=[],mx=0,mg=0;for(let i=1;i<=30;i++)for(let k=0;k<(i<=10?4:1);k++){await p.evaluate(()=>{store.S.runs={}});const x=await open('tr-'+i);mx=Math.max(mx,x.pct);mg=Math.max(mg,x.grup);if(x.pct>25||x.grup>3||x.par<(x.n<4?3:6)||i>10&&x.pct)o.push(i+': '+JSON.stringify(x))}
ok(!o.length,`1-30. bölümler, 60 başlangıç: en çok %${mx} hazır, en büyük küme ${mg} parça ${o}`);
// Hiç oynanmamış, yarısı hazır eski kayıt yeniden dağıtılır; başlanmış oyun aynen kalır
const C=[0,1,2,3,4,5,6,7,8,9,10,11,15,14,13,12];
const eski=async used=>{await p.evaluate(()=>{store.S.runs={}});await open('tr-6');return p.evaluate(async([C,used])=>{App.go('menu');await new Promise(r=>setTimeout(r,200));const k=Object.keys(store.S.runs)[0]||'level:tr-6',R=store.S.runs[k];if(!R)return'kayıt yok';R.game.cells=C;R.game.used=used;window.PA_GAME=null;App.go('game',{mode:'level',levelId:'tr-6'});for(let i=0;i<200&&!window.PA_GAME?.g;i++)await new Promise(r=>setTimeout(r,20));return JSON.stringify(PA_GAME.g.cells)===JSON.stringify(C)},[C,used])};
ok(await eski(0)===false,'dokunulmamış, yarısı hazır eski oyun yeniden dağıtılıyor');ok(await eski(2)===true,'başlanmış oyun aynen sürüyor');
await p.evaluate(()=>{store.S.runs={}});await open('tr-6');await p.waitForTimeout(700);await p.locator('.board').click();await p.waitForTimeout(1500);await p.screenshot({path:'/tmp/pa-shots/basla-6.png'});
await b.close();console.log(bad?bad+' SORUN':'başlangıç tamam');process.exit(bad?1:0)})()
