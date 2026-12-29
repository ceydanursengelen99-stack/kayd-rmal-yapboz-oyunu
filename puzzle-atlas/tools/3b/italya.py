# İtalya'nın 15 minyatür şehri ve simge yapıları. sehir.py'nin sonunda exec ile çalışır, onun yardımcılarını kullanır.
BRK=nm('#b5694a',.2,1.1,.5,.85,'brick'); MER=nm('#efe9dc',.08,.7,.3,.6); YSL=nm('#6f9a84',.15,.8,.3,.5); KIR=nm('#b4472c',.18,1.6,.7,.7,'tile',dist=.4); TAS=nm('#8b8a86',.2,1.3,.8,.9); PEM=nm('#d9b7a0',.14,.6,.4,.85)
PAL['toskana']=['#d9b26a','#cf9a5c','#e2c48e','#c98a5e','#d8bd94']; PAL['liman']=['#d9705a','#e0a24a','#d98a9c','#6fae9c','#e6cf8a','#c9583f','#8ab0c8']
def yesil(g,q,x,y,k,n=1,sp=3,z=.3,sc=1):      # green gibi, ama yeşillik tabanın dışına ve denize taşmaz
    for i in range(n):
        for _ in range(12):
            a,b=x+q.uniform(-sp,sp)*(n>1),y+q.uniform(-min(sp,5),min(sp,5))*(n>1)
            if (a/24.4)**2+(b/22.4)**2<1: break
        else: continue
        t=obj(q.choice(k),(0,0,0),q.random()*6,sc*q.uniform(.8,1.15)); t.parent=g.o; t.location=(a,b,z)
def sekiz(k,x,y,pr,m,n=8,rz=None): o=lathe(k,pr,m,(x,y,0),n,(0,0,180/n if rz is None else rz)); o.data.polygons.foreach_set('use_smooth',[False]*len(o.data.polygons)); return o
def kapi(k,x,y,z,w=1.6,h=3): B(k,(x,y,z+h/2),(w,.3,h),WOO,.3)
def ucus(k,x,y,z,r,h,m): lathe(k,[(r*1.3,z),(r*1.3,z+.3),(r,z+.4),(r*.8,z+h*.35),(0,z+h)],m,(x,y,0),8)      # gotik küçük kule
def uclu(k,x,y,z,w,h,m,d=.6): o=mesh([(x-w/2,y,z),(x+w/2,y,z),(x,y,z+h),(x-w/2,y+d,z),(x+w/2,y+d,z),(x,y+d,z+h)],[(0,1,2),(4,3,5),(0,2,5,3),(1,4,5,2)],m,False); o.parent=k.o; return o
def gondol(g,x,y,rz,sc=1):
    k=Sub(g,x,y,rz,sc,.7); n=16; VV=[];FF=[]; 
    for i in range(n+1): u=-1+2*i/n; w=.85*(1-abs(u)**2.6)+.04; h=.8+2.1*abs(u)**4; VV+=[(u*5,-w,h),(u*4.6,-w*.5,h-1.0),(u*4.6,w*.5,h-1.0),(u*5,w,h)]
    for i in range(n): j=i*4; FF+=[(j+e,j+4+e,j+5+e,j+1+e) for e in range(3)]
    o=mesh(VV,FF,mat('#17161c',.25,.1,.6)); o.parent=k.o; o.modifiers.new('s','SOLIDIFY').thickness=.16; B(k,(.4,0,.9),(1.8,1.1,.7),mat('#a8202c',.7),.2); B(k,(4.9,0,3.2),(.5,.12,1.2),GUM_,.02); return k
GUM_=mat('#cfd6de',.25,.85,.3)
def L_campanile(k,h=30): B(k,(0,0,h/2),(4.6,4.6,h+2),BRK,.15); [B(k,(a*1.5,-2.35,h/2),(.35,.2,h-3),STN2,.02) for a in(-1,0,1)]; B(k,(0,0,h+1),(5.4,5.4,.7),MER,.1); b=MB(); [bay(b,-1.55+i*1.55,-2.1,h+1.3,1.55,3.6,.52,.5,MER) for i in range(3)]; b.end(k); B(k,(0,.3,h+3.1),(4,3.6,3.6),GLS,.05); B(k,(0,0,h+6.4),(5,5,3),BRK,.1); B(k,(0,0,h+8),(5.4,5.4,.5),MER,.05); o=lathe(k,[(3.5,h+8.2),(0,h+15)],YSL,(0,0,0),4,(0,0,45)); lathe(k,[(.3,h+14.6),(.45,h+15.4),(0,h+17)],GOL,n=8)
def L_salute(k):
    sekiz(k,0,0,[(8.6,-1),(8.6,8.6),(9,8.8),(9,9.5),(0,9.6)],MER); [B(k,(9.1*math.cos(t),9.1*math.sin(t),4.4),(1.4,3.4,8),MER,.1,(0,0,math.degrees(t))) for t in np.arange(8)*math.pi/4]; sekiz(k,0,0,[(5.8,9),(5.8,14.4),(6.2,14.6),(6.2,15.2),(0,15.3)],MER,16)
    for i in range(8): t=i*math.pi/4+.39; lathe(k,[(1.5,9.5),(1.7,10.2),(.9,11.4),(1.3,12)],MER,(7.4*math.cos(t),7.4*math.sin(t),0),12); B(k,(5.6*math.cos(t+.39),5.6*math.sin(t+.39),12),(.4,1.3,2.8),GLS,.1,(0,0,math.degrees(t+.39)))
    ball((0,0,15.2),5.9,GRY,k.o,(1,1,1.05)); lathe(k,[(1.4,20.8),(1.4,23.4),(1.7,23.6),(1.2,24.6),(.2,25.8),(0,27.4)],MER,n=16); dome(k,0,8.4,9.4,3.8,GRY); b=MB(); bay(b,0,-9.4,.3,5.4,8,1.7,1.4,MER); b.end(k); gable(k,(0,-9.2,8.4),5.6,2,2.2,MER,.2); kapi(k,0,-9,.4,2.6,4.6)
