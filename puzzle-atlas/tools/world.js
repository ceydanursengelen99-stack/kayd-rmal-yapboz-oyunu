// Dünya haritasını üretir (Natural Earth 1:50m, Mercator). Gerekenler: world-atlas topojson-client topojson-simplify d3-geo
// node tools/world.js <node_modules'un bulunduğu klasör>   js/world.js içindeki WORLD satırını değiştirir.
const fs=require('fs'),path=require('path'),dir=path.resolve(process.argv[2],'node_modules');
(async()=>{
const imp=n=>import(path.join(dir,n));const {geoMercator,geoPath,geoGraticule,geoInterpolate}=await imp('d3-geo/src/index.js');
const tc=require(path.join(dir,'topojson-client')),ts=require(path.join(dir,'topojson-simplify'));
let T=JSON.parse(fs.readFileSync(path.join(dir,'world-atlas/countries-50m.json')));
T=ts.presimplify(T);T=ts.simplify(T,.012);T=ts.filter(T,ts.filterWeight(T,.02));
const W=1000,top=78,bot=-56,p=geoMercator().scale(W/(2*Math.PI)).translate([0,0]),y0=p([0,top])[1],H=Math.round(p([0,bot])[1]-y0);
p.translate([W/2,-y0]).clipExtent([[0,0],[W,H]]);
const r=d=>d.replace(/-?\d+\.\d+/g,x=>String(+(+x).toFixed(1))),P=geoPath(p);
const C=tc.feature(T,T.objects.countries).features.filter(f=>f.id!=='010').map(f=>({id:f.id,d:r(P(f)||'')})).filter(c=>c.d.length>12);
const at={792:[35.2,39.1],300:[22.4,39.4],380:[12.6,42.8],250:[2.4,46.8],724:[-3.7,40.2],620:[-8.2,39.6],276:[10.4,51.1],392:[138.6,36.6]},pin={};for(const k in at)pin[k]=p(at[k]).map(v=>+v.toFixed(1));
const sea=[['Karadeniz',34.3,43.1,3],['Akdeniz',18.2,34.6,4],['Atlas Okyanusu',-34,33,9],['Hint Okyanusu',78,-18,10],['Büyük Okyanus',-140,2,12],['Büyük Okyanus',163,18,9],['Kuzey Denizi',3.2,56.6,2.6]].map(([n,x,y,s])=>[n,...p([x,y]).map(v=>+v.toFixed(1)),s]);
const w={w:W,h:H,pin,sea,grid:r(P(geoGraticule().step([15,15]).extent([[-180,-60],[180,80]])())),countries:C};
const f=path.join(__dirname,'../js/world.js'),L=fs.readFileSync(f,'utf8').split('\n'),a=L.findIndex(l=>l.startsWith('const WORLD=')),b=L.findIndex(l=>l.startsWith('const GLOBE_LAND'));
const s='const WORLD='+JSON.stringify(w).replace(/\{"id"/g,'\n{"id"')+';';L.splice(a,b-a,...s.split('\n'));fs.writeFileSync(f,L.join('\n'));
console.log(C.length,'ülke',H,s.length>>10,'KB',C.reduce((n,c)=>n+c.d.split(/[ML]/).length,0),'nokta',JSON.stringify(pin),C.find(c=>c.id==='792').d.length)})();
