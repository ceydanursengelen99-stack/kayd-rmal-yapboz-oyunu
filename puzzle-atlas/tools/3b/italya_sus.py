# İtalya şehirlerinin şenlikleri: susler.py'nin sonunda exec ile çalışır. Her şehrin süsü yalnızca ona özgüdür, balon yoktur.
def uc_renk(a,b,c): i=PI.new('RGB',(900,600),b); d=PD.Draw(i); d.rectangle([0,0,299,599],fill=a); d.rectangle([600,0,899,599],fill=c); return i
def hac(a,b): i=PI.new('RGB',(900,600),a); d=PD.Draw(i); d.rectangle([375,0,525,600],fill=b); d.rectangle([0,225,900,375],fill=b); return i
def zambak():      # Floransa'nın kırmızı zambağı
    i=PI.new('RGB',(600,600),'#fbf6ec'); d=PD.Draw(i); c='#c8202e'; d.polygon([(300,70),(362,210),(330,380),(270,380),(238,210)],fill=c)
    for e in(-1,1): X=lambda q:[(300+e*a,b) for a,b in q]; d.polygon(X([(34,380),(70,250),(130,170),(205,160),(240,215),(205,262),(168,240),(120,290),(80,380)]),fill=c); d.polygon(X([(30,420),(110,440),(96,500),(40,470)]),fill=c)
    d.rectangle([200,380,400,418],fill=c); d.polygon([(300,418),(335,520),(300,560),(265,520)],fill=c); return i
def kontrada(a,b,k):      # Siena mahallelerini andıran iki renkli bayraklar
    i=PI.new('RGB',(600,600),a); d=PD.Draw(i)
    if k==0: [d.polygon([(x*150,0),(x*150+75,0),(x*150+225,600),(x*150+150,600)],fill=b) for x in range(-2,4)]
    elif k==1: [d.rectangle([x*150,y*150,x*150+149,y*150+149],fill=b) for x in range(4) for y in range(4) if (x+y)%2]
    elif k==2: d.polygon([(300,40),(560,300),(300,560),(40,300)],fill=b); d.ellipse([200,200,400,400],fill=a)
    else: [d.line([(0,y+0),(150,y+60),(300,y),(450,y+60),(600,y)],fill=b,width=46,joint='curve') for y in range(20,600,140)]
    return i
def esarp(a,b,c): i=PI.new('RGB',(300,420),a); d=PD.Draw(i); d.rectangle([24,24,276,396],outline=b,width=16); [d.ellipse([x-34,y-34,x+34,y+34],fill=c) for x in(90,210) for y in(110,210,310)]; return i
ITB=res('it',lambda:uc_renk('#0a8a47','#f6f4ee','#c92a35'))
yazi=lambda p,x,y,z,r,m,e=1:cyl((x,y,z),r,.2,m,p,(90,0,0),0)
def atli(g,x,y,rz,sc,m,c,c2):      # biniciyle koşan at
    k=bacakli(g,x,y,.3,sc,m,rz); B(k,(0,0,4.6),(1.8,2.4,.4),mat(c,.7),.1); insan(k,0,0,3.9,.62,mat(c,.7),.8,[(.74,5.5),(.8,5.9),(.55,6.4),(0,6.5)] and ([(.74,5.5),(.8,5.9),(.55,6.4),(0,6.5)],mat(c2,.6)),'yan',90,mat(c2,.7)); return k
