require('./orta');
// Her müzik temasını ve ses efektini tarayıcıda çalar, ses düzeyini ölçer. Sunucu: 8123
const {chromium}=require('playwright');let bad=0;const ok=(c,m)=>{console.log((c?'GEÇTİ ':'KALDI ')+m);if(!c)bad++};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const half=process.argv[2];
const p=await b.newPage();p.on('pageerror',e=>{console.log('SAYFA HATASI',e.message);bad++});
await p.addInitScript(()=>{const C=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(d instanceof AudioDestinationNode){const an=window.AN||=(()=>{const x=this.context.createAnalyser();x.fftSize=8192;return x})();C.call(this,an)}return C.call(this,d,...a)}});
await p.goto('http://localhost:8123/');await p.waitForSelector('#play');await p.mouse.click(5,300);await p.waitForTimeout(300);
const level=ms=>p.evaluate(async ms=>{const f=new Float32Array(8192);let m=0,e=performance.now()+ms;while(performance.now()<e){AN.getFloatTimeDomainData(f);for(const v of f)m=Math.max(m,Math.abs(v));await new Promise(r=>setTimeout(r,60))}return m},ms);
await p.evaluate(()=>{store.S.set.music=true;store.S.set.sfx=false});let T=await p.evaluate(()=>Object.keys(THEME));T=T.filter((_,i)=>!half||i%2==half);const r=[];
for(const t of T){await p.evaluate(t=>{Sound.stopMusic();Sound.name=t;Sound.music()},t);const m=await level(2600);r.push(t+' '+m.toFixed(3));if(!(m>.004&&m<1))ok(false,'müzik '+t+' '+m)}console.log(r.join(', '));ok(true,T.length+' müzik teması denendi');
await p.evaluate(()=>{Sound.stopMusic();store.S.set.music=false;Sound.music()});await p.waitForTimeout(2500);ok(await level(700)<.004,'müzik kapatılınca sessiz');
await p.evaluate(()=>{store.S.set.sfx=true});const q=[];for(const s of ['pick','drop','merge','turn','open','bad','win','fail','coin','record','league','stamp','tap']){await p.evaluate(s=>Sound.play(s,2),s);const m=await level(420);q.push(s+' '+m.toFixed(3));if(!(m>.004&&m<1.01))ok(false,'ses '+s+' '+m);await p.waitForTimeout(700)}console.log(q.join(', '));
await p.waitForTimeout(1500);await p.evaluate(()=>{store.S.set.sfx=false;Sound.play('win')});ok(await level(500)<.004,'ses efektleri kapatılınca sessiz');
await b.close();console.log(bad?bad+' SORUN':'ses testi tamam')})().catch(e=>{console.log('ÇÖKTÜ',e.message.slice(0,500));process.exit(1)});
