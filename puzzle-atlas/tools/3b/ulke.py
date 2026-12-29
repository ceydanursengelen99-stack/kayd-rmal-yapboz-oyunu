# Ülke haritasının 3B arazisi: python ulke.py <tr|gr|it> <bölge: tr ve it 0-4, gr 0-2> <çıktı.png> [ölçek] [örnek]
# Arazi tek parça ve tohumludur; bölgeler ayrı ayrı çizilip tools/3b/topla.py ulke ile dikişsiz eklenir.
# Ekran birimi: genişlik 200, bölüm aralığı 53. Aynı sayılar js/yol.js içindeki YOL.x / YOL.y'de de var; biri değişirse öteki de değişmeli.
import sys,os,random,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter1d
from scipy.spatial import cKDTree
from ortak import *
C,REG,OUT=sys.argv[1],int(sys.argv[2]),sys.argv[3]; Q=float(sys.argv[4]) if len(sys.argv)>4 else 4.2; SM=int(sys.argv[5]) if len(sys.argv)>5 else 56
# NB: bölüm sayısı, ZN: aşağıdan yukarıya bölgelerin manzara türü (SLO, renk ve bitki listelerinin sırası)
NB=26 if C=='gr' else 50; ZN=[0,1,4] if C=='gr' else [0,1,2,3,4]; ZL=len(ZN)
W=float(os.environ.get('EN','240')); XW=W+8                       # yarı genişlik: ±100 telefonda görünen orta şerit, ötesi geniş ekranın manzarası
STEP,BOT,TOP=53,62,120; HT=BOT+(NB-1)*STEP+TOP; A=math.radians(39); SA,CA=math.sin(A),math.cos(A); PAD=8
nx=lambda i:50*math.sin(i*.95)
ny=lambda i:BOT+(i-1)*STEP
CUT=[0]+[ny(10*k+.5)+STEP*.5 for k in range(1,ZL)]+[HT]          # bölge sınırları (alttan)
UC=90                                                            # ilk bölge aşağıya, son bölge yukarıya bu kadar uzar: üst ve alt çubukların arkası da manzara
V0,V1=CUT[REG]-PAD if REG else -UC,CUT[REG+1]+PAD if REG<ZL-1 else HT+UC
RN=np.random.RandomState({'tr':5,'gr':9,'it':14}[C]); G=[RN.rand(64,64) for _ in range(12)]; R=random.Random(100*REG+{'tr':1,'gr':2,'it':3}[C])
def fbm(x,y,f,o=4,k=0):
    if np.ndim(x)==0: return float(fbm(np.array([x],float),np.array([y],float),f,o,k)[0])
    x,y=np.asarray(x,float),np.asarray(y,float); s=0;a=1;t=0
    for i in range(o): s=s+a*map_coordinates(G[(i+k)%12],[(y*f+7.3*i)%64,(x*f+3.1*i)%64],order=3,mode='grid-wrap'); t+=a; a*=.5; f*=2.03
    return s/t*2-1
S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---- yükseliş: v (ekran yüksekliği) → z
SLO=[.27,.36,0,.32,.36] if C=='tr' else [.2,.32,0,.3,.4] if C=='gr' else [.2,.32,0,.3,.38]; SLO=[SLO[z] for z in ZN]
vv=np.arange(-400,HT+500,1.); sl=np.array([SLO[min(ZL-1,max(0,sum(v>=c for c in CUT[1:ZL])))] for v in vv]); sl=gaussian_filter1d(sl,26); zz=np.cumsum(sl); zz-=np.interp(0,vv,zz); yy=(vv-zz*CA)/SA
v2z=lambda v:np.interp(v,vv,zz); v2y=lambda v:np.interp(v,vv,yy); y2v=lambda y:np.interp(y,yy,vv)
# ---- yol: SVG'deki eğrinin aynısı
P=[]
for i in range(0,NB+1):
    a,b=(nx(max(i,1)) if i else nx(1)-14,ny(i) if i else -26),(nx(i+1),ny(i+1)) if i<NB else (nx(NB)*.2,ny(NB)+44); m=(a[1]+b[1])/2
    for t in np.linspace(0,1,40,endpoint=False): u=1-t; P.append((u**3*a[0]+3*u*u*t*a[0]+3*u*t*t*b[0]+t**3*b[0],u**3*a[1]+3*u*u*t*m+3*u*t*t*m+t**3*b[1]))
P=np.array(P); PW=np.c_[P[:,0],v2y(P[:,1])]; TW=cKDTree(PW); TS=cKDTree(P); NS=cKDTree([(nx(i),ny(i)) for i in range(1,NB+1)])
rx=lambda v:np.interp(v,P[:,1],P[:,0])
chest=[(26 if nx(10*k+1)<nx(10*k) else -26)*2 for k in range(1,ZL)]+[46]; CH=[(c,ny(min(NB,10*(k+1)))+27) for k,c in enumerate(chest)]; CHT=cKDTree(CH)
# ---- arazi
RES=.62; Y0,Y1=v2y(V0-70),v2y(V1+60); xs=np.arange(-XW,XW+.1,RES); ys=np.arange(Y0,Y1,RES); X,Y=np.meshgrid(xs,ys); V=y2v(Y)
sea=np.zeros_like(V); 
SEA={'tr':[2],'gr':[0],'it':[0,2]}[C]
for k in SEA: sea=np.maximum(sea,(lambda V:S(CUT[k]-(200 if k==0 else -26),CUT[k]+(-150 if k==0 else 40),V)*(1-S(CUT[k+1]-46,CUT[k+1]+4,V)))(V+20*fbm(X,Y,.02,3,1)))
nz=fbm(X,Y,.021,4); n2=fbm(X,Y,.07,4,3); n3=fbm(X,Y,.3,3,6)
d,_=TW.query(np.c_[X.ravel(),Y.ravel()]); d=d.reshape(X.shape)
L=74; w=V+16*nz+7*n2; fq=np.floor(w/L); fr=w/L-fq; zs=v2z((fq+S(.62,.97,fr)+.16)*L-10); zr=v2z(V)
Zt=np.where(True,zr+(zs-zr)*S(9,22,d),0)+1.4*n2*S(8,16,d)+.5*n3*S(7,12,d)
rivv=[ny(i) for i in ((15.1,) if C=='gr' else (14.15,34.6))]
for v in rivv: k=1-S(20,52,np.abs(V-v)); Zt=Zt*(1-k)+(zr+1.2*n2*S(8,16,d))*k
AX=np.abs(X); hill=(np.maximum(0,fbm(X,Y,.028,3,5))*26*S(16,40,d)+S(96,190,AX)*(14+34*np.maximum(0,fbm(X,Y,.013,4,2)+.25)))*(1-sea); Zt+=hill*np.prod([S(16,46,np.abs(V-v)) for v in rivv],0)
RX=rx(V); side=-np.sign(RX+1e-6)
# deniz: yolun açık yanında kıyı
SL=v2z((CUT[2]+CUT[3])/2)-3.2 if C=='tr' else None
def sealevel(V): return np.where(V<CUT[1]+30,v2z(np.clip(V,0,None))-3.4,v2z(CUT[2]+60)-3.4) if C!='tr' else np.full_like(V,v2z(CUT[2]+60)-3.4)
shore=d-(19+13*nz+6*n2); isl=S(.1,.32,fbm(X,Y,.018,3,8))
Zsea=sealevel(V)+3.2-np.clip(shore*.42,-4,9)+S(14,40,shore)*isl*15
Zt=Zt*(1-sea)+np.where(d<11,Zt,np.minimum(Zt,Zsea+0))*sea
PADS=[]
def pocket(k): i=(math.pi/2+k*math.pi)/.95; return (1 if math.sin(i*.95)<0 else -1),ny(i)      # yolun karşısındaki boşluk: yan, v
def pad(x,v,r,dz=0,f=1): PADS.append((x,v,r,dz,f))
# dere (bölge 1 ve 3): yolu taş köprüyle geçer
RIV=[15.1] if C=='gr' else [14.15,34.6]; rivv=[ny(i) for i in RIV]
rv=np.full_like(V,99.)
for v in rivv:
    q=np.abs(V-v-9*np.sin(X*.045)-4*np.sin(X*.11)); h=v2z(v)-4.6; k=1-S(5.5,12,q); Zt=Zt*(1-k)+(h-3*(1-S(0,6,q)))*k; rv=np.minimum(rv,q)
edge=np.full_like(X,-99.)                                       # arazi kesilmez: iki yana ve aşağıya sürer, üstte sis örter (css)
CDV={3:4,6:8,9:12,12:16}                                        # şehirlerin altı hep kara: kıyı ve kenar şehri yutmasın
NC=8 if C=='gr' else 15                                          # şehir sayısı
from scipy.ndimage import gaussian_filter as GF
Zt-=(S(-2.6,.2,edge)*11+S(.2,3.4,edge)*13)*(1-sea)+S(-2.4,.5,edge)*2.5*sea
def setpads():
    global Zt
    for x,v,r,dz,f in PADS:
        y=v2y(v); q=np.hypot(X-x,(Y-y)*1.0); z=float(np.median(Zt[(q<r*.8)])) if (q<r*.8).any() else float(v2z(v)); z=max(z,float(sealevel(np.array([v]))[0])+2.2) if float(sea[(q<r).nonzero()].max(initial=0))>.4 else z; z+=min(dz,1.5); k=(1-S(r*.85,r*1.5,q))*S(9,17,d)*f; Zt=Zt*(1-k)+(z+.3*n3)*k
def ground(x,y):
    i=(y-Y0)/RES; j=(x+XW)/RES; return float(map_coordinates(Zt,[[i],[j]],order=1,mode='nearest')[0])