def lumin(g,x,y,w,h,R_):      # ampullerle örülmüş ışık kapısı (luminarie)
    for e in(-1,1): cyl((x+e*w/2,y,h*.3),.28,h*.6,BEY,g.o,bevel=0)
    for j,(r,c) in enumerate(((1,R_[0]),(.8,R_[1]),(.6,R_[2]))):
        P_=[(x+r*w/2*math.cos(t),y,h*.58+r*h*.42*math.sin(t)) for t in np.linspace(0,math.pi,17)]; ip(P_,.1,BEY,g); [top(g.o,a,y-.2,b_,.34,c) for a,_,b_ in P_]
    for i in range(9): t=math.pi*(i+.5)/9; ip([(x+.6*w/2*math.cos(t),y,h*.58+.6*h*.42*math.sin(t)),(x+w/2*math.cos(t),y,h*.58+h*.42*math.sin(t))],.08,BEY,g)
    [top(g.o,x+e*w/2,y-.35,z,.3,R_[int(z)%3]) for e in(-1,1) for z in np.arange(1,h*.58,1.2)]; top(g.o,x,y-.2,h*1.06,.7,R_[0]); nokta(g,x,y-4,h*.6,320)
@S_('venedik')
def f(g):      # karnaval maskeleri, gondolcu
    mk=[mat('#f3ead8',.35,0,.6),mat('#6b2f8f',.35,0,.6),mat('#b3203a',.35,0,.6),mat('#1f4f9c',.35,0,.6)]; ty=[FL[0],mat('#6b2f8f',.8),mat('#1f6fae',.8)]
    def o(g,x,y,z,a,k): m=mk[k%4]; top(g.o,x,y-.1,z-1.5,1,m,(.95,.4,1.15)); top(g.o,x,y-.35,z-1.1,1,HALKA,(1.05,.25,.34)); [top(g.o,x+e*.42,y-.62,z-1.12,1,SIY,(.27,.12,.15)) for e in(-1,1)]; top(g.o,x,y-.55,z-1.7,1,m,(.16,.22,.34)); [top(g.o,x+e*.42,y+.05,z-.05+.2*(1-abs(e)),1,ty[k%3],(.22,.12,.95),(0,e*32,0)) for e in(-1,0,1)]
    dizi(g,o,7,amp=ampuller('#ffd27a','#d9a6ff','#fff0c4'),direk=HALKA,yuk=2); k=gondol(g,1.6,-20.2,4,1.35); insan(k,-3.4,0,.9,.66,BEY,.7,([(1.1,5.6),(1.15,5.7),(.62,5.75),(.6,6.2),(0,6.25)],mat('#e8cf8a',.7)),'el',0,KRM,SIY); tube([(-2.9,-.4,6.2),(-5.4,-1.8,-.6)],.12,WOO,k.o); fener(k.o,3.6,0,3.4,.5,SICAK[1]); nokta(k,2,-2,3.4,120); guvercinler(g)
@S_('cenova')
def f(g):      # San Giorgio haçlı bayraklar, fenerin ışığı, yelkenliler, fesleğen
    hb=res('cen',lambda:hac('#fbf8f0','#cf2030')); dizi(g,o_bez([hb],2.2,1.5),8,yuk=1.4); direk(g,20,-8.4,0,20,hb,8,-1); martilar(g,((-24,2,35,1.05,20),(-9,4,37,.8,-15),(24,5,31,1,160)))
    nokta(g,-13.3,-12,31,900,(1,.85,.5),1); top(g.o,-13.3,-9,28.4,1.7,isik('#ffe9a8',10)); [top(g.o,-13.3+a,-11.4,z,.24,SICAK[2]) for z in(13.6,15.4,24.8) for a in(-2.4,-1.2,0,1.2,2.4)]
    kayik(g,4,-17.4,6,1.35,WOO,1,FL[0]); kayik(g,16,-12.4,-10,.9,FL[2],1,FL[1]); kayik(g,-6,-20,-4,.85,FL[0],1)
    for x in(-20.6,21,12): lathe(g,[(.7,.3),(1.1,1.9),(1.2,2),(0,1.9)],FL[4],(x,-5.4,0),20); top(g.o,x,-5.4,2.9,1.35,YAP)