def L_rialto(k):
    n=22; VV=[];FF=[]
    for i in range(n+1): u=-1+2*i/n; t=2.2+4.4*(1-abs(u)); lo=-.4+5.2*math.sqrt(max(0,1-(u/.72)**2)) if abs(u)<.72 else -.4; VV+=[(u*10,-2.6,lo),(u*10,-2.6,t),(u*10,2.6,t),(u*10,2.6,lo)]
    for i in range(n): j=i*4; FF+=[(j+e,j+4+e,j+4+(e+1)%4,j+(e+1)%4) for e in range(4)]
    o=mesh(VV,FF,MER,False); o.parent=k.o; b=MB()
    for e in(-1,1):
        for i in range(4): x=e*(2.2+i*2); bay(b,x,-1.5,2.4+4.4*(1-abs(x)/10),2,3,.7,1,MER); bay(b,x,1.5,2.4+4.4*(1-abs(x)/10),2,3,.7,1,MER)
    bay(b,0,-1.6,6.4,2.8,4.6,1,1.2,MER); bay(b,0,1.6,6.4,2.8,4.6,1,1.2,MER); b.end(k,.05); [B(k,(e*5.2,0,7.5),(9.2,4.6,.4),KIR,.05,(0,e*24,0)) for e in(-1,1)]; gable(k,(0,0,11),3,4.6,1.6,KIR,.3)
def L_lanterna(k): lathe(k,[(8,-3),(6.4,1.6),(5.4,3),(0,3)],ROCK,n=40); [ (B(k,(0,0,z+h/2),(w,w,h),MER,.1),B(k,(0,0,z+h),(w+1.3,w+1.3,.7),MER,.1),crenel(k,[(a*(w/2+.4),b_*(w/2+.4)) for a in(-1,0,1) for b_ in(-1,0,1) if a or b_],z+h+.3,MER,.6,.7)) for z,h,w in((2.6,13,5.2),(16,11,3.8))]; B(k,(0,-1.95,21),(2.2,.15,3),mat('#f4f4f4'),.02); B(k,(0,-2.05,21),(.6,.1,3),RDC,.01); B(k,(0,-2.05,21),(2.2,.1,.7),RDC,.01); lathe(k,[(1.3,27.6),(1.3,30.4)],mat('#ffe27a',.2,0,.5,1.4),n=20); lathe(k,[(1.7,30.3),(.4,32),(0,33.4)],GRY,n=20); [win(k,0,-2.65,z,.8,1.3) for z in(7,12)]
def L_floransa(k):
    k_=KIR; B(k,(2,10,5.6),(12,20,13),MER,.2); gable(k,(2,10,12),12,20,3.4,k_,.4) if 0 else None
    sekiz(k,0,0,[(10,-1),(10,8),(10.3,8.2),(10.3,8.9),(8,9.1)],MER); [sekiz(k,9.4*math.cos(t),9.4*math.sin(t),[(4.6,-1),(4.6,7),(4.8,7.2),(3.4,9.6),(0,10.6)],MER if 0 else k_) for t in(-math.pi/2,0,math.pi)]; [sekiz(k,9.4*math.cos(t),9.4*math.sin(t),[(4.7,-1),(4.7,6.8),(4.9,7),(4.9,7.4)],MER) for t in(-math.pi/2,0,math.pi)]
    sekiz(k,0,0,[(8,8),(8,15.6),(8.5,15.8),(8.5,16.6),(0,16.7)],MER); [ (cyl((7.45*math.cos(t),7.45*math.sin(t),12.2),1.15,.4,GLS,k.o,(0,90,math.degrees(t)),bevel=0),torus((7.55*math.cos(t),7.55*math.sin(t),12.2),1.3,.2,YSL,k.o,(0,90,math.degrees(t)))) for t in np.arange(8)*math.pi/4]
    pr=[(8.1*math.cos(a)**.8 if a<1.5 else 0,16.6+11.4*math.sin(a)) for a in np.linspace(0,1.36,12)]; sekiz(k,0,0,pr,k_); [tube([(1.02*r*math.cos(t),1.02*r*math.sin(t),z) for r,z in pr],.32,WHT,k.o) for t in np.arange(8)*math.pi/4+math.pi/8]
    z=pr[-1][1]; lathe(k,[(2.9,z-.6),(2.9,z+.2),(1.5,z+.3),(1.4,z+4),(1.9,z+4.3),(1.9,z+4.7),(.1,z+7.6)],MER,n=8); ball((0,0,z+8.2),.8,GOL,k.o); tube([(0,0,z+8.4),(0,0,z+10.6)],.12,GOL,k.o); b=MB(); b.box(0,14,0,11,16,13,MER); b.box(0,14,0,17,16,8,MER); b.add([(-6,6,13),(6,6,13),(6,22.4,13),(-6,22.4,13),(0,6,16.4),(0,22.4,16.4)],[(0,1,4),(1,2,5,4),(2,3,5),(3,0,4,5)],k_); b.end(k)