# ---- malzemeler
def nm(c,var=.18,sc=.5,bump=.35,rough=.8,kind='n',c2=None,dist=.6,spec=.3):
    m=bpy.data.materials.new('n'); m.use_nodes=True; N=m.node_tree.nodes; K=m.node_tree.links.new; b=next(n for n in N if n.type=='BSDF_PRINCIPLED'); g=N.new('ShaderNodeTexCoord')
    if kind=='tile': t=N.new('ShaderNodeTexWave'); t.wave_type='BANDS'; t.bands_direction='X'; t.inputs['Scale'].default_value=sc; t.inputs['Distortion'].default_value=.6; t.inputs['Detail'].default_value=2
    elif kind=='brick': t=N.new('ShaderNodeTexBrick'); t.inputs['Scale'].default_value=sc; t.inputs['Color1'].default_value=(1,1,1,1); t.inputs['Color2'].default_value=(.6,.6,.6,1); t.inputs['Mortar'].default_value=(.1,.1,.1,1); t.inputs['Mortar Size'].default_value=.018
    elif kind=='v': t=N.new('ShaderNodeTexVoronoi'); t.inputs['Scale'].default_value=sc
    else: t=N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=sc; t.inputs['Detail'].default_value=9; t.inputs['Roughness'].default_value=.68
    o=t.outputs[0]
    if kind=='brick':
        mp=N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(math.radians(90),0,0); K(g.outputs['Object'],mp.inputs[0]); K(mp.outputs[0],t.inputs['Vector'])
    else: K(g.outputs['Object'],t.inputs['Vector'])
    r=N.new('ShaderNodeValToRGB'); a=lin(c); e=r.color_ramp.elements; e[0].position=.28; e[1].position=.72; e[0].color=[x*(1-var*1.6) for x in a[:3]]+[1]; e[1].color=lin(c2) if c2 else [min(1,x*(1+var)) for x in a[:3]]+[1]
    K(o,r.inputs[0]); K(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=spec
    u=N.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=dist; K(o,u.inputs['Height']); K(u.outputs[0],b.inputs['Normal']); return m
s=reset(int(2*W*Q),int(round((V1-V0)*Q)),SM); s.cycles.max_bounces=4; s.cycles.diffuse_bounces=2
STN=nm('#cdb48a',.24,.35,.5,.85,'brick'); STN2=nm('#a98f6a',.25,.4,.5,.85,'brick'); TUF=nm('#c9a279',.3,.22,1,.95,c2='#ecdcc0',dist=2.2); CAP=nm('#7d5a43',.35,.3,.7,.9,dist=1); WHT=nm('#f1eee6',.1,.6,.3,.85); MRB=nm('#d9ccb2',.2,.7,.5,.8); ROF=nm('#a9553a',.3,1.3,.9,.75,'tile',dist=.7); ROF2=nm('#94472f',.3,1.3,.9,.75,'tile',dist=.7); WOO=nm('#6b4a30',.3,.9,.5,.7); BLU=nm('#2c62a8',.18,.6,.2,.6); LEA=nm('#6d7f8d',.2,.4,.2,.55); GOL=mat('#ffc22e',.25,.8,.4); GLS=mat('#26343f',.14,.1,.5); RDC=mat('#c23b40',.75,0,0); WPL=nm('#ece4d3',.1,.6,.2,.85)
BLD=[nm(c,.12,.4,.25,.8) for c in ('#dcc39a','#d0ab86','#e5d8bf','#c99d7a','#d9bcab','#bfb090')]
TRV=nm('#ffffff',.06,.4,.35,.35,c2='#ffffff'); ROCK=nm('#6f6a64',.4,.16,1,.95,c2='#a9a196',dist=2.4); SNOW=nm('#ffffff',.04,.3,.3,.5)
def watermat(c1,c2,k=.25):
    m=nm(c1,.1,.12,.16,.06,c2=c2,dist=.5,spec=.7); b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); K=m.node_tree.links.new; r=next(n for n in m.node_tree.nodes if n.type=='VALTORGB'); K(r.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=k; b.inputs['Coat Weight'].default_value=.6; return m
WSEA=watermat('#0f6d96','#2b9db0',.1); WPOOL=watermat('#5fb9c6','#a9dfe0',.16); WRIV=watermat('#2a86a3','#74bfc6',.1)
def shore(m):      # sığ su: köşe rengindeki R sığlık, G köpük. Kıyıya yumuşak geçer
    N=m.node_tree.nodes; K=m.node_tree.links.new; b=next(n for n in N if n.type=='BSDF_PRINCIPLED'); r=next(n for n in N if n.type=='VALTORGB'); a=N.new('ShaderNodeAttribute'); a.attribute_name='c'; sp=N.new('ShaderNodeSeparateColor'); K(a.outputs['Color'],sp.inputs[0]); src=r.outputs[0]
    for o,c in (('Red','#8fd3cf'),('Green','#f4faf8')):
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; K(sp.outputs[o],x.inputs[0]); K(src,x.inputs[6]); x.inputs[7].default_value=lin(c); src=x.outputs[2]
    K(src,b.inputs['Base Color']); K(src,b.inputs['Emission Color'])
shore(WSEA)
def mesh(VV,FF,m,smooth=True,name='x'):
    me=bpy.data.meshes.new(name); me.from_pydata(VV,[],FF); 
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if m: me.materials.append(m)
    o=bpy.data.objects.new(name,me); s.collection.objects.link(o); return o
def obj(me,loc,rz=0,sc=1,m=None):
    o=bpy.data.objects.new('i',me); s.collection.objects.link(o); o.location=loc; o.rotation_euler=(0,0,rz); o.scale=(sc,sc,sc) if not isinstance(sc,tuple) else sc; return o
# ---- bitkiler: birkaç ayrıntılı örnek, çok sayıda kopya
def leafmat(c,c2,kind='n',sc=1.1): return nm(c,.42,sc,.9,.85,kind,c2,1.0,.12)
def leafisl(c,c2):                                   # her yaprağın tonu ayrıdır, ışığı biraz geçirir
    m=bpy.data.materials.new('y'); m.use_nodes=True; N=m.node_tree.nodes; K=m.node_tree.links.new; b=next(n for n in N if n.type=='BSDF_PRINCIPLED'); g=N.new('ShaderNodeNewGeometry'); q=N.new('ShaderNodeValToRGB'); e=q.color_ramp.elements; a=lin(c); e[0].color=[x*.85 for x in a[:3]]+[1]; e[1].color=lin(c2); K(g.outputs['Random Per Island'],q.inputs[0]); K(q.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.62; b.inputs['Specular IOR Level'].default_value=.22; b.inputs['Transmission Weight'].default_value=0; return m
def leafy(o,mt,n=1500,sz=.62,seed=0,lift=.35):       # yüzeye n yaprak eker; alttaki gövde koyu kalır
    q=np.random.RandomState(seed); me=o.data; V=np.array([v.co[:] for v in me.vertices]); T=np.array([p.vertices[:3] for p in me.polygons]); A,B_,C_=V[T[:,0]],V[T[:,1]],V[T[:,2]]; nn=np.cross(B_-A,C_-A); ar=np.linalg.norm(nn,axis=1); nn/=np.maximum(ar,1e-9)[:,None]; i=q.choice(len(T),n,p=ar/ar.sum()); u,v=q.rand(n),q.rand(n); f=u+v>1; u[f],v[f]=1-u[f],1-v[f]
    P=A[i]+u[:,None]*(B_-A)[i]+v[:,None]*(C_-A)[i]+nn[i]*q.uniform(-.1,lift,n)[:,None]; d=nn[i]+q.normal(0,.55,(n,3))+np.array([0,0,.35]); d/=np.linalg.norm(d,axis=1)[:,None]; t=np.cross(d,q.normal(0,1,(n,3))); t/=np.linalg.norm(t,axis=1)[:,None]; w=np.cross(d,t); s_=sz*q.uniform(.6,1.25,n)[:,None]
    VV=np.concatenate([P-t*s_,P-w*s_*.55,P+t*s_,P+w*s_*.55]); I=np.arange(n); FF=[tuple(x) for x in np.c_[I,I+n,I+2*n,I+3*n]]; k=len(V)
    ob=[tuple(p.vertices) for p in me.polygons]; nm_=bpy.data.meshes.new('y'); nm_.from_pydata(np.r_[V*np.array([.93,.93,.95]),VV].tolist(),[],ob+[tuple(a+k for a in x) for x in FF]); nm_.materials.append(me.materials[0]); nm_.materials.append(mt); nm_.polygons.foreach_set('material_index',[0]*len(ob)+[1]*n); nm_.polygons.foreach_set('use_smooth',[True]*(len(ob)+n)); bpy.data.objects.remove(o); r_=bpy.data.objects.new('y',nm_); s.collection.objects.link(r_); return r_
def clump(seed,blobs,sub=3,am=.42,fr=.9):
    VV=[];FF=[]; q=random.Random(seed)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1); b=bpy.context.object; bv=np.array([v.co[:] for v in b.data.vertices]); bf=[tuple(p.vertices) for p in b.data.polygons]; bpy.data.objects.remove(b)
    from mathutils import noise as mn
    for (x,y,z,r) in blobs:
        off=len(VV); sd=Vector((q.random()*50,q.random()*50,q.random()*50))
        for p in bv: k=1+am*mn.noise(Vector(p)*fr*2.4+sd)+am*.6*mn.noise(Vector(p)*fr*6+sd); VV.append((x+p[0]*r*k,y+p[1]*r*k,z+p[2]*r*k*.92))
        FF+=[tuple(i+off for i in f) for f in bf]
    return VV,FF
def addtrunk(o,h,r,m=WOO):
    me=o.data; me.materials.append(m); n=len(me.vertices); k=8; me2=[(r*(1-.4*t)*math.cos(a*2*math.pi/k),r*(1-.4*t)*math.sin(a*2*math.pi/k),h*t) for t in (0,1) for a in range(k)]
    VV=[v.co[:] for v in me.vertices]+me2; FF=[tuple(p.vertices) for p in me.polygons]; nf=len(FF); FF+=[(n+a,n+(a+1)%k,n+k+(a+1)%k,n+k+a) for a in range(k)]
    nme=bpy.data.meshes.new('t'); nme.from_pydata(VV,[],FF); [nme.materials.append(x) for x in me.materials]; nme.polygons.foreach_set('use_smooth',[True]*len(FF)); nme.polygons.foreach_set('material_index',[0]*nf+[1]*k); return nme
GREEN=[('#3f7030','#9ab550'),('#4d7a32','#aabf58'),('#336638','#80a650')]
TREE=[];BUSH=[];FLOW=[];PINE=[];CYP=[];OLV=[];PALM=[]
for k in range(3):
    q=random.Random(k); bl=[(0,0,9.5,4.4)]+[(4*math.cos(a)*q.uniform(.7,1.1),4*math.sin(a)*q.uniform(.7,1.1),7.5+q.uniform(-1,2.4),q.uniform(2.4,3.4)) for a in np.linspace(0,6.28,7)[:-1]]; VV,FF=clump(k,bl); o=leafy(mesh(VV,FF,leafmat(GREEN[k][0],GREEN[k][0])),leafisl(*GREEN[k]),3000,.62,k); TREE.append(addtrunk(o,8,.8)); bpy.data.objects.remove(o)
    VV,FF=clump(k+9,[(q.uniform(-2,2),q.uniform(-2,2),1.2,q.uniform(1.4,2.3)) for _ in range(5)]); o=leafy(mesh(VV,FF,leafmat(GREEN[k][0],GREEN[k][0])),leafisl(*GREEN[k]),1100,.5,k+3); BUSH.append(o.data); bpy.data.objects.remove(o)
    VV,FF=clump(k+9,[(q.uniform(-2.2,2.2),q.uniform(-2,2),1.4,q.uniform(1.4,2.4)) for _ in range(6)]); o=leafy(leafy(mesh(VV,FF,leafmat('#35592a','#35592a')),leafisl('#3a6329','#7a9644'),700,.45,k+6),leafisl(('#b03a6c','#c2558a','#a03468')[k],('#e79cbc','#efb9cf','#d988ae')[k]),700,.42,k+9,.6); FLOW.append(o.data); bpy.data.objects.remove(o)
    VV,FF=clump(k+20,[(q.uniform(-2.6,2.6),q.uniform(-2.6,2.6),6+q.uniform(-1.2,1.6),q.uniform(1.8,2.8)) for _ in range(8)]); o=leafy(mesh(VV,FF,leafmat('#5b6b45','#5b6b45')),leafisl('#68794f','#b0b98c'),2600,.5,k+12); OLV.append(addtrunk(o,5,1.0)); bpy.data.objects.remove(o)
    VV=[];FF=[]; n=26
    for l in range(6):
        z0=2.2+l*2.35; r0=4.2*(1-l/6.6); off=len(VV); VV.append((0,0,z0+4.1))
        for a in range(n): rr=r0*(1 if a%2 else .68)*q.uniform(.85,1.12); VV.append((rr*math.cos(a*6.283/n),rr*math.sin(a*6.283/n),z0-(.7 if a%2 else 0)+q.uniform(-.2,.2)))
        FF+=[(off,off+1+a,off+1+(a+1)%n) for a in range(n)]
    o=mesh(VV,FF,leafmat(('#1f4630','#284f33','#1b3f2f')[k],('#4f7d4d','#5f8a51','#436f4a')[k]),False); PINE.append(addtrunk(o,4,.7)); bpy.data.objects.remove(o)
    VV,FF=clump(k+30,[(0,0,2.5+i*1.9,1.9*(1-(i/8.)**2.2)+.25) for i in range(8)],3,.3); o=leafy(mesh(VV,FF,leafmat('#24452c','#24452c')),leafisl('#34603c','#729a58'),1900,.42,k+15,.2); CYP.append(o.data); bpy.data.objects.remove(o)
def palm(k):
    q=random.Random(k); VV=[];FF=[]
    for i in range(11):
        a=i*.571+q.uniform(-.1,.1); L=q.uniform(5.4,6.6); c,sn=math.cos(a),math.sin(a); off=len(VV)
        for t in np.linspace(0,1,9): r=L*t; h=12.6+2*t-6.4*t*t; wd=1.05*math.sin(math.pi*min(.97,t*.88+.1)); VV+=[(r*c-wd*sn,r*sn+wd*c,h-.55),(r*c,r*sn,h),(r*c+wd*sn,r*sn-wd*c,h-.55)]
        for j in range(8): b=off+j*3; FF+=[(b,b+1,b+4,b+3),(b+1,b+2,b+5,b+4)]
    o=mesh(VV,FF,leafmat('#3d6b33','#8fa951')); x=addtrunk(o,12.6,.55); bpy.data.objects.remove(o); return x
PALM=[palm(1),palm(2)]
GRASS=[]
for k in range(3):                                   # ot kümeleri
    q=np.random.RandomState(k+40); VV=[];FF=[]
    for i in range(46): a,rr=q.uniform(0,6.28),q.uniform(0,1.5)**1.0; x_,y_=rr*math.cos(a),rr*math.sin(a); h=q.uniform(.5,1.35); b_=q.uniform(0,6.28); w_=.075; lx,ly=q.normal(0,.35,2); o_=len(VV); VV+=[(x_-w_*math.cos(b_),y_-w_*math.sin(b_),-.2),(x_+w_*math.cos(b_),y_+w_*math.sin(b_),-.2),(x_+lx,y_+ly,h)]; FF.append((o_,o_+1,o_+2))
    o=mesh(VV,FF,leafisl(('#4f6b2c','#5d7431','#6b7a3a')[k],('#93a552','#a3ad5a','#b5b26a')[k]),False); GRASS.append(o.data); bpy.data.objects.remove(o)
# ---- yapılar (yerel birim ≈ ekran birimi)
class Grp:
    def __init__(g,x,v,rz=0,sc=1,dz=0):
        y=float(v2y(v)); g.o=bpy.data.objects.new('g',None); s.collection.objects.link(g.o); g.o.location=(x,y,ground(x,y)+dz); g.o.rotation_euler=(0,0,math.radians(rz)); g.o.scale=(sc,)*3; FOOT.append((x,y,11*sc)); g.x,g.v,g.sc=x,v,sc
FOOT=[]; HER=[]
def B(g,loc,size,m,bev=.15,rot=(0,0,0)): return box(loc,size,m,g.o,bev,rot)
def lathe(g,Pf,m,loc=(0,0,0),n=40,rot=(0,0,0)):
    VV=[(q*math.cos(i*2*math.pi/n),q*math.sin(i*2*math.pi/n),h) for q,h in Pf for i in range(n)]; FF=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(Pf)-1) for i in range(n)]
    o=mesh(VV,FF,m); o.parent=g.o; o.location=loc; o.rotation_euler=[math.radians(a) for a in rot]
    e=o.modifiers.new('e','EDGE_SPLIT'); e.split_angle=.7; return o