@S_('manarola')
def f(g):      # renkli çamaşırlar, fener balıkçılığı kayıkları, üzüm
    cs=[res('ca%d'%i,lambda a=a,b=b:cizgili(a,b),.16) for i,(a,b) in enumerate((('#f6f2e8','#3a7fc0'),('#e0584a','#f6e6cf'),('#f3c64a','#fbf3dc'),('#5aa99a','#f4efe0')))]; dizi(g,lambda g,x,y,z,a,k:bez(g.o,x,y,z,(1.7,1.2,1.5)[k%3],(2.3,1.7,2.7)[k%3],cs[k%4],a,.2),8,yuk=2.6)
    lp=isik('#fff2b0',12)
    for x,y,rz,c in((-7,-17,8,FL[2]),(3,-18.4,-6,WOO),(11,-15.8,-12,FL[0])): k=kayik(g,x,y,rz,1.1,c,0); tube([(3.4,0,1.4),(4.6,0,3)],.1,DIREK,k.o); top(k.o,4.6,0,2.7,.55,lp); nokta(k,4.6,-1,2.4,190,(1,.92,.66))
    uz=mat('#5a2a6e',.3,0,.6)
    for x,y in((-20,-9),(20.4,-9)): sepet(g,x,y,uz,.95)
    martilar(g,((-22,2,30,1,20),(21,4,33,.95,165)))
@S_('roma')
def f(g):      # lejyonerler, kartallı sancaklar, meşaleler, defne
    sn=mat('#a81e2c',.7,0,.1); cl=nm('#b9a06a',.12,1.2,.2,.35); P(cl).inputs['Metallic'].default_value=.7
    dizi(g,o_yaprak,9,amp=ampuller('#ffd27a','#ff9a5c'),direk=HALKA,yuk=3); ac((0,-20,17))
    for x in(-9,-3,3,9):
        k=insan(g,x,-20.4+abs(x)*.12,.3,1.15,sn,.8,([(.74,5.3),(.82,5.8),(.6,6.3),(0,6.45)],cl),'yan',0,cl,WOO); [top(k.o,0,a*.28,6.45+.35*math.cos(a*.5),.3,KRM) for a in range(-3,4)]; B(k,(1.15,-.55,2.5),(1.5,.3,2.7),sn,.25); top(k.o,1.15,-.75,2.5,.32,HALKA); tube([(-1.05,-.4,0),(-1.05,-.4,7.6)],.09,WOO,k.o); lathe(k,[(.2,7.5),(0,8.7)],GUM,(-1.05,-.4,0),8)
    for x in(-15.5,15.5): cyl((x,-17,7.5),.2,15,HALKA,g.o,bevel=0); bez(g.o,x,-17.3,13.4,3.6,4.6,sn,0,.14); B(g,(x,-17,13.6),(4.2,.4,.4),HALKA,.05); torus((x,-17.6,11.2),.95,.17,HALKA,g.o,(90,0,0)); top(g.o,x,-17,15.8,.8,HALKA,(.7,.5,1)); [top(g.o,x+e*1.1,-17,16.2,1,HALKA,(1.1,.2,.42),(0,-e*28,0)) for e in(-1,1)]; nokta(g,x,-20,11,120)
    for x in(-20.6,20.6): lathe(g,[(1.2,0),(.6,.8),(.45,4.6),(1.2,5.4),(0,5.2)],MRB,(x,-11,0),20); alev(g,x,-11,5.2,.9)
@S_('floransa')
def f(g):      # zambaklı sancaklar, bayrak atanlar, zambak
    zb=res('zam',zambak); dizi(g,o_bez([zb],1.9,1.9),8,yuk=1.6); ac((0,-20,16)); 
    for x,e in((-7,-1),(7,1)):
        k=insan(g,x,-20.4,.3,1.3,mat('#b3203a',.7),.85,([(.8,5.6),(1,5.85),(.9,6.2),(0,6.3)],mat('#f2ead8',.7)),'el',0,mat('#f2ead8',.7),HALKA); tube([(e*1.6,0,4.6),(e*1.6,0,12.6)],.11,WOO,k.o); bez(k.o,e*1.6+e*2.4,0,12.4,4.6,4.6,zb,0,.35); nokta(k,0,-4,6,190)
    zk=mat('#c8202e',.5); 
    for x,y in((-1.4,-21),(1.4,-21),(0,-20.2)): tube([(x,y,.3),(x,y,4)],.13,YAP,g.o); [top(g.o,x+.5*math.cos(t),y+.5*math.sin(t),4.6,1,zk,(.24,.24,.85),(28*math.sin(t)*-1,28*math.cos(t),0)) for t in np.arange(5)*1.2566]
    lathe(g,[(1.6,.3),(2.4,2.2),(2.5,2.4),(0,2.3)],FL[4],(0,-20.8,0),24); nokta(g,0,-24,4,120)
