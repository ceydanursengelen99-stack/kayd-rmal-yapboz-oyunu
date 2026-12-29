# Minyatür şehirler: ulke.py ve ada.py'nin adlarıyla çalışır (exec). Her şehir taş kaldırımlı bir taban, evler ve o şehrin simge yapısından oluşur.
class Sub:                                   # bir şehrin içinde kendi dönüşü olan parça
    def __init__(k,g,x=0,y=0,rz=0,sc=1,z=0): k.o=bpy.data.objects.new('s',None); s.collection.objects.link(k.o); k.o.parent=g.o; k.o.location=(x,y,z); k.o.rotation_euler=(0,0,math.radians(rz)); k.o.scale=(sc,)*3
class MB:                                    # çok parçalı tek ağ: evler hızlı kurulsun
    def __init__(k): k.V=[];k.F=[];k.I=[];k.M=[]
    def m(k,m):
        if m not in k.M: k.M.append(m)
        return k.M.index(m)
    def add(k,VV,FF,m,x=0,y=0,z=0,rz=0):
        c,n=math.cos(rz),math.sin(rz); o=len(k.V); k.V+=[(x+a*c-b*n,y+a*n+b*c,z+h) for a,b,h in VV]; k.F+=[tuple(i+o for i in f) for f in FF]; k.I+=[k.m(m)]*len(FF)
    def box(k,cx,cy,z0,w,d,h,m,at=(0,0,0,0)):
        a,b=w/2,d/2; k.add([(cx+i*a,cy+j*b,z0+t*h) for t in(0,1) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],m,*at)
    def end(k,g,bev=.12):
        o=mesh(k.V,k.F,None,False); [o.data.materials.append(m) for m in k.M]; o.data.polygons.foreach_set('material_index',k.I); o.parent=g.o
        if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2; b.limit_method='ANGLE'
        return o
RED1=nm('#b05a3c',.22,1.6,.7,.7,'tile',dist=.5); RED2=nm('#97492f',.22,1.6,.7,.7,'tile',dist=.5); PAVE=nm('#b9a684',.22,.9,.6,.95,'v',dist=.6); PAV2=nm('#9f8e70',.22,.9,.35,.85,'v',dist=.4); TRQ=nm('#2b8f8c',.2,.8,.3,.45,c2='#5fb8ae'); GRY=nm('#8c97a8',.12,.5,.15,.4); LAWN=nm('#5f8a3e',.3,.8,.8,.95,c2='#8ba04e'); BRZ=nm('#a8683a',.14,.6,.2,.45,c2='#c98a52'); SAKU=leafmat('#d98fae','#f1cfdb')
PAL={'sicak':['#dac49a','#d1ad89','#e5d5b6','#cd9d83','#ddbead','#cbbb99'],'beyaz':['#e6e6e6','#ece5d2','#d1d8f2'],'renkli':['#d69070','#d5b56d','#7eb7c5','#da9ca8','#9abe85','#eadab7','#b29cd3'],'tas':['#c7b28c','#b7a17b','#d4c29e','#beaa88'],'modern':['#d6dee7','#c3cfdc','#e7d7c0','#bacad7'],'ahsap':['#e6e6e6','#eaddc3','#ddcbad','#e9d2b2'],'pastel':['#e2c39b','#e0ae95','#e8d9b1','#deb6a5','#dfc9a1']}
_pm={}
def wall(c):
    if c not in _pm: _pm[c]=nm(c,.12,.6,.3,.88)
    return _pm[c]
def hus(b,x,y,w,d,fl,rz,wm,rm,kind='kirma',tim=None,z=0,win_=None):
    at=(x,y,z,rz); fh=2.7; h=fl*fh+.5; b.box(0,0,-3,w,d,h+3,wm,at); wn=win_ or WPL
    if kind=='duz':
        b.box(0,0,h,w+.5,d+.5,.55,MRB,at); b.box(w*.18,d*.1,h+.5,w*.35,d*.35,1.3,WPL,at)
        for i in range(2): b.box(-w*.25+i*1.1,-d*.2,h+.5,.8,.8,.7,GRY,at)
    elif kind=='kubbe': b.box(0,0,h,w+.3,d+.3,.4,wm,at)
    else:
        a,c=w/2+.55,d/2+.55; t=min(w,d)*.36+.7; k=max(0,(w-d)/2) if kind=='kirma' else w/2+.55
        FF=[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4),(3,2,1,0)]; b.add([(-a,-c,h),(a,-c,h),(a,c,h),(-a,c,h),(-k,0,h+t),(k,0,h+t)],FF,rm,*at); b.box(w*.24,d*.14,h+t*.35,.7,.7,t*.75,wm,at)
        if kind!='kirma': b.add([(-w/2,-d/2,h-.02),(-w/2,d/2,h-.02),(-w/2,0,h+t*.86),(w/2,-d/2,h-.02),(w/2,d/2,h-.02),(w/2,0,h+t*.86)],[(0,2,1),(3,4,5)],wm,*at)
    n=max(2,int(w/1.9)); q=max(1,int(d/2.1))
    for f in range(fl):
        zz=.75+f*fh
        for i in range(n):
            a=-w/2+(i+.5)*w/n
            if f==0 and i==n//2: b.box(a,-d/2,0,.95,.3,1.95,WOO,at); continue
            b.box(a,-d/2,zz,1.05,.22,1.6,wn,at); b.box(a,-d/2-.06,zz+.16,.74,.24,1.28,GLS,at)
        for i in range(q):
            c=-d/2+(i+.5)*d/q
            for e in(-1,1): b.box(e*w/2,c,zz,.22,1.0,1.6,wn,at); b.box(e*(w/2+.06),c,zz+.16,.24,.7,1.28,GLS,at)
        if tim and f: b.box(0,-d/2-.02,f*fh+.15,w+.3,.4,.3,tim,at); [b.box(e*(w/2-.1),-d/2-.02,f*fh,.35,.35,fh,tim,at) for e in(-1,1)]
def town(g,q,R0=26,avoid=(),pal='sicak',roof=(RED1,RED2),fl=(2,4),kind='kirma',tim=None,pitch=7.4,rot=0,sq=.94,wmat=None,kub=None):
    b=MB(); D=[]
    for j in range(-6,7):
        for i in range(-6,7):
            x=i*pitch+(j%2)*pitch*.42; y=j*pitch*.94; c,n=math.cos(rot),math.sin(rot); x,y=x*c-y*n,x*n+y*c
            if math.hypot(x,y/sq)>R0-3.6 or any(abs(x-a)<w and abs(y-e)<h for a,e,w,h in avoid): continue
            w,d=q.uniform(4.6,6.3),q.uniform(4.3,5.6); f=max(1,round(q.uniform(*fl)+max(0,y/R0)*1.2)); k=q.choice(kind) if isinstance(kind,(list,tuple)) else kind; col=q.choice(PAL[pal])
            hus(b,x+q.uniform(-.5,.5),y+q.uniform(-.4,.4),w,d,f,rot+q.choice((0,0,math.pi/2))+q.uniform(-.06,.06),wall(col),q.choice(roof),k,tim); D.append((x,y,w,d,f))
            if k=='kubbe' and pal!='tas' and q.random()<.4: ball((x,y,f*2.7+.8),2.1,kub or BLU,g.o,(1,1,.95)); cyl((x,y,f*2.7+.8),2.25,.7,WHT,g.o,bevel=.1); B(g,(x,y,f*2.7+3.5),(.2,.2,1.1),WHT,.02); B(g,(x,y,f*2.7+3.6),(.7,.2,.2),WHT,.02)
    if D: b.end(g)
    wet=max([e+h for a,e,w,h in avoid if w>=40] or [-99])        # denizin üst kenarı
    for _ in range(26):                      # sokak ağaçları
        a=q.uniform(0,6.283); r=R0-q.uniform(1.2,2.2); x,y=r*math.cos(a),r*math.sin(a)*sq
        if y<wet or any(abs(x-e)<w and abs(y-c)<h for e,c,w,h in avoid) and r<R0-2.4: continue
        t=obj(q.choice(BUSH+FLOW if q.random()<.5 else TREE),(0,0,0),q.random()*6,q.uniform(.3,.42) if 0 else q.uniform(.42,.6)); t.parent=g.o; t.location=(x,y,.3)
    return D
