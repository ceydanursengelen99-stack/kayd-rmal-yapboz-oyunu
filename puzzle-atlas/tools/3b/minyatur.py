# Ülke haritalarının 3B minyatürleri ve dünya haritasının ağaçları: python minyatur.py <çıktı.png> [örnek] [anahtarlar]
# Hücre sırası js/yol.js içindeki MINI listesiyle aynıdır: 6 sütun, 240 piksel.
import sys,os,random; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import ortak; ortak.DOGAL=1.22      # AgX rengi soldurur, burada geri verilir
from ortak import *
from mathutils import noise
KEYS='kule kubbe sutun ev dag traverten cam koy selale balon baca lale kilim davul cay cezve cini baklava kizkulesi kopru beyaz zeytin amfora degirmen '.split()   # dünya haritası için ayrıca: agac1 agac2 agac3 agac4 tepe1 tepe2 tepe3 tepe4 tepe5
OUT=sys.argv[1]; SM=int(sys.argv[2]) if len(sys.argv)>2 else 48; K=sys.argv[3].split(',') if len(sys.argv)>3 else KEYS
COL=6; ROW=math.ceil(len(K)/COL); PX=240; C=100; s=reset(COL*PX,ROW*PX,SM); s.cycles.max_bounces=5; A=math.radians(26)
def m(c,r=.55,me=0,co=.15,**k): return mat(c,r,me,co,**k)
GR,DI,ST,WH,BL,RD,GO,WD,WA=m('#74c94c',.8),m('#b98657',.9),m('#e9d3aa',.7),m('#fbf6ea',.5),m('#2f86d8',.35),m('#e5533d',.45),mat('#ffc22e',.25,.7,.5),m('#8a5630',.6),mat('#19c3dc',.08,0,.8)
DK=m('#4a3426',.6)
def lathe(P,mt,r,loc=(0,0,0),n=48,sc=(1,1,1)):
    V=[(q*math.cos(i*2*math.pi/n),q*math.sin(i*2*math.pi/n),h) for q,h in P for i in range(n)]; F=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(P)-1) for i in range(n)]
    me=bpy.data.meshes.new('l'); me.from_pydata(V,[],F); o=link(bpy.data.objects.new('l',me),r,mt if not isinstance(mt,(list,tuple)) else None); o.location=loc; o.scale=sc
    if isinstance(mt,(list,tuple)):
        for x in mt: me.materials.append(x)
        for f in me.polygons: f.material_index=(f.index%n)//(n//16)%len(mt)
    for f in me.polygons: f.use_smooth=True
    return o
def base(r,top=GR,R=43): cyl((0,0,-5),R,6,top,r,bevel=2.4); cyl((0,0,-11),R-2,8,DI,r,bevel=2,r2=R-1); 
def pine(r,x,y,q=1,z=-2,c='#2f9a4a'):
    cyl((x,y,z+3*q),1.8*q,8*q,WD,r,bevel=.3)
    for i,(w,h) in enumerate(((9,12),(7.4,11),(5.2,10))): cyl((x,y,z+(10+i*7)*q),w*q,h*q,m(c if i%2==0 else '#3fae55',.8),r,bevel=.5,r2=.6*q)
def yaprak(o,q):      # düz top değil, yaprak kümesi
    tx=bpy.data.textures.get('yp') or bpy.data.textures.new('yp','CLOUDS'); tx.noise_scale=2.1; tx.noise_depth=2; d=o.modifiers.new('s','SUBSURF'); d.levels=d.render_levels=1; d=o.modifiers.new('d','DISPLACE'); d.texture=tx; d.texture_coords='GLOBAL'; d.strength=5.2*q; d.mid_level=.55
def tree(r,x,y,q=1,z=-2,c='#4fb648'):
    cyl((x,y,z+5*q),1.9*q,12*q,WD,r,bevel=.3); g=m(c,.85)
    for dx,dy,dz,w in ((0,0,17,8.5),(-5,1,13,6),(5,-1,13.5,6.3),(1,-4,12.5,5.6)): yaprak(ball((x+dx*q,y+dy*q,z+dz*q),w*q,g,r),q)