@S_('pisa')
def f(g):      # San Ranieri ışıkları: binlerce mum
    cm=mat('#ffe9b8',.1,0,.8,.5,.55); mu=isik('#ffb347',9)
    def mum(p,x,y,z,r=1): lathe(p,[(.36*r,z),(.48*r,z+1*r),(.44*r,z+1*r),(.32*r,z+.1),(0,z+.1)],cm,(x,y,0),14); top(p.o,x,y,z+.55*r,.2*r,mu,(1,1,1.7))
    dizi(g,lambda g,x,y,z,a,k:(ip([(x,y,z),(x,y,z-.9)],.03,DIREK,g),mum(g,x,y,z-1.9,1)),12,amp=ampuller('#ffcf7a'),yuk=1); ac((0,-18,18))
    for j in range(5):
        for i in range(13): x=(i-6)*2.7+(j%2)*1.3; y=-20.4+j*2.1; ((x/22)**2+(y/21.6)**2<1) and mum(g,x,y,.3,1.15)
    [nokta(g,x,y,2.4,150,(1,.68,.3)) for x in(-12,-4,4,12) for y in(-19,-14)]
    for f_ in range(7): z=(f_*3.7+3.7)*1.12; [top(g.o,14+z*math.sin(math.radians(6))+4.2*math.cos(t),1+4.2*math.sin(t),z,.26,mu) for t in np.linspace(math.pi*1.05,math.pi*1.95,9)]
    insan(g,7,-10,.3,1.15,FL[2],.8,None,'el',0,FL[1]); 
@S_('napoli')
def f(g):      # pizza fırını, kırmızı uğur boynuzları, Vezüv'ün dumanı
    bz=mat('#d0152a',.15,0,.9)
    def o(g,x,y,z,a,k): [top(g.o,x+.18*math.sin(i*.8)*i*.28,y,z-.55-i*.27,.42*(1-i/9.5),bz) for i in range(9)]; cyl((x,y,z-.2),.34,.42,HALKA,g.o,bevel=0)
    dizi(g,o,8,amp=ampuller('#ff9a5c','#ffd27a'),yuk=2); ac((0,-12,4)); k=Sub(g,3.4,-18.6,0,1.2,.7); B(k,(0,0,.5),(15,5.4,1),WOO,.1)
    tg=nm('#b5583a',.2,1.4,.6,.8,'brick'); ball((-4,0,1.6),2.6,tg,k.o,(1,.9,1.05)); B(k,(-4,0,1.6),(5.6,4.4,1.4),tg,.2); cyl((-4,-2.1,2.5),1.1,.9,SIY,k.o,(90,0,0),0); cyl((-4,.4,4.8),.45,2.4,tg,k.o,bevel=0); alev(k,-4,-2.3,1.9,.42); nokta(k,-4,-4,2.4,160,(1,.5,.2))
    k2=Sub(k,3,-.6,0,1,1.2); k2.o.rotation_euler=(math.radians(28),0,0); lathe(k2,[(0,0),(3.1,0),(3.4,.35),(3.1,.62),(2.8,.4),(0,.36)],nm('#d9a05a',.3,1.2,.6,.8,c2='#f0cf92'),n=40); cyl((0,0,.42),2.8,.1,mat('#cf3a22',.5),k2.o,bevel=0); [top(k2.o,1.7*math.cos(t)*q,1.7*math.sin(t)*q,.5,1,BEY,(.62,.55,.12)) for t,q in((0,1),(1.3,1.1),(2.5,1),(3.7,1.1),(5,1),(0,0))]; [top(k2.o,1.1*math.cos(t),1.1*math.sin(t),.62,1,YAP,(.5,.26,.08),(0,0,math.degrees(t))) for t in(.6,2.7,4.8)]; nokta(k,3,-4,5,170)
    [bulut(g,-4+i*1.8,15,26+i*3.4,.62+i*.2) for i in range(3)]; top(g.o,-4,15,24.3,1.7,isik('#ff5a1a',4),(1,1,.4)); nokta(g,-4,12,28,260,(1,.45,.2)); direk(g,-22.6,-9.4,0,19,ITB,8)
