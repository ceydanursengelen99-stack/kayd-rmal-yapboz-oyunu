# V4 sayfası: python marka.py sayfa <çıktı.png> [örnek]  → 6×3 hücre, 240 piksel (js/cizim.js içindeki MK listesiyle aynı sıra)
#             python marka.py canli <çıktı.png> → haritada gezinen balon, vapur, yelkenli, bulut, martı
#             python marka.py dik|yatay <çıktı.png>      → elektrik mavisi–mor zemin, mercan ve turkuaz kıvrımlar
import sys,os,random; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import ortak; ortak.DOGAL=1.02
from ortak import *
K,OUT=sys.argv[1],sys.argv[2]; SM=int(sys.argv[3]) if len(sys.argv)>3 else 64
def rr(w,h,q):
    p=[]
    for sx,sy,a in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(9): t=math.radians(a+i*11.25); p.append((sx*(w/2-q)+math.cos(t)*q,sy*(h/2-q)+math.sin(t)*q))
    return p
if K in('dik','yatay'):
    W,H=(1080,1920) if K=='dik' else (1920,1200); s=reset(W,H,SM,False); w=W/3; h=H/3
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,0,-60)); o=bpy.context.object; o.scale=(w*1.3,h*1.3,1); m=bpy.data.materials.new('b'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links.new; N.clear(); out=N.new('ShaderNodeOutputMaterial'); em=N.new('ShaderNodeEmission'); L(em.outputs[0],out.inputs[0])
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(-.5,-.55,0); L(tc.outputs['Generated'],mp.inputs[0]); g=N.new('ShaderNodeTexGradient'); g.gradient_type='SPHERICAL'; L(mp.outputs[0],g.inputs[0]); r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e.new(.5); 
    for x,(p,c) in zip(e,((.26,'#4a12e4'),(.56,'#1f3cf8'),(1,'#1f8bff'))): x.position=p; x.color=lin(c)
    L(g.outputs[0],r.inputs[0]); L(r.outputs[0],em.inputs[0]); em.inputs[1].default_value=1; o.data.materials.append(m)
    co,co2,tq,tq2,bl=mat('#ff477e',.3,0,.6,.25),mat('#ff6d9a',.3,0,.6,.25),mat('#00d5ee',.3,0,.6,.22),mat('#3df0fa',.3,0,.6,.25),mat('#3a55ff',.35,0,.5,.3)
    def arc(cx,cy,R0,R1,a0,a1,m,z,tw=0):      # ucu incelen kıvrım şerit
        n=60; A=[];B=[]
        for i in range(n+1):
            t=i/n; a=math.radians(a0+(a1-a0)*t); k=math.sin(math.pi*min(1,max(0,t*.92+.08)))**.7; rm=(R0+R1)/2+tw*t; d=(R1-R0)/2*k; A.append((cx+(rm+d)*math.cos(a),cy+(rm+d)*math.sin(a))); B.append((cx+(rm-d)*math.cos(a),cy+(rm-d)*math.sin(a)))
        plate([A+B[::-1]],m,None,z,9,3.4,0)
    X,Y=w/2,h/2; q=min(1,w/360) if K=='dik' else 1.35
    # köşelerden akan enerji kıvrımları: sol üst mercan, sağ üst turkuaz, sol alt turkuaz, sağ alt mercan
    arc(-X-60*q,Y+88*q,150*q,206*q,-8,-100,co,-20,-26*q); arc(-X-60*q,Y+88*q,212*q,226*q,-2,-88,tq,-30,-30*q); arc(-X-60*q,Y+88*q,120*q,142*q,-16,-100,co2,-10,-14*q)
    arc(X+74*q,Y+60*q,128*q,172*q,186,280,tq,-20,30*q); arc(X+74*q,Y+60*q,178*q,190*q,192,284,co,-30,34*q)
    arc(X+70*q,-Y-96*q,168*q,232*q,170,84,co,-20,-20*q); arc(X+70*q,-Y-96*q,240*q,254*q,166,92,tq,-30,-24*q); arc(X+70*q,-Y-96*q,132*q,158*q,172,84,co2,-10,-10*q)
    arc(-X-80*q,-Y-70*q,150*q,200*q,2,94,tq,-20,20*q); arc(-X-80*q,-Y-70*q,206*q,218*q,6,90,co,-30,24*q); arc(-X-80*q,-Y-70*q,122*q,142*q,0,94,tq2,-10,16*q)
    R=random.Random(7)
    for i in range(18):
        x,y=R.uniform(-X,X),R.uniform(-Y,Y); z=R.uniform(4,9.5)*q
        if abs(x)<X*.62 and abs(y)<Y*.74: continue
        box((x,y,0),(z,z,z*.6),[co,tq2,mat('#ffd325',.3,0,.6,.25)][i%3],None,z*.2,(R.uniform(-30,30),R.uniform(-30,30),R.uniform(0,90)))
    world('#ffffff','#8a7bff',.5); sun((-.4,.7,.8),2.1,12); ortho(max(w,h)); render(OUT); sys.exit()
COL,ROW,CELL=6,(1 if K=='canli' else 3),80; s=reset(1440,240*ROW,SM); W=mat('#ffffff',.22,0,.8,.06); LB=mat('#9fc4ff',.3,0,.5); CR=mat('#ff477e',.3,0,.6); GO=mat('#ffc726',.2,.65,.5); NV=mat('#14215d',.35,0,.5)
def wplane(r):
    S=lambda P:[P]
    plate(S([(0,31),(4,25),(5,10),(29,-6),(29,-12),(5,-5),(3.6,-19),(11,-25),(11,-29),(0,-26),(-11,-29),(-11,-25),(-3.6,-19),(-5,-5),(-29,-12),(-29,-6),(-5,10),(-4,25)]),W,r,0,8,2.6,-.6)
    ball((0,2,6),1,W,r,(5.4,27,5)); 
    for i in range(2): box((0,20-i*5,10),(4.4-i*.2,1.6,2),LB,r,.6)
def winf(r):
    P=[]
    for i in range(140): t=i/140*2*math.pi; d=1+math.sin(t)**2; P.append((30*math.cos(t)/d,36*math.sin(t)*math.cos(t)/d,4*math.sin(t)))
    tube(P,6.6,W,r,0,True)
def wcal(r):
    plate([rr(52,48,8)],W,r,0,10,3).location.y=-2; plate([rr(44,3.4,1.6)],LB,r,8.6,2.4,.5).location.y=9
    for x in(-13,13): cyl((x,22,7),3,13,W,r,(90,0,0),1.2)
    for i in range(3):
        for j in range(4):
            if (i,j)!=(2,3): box((-15+j*10,1-i*9,10),(6,5.4,2.4),LB if (i,j)!=(1,1) else CR,r,.9)
def wtrophy(r):
    P=[(0,-1),(5,-1),(11,6),(14.5,15),(15.5,26),(17,27),(17,29.4),(13.6,29.4),(12.6,16),(8,7),(0,4)]; n=56
    V=[(q*math.cos(i*2*math.pi/n),z,q*math.sin(i*2*math.pi/n)) for q,z in P for i in range(n)]; Fc=[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(len(P)-1) for i in range(n)]; me=bpy.data.meshes.new('c'); me.from_pydata(V,[],Fc); [setattr(f,'use_smooth',True) for f in me.polygons]; link(bpy.data.objects.new('c',me),r,W)
    for q in(-1,1): tube([(q*(15+8*math.sin(t)),25-15*(t/math.pi),0) for t in [i/16*math.pi for i in range(17)]],2.1,W,r)
    cyl((0,-6,0),3.4,11,W,r,(90,0,0)); box((0,-14,0),(18,7,14),W,r,2); plate([[(math.cos(math.radians(90+i*36))*(7 if i%2==0 else 3.2),17+math.sin(math.radians(90+i*36))*(7 if i%2==0 else 3.2)) for i in range(10)]],mat('#c9b4ff',.3),r,14,3,.7)
    for q in(-1,1):
        for i in range(6): a=math.radians(250-i*24) if q<0 else math.radians(-70+i*24); ball((30*math.cos(a),1+27*math.sin(a),0),1,W,r,(3.4,7.4,2.4),(0,0,math.degrees(a)+(-24 if q>0 else 24)))
def wlotus(r):
    for z,L_,A_,wd in ((0,27,(-74,-38,0,38,74),9),(6,22,(-52,-18,18,52),8.4),(11,17,(-26,0,26),7.4)):
        for a in A_:
            t=math.radians(90-a); P=[]
            for i in range(21): u=i/20; P.append((wd*math.sin(math.pi*u**.8)*(1-.2*u),L_*u))
            P+= [(-x,y) for x,y in P[-2:0:-1]]; o=plate([P],W if z!=6 else mat('#e2f8dc',.25,0,.7),r,z,5,2,-.2); o.location.y=-14; o.rotation_euler=(math.radians(-8),0,math.radians(-a))
    ball((0,-17,4),1,mat('#dff5d6',.3),r,(25,4.6,8))
def burst(r):
    n=14
    for k,(m,z,q) in enumerate(((mat('#c41f55',.4),-5,1.05),(CR,0,1))): plate([[(math.cos(math.radians(i*180/n))*(34.5 if i%2==0 else 25)*q*(1.05 if i%4==0 else 1),(math.sin(math.radians(i*180/n))*(34 if i%2==0 else 25)*q-(3 if k==0 else 0))) for i in range(2*n)]],m,r,z,8,2.2,-.6)
    plate([[(math.cos(math.radians(i*180/n))*(27 if i%2==0 else 20),math.sin(math.radians(i*180/n))*(25 if i%2==0 else 19)) for i in range(2*n)]],mat('#ff6d98',.3,0,.6),r,7,3,.9)
def grid(n,c1,c2,base):
    def f(r):
        r.rotation_euler=(math.radians(24),math.radians(-5),0); plate([rr(66,66,5)],mat(base,.3,0,.6),r,-3,7,1.4); a=59/n; q=random.Random(n)
        for i in range(n):
            for j in range(n): box((-29.5+a*(i+.5),-29.5+a*(j+.5),5),(a*.955,a*.955,3.4),mat(c1 if (i+j)%2 else c2,.24,0,.8),r,a*.05)
    return f
def chest(op):
    def f(r):
        r.rotation_euler=(math.radians(24),math.radians(-24),0); b,b2=mat('#1f5cf0',.25,.1,.7),mat('#1646c8',.3,.1,.6); g=GO; box((0,-11,0),(52,26,34),b,r,3)
        for x in(-19,19): box((x,-11,0),(8,28,36.6),g,r,1.4)
        box((0,-22,0),(54,4.6,36.6),g,r,1.4); box((0,.4,0),(55,5,37),g,r,1.6)
        lid=root(0,2.5,-64 if op else 0); lid.location.z=-16 if op else 0; lid.parent=r; off=16 if op else 0
        def half(rad,l,m,x=0):
            me=bpy.data.meshes.new('h'); n=28; V0=[];F=[]
            for xx in(x-l/2,x+l/2): V0+=[(xx,rad*.9*math.sin(i*math.pi/n),rad*math.cos(i*math.pi/n)+off) for i in range(n+1)]
            for i in range(n): F.append((i,i+1,i+n+2,i+n+1))
            F+=[tuple(range(n+1)),tuple(range(2*n+1,n,-1)),(0,n,2*n+1,n+1)]; me.from_pydata(V0,[],F); o=link(bpy.data.objects.new('h',me),lid,m); q=o.modifiers.new('b','BEVEL'); q.width=1.1; q.segments=4; q.limit_method='ANGLE'
        half(17,51,b2); [half(18.4,8,g,x) for x in(-19,19)]; half(18,3,g,-25); half(18,3,g,25)
        if op:
            for i in range(30): a=i*2.4; q=21*math.sqrt((i%15)/15); cyl((q*math.cos(a)*1.02,4+(i%4)*1.8+(6-q*.25),q*math.sin(a)*.6),5,2,g,r,(70+i*17%50,i*31%60,0),.5)
            ball((-9,14,5),5.6,mat('#00e5f5',.1,0,1),r); ball((10,13,7),5,CR,r)
        else:
            box((0,-2,18.6),(14,15,4.6),g,r,2); ball((0,-.6,21),2.6,NV,r,(1,1,.5)); box((0,-4.4,21),(2.6,5,1.4),NV,r,.5)
    return f
def ring(r):
    r.rotation_euler=(math.radians(10),0,0); torus((0,0,0),32.6,3.6,GO,r); torus((0,0,1.6),29.6,1.2,mat('#fff0b8',.2,.5,.5),r); torus((0,0,-1),36,1,mat('#c98200',.3,.6,.4),r)
def lock(r):
    b=mat('#1d3fc4',.25,0,.8); tube([(-9,2,0),(-9,12,0)]+[(-9*math.cos(t),12+9*math.sin(t),0) for t in [i/16*math.pi for i in range(17)]]+[(9,2,0)],3.4,mat('#dfeaff',.2,.5,.5),r); plate([rr(34,28,7)],b,r,-6,13,3.6).location.y=-9; ball((0,-7,7.6),4,GO,r,(1,1,.5)); box((0,-13,7.4),(3.6,8,3),GO,r,.9)
T=[wplane,winf,wcal,wtrophy,wlotus,burst]+[grid(n,'#ff5a8a','#ff3f74','#b01a4c') for n in(3,4,5,6)]+[chest(False),chest(True)]+[grid(n,'#e6f3ff','#c9e2ff','#6f94e6') for n in(3,4,5,6)]+[ring,lock]
def balloon(a,b):
    def f(r):
        P=[(0,30)]+[(23*math.sin(t),7+23*math.cos(t)) for t in [i/16*2.1 for i in range(1,17)]]+[(13,-13),(7,-20),(5,-22)]; n=64
        V=[(q*math.cos(i*2*math.pi/n),z,q*math.sin(i*2*math.pi/n)) for q,z in P for i in range(n)]; Fc=[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(len(P)-1) for i in range(n)]
        me=bpy.data.meshes.new('b'); me.from_pydata(V,[],Fc); o=link(bpy.data.objects.new('b',me),r); [me.materials.append(mat(c,.35,0,.4)) for c in (a,b)]
        for g in me.polygons: g.use_smooth=True; g.material_index=((g.index%n)//8)%2
        for x in(-4,4): tube([(x,-21,3),(x*.8,-29,3)],.4,mat('#6b4326'),r)
        box((0,-32,0),(10,7,9),mat('#a8653a',.7),r,1.4); box((0,-28.8,0),(11,1.6,10),mat('#ffd325'),r,.6)
    return f
def ferry(r):
    H=mat('#1744f5',.3); w=mat('#ffffff',.3)
    plate([[(-34,-4),(34,-4),(29,-14),(-29,-14)]],H,r,-9,18,3); plate([[(-34,-1),(34,-1),(33,-5),(-33,-5)]],mat('#ff477e'),r,-9.6,19.2,1); box((0,3,0),(52,9,15),w,r,2); box((-2,11,0),(38,7,12),w,r,2)
    for i in range(7): box((-20+i*6.6,3.6,7.8),(4,3.6,1),mat('#2a4a8a',.15),r,.4)
    for i in range(5): box((-15+i*6.6,11.4,6.2),(4,3,1),mat('#2a4a8a',.15),r,.4)
    cyl((4,19,0),4,12,mat('#ffd325'),r,(90,0,0),.6); cyl((4,24,0),4.3,3,mat('#14215d'),r,(90,0,0),.6)
    for i in range(7): ball((-32+i*10,-15,6),4.4,mat('#ffffff',.5,0,0,.2),r,(1.3,.42,1))
def sail(r):
    plate([[(-24,-12),(26,-12),(17,-22),(-18,-22)]],mat('#ffffff',.3),r,-6,12,3); box((0,-12.4,0),(49,1.8,12.6),mat('#00e5f5'),r,.7); tube([(1,-12,0),(1,31,0)],1.1,mat('#8a5630'),r)
    plate([[(4,29),(4,-7),(25,-7)]],mat('#ff477e',.4),r,-1,2.4,.6); plate([[(-2,24),(-2,-7),(-18,-7)]],w_(),r,-1,2.4,.6)
    for i in range(5): ball((-20+i*10,-22,5),4,mat('#ffffff',.5,0,0,.2),r,(1.3,.4,1))
w_=lambda:mat('#ffffff',.35)
def cloud(r):
    m=mat('#ffffff',.8,0,0,.25)
    for x,y,q in((-22,-4,10),(-10,3,14),(6,5,16),(20,-2,12),(0,-6,13),(30,-7,7),(-31,-8,6.4)): ball((x,y,0),q,m,r,(1,.86,.6))
def gull(r):
    for q in(-1,1): tube([(q*x,8*math.sin(x/9)+(-.0*x),0) for x in range(0,31,2)],2.2,w_(),r)
    ball((0,-2,2),1,w_(),r,(3.4,7,3)); ball((0,6,2),2.6,w_(),r)
if K=='canli': T=[balloon('#ff477e','#fff4e0'),balloon('#1f6bff','#ffd325'),ferry,sail,cloud,gull]
TL={} if K=='canli' else {0:(14,-16,-34),1:(14,-10,0),2:(14,-18,0),3:(10,-14,0),4:(16,-8,0),5:(6,0,0),17:(12,-16,0)}
for i,f in enumerate(T): r=root((i%COL-2.5)*CELL,((ROW-1)/2-i//COL)*CELL,*TL.get(i,(0,0,0))); f(r)
world('#ffffff','#b9c6ff',.85); sun((-.45,.8,.75),2.0,22,(1,.98,.94)); sun((.8,-.1,.6),.6,40,(.75,.85,1)); ortho(COL*CELL); render(OUT)