def cone4(loc,w,d,h,mt,r):
    o=cyl(loc,.7071,1,mt,r,bevel=0,r2=.02) if 0 else None
    V=[(-w/2,-d/2,0),(w/2,-d/2,0),(w/2,d/2,0),(-w/2,d/2,0),(-w*.18,0,h),(w*.18,0,h)]; F=[(0,1,5,4),(1,2,5),(2,3,4,5),(3,0,4),(3,2,1,0)]
    me=bpy.data.meshes.new('h'); me.from_pydata(V,[],F); o=link(bpy.data.objects.new('h',me),r,mt); o.location=loc; b=o.modifiers.new('b','BEVEL'); b.width=.7; b.segments=3; return o
def house(r,x,y,w,d,h,roof=RD,wall=WH,rh=None,z=-2):
    box((x,y,z+h/2),(w,d,h),wall,r,.7); cone4((x,y,z+h),w+4,d+4,rh or w*.42,roof,r); box((x,y-d/2-.1,z+h*.3),(w*.2,.8,h*.56),WD,r,.2)
    for q in (-1,1): box((x+q*w*.3,y-d/2-.1,z+h*.6),(w*.18,.8,h*.26),m('#6fc4ea',.2),r,.15)
def flag(r,x,y,z): cyl((x,y,z),.6,14,WD,r,bevel=0); box((x+4,y,z+5),(8,.6,5),RD,r,.2)
def boat(r,x,y,z=0,q=1):
    e=root(x,y,s=q); e.location.z=z; e.parent=r; ball((0,0,1),9,WD,e,(1,.42,.42)); cyl((0,0,12),.6,24,WD,e,bevel=0)
    for P,c in (([(1,3),(1,24),(11,4)],WH),([(-1,4),(-1,21),(-8,5)],RD)):
        o=plate([P],c,e,0,.5,.12); o.rotation_euler=(math.radians(90),0,0); o.location=(0,0,0)
def dome(r,x,y,z,R,c,h=1): ball((x,y,z),R,c,r,(1,1,h)); cyl((x,y,z+R*h+2),.5,5,GO,r,bevel=0); ball((x,y,z+R*h+5),1,GO,r)
def window(r,x,y,z,w,h,c=DK): box((x,y,z),(w,.9,h),c,r,.3)
def rock(r,x,y,q,h,c='#8a8f9c',snow=None,seed=0,n=64,rough=.22):
    V=[];F=[]
    for i in range(n+1):
        for j in range(n+1):
            u,v=i/n*2-1,j/n*2-1; d=math.hypot(u,v); a=max(0,1-d)**1.15; w=noise.fractal(Vector((u*2.1+seed,v*2.1,seed)),1,2,5); V.append((x+u*q,y+v*q,-2+h*a*(1+rough*3*w*(.35+d))-(4 if d>=1 else 0)))
    for i in range(n):
        for j in range(n):
            a=i*(n+1)+j
            if math.hypot((i+.5)/n*2-1,(j+.5)/n*2-1)<.97: F.append((a,a+n+1,a+n+2,a+1))
    me=bpy.data.meshes.new('k'); me.from_pydata(V,[],F); o=link(bpy.data.objects.new('k',me),r,m(c,.85)); me.materials.append(m('#ffffff',.5)); me.materials.append(GR)
    for f in me.polygons:
        z=f.center.z; f.use_smooth=True
        if snow and z>snow*h+3*noise.noise(f.center*.35): f.material_index=1
        elif z<h*.16: f.material_index=2
def balloon(r,x,y,z,q,a,b):
    e=root(x,y,s=q); e.location.z=z; e.parent=r; P=[(0,22)]+[(16*math.sin(t),6+16*math.cos(t)) for t in [i/14*2.05 for i in range(1,15)]]+[(9,-7),(5,-13),(3.6,-15)]
    lathe(P,[a,b],e); box((0,0,-24),(6,6,5),m('#a8653a',.7),e,.8)
    for sx in(-1,1):
        for sy in(-1,1): tube([(sx*3.4,sy*3.4,-15),(sx*2.6,sy*2.6,-22)],.28,WD,e)
