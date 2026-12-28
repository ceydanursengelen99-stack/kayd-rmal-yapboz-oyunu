# Gizemli Yapbozların büyük sahneleri: python gizem.py <tr-1|tr-2|gr-1|gr-2> <çıktı klasörü> [kenar=2048] [örnek=48] [gun|gece|ikisi]
# Aynı sahne iki kez çizilir: g-<ad>.png gündüz, g-<ad>n.png gece. Şehirler sehir.py'den, ışık ve lamba kademe.py ile aynı düzendedir.
import sys,os; D=os.path.dirname(os.path.abspath(__file__)); ARG=sys.argv[:]
src=open(D+'/ulke.py').read(); sys.argv=['x',ARG[1][:2],'0','x','2']; exec(compile(src[:src.index('for c in CH: pad(c[0],c[1],10)')],D+'/ulke.py','exec')); exec(compile(open(D+'/sehir.py').read(),'sehir.py','exec'))
ground=lambda x,y:0.
k_=open(D+'/kademe.py').read(); exec(k_[k_.index('P=lambda m:'):k_.index('def halka(g):')]); exec(compile(open(D+'/susler.py').read(),'susler.py','exec'))
AD,OUT=ARG[1],ARG[2]; PX=int(ARG[3]) if len(ARG)>3 else 2048; SMP=int(ARG[4]) if len(ARG)>4 else 48; NE=ARG[5] if len(ARG)>5 else 'ikisi'
A11=[(0,0,1.5),(-64,40,1),(64,40,1),(-64,-42,1),(64,-42,1),(0,94,1),(0,-88,1),(-60,116,1),(60,116,1),(-60,-118,1),(60,-118,1)]
A7=[(0,-2,1.3),(-60,38,1),(60,38,1),(-60,-46,1),(60,-46,1),(0,86,1),(0,-88,1)]
SAHNE={'tr-1':('deniz',178,A11,'istanbul izmir trabzon mugla antalya mardin rize bursa konya canakkale denizli'),
 'tr-2':('kar',160,A7,'konya amasya ankara bursa trabzon mardin sanliurfa'),
 'gr-1':('deniz',178,A11,'santorini mikonos rodos hanya korfu selanik kefalonya kavala yanya nafplio kandiye'),
 'gr-2':('guz',160,A7,'atina delfi kalambaka kandiye olimpia yanya kavala')}
TUR,EN,YER,AD_=SAHNE[AD]; AD_=AD_.split(); Q=random.Random(sum(map(ord,AD))*31)
g0=bpy.data.objects.new('o',None); s.collection.objects.link(g0)
class Yer:
    def __init__(k,x,y,sc=1,z=0): k.o=bpy.data.objects.new('g',None); s.collection.objects.link(k.o); k.o.location=(x,y,z); k.o.scale=(sc,)*3
GR=[]; EVL=[]
for i,(n,(x,y,sc)) in enumerate(zip(AD_,YER)):
    g=Yer(x,y,sc); EV.clear(); CITY[n](g,random.Random(len(n)*7+i)); GR.append(g); EVL.append(EV[:])