def gable(g,loc,w,d,h,m,ov=.7):
    w+=ov*2; d+=ov*2; x,y,z=loc; o=mesh([(-w/2,-d/2,0),(w/2,-d/2,0),(w/2,d/2,0),(-w/2,d/2,0),(-w/2,0,h),(w/2,0,h)],[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4),(3,2,1,0)],m,False); o.parent=g.o; o.location=loc; return o
def hip(g,loc,w,d,h,m,ov=.7):
    w+=ov*2; d+=ov*2; k=max(0,(w-d)/2); o=mesh([(-w/2,-d/2,0),(w/2,-d/2,0),(w/2,d/2,0),(-w/2,d/2,0),(-k,0,h),(k,0,h)],[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4),(3,2,1,0)],m,False); o.parent=g.o; o.location=loc; return o
def win(g,x,y,z,w=1,h=1.7,fr=WPL,side=0):
    if side: B(g,(x,y,z),(.25,w+.4,h+.4),fr,.05); B(g,(x+.1*side,y,z),(.25,w,h),GLS,.03)
    else: B(g,(x,y,z),(w+.4,.25,h+.4),fr,.05); B(g,(x,y-.1,z),(w,.25,h),GLS,.03)
def bldg(g,x,y,w,d,fl,m=None,roof=ROF,aw=0,z=0):
    h=fl*3.3+.6; m=m or R.choice(BLD); B(g,(x,y,z+h/2-2),(w,d,h+4),m); B(g,(x,y,z+h),(w+.7,d+.7,.5),MRB); hip(g,(x,y,z+h+.2),w,d,w*.26+1,roof)
    n=max(2,int(w/2.4))
    for f in range(fl):
        for i in range(n):
            a=x-w/2+(i+.5)*w/n
            if f==0 and aw: continue
            win(g,a,y-d/2-.05,z+2+f*3.3,1,1.8)
            if f and (i+f)%2==0: B(g,(a,y-d/2-.5,z+.85+f*3.3),(1.8,.8,.18),MRB,.04)
        for i in range(max(1,int(d/3))):
            b=y-d/2+(i+.5)*d/max(1,int(d/3))
            for q in(-1,1): win(g,x+q*(w/2+.05),b,z+2+f*3.3,1,1.8,side=q)
    if aw: B(g,(x,y-d/2-.05,z+1.3),(w*.8,.3,2.3),GLS); B(g,(x,y-d/2-1,z+2.9),(w*.92,2.2,.25),RDC if aw==1 else MRB,.05,(24,0,0))
    B(g,(x+w*.25,y+d*.12,z+h+w*.2+1),(.8,.8,2),STN)
def chimney(g,x,y,q,h):
    k=R.random()*9; o=lathe(g,[(q*1.25,-3),(q*1.02,h*.12),(q*.86,h*.35),(q*.6,h*.62),(q*.42,h*.8),(q*.36,h*.84)],TUF,(x,y,0)); 
    for v in o.data.vertices: p=v.co; f=1+.22*float(fbm(p.x*3+k*9,p.z*1.7+p.y*3,.12,3)); v.co.x*=f; v.co.y*=f
    c=lathe(g,[(q*.34,h*.82),(q*.74,h*.85),(q*.66,h*.93),(q*.32,h*1.06),(0,h*1.13)],CAP,(x+q*.05,y,0))
    for v in c.data.vertices: p=v.co; f=1+.25*float(fbm(p.x*4+k,p.z*2+p.y*4,.15,3)); v.co.x*=f; v.co.y*=f
    for i in range(3 if q>3 else 1): a=R.uniform(-1,1); z=h*R.uniform(.16,.5); r=q*(1.0-z/h*.72); B(g,(x+r*math.sin(a),y-r*math.cos(a)*.98,z),(q*.26,.5,q*.36),mat('#5a3a28',.9,0,0),.1,(0,0,math.degrees(a)))
def cappadocia(x,v,n=8,sc=1,w=26):
    pad(x,v,20*sc)
    def f():
        g=Grp(x,v,0,sc)
        for i in range(n): a=i*2.4; r=w*.5*math.sqrt((i+.3)/n); chimney(g,r*math.cos(a)*1.15,r*math.sin(a)*1.3,R.uniform(3,5.2)*(1.15 if i==0 else .85),R.uniform(13,25))
    HER.append(f)