def L_giotto(k,h=27):
    B(k,(0,0,h/2),(5.4,5.4,h+2),MER,.1)
    for i in range(5):
        z=1+i*h/5; B(k,(0,0,z+h/5-.6),(6.1,6.1,.6),MER,.05); B(k,(0,-2.75,z+.6),(4.8,.12,.35),YSL,.01); [B(k,(a*2.35,-2.75,z+h/10),(.3,.12,h/5-1.2),YSL,.01) for a in(-1,1)]; [B(k,(a,-2.75,z+h/10+.1),(1.1,.2,h/5-2.2),GLS,.3) for a in((-1.1,1.1) if i<4 else (0,))]; [B(k,(-2.75,a,z+h/10+.1),(.2,1.1,h/5-2.2),GLS,.3) for a in(-1.1,1.1)]
    B(k,(0,0,h+1.2),(6.8,6.8,1),MER,.1); hip(k,(0,0,h+1.7),5.4,5.4,1.6,KIR,.3)
def L_vaftiz(k): lathe(k,[(7,-1),(7,5),(7.4,5.2),(7.4,6),(6.6,6.2),(6.6,11),(7,11.2),(7,11.8),(6,12)],MER,n=48); [cyl((7.2*math.cos(t),7.2*math.sin(t),2.8),.3,4.6,WPL,k.o,bevel=0) for t in np.arange(20)*math.pi/10]; [ucus(k,6.7*math.cos(t),6.7*math.sin(t),11.6,.55,2.8,MER) for t in np.arange(14)*math.pi/7]; lathe(k,[(6.2,11.6),(5.7,14.4),(4.2,17.6),(2.1,20),(1.6,20.4),(1.6,21.6),(0,23)],KIR,n=48); lathe(k,[(.3,22.6),(0,25)],GOL,n=8)
def L_pisakat(k):
    b=MB(); b.box(0,0,-1,10,24,13,MER); b.box(0,0,-1,17,24,8,MER); b.box(0,7,-1,25,7,12,MER); T=GRY; b.add([(-5.4,-12.4,12),(5.4,-12.4,12),(5.4,12.4,12),(-5.4,12.4,12),(0,-12.4,15),(0,12.4,15)],[(0,1,4),(1,2,5,4),(2,3,5),(3,0,4,5)],T); b.add([(-13,3.2,11),(13,3.2,11),(13,10.8,11),(-13,10.8,11),(-13,7,13.6),(13,7,13.6)],[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4)],T)
    for f in range(3):
        for i in range((9,5,3)[f]): bay(b,(i-((9,5,3)[f]-1)/2)*1.85,-12.7,(1,7.4,10.4)[f],1.85,(5.4,2.7,2)[f],.62,.8,WPL)
    b.end(k,.04); [kapi(k,a,-12.2,0,1.7,3.6) for a in(-4,0,4)]; o=ball((0,7,12.6),4.2,T,k.o,(1,1.2,1.05)); lathe(k,[(.4,16.8),(0,19)],GOL,(0,7,0),8)
def L_yanardag(k,r=17,h=24,m=None):
    o=lathe(k,[(r*1.05,-3),(r,0),(r*.74,h*.22),(r*.5,h*.5),(r*.32,h*.78),(r*.22,h),(r*.17,h*.985),(r*.08,h*.9),(0,h*.88)],m or nm('#6d6a5a',.35,.2,.9,.95,c2='#8a9a66',dist=2),n=80)
    for p in o.data.vertices: t=math.atan2(p.co.y,p.co.x); f=1+.06*math.sin(5*t+1)+.05*math.sin(11*t)+.12*float(fbm(p.co.x*3,p.co.z*.8+p.co.y*3,.12,4)); p.co.x*=f; p.co.y*=f*.82
def L_nuovo(k): # Napoli, Castel Nuovo
    T=nm('#a2947c',.22,.7,.6,.9,'brick')
    for a,b_,r,h in((-9,-3,3.3,15),(-2.4,-4,3.1,15.6),(9,-3,3.3,14.6),(-8,8,3,16),(8,8,3,15)): lathe(k,[(r*1.25,-2),(r*1.05,3.6),(r,4),(r,h),(r*1.18,h+.6),(r*1.18,h+2),(0,h+1.6)],T,(a,b_,0),32); crenel(k,[(a+r*1.05*math.cos(t),b_+r*1.05*math.sin(t)) for t in np.arange(10)*math.pi/5],h+2,T,.9,1.1)
    B(k,(0,2,5),(17,10,12),T,.2); crenel(k,[(-7+i*2,-3) for i in range(8)],11,T,1,1.1); B(k,(3.2,-3.6,6),(6,1.6,14),MER,.1); b=MB(); bay(b,3.2,-4.6,0,5.4,6.4,1.6,.8,MER); bay(b,3.2,-4.6,7,5.4,5,1.5,.8,MER); b.end(k); uclu(k,3.2,-4.9,12.8,5.6,2.2,MER); kapi(k,3.2,-4.4,0,2.8,4)