# ---- zemin: köşe rengi R sığlık, G köpük (deniz) ya da doğrudan renk (kara)
N_=620; gx=np.linspace(-150,150,N_); gy=np.linspace(-215,235,int(N_*1.5)); XX,YY=np.meshgrid(gx,gy); ds=np.min([(np.hypot(XX-x,(YY-y)/.94)-28*sc) for x,y,sc in YER],0); w_=fbm(XX,YY,.05,4,3); w2=fbm(XX,YY,.25,3,5)
I=np.arange(XX.size).reshape(XX.shape); FF=np.c_[I[:-1,:-1].ravel(),I[:-1,1:].ravel(),I[1:,1:].ravel(),I[1:,:-1].ravel()].tolist()
def ag(Z,m,col): o=mesh(np.c_[XX.ravel(),YY.ravel(),Z.ravel()].tolist(),FF,m); a=o.data.color_attributes.new('c','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[col.reshape(-1,3),np.ones(XX.size)].ravel()); return o
bos=lambda x,y,r:all(math.hypot(x-a,(y-b)/.94)>28*c+r for a,b,c in YER)
if TUR=='deniz':
    sig=np.clip(1-(ds+5*w_)/11,0,1)**1.4*.85; kop=S(1.7,.3,np.abs(ds+.9*w2-.6))*.75
    ag(-2.2+.16*np.sin(XX*.5+YY*.3)+.3*w2,WSEA,np.stack([sig,kop,0*sig],-1))
    class Sabit:      # boat() arazi dizilerine bakar; burada her yer açık deniz
        def __init__(k,v): k.v=v
        def __getitem__(k,i): return k.v
    sea,edge,V0,V1=Sabit(1.),Sabit(-99.),-999,999
    HER.clear(); v2y=lambda v:v; ground=lambda x,y:-9.; sealevel=lambda V:np.zeros_like(np.asarray(V,float))-2.4; n=0; KY=[]
    for _ in range(4000):
        if n>=16: break
        x,y=Q.uniform(-84,84),Q.uniform(-128,124)
        if not bos(x,y,5) or any(math.hypot(x-a,y-b)<24 for a,b in KY): continue
        KY.append((x,y)); boat(x,y,Q.uniform(.7,.95),Q.uniform(-40,40)); n+=1
    for f in HER: f()
    print('tekne',n)
else:
    KAR=TUR=='kar'; pt=[(YER[0],y) for y in YER[1:]]; rd=np.full_like(XX,99.)
    for (x0,y0,_),(x1,y1,_) in pt:
        t=np.clip(((XX-x0)*(x1-x0)+(YY-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2),0,1); rd=np.minimum(rd,np.hypot(XX-x0-t*(x1-x0)+3*w_,YY-y0-t*(y1-y0)))
    c=lambda h:np.array(lin(h)[:3]); k=S(-.3,.35,w_)[...,None]; a,b_=(c('#e9eef5'),c('#d6e0ee')) if KAR else (c('#b49a4c'),c('#8c9148')); col=a*k+b_*(1-k); col=col*(1+.1*w2)[...,None]
    r=S(3.4,2.4,rd+.6*w2)[...,None]; col=col*(1-r)+c('#a99f94' if KAR else '#cbb48c')*(1+.25*w2)[...,None]*r
    tm=nm('#808080',.1,.45,.4,.9,dist=.5); NN=tm.node_tree.nodes; at_=NN.new('ShaderNodeAttribute'); at_.attribute_name='c'; tm.node_tree.links.new(at_.outputs['Color'],P(tm).inputs['Base Color'])
    HZ=S(2,22,ds)*(3+7*w_)+.4*w2-.6*r[...,0]; ag(HZ-.3,tm,np.clip(col,0,1)); hz=lambda x,y:float(HZ[np.abs(gy-y).argmin(),np.abs(gx-x).argmin()])-.5; yol=lambda x,y:float(rd[np.abs(gy-y).argmin(),np.abs(gx-x).argmin()])
    n=0; T=(PINE*3+TREE[:1]) if KAR else (OLV*2+CYP*2+TREE)
    for _ in range(9000):
        if n>=(520 if KAR else 430): break
        x,y=Q.uniform(-92,92),Q.uniform(-140,150)
        if not bos(x,y,2.5) or yol(x,y)<5 or float(fbm(x,y,.045,3,9))<-.12: continue
        obj(Q.choice(T),(x,y,hz(x,y)),Q.random()*6,Q.uniform(.55,.95)); n+=1
    if KAR:      # her malzemenin yukarı bakan yüzü kar tutar; cam ve su hariç
        for m in bpy.data.materials:
            if m in (GLS,WSEA,WPOOL,WRIV,tm,LAMBA,GOL,TRQ) or not m.use_nodes: continue
            b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
            if not b or b.inputs['Emission Strength'].default_value>.5: continue
            N,K=m.node_tree.nodes,m.node_tree.links; ge=N.new('ShaderNodeNewGeometry'); sp=N.new('ShaderNodeSeparateXYZ'); K.new(ge.outputs['Normal'],sp.inputs[0]); mr=N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=.42; mr.inputs['From Max'].default_value=.62; K.new(sp.outputs['Z'],mr.inputs['Value'])
            mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; K.new(mr.outputs[0],mx.inputs[0]); mx.inputs[7].default_value=lin('#eef3f9'); l=b.inputs['Base Color'].links
            if l: K.new(l[0].from_socket,mx.inputs[6])
            else: mx.inputs[6].default_value=b.inputs['Base Color'].default_value
            K.new(mx.outputs[2],b.inputs['Base Color'])
# ---- süsler ve ışıklar
YES={x if isinstance(x,bpy.types.Mesh) else x.data for K_ in(TREE,BUSH,FLOW,PALM,CYP,PINE,OLV) for x in K_}      # her şehir kendi süsünü takar (susler.py)
for g,n,e in zip(GR,AD_,EVL):
    ACIK.clear(); EV[:]=e; ag_=[o for o in s.collection.objects if o.type=='MESH' and o.parent==g.o and o.data in YES]; SUS[n](g)
    for o in ag_:
        if any(math.hypot(o.location.x-x,o.location.y-y)<r for x,y,r in ACIK): bpy.data.objects.remove(o,do_unlink=True)
GL=[o for o in s.collection.objects if o.type=='LIGHT' and not o.hide_render]
def fener(g,sc):
    for i in range(14): a=i*2*math.pi/14; x,y=26*math.cos(a),26*math.sin(a)*.94; cyl((x,y,1.9),.13,3.6,DIREK,g.o,bevel=0); ball((x,y,3.9),.42,LAMBA,g.o)
    for x,y in((-15,-17),(15,-17),(0,-22)): nokta(g,x,y,5,260*sc**2,r=1)
    for x,y in((-9,-3),(8,-2),(0,8),(-15,10),(15,10)): nokta(g,x,y,12,420*sc**2,r=1.5)
FE=grup(lambda:[fener(g,YER[i][2]) for i,g in enumerate(GR)]); GL+= [o for o in FE if o.type=='LIGHT']
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; WB=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND'); s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
gunes=sun((-.66,-.42,.55),5,1.2,{'deniz':(1,.89,.72),'kar':(1,.86,.72),'guz':(1,.8,.55)}[TUR]); ay=sun((.5,.3,.75),1.0,4,(.55,.68,1)); batis=sun((-.85,-.3,.3),.7,8,(1,.5,.36))
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=EN; c.clip_end=9000; o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o; o.rotation_euler=(math.pi/2-A,0,0); vm=6; o.location=(0,vm*SA-2000*CA,vm*CA+2000*SA)
s.render.resolution_x=s.render.resolution_y=PX; s.render.film_transparent=False; s.cycles.samples=SMP; s.cycles.max_bounces=5
for ad in('gun','gece'):
    if NE not in(ad,'ikisi'): continue
    G=ad=='gun'; gunes.hide_render=not G; ay.hide_render=batis.hide_render=G; [setattr(l,'hide_render',G) for l in GL]; cam(0 if G else 6); P(LAMBA).inputs['Emission Strength'].default_value=1.5 if G else 14
    WB.inputs[0].default_value=lin('#c3d6ea' if G else '#4058b0'); WB.inputs[1].default_value=.75 if G else {'deniz':.42,'kar':.4,'guz':.85}[TUR]; ay.data.energy=1.9 if TUR=='guz' else 1; s.view_settings.exposure=(.4 if TUR!='kar' else .1) if G else .65
    render(f"{OUT}/g-{AD}{'' if G else 'n'}.png"); print('bitti',AD,ad,flush=True)