EARTH=nm('#7a6248',.4,.35,1,.95,c2='#a58c68',dist=1.6)
def base(g,R0=27,m=None,sq=.94,rim=None,h=7):
    k=R0*7.3; f=lambda t:1+.035*math.sin(3*t+k)+.025*math.sin(7*t+k*2)+.014*math.sin(13*t+k)      # kenarı düzgün bir tepsi değil, doğal bir kesit
    def bend(o,dz=0):
        for p in o.data.vertices:
            t=math.atan2(p.co.y,p.co.x); q=math.hypot(p.co.x,p.co.y); w=f(t)*(1+(.045*math.sin(23*t+p.co.z*1.7)+.03*math.sin(41*t+p.co.z*3) if dz and p.co.z<-.3 else 0)); p.co.x*=w; p.co.y*=w
        o.scale=(1,sq,1)
    bend(lathe(g,[(R0*.8,-h),(R0*.9,-h*.72),(R0*.93,-h*.45),(R0*.985,-h*.2),(R0*.99,-.5)],rim or EARTH,n=144),1); bend(lathe(g,[(R0*.99,-.5),(R0+.25,-.1),(R0,.28),(R0-1.1,.3)],LAWN,n=144)); bend(lathe(g,[(R0-1.1,.3),(R0*.5,.32),(0,.32)],m or PAVE,n=144))
def disc(g,x,y,r,m,z=.42,sy=.9): o=lathe(g,[(r+.5,.1),(r+.5,z+.12),(r,z+.12)],MRB,(x,y,0),40); o.scale=(1,sy,1); o=lathe(g,[(r,z),(0,z)],m,(x,y,0),40); o.scale=(1,sy,1)
def green(g,q,x,y,k,n=1,sp=3,z=.3,sc=1):
    for i in range(n): t=obj(q.choice(k),(0,0,0),q.random()*6,sc*q.uniform(.8,1.15)); t.parent=g.o; t.location=(x+q.uniform(-sp,sp)*(n>1),y+q.uniform(-sp,sp)*(n>1),z)
def bay(b,x,y,z,w,h,r,dep,m,at=(0,0,0,0),n=10):   # kemerli göz: ayaklar + kemer üstü
    p=(w-2*r)/2; hs=h-r-min(1.2,h*.18)
    for e in(-1,1): b.box(x+e*(w/2-p/2),y,z,p,dep,hs,m,at)
    for i in range(n):
        a0,a1=math.pi*(1-i/n),math.pi*(1-(i+1)/n); x0,x1=x+r*math.cos(a0),x+r*math.cos(a1); z0,z1=z+hs+r*math.sin(a0),z+hs+r*math.sin(a1); t=z+h; f,k=y-dep/2,y+dep/2
        b.add([(x0,f,z0),(x1,f,z1),(x1,f,t),(x0,f,t),(x0,k,z0),(x1,k,z1),(x1,k,t),(x0,k,t)],[(0,1,2,3),(5,4,7,6),(4,5,1,0),(3,2,6,7)],m,*at)
    for e in(-1,1): b.box(x+e*(w/2-p/2),y,z+hs,p,dep,h-hs,m,at)
def crenel(g,pts,z,m,w=.9,h=1.2): [B(g,(a,c,z+h/2),(w,w,h),m,.06) for a,c in pts]
def dome(g,a,b,z,r,m,k=.85,fin=GOL): ball((a,b,z),r,m,g.o,(1,1,k)); cyl((a,b,z-.2),r*1.05,1.1,MRB,g.o,bevel=.1); lathe(g,[(.22,z+r*k-.2),(.18,z+r*k+1.6),(.42,z+r*k+1.8),(0,z+r*k+2.8)],fin,(a,b,0),10)
def minare(g,a,b,h=30,m=MRB,cap=None): lathe(g,[(1.4,-2),(1.25,h*.08),(1,h*.1),(.95,h*.56),(1.75,h*.6),(1.75,h*.63),(.95,h*.635),(.9,h*.82),(1.6,h*.85),(1.6,h*.875),(.85,h*.88),(.8,h)],m,(a,b,0),20); lathe(g,[(1.1,h),(.1,h*1.24)],cap or LEA,(a,b,0),20)
# ---- Türkiye'nin simge yapıları
def L_galata(k):
    r=5.2;b=23; lathe(k,[(r+.5,-2),(r+.3,1),(r,1.4),(r*.97,b*.72),(r+.5,b*.74),(r+.5,b*.77),(r*.96,b*.78),(r*.95,b),(r+1.2,b+1),(r+1.4,b+1.2),(r+1.4,b+2.2),(r-.8,b+1.6),(r-.8,b+5.6),(r+.2,b+6),(r+.2,b+6.5)],STN,n=48)
    lathe(k,[(r+.6,b+6.4),(r*.62,b+11),(r*.3,b+15.5),(.2,b+19.5)],LEA,n=48); lathe(k,[(.5,b+19),(.6,b+20),(0,b+23)],GOL,n=12)
    for z,n in ((4.4,5),(10,5),(15,7),(20,9)):
        for i in range(n): a=(i-(n-1)/2)*(150/n); t=math.radians(a); B(k,((r+.02)*math.sin(t),-(r+.02)*math.cos(t),z),(.9,.5,1.8),GLS,.1,(0,0,a))
    for i in range(9): a=(i-4)*20; t=math.radians(a); B(k,((r-.75)*math.sin(t),-(r-.75)*math.cos(t),b+3.6),(1,.5,2.6),GLS,.1,(0,0,a))
def L_cami(k,mn=4,m=None,body=None,cap=None,h=30):
    m=m or LEA; w=body or MRB; B(k,(0,2,3.4),(22,18,9),w,.3); B(k,(0,2,9.4),(15.5,14.5,4),w,.3); dome(k,0,2,11.4,7,m,.88)
    for a,b in((-8,-4.6),(8,-4.6),(-8,8.6),(8,8.6)): dome(k,a,b,8.2,2.9,m)
    for a in(-5.6,0,5.6): dome(k,a,-8.8,5.4,2.4,m)
    B(k,(0,-9,1.6),(17,5,7),w,.2)
    for i in range(5): B(k,(-6.8+i*3.4,-11.6,2.2),(1.9,.4,4),mat('#6b513c',.8,0,0),.6)
    for i in range(6): win(k,-8.4+i*3.36,-7.1,7.2,.9,1.3,WPL)
    for a,b in ((-13,-7),(13,-7),(-13,10),(13,10))[4-mn if mn<4 else 0:]: minare(k,a,b,h,w,cap or m)
def L_saat(k): # İzmir Saat Kulesi
    B(k,(0,0,1),(9,9,2.4),MRB,.2); [ (B(k,(a*3.2,b*3.2,4.6),(2,2,5),WHT,.2),lathe(k,[(1.5,7),(1.5,7.6),(.9,9.6),(0,10.6)],LEA,(a*3.2,b*3.2,0),16)) for a in(-1,1) for b in(-1,1)]; B(k,(0,0,9),(5.4,5.4,8),WHT,.3); B(k,(0,0,13.4),(6.4,6.4,.7),MRB,.1); B(k,(0,0,16.6),(4,4,6.4),WHT,.3); cyl((0,-2.15,17),1.5,.3,GOL,k.o,(90,0,0),bevel=.05); cyl((0,-2.3,17),1.2,.3,WPL,k.o,(90,0,0),bevel=0); B(k,(0,-2.5,17.4),(.2,.1,.9),GLS,.01); B(k,(.3,-2.5,17),(.7,.1,.2),GLS,.01); B(k,(0,0,20.2),(4.8,4.8,.6),MRB,.1); lathe(k,[(2.1,20.4),(2.4,22),(1.8,24),(.4,26),(0,27.6)],LEA,n=24); lathe(k,[(.25,27),(0,30)],GOL,n=8)
    b=MB(); [bay(b,0,-3.4*0-2.72,2,3.2,6,1.05,.5,MRB)]; b.end(k)
def L_celsus(k):
    for z,h in((.6,8.6),(9.8,7.4)):
        B(k,(0,0,z-.2),(22,5,1),MRB,.1); B(k,(0,1.6,z+h/2),(20,1.4,h),STN,.1)
        for i in range(8): col(k,-9.4+i*2.69,-1.2,h-1,.5,z-.6)
        for i in range(4): B(k,(-8.05+i*5.37,-1,z+h),(4.4,3.6,1),MRB,.1); B(k,(-8.05+i*5.37,.8,z+3),(1.8,.4,4),GLS,.2)
    for i in range(3): gable(k,(-5.4+i*5.4,-.8,17.6),4.4,3.6,1.8,MRB,.2)