def L_palermo(k): # San Cataldo'nun kırmızı kubbeleri ve palmiyeli avlu
    T=nm('#d0b48a',.16,.9,.5,.9,'brick'); B(k,(0,0,5),(20,11,12),T,.15); b=MB(); [bay(b,-7.5+i*5,-5.7,.3,5,8.6,1.6,.7,T) for i in range(4)]; b.end(k); crenel(k,[(-9.4+i*1.72,-5) for i in range(12)],11,MER,.7,1.4); R_=nm('#c23a30',.1,.7,.2,.6)
    for a in(-6,0,6): lathe(k,[(2.9,10.6),(2.9,13.4),(3.1,13.5),(3.1,13.9),(0,14)],T,(a,0,0),28); ball((a,0,13.8),2.9,R_,k.o,(1,1,1.05))
    [win(k,-7.5+i*5,-5.5,4.2,1.1,3,MER) for i in range(4)]; B(k,(13.4,4,10),(5.6,5.6,22),T,.15); b=MB(); [bay(b,13.4,1.1,z,5,5,1.5,.5,MER) for z in(8,14)]; b.end(k); B(k,(13.4,4,21),(6.2,6.2,.7),MER,.1); ball((13.4,4,21.4),2.5,R_,k.o)
def L_mangia(k): # Siena, Palazzo Pubblico ve Torre del Mangia
    b=MB(); b.box(0,0,-1,10,7,16,BRK); b.box(-9,.4,-1,8.4,6.4,12,BRK); b.box(9,.4,-1,8.4,6.4,12,BRK); [b.box(x,-3.4,1,2,.5,3.6,GLS) for x in(-11,-7,-3,0,3,7,11)]; [b.box(x,-3.5 if abs(x)<5 else -3.0,z,1.9,.5,2.6,GLS) for x in(-11,-7,-3,0,3,7,11) for z in(6,)]; [b.box(x,-3.5,10.4,1.9,.5,2.6,GLS) for x in(-3,0,3)]; b.end(k,.05); crenel(k,[(-4.4+i*1.76,-3) for i in range(6)],15,BRK,.9,1.2); [crenel(k,[(e*9-3.6+i*1.8,-2.4) for i in range(5)],11,BRK,.9,1.2) for e in(-1,1)]
    B(k,(-10,-1.4,16),(3.4,3.4,34),BRK,.1); B(k,(-10,-1.4,33),(4.6,4.6,1.4),MER,.1); B(k,(-10,-1.4,35),(4.2,4.2,3.4),MER,.1); crenel(k,[(-10+a*1.8,-1.4+c*1.8) for a in(-1,0,1) for c in(-1,0,1) if a or c],36.6,MER,.8,1.1); B(k,(-10,-1.4,38.6),(2,2,3),MER,.1); tube([(-10,-1.4,40),(-10,-1.4,42)],.12,GOL,k.o); cyl((-10,-3.15,14),1.2,.2,WPL,k.o,(90,0,0),bevel=.02)
def trullo(g,q,x,y,r,z=.3):
    lathe(g,[(r,-1),(r,3),(r*.98,3.2)],WHT,(x,y,z),28); lathe(g,[(r*1.16,3),(r*1.16,3.3),(r*.86,4.7),(r*.55,6.5),(r*.24,8.2),(.32,8.7)],TAS,(x,y,z),28); lathe(g,[(.35,8.5),(.5,8.9),(.3,9.1)],WHT,(x,y,z),12); ball((x,y,z+9.5),.5,WHT,g.o); a=q.uniform(-.25,.25); kapi(g,x+r*math.sin(a),y-r*math.cos(a),z,1.1,2.1)
    if r>2.6: B(g,(x+r*math.sin(a+.7),y-r*math.cos(a+.7),z+1.9),(.8,.3,.9),GLS,.05,(0,0,math.degrees(a+.7)))
def L_arena(k):
    b=MB(); n=30; m=PEM
    for f in range(2):
        for i in range(n): t=i*6.2832/n; w=2*math.pi*14/n*1.07; bay(b,0,0,0,w,5.8,w*.3,2.6,m,(15.6*math.cos(t),12.6*math.sin(t),f*6,t+math.pi/2)); b.box(0,0,5.7,w,3.1,.5,MER,(15.6*math.cos(t),12.6*math.sin(t),f*6,t+math.pi/2))
    for i in range(4): t=2.2+i*6.2832/n; w=2*math.pi*14/n*1.07; bay(b,0,0,0,w,5.4,w*.3,2,m,(16.2*math.cos(t),13.2*math.sin(t),12,t+math.pi/2))
    b.end(k,.05); pr=[(7.6,.6)]; 
    for i in range(7): pr+=[(8+i*.95,.7+i*1.5),(8+i*.95,2.2+i*1.5)]
    o=lathe(k,pr+[(14.6,11.2)],MER,n=60); o.scale=(1.03,.82,1); o=lathe(k,[(7.8,.62),(0,.62)],nm('#dcc096',.15,.5,.3,.9),n=48); o.scale=(1.03,.82,1)