def M_kule(r):
    base(r); lathe([(13,-2),(12.4,38),(14.6,40),(15.2,42),(15.2,45),(12,45.2),(12,54),(14,54.5),(14.4,56)],ST,r); cyl((0,0,66),14.6,21,m('#3f7fc0',.4),r,bevel=.4,r2=.5); ball((0,0,78),1.6,GO,r)
    for z in (8,20,32):
        for a in (-55,-18,20,58): t=math.radians(a-90); box((12.6*math.cos(t),12.6*math.sin(t),z),(3,1.4,5),DK,r,.4,(0,0,a))
    for a in (-60,-30,0,30,60): t=math.radians(a-90); box((11.9*math.cos(t),11.9*math.sin(t),50),(2.8,1.4,5),DK,r,.4,(0,0,a))
    house(r,-26,-8,14,11,10); house(r,25,4,13,11,12,m('#ff8a3c')); tree(r,24,-18,.8); tree(r,-20,14,.9)
def M_kubbe(r):
    base(r); W=m('#f4e8d2',.6); G=m('#7f9fb8',.35); box((0,2,7),(46,38,18),W,r); box((0,2,18),(32,28,8),W,r); dome(r,0,2,21,15,G,.85)
    for x,y in ((-17,-12),(17,-12),(-17,16),(17,16)): dome(r,x,y,15,6,G,.8)
    for x,y in ((-28,-14),(28,-14)): lathe([(3.4,-2),(2.6,8),(2.5,34),(4,35),(4,37.5),(2.2,38),(2.1,48)],W,r,(x,y,0),24); cyl((x,y,54),2.6,12,G,r,bevel=0,r2=.2)
    for x in (-15,0,15): window(r,x,-17.2,5,6,11,m('#8a6a49'))
    tree(r,0,-31,.55); tree(r,-14,-31,.45); tree(r,14,-31,.45)
def M_sutun(r):
    base(r); W=m('#f3e3c3',.6); box((0,4,-.5),(62,34,4),W,r); box((0,4,3),(56,29,4),W,r)
    for i,x in enumerate((-23,-11.5,0,11.5,23)):
        h=36 if i<4 else 19; lathe([(4,5),(3.4,7),(3.1,5+h-3),(4.3,5+h)],W,r,(x,-6,0),24); 
        if i<4: lathe([(4,5),(3.4,7),(3.1,38),(4.3,41)],W,r,(x,14,0),24)
    box((-5.7,4,43.6),(44,29,5),W,r); plate([[(-28,0),(17,0),(-5.5,11)]],W,r,0,28,.6).rotation_euler=(math.radians(90),0,0)
    r.children[-1].location=(0,18-14,46); cyl((30,-20,1),3.6,12,W,r,(0,90,30)); tree(r,-34,-14,.6); tree(r,33,12,.75)
def M_ev(r):
    base(r); box((0,0,7),(34,27,18),WH,r); box((0,-1,23),(42,34,15),WH,r); cone4((0,-1,30.5),50,42,15,RD,r)
    for x in (-20.6,-7,7,20.6): box((x,-18.2,23),(1.6,1,15),WD,r,.3)
    for z in (16,30): box((0,-18.2,z),(43,1.2,1.8),WD,r,.3)
    for x in (-14,0,14): window(r,x,-18.4,23,6,8)
    for x in (-10,10): window(r,x,-13.7,8,6,8)
    box((0,-13.8,4),(6,1.4,12),WD,r,.3); tree(r,-31,-8,.9); tree(r,31,2,.8); tree(r,28,-20,.5)
def M_dag(r):
    base(r); rock(r,-6,6,34,62,'#7f8fae',.52,3); rock(r,20,-4,22,34,'#8796b2',.66,9)
    for x,y,q in ((-28,-14,.8),(-18,-22,.95),(-4,-26,.8),(9,-27,.95),(24,-22,.75)): pine(r,x,y,q)