def L_anit(k):
    B(k,(0,0,.6),(34,25,2.4),MRB,.2); [B(k,(0,-13-i*1.1,1.5-i*.4),(16,1.2,.5),WPL,.05) for i in range(4)]; B(k,(0,1,5.6),(20,12,8),STN,.2)
    b=MB(); [b.box(-12.2+i*2.22,-7.4,1.8,1.05,1.05,9.4,STN) for i in range(12)]; [b.box(e*12.2,-7.4+j*2.3,1.8,1.05,1.05,9.4,STN) for e in(-1,1) for j in range(1,8)]; [b.box(-12.2+i*2.22,8.7,1.8,1.05,1.05,9.4,STN) for i in range(12)]; b.end(k); B(k,(0,.6,12),(27,18.6,1.9),STN,.15); B(k,(0,.6,13.4),(24,15.6,1.4),STN2,.1); tube([(0,-17,.5),(0,-17,15)],.22,WPL,k.o); B(k,(2.2,-17,13.4),(4.2,.2,2.7),RDC,.02)
def L_atakule(k): lathe(k,[(2.4,0),(1.8,3),(1.6,28),(4.4,30),(5,32),(5,33.4),(4,35),(1.4,36),(.5,38),(.2,45)],WPL,n=32); lathe(k,[(5.06,31.9),(5.06,33.2)],GLS,n=32)
def L_hadrian(k):
    b=MB(); [bay(b,-7+i*7,0,.4,7,12,2.3,4,MRB) for i in range(3)]; b.end(k); B(k,(0,0,13),(22.4,5,1.2),MRB,.1); [col(k,-10.2+i*6.8,-3,11,.62,.2) for i in range(4)]
    for e in(-1,1): B(k,(e*14.4,0,8),(7,7,17),STN,.2); crenel(k,[(e*14.4+a*2.7,b_*2.7) for a in(-1,0,1) for b_ in(-1,0,1) if a or b_],16.4,STN,1.3,1.5)
def L_truva(k):
    W2=nm('#b9793f',.28,1.1,.6,.7,c2='#d99a58'); B(k,(0,0,.8),(15,9,1),WOO,.1); [cyl((a,b,1.2),1.5,.8,WOO,k.o,(90,0,0),bevel=.1) for a in(-6,6) for b in(-4.4,4.4)]
    for a in(-4.6,4.4):
        for b in(-2.2,2.2): B(k,(a,b,5),(1.7,1.6,8.4),W2,.2)
    for i in range(6): B(k,(-5.2+i*2.05,0,11.4),(1.9,6.4-abs(i-2.5)*.35,6.4),W2,.5)
    B(k,(8,-.2,16.6),(4,3.4,9.6),W2,.5,(0,28,0)); B(k,(12.4,-.2,20.8),(8,3.2,3.8),W2,.6,(0,30,0)); [B(k,(9.4,-.2+e*1.1,23.6),(.9,.7,2.2),WOO,.1,(0,10,0)) for e in(-1,1)]; [B(k,(4.6+i*.85,-.2,15.2+i*1.7),(1.7,1,2.2),WOO,.1,(0,28,0)) for i in range(6)]; cyl((11.4,-1.95,21.8),.55,.3,GLS,k.o,(90,0,0),bevel=0); tube([(-6.4,0,13.6),(-8.8,0,12),(-9.6,0,6)],.8,WOO,k.o); [B(k,(-1.8+i*2.4,-3.3,12),(1.1,.2,1.4),GLS,.05) for i in range(3)]
def L_mevlana(k):
    B(k,(0,0,3),(20,15,7),STN,.2); [dome(k,-7+i*4.7,-5.4,6.6,2,GRY) for i in range(4)]; [dome(k,-7.4,1+j*5,7,2.7,GRY) for j in range(2)]; B(k,(3.6,2,8.4),(8.4,8.4,5),STN,.2)
    n=32; VV=[]; pr=[(4.3,10.8),(4.3,17.4),(4.7,17.8),(.25,28)]
    for r,z in pr: VV+=[((r*(1+.07*(i%2)))*math.cos(i*6.2832/n),(r*(1+.07*(i%2)))*math.sin(i*6.2832/n),z) for i in range(n)]
    o=mesh(VV,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(3) for i in range(n)],TRQ,False); o.parent=k.o; o.location=(3.6,2,0); lathe(k,[(.35,27.6),(.5,28.6),(0,31.4)],GOL,(3.6,2,0),10); minare(k,-12.4,-4,26,STN,TRQ); [win(k,-7+i*4.7,-7.6,3.4,1,1.8) for i in range(4)]
def L_sumela(k):
    for a,b,r,h in ((-9,6,7,26),(0,9,9,33),(10,6,7.4,28)):
        o=lathe(k,[(r*1.4,-3),(r*1.1,h*.25),(r*1.12,h*.6),(r*.9,h*.88),(r*.5,h),(0,h+.4)],ROCK,(a,b,0),44)
        for p in o.data.vertices: f=1+.3*float(fbm(p.co.x*4+a*9,p.co.z*.8+p.co.y*4,.1,4)); p.co.x*=f; p.co.y*=f
    b=MB(); [hus(b,-10+i*5.1,-1.6+abs(i-2)*.5,5.2,5,3+(i%2),0,wall('#fbf3e2'),RED1,'kirma') for i in range(5)]; o=b.end(k); o.location.z=11.5; B(k,(0,-2,9.6),(28,7,4.4),ROCK,.8); [B(k,(-11+i*3.1,-5.3,8.4),(1.8,.5,4),STN,.5) for i in range(8)]
    green(k,R,0,-7,PINE,9,11,.2,.8); green(k,R,0,9,PINE,5,7,24,.6)
def L_golcuk(k): # Balıklıgöl
    B(k,(0,0,.6),(24,13,1),MRB,.1); B(k,(0,0,.95),(21.6,10.6,.5),WPOOL,.05); b=MB(); [bay(b,-10+i*4,8,.4,4,7,1.35,3,STN) for i in range(6)]; b.end(k); B(k,(0,8,7.8),(25,4,.9),MRB,.1); [dome(k,-10+i*4,8.4,8,1.7,STN2) for i in range(6)]; minare(k,14.6,8.6,24,STN,LEA)
def L_kopru(k,L=44,h=17,m=RDC): # asma köprü
    B(k,(0,0,5.6),(L,3,.7),GRY,.1)
    for e in(-1,1):
        for y in(-1.7,1.7): B(k,(e*L*.27,y,h/2),(1.1,1.1,h),m,.1); tube([(e*L*.27+t*L*.27*e*0+u*e*L*.27*0+x*e,y,z) for x,z in [(i/8*L*.24,h-(h-6)*(i/8)**.8) for i in range(9)] for t in(0,) for u in(0,)],.22,m,k.o)
        B(k,(e*L*.27,0,h-1),(1,3.4,1),m,.1); B(k,(e*L*.27,0,h*.62),(1,3.4,1),m,.1)
    for y in(-1.7,1.7): tube([(L*.27*(i/8-1)*1.0 if 0 else L*.27*(-1+i/8),y,6.4+(h-6.6)*(1-i/8)**2 if i<=8 else 0) for i in range(9)]+[(L*.27*(i/8),y,6.4+(h-6.6)*(i/8)**2) for i in range(1,9)],.22,m,k.o); [tube([(L*.27*u,y,6),(L*.27*u,y,6.4+(h-6.6)*u*u)],.09,WPL,k.o) for u in np.linspace(-.85,.85,11)]
def L_kaya(k): # Amasya kral kaya mezarları
    for a,b,r,h in ((-10,3,8,20),(2,5,10,27),(13,3,7,19)):
        o=lathe(k,[(r*1.3,-3),(r*1.05,h*.3),(r,h*.7),(r*.6,h),(0,h+.5)],ROCK,(a,b,0),40)
        for p in o.data.vertices: f=1+.26*float(fbm(p.co.x*4+a*9,p.co.z*.8+p.co.y*4,.1,4)); p.co.x*=f; p.co.y*=f
    b=MB(); [ (bay(b,x,y,z,5,7,1.7,2,STN2),b.box(x,y+.5,z,3.6,.6,5.6,GLS)) for x,y,z in ((-9,-5.4,8),(0,-5.6,12),(6.5,-5,7.4))]; b.end(k)