def galata(x,v,sc=1):
    pad(x,v,30*sc)
    def f():
        g=Grp(x,v,-16,sc); r=6.2; b=26
        lathe(g,[(r+.5,-3),(r+.3,1),(r,1.4),(r*.97,b*.72),(r+.5,b*.74),(r+.5,b*.77),(r*.96,b*.78),(r*.95,b),(r+1.3,b+1),(r+1.5,b+1.2),(r+1.5,b+2.4),(r+1.2,b+2.5),(r+1.2,b+1.7),(r-.9,b+1.6),(r-.9,b+6.4),(r+.2,b+6.8),(r+.2,b+7.3)],STN,n=56)
        lathe(g,[(r+.6,b+7.2),(r*.62,b+12),(r*.3,b+17),(.2,b+21.5)],LEA,n=56); lathe(g,[(.5,b+21),(.6,b+22),(.15,b+24.5),(0,b+25)],GOL,n=12)
        for z,k in ((5,5),(11,5),(16.5,7),(22,9)):
            for i in range(k): a=(i-(k-1)/2)*(150/k); t=math.radians(a); B(g,((r+.02)*math.sin(t),-(r+.02)*math.cos(t),z),(.9,.5,1.9),GLS,.1,(0,0,a))
        for i in range(9): a=(i-4)*20; t=math.radians(a); B(g,((r-.85)*math.sin(t),-(r-.85)*math.cos(t),b+4),(1.1,.5,3),GLS,.1,(0,0,a))
        for a,b2,w,d,fl,aw in ((-14,6,8,8,4,0),(-14.5,-5,8,8,3,1),(14,7,9,8,4,0),(14.5,-4,8,8,3,2),(-6,16,9,7,4,0),(6,17,9,7,5,0),(-14,-15.5,8,7,2,1),(13,-15,9,7,2,1),(-23,1,7,8,3,0),(23,2,7,8,3,0),(-23,-10,7,7,2,2),(22.5,-9,7,7,2,0),(17,17,8,7,4,0),(-17,17,9,7,3,0)): bldg(g,a,b2,w,d,fl,None,R.choice([ROF,ROF2]),aw)
        for i in range(5): B(g,(-3+i*2.2,-14-(i%2)*2,.9),(1.1,1.1,.2),WPL,.05); B(g,(-3+i*2.2,-14-(i%2)*2,.4),(.2,.2,1),WOO,.02)
        for p in ((-9.5,-11),(9.5,-10.5),(-9.6,1),(9.8,2)): obj(FLOW[R.randrange(3)],(0,0,0),R.random()*6,.75).parent=g.o; g.o.children[-1].location=(*p,.2)
    HER.append(f)
def col(g,x,y,h=11,r=.75,z=1.4): B(g,(x,y,z+.3),(r*3,r*3,.6),MRB,.05); lathe(g,[(r*1.2,z+.6),(r,z+1),(r*.84,z+h-.8),(r*1.4,z+h),(r*1.5,z+h+.3)],MRB,(x,y,0),20); B(g,(x,y,z+h+.5),(r*3,r*3,.5),MRB,.05)
def temple(x,v,sc=1,rz=-14,ruin=1,nx_=6,ny_=5,r=17):
    pad(x,v,r*sc)
    def f():
        g=Grp(x,v,rz,sc); W,D=nx_*3.6,ny_*4
        for i in range(3): B(g,(0,0,-.6+i*.75),(W+5-i*1.4,D+5-i*1.4,1.5),MRB,.08)
        for i in range(nx_):
            for y in (-D/2,D/2):
                br=ruin and (i==nx_-1 or (y>0 and i>nx_-3)); col(g,-W/2+i*W/(nx_-1),y,5 if br else 11,z=1.6)
        for j in range(1,ny_-1):
            for q in(-1,1): col(g,q*W/2,-D/2+j*D/(ny_-1),4 if ruin and q>0 and j%2 else 11,z=1.6)
        k=.78 if ruin else 1; B(g,(-W*(1-k)/2,-D/2,14.1),(W*k+2,2.4,1.8),MRB); B(g,(-W*(1-k)/2,D/2,14.1),(W*(k-.1)+2,2.4,1.8),MRB); B(g,(-W/2,0,14.1),(2.4,D,1.8),MRB)
        if ruin: o=mesh([(-W/2-1,-D/2-1,15),(W*.12,-D/2-1,15),(-W*.06,-D/2-1,19),(-W/2-1,-D/2+1,15),(W*.12,-D/2+1,15),(-W*.06,-D/2+1,19)],[(0,1,2),(3,5,4),(0,2,5,3),(1,4,5,2),(0,3,4,1)],MRB,False); o.parent=g.o
        else: gable(g,(0,0,15),W,D,5,MRB,1.2)
        for i in range(7): a=R.uniform(-.5,3.6); cyl((W*.62*math.cos(a)+2,-D*.95-abs(math.sin(a))*3,.4),.9,R.uniform(1.4,3.6),MRB,g.o,(90,0,R.uniform(0,180)),bevel=.1)
    HER.append(f)
def theatre(x,v,sc=1,rz=0):
    pad(x,v,20*sc,-2)
    def f():
        g=Grp(x,v,rz,sc); n=60; VV=[];FF=[]
        pr=[(5.5,.1)]
        for i in range(9): pr+=[(6+i*1.5,.2+i*1.05),(6+i*1.5,1.25+i*1.05)]
        pr+=[(20.5,9.7),(20.5,-3)]
        for q,h in pr:
            for i in range(n+1): a=math.radians(-12+204*i/n); VV.append((q*math.cos(a),q*math.sin(a)*.92,h))
        for j in range(len(pr)-1):
            for i in range(n): FF.append((j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i))
        o=mesh(VV,FF,STN2,False); o.parent=g.o; cyl((0,0,0),5.7,.8,MRB,g.o,bevel=.1); 
        for i in range(6): col(g,-8+i*3.2,-5.5,7 if i%3 else 4,.55,.2)
        B(g,(-2.4,-5.5,8.2),(6,1.4,.9),MRB)
    HER.append(f)
def travertine(x,v,sc=1):
    pad(x,v+4,26*sc,6)
    def f():
        g=Grp(x,v,0,sc,-4)
        for i,(a,b,r,z) in enumerate(((0,24,15,17),(-13,20,10,15),(13,19,10,14.5),(-4,14,13,13),(11,11,11,11),(-15,10,11,10.5),(0,4,12,8.6),(14,2,10,7),(-14,-1,11,6.4),(3,-6,12,4.6),(-10,-11,11,3),(14,-9,9,3.2),(1,-17,11,1.2),(-15,-20,8,.4),(13,-20,9,.2))):
            o=lathe(g,[(r*.82,z-9),(r*.98,z-3),(r*1.02,z-.4),(r,z+.5),(r*.95,z+.55),(r*.92,z),(r*.9,z-1)],TRV,(a,b,0),44); w=lathe(g,[(r*.93,z+.12),(0,z+.12)],WPOOL,(a,b,0),44)
            for o_ in (o,w):
                for p in o_.data.vertices: t=math.atan2(p.co.y,p.co.x); k=1+.09*math.sin(3*t+i)+.05*math.sin(7*t+i*2); p.co.x*=k*1.12; p.co.y*=k*.86
            if i>3:
                for j in range(7): t=-math.pi/2+(j-3)*.26; k=r*1.0; tube([(a+k*1.12*math.cos(t),b+k*.86*math.sin(t),z+.1),(a+k*1.15*math.cos(t),b+k*.9*math.sin(t),z-2.5-j%3)],.45,TRV,g.o)
    HER.append(f)
def peak(x,v,w,h,snow=.5,sd=1,mt=None,rough=1,dz=0):
    def f():
        y=float(v2y(v)); z0=ground(x,y)-3+dz; n=150; u=np.linspace(-1,1,n+1); a,b=np.meshgrid(u,u); d=np.hypot(a,b)*(1+.3*fbm(a*30+sd*17,b*30,.05,3)); rg=1-np.abs(fbm(a*40+sd*31,b*40,.05,4,2))*2.1; H=np.clip(1-d,0,None)**1.12*(.6+.5*rg*rough)+.05*fbm(a*60,b*60+sd,.12,4)*np.clip(1-d,0,1); z=H*h
        xv,yv=x+a*w,y+b*w*.8; g_=map_coordinates(Zt,[(yv-Y0)/RES,(xv+XW)/RES],order=1,mode='nearest'); kz=S(.3,.85,d); zb=(g_-1.4)*kz+(z0+2)*(1-kz)      # etek araziye oturur
        VV=np.c_[xv.ravel(),yv.ravel(),(zb+z).ravel()]; idx=np.arange((n+1)**2).reshape(n+1,n+1); FF=np.c_[idx[:-1,:-1].ravel(),idx[:-1,1:].ravel(),idx[1:,1:].ravel(),idx[1:,:-1].ravel()]; mz=z.ravel()[FF].max(1); FF=FF[mz>.25]
        o=mesh(VV.tolist(),FF.tolist(),mt or ROCK); o.data.materials.append(SNOW); o.data.materials.append(leafmat('#46672f','#7c9649',sc=.3)); c=z.ravel()[FF].mean(1); nn=6*fbm(VV[FF[:,0],0],VV[FF[:,0],1],.12,3); mi=np.where((snow>0)&(c+nn*h/70>snow*h),1,np.where(c+nn*.5<h*.14,2,0)); o.data.polygons.foreach_set('material_index',mi.astype(int).tolist()); FOOT.append((x,y,w*.62))
    HER.append(f)
def fall(x,v,w=7,h=26):
    def f():
        g=Grp(x,v); y0=0
        for q in range(-1,2):
            for i in range(9): t=-w/2+w*i/8; tube([(t,6,h+.6),(t,2.6,h),(t+R.uniform(-.3,.3),1.2,h*.5),(t,0,-2)],w/13,FOAM if i%2 else WPOOL,g.o)
        for sx in(-1,1):
            for i in range(5): VV,FF=clump(R.randrange(999),[(sx*(w/2+4+R.uniform(-1.5,5)),5+R.uniform(-1,6),h*(i+.4)/5.2,R.uniform(4,6.4))],3,.7,.7); o=mesh(VV,FF,ROCK); o.parent=g.o
        o=B(g,(0,9,h/2-2),(w+6,9,h+3),ROCK); 
        cyl((0,-5,-.4),9,1.2,WRIV,g.o,bevel=0); [ball((R.uniform(-w*.6,w*.6),-1+R.uniform(-2,1),.2),R.uniform(.8,1.6),FOAM,g.o) for _ in range(12)]
        for i in range(8): o=obj(BUSH[i%3],(0,0,0),i,.9); o.parent=g.o; o.location=((-1)**i*(w/2+3+R.random()*5),7+R.random()*5,h+1)
    HER.append(f)