def M_traverten(r):
    base(r); W=m('#ffffff',.4)
    for i,(x,y,R,z) in enumerate(((0,10,31,2),(-9,2,26,8),(6,8,22,14),(-6,12,17,20),(4,14,12,26))): lathe([(R-5,z-9),(R,z-1),(R+.6,z),(R-.8,z+1.2),(R-1.8,z+.4),(R-2,z-2)],W,r,(x,y,0)); cyl((x,y,z-.3),R-1.6,1.4,mat('#4fd4ea',.06,0,.9),r,bevel=0)
    for x,y,R in ((-22,-22,9),(2,-26,11),(23,-17,9)): lathe([(R-2,-4),(R,1),(R-.8,2),(R-1.6,1)],W,r,(x,y,0),32); cyl((x,y,.8),R-1.4,1.2,mat('#4fd4ea',.06,0,.9),r,bevel=0)
    pine(r,33,8,.8); pine(r,-34,6,.7)
def M_cam(r):
    base(r); L=m('#a8683c',.7); box((4,-6,6),(24,18,16),L,r,1); cone4((4,-6,14),32,26,14,m('#c9563a'),r); box((4,-15.3,3),(5,1,10),DK,r,.3); window(r,-3,-15.3,8,4,5,m('#ffe08a')); window(r,11,-15.3,8,4,5,m('#ffe08a')); cyl((10,-2,24),1.6,10,m('#8c8f98'),r)
    for x,y,q in ((-26,-10,1.15),(-18,10,1.3),(0,20,1.35),(20,16,1.3),(30,-2,1.1),(-31,6,.9),(-22,-24,.7),(26,-20,.75)): pine(r,x,y,q)
def M_koy(r):
    base(r,WA); ball((-16,12,-6),26,m('#ffe3a4',.9),r,(1.1,.8,.42)); ball((-20,17,-3),22,GR,r,(1,.75,.6)); boat(r,14,-14,-1,1.25); house(r,-22,12,10,8,8,z=8); tree(r,-8,18,.8,6); tree(r,-31,14,.7,4)
    for x,y in ((26,10),(-6,-26)): torus((x,y,-1.6),4,.4,WH,r,scale=(1.6,.6,1))
def M_selale(r):
    base(r); c='#8b8478'
    for x,q,h,sd in ((-22,22,52,1),(22,22,50,6)): rock(r,x,10,q+4,h,c,None,sd)
    box((0,14,16),(26,16,38),m(c,.85),r,3); w=mat('#d8f7ff',.1,0,.6)
    for i in range(7): x=-8+i*2.7; tube([(x,8,36),(x,5,33),(x,4,18),(x,3,0)],1.7,w if i%2 else mat('#8fe6fa',.1,0,.6),r)
    cyl((0,-12,-1.6),21,2,WA,r,bevel=.6)
    for i in range(9): ball((-12+i*3,0+(i%2)*2,0),3.2,WH,r)
    pine(r,-32,-8,.8); pine(r,31,-10,.85); tree(r,20,16,.7,30); tree(r,-20,16,.7,32)
def M_baca(r):
    base(r,m('#e9c48f',.9)); 
    for x,y,q in ((-15,4,1),(10,8,1.25),(24,-10,.75),(-30,-10,.6)): e=root(x,y,s=q); e.parent=r; lathe([(13,-3),(11,6),(8,20),(5,32),(3.6,37)],m('#f2cf9c',.85),e,n=32); lathe([(0,51),(4,47),(8.4,40),(9,37),(6,35.6),(0,35.4)],m('#a8704a',.85),e,n=32); window(e,0,-10.4,10,4,6)
    tree(r,-6,-26,.5); tree(r,34,8,.5)
def M_balon(r):
    base(r,m('#e9c48f',.9)); 
    for x,y,q in ((-26,4,.6),(28,2,.7)): e=root(x,y,s=q); e.parent=r; lathe([(13,-3),(8,20),(4,34)],m('#f2cf9c',.85),e,n=32); lathe([(0,48),(8,39),(8.6,36),(0,33)],m('#a8704a',.85),e,n=32)
    balloon(r,-8,-4,46,1.3,RD,m('#ffd24a')); balloon(r,25,-8,56,.66,BL,WH)