def L_mole(k):
    T=nm('#d8c3a0',.1,.7,.3,.75); B(k,(0,0,5),(15,15,12),T,.2); [col(k,-6+i*2.4,-8.2,8,.42,.2) for i in range(6)]; B(k,(0,-8,9.6),(15,2.4,1),T,.1); gable(k,(0,-8,10.1),13,2,2.6,T,.2); B(k,(0,0,12.2),(16,16,1),T,.1)
    b=MB(); [bay(b,-5+i*2.5,s*6.6,12.6,2.5,5,.8,.8,T,(0,0,0,rz)) for rz in(0,math.pi/2) for s in(-1,1) for i in range(5)]; b.end(k,.04); B(k,(0,0,15),(11.6,11.6,5),T,.1); B(k,(0,0,18),(14.6,14.6,.7),T,.1)
    pr=[(9.4*math.cos(a)**.75,18.2+12*math.sin(a)) for a in np.linspace(0,1.32,12)]; sekiz(k,0,0,pr,GRY,4,45); [tube([(1.01*r*math.cos(t),1.01*r*math.sin(t),z) for r,z in pr],.26,MER,k.o) for t in np.arange(4)*math.pi/2+math.pi/4]; z=pr[-1][1]
    for w,h in((5,4),(3.8,3)): B(k,(0,0,z+h/2-.4),(w,w,h),T,.1); [col(k,a*w*.62,b_*w*.62,h-1,.2,z-.6) for a in(-1,1) for b_ in(-1,1)]; z+=h-.4; B(k,(0,0,z),(w+1.4,w+1.4,.4),T,.05)
    lathe(k,[(1.5,z),(1.2,z+2),(.8,z+3),(.5,z+6),(.12,z+11)],GRY,n=12); [B(k,(-5+i*5,-7.6,5),(1.4,.3,3.4),GLS,.2) for i in range(3)]
def L_duomo(k):
    m=nm('#e6ddd2',.1,.8,.5,.65,c2='#f7f1e8'); W=23
    pts=[(-W/2,0),(W/2,0),(W/2,11),(W/4,14.6),(W/4,15.2),(0,19.6),(-W/4,15.2),(-W/4,14.6),(-W/2,11)]; n=len(pts); o=mesh([(a,y,z-.5*(z==0)) for y in(-9,-7.6) for a,z in pts],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)],m,False); o.parent=k.o
    b=MB(); b.box(0,3,-1,W-1,22,11,m); b.box(0,3,-1,W/2,22,15,m); b.box(0,8,-1,W+7,7,14,m); b.end(k); gable(k,(0,3,14),1,1,.1,m,0); o=mesh([(-6,-8,14),(6,-8,14),(6,14,14),(-6,14,14),(0,-8,18),(0,14,18)],[(1,2,5,4),(3,0,4,5),(2,3,5)],m,False); o.parent=k.o
    for i in range(6): x=-W/2+i*W/5; h=(11,14.4,18.6,18.6,14.4,11)[i]; B(k,(x,-9.4,h/2),(1.3,1.6,h+1),m,.05); ucus(k,x,-9.4,h+.4,.6,6.4,m)
    for i in range(5): x=-W/2+(i+.5)*W/5; kapi(k,x,-9.1,0,2,3.4 if i-2 else 5); uclu(k,x,-9.4,3.6 if i-2 else 5.2,2.7,1.8,m); B(k,(x,-9.1,8.2 if i-2 else 11),(1.5,.3,3 if i-2 else 4.6),GLS,.4)
    for e in(-1,1):
        for j in range(6): ucus(k,e*(W/2-.4),-5.4+j*3.7,9.8,.5,5.4,m); ucus(k,e*W/4,-5.4+j*3.7,14,.45,5,m)
        [win(k,e*0-4,99,0) for _ in ()]
    [ucus(k,-7.6+i*1.52 if i<5 else -7.6+(i+1)*1.52,-8.4,12.6+(4.4-abs(-7.6+(i if i<5 else i+1)*1.52)*.0)*0+ (6.6-abs(-7.6+(i if i<5 else i+1)*1.52)*.62),.32,2.6,m) for i in range(10)]
    sekiz(k,0,8,[(3.4,13),(3.4,18),(3.7,18.2),(2.6,19.6),(1.5,20.4)],m); [ucus(k,3.3*math.cos(t),8+3.3*math.sin(t),17.6,.45,5.6,m) for t in np.arange(8)*math.pi/4]; lathe(k,[(1.5,19.6),(1.1,24),(.5,30),(.2,33)],m,(0,8,0),8); lathe(k,[(.3,33),(.55,33.6),(.35,34.6),(.3,35.2),(0,35.8)],GOL,(0,8,0),10)
def L_zafer(k): # Zafer takı: yolun sonunda
    b=MB(); bay(b,0,0,0,9,15,3,6,MER); [bay(b,e*7,0,0,5,15,1.5,6,MER) for e in(-1,1)]; b.box(0,0,15,20,7,.9,MER); b.box(0,0,15.8,18.6,6,3.6,MER); b.box(0,0,19.3,19.6,6.8,.7,MER); b.end(k); [col(k,x,-3.9,13,.5,.2) for x in(-9,-4.6,4.6,9)]; B(k,(0,-3.1,17.6),(9,.2,2),STN2,.02); [ (B(k,(-3+i*2,-.6,22),(.8,2.6,1.4),BRZ,.3),[B(k,(-3+i*2,y,20.6),(.35,.35,1.8),BRZ,.05) for y in(-1.6,.4)],B(k,(-3+i*2,-2,23.2),(.55,.7,1.8),BRZ,.2,(-20,0,0))) for i in range(4)]; B(k,(0,1.4,21.6),(3,2,2.4),BRZ,.4); B(k,(0,1.2,24.2),(.9,.8,3),BRZ,.3)