def bridge(v,x0=None):
    def f():
        x=float(rx(v)); y=float(v2y(v)); i=int(np.argmin(np.abs(P[:,1]-v))); a,b=PW[max(0,i-14)],PW[min(len(PW)-1,i+14)]; ang=math.degrees(math.atan2(b[1]-a[1],b[0]-a[0])); g=Grp(x,v,ang,1); g.o.location.z=float(v2z(v)); FOOT.pop()
        for q in(-1,1):
            n=24; VV=[];FF=[]; hy=q*7.1
            for t in range(n+1):
                u=-1+2*t/n; X_=u*17; top=2.4+1.2*(1-u*u); lo=-8 if abs(u)>.55 else -5.6+6.2*math.sqrt(max(0,1-(u/.55)**2)); lo=min(lo,top-1.8); VV+=[(X_,hy-.6,lo),(X_,hy-.6,top),(X_,hy+.6,top),(X_,hy+.6,lo)]
            for t in range(n):
                k=t*4
                for e in range(4): FF.append((k+e,k+4+e,k+4+(e+1)%4,k+(e+1)%4))
            FF+=[(0,1,2,3)]; o=mesh(VV,FF,STN,False); o.parent=g.o
        B(g,(0,0,-.9),(34,13.4,1.4),STN2)
    HER.append(f)
def villa(g,x,y,w,d,h,dom=0,m=None,z=0):
    B(g,(x,y,z+h/2-1.5),(w,d,h+3),m or WHT,.5)
    for i in range(max(1,int(w/3.2))): win(g,x-w/2+(i+.5)*w/max(1,int(w/3.2)),y-d/2-.05,z+h*.62,1,1.6,BLU)
    B(g,(x+w*.1,y-d/2-.1,z+1.2),(1.4,.3,2.4),BLU,.05)
    if dom: ball((x,y,z+h),min(w,d)*.42,BLU,g.o,(1,1,.95)); cyl((x,y,z+h+.3),min(w,d)*.45,1,WHT,g.o,bevel=.1); B(g,(x,y,z+h+min(w,d)*.42+.9),(.25,.25,1.6),WHT,.02); B(g,(x,y,z+h+min(w,d)*.42+1.2),(1,.25,.25),WHT,.02)
def white(x,v,sc=1,seed=1,n=13):
    pad(x,v,26*sc)
    def f():
        g=Grp(x,v,-22,sc); q=random.Random(seed)
        for i in range(n): r=i%4; k=i//4; villa(g,-16+r*10.4+(k%2)*4+q.uniform(-1,1),-15+k*10+q.uniform(-1,1),q.uniform(6.4,9),q.uniform(6,7.6),q.uniform(4.6,8.6)+k*1.2,i in(2,5,8,11) )
        for i in range(9): o=obj(FLOW[i%3],(0,0,0),i,q.uniform(.5,.85)); o.parent=g.o; o.location=(q.uniform(-20,20),q.uniform(-22,8)-1,.3)
    HER.append(f)
def windmill(x,v,sc=1,rz=0):
    pad(x,v,9*sc)
    def f():
        g=Grp(x,v,rz,sc); lathe(g,[(5,-3),(4.4,9),(4.2,11),(4.9,11.2),(.2,17)],WHT); lathe(g,[(5.1,11),(4.6,12.2),(.1,17.4)],nm('#b98a4e',.3,1.2,.8,.9)); B(g,(0,-4.9,1.4),(1.6,.5,3),BLU); win(g,0,-4.5,7.5)
        for i in range(10):
            a=i*math.pi/5; c,sn=math.cos(a),math.sin(a); tube([(0,-6,12),(9.4*c,-6,12+9.4*sn)],.17,WOO,g.o)
            if i%2==0: a2=a+.42; o=mesh([(3*c,-6.1,12+3*sn),(9*c,-6.1,12+9*sn),(8*math.cos(a2),-6.3,12+8*math.sin(a2))],[(0,1,2)],WPL,False); o.parent=g.o
    HER.append(f)
def boat(x,v,sc=1,rz=0,z=None):
    def f():
        y=float(v2y(v)); lv=float(sealevel(np.array([v]))[0])
        if any(ground(x+a,y+b)>lv-.6 for a in(-7,0,7) for b in(-3,3)) or not V0+6<v<V1-20: return
        i=int((y-Y0)/RES); j=int((x+XW)/RES)
        if sea[i,j]<.5 or edge[i,j]>-6: return
        g=Grp(x,v,rz,sc); g.o.location.z=lv+.4
        n=14; VV=[];FF=[]
        for i in range(n+1): u=-1+2*i/n; w=2.2*(1-abs(u)**2.6)+.05; h=1.7+.9*u*u; VV+=[(u*6,-w,h),(u*5.6,-w*.5,-.6),(u*5.6,w*.5,-.6),(u*6,w,h)]
        for i in range(n):
            k=i*4
            for e in range(3): FF.append((k+e,k+4+e,k+5+e,k+1+e))
            FF.append((k,k+3,k+7,k+4))
        o=mesh(VV,FF,R.choice([WHT,WOO,BLU])); o.parent=g.o; B(g,(-1.4,0,2.8),(3.4,2.4,1.8),WHT); tube([(.8,0,1.5),(.8,0,13)],.16,WOO,g.o)
        for q,m in ((1,WPL),(-1,RDC)): o=mesh([(.8+q*.3,0,3),(.8+q*.3,0,12.6),(.8+q*5,0,3.4)],[(0,1,2)],m,False); o.parent=g.o
    HER.append(f)
def wood(x,v,sc=1,n=4):
    pad(x,v,20*sc)
    def f():
        g=Grp(x,v,-26,sc)
        for a,b,w in ((-9,6,10),(8,9,9),(9,-7,10),(-9,-9,8),(0,18,8))[:n]:
            B(g,(a,b,1),(w,w*.8,4),STN2); B(g,(a,b,5.6),(w+1.4,w*.8+1.4,5.4),WOO); gable(g,(a,b,8.3),w+1.4,w*.8+1.4,4.6,ROF2,1.1); B(g,(a,b-w*.4-1.3,3.4),(w+1.4,1.4,.4),WOO,.05)
            for i in range(3): win(g,a-w*.33+i*w*.33,b-w*.4-.75,6,1.2,1.7)
            for i in range(5): B(g,(a-w*.5+i*w*.25,b-w*.4-1.9,4.4),(.25,.25,2),WPL,.02)
    HER.append(f)
def tea(x,v,sc=1,col_=('#3a6b2c','#86a549'),rows=8,L=17):
    def f():
        m=leafmat(*col_); g=Grp(x,v,0,sc)
        for j in range(rows):
            VV,FF=clump(j,[(-L+i*2.1+.7*math.sin(i+j),j*4.2+2.4*math.sin(i*.28),0,1.65) for i in range(int(L))],2,.35)
            y0=g.o.location.y
            VV=[(p[0],p[1],p[2]+(ground(g.o.location.x+p[0]*sc,y0+p[1]*sc)-g.o.location.z)/sc+.5) for p in VV]; o=mesh(VV,FF,m); o.parent=g.o
        FOOT.append((g.o.location.x,g.o.location.y+rows*2,rows*2.4*sc))
    HER.append(f)
def stonecity(x,v,sc=1,seed=2):
    pad(x,v,24*sc,3)
    def f():
        g=Grp(x,v,-20,sc); q=random.Random(seed)
        for j in range(4):
            for i in range(4): w=q.uniform(8,10.5); h=q.uniform(5,8)+j*4.4; a=-15+i*10+(j%2)*3; b=-14+j*8.6; B(g,(a,b,h/2-2),(w,8.6,h+4),STN if (i+j)%2 else STN2,.2); B(g,(a,b,h+.3),(w+.5,9,.7),MRB,.1); [ (B(g,(a-w*.3+k*w*.3,b-4.35,h-2.6),(1.5,.3,2.4),MRB,.1),B(g,(a-w*.3+k*w*.3,b-4.5,h-2.7),(1,.3,1.9),GLS,.1)) for k in range(3)]
        g.o; lathe(g,[(1.5,0),(1.3,27),(1.9,27.4),(1.9,28.6),(1.1,28.8),(1,33),(0,37)],STN,(3,15,0),24); ball((-9,14,21),4.6,STN2,g.o,(1,1,.95))
    HER.append(f)
def mosque(x,v,sc=1):
    pad(x,v,24*sc,2)
    def f():
        g=Grp(x,v,-8,sc); B(g,(0,2,4),(26,22,12),MRB,.3); B(g,(0,2,11.4),(18,17,4),MRB,.3); D=lambda a,b,z,r,k=.8:(ball((a,b,z),r,LEA,g.o,(1,1,k)),cyl((a,b,z-.2),r*1.05,1.2,MRB,g.o,bevel=.1),lathe(g,[(.25,z+r*k-.2),(.2,z+r*k+2),(.5,z+r*k+2.2),(0,z+r*k+3)],GOL,(a,b,0),10)); D(0,2,13.6,8,.86)
        for a,b in((-9.6,-6),(9.6,-6),(-9.6,10),(9.6,10)): D(a,b,10,3.4)
        for a in(-6.4,0,6.4): D(a,-10.4,6.6,2.7)
        B(g,(0,-10.6,2),(20,6,8),MRB,.2)
        for a in (-15.5,15.5):
            for b in (-9,12): lathe(g,[(1.5,-3),(1.3,2),(1.05,2.6),(1,17),(1.9,18),(1.9,19),(1,19.1),(.95,25),(1.7,25.8),(1.7,26.6),(.9,26.7),(.85,30)],MRB,(a,b,0),20); lathe(g,[(1.1,30),(.1,37)],LEA,(a,b,0),20)
        for k in range(5): B(g,(-8+k*4,-13.7,2.4),(2.2,.4,4.6),mat('#6b513c',.8,0,0),.6)
        for z in (5.6,):
            for k in range(6): win(g,-10+k*4,-9.1,8.6,.9,1.4,STN)
    HER.append(f)
