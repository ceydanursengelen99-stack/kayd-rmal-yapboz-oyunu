# Her şehrin kendi şenliği: SUS[ad](g). kademe.py ve gizem.py içinde exec ile çalışır (P, isik, FL, ip, kemer_ip, nokta, balon oradan gelir).
# Balon yalnızca Nevşehir'dedir. ACIK listesi, süsün önünü kapatan ağaçların kaldırılacağı yerlerdir: (x, y, yarıçap).
import tempfile
from PIL import Image as PI, ImageDraw as PD, ImageOps as PO
SUS={}; ACIK=[]; EV=[]; _TD=tempfile.mkdtemp(); _town=town
def town(*a,**k): d=_town(*a,**k); EV[:]=d; return d
def S_(n):
    def d(f): SUS[n]=f; return f
    return d
# ---- kumaş desenleri
def trbayrak(w=900):
    k=w/1200; i=PI.new('RGB',(w,int(800*k)),'#e30a17'); d=PD.Draw(i); c=lambda x,y,r,f:d.ellipse([(x-r)*k,(y-r)*k,(x+r)*k,(y+r)*k],fill=f); c(425,400,200,'white'); c(475,400,160,'#e30a17')
    R=100; p=[(583.334+R+(R if j%2==0 else R*.382)*math.cos(math.pi+j*math.pi/5),400+(R if j%2==0 else R*.382)*math.sin(math.pi+j*math.pi/5)) for j in range(10)]; d.polygon([(a*k,b*k) for a,b in p],fill='white'); return i
_ata=PO.autocontrast(PI.open(D+'/ata.jpg').convert('L'),cutoff=1)
def ataposter():
    a=_ata.crop((40,0,720,800)).resize((692,814)); i=PI.new('RGB',(740,862),'#e30a17'); i.paste(PO.colorize(a,'#140c0c','#fffaf2'),(24,24)); return i
def atabayrak():      # ay yıldız solda, portre sağda madalyon içinde
    i=trbayrak(900); s_=trbayrak(620); i=PI.new('RGB',(900,600),'#e30a17'); c=s_.crop((100,60,410,350)); i.paste(c.resize((434,406)),(6,97)); a=PO.colorize(_ata.crop((120,0,620,625)),'#140c0c','#fffaf2').resize((400,500)); m=PI.new('L',(1600,2000),0); PD.Draw(m).ellipse([0,0,1599,1999],fill=255); m=m.resize((400,500))
    PD.Draw(i).ellipse([452,42,868,558],fill='white'); i.paste(a,(460,50),m); return i
def grbayrak():
    i=PI.new('RGB',(810,540),'#0d5eaf'); d=PD.Draw(i); [d.rectangle([0,60*j,810,60*j+59],fill='white') for j in(1,3,5,7)]; d.rectangle([0,0,299,299],fill='#0d5eaf'); d.rectangle([120,0,179,299],fill='white'); d.rectangle([0,120,299,179],fill='white'); return i