def L_kizkulesi(k): lathe(k,[(8.4,-4),(8,.6),(7,.9),(0,.9)],ROCK,n=40); B(k,(1.6,0,3),(9,6.6,4.6),WHT,.2); hip(k,(1.6,0,5.3),9,6.6,2.4,RED1); B(k,(-2.6,0,6.4),(4.6,4.6,12),WHT,.2); B(k,(-2.6,0,12.8),(5.6,5.6,.7),MRB,.1); B(k,(-2.6,0,14.6),(3.4,3.4,3.4),WHT,.2); lathe(k,[(2.7,16.2),(1.9,18.4),(.3,20.6),(.1,24)],LEA,(-2.6,0,0),8); [win(k,-2.6,-2.35,z) for z in(4,7.4,10.4)]
# ---- Yunanistan
def L_parthenon(k,ruin=0):
    W,D=24,13
    for i in range(3): B(k,(0,0,.2+i*.7),(W+4-i*1.2,D+4-i*1.2,1),MRB,.08)
    for i in range(8): [col(k,-W/2+i*W/7,y,9.4,.62,1.7) for y in(-D/2,D/2)]
    for j in range(1,4): [col(k,q*W/2,-D/2+j*D/4,9.4,.62,1.7) for q in(-1,1)]
    B(k,(0,0,12.9),(W+2.4,D+2.4,1.7),MRB,.1); B(k,(0,0,6.6),(W-6,D-5,10),STN,.1); gable(k,(0,0,13.7),W+1,D+1,4.4,nm('#e8a27c',.2,1.4,.5,.7,'tile',dist=.4) if ruin else MRB,.9); [mesh([(e*(W/2+1.5),-D/2-.6,13.8),(e*(W/2+1.5),D/2+.6,13.8),(e*(W/2+1.5),0,17.6)],[(0,1,2)],STN,False).__setattr__('parent',k.o) for e in(-1,1)]
def L_akropol(k):
    o=lathe(k,[(19,-3),(17.6,3),(17,8),(16.2,9.4),(0,9.6)],ROCK,n=60)
    for p in o.data.vertices: f=1+.16*float(fbm(p.co.x*3,p.co.z*.9+p.co.y*3,.1,4)); p.co.x*=f*1.06; p.co.y*=f*.72
    L_parthenon(Sub(k,0,1,-52,.94,9.4)); green(k,R,0,-11,OLV+BUSH,12,13,3,.6)
