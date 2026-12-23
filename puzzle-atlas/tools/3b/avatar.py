# python avatar.py <çıktı.png> — oyundaki sırayla gezgin avatarları, 4 sütun; veriyi js/cizim.js içindeki AV listesinden alır
import sys,os,re,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ortak import *
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../js/cizim.js')).read(); A=json.loads(re.sub(r",\s*\]",']',re.search(r'const AV = (\[.*?\]\]);',src,re.S)[1].replace('\n','').replace("'",'"')))
COL=4; ROW=math.ceil(len(A)/COL); PX=332; C=130; s=reset(COL*PX,ROW*PX,int(sys.argv[2]) if len(sys.argv)>2 else 48)
def head(i,a):
    _,b1,b2,sk,hr,cl,st,*h=a; hat=h[0] if h else None
    x=(i%COL-(COL-1)/2)*C; y=((ROW-1)/2-i//COL)*C; bg=mat(b1,.6,0,0); cyl((x,y,-60),49,4,bg,None,bevel=1.5)
    r=root(x,y,4,-12 if i%2 else 12,0); S=mat(sk,.5,0,.1); H=mat(hr,.45,0,.25); K=mat(cl,.55,0,.1); dk=mat('#2a1a18',.15,0,1)
    ball((0,-50,-8),1,K,r,(33,24,19)); cyl((0,-25,-4),8.5,16,S,r,(90,0,0)); torus((0,-29,-3),11.5,4,mat(cl,.6,0,0),r,(80,0,0))
    ball((0,1,0),1,S,r,(23,25,22))
    for q in (-1,1):
        ball((q*22.4,-1,-2),1,S,r,(4.4,5.8,3.4)); ball((q*8.6,1.5,20.6),1,mat('#ffffff',.2),r,(4.1,4.6,2.1)); ball((q*8.4,1.2,22),1,dk,r,(3.1,3.7,1.9)); ball((q*8.4+1.2,2.9,23.6),.95,mat('#ffffff',.2,emit=.6),r)
        tube([(q*12.6,9.2,20),(q*8.6,10.7,21.4),(q*4.8,9.6,21.8)],1.15,H,r); ball((q*13,-7.4,17.4),1,mat('#ff8c84',.7,0,0),r,(3.4,2,1.1))
    ball((0,-3.6,23),1,S,r,(3,2.6,2.6))
    M=[(math.sin(t)*7.4,-9.4-math.cos(t)*4.2+1.6,21.6-abs(math.sin(t))*2) for t in [k*.24-1.2 for k in range(11)]]; tube(M,1.25,mat('#9b2c3f',.4),r)
    
    def hair(z=0): # kafayı saran saç
        ball((0,6.5,-3.4),1,H,r,(24.6,23.4,23.2))
    if st=='scarf': m=mat('#ff8fab',.6,0,0); ball((0,3,-4.4),1,m,r,(26,27.5,23)); torus((0,-24,2),14,5.5,m,r,(75,0,0))
    elif st=='curly':
        hair()
        for k in range(26):
            t=k/26*math.pi*2; ball((22*math.cos(t),9+17*math.sin(t) if math.sin(t)>-.35 else 3,-3+5*math.sin(k*3)),7.2,H,r)
        for k in range(7): ball((-15+k*5,22-abs(k-3)*1.2,12),5.4,H,r)
    else:
        hair()
        if not hat or st not in ('short',):
            for k in range(6): ball((-14+k*5.6,17.5-abs(k-2)*1.1,14.5-abs(k-2.5)),1,H,r,(6,5.4,5.4),(0,0,-24+k*7))
        if st=='long':
            for q in (-1,1): ball((q*21,-15,-6),1,H,r,(7.4,25,10),(0,0,q*5))
            ball((0,-14,-14),1,H,r,(24,28,9))
        if st=='bob':
            for q in (-1,1): ball((q*21,-7,-4),1,H,r,(7,17,12))
            ball((0,-6,-12),1,H,r,(24,21,11))
        if st=='bun': ball((0,32,-6),10,H,r)
        if st=='beard':
            for k in range(13):
                t=math.pi*(1.02+k/12*.96); ball((20.6*math.cos(t),-3+19.5*math.sin(t),7+abs(math.sin(t))*8),5.4,H,r)
            for q in (-1,1): ball((q*4.4,-6.8,21.6),1,H,r,(5,2,2.2),(0,0,-q*12))
    if hat: HAT.get(hat,lambda r:None)(r)
def fedora(r):
    m=mat('#a9763c',.75,0,0); e=root(0,14,-14,0,0); e.parent=r; ball((0,0,-3),1,m,e,(37,3,33)); cyl((0,8,-3),22,18,m,e,(-90,0,0),4,18.5); cyl((0,2.6,-3),22.8,5,mat('#5d3a1a',.6),e,(-90,0,0),.8,22)
def dome(r,c,y=9,a=25.6,h=22,d=24.6): return ball((0,y,-2.6),1,mat(c,.6,0,.1),r,(a,h,d))
def goggles(r,y=17):
    for q in (-1,1): cyl((q*9,y,21.5),7.4,4,mat('#dfe6f2',.25,.6),r,(-12,0,0),1); cyl((q*9,y+.3,23.6),5.4,1.6,mat('#4fc3f7',.06,0,1),r,(-12,0,0),.6)
def pilot(r):
    m='#7a4a2a'; dome(r,m,8); torus((0,15,-2),25,1.8,mat('#4a2a16'),r,(80,0,0)); goggles(r)
    for q in (-1,1): ball((q*23,-6,-2),1,mat('#8f5932',.7),r,(4.6,13,8))
def captain(r):
    w=mat('#ffffff',.5); ball((0,27,-2),1,w,r,(29,8,27)); cyl((0,19,-2),24.6,8,mat('#1b2a66',.5),r,(-86,0,0),1); ball((0,14.5,20),1,mat('#101a45',.2),r,(17,2,10),(16,0,0)); ball((0,20,22.6),4,mat('#ffc62e',.25,.4),r,(1,1,.6))
def helmet(r):
    dome(r,'#ff5a4f',10); torus((0,11,-2),25.2,2,mat('#c22b2b'),r,(84,0,0)); cyl((0,20,20),5.6,5,mat('#3a3f55'),r,(-18,0,0),1); ball((0,20.4,22.4),3.8,mat('#fff3a8',.2,emit=.7),r)
def beret(r): ball((-3,21,-2),1,mat('#c22b50',.8,0,0),r,(29,8.5,26),(0,0,9)); tube([(-4,29,-2),(-3,33,-2)],1.2,mat('#8c1b38'),r); torus((0,15,-2),23.4,2.4,mat('#8c1b38',.8),r,(82,0,4))
def beanie(r): dome(r,'#ff8a1f',10); torus((0,12,-2),23.8,4.2,mat('#e06a00',.9,0,0),r,(80,0,0)); ball((0,34,-2),6,mat('#ffffff',.9,0,0),r)
def band(r):
    dome(r,'#e2354f',9.5,25.4,20); ball((25,6,-4),1,mat('#b81f3a'),r,(8,4,3),(0,0,-24))
    for x,y,z in ((-11,20,17.5),(0,24,16.5),(11,20,17.5),(-5,15.6,21.6),(6,15.6,21.6)): ball((x,y,z),1.7,mat('#ffffff'),r)
def bike(r):
    dome(r,'#35b8f4',11,25.8,20)
    for q in (-1,0,1): tube([(q*13+q*(4 if k<4 else 0)*.4,11+19*math.sin(t),-2+24.6*math.cos(t)*(1 if q==0 else .86)) for k,t in enumerate([i*.2+.15 for i in range(12)])],1.8,mat('#123a8a'),r)
    for q in (-1,1): tube([(q*24,6,2),(q*19,-14,12),(q*8,-24,13)],.9,mat('#26305f'),r)
def sunhat(r):
    m=mat('#ffdf8a',.85,0,0); e=root(0,14,-12,0,0); e.parent=r; ball((0,0,-3),1,m,e,(40,3,35)); ball((0,4,-3),1,m,e,(23,17,22)); torus((0,3.6,-3),22.8,2.6,mat('#ff6f91',.6),e,(90,0,0))
    for k in range(5): ball((14+3.2*math.cos(k*1.257),5+3.2*math.sin(k*1.257),17),2.3,mat('#ffffff'),e)
    ball((14,5,18.6),1.8,mat('#ffc400'),e)
def phones(r):
    m=mat('#26305f',.3); torus((0,3,-2),26,2.6,m,r); 
    for q in (-1,1): cyl((q*25.5,0,-1),8.5,7,mat('#ff624f',.35),r,(0,90,0),2)
def mask(r):
    torus((0,16,-1),24.6,3,mat('#17306b'),r,(72,0,0)); 
    for q in (-1,1): ball((q*9,18.6,19.5),1,mat('#5fd3ff',.08,0,1),r,(9,6.4,4))
def glasses(r,c='#26305f',lens=None):
    for q in (-1,1):
        torus((q*8.8,1.4,24.4),7.4,1.15,mat(c),r)
        if lens: ball((q*8.8,1.4,24),1,mat(lens,.08,0,1),r,(7.2,7.2,1.6))
    tube([(-1.6,2.4,25.4),(1.6,2.4,25.4)],1,mat(c),r)
HAT=dict(fedora=fedora,pilot=pilot,captain=captain,helmet=helmet,beret=beret,beanie=beanie,band=band,bike=bike,sunhat=sunhat,phones=phones,mask=mask,glasses=glasses,shades=lambda r:glasses(r,'#1d2455','#1d2455'))
for i,a in enumerate(A): head(i,a)
world('#ffffff','#b9d3f5',.8); sun((-.45,.7,.8),2.5,25,(1,.97,.92)); sun((.8,.1,.5),.8,40,(.75,.87,1)); ortho(max(COL,ROW)*C); render(sys.argv[1])

# her yüzü daire içine kırp, 4 sütunluk sayfa
from PIL import Image,ImageDraw
im=Image.open(sys.argv[1]).convert('RGBA'); D=256; q=int(98/C*PX); o=Image.new('RGBA',(COL*D,ROW*D)); mk=Image.new('L',(D*4,D*4)); ImageDraw.Draw(mk).ellipse((6,6,D*4-6,D*4-6),fill=255); mk=mk.resize((D,D),Image.LANCZOS)
for i in range(len(A)):
    cx=(i%COL+.5)*PX; cy=(i//COL+.5)*PX; t=im.crop((int(cx-q/2),int(cy-q/2),int(cx+q/2),int(cy+q/2))).resize((D,D),Image.LANCZOS); b=Image.new('RGBA',(D,D)); b.paste(t,(0,0),mk); o.paste(b,(i%COL*D,i//COL*D))
o.save(sys.argv[1])