def takzafer(x,v,sc=1):
    pad(x,v,22*sc,2)
    def f(): g=Grp(x,v,0,sc,.3); base(g,20,None,.8); L_zafer(Sub(g,0,1,0,1.05)); green(g,R,0,-9,FLOW,6,11,sc=.7); [green(g,R,e*14,0,CYP,2,2,sc=.8) for e in(-1,1)]; FOOT[-1]=(FOOT[-1][0],FOOT[-1][1],20*sc)
    HER.append(f)
def basamak(g,L,m,sq=.88,dy=4):
    for j,(r,z) in enumerate(L): o=lathe(g,[(r,-6 if j==0 else z-6),(r+.3,z-.3),(r-.3,z+.3),(0,z+.3)],m[j%len(m)],(0,j*dy,0),56); o.scale=(1,sq,1)
@C_('venedik')
def f(g,q): base(g); watr(g,-6); L_salute(Sub(g,-13,5,0,.86)); L_campanile(Sub(g,13,6,0,.92)); L_rialto(Sub(g,2,-11.4,0,1.05,.4)); gondol(g,-13,-13.4,14,1.1); gondol(g,14,-16.4,-10,1.0); town(g,q,26,[(-13,3,10.5,11),(13,5,4.8,5),(0,-20,40,17.6)],'liman',fl=(3,4)); [cyl((x,y,2.4),.26,4.6,m,g.o,bevel=0) for x,y,m in((-20,-8.6,RDC),(-18.6,-8.8,BLU),(20,-8.8,RDC),(18.6,-9,BLU))]
@C_('cenova')
def f(g,q): base(g); watr(g,-7); L_lanterna(Sub(g,-14,-9,0,.95)); town(g,q,26,[(0,-20,40,17),(-14,-8,7,7)],'liman',roof=(TAS,GRY),fl=(4,6)); B(g,(6,-13.4,.6),(20,1.8,1.4),STN,.1); [yesil(g,q,a,-6.6,PALM,1,sc=.5) for a in(0,7,14,20)]
@C_('manarola')
def f(g,q):
    basamak(g,((27,0),(22,6),(16,12.4),(9.6,18.4)),(ROCK,),.86,3.6); watr(g,-13); b=MB()
    for j,(r,z) in enumerate(((21.6,.3),(18.6,6.3),(12.8,12.7),(6.4,18.7))):
        n=(7,7,5,3)[j]
        for i in range(n): t=math.pi*(1.1+.8*i/(n-1)); x,y=r*math.cos(t),r*math.sin(t)*.8+j*3.6+(6.4 if j==0 else 1.6); y=max(y,-9.6); hus(b,x,y,5.3,4.8,q.choice((2,3,3)),(t-1.5*math.pi)*.4,wall(q.choice(PAL['liman'])),q.choice((RED1,RED2)),'duz' if (i+j)%3==0 else 'kirma',z=z)
    b.end(g); L_can(Sub(g,2,13.4,0,.62,18.4),'#e8cf9a'); [setattr(clump_(g,x,y,r),'name','kaya') for x,y,r in((-19,-14,2.6),(-15,-16,1.7),(18,-14,2.8),(14,-15.4,1.6))]; yesil(g,q,0,-3,BUSH,8,22,6,.4) if 0 else None