def M_lale(r):
    base(r)
    for i,(x,y,c) in enumerate(((-20,-6,'#f0384c'),(-8,-14,'#ffc02e'),(5,-6,'#f0384c'),(17,-14,'#ff6f9c'),(26,0,'#ffc02e'),(-14,8,'#ff6f9c'),(12,9,'#f0384c'))):
        h=26+(i*7)%13; tube([(x,y,-2),(x+1,y,h)],1.1,m('#3f9b3d'),r); f=m(c,.4)
        for a in range(6): t=a*math.pi/3; ball((x+1+3.2*math.cos(t),y+3.2*math.sin(t),h+6),4.2,f,r,(.8,.8,2),(0,0,0))
        for q in (-1,1): ball((x+q*4,y,h*.38),6,m('#4fae46'),r,(.28,.5,1.6),(0,q*24,0))
def M_kilim(r):
    base(r); e=root(0,-2,0,0,-14); e.parent=r; box((0,0,0),(58,38,2.4),m('#c8313c',.9),e,.6)
    for q,c in ((.84,'#12365e'),(.74,'#f4d9a0'),(.64,'#c8313c')): box((0,0,1+(.84-q)*2),(58*q,38*q-2,1.4),m(c,.9),e,.2)
    for x in (-13,0,13): plate([[(x-6,0),(x,-9),(x+6,0),(x,9)]],m('#ffc42e',.9),e,2.4,.8,.2); plate([[(x-3,0),(x,-4.6),(x+3,0),(x,4.6)]],m('#19a5a0',.9),e,3,.8,.2)
    for sx in (-1,1):
        for y in range(-17,18,3): tube([(sx*29,y,.4),(sx*32.5,y,-.6)],.6,WH,e)
    cyl((0,24,6),7,40,m('#19a5a0',.9),e,(0,90,0)); cyl((0,24,6),7.4,8,m('#ffc42e',.9),e,(0,90,0))
def M_davul(r):
    base(r); e=root(0,2,-90+16,0,24); e.location.z=20; e.parent=r; cyl((0,0,0),20,20,m('#b5532c',.5),e); 
    for z in (-10.5,10.5): cyl((0,0,z),20.6,2.4,m('#7a3a1c'),e); cyl((0,0,z*1.12),18.6,1.6,m('#fff0d2',.6),e,bevel=.3)
    for i in range(16):
        a=i*math.pi/8; b=a+math.pi/16; tube([(20.8*math.cos(a),20.8*math.sin(a),-9.5),(20.8*math.cos(b),20.8*math.sin(b),9.5)],.55,WH,e)
    tube([(-34,-22,1),(-4,-28,1)],1.6,WD,r); ball((-3,-28,1),3.4,m('#fff0d2'),r); lathe([(1.6,0),(1.8,20),(3,28),(6,33)],GO,r,(8,-27,1)).rotation_euler=(math.radians(82),0,math.radians(66))
def M_cay(r):
    base(r); lathe([(0,0),(19,0),(23,3),(22,3.6),(12,2)],WH,r,(0,0,-1)); lathe([(20,2.7),(22.6,3.9),(22,4)],RD,r,(0,0,-1)); lathe([(0,3),(8,3),(9.4,6),(9.6,14),(7.6,22),(7.4,26),(9.4,36),(10.6,43)],mat('#ffffff',.02,0,1,alpha=.13),r); lathe([(0,3.6),(7.6,3.8),(8.8,7),(9,14),(7,22),(6.9,26),(8.6,36),(0,36.2)],mat('#b5300a',.2,0,.5,.25),r); torus((0,0,43),10.5,.6,GO,r)
    for x,y in ((15,-9),(20,-3)): box((x,y,5),(5,5,5),WH,r,1,(0,0,20))
    tree(r,-32,10,.55); tree(r,33,12,.55)