def castle(x,v,sc=1,fl=1):
    pad(x,v,22*sc,4)
    def f():
        g=Grp(x,v,0,sc)
        def tw(a,b,r,h): lathe(g,[(r*1.1,-6),(r,2),(r*.96,h),(r*1.15,h+.6),(r*1.15,h+2),(r*.9,h+2),(r*.9,h+1),(0,h+1)],STN,(a,b,0),28); [B(g,(a+r*1.03*math.cos(t),b+r*1.03*math.sin(t),h+2.5),(.9,.9,1.3),STN,.06,(0,0,math.degrees(t))) for t in np.linspace(0,6.28,11)[:-1]]
        for p in ((-14,-4,3.6,10),(14,-4,3.6,10),(-10,10,3.4,13),(10,10,3.4,13),(0,4,5,18)): tw(*p)
        for a,b,w,rz,h in ((0,-5.4,25,0,7),(-12,3,14,74,9),(12,3,14,-74,9),(0,11,18,0,10)):
            B(g,(a,b,h/2-2),(w,2,h+4),STN,.1,(0,0,rz)); 
            if rz==0: [B(g,(a-w/2+1+k*2,b-.6,h+.6),(1,.8,1.3),STN,.06) for k in range(int(w/2))]
        B(g,(0,-6.6,1.6),(3.4,.5,5),WOO,.8)
        if fl: tube([(0,4,18),(0,4,31)],.22,WPL,g.o); o=mesh([(0,4,30.5),(8,3.4,30.8),(8,3.4,25.8),(0,4,25.5)],[(0,1,2,3)],RDC if C=='tr' else BLU,False); o.parent=g.o; 
        if fl and C=='tr': cyl((3.2,3.5,28.2),1.45,.12,WPL,g.o,(90,0,0),bevel=0); cyl((3.75,3.44,28.25),1.15,.12,RDC,g.o,(90,0,0),bevel=0); ball((5.2,3.5,28.3),.55,WPL,g.o)
        if fl and C=='gr': [B(g,(4,3.6,26.2+k*1.05*2),(8,.2,.6),WPL,.01) for k in range(3)]
    HER.append(f)
def pillar(x,v,sc=1,seed=1):
    pad(x,v,16*sc)
    def f():
        g=Grp(x,v,0,sc); q=random.Random(seed)
        for a,b,r,h,t in ((-7,4,6,30,1),(8,8,6.4,38,1),(4,-6,4.4,18,0)):
            o=lathe(g,[(r*1.35,-3),(r*1.05,h*.2),(r*1.1,h*.55),(r*.95,h*.85),(r*.8,h),(0,h+.4)],nm('#b59a80',.3,.14,.9,.9,c2='#e0cdb0',dist=2),(a,b,0),48); 
            for p in o.data.vertices: k=1+.3*float(fbm(p.co.x*4+a*9,p.co.z*.7+p.co.y*4,.1,4)); p.co.x*=k; p.co.y*=k
            if t: bldg(g,a,b,r*1.1,r*.9,2,WPL,ROF,z=h)
            for i in range(4): o=obj(BUSH[i%3],(0,0,0),i,.7); o.parent=g.o; o.location=(a+q.uniform(-1,1)*r*.7,b-r*.5+q.uniform(-1,1),h+.2)
    HER.append(f)
def heads(x,v,sc=1):
    pad(x,v,16*sc,2)
    def f():
        g=Grp(x,v,0,sc)
        for i,(a,b,k) in enumerate(((-10,4,1),(0,6,1.15),(10,4,1),(-5,-6,.75),(6,-7,.7))): VV,FF=clump(i,[(0,0,3.4,3.1),(0,-.9,1.6,2.3)],3,.12); o=mesh(VV,FF,TUF); o.parent=g.o; o.location=(a,b,0); o.scale=(k,)*3; lathe(g,[(3.3*k,4.6*k),(2.9*k,7.4*k),(1.4*k,9.4*k),(0,10*k)],TUF,(a,b,0),24); B(g,(a,b-3.3*k,3.2*k),(.7*k,1.4*k,2*k),TUF,.3); [B(g,(a+e*1.2*k,b-2.95*k,4*k),(.9*k,.5,.45*k),mat('#6b513c',.9,0,0),.1) for e in(-1,1)]
    HER.append(f)
def umbrellas(x,v,n=6):
    def f():
        for i in range(n):
            a,b=x+R.uniform(-14,14),v+R.uniform(-12,12); y=float(v2y(b)); z=ground(a,y); sl_=float(sealevel(np.array([b]))[0])
            if z<sl_+.5 or TS.query((a,b+4))[0]<13: continue
            g=Grp(a,b,R.uniform(-30,30)); lathe(g,[(3,4.2),(1.6,5.3),(0,5.8)],R.choice([RDC,mat('#ffd325',.5),mat('#ff7845',.5),WPL]),n=10); tube([(0,0,0),(0,0,5.6)],.14,WPL,g.o); B(g,(2.4,-1.4,.5),(1.4,3.6,.4),WPL,.1)
    HER.append(f)
def lighthouse(x,v,sc=1):
    pad(x,v,9*sc,1)
    def f(): g=Grp(x,v,0,sc); lathe(g,[(4.2,-3),(3.6,0),(2.5,17),(3.5,17.4),(3.5,18.2),(2,18.3),(2,21.4),(2.7,21.6),(0,24)],WHT); lathe(g,[(3.3,6),(2.95,10.4)],RDC); lathe(g,[(2.05,18.6),(2.05,21.2)],mat('#ffe27a',.2,0,.5,1.2)); lathe(g,[(2.8,21.5),(0,24.4)],RDC); villa(g,6.6,1,6,5,4)
    HER.append(f)
for c in CH: pad(c[0],c[1],10)
p=[pocket(k) for k in range(NC)]; near=lambda v,m=110:V0-m<v<V1+m
def at(k,f,dx=54,dv=0,*a,**kw):
    if near(p[k][1]+dv): f(p[k][0]*dx,p[k][1]+dv,*a,**kw)
SCL={'cappadocia':1.35,'galata':1.3,'temple':1.35,'theatre':1.4,'travertine':1.25,'wood':1.75,'white':1.35,'windmill':1.6,'boat':1.5,'stonecity':1.4,'mosque':1.35,'castle':1.25,'pillar':1.3,'heads':1.5,'lighthouse':1.5,'tea':1.15}
import inspect
for _n,_k in SCL.items():
    def _w(f,k):
        i=list(inspect.signature(f).parameters).index('sc')
        def g(*a,**kw):
            a=list(a)
            if len(a)>i: a[i]*=k
            else: kw['sc']=kw.get('sc',1)*k
            return f(*a,**kw)
        return g
    globals()[_n]=_w(globals()[_n],_k)
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sehir.py')).read(),'sehir.py','exec'))
# Her cebe bir şehir: sıra js/yol.js içindeki CITIES ile aynı olmalı
SEH={'tr':'nevsehir denizli izmir bursa mardin trabzon istanbul antalya mugla ankara amasya rize sanliurfa konya canakkale','gr':'santorini hanya mikonos atina selanik delfi kalambaka olimpia','it':'venedik cenova manarola floransa pisa siena napoli positano palermo roma alberobello matera verona torino milano'}[C].split()
for k_,n_ in enumerate(SEH): at(k_,lambda x,v:city(x,v,n_,1.55),52,CDV.get(k_,0))
grn=lambda c1,c2:leafmat(c1,c2,sc=.25)
if C=='tr':
    at(0,cappadocia,70,66,5,.8,18); near(20) and cappadocia(76,14,4,.62,14); at(1,cappadocia,72,-62,4,.7,14); at(1,temple,70,64,.62,10); at(2,theatre,64,-62,.62,8); at(2,umbrellas,70,60,5)
    at(3,peak,56,74,32,50,.5,2); at(4,peak,60,-72,24,30,0,5,grn('#46672f','#88994c')); at(4,peak,54,76,34,60,.45,4); at(5,wood,70,-60,.5,3); at(5,peak,54,80,32,54,.5,7)
    at(6,boat,76,-46,1,20); at(6,boat,40,-50,.8,-30); at(6,boat,78,64,.9,10); at(7,boat,78,56,1,-20); at(7,umbrellas,66,-54,8); at(7,boat,84,-40,.8,30); at(8,boat,70,-54,1.1,10); at(8,boat,80,58,.9,-15); at(8,umbrellas,48,56,6)
    at(9,peak,56,80,32,52,.5,3); at(10,peak,58,78,32,46,0,3,grn('#46672f','#88994c')); at(10,wood,72,-60,.5,3); at(11,tea,54,-76,.62); at(11,peak,54,82,34,60,.55,8)
    at(12,stonecity,72,66,.5); at(13,heads,70,-60,.7); at(13,temple,68,66,.6,10); at(14,theatre,68,-62,.6,6); near(HT-40) and ayasofya(6,HT-64,.86)
elif C=='it':
    vg=('#4d6b2a','#a9b04e'); gz=('#8a4a26','#dba046')
    at(0,boat,76,60,1,20); near(20) and boat(80,12,.9,-20); at(0,boat,76,-46,.9,-10); at(1,boat,78,-52,.9,10); at(1,boat,56,-62,.8,-20); at(2,boat,76,58,1,10); at(2,umbrellas,66,-54,7); at(2,boat,84,-40,.8,30)
    at(3,ciftlik,62,68,.8,1); at(3,bag,56,-84,vg); at(4,ciftlik,62,-66,.75,2); at(4,bag,54,66,gz); at(5,ciftlik,62,-64,.75,4); at(5,peak,56,80,30,34,0,5,grn('#6b7f36','#a9ad5a'))
    at(6,faraglioni,74,62,.9); at(6,boat,78,-48,1,20); at(7,boat,78,56,1,-20); at(7,umbrellas,66,-54,8); at(7,boat,84,-40,.8,30); at(8,boat,70,-54,1.1,10); at(8,faraglioni,78,64,.75); at(8,umbrellas,48,56,6)
    at(9,temple,60,66,.55,12); at(9,theatre,68,-62,.58,6); at(10,trulli,68,66,.8); at(10,ciftlik,62,-62,.7,6); at(11,temple,60,66,.55,-14); at(11,trulli,68,-62,.75)
    at(12,wood,62,66,.5,3); at(12,bag,54,-84,vg); at(13,peak,56,82,34,58,.45,4); at(13,wood,62,-62,.5,3); at(14,peak,60,-74,30,50,.5,6); near(HT-40) and takzafer(6,HT-64,.9); near(HT-40) and peak(-70,HT-70,30,52,.45,8); near(HT-40) and peak(76,HT-60,28,48,.5,9)
else:
    at(0,boat,76,60,1,20); near(20) and boat(80,12,.9,-20); at(1,windmill,72,64,.8); at(1,windmill,52,72,.7); at(1,boat,80,-52,.9,10); at(1,boat,56,-62,.8,-20); at(2,boat,76,58,1,10); at(2,boat,72,-58,.9,-15); at(2,white,44,74,.36,5,8)
    at(3,temple,70,-60,.55,-12); at(3,peak,56,78,28,34,0,3,grn('#66793a','#a5a860')); at(4,theatre,68,-62,.62,0); at(4,temple,70,66,.6,14); at(5,peak,56,78,32,50,.6,6); at(5,temple,70,-60,.55,-20)
    at(6,pillar,70,68,.6,1); at(7,pillar,74,-62,.5,4); at(7,peak,56,82,30,50,.5,5); near(HT-40) and temple(4,HT-64,.85,-48,0,6,5,24)