def L_beyazkule(k): lathe(k,[(7.6,-2),(7.2,1),(6.8,2),(6.6,19),(7.4,19.8),(7.4,21.4),(6,21.4),(6,20.6),(0,20.6)],WHT,n=48); crenel(k,[(6.9*math.cos(t),6.9*math.sin(t)) for t in np.linspace(0,6.283,17)[:-1]],21.4,WHT,1.3,1.4); lathe(k,[(3.4,20),(3.3,26),(3.8,26.4),(3.8,27.4),(0,27.4)],WHT,n=32); crenel(k,[(3.4*math.cos(t),3.4*math.sin(t)) for t in np.linspace(0,6.283,10)[:-1]],27.4,WHT,.9,1.1); [B(k,(6.7*math.sin(t),-6.7*math.cos(t),z),(.8,.5,1.7),GLS,.1,(0,0,math.degrees(t))) for z in(5,10,15) for t in(-.9,-.3,.3,.9)]; tube([(0,0,27),(0,0,36)],.2,WPL,k.o); B(k,(2,0,34.4),(3.8,.2,2.6),BLU,.02); B(k,(2,-.1,34.4),(3.8,.2,.5),WPL,.02)
def L_tholos(k):
    for i in range(3): lathe(k,[(11-i,-1+i*.8),(11-i,.6+i*.8),(0,.6+i*.8)],MRB,n=48)
    for i in range(12):
        t=i*math.pi/6
        if i in(1,2,3,4,5,9,10): col(k,8*math.cos(t),8*math.sin(t),11 if i in(9,10,1,2,3) else 6,.6,1.4)
    lathe(k,[(4.6,2),(4.6,8),(4.2,8.2),(4.2,2)],MRB,n=40); a=[(8*math.cos(t),8*math.sin(t)) for t in(math.pi*1.5,math.pi*1.6667)]; B(k,((a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2,13.4),(6,2.2,1.4),MRB,.1,(0,0,15))
def L_kemer(k,n=6): # su kemeri (Kavala)
    b=MB(); [bay(b,(i-(n-1)/2)*6.4,0,-1,6.4,11,2.3,3,STN) for i in range(n)]; [bay(b,(i-(n-1)/2)*6.4,0,10,6.4,8.4,2,2.6,STN2) for i in range(n)]; b.box(0,0,18.4,n*6.4+1,3,1,MRB); b.end(k)
def L_kale(k):
    for a,b_,r,h in((-11,0,3.4,13),(11,0,3.4,13),(-5,8,3,17),(6,8,3,16)): lathe(k,[(r*1.08,-3),(r,1),(r*.96,h),(r*1.15,h+.6),(r*1.15,h+1.8),(0,h+1.4)],STN,(a,b_,0),28); crenel(k,[(a+r*math.cos(t),b_+r*math.sin(t)) for t in np.linspace(0,6.283,10)[:-1]],h+1.8,STN,.9,1.1)
    B(k,(0,-1,3.4),(20,2.2,11),STN,.1); B(k,(0,5,6),(15,8,13),STN2,.2); crenel(k,[(-9+i*2,-1.4) for i in range(10)],8.9,STN,1,1.2); B(k,(0,-2.2,1.8),(3.4,.4,4.4),WOO,.9)
def L_can(k,c='#ffcf8a'): B(k,(0,0,8),(5,5,18),wall(c),.2); B(k,(0,0,17.4),(6,6,.7),MRB,.1); [B(k,(a*2,b*2,20),(1,1,4.6),wall(c),.1) for a in(-1,1) for b in(-1,1)]; B(k,(0,0,22.4),(5.6,5.6,.7),MRB,.1); ball((0,0,22.8),2.4,RDC,k.o,(1,1,1.1)); tube([(0,0,25),(0,0,28)],.16,GOL,k.o); cyl((0,-2.55,13),1.3,.2,WPL,k.o,(90,0,0),bevel=.02)
def L_fener(k): lathe(k,[(6,-3),(5.4,1.4),(0,1.4)],STN,n=36); lathe(k,[(3.2,1),(2.6,12),(3.3,12.4),(3.3,13.2),(2.2,13.3),(1.9,19),(2.6,19.3),(2.6,20),(1.4,20.1),(1.4,22.6),(1.9,22.8),(0,25)],STN,n=32); lathe(k,[(1.45,20.3),(1.45,22.5)],mat('#ffe27a',.2,0,.5,1.4),n=20)
def L_knossos(k):
    B(k,(0,0,.6),(26,15,2),MRB,.1); B(k,(0,3,5),(22,7,8),STN,.2); 
    for i in range(7): lathe(k,[(.7,1.6),(1.05,8),(1.6,8.6),(1.6,9.2)],nm('#c8321f',.1,.5,.1,.5),(-9.6+i*3.2,-4,0),20)
    B(k,(0,-3,9.8),(23,5,1.2),MRB,.1); B(k,(3,3,11),(12,6,4),STN2,.2); [B(k,(-9+i*2.4,-4.6,10.9),(1.1,.9,1.1),MRB,.1) for i in range(8)]
# ---- öteki ülkeler (dünya haritası)
def L_kolezyum(k):
    b=MB(); n=26; m=nm('#e9bf86',.2,.5,.4,.85,c2='#f7dcae')
    for f in range(3):
        for i in range(n):
            t=i*6.2832/n
            if f==2 and .1<t<2.2 or f==1 and .5<t<1.5: continue
            a,c=15*math.cos(t),12.4*math.sin(t); w=2*math.pi*13.7/n*1.06; bay(b,0,0,0,w,5.6,w*.29,2.6,m,(a,c,f*5.8,t+math.pi/2)); b.box(0,0,5.5,w,3.1,.5,MRB,(a,c,f*5.8,t+math.pi/2))
    b.end(k,.05); lathe(k,[(8.4,.4),(9.2,2.6),(10.4,3),(11.4,5.8),(12.6,6.2),(13.4,9)],STN2,n=60); o=lathe(k,[(8.6,.6),(0,.6)],nm('#e8c98f',.15,.5,.3,.9),n=48)
def L_pisa(k):
    p=Sub(k); p.o.rotation_euler=(0,math.radians(6),0)
    for f in range(7):
        z=f*3.7; cyl((0,0,z+1.8),3,3.6,WHT,p.o,bevel=.05); lathe(p,[(3.9,z+3.3),(3.9,z+3.8),(3,z+3.8)],MRB,n=36)
        [cyl((3.6*math.cos(t),3.6*math.sin(t),z+1.7),.26,3.4,WPL,p.o,bevel=0) for t in np.linspace(0,6.283,15)[:-1]]
    cyl((0,0,28),2.4,4,WHT,p.o,bevel=.1); lathe(p,[(2.8,29.8),(2.8,30.4),(0,30.4)],MRB,n=30)
def L_eyfel(k):
    w=lambda z:10.5*math.exp(-z/15.5)+.5; Z=[0,3,6,9.4,13,17,21.4,26,31,36,42]
    for a in(-1,1):
        for b in(-1,1):
            for o_ in(0,1):
                f=lambda z:(1 if o_==0 else max(0,.62-z/40)); tube([(a*w(z)*f(z) if o_ else a*w(z),b*w(z),z) for z in Z],.62,BRZ,k.o); tube([(a*w(z),b*w(z)*f(z),z) for z in Z[:8]],.5,BRZ,k.o)
            for i in range(len(Z)-1): z0,z1=Z[i],Z[i+1]; tube([(a*w(z0),b*w(z0),z0),(a*w(z1)*.55 if z1<20 else -a*w(z1),b*w(z1),z1)],.26,BRZ,k.o); tube([(a*w(z0),b*w(z0),z0),(a*w(z1),b*w(z1)*.55 if z1<20 else -b*w(z1),z1)],.26,BRZ,k.o)
    for z,h in((9.6,1.1),(20.6,1)): B(k,(0,0,z),(w(z)*2+2.4,w(z)*2+2.4,h),BRZ,.1)
    b=MB(); 
    for rz in(0,math.pi/2,math.pi,-math.pi/2): pass
    B(k,(0,0,42.4),(2.6,2.6,1.4),BRZ,.1); lathe(k,[(1,43),(.5,45.4),(.18,46),(.1,51)],BRZ,n=16); [B(k,(a*10.8,c*10.8,.4),(4,4,1.6),MRB,.1) for a in(-1,1) for c in(-1,1)]
def L_sagrada(k):
    m=nm('#dcb47c',.22,.8,.7,.85,c2='#f4d6a4'); B(k,(0,3,6),(15,20,14),m,.3); gable(k,(0,3,13),15,20,4,nm('#a8b48c',.15,.8,.3,.7),.2)
    for a,b,r,h in((-6.6,-7,2.2,30),(-2.4,-8,2.2,36),(2.4,-8,2.2,36),(6.6,-7,2.2,30),(-5,8,2,26),(5,8,2,26),(0,2,3.2,42)):
        o=lathe(k,[(r*1.1,-2),(r*1.05,h*.3),(r*.9,h*.6),(r*.55,h*.86),(r*.2,h)],m,(a,b,0),20); [B(k,(a+r*1.0*(1-z/h*.55)*math.sin(t),b-r*1.0*(1-z/h*.55)*math.cos(t),z),(.45,.4,1.8),GLS,.05,(0,0,math.degrees(t))) for z in np.arange(8,h*.8,3.2) for t in(-.7,0,.7)]; ball((a,b,h),.9,R.choice([RDC,GOL,TRQ]),k.o); lathe(k,[(.5,h),(0,h+2.6)],GOL,(a,b,0),8)
    b=MB(); [bay(b,x,-9.4,0,4.8,z,1.7,1.4,m) for x,z in((-4.8,9),(0,12),(4.8,9))]; b.end(k); [B(k,(x,-8.9,2.6),(2.4,.4,5),WOO,.4) for x in(-4.8,0,4.8)]
BLM=nm('#f3dfb8',.14,.7,.35,.75,c2='#fff3d8')
def L_belem(k):
    B(k,(-6,0,4),(16,13,9),BLM,.2); crenel(k,[(-13+i*2.2,-6) for i in range(8)]+[(-13.4,-4+i*2.4) for i in range(5)],8.4,BLM,1.2,1.4); B(k,(5,2,11),(10,10,23),BLM,.2); B(k,(5,2,22.8),(11.4,11.4,1),MRB,.1); crenel(k,[(5+a*5,2+b*5) for a in(-1,-.33,.33,1) for b in(-1,-.33,.33,1) if abs(a)==1 or abs(b)==1],23.2,BLM,1.1,1.4); B(k,(5,2,25),(6,6,4),BLM,.2)
    for a,b,z in((-13.6,-6,8),(1.8,-6,8),(.2,-2.8,23),(9.8,-2.8,23),(.2,6.8,23),(9.8,6.8,23)): cyl((a,b,z),1.3,3.4,BLM,k.o,bevel=.1); lathe(k,[(1.5,z+1.6),(.9,z+3),(0,z+3.6)],BLM,(a,b,0),16)
    b=MB(); [bay(b,2.4+i*2.6,-3.4,13,2.6,4.4,.85,1.6,MRB) for i in range(3)]; b.end(k); [win(k,2.6+i*2.4,-3.1,z) for z in(5,19) for i in range(3)]
def L_tramvay(k): m=mat('#ffc928',.3,0,.6); B(k,(0,0,2.6),(8.6,3.6,3.2),m,.4); B(k,(0,0,5),(8.2,3.4,2.2),WPL,.2); B(k,(0,0,6.4),(9,3.9,.7),m,.3); [B(k,(-3+i*2,-1.75,5),(1.4,.2,1.6),GLS,.05) for i in range(4)]; [cyl((a,-1.6,.9),.8,.4,GRY,k.o,(90,0,0),bevel=.05) for a in(-2.6,2.6)]; B(k,(0,-1.86,2.8),(8,.1,.5),WPL,.02); tube([(0,0,6.6),(2,0,9.4)],.12,GRY,k.o); [B(k,(0,y,.2),(26,.3,.25),GRY,.02) for y in(-1.4,1.4)]
def L_neus(k):
    o=lathe(k,[(18,-3),(15.6,3),(13.6,7),(12.4,8.4),(0,8.6)],ROCK,n=56)
    for p in o.data.vertices: f=1+.24*float(fbm(p.co.x*3,p.co.z*.9+p.co.y*3,.1,4)); p.co.x*=f*1.05; p.co.y*=f*.8
    r=nm('#3a62b8',.16,1.2,.4,.4,c2='#5f8ce0'); W=wall('#fbf6ec'); B(k,(-1,2,15),(15,8,16),W,.2); gable(k,(-1,2,23),15,8,6,r,.4); B(k,(8.6,0,12.6),(7,7,10),W,.2); gable(k,(8.6,0,17.6),7,7,4.4,r,.3); B(k,(-10,0,12),(6,7,9),W,.2); hip(k,(-10,0,16.5),6,7,4,r)
    for a,b,q,h,c in((-9,5,2.2,33,10),(6.6,5,2.6,38,11),(-4.6,-3,1.6,25,7),(3.4,-3,1.6,25,7),(12.4,-3.4,1.7,20,7),(-13,-3,1.6,18,6.4)): lathe(k,[(q,6),(q*.96,h-3),(q*1.25,h-2.4),(q*1.25,h)],W,(a,b,0),24); lathe(k,[(q*1.5,h),(q*.7,h+c*.5),(0,h+c)],r,(a,b,0),24); [B(k,(a,b-q*1.0,z),(.6,.4,1.5),GLS,.05) for z in np.arange(12,h-3,4)]
    [win(k,-6.4+i*2.7,-2.1,z,.9,1.6) for i in range(5) for z in(12,16,20)]; [win(k,6.8+i*2.2,-3.6,13,.9,1.6) for i in range(3)]; green(k,R,0,-9,PINE,16,15,1,.85); green(k,R,0,10,PINE,12,14,1,1)
def roofup(k,z,w,h,m,x=0,y=0): # köşeleri kalkık çatı
    n=8; VV=[];FF=[]
    for j in range(7):
        t=j/6; r=w/2*(1-t*.72); zz=z+h*t**.75
        for e in range(4):
            for i in range(n): u=-1+2*i/n; q=[(u,-1),(1,u),(-u,1),(-1,-u)][e]; VV.append((x+q[0]*r,y+q[1]*r,zz+(1-t)**2*abs(u)**5*w*.1))
    N=4*n
    for j in range(6): FF+=[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for i in range(N)]
    FF.append(tuple(range(6*N,7*N))); o=mesh(VV,FF,m); o.parent=k.o; e=o.modifiers.new('e','SOLIDIFY'); e.thickness=.5; return o
def L_pagoda(k,n=5):
    m=nm('#d8362a',.1,.5,.1,.5); r=nm('#33507a',.18,1.4,.5,.5,c2='#4f74a8'); B(k,(0,0,.7),(15,15,2),MRB,.1); z=1.6
    for i in range(n):
        w=9.6-i*1.05; B(k,(0,0,z+2.1),(w,w,4.2),WPL,.1); [B(k,(a*w/2,b*w/2,z+2.1),(.7,.7,4.2),m,.05) for a in(-1,-.33,.33,1) for b in(-1,1)]; B(k,(0,0,z+.4),(w+1.2,w+1.2,.5),m,.05); B(k,(0,-w/2-.05,z+1.9),(1.7,.3,3),m,.05); roofup(k,z+4,w+6.4,2.4,r); z+=6
    lathe(k,[(.5,z-.6),(.3,z+1),(.8,z+1.4),(.3,z+1.8),(.7,z+2.4),(.3,z+2.8),(.6,z+3.4),(0,z+7)],GOL,n=12)
def L_torii(k): m=nm('#e8402c',.08,.5,.1,.45); [lathe(k,[(.95,0),(.8,10)],m,(a,0,0),20) for a in(-4.4,4.4)]; B(k,(0,0,8),(11,1,1),m,.1); B(k,(0,0,10.6),(14,1.7,1),m,.1); B(k,(0,0,11.4),(15.2,2.1,.7),mat('#2a2f4a'),.1); B(k,(0,0,9.3),(1,.8,1.8),m,.05)
def L_fuji(k,r=24,h=30):
    g_=nm('#5f7fb8',.2,.12,.8,.9,c2='#86a6d8',dist=1.5); pr=[(r*(1-t)**1.35+2.6*t,h*t) for t in np.linspace(0,1,24)]; 
    for lo,m in((0,g_),(15,SNOW)):
        o=lathe(k,pr[lo:]+[(0,h-1)],m,n=72)
        for p in o.data.vertices: t=math.atan2(p.co.y,p.co.x); f=1+.05*math.sin(9*t)+.04*math.sin(17*t+2)+(.05 if lo else 0); p.co.x*=f; p.co.y*=f*.8; p.co.z-=(1.8*abs(math.sin(4.5*t+1))+1.2*abs(math.sin(8.5*t))) if lo and p.co.z<h*.66 else 0
# ---- şehirler: (ad → kurucu). Kurucu, tabanı ve simge yapıları olan bir g alır; yarıçap ~27
CITY={}
def C_(n):
    def d(f): CITY[n]=f; return f
    return d
def watr(g,y0=-10,R0=26,sq=.94): # tabanın önüne deniz
    n=40; P_=[(R0*math.cos(t),R0*math.sin(t)*sq) for t in np.linspace(math.pi+math.asin(-y0/R0/sq),2*math.pi-math.asin(-y0/R0/sq),n)]; o=mesh([(a,b,.62) for a,b in P_],[tuple(range(n))],WSEA,False); o.parent=g.o; B(g,(0,y0+.4,.5),(2*math.sqrt(max(1,R0*R0-(y0/sq)**2))-1,1,1.2),MRB,.1)
@C_('istanbul')
def f(g,q): base(g); watr(g,-9); L_galata(Sub(g,-14,3,-10,.92)); L_cami(Sub(g,9,6,-6,.86),4); L_kopru(Sub(g,0,-15.5,4,1.02,.3)); town(g,q,26,[(-14,2,6.4,6.4),(9,5,13.4,12),(0,-18,40,12.4)],'sicak',fl=(2,4)); L_kizkulesi(Sub(g,-15,-15.5+3*0,0,.36,.7)) if 0 else None
@C_('izmir')
def f(g,q): base(g); watr(g,-15); L_saat(Sub(g,-6,-6,0,.95)); L_celsus(Sub(g,10.5,-4,-8,.9)); green(g,q,-6,-12.6,PALM,1); [green(g,q,a,-12.8,PALM,1,sc=.62) for a in(-20,-15,2,7,12,17)]; town(g,q,26,[(-6,-6,8,7),(10.5,-6,12.6,8),(0,-20,40,10.6)],'modern',fl=(2,5),kind=('duz','kirma'))
@C_('bursa')
def f(g,q): base(g); L_cami(Sub(g,0,1,-6,.92),2,GRY,STN,h=26); [dome(g,-15+i*5,14,6,2.4,GRY) for i in range(0)]; town(g,q,26,[(0,0,14.4,12.6)],'ahsap',tim=WOO,fl=(2,3)); green(g,q,0,-16,CYP,3,8,sc=.8)
@C_('mardin')
def f(g,q):
    for j,(r,z) in enumerate(((27,0),(22,5),(16.5,10),(11,15))): o=lathe(g,[(r,-6 if j==0 else z-6),(r+.3,z-.3),(r-.3,z+.3),(0,z+.3)],STN2 if j%2 else MRB,(0,j*3.4,0),56); o.scale=(1,.86,1)
    b=MB()
    for j,(r,z) in enumerate(((24,0.3),(19,5.3),(13.8,10.3),(8.4,15.3))):
        for i in range((9,7,5,3)[j]): n=(9,7,5,3)[j]; t=math.pi*(1.06+ .88*i/(n-1)); x,y=r*math.cos(t),r*math.sin(t)*.84+j*3.4+1.4; hus(b,x,y,q.uniform(5.4,6.6),5,q.choice((1,2)),(t-1.5*math.pi)*.55,wall(q.choice(PAL['tas'])),RED1,'kubbe',z=z)
    b.end(g); k=Sub(g,5,12,0,.8,15); minare(k,0,0,24,STN,STN2); dome(g,-3,12.4,19,3.4,STN2); B(g,(-3,12.4,17),(8,7,5),STN,.2); L_kale(Sub(g,-1,19,0,.62,15.4)) if 0 else None; green(g,q,-16,-17,CYP,2,3,sc=.7)
@C_('trabzon')
def f(g,q): base(g,27,LAWN); L_sumela(Sub(g,2,7,0,.95)); town(g,q,26,[(2,6,17,13)],'ahsap',tim=WOO,fl=(2,3)); green(g,q,0,-14,PINE,7,14,sc=.6)
@C_('mugla')
def f(g,q): base(g); watr(g,-13); L_kale(Sub(g,-9,-1,6,.92)); town(g,q,26,[(-9,1,13,10),(0,-20,40,12.4)],'beyaz',kind='kubbe',fl=(1,2),kub=WHT); green(g,q,8,-8,FLOW,6,9,sc=.6); [green(g,q,a,-10.6,PALM,1,sc=.6) for a in(5,12,18)]
@C_('antalya')
def f(g,q): base(g); watr(g,-14); L_hadrian(Sub(g,0,-1,-4,.9)); [green(g,q,a,-11.4,PALM,1,sc=.7) for a in(-19,-13,-7,7,13,19)]; town(g,q,26,[(0,-2,17,7.4),(0,-20,40,11)],'sicak',fl=(2,3)); green(g,q,0,-8,FLOW,5,13,sc=.6)
@C_('canakkale')
def f(g,q): base(g,27); L_truva(Sub(g,-1,-5,-14,1.12)); town(g,q,26,[(-1,-8,16,13)],'sicak',fl=(2,3)); green(g,q,0,-19,FLOW+BUSH,8,12,sc=.7)
@C_('rize')
def f(g,q): 
    for j,(r,z) in enumerate(((27,0),(20,4.4),(13,9))): o=lathe(g,[(r,-6 if j==0 else z-5),(r+.2,z-.4),(r-.6,z+.3),(0,z+.3)],LAWN,(0,j*4,0),56); o.scale=(1,.9,1)
    m=leafmat('#2f9a2c','#8fe04a')
    for j in range(9):
        r=25.4-j*2.1; z=(0,0,0,4.6,4.6,4.6,9,9,9)[j]; c=(0,0,0,4,4,4,8,8,8)[j]; r=(25,22.6,20.6,18.4,16,14.2,11.4,9.2,7)[j]; VV,FF=clump(j,[(r*math.cos(t),r*math.sin(t)*.88+c,z+.7,1.25) for t in np.linspace(math.pi*1.02,math.pi*1.98,int(r*1.5))],2,.3); o=mesh(VV,FF,m); o.parent=g.o
    b=MB(); [hus(b,x,y,6.4,5.4,2,rz,wall('#fdf3e0'),RED1,'besik',WOO,z=z) for x,y,z,rz in((-10,2,4.5,.2),(9,3,4.5,-.2),(-2,8,9.2,.05),(6,13,9.2,-.2),(-9,12,9.2,.2),(-20,4,.3,.3),(19,6,.3,-.3))]; b.end(g); green(g,q,0,17,PINE,9,12,2,.8)
@C_('amasya')
def f(g,q): base(g); watr(g,-13); L_kaya(Sub(g,0,9,0,1)); b=MB(); [hus(b,-19+i*6.4,-8.6-abs(i-3)*.0,5.7,5.4,3 if i%2 else 2,0,wall('#ffffff'),q.choice((RED1,RED2)),'kirma',WOO) for i in range(7)]; [hus(b,-22+i*6.6+.5,-1.4,5.4,5,2,0,wall('#fdf3e0'),RED2,'kirma',WOO) for i in range(7)]; b.end(g); green(g,q,0,-11.6,BUSH,9,18,sc=.5) if 0 else None; green(g,q,0,16,CYP+TREE,7,14,sc=.7)
@C_('ankara')
def f(g,q): base(g); L_anit(Sub(g,-2,-3,-6,.9)); L_atakule(Sub(g,16,9,0,.82)); town(g,q,26,[(-2,-5,17.4,15),(16,9,4.4,4.4)],'modern',fl=(4,7),kind='duz'); green(g,q,0,-20,CYP+TREE,8,12,sc=.6)
@C_('konya')
def f(g,q): base(g); L_mevlana(Sub(g,-1,0,-6,1.0)); town(g,q,26,[(-1,-1,15,11)],'tas',fl=(2,3)); green(g,q,0,-14,FLOW,9,13,sc=.75)
@C_('sanliurfa')
def f(g,q): base(g); L_golcuk(Sub(g,0,-4,-4,1.05)); town(g,q,26,[(0,-4,17.6,14.4)],'tas',kind=('kubbe','duz'),fl=(2,3)); green(g,q,0,-15,PALM,3,12,sc=.6); green(g,q,0,-14,FLOW,6,12,sc=.6)
@C_('nevsehir')
def f(g,q):
    base(g,27,nm('#f0d3a4',.16,.3,.5,.9,c2='#fbe7c6')); K=Sub(g); 
    for a,b_,r,h in((-14,6,4.6,22),(-5,11,5.4,28),(6,9,4.8,24),(15,5,4.4,20),(-19,-4,3.2,14),(19,-5,3.4,15),(0,1,3.6,17)): chimney(K,a,b_,r,h)
    b=MB(); [hus(b,x,y,5.8,5,2,rz,wall(q.choice(PAL['tas'])),RED1,'kubbe') for x,y,rz in((-11,-7,.2),(-4,-10,.05),(4,-9.6,-.1),(11,-7,-.2),(-8,-15,.1),(0,-17,0),(8,-15,-.1))]; b.end(g); green(g,q,0,-12,BUSH,8,15,sc=.6)
@C_('denizli')
def f(g,q):
    base(g,27); K=Sub(g)
    for i,(a,b_,r,z) in enumerate(((0,8,11,12),(-11,6,8,10),(11,5,8.4,9.4),(-4,2,9.4,8),(7,0,8.4,6.6),(-13,-1,8,6),(0,-5,9,4.6),(13,-6,7.4,3.6),(-9,-8,8,2.8),(4,-12,8.6,1.8),(-5,-16,7,.9),(12,-13,6,.7))):
        o=lathe(K,[(r*.9,-1),(r*1.0,z-2),(r*1.03,z-.3),(r,z+.4),(r*.94,z+.45),(r*.91,z),(r*.9,z-.8)],TRV,(a,b_,0),40); w=lathe(K,[(r*.92,z+.1),(0,z+.1)],WPOOL,(a,b_,0),40)
        for o_ in(o,w):
            for p in o_.data.vertices: t=math.atan2(p.co.y,p.co.x); k=1+.09*math.sin(3*t+i)+.05*math.sin(7*t+i*2); p.co.x*=k*1.1; p.co.y*=k*.86
    L_celsus(Sub(g,2,18,-6,.62,3)); town(g,q,26,[(0,-4,21,17)],'sicak',fl=(2,3)); green(g,q,-20,-10,CYP,3,3,sc=.7); green(g,q,20,-9,CYP,3,2,sc=.7)
# Yunanistan
@C_('santorini')
def f(g,q):
    for j,(r,z) in enumerate(((27,0),(21,4.6),(14.6,9.2))): o=lathe(g,[(r,-6 if j==0 else z-6),(r+.3,z-.3),(r-.3,z+.3),(0,z+.3)],ROCK if j else WHT,(0,j*4,0),56); o.scale=(1,.88,1)
    b=MB()
    for j,(r,z) in enumerate(((23.6,.3),(18,4.9),(11.4,9.5))):
        n=(9,7,5)[j]
        for i in range(n):
            t=math.pi*(1.05+.9*i/(n-1)); x,y=r*math.cos(t),r*math.sin(t)*.84+j*4+1; h=q.choice((1,2)); hus(b,x,y,5.8,5,h,(t-1.5*math.pi)*.5,wall('#ffffff'),RED1,'kubbe',z=z,win_=BLU)
            if (i+j)%2: ball((x,y,z+h*2.7+.6),2.2,BLU,g.o,(1,1,.95)); cyl((x,y,z+h*2.7+.7),2.35,.7,WHT,g.o,bevel=.1)
    b.end(g); ball((0,10,15.6),5,BLU,g.o,(1,1,.95)); cyl((0,10,13),5.2,6,WHT,g.o,bevel=.2); B(g,(0,10,21.4),(.35,.35,2.4),WHT,.02); B(g,(0,10,21.8),(1.5,.35,.35),WHT,.02); green(g,q,0,-12,FLOW,9,17,1,.6); [bpy.data.objects.remove(o,do_unlink=True) for o in list(g.o.children) if o.data in [getattr(m,'data',m) for m in FLOW] and (o.location.x/25)**2+(o.location.y/22)**2>1]
def l_degirmen(k): lathe(k,[(4.6,-2),(4.1,8.4),(4.6,8.8),(.2,14)],WHT,n=32); lathe(k,[(4.9,8.7),(4.3,9.8),(.1,14.6)],nm('#b98a4e',.3,1.2,.8,.9),n=32); B(k,(0,-4.5,1.2),(1.5,.5,2.8),BLU); [ (tube([(0,-5.4,9.6),(8*math.cos(a),-5.4,9.6+8*math.sin(a))],.15,WOO,k.o)) for a in np.arange(10)*math.pi/5]; [setattr(mesh([(2.6*math.cos(a),-5.5,9.6+2.6*math.sin(a)),(7.7*math.cos(a),-5.5,9.6+7.7*math.sin(a)),(7*math.cos(a+.42),-5.7,9.6+7*math.sin(a+.42))],[(0,1,2)],WPL,False),'parent',k.o) for a in np.arange(5)*math.pi/2.5]
@C_('mikonos')
def f(g,q): base(g); watr(g,-14); [l_degirmen(Sub(g,a,b,rz,1)) for a,b,rz in((-14,8,10),(-1,11,0),(12,8,-10))]; town(g,q,26,[(-1,10,21,8),(0,-20,40,11)],'beyaz',kind='kubbe',fl=(1,2),wmat=BLU); green(g,q,0,-9,FLOW,7,16,sc=.6)
@C_('rodos')
def f(g,q): base(g); watr(g,-13); L_kale(Sub(g,0,5,0,1.15)); [ (lathe(g,[(2,.5),(1.7,1.6),(1,2),(.9,10),(1.5,10.6),(1.5,11.2),(0,11.2)],MRB,(a,-13,0),20),B(g,(a,-13,12.4),(2.4,.8,1.1),BRZ,.2),B(g,(a+(1 if a<0 else -1)*1.1,-13,13.8),(.6,.6,1.8),BRZ,.1)) for a in(-9,9)]; town(g,q,26,[(0,5,17,11),(0,-20,40,12)],'tas',fl=(2,3)); [green(g,q,a,-10.4,PALM,1,sc=.6) for a in(-19,-14,14,19)]
@C_('atina')
def f(g,q): base(g); L_akropol(Sub(g,0,5,0,1)); town(g,q,26,[(0,4,18.6,14.6)],'beyaz',roof=(RED1,),fl=(2,4),kind=('duz','kirma')); green(g,q,0,-14,OLV,6,14,sc=.6)
@C_('selanik')
def f(g,q): base(g); watr(g,-15); L_beyazkule(Sub(g,-7,-6,0,1)); [green(g,q,a,-12.6,PALM if a%2 else TREE,1,sc=.6) for a in(-20,-15,3,8,13,18)]; town(g,q,26,[(-7,-7,8.6,8.6),(0,-20,40,10.6)],'modern',fl=(3,6),kind='duz')
@C_('delfi')
def f(g,q): base(g,27,LAWN); L_tholos(Sub(g,-3,-6,0,1.05)); L_parthenon(Sub(g,7,11,-50,.6,.3)); green(g,q,0,0,CYP+OLV,20,20,sc=.7); b=MB(); [hus(b,x,y,5.6,5,2,rz,wall('#fdf3e0'),RED1) for x,y,rz in((16,-5,.3),(19,2,.3),(14,-12,.3),(-18,4,-.3),(-14,10,-.3))]; b.end(g)
@C_('korfu')
def f(g,q): base(g); watr(g,-14); L_can(Sub(g,3,-1,0,1.05)); town(g,q,26,[(3,-3,5,6),(0,-20,40,11)],'pastel',fl=(3,5)); [green(g,q,a,-11.4,TREE,1,sc=.6) for a in(-19,-12,-5,10,17)]
@C_('hanya')
def f(g,q): base(g); watr(g,-4); L_fener(Sub(g,-13,-12,0,.95)); B(g,(-1,-17.6,.5),(26,2.4,1.6),STN,.1); B(g,(-20,-9,.5),(2.4,11,1.6),STN,.1); town(g,q,26,[(0,-20,40,21)],'pastel',fl=(2,4)); [green(g,q,a,-3.2+0,PALM,1,sc=.5) for a in(6,13,20)]
@C_('kavala')
def f(g,q): base(g); L_kemer(Sub(g,0,-2,4,1.0),6); L_kale(Sub(g,6,17,0,.6)); town(g,q,26,[(0,-2,24,4.6),(6,16,9,6)],'pastel',fl=(2,3)); green(g,q,0,-16,TREE,4,14,sc=.6)
@C_('olimpia')
def f(g,q): base(g,27,LAWN); L_parthenon(Sub(g,0,3,-50,1.05)); green(g,q,0,2,OLV+CYP,22,21,sc=.75); b=MB(); [hus(b,x,y,5.6,5,2,rz,wall('#fdf3e0'),RED1) for x,y,rz in((-12,-12,.1),(-5,-15,0),(3,-14.6,0),(11,-12,-.1))]; b.end(g)
@C_('yanya')
def f(g,q): base(g); watr(g,-11); L_cami(Sub(g,-6,3,-6,.74),1,RED2,STN,h=30); town(g,q,26,[(-6,2,11,10),(0,-20,40,14)],'tas',fl=(2,3)); green(g,q,0,-8.4,TREE,5,17,sc=.6)
@C_('kandiye')
def f(g,q): base(g); L_knossos(Sub(g,0,-4,-6,1.05)); town(g,q,26,[(0,-5,17,11)],'pastel',fl=(2,3)); green(g,q,0,-16,OLV+FLOW,7,12,sc=.7)
@C_('kalambaka')
def f(g,q):
    base(g,27,LAWN); m=nm('#a98f78',.3,.14,.9,.9,c2='#dcc4a4',dist=2)
    for a,b_,r,h,t in((-13,6,5.6,22,1),(1,10,6.6,30,1),(14,6,5.4,20,1),(-4,0,3.6,13,0)):
        o=lathe(g,[(r*1.35,-3),(r*1.05,h*.2),(r*1.1,h*.55),(r*.98,h*.85),(r*.9,h),(0,h+.4)],m,(a,b_,0),48)
        for p in o.data.vertices: k=1+.28*float(fbm(p.co.x*4+a*9,p.co.z*.7+p.co.y*4,.1,4)); p.co.x*=k; p.co.y*=k
        if t: b=MB(); hus(b,-1.6,0,r*.95,r*.8,2,0,wall('#fbeccd'),RED1); hus(b,r*.42,.6,r*.6,r*.7,1,0,wall('#fff6e4'),RED2); o=b.end(g); o.location=(a,b_,h-.4)
    town(g,q,26,[(0,8,30,14.5)],'sicak',fl=(2,3)); green(g,q,0,1,PINE+BUSH,12,18,sc=.6)
@C_('nafplio')
def f(g,q): base(g); watr(g,-12); L_kizkulesi(Sub(g,0,-17,0,.0001)) if 0 else None; k=Sub(g,3,-17.4,0,.55,.4); L_kale(k); town(g,q,26,[(0,-20,40,13)],'pastel',fl=(2,4)); [green(g,q,a,-9.6,PALM,1,sc=.55) for a in(-20,-13,-6,6,13,20)]
@C_('kefalonya')
def f(g,q): base(g); watr(g,-13); L_can(Sub(g,-8,0,0,.95),'#ffffff'); town(g,q,26,[(-8,-2,5,6),(0,-20,40,12)],'beyaz',roof=(RED1,RED2),fl=(2,4)); green(g,q,0,10,TREE,6,18,sc=.7)
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'italya.py')).read(),'italya.py','exec'))      # İtalya'nın şehirleri
CTS=[]
def city(x,v,n,sc=1,seed=0,dz=1.5):
    pad(x,v,31*sc,dz); CTS.append((x,v,29*sc))
    def f(): g=Grp(x,v,0,sc,.6); FOOT[-1]=(FOOT[-1][0],FOOT[-1][1],27*sc); CITY[n](g,random.Random(seed+len(n)*7))
    HER.append(f)