def kilimd(r):
    i=PI.new('RGB',(300,420),r[0]); d=PD.Draw(i)
    for j in range(3): y=j*140; d.rectangle([0,y,300,y+20],fill=r[1]); [d.polygon([(x,y+80-54),(x+66,y+80),(x,y+80+54),(x-66,y+80)],fill=r[2+(j+x//150)%2]) for x in range(0,301,150)]
    return i
def cizgili(a,b): i=PI.new('RGB',(300,420),a); d=PD.Draw(i); [d.rectangle([0,y,300,y+h],fill=b) for y,h in((24,10),(46,24),(84,10),(326,10),(350,24),(388,10))]; return i
def hacli(a,b,t=0):
    i=PI.new('RGB',(300,420),a); d=PD.Draw(i)
    if t: d.rectangle([150,0,300,210],fill=b); d.rectangle([0,210,150,420],fill=b)
    else: d.rectangle([120,0,180,420],fill=b); d.rectangle([0,150,300,210],fill=b)
    return i
def golge():      # Karagöz perdesi
    i=PI.new('RGB',(900,560),'#ffd58a'); d=PD.Draw(i); d.rectangle([0,500,900,560],fill='#8a4a22')
    for x,e,c1,c2,k in((270,1,'#b3261e','#1f6b4f',0),(630,-1,'#1f5f8f','#d08a1a',1)):
        P_=lambda *q:[(x+e*a,b) for a,b in q]
        d.polygon(P_((-62,500),(62,500),(52,250),(-46,250)),fill=c1); d.polygon(P_((-62,390),(62,390),(58,350),(-58,350)),fill=c2); d.rectangle([x-46,440,x-12,500],fill='#2a1a12'); d.rectangle([x+12,440,x+46,500],fill='#2a1a12')
        d.polygon(P_((30,270),(140,200+60*k),(150,222+60*k),(40,320)),fill=c1); d.ellipse([x+e*145-14,196+60*k,x+e*145+14,226+60*k],fill='#e7ad7a')
        d.ellipse([x-46,160,x+46,256],fill='#e7ad7a'); d.polygon(P_((40,195),(64,214),(40,222)),fill='#e7ad7a'); d.ellipse([x+e*18-6,192,x+e*18+6,204],fill='#1a1210')
        if k: d.polygon(P_((10,240),(46,236),(52,300)),fill='#2a1a12'); d.polygon(P_((-50,176),(48,176),(6,70)),fill='#d08a1a')
        else: d.pieslice([x-48,168,x+48,286],0,180,fill='#2a1a12'); d.ellipse([x-58,110,x+58,184],fill='#f7efe0')
    return i
_rs={}
def res(ad,f=None,isi=.22):
    if ad not in _rs:
        p=f'{_TD}/{ad}.png'; f().save(p); m=bpy.data.materials.new(ad); m.use_nodes=True; N,K=m.node_tree.nodes,m.node_tree.links; t=N.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(p); b=P(m); K.new(t.outputs[0],b.inputs['Base Color']); K.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=isi; b.inputs['Roughness'].default_value=.85; _rs[ad]=m
    return _rs[ad]
TRB=res('tr',trbayrak); ATB=res('ata',atabayrak,.3); ATP=res('atap',ataposter,.35); GRB=res('gr',grbayrak)
# ---- ortak parçalar
_bz={}
def bez(p,x,y,z,w,h,m,rz=0,dalga=.25):      # üst kenarı z'de duran dalgalı kumaş
    k=(w,h,m.name,dalga)
    if k not in _bz:
        nx,ny=16,5; o=mesh([(-w/2+w*i/nx,dalga*math.sin(i/nx*6.5+j*.5)*(.35+.65*j/ny),-h*j/ny) for j in range(ny+1) for i in range(nx+1)],[(j*(nx+1)+i,(j+1)*(nx+1)+i,(j+1)*(nx+1)+i+1,j*(nx+1)+i+1) for j in range(ny) for i in range(nx)],m)
        u=o.data.uv_layers.new(); [setattr(u.data[l.index],'uv',(l.vertex_index%(nx+1)/nx,1-l.vertex_index//(nx+1)/ny)) for l in o.data.loops]; _bz[k]=o.data; o.data.use_fake_user=True
    else: o=bpy.data.objects.new('bez',_bz[k]); s.collection.objects.link(o)
    o.parent=p; o.location=(x,y,z); o.rotation_euler=(0,0,rz); return o
_tp={}
def top(p,x,y,z,r,m,sc=(1,1,1),rot=(0,0,0)):      # ortak ağlı küre: yüzlerce ampul hızlı kurulsun
    if m.name not in _tp:
        o=ball((0,0,0),1,m,None); _tp[m.name]=o.data; o.data.use_fake_user=True; bpy.data.objects.remove(o)
    o=bpy.data.objects.new('top',_tp[m.name]); s.collection.objects.link(o); o.parent=p; o.location=(x,y,z); o.scale=(r*sc[0],r*sc[1],r*sc[2]); o.rotation_euler=[math.radians(a) for a in rot]; return o
AH=mat('#c9a35a',.4,.6); IPM=mat('#efe6d2',.8,0,0); BEY=mat('#f4efe4',.6,0,.2); SIY=mat('#1b1a20',.6,0,.2); BLZ=mat('#7a1f3a',.6,0,.1); MAV=mat('#3a8fcf',.6,0,.1); TEN=mat('#d9a37c',.7,0,0); KRM=mat('#c21f2c',.5,0,.3); YAP=nm('#3f7a33',.3,1.2,.3,.7); GUM=mat('#cfd6de',.25,.85,.3)
ampuller=lambda *c:[isik(x,3.4) for x in c]
SICAK=ampuller('#ffd27a','#ff9a5c','#fff0c4')
YAY=((187,11),(222,12),(256,12.5),(290,12.5),(322,12),(355,11))
def dizi(g,oge,n=12,sark=3.0,amp=SICAK,direk=AH,yay=YAY,tepe=None,yuk=1.2):      # ön yayda direkler, aralarında ogeler ve ampul sırası
    T=[]; k=0
    for a,h in yay: h+=yuk; a=math.radians(a); x,y=24.6*math.cos(a),24.6*math.sin(a)*.94; cyl((x,y,h/2),.2,h,direk,g.o,bevel=0); top(g.o,x,y,h+.2,.42,tepe or HALKA); T.append((x,y,h-.2))
    for A_,B__ in zip(T,T[1:]):
        p=kemer_ip(A_,B__,sark,n+1); ip(kemer_ip(A_,B__,sark,26),.06,IPM,g)
        for i in range(n): x,y,z=[(p[i][j]+p[i+1][j])/2 for j in range(3)]; oge(g,x,y,z,math.atan2(p[i+1][1]-p[i][1],p[i+1][0]-p[i][0]),k); k+=1
        p=kemer_ip((A_[0]*.93,A_[1]*.93,A_[2]+.6),(B__[0]*.93,B__[1]*.93,B__[2]+.6),1.8,14); ip(p,.05,DIREK,g); [top(g.o,p[i][0],p[i][1],p[i][2]-.25,.26,amp[i%len(amp)]) for i in range(1,13)]
def o_bez(L,w,h,d=.12): return lambda g,x,y,z,a,k:bez(g.o,x,y,z,w,h,L[k%len(L)],a,d)
def o_ucgen(L): 
    def f(g,x,y,z,a,k): c,q=math.cos(a)*.75,math.sin(a)*.75; o=mesh([(x-c,y-q,z),(x+c,y+q,z),(x,y-.2,z-1.9)],[(0,1,2)],L[k%len(L)],False); o.parent=g.o
    return f
def fener(p,x,y,z,r,m,uz=1.25): top(p,x,y,z,r,m,(1,1,uz)); cyl((x,y,z+r*uz),r*.5,r*.3,AH,p,bevel=0); cyl((x,y,z-r*uz),r*.45,r*.25,AH,p,bevel=0)
def o_fener(L,r=.62): return lambda g,x,y,z,a,k:fener(g.o,x,y,z-r*1.5,r,L[k%len(L)])
def o_meyve(m,r=.62,yap=1):
    def f(g,x,y,z,a,k):
        top(g.o,x,y-.1,z-r-.25-.3*(k%2),r,m)
        if yap: [top(g.o,x+e*.5,y,z-.2-.3*(k%2),.5,YAP,(1,.35,.5),(0,e*25,0)) for e in(-1,1)]
    return f
def o_cicek(g,x,y,z,a,k): t=obj(FLOW[k%len(FLOW)],(0,0,0),k*1.7,.27); t.parent=g.o; t.location=(x,y,z-.7)
def o_yaprak(g,x,y,z,a,k): [top(g.o,x+dx,y,z-.15+dz,.62,YAP if (k+i)%3 else OLT,(1,.3,.42),(0,r_,0)) for i,(dx,dz,r_) in enumerate(((-.35,.3,-38),(.35,.3,38),(0,-.45,75)))]
OLT=nm('#8c9c56',.3,1.2,.3,.7)
def direk(g,x,y,z,h,m,w,yon=1,uc=HALKA): cyl((x,y,z+h/2),.24,h,BEY,g.o,bevel=0); top(g.o,x,y,z+h,.45,uc); bez(g.o,x+yon*(w/2+.2),y-.05,z+h-.5,w,w/1.5,m,0,.42); nokta(g,x+yon*w/2,y-4,z+h-w*.5,130,(1,.86,.7),1)
def alev(g,x,y,z,r=1):
    for q,c,e,dy in((1,'#ff5a08',1.3,0),(.6,'#ffb52a',3,-.5)): lathe(g,[(0,0),(r*.7*q,r*.35*q),(r*.8*q,r*.9*q),(r*.45*q,r*1.8*q),(0,r*2.8*q)],isik(c,e),(x,y+dy*r,z),20)
    nokta(g,x,y-r,z+r*2,220*r,(1,.55,.2),.5)
def hareket(k,o,rz=0): return Sub(k,*o,rz)
def insan(g,x,y,z,sc,m,etek=1,sapka=None,kol='yan',rz=0,m2=None,kus=None):
    k=Sub(g,x,y,rz,sc,z); e=etek; m2=m2 or m
    lathe(k,[(e*.98,0),(e,.12),(e*.72,1.1),(.62,2.5)],m,n=28); lathe(k,[(.62,2.4),(.74,3.3),(.8,4.2),(.34,4.7),(0,4.75)],m2,n=24)
    if kus: lathe(k,[(.68,2.35),(.72,2.6),(.68,2.85)],kus,n=24)
    top(k.o,0,0,5.35,.68,TEN)
    for a in(-1,1):
        q={'yan':[(a*.7,0,4.2),(a*1.0,-.1,3.2),(a*.85,-.4,2.4)],'el':[(a*.7,0,4.2),(a*1.35,0,4.9),(a*1.6,0,6.0)],'sema':[(a*.7,0,4.2),(a*1.7,0,4.8 if a>0 else 4.3),(a*2.7,-.1,5.9 if a>0 else 4.1)]}[kol]; tube(q,.24,m2,k.o); top(k.o,*q[-1],.27,TEN)
    if sapka: lathe(k,sapka[0],sapka[1],(0,0,0),20)
    return k
def bacakli(g,x,y,z,sc,m,rz=0,boynuz=0,eyer=None):      # dört ayaklı: eşek ya da boğa
    k=Sub(g,x,y,rz,sc,z); top(k.o,0,0,3.4,1,m,(2.5,1.15,1.25)); [cyl((a,b,1.3),.36,2.7,m,k.o,bevel=0,r2=.42) for a in(-1.6,1.6) for b in(-.6,.6)]
    if boynuz: top(k.o,2.1,0,4.1,1,m,(1.5,1.2,1.4)); top(k.o,3.6,0,3.9,1,m,(1.1,.8,.8),(0,25,0)); [tube([(3.3,b*.5,4.5),(3.4,b*1.3,4.8),(3.5,b*1.5,5.6)],.2,SIY,k.o) for b in(-1,1)]
    else: tube([(2.0,0,3.9),(2.9,0,5.6)],.62,m,k.o); top(k.o,3.6,0,5.8,1,m,(1.2,.6,.62),(0,22,0)); [top(k.o,2.8,b*.4,7.0,1,m,(.22,.18,.85),(b*14,0,0)) for b in(-1,1)]
    tube([(-2.4,0,3.9),(-3.0,0,3.2),(-3.0,0,1.8)],.14,m,k.o)
    if eyer: B(k,(0,0,3.75),(2.5,2.6,1.9),eyer[0],.5); B(k,(0,0,4.75),(1.9,1.7,.6),eyer[1],.25); [B(k,(0,b*1.45,3.2),(1.5,.6,1.7),WOO,.2) for b in(-1,1)]
    return k
def kus(g,x,y,z,sc,m,rz=0,uc=None,kal=.5):      # uçan kuş
    k=Sub(g,x,y,rz,sc,z); top(k.o,0,0,0,1,m,(1.5,.5,.5)); top(k.o,1.5,0,.25,.45,m); cyl((2.05,0,.2),.16,.6,mat('#e59a2c'),k.o,(0,90,0),0,.02); o=mesh([(-1.2,-.2,0),(-1.2,.2,0),(-2.3,.6,.1),(-2.3,-.6,.1)],[(0,1,2,3)],m,False); o.parent=k.o
    for b in(-1,1):
        o=mesh([(.8,b*.3,.2),(-.6,b*.3,.2),(-.3,b*2,.2+kal*2),(.7,b*2,.25+kal*2),(-.9,b*3.7,.2+kal*2.2),(-.2,b*3.6,.2+kal*2.2)],[(0,1,2,3)],m,False); o.parent=k.o; o=mesh([(-.3,b*2,.2+kal*2),(.7,b*2,.25+kal*2),(-.2,b*3.6,.2+kal*2.2),(-.9,b*3.7,.2+kal*2.2)],[(0,1,2,3)],uc or m,False); o.parent=k.o
    return k
def martilar(g,L=((-23,2,24,1.05,20),(-17,4,31,.8,-15),(24,5,28,1,160))): [kus(g,x,y,z,sc,BEY,rz,GRY) for x,y,z,sc,rz in L]
def guvercinler(g,L=((-22,2,25,1.1,25),(-15,5,33,.85,10),(21,4,30,1.05,170),(26,3,22,.8,155))): [kus(g,x,y,z,sc,BEY,rz,None,.7) for x,y,z,sc,rz in L]
def kayik(g,x,y,rz,sc,c,fnr=1,yelken=0,z=.75):
    k=Sub(g,x,y,rz,sc,z); n=14; VV=[];FF=[]
    for i in range(n+1): u=-1+2*i/n; w=1.5*(1-abs(u)**2.4)+.05; h=1.3+.9*u*u; VV+=[(u*4.2,-w,h),(u*3.8,-w*.5,-.4),(u*3.8,w*.5,-.4),(u*4.2,w,h)]
    for i in range(n): j=i*4; FF+=[(j+e,j+4+e,j+5+e,j+1+e) for e in range(3)]
    o=mesh(VV,FF,c); o.parent=k.o; o.modifiers.new('s','SOLIDIFY').thickness=.2; [B(k,(a,0,1.0),(.6,2.5,.2),WOO,.03) for a in(-1.6,0,1.6)]
    if yelken: tube([(.2,0,.6),(.2,0,10)],.13,WOO,k.o); [setattr(mesh([(.4,0,2),(.4,0,9.6),(4,.5,2.2)],[(0,1,2)],BEY,False),'parent',k.o),setattr(mesh([(0,0,2),(0,0,8.4),(-3.4,.4,2.2)],[(0,1,2)],yelken if not isinstance(yelken,int) else BEY,False),'parent',k.o)]
    if fnr: tube([(3.2,0,1.6),(3.2,0,4)],.1,WOO,k.o); fener(k.o,3.2,-.1,3.4,.6,SICAK[1]); nokta(k,3.2,-2,3.4,60)
    return k
def bulut(g,x,y,z,sc): [top(g.o,x+a*sc,y,z+b*sc,c*sc,SISM,(1,.7,.7)) for a,b,c in((-2.4,0,1.6),(0,.5,2.3),(2.4,.1,1.7),(4,-.3,1),(-3.9,-.3,1))]
VCM=isik('#ffc766',1.6); SISM=mat('#ffffff',.9,0,0,.12)
def sepet(g,x,y,m,sc=1): k=Sub(g,x,y,0,sc,.3); lathe(k,[(2,0),(2.6,2),(2.75,2.1),(2.5,2.2),(2.3,1.6),(0,1.5)],nm('#a8713c',.3,2.4,.8,.8),n=28); [top(k.o,a,b,c,.85,m) for a,b,c in((-1.2,0,2.2),(1.2,.1,2.2),(0,-1.1,2.2),(0,1.1,2.3),(0,0,3.2),(-.8,-.9,2.7),(.9,-.8,2.8))]
def ac(*L): ACIK.extend(L)
# ---- Türkiye
@S_('nevsehir')
def f(g):      # balonlar yalnızca burada; Avanos testileri ve kilimler
    kl=[res(f'kl{i}',lambda r=r:kilimd(r)) for i,r in enumerate((('#a3232b','#f0dcae','#1f4f6b','#e0a02c'),('#1f4f6b','#f0dcae','#c8324f','#e0a02c'),('#d08a2a','#5a1f1f','#f0dcae','#1f5f52')))]; dizi(g,o_bez(kl,1.7,2.2),8)
    for x,y,z,r,a,b in((-24,4,30,4.6,0,5),(25.5,8,28,3.9,2,1),(-15,10,38,3,4,1),(17,12,38,2.6,3,5),(-27,2,17,2.3,2,5)): balon(g,x,y,z,r,FL[a],FL[b],1)
    ac((-15,-18,4),(15,-18,4)); tes=nm('#b5532f',.18,.8,.3,.6)
    for x in(-15,15):
        tube([(x,-18,.3),(x+.3,-18,4),(x,-18,7)],.35,WOO,g.o); D_=[(-2.6,6.4),(2.6,6.2),(-1.7,8.6),(1.8,8.4),(0,9.6)]
        for a,h in D_: tube([(x,-18,min(6,h-1.6)),(x+a,-18.2,h)],.17,WOO,g.o); lathe(g,[(.3,-2),(.75,-1.4),(.8,-.8),(.35,-.3),(.42,0)],tes,(x+a,-18.6,h-.1),18)
@S_('denizli')
def f(g):      # Denizli horozu ve dokuma
    dk=[res(f'dk{i}',lambda c=c:cizgili(*c)) for i,c in enumerate((('#f4efe4','#c8324f'),('#f4efe4','#2a8f9c'),('#f4efe4','#e0a02c'),('#f4efe4','#5b4a9c')))]; dizi(g,o_bez(dk,1.6,2.3),9,yuk=6)
    ac((0,-20,9)); k=Sub(g,0,-21,0,1.35,.3); kr=nm('#8a2f1c',.3,.9,.3,.5,c2='#c8642a'); al=nm('#e0a02c',.25,1,.3,.5); cyl((0,0,.7),2.6,1.4,MRB,k.o,bevel=.15)
    top(k.o,0,0,4.6,1,kr,(2.1,1.2,1.6),(0,-18,0)); tube([(1.3,0,5.2),(2.0,0,7),(2.1,0,8.2)],.75,al,k.o); top(k.o,2.2,0,8.6,.85,al); cyl((3.2,0,8.5),.26,.9,mat('#e59a2c'),k.o,(0,90,0),0,.02); [top(k.o,1.7+i*.45,0,9.5+(.3 if i==1 else 0),.42,KRM,(1,.4,1.2)) for i in range(3)]; top(k.o,2.8,0,7.7,.42,KRM,(.6,.6,1.3)); [top(k.o,2.6,b*.75,8.8,.15,SIY) for b in(-1,1)]
    for i in range(7): a=i*.2; tube([(-1.5,(i-3)*.12,5),(-3.2-a*.3,(i-3)*.2,7.6-i*.35),(-4.8+a*.1,(i-3)*.28,7.3-i*.7),(-5.2+a*.3,(i-3)*.3,5.6-i*.5)],.3,(kr,al,mat('#1f5f52',.4,.2))[i%3],k.o)
    [tube([(b*.0+.2,b*.6,3.3),(.4,b*.6,1.5)],.2,mat('#e59a2c'),k.o) for b in(-1,1)]; nokta(g,3,-28,8,420)
    for x,y,z,c in((-4,2,11,(.3,.8,1)),(7,0,9,(.7,.5,1)),(0,-5,7,(.3,1,.9)),(-9,-8,5,(.6,.6,1))): nokta(g,x,y-3,z+1,320,c,1)
@S_('izmir')
def f(g):      # nazar boncukları, gevrek tezgâhı, martılar
    nz=[mat('#1238a8',.15,0,.9),mat('#f4f6fa',.2,0,.9),mat('#5fb4ea',.2,0,.9),SIY]
    def o(g,x,y,z,a,k):
        for i,r in enumerate((1,.66,.44,.22)): cyl((x,y-.1-i*.08,z-1.15),r,.22,nz[i],g.o,(90,0,0),0)
    dizi(g,o,8,amp=ampuller('#bfe4ff','#ffe7b0','#6fc0ff')); martilar(g); direk(g,-22,-10,0,19,TRB,8.4)
    B(g,(9.5,-18.6,.8),(8,5,.6),WOO,.1); k=Sub(g,9.5,-18.4,0,1.15,1); B(k,(0,0,2.2),(5,2,2),KRM,.15); [cyl((a,-1.1,.9),.85,.25,WOO,k.o,(90,0,0),0) for a in(-1.6,1.6)]; [cyl((a,0,4.6),.1,3,AH,k.o,bevel=0) for a in(-2.2,2.2)]; [B(k,(-2.4+i*.96,0,6.3),(.96,2.8,.25),(BEY,KRM)[i%2],.03,(8,0,0)) for i in range(6)]; [torus((-1.8+i*.9,-.35,3.5+.0),.42,.17,nm('#b8722c',.3,2,.5,.6),k.o,(65,0,0)) for i in range(5)]; nokta(k,0,-2,4.6,90)
@S_('bursa')
def f(g):      # Karagöz perdesi ve teleferik
    dizi(g,o_fener(ampul3('#46c28e','#2f9fb8','#ffd27a')),7,yuk=2.4); ac((0,-20,8)); k=Sub(g,0,-20.6,0,1.05,.3); w,h=10,6.2; bez(k.o,0,0,8,w,h,res('golge',golge,.5),0,0); [B(k,(a*(w/2+.3),0,4.8),(.7,.8,8.2),WOO,.1) for a in(-1,1)]; B(k,(0,0,8.4),(w+1.6,.9,.9),KRM,.15); B(k,(0,0,1.4),(w+1,.9,1),WOO,.15); [mesh([(a*5.4,-.4,8.2),(a*2.6,-.4,8.2),(a*5.1,-.5,5)],[(0,1,2)],KRM,False).__setattr__('parent',k.o) for a in(-1,1)]; nokta(k,0,-4,4,120)
    for x in(-24,24): lathe(g,[(.8,0),(.35,32)],GUM,(x,4,0),12); B(g,(x,4,32),(3.4,1,.6),GUM,.1)
    for q in(-1.2,1.2): ip(kemer_ip((-24,4+q,32.2),(24,4+q,32.2),3.4),.09,DIREK,g)
    for t,c in((.17,'#c8324f'),(.83,'#2f8f5c')): x=-24+48*t; z=32.2-3.4*4*t*(1-t); B(g,(x,2.8,z-3.3),(4.4,2.6,3.2),mat(c,.35,0,.6),.5); B(g,(x,1.5,z-2.9),(3.6,.2,1.4),SICAK[2],.1); tube([(x,2.8,z-1.6),(x,2.8,z)],.12,DIREK,g.o)
ampul3=lambda *c:[isik(x,1.1) for x in c]
@S_('mardin')
def f(g):      # güvercinler ve bakır yıldız fenerler
    bk=isik('#f0802a',1.3)
    def o(g,x,y,z,a,k): cyl((x,y,z-1.2),.62,.5,bk,g.o,(90,0,0),0); [B(g,(x,y,z-1.2),(1.3,.3,1.3),BRZ,.02,(0,r,0)) for r in(0,45)]
    dizi(g,o,7,amp=ampuller('#ffb45c','#ffd98a')); guvercinler(g); guvercinler(g,((9,-6,33,.9,190),(-6,-8,31,.75,30)))
@S_('trabzon')
def f(g):      # horon halkası, bordo-mavi flamalar, kemençe
    dizi(g,o_ucgen([nm('#7a1f3a',.08,.6,.1,.7),nm('#3a9bd6',.08,.6,.1,.7)]),12,amp=ampuller('#ffd27a','#9fd4ff'),yuk=4.5); ac(*[(x,-20,4) for x in(-10,-5,0,5,10)]); sp=mat('#c9a35a',.6)
    for i in range(7): x=(i-3)*3.3; insan(g,x,-21.6+abs(i-3)*.5,.3,1.08,(BLZ if i%2 else SIY),.95,([(.72,5.6),(.8,5.9),(.7,6.3),(0,6.4)],KRM if i%2 else SIY),'el',0,(BEY if i%2 else MAV),sp)
    [nokta(g,x,-25,5,170) for x in(-7,0,7)]; martilar(g,((-24,2,27,1,20),(25,4,31,.95,165)))
    k=Sub(g,17,-16,0,1.1,.3); kb=nm('#8a4a22',.2,1,.3,.4); B(k,(0,0,3.4),(1.9,.8,5.6),kb,.6,(8,8,0)); B(k,(.7,-.1,7.4),(.5,.5,3.4),kb,.15,(8,8,0)); tube([(-2.2,-.8,2),(1.8,-.8,8)],.12,BEY,k.o)
@S_('istanbul')
def f(g):      # Şehir hatları vapuru, mahya, martılar, erguvan
    dizi(g,o_ucgen([nm('#c0527e',.1,.6,.1,.7),nm('#efe6d2',.1,.6,.1,.7),nm('#7a5aa8',.1,.6,.1,.7)]),12); martilar(g,((-24,-2,17,1.05,20),(-4,-6,30,.85,10),(26,2,33,.95,165)))
    k=Sub(g,-1,-20.6,4,1.12,.7); [B(k,(0,0,z),(w,d,h),m,b) for z,w,d,h,m,b in((.7,13,3.4,1.6,SIY,.6),(1.7,13.2,3.5,.5,KRM,.2),(2.9,11,3,1.9,BEY,.2),(4.7,8.4,2.6,1.6,BEY,.2),(6.1,3,2,1.2,BEY,.2))]; [B(k,(-4.8+i*1.2,-1.55,3),(.75,.1,.8),VCM,.02) for i in range(9)]; [B(k,(-3.4+i*1.13,-1.35,4.8),(.7,.1,.7),VCM,.02) for i in range(7)]; cyl((-1.8,0,7),.75,3,mat('#e8a21c',.4),k.o,bevel=.05); cyl((-1.8,0,8.6),.78,.6,SIY,k.o,bevel=0); bulut(k,-3.4,0,10.4,.42); nokta(k,0,-4,4,170); tube([(5.4,0,3),(5.4,0,7)],.08,AH,k.o); bez(k.o,4.5,0,6.9,1.8,1.2,TRB,0,.1)
    a,b=(-2,1.4,20),(20,-.9,20); ip(kemer_ip(a,b,1),.06,DIREK,g); mh=ampuller('#ffe9a8')[0]
    for t in np.linspace(.6,5.68,17): top(g.o,7+2.5*math.cos(t),.4,15.4+2.5*math.sin(t),.25,mh)
    for t in np.linspace(1.1,5.18,12): top(g.o,7.9+1.7*math.cos(t),.4,15.4+1.7*math.sin(t),.2,mh)
    for j in range(10): r=1.25 if j%2==0 else .5; t=j*math.pi/5+math.pi/2; top(g.o,11.8+r*math.cos(t),0,15.4+r*math.sin(t),.24,mh)
    [ip([(x,.3,19.2),(x,.3,16)],.04,DIREK,g) for x in(6,11.8)]
@S_('antalya')
def f(g):      # portakal ve plaj
    pr=nm('#ee7f1a',.12,3,.4,.5); dizi(g,o_meyve(pr,.7),8,yuk=3.4); martilar(g,((-24,2,25,1,20),(25,4,30,.95,165)))
    k=Sub(g,0,-20,0,1.2,.6); cyl((0,0,.6),2.6,1.2,MRB,k.o,bevel=.15); top(k.o,0,0,3.6,2.5,nm('#f08a1c',.1,3,.4,.35)); top(k.o,.7,0,6.3,1,YAP,(1.1,.4,.5),(0,-20,0)); top(k.o,-.6,0,6.2,.9,YAP,(1.1,.4,.5),(0,20,0)); nokta(k,0,-7,6,200)
    for i,(x,y) in enumerate(((-15,-16.6),(-8.6,-18.6),(8.6,-18.6),(15,-16.6))):
        cyl((x,y,.7),2.4,.5,nm('#ecd6a2',.1,2,.4,.95),g.o,bevel=.1); cyl((x,y,3),.13,4.4,BEY,g.o,bevel=0)
        for j in range(12): a0,a1=j*math.pi/6,(j+1)*math.pi/6; o_=mesh([(2.5*math.cos(a0),2.5*math.sin(a0),4.5),(2.5*math.cos(a1),2.5*math.sin(a1),4.5),(0,0,5.7)],[(0,1,2)],(FL[4],FL[2],FL[1],FL[0])[i] if j%2 else FL[5],False); o_.parent=g.o; o_.location=(x,y,0)
        B(g,(x+.9,y-1,1.2),(2.2,.9,.3),FL[i],.1,(0,-14,0)); nokta(g,x,y-1,3.6,40)
def parasut(g,x,y,z,sc,A_,B__,rz=0):
    k=Sub(g,x,y,rz,sc,z); n=18
    for i in range(n): t0,t1=[math.pi*(.14+.72*q/n) for q in(i,i+1)]; o=mesh([(6*math.cos(t),d,4.4*math.sin(t)+zz) for t in(t0,t1) for d,zz in((-1.3,-.2),(0,.25),(1.5,-.3))],[(0,1,4,3),(1,2,5,4)],(A_,B__)[(i//3)%2]); o.parent=k.o; o.modifiers.new('s','SOLIDIFY').thickness=.25
    for t in(.2,.36,.5,.64,.8): t*=math.pi; ip([(6*math.cos(t),0,4.4*math.sin(t)),(0,0,-3.6)],.035,IPM,k)
    insan(k,0,0,-7,.62,KRM,.7,None,'el',0,SIY)
@S_('mugla')
def f(g):      # yamaç paraşütü, gulet, begonvil
    dizi(g,o_cicek,9); parasut(g,-21.5,3,29,.95,FL[4],FL[1],14); parasut(g,22,6,31,.8,FL[2],FL[5],-16); k=kayik(g,3,-18.6,6,1.6,WOO,1,1); bez(k.o,-4.6,0,4,1.5,1,TRB,0,.1); tube([(-3.9,0,1.8),(-3.9,0,4.1)],.07,AH,k.o); kayik(g,-14,-16.4,-12,.75,FL[2],1); kayik(g,16,-16.4,10,.75,FL[0],1)
@S_('ankara')
def f(g):      # Türk bayrakları ve Atatürk
    dizi(g,o_bez([TRB,TRB,ATB],2.25,1.5),8,3.0,ampuller('#ff5a4a','#fff4e0'),BEY,yuk=1); ac((0,-20,17)); direk(g,-23,-9.5,0,21,TRB,10.5); direk(g,12.8,-14.5,0,21,ATB,10.5)
    E_=sorted([e for e in EV if e[1]>6 and abs(e[0])<19 and abs(e[0]-16)>5.6],key=lambda e:-e[4])[:4]; E_.sort()
    for i,(x,y,w,d,f_) in enumerate(E_): h=f_*2.7; yy=y-max(w,d)/2-1; (bez(g.o,x,yy,h-.3,6.0,7.0,ATP,0,.06) if i%2 else bez(g.o,x,yy,h-.8,6.6,4.4,TRB,0,.1)); nokta(g,x,yy-5,h-4,75,(1,.9,.8),1)
    direk(g,-3.7,-19.6,0,17,TRB,7.2); [nokta(g,x,-19,7,260,(1,.8,.62),1) for x in(-9,0,8)]
@S_('amasya')
def f(g):      # misket elması, fenerli kayıklar, ışıklı kaya mezarları
    el=nm('#b8101c',.15,1.6,.3,.35,c2='#d8402c'); dizi(g,o_meyve(el,.68),8); [kayik(g,x,y,r,.95,c) for x,y,r,c in((-12,-17.4,8,FL[3]),(12,-17.4,-8,FL[4]))]; cyl((0,-19.6,.8),3.6,.6,WOO,g.o,bevel=.1); sepet(g,0,-19.6,el,1.25); g_=nokta(g,0,-24,6,200)
    for x,y,z,c in((-12,-4,13,(.7,.35,1)),(2,-4,18,(1,.45,.3)),(12,-4,12,(.3,.9,.7))): nokta(g,x,y-3,z,900,c,1.5)
@S_('rize')
def f(g):      # ince belli çay, yayla sisi
    dizi(g,lambda g,x,y,z,a,k:[top(g.o,x+d_*.35,y,z-.3-abs(d_)*.1,.6,YAP,(.42,.3,1),(0,d_*32,0)) for d_ in(-1,0,1)],9,amp=ampuller('#d8ff9a','#fff0c4'),yuk=5); bulut(g,-21,4,27,1.25); bulut(g,20,6,31,1.05); k=Sub(g,0,-20.6,0,1.35,1.6)
    cam_=mat('#eaf6ff',.03,0,.9,0,.14); cay=nm('#7e1a04',.1,1,.05,.3); lathe(k,[(3.1,.5),(3.3,.75),(2.2,.35),(0,.3)],BEY,n=40); torus((0,0,.68),2.9,.1,KRM,k.o); lathe(k,[(0,.75),(1.25,.8),(1.5,1.6),(1.05,3.1),(1.15,4.1),(1.42,5.1),(0,5.1)],cay,n=36); lathe(k,[(1.42,5.1),(1.7,6.1),(1.62,6.1),(1.36,5.1)],cam_,n=36); torus((0,0,6.1),1.66,.07,HALKA,k.o); [B(k,(2.3,-.9+a*.95,1.1),(.8,.8,.7),BEY,.1,(0,0,a*20)) for a in(0,1)]
    [bulut(k,.3*(i%2),0,7.6+i*1.3,.22-.03*i) for i in range(3)]; nokta(k,1.5,-7,5,110)
@S_('sanliurfa')
def f(g):      # isot dizileri, sazanlar, Göbeklitepe taşları
    bb=nm('#a8161c',.25,1.6,.3,.3)
    def o(g,x,y,z,a,k): [cyl((x+d_*.32,y-.1,z-1.2-abs(d_)*.1),.05,2.1,bb,g.o,(0,d_*9,0),0,.3) for d_ in(-1,0,1)]
    dizi(g,o,10,yuk=.6); guvercinler(g); ac((-17,-17,5),(17,-17,5),(0,-14,13)); alt=mat('#f08a24',.25,0,.7,.25)
    for i in range(8): a=(-8+i*2.3); b=-4.5+3*math.sin(i*2.1); top(g.o,a,b,1.45,.8,alt,(1.2,.42,.35),(0,0,i*47)); top(g.o,a-math.cos(math.radians(i*47))*1.2,b-math.sin(math.radians(i*47))*1.2,1.45,.45,alt,(.9,.7,.2),(0,0,i*47))
    for e in(-1,1): B(g,(e*17,-16.4,4),(1.5,2.6,7.6),STN,.25); B(g,(e*17,-16.4,8.6),(1.8,5.4,2.4),STN,.35) if 0 else B(g,(e*17,-16.4,8.6),(5.4,1.8,2.4),STN,.35); top(g.o,e*17,-17.6,3.6,.9,STN2,(1.1,.3,.6)); nokta(g,e*17,-21,4,150)
@S_('konya')
def f(g):      # semazenler
    dizi(g,o_fener(ampul3('#2fc0b4','#7fe0d6','#ffd27a')),7,amp=ampuller('#9ff0e6','#ffe2a0'),yuk=6); ac((0,-19,17)); sk=([(.72,5.7),(.66,7.4),(.4,7.7),(0,7.75)],mat('#a9774a',.8))
    for x,y,sc,rz in((-10.5,-19.4,1.35,-20),(0,-21.2,1.5,10),(10.5,-19.4,1.35,25)): k=insan(g,x,y,.4,sc,BEY,2.5,sk,'sema',rz,BEY,SIY); nokta(g,x,y-5,6,230,(1,.86,.66),1)
    guvercinler(g,((-22,2,28,1,25),(24,4,30,1,165)))
@S_('canakkale')
def f(g):      # 18 Mart: bayraklar, gelincikler, kalkanlar, meşaleler
    dizi(g,o_bez([TRB],2.25,1.5),8,3.0,ampuller('#ff6a4a','#ffe2a0')); direk(g,-22.5,-11,0,24,TRB,11); ac((0,-20,16)); gl=mat('#d4140a',.6,0,0); q=random.Random(5)
    for i in range(46): a=q.uniform(210,330); r=q.uniform(20.5,24.6); x,y=r*math.cos(math.radians(a)),r*math.sin(math.radians(a))*.94; h=q.uniform(1.2,2.2); tube([(x,y,.2),(x,y,h)],.06,YAP,g.o); top(g.o,x,y,h+.1,.55,gl,(1,1,.55)); top(g.o,x,y-.1,h+.35,.2,SIY)
    for x,y in((-12,-19.6),(12,-19.6)): cyl((x,y,3),.3,6,WOO,g.o,bevel=0,r2=.5); alev(g,x,y,6,1.1); cyl((x+(3 if x<0 else -3),y-.6,3.2),2,.4,BRZ,g.o,(75,0,0),.1); cyl((x+(3 if x<0 else -3),y-.9,3.2),.7,.5,HALKA,g.o,(75,0,0),.1)
# ---- Yunanistan
YB=lambda g,n=8,amp=None:dizi(g,o_bez([GRB],2.25,1.5),n,3.0,amp or ampuller('#9fd0ff','#ffffff','#ffe2a0'),BEY)
@S_('santorini')
def f(g):      # süslü eşekler, bayraklar, begonvil
    YB(g); gr=nm('#8d8378',.2,1.5,.4,.8); ac((0,-20,12)); [B(g,(x,-24.2,.1),(9,4,.9),WOO,.1) for x in(-6.5,6.5)]; bacakli(g,-6.5,-24.2,.5,1.35,gr,-10,0,(FL[0],FL[1])); bacakli(g,6.5,-24.2,.5,1.35,nm('#6b4a34',.2,1.5,.4,.8),190,0,(FL[2],FL[4])); [nokta(g,x,-33,9,480) for x in(-6,6)]; martilar(g)
    for x,y,z in((-15,-14,.4),(15,-14,.4),(-9,3,9.6),(9,3,9.6)): t=obj(FLOW[0],(0,0,0),x,.7); t.parent=g.o; t.location=(x,y,z)
@S_('hanya')
def f(g):      # fenerin ışığı, balıkçı kayıkları, kurutulan ahtapotlar
    dizi(g,o_fener(ampul3('#ffb45c','#ff7a5c','#ffe2a0')),7,yuk=3); hz=bpy.data.materials.new('hz'); hz.use_nodes=True; N,K=hz.node_tree.nodes,hz.node_tree.links; t=N.new('ShaderNodeBsdfTransparent'); e=N.new('ShaderNodeEmission'); e.inputs[0].default_value=lin('#ffe9a8'); e.inputs[1].default_value=1.6; mx=N.new('ShaderNodeMixShader'); mx.inputs[0].default_value=.13; ou=next(n for n in N if n.type=='OUTPUT_MATERIAL'); K.new(t.outputs[0],mx.inputs[1]); K.new(e.outputs[0],mx.inputs[2]); K.new(mx.outputs[0],ou.inputs[0])
    for yn,uz in((1,30),(-1,12)): o=cyl((-13+yn*uz/2,-12,21),.6,uz,hz,g.o,(0,90*yn,0),0,.6+uz*.13); o.visible_shadow=False
    top(g.o,-13,-12,21,1.0,LAMBA); [kayik(g,x,y,r,1.05,c) for x,y,r,c in((6,-12,8,FL[2]),(14,-14.4,-10,FL[0]),(-4,-9,4,FL[1]))]; at=nm('#a2506a',.25,1.4,.4,.5); [cyl((x,-18,3.6),.14,5.4,WOO,g.o,bevel=0) for x in(-6,8)]; ip(kemer_ip((-6,-18,6.2),(8,-18,6.2),.5),.06,IPM,g)
    for i in range(5): x=-3.8+i*2.4; top(g.o,x,-18.1,5.2,.55,at,(1,.8,1.3)); [tube([(x+(j-2.5)*.13,-18.1,4.7),(x+(j-2.5)*.3,-18.2,3.6),(x+(j-2.5)*.36,-18.1,2.7-.2*(j%2))],.1,at,g.o) for j in range(6)]
    martilar(g,((22,4,30,1,165),(-22,3,32,.9,20)))
@S_('mikonos')
def f(g):      # pelikan, ışıklı değirmenler, begonvil
    dizi(g,o_cicek,9,amp=ampuller('#ffc0dc','#fff0c4'),yuk=4); ac((0,-19,17)); cyl((0,-19.4,.8),3.2,.6,WOO,g.o,bevel=.1); k=Sub(g,0,-19.6,0,1.35,1); pb=mat('#f6dcd6',.6); tr=mat('#eb8f3c',.5); top(k.o,-.4,0,3.1,1,pb,(1.9,1.1,1.25),(0,-22,0)); tube([(.8,0,3.8),(1.5,0,4.9),(1.1,0,6),(1.5,0,6.8)],.36,pb,k.o); top(k.o,1.6,0,6.9,.62,pb); cyl((3.2,0,6.0),.36,3.2,tr,k.o,(0,118,0),0,.08); top(k.o,2.9,0,5.6,1,mat('#f4b04a',.6),(1.2,.3,.55),(0,28,0)); [top(k.o,1.85,b*.5,7.05,.12,SIY) for b in(-1,1)]; [tube([(-.1,b*.5,2),(0,b*.5,0)],.15,tr,k.o) for b in(-1,1)]; nokta(k,2,-8,6,170)
    for a,b,rz in((-14,8,10),(-1,11,0),(12,8,-10)):
        q=Sub(g,a,b,rz,1); [top(q.o,r*math.cos(t),-5.7,9.6+r*math.sin(t),.24,SICAK[2]) for t in np.arange(10)*math.pi/5 for r in(3,5.4,7.8)]
    [kayik(g,x,-17,r,.8,c) for x,r,c in((-13,8,FL[2]),(13,-8,FL[4]))]; martilar(g,((-25,2,24,1,20),(26,4,30,.95,165)))
@S_('atina')
def f(g):      # evzonlar, Akropolis bayrağı, Atina baykuşu, zeytin dalı
    dizi(g,lambda g,x,y,z,a,k:(bez(g.o,x,y,z,2.25,1.5,GRB,a,.12) if k%2 else o_yaprak(g,x,y,z,a,k)),8,amp=ampuller('#9fd0ff','#fff4e0'),direk=BEY,yuk=6); direk(g,-14.5,2,9,16,GRB,8.4); ac((0,-20,14)); fs=([(.74,5.7),(.72,6.2),(0,6.5)],KRM)
    for x in(-7.5,7.5): insan(g,x,-21.4,.3,1.35,BEY,1.75,fs,'yan',0,mat('#1c2a52',.6),KRM); tube([(x+1.6,-21.8,.4),(x+1.6,-21.8,9)],.12,WOO,g.o); nokta(g,x,-26,6,190)
    k=Sub(g,0,-22,0,1.2,.3); bk=nm('#b98a4e',.25,1.8,.4,.6); lathe(k,[(1.9,0),(1.9,.5),(1.4,.8),(1.4,3),(1.9,3.3),(1.9,3.7),(0,3.7)],MRB,n=32); top(k.o,0,0,5.4,1.35,bk,(1,.9,1.35)); top(k.o,0,-.1,7.4,1.15,bk,(1.1,.9,.95)); [(top(k.o,a*.48,-.95,7.5,.42,BEY,(1,.4,1)),top(k.o,a*.48,-1.12,7.5,.22,isik('#ffb52c',2)),cyl((a*.75,0,8.4),.3,.8,bk,k.o,bevel=0,r2=.02)) for a in(-1,1)]; cyl((0,-1.2,7.1),.18,.5,HALKA,k.o,(120,0,0),0,.02); nokta(k,0,-5,6,140)
@S_('selanik')
def f(g):      # sahildeki şemsiyeler
    dizi(g,o_fener(ampul3('#ffd27a','#ff9a5c','#9fd0ff')),7,yuk=0); ac((9,-13,13)); cb=mat('#dcecff',.3,0,.6,.28); q=random.Random(3)
    for i in range(9):
        x=3+i*2.1; h=9+ (i*5%7)*2.1; tx=(i%3-1)*1.4; tube([(x,-15.4+(i%2)*1.2,.4),(x+tx,-15.6,h)],.13,GUM,g.o); k=Sub(g,x+tx,-15.6,0,1.3,h); k.o.rotation_euler=(math.radians(-14+q.uniform(-8,8)),math.radians(tx*9),0)
        for j in range(8): a0,a1=j*math.pi/4,(j+1)*math.pi/4; o=mesh([(0,0,.5)]+[(r*math.cos(a),r*math.sin(a),z) for r,z in((1.3,.15),(2.3,-.55)) for a in(a0,a1)],[(0,1,2),(1,3,4,2)],cb,False); o.parent=k.o; ip([(0,0,.5),(1.3*math.cos(a0),1.3*math.sin(a0),.18),(2.3*math.cos(a0),2.3*math.sin(a0),-.52)],.05,GUM,k)
        top(k.o,0,0,.6,.14,SICAK[2]); nokta(k,0,-1.4,-1.6,34,(.8,.9,1))
    kayik(g,-14,-18,6,1.25,WOO,1,FL[0]); martilar(g,((-24,2,27,1,20),(-16,4,35,.8,-10),(26,4,33,.9,165)))
@S_('delfi')
def f(g):      # Zeus'un iki kartalı, üç ayaklı kazan, defne
    dizi(g,o_yaprak,10,amp=ampuller('#ffe2a0','#d8ff9a'),yuk=6); kt=nm('#6b4526',.3,1.4,.4,.7,c2='#a8794a'); kus(g,-20,2,30,1.7,kt,18,SIY,.35); kus(g,20,4,32,1.6,kt,165,SIY,.35); ac((0,-20,6)); k=Sub(g,0,-21,0,1.3,.3); cyl((0,0,.4),2.4,.8,MRB,k.o,bevel=.1)
    [tube([(2*math.cos(a),2*math.sin(a),.8),(1.4*math.cos(a),1.4*math.sin(a),5)],.18,BRZ,k.o) for a in(-math.pi/2,math.pi/6,5*math.pi/6)]; lathe(k,[(.4,4),(1.7,4.8),(2,5.8),(2.15,5.9),(1.8,5.7),(0,5.4)],HALKA,n=32); alev(k,0,0,5.6,1.15); [bulut(k,(-.4,.5,0)[i],.4,9.6+i*1.5,.24+.05*i) for i in range(2)]
@S_('rodos')
def f(g):      # şövalye sancakları, Kelebekler Vadisi
    sn=[res(f'sn{i}',lambda c=c:hacli(*c)) for i,c in enumerate((('#b3202a','#f6efe0'),('#1f4f8f','#e8b93c',1),('#f6efe0','#b3202a',1),('#1c1c24','#f6efe0')))]; dizi(g,o_bez(sn,1.6,2.3),8); kk=(mat('#e2560a',.6,0,0,.06),SIY,mat('#f6e2b0',.6,0,0,.2))
    for x,y,z,sc,r in((-23,2,24,1.15,25),(-17,0,33,.9,-20),(23,3,29,1.15,-25),(26,2,20,.8,15),(-26,2,15,.75,-15),(14,-6,33,.8,10)):
        k=Sub(g,x,y,0,sc,z); k.o.rotation_euler=(math.radians(-25),math.radians(r),0); top(k.o,0,0,0,.3,SIY,(1,1,4)); [tube([(0,0,1),(b*.6,-.1,2)],.05,SIY,k.o) for b in(-1,1)]
        for b in(-1,1):
            for f_,m,dy in((1.12,kk[1],.06),(1,kk[0],0)): [setattr(mesh([(b*(.2+(u-.2)*f_),dy,v*f_) for u,v in q],[tuple(range(len(q)))],m,False),'parent',k.o) for q in(((.2,.3),(1.6,2.3),(2.9,2.2),(2.8,.7),(1.6,-.1)),((.2,.1),(1.7,-.1),(2.3,-1.2),(1.4,-2.1),(.5,-1.2)))]
            top(k.o,b*2.1,-.08,1.4,.3,kk[2],(1,.2,1)); top(k.o,b*1.4,-.08,-1,.26,kk[2],(1,.2,1))
    direk(g,-21.5,-9.6,0,17,sn[0],3.6)
    kayik(g,0,-19,4,1.3,WOO,1,FL[0])
@S_('kandiye')
def f(g):      # Minos boğası, pithoslar
    al=nm('#c8421f',.1,.6,.2,.6); dizi(g,o_ucgen([al,nm('#1f5f8f',.1,.6,.1,.7),nm('#e0a02c',.1,.6,.1,.7)]),12,yuk=6); ac((0,-19,18)); B(g,(0,-21,.9),(9,4,1.6),MRB,.15); bacakli(g,-.6,-21.4,1.6,1.45,HALKA,-38,1); nokta(g,0,-27,7,330); ts=nm('#c07a48',.2,.9,.4,.7); ks=mat('#5a2a1c',.6)
    for x in(-13.5,13.5): lathe(g,[(1.2,0),(2.2,2.4),(2.5,4.4),(1.9,6.2),(1.5,6.8),(1.9,7.1),(1.4,7.1)],ts,(x,-18.6,.3),32); [torus((x,-18.6,z),r,.12,ks,g.o) for z,r in((2.7,2.2),(4.7,2.5),(6,2.05))]; [torus((x+e*2.2,-18.6,6),.5,.16,ts,g.o,(90,0,0)) for e in(-1,1)]; nokta(g,x,-23,5,120)
@S_('korfu')
def f(g):      # Paskalya testileri, kumkuat
    dizi(g,o_meyve(nm('#f0901c',.12,3,.3,.4),.5),11); kt=nm('#b9552f',.15,.8,.3,.6); kr=mat('#d0202c',.5,0,.2)
    for x,y,sc in((-14,-16.6,1),(-5,-19.4,1.25),(5,-19.4,1.25),(14,-16.6,1)): cyl((x,y,.75),2.6*sc,.5,WOO,g.o,bevel=.1); k=Sub(g,x,y,0,sc,.9); lathe(k,[(1,0),(1.9,1.8),(2,3),(1.2,4.6),(.9,5),(1.4,5.5),(1,5.5)],kt,n=30); torus((0,0,4.7),1.15,.2,kr,k.o); [top(k.o,e*.75,-1.3,4.75,.65,kr,(1,.35,.6),(0,e*18,0)) for e in(-1,1)]; [mesh([(e*.1,-1.35,4.6),(e*.7,-1.5,4.5),(e*1.1,-2,2.4),(e*.5,-1.95,2.4)],[(0,1,2,3)],kr,False).__setattr__('parent',k.o) for e in(-1,1)]; nokta(k,0,-4,4,90)
    kr2=res('kr',lambda:cizgili('#a81c2c','#e8b93c')); [bez(g.o,x,y-max(w,d)/2-.8,f_*2.7-1,2.6,5,kr2,0,.08) for x,y,w,d,f_ in sorted(EV,key=lambda e:-e[4])[:3]]; martilar(g,((-24,2,27,1,20),(25,4,31,.95,165)))
@S_('yanya')
def f(g):      # göldeki fenerler, kuğular, gümüş çıngıraklar
    def o(g,x,y,z,a,k): lathe(g,[(.72,-1.5),(.6,-.9),(.3,-.35),(0,-.25)],GUM,(x,y,z),18); top(g.o,x,y,z-1.55,.2,HALKA)
    dizi(g,o,8,amp=ampuller('#e6f0ff','#ffe2a0')); ac((-6,-11,11),(8,-9,7)); [kayik(g,x,y,r,1.1,c) for x,y,r,c in((-9,-14.6,8,WOO),(10,-15,-10,FL[2]))]; yf=isik('#ff9a3c',1.5)
    for x,y in((-16,-14),(-3,-20.6),(3,-14),(6,-20),(17,-13.6),(-9,-20)): B(g,(x,y,1.3),(1.3,1.3,1.3),yf,.2); B(g,(x,y,.75),(1.9,1.9,.2),WOO,.05); nokta(g,x,y-1.2,2,30)
    for x,y,rz in((-2,-17,20),(2.6,-17.6,160)): k=Sub(g,x,y,rz,1.1,.7); top(k.o,0,0,.6,1,BEY,(1.7,.95,.8)); [top(k.o,-.4,b*.6,1.1,1,BEY,(1.3,.3,.7),(0,18,0)) for b in(-1,1)]; tube([(1.3,0,.9),(2,0,2),(1.6,0,3),(2,0,3.7)],.24,BEY,k.o); top(k.o,2.2,0,3.75,.36,BEY); cyl((2.75,0,3.6),.16,.7,mat('#e8792c'),k.o,(0,100,0),0,.03)
@S_('kavala')
def f(g):      # renkli kemer ışıkları, üzüm ve şarap fıçıları
    uz=mat('#5a2a6e',.3,0,.6)
    def o(g,x,y,z,a,k): [top(g.o,x+dx,y-.1,z-.5-dz,.33,uz) for dx,dz in((-.4,0),(0,0),(.4,0),(-.2,.5),(.2,.5),(0,1))]; top(g.o,x,y,z-.05,.62,YAP,(1,.4,.5))
    dizi(g,o,8,amp=ampuller('#ffd27a','#d9a6ff')); [nokta(g,-16+i*6.4,-.5+i*.3,z,190,c,.6) for i,c in enumerate(((1,.4,.3),(1,.75,.2),(.3,1,.5),(.2,.7,1),(.6,.4,1),(1,.35,.7))) for z in(5,14)]; ac((0,-20,12)); fc=nm('#8a5a2e',.3,1.4,.6,.7)
    for x,y,z in((-3.2,-21,2.4),(0,-21,2.4),(3.2,-21,2.4),(-1.6,-21,5.1),(1.6,-21,5.1)): lathe(g,[(0,-1.7),(1.2,-1.7),(1.55,0),(1.2,1.7),(0,1.7)],fc,(x,y,z-.7),28,(90,0,0)); [torus((x,y+e*1.0,z-.7),1.42,.09,DIREK,g.o,(90,0,0)) for e in(-1,1)]
    nokta(g,0,-27,6,260); martilar(g,((-24,2,29,1,20),(25,4,33,.95,165)))
@S_('olimpia')
def f(g):      # meşale, zeytin çelenkleri, koşucular
    dizi(g,o_yaprak,10,amp=ampuller('#ffe2a0','#ffb45c'),yuk=6); ac((0,-19,16)); k=Sub(g,0,-21,0,1.2,.3); lathe(k,[(2.2,0),(2.2,.8),(1.2,1.2),(.9,5.6),(1.7,6.4),(2.2,7.4),(1.9,7.4),(0,6.8)],MRB,n=36); torus((0,0,7.3),2.1,.16,HALKA,k.o); alev(k,0,0,7,1.7)
    for x,e in((-11.5,1),(11.5,-1)): q=insan(g,x,-19.8,.3,1.25,BEY,.95,None,'el',0,BEY,HALKA); torus((0,0,5.7),.68,.12,YAP,q.o,(12,0,0)); cyl((e*1.6,0,6.6),.12,1.4,HALKA,q.o,bevel=0,r2=.28); alev(q,e*1.6,0,7.2,.42)
@S_('kalambaka')
def f(g):      # keşişlerin ağ asansörü, çanlar, kartallar
    cn=mat('#c98a2c',.3,.8,.3); dizi(g,lambda g,x,y,z,a,k:(lathe(g,[(.8,-1.7),(.62,-1),(.4,-.4),(0,-.3)],cn,(x,y,z),18),top(g.o,x,y,z-1.75,.22,SIY)),7); kt=nm('#6b4526',.3,1.4,.4,.7,c2='#a8794a'); kus(g,-21,2,33,1.35,kt,18,SIY,.35); kus(g,24,4,34,1.2,kt,165,SIY,.35)
    B(g,(19.6,3,20.6),(7,.5,.5),WOO,.05); ip([(22.6,3,20.6),(22.6,3,12.4)],.12,IPM,g); o=ball((22.6,3,10.4),2.2,IPM,g.o,(1,1,1.05)); w_=o.modifiers.new('w','WIREFRAME'); w_.thickness=.06; bpy.data.meshes; B(g,(22.6,3,9.6),(2.2,2,1.8),WOO,.1); top(g.o,22.6,2.6,11.2,.7,FL[1]); nokta(g,22,-3,11,200)
    o.data=o.data.copy(); import bmesh; bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=12,v_segments=8,radius=2.2); bm.to_mesh(o.data); bm.free(); o.data.materials.clear(); o.data.materials.append(IPM)
    [(top(g.o,x,y,z,.42,LAMBA),nokta(g,x,y-2,z+1,120)) for x,y,z in((-13,1,23),(1,4,31),(14,1,21))]
@S_('nafplio')
def f(g):      # komboloi (tespih) ve yelkenliler
    kh=mat('#c8660a',.15,0,.9); dizi(g,lambda g,x,y,z,a,k:(top(g.o,x,y,z-.1,.46,kh),k%13==6 and [top(g.o,x,y,z-.9-i*.62,.36 if i<2 else .3,(HALKA,KRM,KRM)[i],(1,1,1 if i<1 else 1.6)) for i in range(3)]),13,amp=ampuller('#ffd27a','#fff4e0')); kayik(g,-14,-16.8,8,1.15,WOO,1,FL[0]); kayik(g,16,-16,-8,1.1,FL[2],1,FL[5]); martilar(g); direk(g,-22,-9,0,17,GRB,7.5)
@S_('kefalonya')
def f(g):      # caretta caretta, mavi fenerler
    dizi(g,o_fener(ampul3('#4aa8e8','#8fd6ff','#ffe2a0')),7,amp=ampuller('#8fd0ff','#ffffff')); kb=nm('#8a5a2e',.35,1.8,.6,.5,c2='#c08a44'); dr=nm('#c9a56a',.25,2,.4,.6)
    for x,y,rz,sc in((-9,-18.4,20,1.35),(1,-19.6,-15,1.6),(11,-17.8,35,1.25)): k=Sub(g,x,y,rz,sc,.7); top(k.o,0,0,.3,1,kb,(1.9,1.45,.85)); top(k.o,2.2,0,.45,.55,dr,(1.2,.9,.9)); [top(k.o,a,b*1.6,.2,1,dr,(q,.42,.14),(0,0,b*r_)) for a,q,r_ in((1.1,1.3,125),(-1.4,.75,60)) for b in(-1,1)]; nokta(k,1,-3,4,80,(.8,.95,1))
    kayik(g,-17,-14.4,8,.8,FL[0],1); martilar(g)
exec(compile(open(D+'/italya_sus.py').read(),'italya_sus.py','exec'))      # İtalya'nın şenlikleri