@S_('positano')
def f(g):      # limonlar, turuncu plaj şemsiyeleri, tekneler
    lm=mat('#f7cf1d',.4,0,.4,.3); dizi(g,o_meyve(lm,.62),9,amp=ampuller('#fff0c4','#ffe27a'),yuk=3); cs=[mat('#e8742a',.7,0,.1),mat('#f2c230',.7,0,.1)]; ac((0,-10,5))
    for i in range(9):
        x=(i-4)*4.3; y=-13.4-(i%2)*2.2-(1-(x/20)**2)*1.4; tube([(x,y,.5),(x,y,4.4)],.12,BEY,g.o)
        for j in range(8): a0,a1=j*math.pi/4,(j+1)*math.pi/4; o=mesh([(x,y,4.9),(x+2.1*math.cos(a0),y+2.1*math.sin(a0),3.9),(x+2.1*math.cos(a1),y+2.1*math.sin(a1),3.9)],[(0,1,2)],cs[(i+j%2*0)%2] if j%2 else BEY,False); o.parent=g.o
    [nokta(g,x,-18,4,120) for x in(-12,0,12)]; kayik(g,-8,-19.6,6,1.05,FL[2],1); kayik(g,8,-19.6,-6,1.05,WOO,1,BEY); martilar(g,((-22,2,32,1,20),(22,4,34,.95,165)))
    for x in(-20.6,20.6): sepet(g,x,-9,lm,.95)