def M_cezve(r):
    base(r); c=mat('#d9793a',.22,.75,.5); lathe([(0,0),(14,0),(15,3),(14,14),(9.6,22),(12.6,28),(11.6,28),(8.4,21)],c,r,(-8,4,0)); cyl((-8,4,22),8.6,1.4,m('#4a2815'),r,bevel=0); tube([(2,4,22),(14,4,27),(33,4,34)],1.9,WD,r); lathe([(0,0),(9,0),(12,1.6)],WH,r,(18,-19,-1.4)); lathe([(0,1),(5,1),(7,5),(7.6,12),(6.8,12),(6,4)],WH,r,(18,-19,-1)); cyl((18,-19,9),6.6,1,m('#4a2815'),r,bevel=0); torus((25.5,-19,7),3,.9,WH,r,(90,0,0)); torus((18,-19,8),7,.7,BL,r)
def M_cini(r):
    base(r); e=root(0,6,62,0,0); e.location.z=28; e.parent=r; lathe([(0,0),(22,0),(30,4),(31,5),(29.6,5.6),(20,2.4),(0,2.4)],WH,e); torus((0,0,4.6),26,1.1,BL,e)
    for i in range(8):
        a=i*math.pi/4; ball((13*math.cos(a),13*math.sin(a),2.6),5.4,BL if i%2 else m('#19b5b0'),e,(1,.5,.18),(0,0,math.degrees(a))); ball((24*math.cos(a+.39),24*math.sin(a+.39),4),2,RD,e,(1,1,.4))
    ball((0,0,2.8),5,RD,e,(1,1,.3)); ball((0,0,4),2.2,GO,e,(1,1,.4)); box((0,17,10),(30,3,26),WD,r,1,(-20,0,0))
def M_baklava(r):
    base(r); lathe([(0,0),(33,0),(37,6),(36,6.6),(32,2)],mat('#c9ced8',.25,.8,.4),r,(0,0,-1)); 
    for i in range(-3,4):
        for j in range(-3,4):
            x,y=(i-j)*7.2,(i+j)*4.9
            if math.hypot(x,y*1.05)<27: plate([[(x-6.6,y),(x,y-4.5),(x+6.6,y),(x,y+4.5)]],m('#e8a23c',.35,0,.5),r,1,7,.9); ball((x,y,8.4),1.7,m('#6fae3a'),r,(1,1,.6))
def M_kizkulesi(r):
    base(r,WA); ball((0,2,-5),20,m('#a99b86',.9),r,(1.25,1,.42)); box((-4,2,7),(26,18,12),WH,r); cone4((-4,2,13),30,22,7,RD,r); box((6,2,16),(12,12,28),WH,r); box((6,2,31),(15,15,2.4),ST,r,.4); box((6,2,36),(9,9,9),WH,r); cyl((6,2,46),7,13,m('#6c7f92',.4),r,bevel=.3,r2=.4); flag(r,6,2,56)
    for x in (-13,-5): window(r,x,-7.2,7,3.4,5)
    for z in (10,19,26): window(r,6,-4.2,z,3,4)
    boat(r,-28,-22,-1,.7)
def M_kopru(r):
    base(r,WA); c=m('#d8452f',.4); 
    for x in (-24,24):
        for y in (-5,5): box((x,y,22),(4,3,50),c,r,.6)
        for z in (22,34,46): box((x,0,z),(4,12,2.6),c,r,.4)
    box((0,0,13),(84,11,3),m('#f2f4f7',.5),r,.6); box((0,0,14.8),(84,7,.8),m('#5b6472'),r,.2)
    for y in (-5,5):
        P=[(-42,y,16)]+[(x,y,47-0) if abs(x)==24 else (x,y,18+29*(x/24)**2 if abs(x)<24 else 47-31*(abs(x)-24)/18) for x in range(-41,42)]+[(42,y,16)]; tube(P,.7,c,r)
        for x in range(-20,21,4): tube([(x,y,14),(x,y,18+29*(x/24)**2)],.25,WH,r)
    ball((-40,8,-6),13,GR,r,(1,1,.7)); ball((40,8,-6),13,GR,r,(1,1,.7)); boat(r,4,-20,-1,.75)