def clump_(g,x,y,r): VV,FF=clump(int(abs(x*7)),[(0,0,0,r),(r*.7,.4,-.3,r*.7)],3,.5,.8); o=mesh(VV,FF,ROCK); o.parent=g.o; o.location=(x,y,.8); return o
@C_('roma')
def f(g,q): base(g); L_kolezyum(Sub(g,-1,-2,0,1.02)); k=Sub(g,14,13,-14,.82); B(k,(0,0,5),(16,13,12),MER,.2); [col(k,-6.6+i*2.64,-8,9.6,.5,.4) for i in range(6)]; B(k,(0,-8,11),(16,2.6,1.4),MER,.1); gable(k,(0,-8,11.6),15,2.4,3.2,MER,.2); lathe(k,[(6.6,10),(6.6,15),(7,15.3),(6.8,16),(5.8,18.6),(3.6,21),(1.4,22),(1.4,24.4),(0,26)],MER,(0,2,0),40); town(g,q,26,[(-1,-3,18,15.6),(14,11,10,10)],'toskana',fl=(2,4)); yesil(g,q,0,-18.4,CYP,5,14,sc=.6)
@C_('floransa')
def f(g,q): base(g); L_floransa(Sub(g,2,2,-28,.9)); L_giotto(Sub(g,-13.4,5,-8,.92)); town(g,q,26,[(3,2,15.6,16),(-13.4,4.4,5,5.4)],'toskana',fl=(2,3)); yesil(g,q,0,-18,CYP,4,12,sc=.55)
@C_('pisa')
def f(g,q): base(g,27,LAWN); L_pisa(Sub(g,14,1,0,1.12)); L_pisakat(Sub(g,-1,5,-22,.84)); L_vaftiz(Sub(g,-14,-8,0,.82)); yesil(g,q,0,-17,FLOW,6,11,sc=.55); yesil(g,q,0,19,TREE+CYP,8,16,sc=.6); b=MB(); [hus(b,x,y,5.4,4.8,2,rz,wall(q.choice(PAL['toskana'])),RED1) for x,y,rz in((20,-9,.3),(-22,3,-.3),(-19,10,-.4),(22,8,.3))]; b.end(g)
@C_('napoli')
def f(g,q): base(g); watr(g,-14); L_yanardag(Sub(g,-4,15,0,.92),17,27); L_nuovo(Sub(g,-6,-5,0,.88)); town(g,q,26,[(-6,-5,12.6,10.6),(0,-20,40,11.4),(-4,18,14,11)],'liman',fl=(3,4)); [yesil(g,q,a,-12,PALM,1,sc=.55) for a in(-20,7,13,19)]
@C_('positano')
def f(g,q):
    basamak(g,((27,0),(22.6,5),(17,10.4),(11,15.6)),(ROCK,TUF),.87,3.6); watr(g,-12); b=MB()
    for j,(r,z) in enumerate(((23,.3),(19.4,5.3),(13.8,10.7),(7.8,15.9))):
        n=(8,8,6,4)[j]
        for i in range(n):
            t=math.pi*(1.06+.88*i/(n-1)); x,y=r*math.cos(t),r*math.sin(t)*.8+j*3.6+(8 if j==0 else 1.4); y=max(y,-8.4)
            if j==0 and abs(x)<6: continue
            hus(b,x,y,5.2,4.6,q.choice((1,2,2)),(t-1.5*math.pi)*.45,wall(q.choice(['#efe3d0','#e6b48c','#e7cf96','#dc9c8c','#f3eee2','#e2a48e'])),RED1,'duz' if q.random()<.6 else 'kirma',z=z)
    b.end(g); k=Sub(g,0,-5.4,0,.8,.3); B(k,(0,0,5),(9,8,11),wall('#f0dcb4'),.2); lathe(k,[(3.8,10),(3.8,13),(4.1,13.2),(4.1,13.8)],MER,n=24); ball((0,0,13.4),3.9,nm('#d8b23a',.2,2.2,.3,.35,'v',c2='#3f8f6a'),k.o,(1,1,1.1)); lathe(k,[(.4,17.4),(.7,18.4),(0,20)],MER,n=10); kapi(k,0,-4.1,0,1.8,3.4); [yesil(g,q,a,-9.6,FLOW,1,sc=.45) for a in(-17,-11,10,16)]; yesil(g,q,0,15,CYP+FLOW,6,7,15.6,.55)
@C_('palermo')
def f(g,q): base(g); watr(g,-15); L_palermo(Sub(g,-3,-1,-6,.95)); town(g,q,26,[(-3,-2,13,9.4),(10,3,6.4,7),(0,-20,40,10.4)],'toskana',fl=(2,4),kind=('duz','kirma')); [yesil(g,q,a,-11,PALM,1,sc=.8) for a in(-16,-9,-3,4,12,18)]
@C_('siena')
def f(g,q):
    base(g); L_mangia(Sub(g,2,2,0,1.0)); n=40; P_=[(17*math.cos(t)+2,-4.4+12.4*math.sin(t),.62) for t in np.linspace(math.pi,2*math.pi,n)]; o=mesh(P_,[tuple(range(n))],nm('#b9704c',.16,1.2,.5,.9,'brick'),False); o.parent=g.o; [ip_(g,[(2,-4.4,.75),(17*math.cos(t)+2,-4.4+12.4*math.sin(t),.75)]) for t in np.linspace(math.pi,2*math.pi,10)]
    town(g,q,26,[(2,1,15,6),(2,-9,17.4,9.4)],'toskana',fl=(2,4))
def ip_(g,p): tube(p,.16,MER,g.o)
@C_('alberobello')
def f(g,q):
    base(g,27,nm('#cfc4ae',.16,.8,.5,.95,'v',dist=.4)); D=[]
    for j in range(6):
        for i in range(7):
            x=(i-3)*7.2+(j%2)*3.4; y=-11.4+j*7; r=q.uniform(2.5,3.5)
            if math.hypot(x,y/.94)<23.4: trullo(g,q,x+q.uniform(-.5,.5),y+q.uniform(-.4,.4),r); D.append((x,y))
    for x,y in D:
        if q.random()<.5: yesil(g,q,x+3.7,y-3,FLOW,1,sc=.42)
    yesil(g,q,0,18,OLV,6,12,sc=.6)
