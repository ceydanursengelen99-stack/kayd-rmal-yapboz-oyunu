require('./orta');
// Oyunun kendi ikon seti: her simge burada çizilir, aynı ışık, kontur ve kalınlık kuralıyla img/ui/ikon.webp sayfasına basılır.
// node tools/ikon.js <çıktı.png>   (sonra: python3 -c "from PIL import Image; Image.open('x.png').save('img/ui/ikon.webp',quality=90)")
const fs=require('fs'),{chromium}=require('playwright');
const src=fs.readFileSync(__dirname+'/../js/cizim.js','utf8'),K=src.match(/const I3K = '([^']+)'/)[1].split(' ');
const INK='#20365e',B='#35b8f4',T='#26dcc4',Y='#ffd34e',R='#ff6b71',V='#9674f5',G='#79cd65',W='#fff8ec',N='#3f5fa8',O='#ff9d4a',BR='#c98a55',GR='#b9c6dd';
const P=(d,c,o={})=>({d,c,...o}),C=(x,y,r,c,o)=>P(`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`,c,o),E=(x,y,a,b,c,o)=>P(`M${x-a} ${y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0Z`,c,o),
S=(x,y,w,h,r,c,o)=>P(`M${x+r} ${y}h${w-2*r}q${r} 0 ${r} ${r}v${h-2*r}q0 ${r} ${-r} ${r}h${2*r-w}q${-r} 0 ${-r} ${-r}v${2*r-h}q0 ${-r} ${r} ${-r}Z`,c,o),L=(d,c,w=5,o={})=>({d,c,w,...o}),F=(d,c,o={})=>({d,c,flat:1,...o}),FC=(x,y,r,c,o)=>({...C(x,y,r,c,o),flat:1}),D=(d,w=2.4,c=INK)=>({d,line:w,c});
const star=(x,y,r,k=.48,n=5,a0=-90)=>'M'+[...Array(n*2)].map((_,i)=>{const a=(a0+i*180/n)*Math.PI/180,q=i%2?r*k:r;return (x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}).join('L')+'Z';
const petal=(n,x,y,r,w,c,a0=0)=>[...Array(n)].map((_,i)=>P(`M${x} ${y}q${-w} ${-r*.6} 0 ${-r}q${w} ${r*.4} 0 ${r}Z`,c,{t:`rotate(${a0+i*360/n} ${x} ${y})`}));
const medal=(c,n)=>[P('M18 5h12l6 18-11 5Z',R),P('M46 5H34l-6 18 11 5Z',B),C(32,40,18,c),FC(32,40,12.5,'#ffffff40'),{txt:n,x:32,y:48,c:INK}];
const I={
coin:[C(32,32,25,Y),FC(32,32,18,'#f0ab1f'),FC(32,33.500,16.5,'#ffdf70'),F(star(32,33,11,.42,4),'#e58f0c')],
gift:[S(11,29,42,27,5,R),S(7,19,50,13,5,'#ff8d85'),F('M27 19h10v37H27Z',Y),P('M32 19C22 19 13 14 17 8s13 1 15 11Z',Y),P('M32 19c10 0 19-5 15-11S34 9 32 19Z',Y)],
gear:[P('M27 5h10l1.500 7 5 2 6-4 7 7-4 6 2 5 7 1.500v9l-7 1.500-2 5 4 6-7 7-6-4-5 2L37 60H27l-1.500-7-5-2-6 4-7-7 4-6-2-5L2 36v-9l7-1.500 2-5-4-6 7-7 6 4 5-2Z','#8fa5cf',{t:'translate(3 3.200) scale(.905)'}),C(32,32,10.500,W),FC(32,32,5.500,B)],
trophy:[L('M17 14H8q0 15 13 17M47 14h9q0 15-13 17',Y,5),P('M15 7h34v14q0 17-17 20-17-3-17-20Z',Y),P('M27 39h10l2 9H25Z','#f0ab1f'),S(17,47,30,11,4,V),F(star(32,20,9),W)],
cal:[S(8,11,48,45,8,W),P('M8 19q0-8 8-8h32q8 0 8 8v7H8Z',V),L('M20 6v10M44 6v10',Y,5),F('M46.500 40a10 10 0 1 1-12-9.500 8 8 0 0 0 12 9.500Z',Y),F(star(20,36,4.500),R),F(star(20,47,3.500),B)],
lotus:[P('M32 52C10 52 4 38 4 32q14 0 22 11Z','#ff9fb4'),P('M32 52c22 0 28-14 28-20q-14 0-22 11Z','#ff9fb4'),P('M32 52C16 46 12 30 15 19q14 6 17 21Z','#ffb7c6'),P('M32 52c16-6 20-22 17-33-14 6-17 21-17 21Z','#ffb7c6'),P('M32 53C20 42 21 22 32 9c11 13 12 33 0 44Z','#ffd3dc'),FC(32,42,3.500,Y)],
globe:[C(32,31,25,B),F('M16 17q9-8 16-5-1 6-7 7-1 8-8 9-6 2-8 0 1-7 7-11ZM36 27q9-5 17 1 3 7-3 14-5 7-9 6-1-9-5-12-4-5 0-9ZM17 38q8 0 9 6-2 6-4 8-7-4-9-10Z',G),L('M8 48q-9 9 1 9 26-4 46-24 9-12-1-12',Y,3.500)],
map:[P('M6 15 23 8v42L6 57Z',G),P('M23 8 41 15v42L23 50Z',W),P('M41 15 58 8v42L41 57Z',B),D('M12 44q8-12 16-6t20-12',2.600,R),P('M46 7a8 8 0 0 1 8 8q0 6-8 14-8-8-8-14a8 8 0 0 1 8-8Z',R),FC(46,15,3,W)],
compass:[C(32,34,24,Y),S(27,2,10,9,3,'#f0ab1f'),FC(32,34,18,W),F('M32 20l6 14H26Z',R),F('M32 48l6-14H26Z',B),FC(32,34,3,INK)],
bag:[L('M23 20v-8q0-5 5-5h8q5 0 5 5v8','#8d5a33',5),S(7,18,50,38,9,BR),F('M16 18h7v38h-7ZM41 18h7v38h-7Z','#8d5a33'),S(26,32,12,9,3,Y)],
plane:[P('M58 8q-7-6-14 2L34 20 10 13l-5 5 20 12-9 10-9-1-3 4 11 6 6 11 4-3-1-9 10-9 12 20 5-5-7-24 10-10q8-7 4-12Z',W),F('M22 32l9 9-5 5-9-9Z',B),FC(50,14,3,B)],
ship:[P('M34 6v32H12Z',W),P('M38 14v24h15Z',R),L('M36 4v36','#8d5a33',3),P('M6 41h52q-3 15-14 15H20Q9 56 6 41Z',BR),D('M12 47h40',2.400,Y)],
bulb:[P('M32 5a20 20 0 0 1 12 36q-2 2-2 5H22q0-3-2-5A20 20 0 0 1 32 5Z',Y),S(23,45,18,13,5,'#8fa5cf'),D('M26 25l6 6 6-6M32 31v12',2.800,'#e58f0c'),D('M25 51h14',2.200)],
pic:[S(6,10,52,44,8,W),F('M11 15h42v34H11Z','#9fe0ff'),FC(42,24,5,Y),F('M11 49V40l12-14 11 13 7-7 12 12v5Z',G),F('M11 49v-5l10-8 14 13Z','#4fae5a')],
magnet:[P('M10 8h15v24a7 7 0 0 0 14 0V8h15v25a22 22 0 0 1-44 0Z',R),F('M11.500 9.500h12V20h-12ZM40.500 9.500h12V20h-12Z',W)],
watch:[S(27,3,10,9,3,'#8fa5cf'),L('M50 15l4-4',"#8fa5cf",5),C(32,36,23,B),FC(32,36,16.500,W),D('M32 25v11l8 5',3.600),FC(32,36,2.600,R)],
plus:[C(32,32,25,G),F('M27.500 17h9v10.500H47v9H36.500V47h-9V36.500H17v-9h10.500Z',W)],
star:[P('M32 4l8.500 17 19 3-13.500 13.500 3 19L32 48l-17 8.500 3-19L4.500 24l19-3Z',Y),F('M32 13l5 11-5 14-5-14Z','#ffffff59')],
glow:[P('M4 50Q12 8 24 22t16-4 20 30q-14-8-26-2T4 50Z',T),P('M9 54q12-24 22-13t24 9q-16 9-46 4Z',V),F(star(47,11,6,.35,4),Y),F(star(14,13,4.500,.35,4),W)],
medal:[P('M20 4h24l-7 21H27Z',V),C(32,40,18,Y),F(star(32,40,11),W)],
crown:[P('M7 18l13 11L32 9l12 20 13-11-5 32H12Z',Y),C(32,8,4.500,R),C(7,17,4,B),C(57,17,4,B),F('M13 43h38l-1 6H14Z','#f0ab1f'),FC(32,37,3.500,R)],
gem:[P('M17 9h30l12 16-27 32L5 25Z',B),F('M17 9l5 16 10-16ZM47 9l-5 16L32 9Z','#c8efff'),F('M22 25h20L32 57Z','#7ed6fb'),D('M6 25h52',1.800,'#ffffffb0')],
lock:[L('M20 30V20a12 12 0 0 1 24 0v10','#8fa5cf',6.500),S(11,27,42,31,9,Y),FC(32,40,5,INK),F('M30 41h4l2 10h-8Z',INK)],
key:[C(20,21,15,Y),FC(20,21,6,INK),L('M30 31l22 22M43 44l7-7M50 51l7-7',Y,6)],
fire:[P('M34 3q3 12 12 19t9 19a23 21 0 0 1-46 0q0-11 8-18 1 7 6 8-1-17 11-28Z',R),P('M33 28q9 9 9 18a10 11 0 0 1-20 0q0-6 5-9 1 3 3 4 0-8 3-13Z',Y)],
swords:[P('M8 6l12 3 27 30-6 6L11 18Z','#cfe0f7'),P('M56 6 44 9 17 39l6 6 30-27Z','#eaf3ff'),L('M36 50l14-14M14 36l14 14',Y,5.500),L('M46 46l9 9M18 46l-9 9',R,6)],
home:[P('M12 27v25q0 5 5 5h30q5 0 5-5V27Z',W),P('M32 5 60 30q-4 6-9 2L32 16 13 32q-5 4-9-2Z',R),S(25,36,14,21,5,B),FC(36,47,1.800,Y)],
book:[S(11,5,42,53,7,B),F('M11 12q0-7 7-7h2v53h-2q-7 0-7-7Z','#1d86bd'),C(36.500,28,11,Y),F('M36.500 20l4 8-4 8-4-8Z',R),D('M29 47h15',3,Y)],
quest:[S(11,9,42,49,7,BR),S(16,14,32,39,3,W),S(23,4,18,11,4,Y),D('M21 26l3 3 5-6M21 39l3 3 5-6',3.200,'#2f9e4f'),D('M34 27h9M34 40h9',3.200,'#8fa5cf')],
camera:[S(5,16,54,39,9,V),P('M21 17l4-8h14l4 8Z','#7b5ae0'),C(32,36,14,W),FC(32,36,9,'#1d5f9c'),FC(32,36,5,B),FC(29,33,2.300,W),FC(51,24,2.800,Y)],
inf:[L('M32 32q-8-12-16-12a12 12 0 0 0 0 24q8 0 16-12t16-12a12 12 0 0 1 0 24q-8 0-16-12Z',V,9),L('M32 32q8-12 16-12a12 12 0 0 1 0 24',B,9)],
puzzle:[P('M9 17h13q-3-11 7-11t7 11h14v14q10-3 10 7t-10 7v13H36q3-9-7-9t-7 9H9V45q9 3 9-7t-9-7Z',T,{t:'translate(-1 0)'})],
brain:[P('M31 10q-8-7-15 0-9 1-8 10-7 6-2 13-1 9 8 11 5 10 17 7Z','#ff9fb4'),P('M33 10q8-7 15 0 9 1 8 10 7 6 2 13 1 9-8 11-5 10-17 7Z','#ffb7c6'),D('M16 20q6-2 8 4M12 34q7-3 10 3M48 20q-6-2-8 4M52 34q-7-3-10 3',2.600,'#c9476a')],
orb:[C(32,28,23,V),P('M15 48h34l5 10H10Z',Y),F('M17 25q4-10 13-11-6 5-6 12-4 3-7-1Z','#ffffff80'),F(star(38,30,8,.35,4),W),F(star(28,39,4,.35,4),Y)],
hour:[P('M16 8h32q0 14-12 24 12 10 12 24H16q0-14 12-24Q16 22 16 8Z','#d9f1ff'),F('M22 18h20q-3 7-10 13-7-6-10-13ZM21 53q2-9 11-12 9 3 11 12Z',O),S(10,3,44,9,4,V),S(10,52,44,9,4,V)],
target:[C(32,33,25,R),FC(32,33,17.500,W),FC(32,33,10.500,R),FC(32,33,4,W),L('M33 32 52 13',Y,4.500),P('M49 6l2 7 7 2-6 6-8-1-1-8Z',B)],
spin:[L('M50 20A21 21 0 1 0 53 37',B,8.500),P('M58 6l1 21-20-3Z',B)],
check:[C(32,32,25,G),L('M19 33l9 9 17-19',W,7,{n:1})],
music:[L('M24 46V14l26-6v32',V,6),E(17,47,10,8,V),E(43,41,10,8,V)],
clover:[P('M32 32q-20-3-19-14t13-9q6 1 6 8 0-7 6-8 14-2 13 9T32 32Z',G),P('M32 32q-20 3-19 13t13 8q6-1 6-7 0 6 6 7 14 2 13-8T32 32Z','#5fbb52'),L('M32 34q1 14 8 24','#3f9a45',4)],
fly:[P('M31 30Q14 4 6 13t6 25q8 4 19-6Z',O),P('M33 30Q50 4 58 13t-6 25q-8 4-19-6Z',O),P('M31 34q-14 2-13 12t13 4Z',Y),P('M33 34q14 2 13 12t-13 4Z',Y),L('M32 22v32',INK,2.500),FC(15,20,3.500,W),FC(49,20,3.500,W)],
mount:[P('M3 55 24 16l12 22 8-12 17 29Z','#7d93c4'),F('M24 17l8.500 15.500-5-2-4 4-4-4-4 2ZM44 27l6 10-4-1-3 2-3-4Z',W),F('M5 54q14-11 28-4t26 3v1.500H5Z',G),FC(50,12,5,Y)],
spark:[P(star(28,34,24,.34,4),Y),P(star(50,14,11,.34,4),T),F(star(49,51,7,.34,4),R)],
bolt:[P('M37 3 12 36h15l-5 25 29-36H35Z',Y)],
podium:[S(4,34,20,24,3,B),S(40,40,20,18,3,O),S(22,24,20,34,3,Y),F(star(32,12,9.500),R),{txt:'1',x:32,y:47,c:INK,s:18}],
ribbon:[P('M20 34l-7 25 11-4 6 6 4-24ZM44 34l7 25-11-4-6 6-4-24Z',R),P(star(32,24,22,.84,10),B),FC(32,24,12,W),F(star(32,24,8),Y)],
handshake:[P('M4 20l12-6 16 8-8 14-12 6Z',B),P('M60 20l-12-6-18 9q-6 8 2 9l8-3 14 14Z',Y),P('M12 40l6-5 6 4 5 3 6 4 6 0 13-6 2-8-16-8-7 4q-7 3-10-3l5-5-4-1Z',Y),D('M27 48l5 4M34 44l6 5M41 39l6 6',2.600)],
m1:medal(Y,'1'),m2:medal('#dbe5f5','2'),m3:medal('#eba66f','3'),
tr:[E(32,24,17,20,R),F('M27 5q-5 19 0 37M37 5q5 19 0 37',R),F('M32 4q-7 20 0 40 7-20 0-40Z',Y),F('M20 10q-7 14 3 28-4-14-3-28ZM44 10q7 14-3 28 4-14 3-28Z',W),D('M24 42l3 8M40 42l-3 8',2.200),S(25,49,14,10,3,BR)],
gr:[S(6,50,52,8,2,W),F('M12 27h7v23h-7ZM24 27h6v23h-6ZM35 27h6v23h-6ZM46 27h7v23h-7Z','#fff'),D('M12 28v21M19 28v21M25 28v21M30 28v21M35 28v21M40 28v21M46 28v21M53 28v21',2.400),S(7,21,50,7,2,W),P('M32 6 59 21H5Z',B)],
it:[P('M20 57 24 8h18l-4 49Z',W,{t:'rotate(5 32 32)'}),D('M22 17h20M21 27h20M20 37h20M19 47h20',2.400),D('M27 19v7M33 19v7M39 19v7M26 29v7M32 29v7M38 29v7M25 39v7M31 39v7M37 39v7',2,'#e0a15c'),S(12,54,36,6,2,G),F('M29 5h14v5H29Z',R)],
fr:[P('M30 4h4l2 18 3 12 5 12 9 12H42q-2-9-10-9t-10 9H11l9-12 5-12 3-12Z',O),F('M26.500 21h11v4h-11ZM23 34h18v4H23ZM17.500 46h29v4h-29Z','#a9551c'),D('M29 26l6 7M35 26l-6 7M27 39l10 6M37 39l-10 6',1.800,'#8a3f12')],
es:[P('M32 54 8 30Q14 8 32 8t24 22Z',R),D('M32 53 14 24M32 53 22 14M32 53V9M32 53 42 14M32 53 50 24',2.200,'#ffd3c4'),D('M10 30q5-6 9-1 4-6 8-1 5-6 10 0 4-5 8 1 4-5 9 1',3,Y),C(32,54,5,Y)],
pt:[S(8,8,48,48,6,W),F('M32 12q7 10 0 20-7-10 0-20ZM32 52q7-10 0-20-7 10 0 20ZM12 32q10-7 20 0-10 7-20 0ZM52 32q-10-7-20 0 10 7 20 0Z','#2f7fd6'),F('M12 12h9q0 9-9 9ZM52 12h-9q0 9 9 9ZM12 52h9q0-9-9-9ZM52 52h-9q0-9 9-9Z',B),FC(32,32,4,Y)],
de:[S(10,30,14,28,2,W),S(40,30,14,28,2,W),S(22,22,20,36,2,W),P('M7 31 17 9l10 22Z',B),P('M37 31 47 9l10 22Z',B),P('M20 23 32 2l12 21Z',V),S(27,42,10,16,5,BR),F('M15 38h4v7h-4ZM45 38h4v7h-4ZM30 28h4v7h-4Z',N)],
jp:[P('M4 11q28 8 56 0l-2 10H6Z',R),F('M10 27h44v6H10Z','#d94753'),L('M17 21v37M47 21v37',R,6.500),L('M12 30h40',R,5),S(28,18,8,12,2,Y)],
flower:[...petal(5,32,32,27,17,'#ffb0c4').map(x=>x),FC(32,32,6,Y),FC(32,32,2.500,O)],
snow:[L('M32 6v52M9.500 19l45 26M9.500 45l45-26','#8fdcff',5),L('M25 9l7 6 7-6M25 55l7-6 7 6M10 28l8-3-1-9M54 36l-8 3 1 9M10 36l8 3-1 9M54 28l-8-3 1-9','#8fdcff',3.500)],
sun:[P(star(32,32,28,.72,12),O),C(32,32,16.500,Y),F('M22 29q2-8 10-9-4 4-5 9-3 3-5 0Z','#ffffff90')],
leaf:[P('M32 58q-3-9 1-12-9 3-20-2l4-5Q8 36 5 27l7-1-2-9 9 5 2-7 6 8 5-18 5 18 6-8 2 7 9-5-2 9 7 1q-3 9-12 12l4 5q-11 5-20 2 1 4-1 12Z',O),D('M32 50V24M32 40l-10-8M32 40l10-8',2.200,'#b9501f')],
island:[P('M5 46q27-16 54 0-4 10-27 10T5 46Z','#ffe2a0'),L('M34 44q-4-14 2-25',BR,5),P('M36 20Q20 8 11 21q13-4 25-1Z',G),P('M36 20q14-14 23 0-12-3-23 0Z',G),P('M36 20q-12 4-13 16 9-9 13-16ZM36 20q12 4 12 16-9-8-12-16Z','#5fbb52'),D('M6 58q7-4 13 0t13 0 13 0 13 0',3,B)],
tent:[P('M32 8 60 55H4Z',O),F('M32 14l10 40H22Z','#7a3b14'),F('M32 14l-2 40h-8Z',Y),L('M28 4l4 5 4-5',BR,3)],
shell:[P('M32 55 9 40Q2 12 32 9t23 31Z','#ffb0a3'),D('M32 53 16 20M32 53 25 12M32 53V10M32 53 39 12M32 53 48 20',2.200,'#dd6a62'),S(24,50,16,8,3,O)],
bell:[C(32,9,5,O),P('M32 9q17 2 17 22 0 11 7 17H8q7-6 7-17Q15 11 32 9Z',Y),P('M24 49h16q-1 10-8 10t-8-10Z','#f0ab1f')],
tick:[P('M5 22h54v8q-6 2-6 6t6 6v8H5v-8q6-2 6-6t-6-6Z',R),D('M42 24v3M42 31v4M42 39v4M42 46v3',3,W),F(star(25,36,8),Y)],
flag:[L('M15 5v54',BR,5),P('M17 8q11-5 20 1t19 0v26q-10 6-19 0t-20-1Z',R),F(star(36,21,8),W)],
bus:[S(5,12,54,38,9,Y),F('M10 18h12v13H10ZM26 18h12v13H26ZM42 18h12v13H42Z','#bfeaff'),F('M6 36h52v5H6Z',R),C(18,51,7,N),C(46,51,7,N),FC(18,51,2.500,W),FC(46,51,2.500,W)],
rocket:[P('M22 42 8 50l2-16 12-9ZM42 42l14 8-2-16-12-9Z',R),P('M32 3q17 15 11 43H21Q15 18 32 3Z',W),C(32,24,6.500,B),P('M25 47h14q0 8-7 15-7-7-7-15Z',O)],
party:[P('M20 22 45 46 7 58Z',V),F('M17 33l14 15-7 2-10-10ZM11 47l6 7-8 2Z',Y),L('M31 26q-2-10 6-14M41 36q10 2 14-6',R,3.500),F(star(48,13,7),Y),FC(22,10,3.500,B),FC(56,43,3.500,T),FC(38,22,2.600,G)],
heart:[P('M32 56Q5 38 6 21 8 7 20 8q8 1 12 9 4-8 12-9 12-1 14 13 1 17-26 35Z',R)],
};
const miss=K.filter(k=>!I[k]);if(miss.length)throw Error('eksik '+miss);
const mixc=(h,k)=>{const n=parseInt(h.slice(1,7),16),t=k>0?255:0,f=Math.abs(k);return '#'+[16,8,0].map(s=>Math.round((n>>s&255)*(1-f)+t*f).toString(16).padStart(2,'0')).join('')};
const dark=(h,k)=>{const n=parseInt(h.slice(1,7),16),b=[24,30,92];return '#'+[16,8,0].map((s,i)=>Math.round((n>>s&255)*(1-k)+b[i]*k).toString(16).padStart(2,'0')).join('')};
let id=0;const svg=k=>{const A=I[k];let df='',o='';const solid=A.filter(a=>!a.flat&&!a.line&&!a.txt);
// alttaki kalınlık
for(const a of solid)o+=`<path d="${a.d}" transform="translate(0 3.4) ${a.t||''}" fill="${a.w?'none':dark(INK,.25)}" stroke="${dark(INK,.25)}" stroke-width="${a.w?a.w+4.6:4.4}" stroke-linejoin="round" stroke-linecap="round"/>`;
for(const a of A){const t=a.t?` transform="${a.t}"`:'';if(a.txt){o+=`<text x="${a.x}" y="${a.y}" font-family="Baloo 2" font-weight="800" font-size="${a.s||23}" text-anchor="middle" fill="${a.c}">${a.txt}</text>`;continue}
 if(a.line){o+=`<path d="${a.d}"${t} fill="none" stroke="${a.c}" stroke-width="${a.line}" stroke-linecap="round" stroke-linejoin="round"/>`;continue}if(a.flat){o+=`<path d="${a.d}"${t} fill="${a.c}"/>`;continue}
 const g='g'+ ++id;df+=`<linearGradient id="${g}" x2="0" y2="1"><stop stop-color="${mixc(a.c,.3)}"/><stop offset=".5" stop-color="${a.c}"/><stop offset="1" stop-color="${dark(a.c,.2)}"/></linearGradient>`;
 if(a.w){if(!a.n)o+=`<path d="${a.d}"${t} fill="none" stroke="${INK}" stroke-width="${a.w+4.4}" stroke-linecap="round" stroke-linejoin="round"/>`;o+=`<path d="${a.d}"${t} fill="none" stroke="${a.c}" stroke-width="${a.w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${a.d}" transform="translate(0 ${-a.w*.22}) ${a.t||''}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="${a.w*.28}" stroke-linecap="round" stroke-linejoin="round"/>`;continue}
 df+=`<clipPath id="c${g}"><path d="${a.d}"/></clipPath>`;
 o+=`<g${t}><path d="${a.d}" fill="url(#${g})" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><g clip-path="url(#c${g})"><path d="${a.d}" transform="translate(0 2.6)" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3.6"/><path d="${a.d}" transform="translate(0 -1.400)" fill="none" stroke="url(#lo)" stroke-width="5"/></g></g>`}
return `<svg viewBox="-3 -3 70 72" width="192" height="192"><defs><linearGradient id="lo" x2="0" y2="1"><stop offset=".6" stop-color="#18205c" stop-opacity="0"/><stop offset="1" stop-color="#18205c" stop-opacity=".3"/></linearGradient>${df}</defs>${o}</svg>`};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1536,height:1728}});const font='data:font/woff2;base64,'+fs.readFileSync(__dirname+'/../fonts/baloo-2-latin-wght-normal.woff2').toString('base64');
await p.setContent(`<style>@font-face{font-family:"Baloo 2";src:url(${font});font-weight:400 800}body{margin:0;width:1536px;display:grid;grid-template-columns:repeat(8,192px)}svg{display:block}${process.argv[3]?'body{background:'+process.argv[3]+'}':''}</style>${K.map(svg).join('')}`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:process.argv[2],omitBackground:true});await b.close()})();