# Yan manzara: her bölgenin kendine özgü yapıları, geniş ekranda yolun iki yanında. yan(bölge, x, bölge içindeki yükseklik 0–1, çizen, ...)
def yan(r,x,f,fn,*a,**kw):
    v=CUT[r]+(CUT[r+1]-CUT[r])*f
    if abs(x)<W+20 and near(v): fn(x,v,*a,**kw)
gr_=grn('#46672f','#88994c')
if C=='tr':
    for x,f,n,k,g in ((-150,.10,8,1.25,30),(150,.06,7,1.1,26),(196,.20,8,1.3,30),(-205,.27,7,1.1,26),(138,.33,6,.9,22),(-128,.40,6,.85,20),(208,.47,8,1.2,28),(-172,.55,7,1.05,26),(84,.46,3,.5,10),(-88,.17,3,.5,10)): yan(0,x,f,cappadocia,n,k,g)
    for x,f,w_,h_,q in ((186,.78,64,84,11),(-190,.84,70,92,12),(-120,.93,44,60,13)): yan(0,x,f,peak,w_,h_,.55,q)
    yan(0,140,.62,theatre,.8,-10); yan(0,-140,.70,temple,.8,14)
    for x,f,w_,h_,q in ((-160,.12,66,92,21),(170,.2,72,100,22),(-205,.38,60,84,23),(150,.52,64,92,24),(-150,.68,70,98,25),(200,.76,66,90,26),(-120,.9,50,70,27)): yan(1,x,f,peak,w_,h_,.55,q)
    yan(1,140,.36,wood,.9,4); yan(1,-140,.52,wood,.9,4); yan(1,206,.5,travertine,.8); yan(1,138,.88,wood,.8,3)
    yan(2,-160,.22,white,.8,3,11); yan(2,170,.35,castle,.75); yan(2,-190,.5,lighthouse,.9); yan(2,150,.62,white,.75,5,10); yan(2,-140,.74,umbrellas,8); yan(2,205,.8,lighthouse,.8)
    for x,f,w_,h_,q in ((-190,.14,60,80,31),(190,.32,66,90,32),(-150,.52,62,84,33),(200,.66,60,80,34),(-195,.84,66,92,35)): yan(3,x,f,peak,w_,h_,.4,q)
    for x,f in ((140,.12),(-140,.30),(145,.48),(-205,.40),(140,.80),(-135,.70)): yan(3,x,f,tea,.95)
    yan(3,-128,.9,wood,.8,4); yan(3,205,.18,wood,.8,3)
    yan(4,-155,.14,stonecity,.9,3); yan(4,160,.24,temple,.95,-12); yan(4,-190,.36,castle,.85); yan(4,150,.46,theatre,.9,8); yan(4,-145,.56,temple,.8,16); yan(4,200,.60,stonecity,.9,5); yan(4,190,.84,peak,70,96,.55,41); yan(4,-190,.80,peak,74,104,.55,42); yan(4,-130,.9,peak,50,66,.4,43); yan(4,130,.74,mosque,.7)
elif C=='gr':
    for x,f,q in ((-160,.16,3),(165,.30,5),(-185,.46,6),(150,.62,7),(-150,.78,8)): yan(0,x,f,white,.9,q,13)
    for x,f in ((205,.2),(-130,.32),(190,.5),(-205,.66),(140,.86)): yan(0,x,f,windmill,.9)
    yan(0,205,.72,lighthouse,.9)
    for x,f,k,q in ((-160,.14,1,-12),(160,.42,.95,14),(-190,.62,.9,-18)): yan(1,x,f,temple,k,q)
    yan(1,160,.18,theatre,1); yan(1,-140,.4,windmill,.9); yan(1,190,.66,peak,64,84,.4,51); yan(1,-170,.84,peak,66,86,.4,52); yan(1,150,.86,white,.7,4,9)
    for x,f,k,q in ((-150,.14,1.1,2),(160,.22,1.2,3),(-200,.34,1,5),(145,.46,.9,6),(-140,.56,1,7)): yan(2,x,f,pillar,k,q)
    for x,f,w_,h_,q in ((200,.56,66,92,53),(-195,.74,72,104,54),(180,.86,72,108,55),(-120,.92,48,66,56)): yan(2,x,f,peak,w_,h_,.6,q)
    yan(2,150,.68,temple,.9,12)
else:
    for x,f,k in ((-165,.18,1.1),(170,.4,1),(-200,.62,1),(150,.8,.9)): yan(0,x,f,faraglioni,k)
    yan(0,160,.16,white,.8,3,11); yan(0,-150,.42,castle,.75); yan(0,200,.62,lighthouse,.9); yan(0,-140,.84,white,.8,6,11)
    for x,f,q in ((-160,.12,1),(165,.26,2),(-190,.46,4),(150,.58,5),(-145,.74,6),(195,.84,7)): yan(1,x,f,ciftlik,1.05,q)
    for x,f,c_ in ((150,.12,vg),(-150,.29,gz),(200,.42,vg),(-135,.6,vg),(150,.74,gz),(-200,.88,vg)): yan(1,x,f,bag,c_)
    for x,f,k in ((165,.2,1.1),(-170,.4,1),(200,.6,1)): yan(2,x,f,faraglioni,k)
    yan(2,-160,.18,white,.85,4,12); yan(2,150,.42,castle,.75); yan(2,-195,.62,lighthouse,.9); yan(2,150,.8,white,.8,7,11)
    for x,f,k in ((-155,.14,1.1),(165,.32,1.1),(-195,.5,1),(150,.66,1),(-140,.8,1)): yan(3,x,f,trulli,k)
    yan(3,170,.12,temple,.95,12); yan(3,-150,.32,theatre,.95,6); yan(3,195,.5,stonecity,.9,4); yan(3,200,.84,ciftlik,1,8)
    for x,f,w_,h_,q in ((190,.3,66,92,61),(-190,.46,70,98,62),(160,.62,62,86,63),(-150,.74,72,102,64),(200,.84,74,108,65)): yan(4,x,f,peak,w_,h_,.55,q)
    yan(4,-160,.14,castle,.9); yan(4,150,.14,ciftlik,1,9); yan(4,-140,.32,wood,.9,4); yan(4,140,.46,bag,vg); yan(4,-130,.58,ciftlik,.9,3)
if REG==ZL-1:
    for x_,f_,w_,h_,q_ in ((-72,40,56,76,81),(70,48,60,82,82),(-10,74,66,88,83),(-140,60,66,90,84),(150,64,70,94,85),(-215,40,60,80,86),(222,44,60,82,87)): peak(x_,HT+f_,w_,h_,.5,q_)
for k_ in SEA:                                             # açık denizde rastgele yelkenliler
    if k_==REG:
        for _ in range(int(26*W/100)):
            a_,b_=R.choice((-1,1))*R.uniform(34,W-14),R.uniform(V0+20,V1-30)
            if all(math.hypot(a_-c_,(b_-d_)*.9)>r_+16 for c_,d_,r_ in CTS) and all(math.hypot(a_-c_[0],b_-c_[1])>34 for c_ in CH): boat(a_,b_,R.uniform(.55,.8),R.uniform(-40,40))
for v in rivv:
    if near(v): bridge(v)
setpads()
# ---- arazi ağı
hpad=np.zeros_like(V)
gy,gx=np.gradient(Zt,RES); slope=np.hypot(gx,gy)
wl=sealevel(V); under=(Zt<wl+.2)&(sea>.5)
cr=lambda *c:np.array([lin(x)[:3] for x in c])
GRS=cr('#98a35a','#5b8240','#b3ad6c','#547d40','#99a357') if C=='tr' else cr('#aeae6c','#758f49','#b9b478','#6f8d48','#7b9450') if C=='gr' else cr('#a9ab62','#a3a552','#b3ad6c','#b9a95a','#6f9148')
GR2=cr('#6f9046','#7ba04c','#8b9d52','#739a4a','#84994e') if C=='tr' else cr('#8a9c54','#90a458','#949f58','#8aa054','#9aa65e') if C=='gr' else cr('#7f9c4c','#7f9a44','#8b9d52','#98a04c','#86a350')
RCK=cr('#b48d66','#978a78','#c2ab84','#8a8272','#b2946c') if C=='tr' else cr('#b39a78','#a89a82','#bfab88','#9a907c','#968f86') if C=='gr' else cr('#b49a78','#b48d66','#c2ab84','#c9b088','#8f8a82')
wt=[S(CUT[i]-34,CUT[i]+34,V+26*nz) if i else np.ones_like(V) for i in range(ZL)]
def blend(T):
    c=np.zeros(V.shape+(3,))+T[0]
    for i in range(1,ZL): c=c*(1-wt[i][...,None])+T[ZN[i]]*wt[i][...,None]
    return c