@S_('palermo')
def f(g):      # boyalı Sicilya arabası, portakallar, ışıklar
    dizi(g,o_meyve(mat('#f08a1c',.45,0,.4,.3),.62),8,amp=ampuller('#ff9a5c','#ffe27a','#7fd8c0'),yuk=2.6); ac((0,-11,16)); k=Sub(g,-1,-19.4,0,1.2,.9); B(k,(0,0,0),(17,6,.6),WOO,.1); [cyl((a,b,-.8),.3,1.8,WOO,k.o,bevel=0) for a in(-8,0,8) for b in(-2.8,2.8)]; km=mat('#c8202e',.5); sr=mat('#f2b61e',.5); yk=mat('#1f8f7a',.5)
    e_=bacakli(k,5.4,0,.2,1.0,nm('#a98c72',.2,1.2,.3,.8),0,0,(km,sr)); [top(e_.o,2.7+a*.24,0,8.0+.3*(1-abs(a)),1,(km,sr,yk)[a+1],(.2,.2,.9),(0,a*22,0)) for a in(-1,0,1)]
    B(k,(-2.6,0,3.4),(6,3.6,.5),sr,.08); [B(k,(-2.6,b*1.8,4.4),(6,.25,1.7),km,.05) for b in(-1,1)]; [B(k,(-4.7+i*1.4,-1.95,4.4),(1.0,.12,1.1),(sr,yk)[i%2],.05) for i in range(4)]; B(k,(-5.5,0,4.4),(.25,3.6,1.7),yk,.05); [tube([(.4,b*1.2,3.4),(4.6,b*1.2,3.4)],.14,km,k.o) for b in(-1,1)]
    for b in(-2.2,2.2): torus((-2.6,b,2.3),2.1,.24,sr,k.o,(90,0,0)); [tube([(-2.6-2*math.cos(t),b,2.3-2*math.sin(t)),(-2.6+2*math.cos(t),b,2.3+2*math.sin(t))],.12,km,k.o) for t in np.arange(5)*math.pi/5]; cyl((-2.6,b,2.3),.45,.5,yk,k.o,(90,0,0),0)
    or_=mat('#f08a1c',.45,0,.4); [top(k.o,-4.4+(i%5)*.9,-.9+(i//5)*.9,4.9+(i%2)*.3,.62,or_) for i in range(15)]; [nokta(k,x,-5,5,190) for x in(-3,4)]; kayik(g,-16.4,-15.6,8,.8,FL[2],1); kayik(g,16,-15.8,-8,.8,FL[0],1); martilar(g)
@S_('siena')
def f(g):      # Palio: mahalle bayrakları ve at yarışı
    kb=[res('kon%d'%i,lambda a=a,b=b,i=i:kontrada(a,b,i%4)) for i,(a,b) in enumerate((('#1f4f9c','#f6f4ee'),('#c8202e','#f3c230'),('#1f7a4a','#f08a1c'),('#f6f4ee','#1b1a20'),('#f3c230','#1f4f9c'),('#c8202e','#f6f4ee')))]
    dizi(g,o_bez(kb,1.9,1.9),8,yuk=1.8); ac((0,-14,19)); direk(g,-22,-9,0,18,kb[1],6.4); direk(g,22,-9,0,18,kb[2],6.4,-1)
    for x,y,rz,m,c,c2 in((-9.4,-17.6,-20,'#6b4526','#1f4f9c','#f6f4ee'),(-.4,-20,-2,'#8a5a34','#c8202e','#f3c230'),(9,-17.8,18,'#4a3222','#1f7a4a','#f08a1c')): atli(g,x,y,rz,1.02,nm(m,.2,1.2,.3,.7),c,c2)
    [nokta(g,x,-24,6,300,(1,.86,.66)) for x in(-9,0,9)]
@S_('alberobello')
def f(g):      # luminarie: ampulden ışık kapıları, zeytin dalları
    dizi(g,o_yaprak,9,amp=ampuller('#ffd27a','#fff0c4'),yuk=2); R_=[isik('#ff5a6a',6),isik('#ffd24a',7),isik('#5ac8ff',5)]; ac((0,-20,6)); lumin(g,0,-20.6,13,15,R_); lumin(g,-13,-16.4,8,10.4,R_[1:]+R_[:1]); lumin(g,13,-16.4,8,10.4,R_[2:]+R_[:2])
    for x in(-20.4,20.4): sepet(g,x,-9.6,nm('#5a6a2c',.2,1,.2,.5),.95)
@S_('matera')
def f(g):      # horoz biçimli toprak düdükler, küçük kerkenezler, mağara ışıkları
    gv=[mat(c,.35,0,.6) for c in('#f3ead8','#e0453a','#2f7fc0','#f2b61e')]
    def o(g,x,y,z,a,k): m=gv[k%4]; n=gv[(k+1)%4]; top(g.o,x,y,z-1.4,1,m,(.85,.5,.62)); top(g.o,x+.62,y,z-.72,.36,m); cyl((x+1.02,y,z-.75),.13,.3,gv[3],g.o,(0,90,0),0,.02); [top(g.o,x+.5+i*.16,y,z-.34,.15,gv[1]) for i in range(3)]; [top(g.o,x-.8-i*.1,y,z-1.1+i*.3,1,n,(.5,.18,.2),(0,38+i*14,0)) for i in range(3)]; lathe(g,[(.4,-2.2),(.18,-1.9),(.1,-1.7)],m,(x,y,z),12)
    dizi(g,o,7,amp=ampuller('#ffd27a','#ffb45c'),yuk=2.4); kt=nm('#b0703c',.3,1.4,.4,.7,c2='#d9a066'); kus(g,-20,2,33,1.15,kt,18,SIY,.45); kus(g,19,4,36,1.05,kt,165,SIY,.45); kus(g,-9,2,39,.85,kt,30,SIY,.45); mu=isik('#ffb347',8)
    for j,(r,z) in enumerate(((22.4,5.4),(17,10.8),(11,16))):
        n=(9,7,5)[j]
        for i in range(n): t=math.pi*(1.08+.84*i/(n-1)); x,y=(r+.7)*math.cos(t),(r+.7)*math.sin(t)*.86+(j+1)*3.6; top(g.o,x,y-.2,z-3.2,.34,mu); i%2==0 and nokta(g,x,y-1.6,z-2.4,90,(1,.66,.3))
    k=Sub(g,0,-21.4,0,1.2,.3); B(k,(0,0,1.6),(7,3,.4),WOO,.05); [B(k,(a,0,.8),(.4,2.6,1.6),WOO,.05) for a in(-3,3)]; ek=nm('#b8762e',.35,1.2,.6,.8,c2='#e6b566'); [(top(k.o,a,0,2.7,1,ek,(1.25,1,.95)),[B(k,(a+q*.4,-.35,3.55),(.12,1.3,.12),BEY,.02,(0,0,q*14)) for q in(-1,1)]) for a in(-2,.4,2.6)]; nokta(k,0,-3,4,130)
@S_('verona')
def f(g):      # opera gecesi, kırmızı kalpler, mumlu basamaklar
    kp=mat('#d8203c',.25,0,.7,.25); dizi(g,lambda g,x,y,z,a,k:([top(g.o,x+e*.36,y,z-.75,1,kp,(.58,.34,.72),(0,-e*36,0)) for e in(-1,1)],ip([(x,y,z),(x,y,z-.4)],.04,IPM,g)),9,amp=ampuller('#ff9ab0','#ffe2c0'),yuk=2); mu=isik('#ffd08a',9)
    for i in(2,4,6): r=(8+i*.95)*.98; [top(g.o,1.03*r*math.cos(t),1+.82*r*math.sin(t),(1.1+i*1.5)*.98+.8,.24,mu) for t in np.linspace(.1,3.04,15+i*2)]
    [nokta(g,x,y,9,330,c,1) for x,y,c in((-6,2,(1,.45,.5)),(6,2,(1,.75,.4)),(0,7,(.7,.6,1)))]; ac((0,-19,15)); k=Sub(g,0,-20.2,0,1.25,.3); lathe(k,[(5.4,0),(5.4,.9),(0,.95)],nm('#8a2434',.15,1,.2,.6),n=40)
    for x,c,c2,e,h in((-2.1,'#1b1a20','#f4efe4',.75,SIY),(1.8,'#d8203c','#d8203c',2.1,None)): insan(k,x,0,.9,1.05,mat(c,.7),e,([(.72,5.6),(.72,6.1),(.5,6.4),(0,6.5)],h) if h else ([(.76,5.3),(.8,5.7),(.5,6.2),(0,6.3)],nm('#5a3222',.2,1,.3,.7)),'el',0,mat(c2,.7))
    nt=mat('#f2b631',.3,.5,.5); [(top(g.o,x,-18,z,1,nt,(.62,.4,.46),(0,-20,0)),cyl((x+.52,-18,z+1.3),.09,2.6,nt,g.o,bevel=0),B(g,(x+.95,-18,z+2.4),(.95,.14,.4),nt,.05,(0,24,0))) for x,z in((-13,11),(-9.4,14.6),(9.6,14),(13.2,10.6))]; nokta(k,0,-5,6,260)
@S_('torino')
def f(g):      # sinema ışıkları, film makarası, altın kâğıtlı çikolatalar
    yl=[isik(c,2.2) for c in('#ff5a7a','#4ab8ff','#7ae08a','#ffc83a','#b98aff')]
    dizi(g,lambda g,x,y,z,a,k:[top(g.o,x,y,z-1.2,1,yl[k%5],(.95,.26,.24),(0,r,0)) for r in(0,60,120)]+[ip([(x,y,z),(x,y,z-.5)],.04,DIREK,g)],8,amp=ampuller('#bfe4ff','#ffd0e0','#fff0c4'),yuk=3); kz=isik('#ff6a5a',9)
    for a in(-1,1): [top(g.o,-1+a*.92*1.03*r*.707,-1-.92*1.03*r*.707,z*.92,.3,kz) for r,z in [(9.4*math.cos(q)**.75,18.2+12*math.sin(q)) for q in np.linspace(0,1.32,12)]]      # Mole'nin kenarlarını izleyen kırmızı ışıklar
    ac((0,-19,15)); k=Sub(g,-5.4,-20.4,0,1.1,.3)
    for x,z,r in((0,8.4,2.5),(4.4,7.6,2.1)): cyl((x,0,z),r,.7,SIY,k.o,(90,0,0),.05); [cyl((x+r*.55*math.cos(t),-.32,z+r*.55*math.sin(t)),r*.24,.2,GUM,k.o,(90,0,0),0) for t in np.arange(5)*1.2566]; cyl((x,-.4,z),r*.18,.2,HALKA,k.o,(90,0,0),0)
    B(k,(2.2,0,4.6),(4.6,2.2,3.4),mat('#7a4a2c',.5),.25); cyl((5.6,0,4.7),.8,2.2,GUM,k.o,(0,90,0),0,1.05); top(k.o,6.8,0,4.7,.72,isik('#fff4d0',8)); nokta(k,9,-1,4.7,220); nokta(k,1,-6,7,240); [tube([(2.2,0,3),(2.2+a,b,0)],.18,WOO,k.o) for a,b in((-2,-1),(2,-1),(0,1.4))]
    al=mat('#e8b43a',.25,.8,.5); 
    for x,y,z in((7,-20.6,0),(10,-20.2,0),(13,-19.4,0),(8.5,-20.4,1.8),(11.5,-19.9,1.8),(10,-20.2,3.6)): b=MB(); b.add([(-1.4,-.8,0),(1.4,-.8,0),(1.4,.8,0),(-1.4,.8,0),(-1.1,0,1.8),(1.1,0,1.8)],[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4),(3,2,1,0)],al); o=b.end(g,.12); o.location=(x,y,z+.35)
    nokta(g,10,-24,4,170)
@S_('milano')
def f(g):      # sarı tramvay, ipek eşarplar, moda geçidi, güvercinler
    es=[res('es%d'%i,lambda q=q:esarp(*q),.2) for i,q in enumerate((('#1744f5','#ffd325','#f3faff'),('#ff477e','#fff4e0','#ffd325'),('#14215d','#ff7845','#00c5d5'),('#f3ead8','#c8202e','#14215d')))]; dizi(g,o_bez(es,1.5,2.1),8,amp=ampuller('#fff4e0','#ffd27a'),yuk=2.2); ac((0,-19,18)); L_tramvay(Sub(g,-9.6,-18.4,6,1.0,.4)); nokta(g,-9.6,-23,4,190)
    k=Sub(g,7.6,-19.6,0,1.1,.3); B(k,(0,0,.3),(15,3.6,.6),BEY,.1); [top(k.o,-7+i*1.4,-1.85,.6,.2,SICAK[2]) for i in range(11)]
    for x,c,c2,e in((-4.6,'#ff477e','#ff477e',1.8),(0,'#14215d','#f3faff',.85),(4.6,'#e8b43a','#e8b43a',1.5)): insan(k,x,0,.6,1.02,mat(c,.5,0,.3),e,([(.76,5.3),(.82,5.7),(.5,6.25),(0,6.35)],SIY),'yan',0,mat(c2,.5,0,.3))
    nokta(k,0,-5,6,280); guvercinler(g); guvercinler(g,((-4,-12,24,.7,30),(5,-12,27,.7,200))); direk(g,-22.6,-7,0,21,ITB,7.6)