def ayasofya(x,v,sc=1):
    pad(x,v,22*sc,2)
    def f(): g=Grp(x,v,0,sc,.3); base(g,22); L_cami(Sub(g,0,1,-6,.98),4,GRY,wall('#f2a98c'),h=27); green(g,R,0,-15,FLOW+BUSH,8,13,sc=.7); FOOT[-1]=(FOOT[-1][0],FOOT[-1][1],22*sc)
    HER.append(f)
# ---- dünya haritasındaki ülkeler (tools/3b/ulkemini.py)
@C_('it')
def f(g,q): base(g); L_kolezyum(Sub(g,-3,-1,0,.98)); L_pisa(Sub(g,17,9,0,1.02)); town(g,q,26,[(-3,-2,17,15),(17,8,6,6)],'sicak',fl=(2,3)); green(g,q,0,-17,CYP,5,15,sc=.75)
@C_('fr')
def f(g,q): base(g,27,LAWN); L_eyfel(Sub(g,0,1,0,.98)); town(g,q,26,[(0,-4,14.5,18)],'beyaz',roof=(GRY,LEA),fl=(3,4)); green(g,q,-8,-17,TREE,4,4,sc=.5); green(g,q,8,-17,TREE,4,4,sc=.5); B(g,(0,-16,.45),(5,14,.4),WPOOL,.1); green(g,q,0,-20,FLOW,6,10,sc=.5)
@C_('es')
def f(g,q): base(g); L_sagrada(Sub(g,0,3,-8,.94)); town(g,q,26,[(0,1,12,15)],'renkli',fl=(3,4)); green(g,q,0,-16,PALM,4,12,sc=.7); green(g,q,0,-18,FLOW,5,12,sc=.6)
@C_('pt')
def f(g,q): base(g); watr(g,-10); L_belem(Sub(g,-6,-6.5,0,.95)); L_tramvay(Sub(g,14,-6,0,.95)); town(g,q,26,[(-6,-6,16,11),(14,-7,12,4.4),(0,-20,40,12)],'renkli',fl=(2,4)); green(g,q,20,-9,PALM,1,sc=.7)
@C_('de')
def f(g,q): base(g,27,LAWN); L_neus(Sub(g,0,3,0,.86)); b=MB(); [hus(b,x,y,5.8,5,2,rz,wall('#fff6e4'),q.choice((RED1,RED2)),'besik',WOO) for x,y,rz in((-13,-14,.15),(-5,-18,.05),(4,-18,-.05),(13,-14,-.15),(21,-5,-.4),(-21,-5,.4))]; b.end(g); green(g,q,0,-10,PINE,8,19,sc=.6)
@C_('jp')
def f(g,q): base(g,27,LAWN); L_fuji(Sub(g,-3,12,0,.62)); L_pagoda(Sub(g,10,-1,10,.92)); L_torii(Sub(g,-10,-11,8,1.05))
def _jp(f0):
    def f(g,q):
        f0(g,q); T=[]
        for k in range(2):
            c=random.Random(k+60); VV,FF=clump(k+60,[(0,0,8,3.6)]+[(3.4*math.cos(a),3.4*math.sin(a),6.6+c.uniform(-1,1.6),c.uniform(2,2.9)) for a in np.linspace(0,6.28,7)[:-1]]); o=mesh(VV,FF,SAKU); T.append(addtrunk(o,7,.7)); bpy.data.objects.remove(o)
        for x,y in((-19,-5),(-17,2),(1,-14),(18,-13),(22,-3),(-2,-4),(20,8),(-21,8),(8,-19)): t=obj(q.choice(T),(0,0,0),q.random()*6,q.uniform(.7,.95)); t.parent=g.o; t.location=(x,y,.3)
        green(g,q,0,16,PINE,7,17,sc=.6)
    return f
CITY['jp']=_jp(CITY['jp'])