g1,g2,rk=blend(GRS),blend(GR2),blend(RCK); k=S(-.22,.3,fbm(X,Y,.05,5,7)+.25*n3)[...,None]; col3=g1*(1-k)+g2*k; col3*=(1+.22*n3+.16*n2)[...,None]
rs=S(.78,1.35,slope+.25*n3)[...,None]; strat=(1+.12*np.sin(Zt*.55+4*nz+3*n2)+.34*n3+.2*n2)[...,None]; col3=col3*(1-rs)+rk*strat*rs
sd=(sea*(1-S(1.5,5.5,Zt-wl+n2)))[...,None]; col3=col3*(1-sd)+cr('#dccba0')[0]*sd
ke=(S(-3.5,-1.2,edge)*S(.2,.6,sea)*(1-S(.5,3.5,Zt-wl)))[...,None]; col3=col3*(1-ke)+cr('#1d6f92')[0]*ke      # denizin dış kenarı kum değil, derin su
rb=(1-S(5.0,6.4,rv+n3))[...,None]*0
ROADW=5.6; rd=((1-S(ROADW,ROADW+1.4,d+.7*n3))*S(BOT-34,BOT-26,V+3*n2))[...,None]; eg=(S(ROADW-1.5,ROADW-.2,d+.4*n3)*(1-S(ROADW+.6,ROADW+1.8,d))*S(BOT-34,BOT-26,V+3*n2))[...,None]
from scipy.spatial import cKDTree as KT
cob=np.random.RandomState(1); cp=np.c_[cob.uniform(-108,108,26000),cob.uniform(Y0,Y1,26000)]; dd,_i=KT(cp).query(np.c_[X.ravel(),Y.ravel()],k=2); cell=np.clip((dd[:,1]-dd[:,0]).reshape(X.shape)/.55,0,1); hue=cob.uniform(.86,1.06,26000)[_i[:,0]].reshape(X.shape)
roadc=cr('#c9b692')[0]*(hue*(.68+.32*cell))[...,None]; col3=col3*(1-rd)+roadc*rd; col3=col3*(1-.45*eg)+cr('#7a6547')[0]*.45*eg
Zt+=(rd[...,0]*(.35*cell-.1))
LIM=3.4-2.9*np.clip(sea*3,0,1); ey,ex=np.gradient(edge,RES); eg_=np.maximum(ex*ex+ey*ey,.12); mv=np.where((edge>LIM)&(edge<LIM+3),(edge-LIM)/eg_,0); mv=np.clip(mv,0,1.6)*(edge<LIM+3)      # kıyı çizgisi ızgaraya değil, eğrinin kendisine oturur
X0,Y0_=X,Y; X=X-ex*mv; Y=Y-ey*mv; keep=edge<LIM; idx=np.arange(X.size).reshape(X.shape); q=keep[:-1,:-1]|keep[1:,1:]|keep[1:,:-1]|keep[:-1,1:]; FF=np.c_[idx[:-1,:-1][q],idx[:-1,1:][q],idx[1:,1:][q],idx[1:,:-1][q]]
me=bpy.data.meshes.new('ter'); me.vertices.add(X.size); me.vertices.foreach_set('co',np.c_[X.ravel(),Y.ravel(),Zt.ravel()].ravel()); me.loops.add(FF.size); me.loops.foreach_set('vertex_index',FF.ravel()); me.polygons.add(len(FF)); me.polygons.foreach_set('loop_start',np.arange(0,FF.size,4)); me.polygons.foreach_set('loop_total',np.full(len(FF),4)); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth',[True]*len(FF))
at_=me.color_attributes.new('c','FLOAT_COLOR','POINT'); at_.data.foreach_set('color',np.c_[np.clip(col3,0,1).reshape(-1,3),np.ones(X.size)].ravel())
tm=nm('#808080',.3,.45,.55,.92,dist=.8); N=tm.node_tree.nodes; K=tm.node_tree.links.new; b=next(n for n in N if n.type=='BSDF_PRINCIPLED'); a=N.new('ShaderNodeAttribute'); a.attribute_name='c'; mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='OVERLAY'; mx.inputs[0].default_value=.32; r=next(n for n in N if n.type=='VALTORGB'); K(a.outputs['Color'],mx.inputs[6]); K(r.outputs[0],mx.inputs[7]); K(mx.outputs[2],b.inputs['Base Color'])
me.materials.append(tm); s.collection.objects.link(bpy.data.objects.new('ter',me))
if (sea>.4).any():      # su yüzeyi araziyle aynı oturtulmuş kenarı kullanır
    M=(sea>.03)&(Zt<wl+2.4)&(edge<LIM+.01); M=M[:-1,:-1]|M[1:,1:]|M[1:,:-1]|M[:-1,1:]; M&=(sea>.02)[:-1,:-1]&(sea>.02)[1:,1:]&(q if q.shape==M.shape else True); dp=wl-Zt; sh=np.clip(1-dp/2.6,0,1)**1.5*.8; fo=S(.55,.12,dp+.25*n2)*.75*(1-S(-4,-1.5,edge))
    wm=mesh(np.c_[X.ravel(),Y.ravel(),(wl+.12*np.sin(X*.5+Y*.3)).ravel()].tolist(),np.c_[idx[:-1,:-1][M],idx[:-1,1:][M],idx[1:,1:][M],idx[1:,:-1][M]].tolist(),WSEA)
    a_=wm.data.color_attributes.new('c','FLOAT_COLOR','POINT'); a_.data.foreach_set('color',np.c_[(sh*(1-S(-4,-1.5,edge))).ravel(),fo.ravel(),np.zeros(X.size),np.ones(X.size)].ravel())
X,Y=X0,Y0_
def sheet(mask,z,m,st=3):
    XX,YY,ZZ,M=X[::st,::st],Y[::st,::st],z[::st,::st],mask[::st,::st]; I=np.arange(XX.size).reshape(XX.shape); q=M[:-1,:-1]&M[1:,1:]&M[1:,:-1]&M[:-1,1:]
    mesh(np.c_[XX.ravel(),YY.ravel(),ZZ.ravel()].tolist(),np.c_[I[:-1,:-1][q],I[:-1,1:][q],I[1:,1:][q],I[1:,:-1][q]].tolist(),m)
for v in rivv:
    if near(v,60): sheet((rv<9)&(np.abs(V-v)<40)&(edge<2),np.full_like(V,v2z(v)-3.6),WRIV,1)
for f in HER: f()
# ---- serpme bitkiler
def free(x,v,r,h):
    if TS.query((x,v))[0]<r+8.6: return False
    for t in (h*.5*CA,h*CA):
        if TS.query((x,v+t))[0]<r+7.4: return False
    if NS.query((x,v+h*.5*CA))[0]<r+17 or CHT.query((x,v))[0]<r+13 or CHT.query((x,v+h*CA))[0]<r+11: return False
    return True
FT=cKDTree([(a,b) for a,b,_ in FOOT] or [(9999,9999)]); FR=[r for _,_,r in FOOT] or [0]
def put(kinds,n,sc,r,h,x0=-W-4,x1=W+4,ok=None,sink=.4):
    c=0
    for _ in range(n*6):
        if c>=n: break
        x,v=R.uniform(x0,x1),R.uniform(V0-22,V1+6); y=float(v2y(v)); i=int((y-Y0)/RES); j=int((x+XW)/RES)
        if not(2<i<X.shape[0]-3 and 2<j<X.shape[1]-3) or edge[i,j]>-2.5 or slope[i,j]>.95: continue
        if sea[i,j]>.35 and Zt[i,j]<wl[i,j]+1.2 or rv[i,j]<8: continue
        k=sc*R.uniform(.75,1.25)
        if not free(x,v,r*k,h*k): continue
        ds,ii=FT.query((x,y),k=min(6,len(FR))); 
        if any(dq<FR[iq]*.98+r*k*.4 for dq,iq in zip(np.atleast_1d(ds),np.atleast_1d(ii)) if iq<len(FR)): continue
        if ok and not ok(x,v,i,j): continue
        obj(R.choice(kinds),(x,y,float(Zt[i,j])-sink),R.random()*6.28,k); c+=1
mixv=lambda x,v,i,j:fbm(x,float(y2v(ys[i])),.03,2,9)>-.15
if C=='tr': SC=[[(TREE,70,.85,4,12),(FLOW,80,.8,3,3),(BUSH,110,.8,3,3),(CYP,34,.9,2,16)],[(PINE,190,.95,3.6,17),(TREE,60,.85,4,12),(BUSH,90,.8,3,3),(FLOW,30,.7,3,3)],[(PALM,46,.9,3,14),(OLV,60,.85,3,9),(FLOW,70,.8,3,3),(BUSH,70,.8,3,3),(CYP,30,.9,2,16)],[(PINE,230,1,3.6,17),(TREE,90,.9,4,12),(BUSH,110,.8,3,3),(FLOW,40,.7,3,3)],[(CYP,60,1,2,16),(OLV,80,.85,3,9),(TREE,50,.85,4,12),(FLOW,70,.8,3,3),(BUSH,90,.8,3,3)]][ZN[REG]]
elif C=='it': SC=[[(FLOW,80,.8,3,3),(OLV,40,.85,3,9),(PALM,14,.8,3,14),(BUSH,90,.7,3,3),(CYP,26,.85,2,16),(PINE,40,.8,3.6,17)],[(CYP,130,1,2,16),(OLV,90,.9,3,9),(TREE,40,.85,4,12),(BUSH,90,.8,3,3),(FLOW,60,.75,3,3)],[(PALM,34,.9,3,14),(OLV,50,.85,3,9),(FLOW,90,.8,3,3),(BUSH,70,.8,3,3),(CYP,26,.9,2,16)],[(OLV,190,.9,3,9),(CYP,46,1,2,16),(BUSH,90,.8,3,3),(FLOW,60,.75,3,3)],[(PINE,220,1,3.6,17),(TREE,80,.9,4,12),(CYP,24,1,2,16),(BUSH,100,.8,3,3),(FLOW,50,.7,3,3)]][ZN[REG]]
else: SC=[[(FLOW,100,.8,3,3),(OLV,46,.85,3,9),(PALM,16,.8,3,14),(BUSH,80,.7,3,3),(CYP,20,.8,2,16)],[(CYP,80,1,2,16),(OLV,110,.9,3,9),(BUSH,100,.8,3,3),(FLOW,46,.75,3,3)],[(PALM,40,.9,3,14),(OLV,60,.85,3,9),(FLOW,80,.8,3,3),(BUSH,70,.8,3,3),(CYP,20,.9,2,16)],[(OLV,170,.9,3,9),(CYP,50,1,2,16),(TREE,40,.85,4,12),(BUSH,80,.8,3,3),(FLOW,50,.75,3,3)],[(PINE,130,.95,3.6,17),(CYP,50,1,2,16),(OLV,60,.85,3,9),(BUSH,90,.8,3,3),(FLOW,50,.75,3,3)]][ZN[REG]]
GN=W/100; 
for k_,n_,*z_ in SC: put(k_,int(n_*1.75*GN),*z_)
put(GRASS,int(1500*GN),1.25,.7,1,ok=lambda x,v,i,j:slope[i,j]<.7 and n2[i,j]>-.25)
rk_=[mesh(*clump(70+i,[(0,0,.4,1.6),(1.4,.5,.1,1)],3,.5,.8),ROCK) for i in range(3)]; rm=[o.data for o in rk_]; [bpy.data.objects.remove(o) for o in rk_]; put(rm,int(70*GN),.8,2,2)
# ---- ışık ve kamera
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; b=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND'); b.inputs[0].default_value=lin('#c3d6ea'); b.inputs[1].default_value=.85
sun((-.66,-.5,.66),5,1.4,(1,.89,.72)); s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=.45
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.sensor_fit='HORIZONTAL'; c.ortho_scale=2*W; c.clip_end=20000; o=bpy.data.objects.new('c',c); s.collection.objects.link(o); vm=(V0+V1)/2; D=4000
# ekran v = y·sinA + z·cosA; kamera (0, y, z) bu düzlemde vm'ye bakar
o.location=(0,vm*SA-D*CA,vm*CA+D*SA); o.rotation_euler=(math.pi/2-A,0,0); s.camera=o; c.clip_start=1
print('nesne',len(s.objects),'v',V0,V1); render(OUT)
