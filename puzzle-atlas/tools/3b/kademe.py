# Canlanan şehirlerin kademe resimleri: python kademe.py <tr|gr> <çıktı klasörü> <sıra,sıra|hepsi> [örnek=40]
# Her şehir için iki şerit çıkar (js/yol.js CityArt, CityFx):
#   <ülke><sıra>.webp   akşam sahnesi, 4 kare: uykuda, ışıklar, şenlik, altın (pencere ve kutlama)
#   <ülke><sıra>g.webp  gündüz sahnesi, 3 kare: ışıklar, şenlik, altın (ülke haritasında minyatürün tam üstüne oturur)
# Kare: 64 birim en, 70 birim boy; şehrin orta noktası alttan 27 birimde. ulke.py'nin malzemelerini, sehir.py'nin yapılarını kullanır.
import sys,os; D=os.path.dirname(os.path.abspath(__file__)); ARG=sys.argv[:]
src=open(D+'/ulke.py').read(); sys.argv=['x','gr','0','x','2']; exec(compile(src[:src.index('for c in CH: pad(c[0],c[1],10)')],D+'/ulke.py','exec')); exec(compile(open(D+'/sehir.py').read(),'sehir.py','exec'))
ground=lambda x,y:0.
C_K,OUT=ARG[1],ARG[2]; SMP=int(ARG[4]) if len(ARG)>4 else 40
from PIL import Image
L={'tr':'nevsehir denizli izmir bursa mardin trabzon istanbul antalya mugla ankara amasya rize sanliurfa konya canakkale','gr':'santorini hanya mikonos atina selanik delfi rodos kandiye korfu yanya kavala olimpia kalambaka nafplio kefalonya'}[C_K].split()
W_,H_,ALT=64.,70.,27.; AKS=(660,722); GUN=(400,437)
P=lambda m:next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
def isik(c,k): m=mat(c,.4,0,0,k); return m
LAMBA=isik('#ffcf7a',14); AMPUL=[isik(c,9) for c in('#ffd27a','#ff9a5c','#fff0c4')]; DIREK=mat('#2a2f3d',.5,.6,0)
ALTIN=nm('#e9ab2e',.12,1.4,.5,.3,'tile',dist=.4); P(ALTIN).inputs['Metallic'].default_value=.85; HALKA=mat('#f2b631',.28,.75,.4); P(HALKA).inputs['Emission Color'].default_value=lin('#ff9d1e'); P(HALKA).inputs['Emission Strength'].default_value=.32
FL=[nm(c,.08,.6,.1,.75) for c in('#c8324f','#e0a02c','#2a8f9c','#5b8f3a','#d8673a','#efe6d2')]
# ---- camlar: evin penceresinin bir kısmı yanar, tonları farklıdır
def cam(yak):
    b=P(GLS); N,K=GLS.node_tree.nodes,GLS.node_tree.links
    for l in list(b.inputs['Emission Color'].links)+list(b.inputs['Emission Strength'].links): K.remove(l)
    if not yak: b.inputs['Emission Strength'].default_value=0; return
    g=N.new('ShaderNodeNewGeometry'); r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; r.color_ramp.interpolation='CONSTANT'; e[0].position=0; e[0].color=lin('#ffb347'); e[1].position=.45; e[1].color=lin('#ffd98a'); x=e.new(.78); x.color=lin('#10151c')
    K.new(g.outputs['Random Per Island'],r.inputs[0]); K.new(r.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=yak
def nokta(g,x,y,z,k,c=(1,.72,.36),r=.5): l=bpy.data.lights.new('p','POINT'); l.energy=k; l.color=c; l.shadow_soft_size=r; o=bpy.data.objects.new('p',l); s.collection.objects.link(o); o.parent=g.o; o.location=(x,y,z); o.visible_glossy=False; return o
def grup(f):      # f'nin kurduğu nesneleri toplar; kademeye göre gösterilip gizlenir
    a=set(s.collection.objects); f(); return [o for o in s.collection.objects if o not in a]
def kemer_ip(p,q,sark,n=24): return [(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t-sark*4*t*(1-t)) for t in np.linspace(0,1,n)]
def ip(pts,r,m,g):
    c=bpy.data.curves.new('i','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=1; q=c.splines.new('POLY'); q.points.add(len(pts)-1)
    for i,a in enumerate(pts): q.points[i].co=(*a,1)
    return link(bpy.data.objects.new('i',c),g.o,m)
def lambalar(g):
    for i in range(13):
        a=math.radians(200+i*140/12); x,y=26.3*math.cos(a),26.3*math.sin(a)*.94
        cyl((x,y,1.9),.13,3.6,DIREK,g.o,bevel=0); ball((x,y,3.9),.42,LAMBA,g.o); 
        if i%2==0: nokta(g,x*.95,y*.95,4.4,130)
    for x,y in((-9,-3),(8,-2),(0,8),(-15,10),(15,10)): nokta(g,x,y,11,420,r=1.5)
def flama(g):
    q=random.Random(4); D_=[(math.radians(a),h) for a,h in((187,11),(222,12),(256,12.5),(290,12.5),(322,12),(355,11))]; T=[]
    for a,h in D_: x,y=24.6*math.cos(a),24.6*math.sin(a)*.94; cyl((x,y,h/2),.2,h,mat('#c9a35a',.4,.6),g.o,bevel=0); ball((x,y,h+.2),.42,HALKA,g.o); T.append((x,y,h-.2))
    M=[MB() for _ in FL]; k=0
    for A_,B__ in zip(T,T[1:]):
        p=kemer_ip(A_,B__,3.0,26); ip(p,.07,FL[5],g)
        for i in range(1,25,2):
            x,y,z=p[i]; dx,dy=(p[i+1][0]-p[i-1][0]),(p[i+1][1]-p[i-1][1]); n=math.hypot(dx,dy) or 1; dx,dy=dx/n*.72,dy/n*.72; w=q.uniform(-.35,.35)
            M[k%5].add([(x-dx,y-dy,z),(x+dx,y+dy,z),(x+w*dy*2,y-abs(w)-.1,z-1.9)],[(0,1,2)],FL[k%5]); k+=1
    for m in M[:5]: m.end(g,0)
    # ikinci sıra: ampul dizisi, iç taraftan
    for A_,B__ in zip(T,T[1:]):
        p=kemer_ip((A_[0]*.93,A_[1]*.93,A_[2]+.6),(B__[0]*.93,B__[1]*.93,B__[2]+.6),1.8,14); ip(p,.05,DIREK,g)
        for i in range(1,13): ball((p[i][0],p[i][1],p[i][2]-.25),.24,AMPUL[i%3],g.o)
    for x,y,c in((-12.5,-19.6,0),(-6.4,-21.8,1),(6.4,-21.8,2),(12.5,-19.6,4)):      # çizgili pazar çadırları; denizli şehirde ahşap iskelenin üstünde
        if SU[0]: cyl((x,y,.75),2.7,.4,WOO,g.o,bevel=.08)
        for i in range(12): a0,a1=i*math.pi/6,(i+1)*math.pi/6; o=mesh([(1.9*math.cos(a0),1.9*math.sin(a0),2.5),(1.9*math.cos(a1),1.9*math.sin(a1),2.5),(0,0,4.4),(1.9*math.cos(a0),1.9*math.sin(a0),2.0),(1.9*math.cos(a1),1.9*math.sin(a1),2.0)],[(0,1,2),(3,4,1,0)],FL[c] if i%2 else FL[5],False); o.parent=g.o; o.location=(x,y,0)
        cyl((x,y,1.4),.12,2.6,DIREK,g.o,bevel=0); ball((x,y,4.5),.24,HALKA,g.o); B(g,(x,y,.9),(2.2,1.2,.9),WOO,.1); nokta(g,x,y-.6,1.8,40)
def balon(g,x,y,z,r,c1,c2,yan):      # dilimli sıcak hava balonu
    n=48; pr=[(.02,1.0),(.38,.93),(.7,.74),(.92,.44),(1,.1),(.95,-.24),(.78,-.6),(.52,-.94),(.3,-1.2),(.24,-1.28)]; VV=[];FF=[];I=[]
    for q,h in pr: VV+=[((q*r*(1+.035*abs(math.sin(8*t))))*math.cos(t),(q*r*(1+.035*abs(math.sin(8*t))))*math.sin(t),h*r) for t in np.linspace(0,2*math.pi,n,endpoint=False)]
    for j in range(len(pr)-1):
        for i in range(n): FF.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i)); I.append((i//3)%2 if j not in(4,) else 2)
    o=mesh(VV,FF,None); [o.data.materials.append(m) for m in(c1,c2,HALKA)]; o.data.polygons.foreach_set('material_index',I); o.parent=g.o; o.location=(x,y,z); o.modifiers.new('s','SUBSURF').render_levels=1
    B(g,(x,y,z-r*1.95),(r*.42,r*.42,r*.32),WOO,.1); [ip([(x+a*r*.2,y+b*r*.2,z-r*1.8),(x+a*r*.22,y+b*r*.22,z-r*1.25)],.04,DIREK,g) for a in(-1,1) for b in(-1,1)]; ball((x,y,z-r*1.5),r*.09,LAMBA,g.o); nokta(g,x,y,z-r*1.05,90*yan,r=.3); nokta(g,x-r*.8,y-r*1.6,z-r*1.2,60*yan,r=.6)
def kaide(g):      # akşam sahnesinde şehrin oturduğu koyu ahşap kaide
    m=nm('#5a3a28',.3,.5,.25,.38,c2='#84583a',dist=.3); setattr(lathe(g,[(26.6,-1.2),(28.2,-1.2),(28.5,-1.6),(28.5,-3.6),(27.6,-4.4),(27.2,-5.6),(0,-5.6)],m,n=128),'scale',(1,.94,1)); setattr(lathe(g,[(28.2,-1.25),(28.55,-1.45),(28.6,-1.75),(28.5,-1.9)],HALKA,n=128),'scale',(1,.94,1))
def halka(g):
    f=lambda r0,r1,z0,z1,m:setattr(lathe(g,[(r0,z0),(r1,z0),(r1+.25,(z0+z1)/2),(r1,z1),(r0,z1)],m,n=128),'scale',(1,.94,1))
    f(26,29.4,-3.4,-1.2,HALKA); f(26,28.6,-1.2,.1,HALKA)
    for i in range(40): a=i*2*math.pi/40; ball((29.3*math.cos(a),29.3*math.sin(a)*.94,-1.9),.42,AMPUL[2] if i%2 else mat('#c8324f',.15,0,.8),g.o)
SU=[0]; _wt=watr
def watr(*a,**k): SU[0]=1; return _wt(*a,**k)
SEC=range(15) if ARG[3]=='hepsi' else [int(x) for x in ARG[3].split(',')]
world_=bpy.data.worlds.new('w'); s.world=world_; world_.use_nodes=True; WB=next(x for x in world_.node_tree.nodes if x.type=='BACKGROUND'); s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
gunes=sun((-.66,-.5,.66),5,1.4,(1,.89,.72)); ay=sun((.55,.35,.75),.9,6,(.55,.68,1)); batis=sun((-.8,-.35,.35),1.1,8,(1,.56,.36))
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.sensor_fit='HORIZONTAL'; c.ortho_scale=W_; c.clip_end=9000; o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o; o.rotation_euler=(math.pi/2-A,0,0); vm=H_/2-ALT; o.location=(0,vm*SA-2000*CA,vm*CA+2000*SA)
zem=mesh([(-300,-300,-.05),(300,-300,-.05),(300,300,-.05),(-300,300,-.05)],[(0,1,2,3)],WHT,False); zem.is_holdout=True; zem.visible_shadow=False; zem.visible_diffuse=False
SAB=set(s.collection.objects); CATI=[RED1,RED2,ROF,ROF2,LEA,BLU,GRY,CAP]
goster=lambda O,v:[setattr(o,'hide_render',not v) for o in O]
s.cycles.samples=SMP; s.cycles.max_bounces=4
for i in SEC:
    n=L[i]; SU[0]=0; g=Grp(0,0); CITY[n](g,random.Random(len(n)*7)); ana=list(s.collection.objects)
    G1=grup(lambda:lambalar(g)); G2=grup(lambda:(flama(g),balon(g,-23.5,6,29,4.7,FL[0],FL[5],1),balon(g,27.4,8,27,3.5,FL[2],FL[1],1))); G3=grup(lambda:halka(g))
    GK=grup(lambda:kaide(g)); G4=[o for o in ana if o.type=='MESH' and o not in SAB and EARTH in list(o.data.materials)]; yer=[(o,j,m) for o in ana if o.type=='MESH' and o not in SAB for j,m in enumerate(o.data.materials) if m in CATI and not (m==BLU and len(o.data.vertices)<9)]      # bayrak ve kapı mavi kalır
    def boya(alt):
        for o_,j,m in yer: o_.data.materials[j]=ALTIN if alt else m
    def isikler(gun):
        gunes.hide_render=not gun; ay.hide_render=batis.hide_render=gun; WB.inputs[0].default_value=lin('#c3d6ea' if gun else '#4a62b8'); WB.inputs[1].default_value=.85 if gun else .42; s.view_settings.exposure=.45 if gun else .55; zem.hide_render=not gun
    for ad,boy,K_ in(('',AKS,(0,1,2,3)),('g',GUN,(1,2,3))):
        s.render.resolution_x,s.render.resolution_y=boy; T=Image.new('RGBA',(boy[0]*len(K_),boy[1])); isikler(ad=='g'); goster(GK,not ad); goster(G4,bool(ad))
        for j,k in enumerate(K_):
            cam(0 if not k else 5 if ad else 7); goster(G1,k>0); goster(G2,k>1); goster(G3,k>2); boya(k>2); [setattr(o_,'hide_render',True) for o_ in G1+G2 if ad and o_.type=='LIGHT']
            batis.data.energy=1.1 if k else .5
            f=f'{OUT}/{C_K}{i}{ad}.{k}.png'; render(f); T.paste(Image.open(f).convert('RGBA'),(j*boy[0],0)); os.remove(f)
        T.save(f'{OUT}/{C_K}{i}{ad}.webp',quality=84,alpha_quality=88,method=6)
    for o_ in list(s.collection.objects):
        if o_ not in SAB: bpy.data.objects.remove(o_,do_unlink=True)
    print('bitti',n,flush=True)