def M_beyaz(r):
    base(r,m('#d9b98a',.9)); 
    for x,y,w,h in ((-20,2,20,16),(2,10,22,26),(22,0,18,18),(-6,-14,20,11),(16,-18,16,9)): box((x,y,h/2-2),(w,w*.8,h),WH,r,1.6); window(r,x-w*.2,y-w*.4-.1,h*.55,3.4,5,BL); box((x+w*.2,y-w*.4-.2,h*.22),(4,1,h*.44),BL,r,.4)
    dome(r,2,10,24,9.6,BL,.9); dome(r,-20,2,14,7.4,BL,.85); 
    for x,y in ((-30,-14),(30,-14),(4,-26)): ball((x,y,1),4.4,m('#e23c8c',.8),r); ball((x+3,y,2.4),3.2,m('#f266a8',.8),r)
def M_zeytin(r):
    base(r); tube([(0,0,-3),(-2,0,8),(2,0,15),(-1,0,22)],4,m('#8b6b4c',.9),r); tube([(1,0,13),(11,0,24)],2.4,m('#8b6b4c',.9),r); tube([(-1,0,14),(-12,0,25)],2.4,m('#8b6b4c',.9),r); g=[m(c,.85) for c in ('#8fae6b','#7a9c5a','#a4bf80')]
    R=random.Random(3)
    for i in range(26): a=R.uniform(0,6.3); q=R.uniform(0,19); ball((q*math.cos(a)*1.15,q*math.sin(a)*.8,34+R.uniform(-9,11)-q*.35),R.uniform(6,9.5),g[i%3],r)
    for i in range(16): a=R.uniform(3.3,6.1); ball((23*math.cos(a),17*math.sin(a),30+R.uniform(-8,12)),1.9,m('#3b4a22',.3),r)
    lathe([(0,0),(6,0),(8,5),(7,13),(4,16),(5.4,18)],m('#c8713f',.7),r,(26,-20,-2),24)
def M_amfora(r):
    base(r); c=m('#d9763f',.5); lathe([(0,-2),(8,-2),(9,1),(6.4,3),(14,14),(18.4,27),(17,37),(9,45),(7,49),(7,56),(10.4,59),(9,60),(5.6,57)],c,r,(-3,2,0)); lathe([(17.9,24),(18.9,27),(18.5,32),(17.8,34)],m('#12365e'),r,(-3,2,0))
    for q in (-1,1): tube([(-3+q*7.4,2,56),(-3+q*15,2,55),(-3+q*18,2,48),(-3+q*15.6,2,38)],1.8,c,r)
    for i in range(16): a=i*math.pi/8; box((-3+18.9*math.cos(a),2+18.9*math.sin(a),29.4),(1.2,3.4,2.2),m('#ffd9ae'),r,.2,(0,0,math.degrees(a)))
    lathe([(0,0),(5,0),(9,8),(7.6,15),(4,19),(6,22)],c,r,(24,-14,-2),32); tree(r,30,14,.55)
def M_degirmen(r):
    base(r); lathe([(13,-2),(11,30),(0,30.2)],WH,r); cyl((0,0,37),13,15,m('#a8683c',.8),r,bevel=.4,r2=.6); box((0,-13,4),(6,1.4,12),BL,r,.4); window(r,0,-12.2,20,4,5,BL); e=root(0,-15,90,0,18); e.location.z=31; e.parent=r; cyl((0,0,0),2.2,6,WD,e)
    for i in range(8):
        a=i*math.pi/4; x,y=math.cos(a),math.sin(a); tube([(0,0,1),(24*x,24*y,1)],.7,WD,e)
        if i%2==0: b=a+.5; plate([[(8*x,8*y),(23*x,23*y),(20*math.cos(b),20*math.sin(b))]],WH,e,1,.6,.15)
    house(r,26,8,13,11,10,BL); tree(r,-28,2,.7); ball((-24,-20,0),4,m('#e23c8c',.8),r)
