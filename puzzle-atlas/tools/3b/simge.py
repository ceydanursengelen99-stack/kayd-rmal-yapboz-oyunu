# python simge.py <sekil.json> <figtree.ttf> <çıktı.png> [örnek] — bütün simgeler tek ışıkta, 8 sütunluk sayfada
import sys,json,re,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ortak import *
J=json.load(open(sys.argv[1])); FONT=sys.argv[2]; OUT=sys.argv[3]; SM=int(sys.argv[4]) if len(sys.argv)>4 else 48
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../js/cizim.js')).read(); K=re.search(r"const I3K = '([^']+)'",src)[1].split()
only=sys.argv[5].split(',') if len(sys.argv)>5 else None
if only: K=only
COL=8; ROW=math.ceil(len(K)/COL); PX=192; CELL=72
s=reset(COL*PX,ROW*PX,SM)
B,T,Y,R,V,G,W,N,O,BR,GR='#1ea7f8','#19e4d4','#ffc93a','#ff5648','#8d54f5','#49c83d','#ffffff','#12365e','#ff8a3c','#b9743c','#a9bbd6'
SW={'#35b8f4':B,'#26dcc4':T,'#ffd34e':Y,'#ff6b71':R,'#9674f5':V,'#79cd65':G,'#fff8ec':W,'#ff9d4a':O,'#c98a55':BR,'#20365e':N,'#b9c6dd':GR}
def col(c):
    c=c.lower()
    if len(c)==4: c='#'+''.join(x*2 for x in c[1:])
    return SW.get(c[:7],c[:7]),(int(c[7:9],16)/255 if len(c)==9 else 1)
M=lambda c,a=1:mat('#ffbe14' if c==Y else c,.26 if c==Y else .34,.08 if c==Y else 0,.6,alpha=a)
THIN=('puzzle','spark','clover','handshake','leaf','bolt','star','crown','ribbon','sun')
def auto(k,r):
    top=0
    for a in J[k]:
        c,al=col(a['c'])
        if 'txt' in a: text(a['txt'],FONT,a.get('s',22),M(c),r,(a['x']-32,32-a['y']+7*(a.get('s',22)/22),top+.6),1.2,.25); continue
        S=[[(x-32,32-y) for x,y in q['p']] for q in a['s']]
        S=[[p for i,p in enumerate(P) if i==0 or math.dist(p,P[i-1])>.25] for P in S]
        for q,P in zip(a['s'],S):
            while q['z'] and len(P)>3 and math.dist(P[0],P[-1])<.4: P.pop()
        if 'line' in a or 'w' in a:
            w=(a.get('line') or a.get('w'))/2; z=top+(w*.35 if 'line' in a else w*.4)
            for q,p in zip(a['s'],S): tube(p,w,M(c,al),r,z,q['z'])
            if 'w' in a: top=max(top,z+w*.55)
        elif a.get('flat'): plate(S,M(c,al),r,top-.4,1.5,.35,-.1); top+=.55
        else: plate(S,M(c,al),r,max(0,top-3.4),7,*((.7,0) if k=='clover' else (1.1,-.35) if k in THIN else (2.1,None))); top=max(7,top+2.6)+(.4 if k=='medal' else 0)
def star3(r,x,y,z,R0,c,d=3,k=.48): plate([[(x+math.cos(math.radians(90+i*36))*(R0*k if i%2 else R0),y+math.sin(math.radians(90+i*36))*(R0*k if i%2 else R0)) for i in range(10)]],M(c),r,z,d,min(1.1,d/2.2))
def rr(w,h,q,cx=0,cy=0):
    p=[]
    for sx,sy,a in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(9): t=math.radians(a+i*11.25); p.append((cx+sx*(w/2-q)+math.cos(t)*q,cy+sy*(h/2-q)+math.sin(t)*q))
    return p
# ---- elle modellenen ana simgeler ----
def coin(r):
    g=mat('#ffc22e',.22,.75,.4); d=mat('#e8960c',.3,.7,.3); cyl((0,0,0),27,8,g,r,bevel=2); torus((0,0,4),22,2.2,g,r); cyl((0,0,3.4),20,2,d,r,bevel=.3); star3(r,0,0,3.6,14,'#ffd968',4.5,.5)
def home(r):
    w=M('#fff3e0'); box((0,-9,0),(36,30,28),w,r,2); rd=M(R)
    for sx in (-1,1): box((sx*13.5,13,0),(37,6,37),rd,r,2.4,(0,0,-sx*39))
    box((15,21,-4),(7,15,7),M(BR),r,1); box((0,-14,14.5),(12,20,2.5),M('#a65a2c'),r,1.1); ball((3.6,-14,16.3),1.3,M(Y),r)
    for x in (-12.4,12.4): box((x,-6,14.4),(8,9,2),M('#8fe0ff'),r,.8); box((x,-11.4,15),(10,2,3),w,r,.6)
    for x,q in ((-19,6),(19,5.4),(-14,3.6)): ball((x,-23,13),q,M(G),r)
    cyl((0,-25.5,1),29,3.4,M('#7ad35c'),r,(90,0,0),1)
def fmap(r):
    f=[('#7fd76a',-20.5,22),('#fff4d8',-6.8,-22),('#4cc3ff',6.8,22),('#ffd98c',20.5,-22)]
    for c,x,a in f: box((x,-3,0),(14.8,40,2.2),M(c),r,.7,(0,a,0))
    tube([(-24,-14,3),(-17,-6,5.6),(-9,-10,4),(-2,0,2),(6,-6,4),(12,4,5.6)],1.15,M(R),r); pin(r,11,9,8,.62)
def pin(r,x=0,y=0,z=0,s=1,c=R):
    e=root(x,y,s=s); e.location.z=z; e.parent=r; m=M(c); ball((0,9,0),19,m,e)
    # sivri uç
    v=[];n=28
    prof=[(17.9,2.6),(15.4,-3.5),(11.6,-10),(7.4,-17),(3.4,-23.5),(1.2,-27),(0,-28)]
    me=bpy.data.meshes.new('k'); V0=[];F=[]
    for q,h in prof: V0+=[(q*math.cos(i*2*math.pi/n),h,q*math.sin(i*2*math.pi/n)) for i in range(n)]
    for j in range(len(prof)-1):
        for i in range(n): a=j*n+i;b=j*n+(i+1)%n; F.append((a,b,b+n,a+n))
    me.from_pydata(V0,[],F); o=link(bpy.data.objects.new('k',me),e,m)
    for f in me.polygons: f.use_smooth=True
    cyl((0,9,14.5),9.5,11,M(R if c=='#ffffff' else '#ffffff'),e,bevel=1.4)
def passport(r):
    n=mat('#123f86',.5,0,.2); box((0,0,-3),(42,54,4),n,r,2); box((1,0,0),(39,51,4),M('#f4ead2'),r,.6); box((0,0,3.2),(42,54,3),n,r,1.4); g=mat('#ffcf5a',.25,.8,.3)
    torus((0,5,5),11.5,.9,g,r); torus((0,5,5),11.5,.7,g,r,scale=(.45,1,1)); tube([(-11,5,5.1),(11,5,5.1)],.7,g,r)
    for h in (-5.5,5.5): tube([(-9.8,5+h,5),(9.8,5+h,5)],.6,g,r)
    tube([(-11,-14,5),(11,-14,5)],1.1,g,r); tube([(-6,-19,5),(6,-19,5)],.8,g,r); tube([(-15,21.5,5),(15,21.5,5)],.8,g,r)
def quest(r):
    box((0,-2,0),(43,54,5),M('#c98142'),r,3); box((0,-3,3.2),(35,44,2),M('#ffffff'),r,.6); box((0,24,4),(20,8,5),mat('#c8d5e8',.25,.7),r,2); torus((0,29,4),4,1.5,mat('#c8d5e8',.25,.7),r)
    for y in (10,-3,-16): tube([(-13,y,5),(-10,y-3,5.4),(-5,y+4,5)],1.35,M(G),r); tube([(1,y,4.6),(13,y,4.6)],1.25,M('#8fa9cf'),r)
def inf(r):
    m=mat('#ffc62e',.2,.55,.6); P=[]
    for i in range(120): t=i/120*2*math.pi; d=1+math.sin(t)**2; P.append((28*math.cos(t)/d*1.02,31*math.sin(t)*math.cos(t)/d,3.4*math.sin(t)))
    tube(P,6.4,m,r,0,True)
def cal(r):
    box((0,-2,0),(50,46,9),M('#ffffff'),r,3.5); box((0,15.5,.6),(50.4,14,10),M('#ff5a3c'),r,3.2)
    for x in (-13,13): cyl((x,23,2),2.6,12,mat('#dfe8f5',.25,.6),r,(90,0,0),1)
    for i in range(3):
        for j in range(4):
            if (i,j)!=(1,2): box((-15+j*10,1-i*9,5),(6.4,5.6,1.8),M('#a9c4e6'),r,.7)
    star3(r,5,-8,5,7.4,Y,3)
def stones(r):
    for y,w,h,c,x in ((-20,25,8.6,'#7f8fa3',0),(-6.5,19.5,7.2,'#a5b3c2',1.5),(5,14.5,6.2,'#6f8096',-1.4),(15,10,5.2,'#c4ceda',1),(23,6.2,4,'#8c9bb0',0)): ball((x,y,0),1,mat(c,.45,0,.35),r,(w,h,w*.72))
    for sx,a in ((1,30),(1,62)): ball((sx*24,-19+(a-30)*.18,8),1,M(G),r,(3.6,9.5,1.6),(0,0,-a))
def run(r):
    m=M('#ffffff'); t=lambda p,q,c=m:tube(p,q,c,r); ball((9,22,0),6.6,m,r)
    t([(5,13,0),(1,4,0),(-3,-4,0)],5.4); t([(6,13,3),(14,6,6),(22,11,8)],2.9); t([(3,12,-3),(-9,12,-6),(-14,3,-8)],2.9); t([(-1,-5,3),(10,-9,5),(7,-23,5),(13,-25,6)],3.5); t([(-4,-5,-3),(-11,-14,-5),(-24,-15,-6),(-26,-20,-6)],3.5)
    for y,x,l in ((8,-20,9),(-3,-19,8),(18,-14,10)): tube([(x-l,y,0),(x,y,0)],1.5,M('#ffd34e'),r)
def chest(r,op=False):
    w=mat('#c2622a',.4,0,.35); g=mat('#ffc22e',.22,.75,.4); box((0,-11,0),(50,25,32),w,r,2)
    for x in (-19,19): box((x,-11,0),(6.5,26.4,33.6),g,r,1)
    box((0,0,0),(52,3.6,34),g,r,1.2)
    lid=root(0,1.5,-62 if op else 0); lid.location.z=-15 if op else 0; lid.parent=r; off=15 if op else 0
    def half(rad,l,m,x=0):
        me=bpy.data.meshes.new('h'); n=24; V0=[];F=[]
        for xx in (x-l/2,x+l/2): V0+=[(xx,rad*.86*math.sin(i*math.pi/n),rad*math.cos(i*math.pi/n)+off) for i in range(n+1)]
        for i in range(n): F.append((i,i+1,i+n+2,i+n+1))
        F+= [tuple(range(n+1)),tuple(range(2*n+1,n,-1)),(0,n,2*n+1,n+1)]; me.from_pydata(V0,[],F); o=link(bpy.data.objects.new('h',me),lid,m); b=o.modifiers.new('b','BEVEL'); b.width=.8; b.segments=3; b.limit_method='ANGLE'
    half(16,50,w); half(17,6.5,g,-19); half(17,6.5,g,19)
    if op:
        for i in range(26): a=i*2.4; q=20*math.sqrt((i%13)/13); cyl((q*math.cos(a)*1.02,3+(i%4)*1.6+(6-q*.25),q*math.sin(a)*.6),4.6,1.8,g,r,(70+i*17%50,i*31%60,0),.4)
        ball((-8,12,4),5,M('#19e4d4'),r,(1,1.1,1)); ball((9,11,6),4.4,M(R),r)
    else: box((0,-1,17.5),(11,13,4),g,r,1.6); cyl((0,-1.5,19.8),2.2,1.5,M(N),r,bevel=.2)
HERO={'coin':coin,'home':home,'map':fmap,'book':passport,'quest':quest,'inf':inf,'cal':cal,'stones':stones,'run':run,'pin':lambda r:pin(r,0,3,0,.98,'#ffffff'),'chest':chest,'chesto':lambda r:chest(r,True)}
TILT={'coin':(8,-20,0),'home':(20,-26,0),'map':(24,0,0),'book':(14,-22,6),'quest':(14,-20,4),'inf':(16,-8,0),'cal':(16,-20,0),'stones':(8,0,0),'run':(6,-12,0),'pin':(14,-14,6),'chest':(24,-26,0),'chesto':(26,-24,0)}
for i,k in enumerate(K):
    t=TILT.get(k,(15,-15,0)); r=root((i%COL-(COL-1)/2)*CELL,((ROW-1)/2-i//COL)*CELL,*t,s={'chesto':.86,'home':.92,'chest':.98,'inf':.98}.get(k,.94))
    (HERO[k](r) if k in HERO else auto(k,r))
world('#ffffff','#9cc4f2',.8); sun((-.45,.8,.75),2.2,25,(1,.97,.9)); sun((.8,-.1,.6),.7,40,(.7,.85,1)); ortho(COL*CELL if COL>=ROW else ROW*CELL)
render(OUT)