@C_('matera')
def f(g,q):
    basamak(g,((27,0),(22.4,5.4),(17,10.8),(11,16)),(STN2,TUF),.86,3.6); b=MB()
    for j,(r,z) in enumerate(((24,.3),(19.4,5.7),(14,11.1),(8,16.3))):
        n=(10,8,6,4)[j]
        for i in range(n): t=math.pi*(1.05+.9*i/(n-1)); x,y=r*math.cos(t),r*math.sin(t)*.84+j*3.6+1.4; hus(b,x,y,5.2,4.8,q.choice((1,2,2)),(t-1.5*math.pi)*.5,wall(q.choice(PAL['tas'])),q.choice((RED1,TAS)),q.choice(('duz','kirma','kubbe')),z=z,win_=STN)
        for i in range(n-1): t=math.pi*(1.05+.9*(i+.5)/(n-1)); r2=(27,22.4,17,11)[j]+.12; B(g,(r2*math.cos(t),r2*math.sin(t)*.86+j*3.6,z-2.2),(1.5,.9,2.2),GLS,.4,(0,0,math.degrees(t)-90)) if j else None
    b.end(g); k=Sub(g,2,13,0,.8,16.2); B(k,(-3,0,4),(8,10,9),STN,.2); gable(k,(-3,0,8.4),8,10,3,RED2,.3); B(k,(3.4,-1,8),(4.2,4.2,18),STN,.15); b=MB(); bay(b,3.4,-2.6,13,3.8,4,1,.8,MER); b.end(k); lathe(k,[(3.1,17),(0,23)],STN2,(3.4,-1,0),4,(0,0,45)); cyl((-3,-5.1,6),1.2,.2,GLS,k.o,(90,0,0),bevel=.02); yesil(g,q,0,-20,BUSH+OLV,5,14,sc=.5)
@C_('verona')
def f(g,q): base(g); L_arena(Sub(g,0,1,0,.98)); town(g,q,26,[(0,0,19,16)],'pastel',fl=(2,4)); yesil(g,q,0,-18,FLOW+BUSH,8,14,sc=.6); L_can(Sub(g,17,14,0,.9),'#c98a66')
@C_('torino')
def f(g,q):
    base(g); L_mole(Sub(g,-1,-1,0,.92)); town(g,q,26,[(-1,-3,10,10.6)],'toskana',roof=(RED1,TAS),fl=(3,5)); K=Sub(g,0,0)
    yesil(g,q,0,-18.6,TREE,5,14,sc=.45)
@C_('milano')
def f(g,q): base(g); L_duomo(Sub(g,-2,0,-12,1.0)); town(g,q,26,[(-2,-3,16.6,16)],'modern',roof=(RED1,GRY),fl=(4,6),kind=('duz','kirma')); yesil(g,q,0,-19,TREE+BUSH,5,14,sc=.42)
# ---- yol kenarı manzaraları (ulke.py it)
def ciftlik(x,v,sc=1,seed=1): # selvili taş çiftlik evi
    pad(x,v,22*sc)
    def f():
        g=Grp(x,v,-18,sc); b=MB(); hus(b,0,0,13,9,2,0,STN,KIR); hus(b,10,-1.5,8,7,1,0,STN2,KIR); hus(b,-3.5,4,5,5,4,0,STN,KIR); b.end(g); q=random.Random(seed)
        for i in range(8): t=obj(CYP[i%3],(0,0,0),i,q.uniform(.85,1.1)); t.parent=g.o; t.location=(-19+i*5.4,10+3*math.sin(i*1.7),0) if i<5 else (-15+(i-5)*4,-12-(i-5)*2,0)
    HER.append(f)
def trulli(x,v,sc=1):
    pad(x,v,18*sc)
    def f():
        g=Grp(x,v,0,sc); q=random.Random(3); [trullo(g,q,a,b_,r,0) for a,b_,r in((-9,4,4.4),(0,7,4.8),(9,3,4.2),(-4.6,-6,4.2),(5,-6.4,4))]; [setattr(obj(FLOW[i%3],(0,0,0),i,.7),'parent',g.o) or setattr(g.o.children[-1],'location',(-12+i*8,-12,.2)) for i in range(4)]
    HER.append(f)
def faraglioni(x,v,sc=1): # denizden yükselen kayalar
    def f():
        lv=float(sealevel(np.array([v]))[0]); g=Grp(x,v,0,sc*1.5); g.o.location.z=lv-.5; m=nm('#9a8f7e',.35,.2,1,.95,c2='#cfc3aa',dist=2)
        for a,b_,r,h in((-8,2,4.4,19),(3,4,5.4,24),(10,-3,3.4,13)):
            o=lathe(g,[(r*1.3,-4),(r*1.1,h*.2),(r*.95,h*.5),(r*.6,h*.82),(r*.2,h),(0,h+.4)],m,(a,b_,0),44)
            for p in o.data.vertices: k=1+.34*float(fbm(p.co.x*4+a*9,p.co.z*.9+p.co.y*4,.12,4)); p.co.x*=k; p.co.y*=k
            for i in range(3): o=obj(BUSH[i],(0,0,0),i,.55); o.parent=g.o; o.location=(a+(i-1)*r*.4,b_-r*.4,h*(.62+.1*i))
    HER.append(f)
def bag(x,v,renk,sc=1): # bağ sıraları: araziye oturur, haritanın kenarından taşmaz
    pad(x,v,20*sc)
    def f():
        m=leafmat(*renk); y0=float(v2y(v))
        for j in range(8):
            C_2=[]
            for i in range(17):
                a=x-17+i*2.1+.5*math.sin(i+j); b_=y0-15+j*4.4+1.4*math.sin(i*.28); q=(int((b_-Y0)/RES),int((a+108)/RES))
                if not(0<=q[0]<edge.shape[0] and 0<=q[1]<edge.shape[1]) or edge[q]>-5 or TS.query((a,float(y2v(b_))))[0]<13: continue
                C_2.append((a,b_,ground(a,b_)+1.1,1.35))
            if C_2: mesh(*clump(j,C_2,2,.35),m)
        FOOT.append((x,y0,19*sc))
    HER.append(f)