def M_agac1(r): pine(r,0,0,2.2,-22)
def M_agac2(r): tree(r,0,0,2.5,-22)
def M_agac3(r):
    P=[(6*math.sin(t*1.6),0,-22+50*t) for t in [i/12 for i in range(13)]]; tube(P,2.4,m('#a9774a',.8),r); x=P[-1][0]
    for i in range(9):
        a=i*2*math.pi/9; Q=[(x+u*24*math.cos(a),u*24*math.sin(a),29+9*u-20*u*u) for u in [k/8 for k in range(9)]]
        for (p,q),w in zip(zip(Q,Q[1:]),(2.4,3.6,4,4,3.6,3,2.2,1.2)): ball([(p[k]+q[k])/2 for k in range(3)],w,m('#43b14a' if i%2 else '#2f9a44',.7),r,(1.1,1.1,.4))
def peak(r,sd,h,c,snow,q=40,n=90):
    V=[];F=[]
    for i in range(n+1):
        for j in range(n+1):
            u,v=i/n*2-1,j/n*2-1; p=Vector((u*1.5+sd,v*1.5,sd*.7)); d=math.hypot(u,v)*(1+.35*noise.noise(p*1.3)); rg=1-abs(noise.noise(p*1.9))*1.5; a=max(0,1-d); V.append((u*q,v*q*.8,-24+h*(a**1.25)*(.62+.55*rg)+a*7*noise.fractal(p*3.2,1,2,4)))
    for i in range(n):
        for j in range(n):
            a=i*(n+1)+j; f=(a,a+n+1,a+n+2,a+1)
            if max(V[k][2] for k in f)>-23: F.append(f)
    me=bpy.data.meshes.new('t'); me.from_pydata(V,[],F); o=link(bpy.data.objects.new('t',me),r,m(c,.9)); me.materials.append(m('#ffffff',.5)); me.materials.append(m('#7fae58',.9))
    for f in me.polygons:
        z=f.center.z+24; f.use_smooth=True; g=6*noise.noise(f.center*.22)
        if snow and z+g>snow*h: f.material_index=1
        elif z+g*.6<h*.17: f.material_index=2
def M_tepe1(r): peak(r,1.3,76,'#8f8b98',.5)
def M_tepe2(r): peak(r,4.1,66,'#978a86',.56)
def M_tepe3(r): peak(r,7.7,84,'#8791a6',.42)
def M_tepe4(r): peak(r,2.6,48,'#a58d6c',0)
def M_tepe5(r): peak(r,9.4,54,'#b0946e',0)
def M_agac4(r): pine(r,0,0,2.2,-22,'#dff0f6')
sa,ca=math.sin(A),math.cos(A)
for i,k in enumerate(K):
    X,Y=(i%COL-(COL-1)/2)*C,((ROW-1)/2-i//COL)*C-27; r=root(X,-Y*sa*0,rz=-20 if k in('ev','kubbe','cam','kizkulesi','beyaz','kopru','sutun') else 0,s=.98 if not k[:4] in('agac','tepe') else 1); r.location=(X,Y*sa,Y*ca)
    if k[:4] in('agac','tepe'): r.location=(X,(Y+27)*sa,(Y+27)*ca)
    globals()['M_'+k](r)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; b=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND'); b.inputs[0].default_value=lin('#c3d6ea'); b.inputs[1].default_value=.85; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=-.05
l=bpy.data.lights.new('s','SUN'); l.energy=5; l.angle=math.radians(1.4); l.color=(1,.89,.72); o=bpy.data.objects.new('s',l); s.collection.objects.link(o); o.rotation_euler=Vector((-.5,-.75,.95)).to_track_quat('Z','Y').to_euler()
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=max(COL,ROW)*C; c.clip_end=5000; o=bpy.data.objects.new('c',c); s.collection.objects.link(o); o.location=(0,-1500*ca,1500*sa); o.rotation_euler=(math.pi/2-A,0,0); s.camera=o
s.render.filepath=OUT; bpy.ops.render.render(write_still=True)
