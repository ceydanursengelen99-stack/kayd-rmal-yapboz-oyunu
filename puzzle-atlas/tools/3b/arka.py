# python arka.py <dik|yatay|dal> <çıktı.png> — gökyüzü, deniz, adalar; "dal": köşelerdeki palmiye yaprakları (saydam)
import sys,os,random; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ortak import *
from mathutils import noise
K,OUT=sys.argv[1],sys.argv[2]; SM=int(sys.argv[3]) if len(sys.argv)>3 else 64; Q=float(sys.argv[4]) if len(sys.argv)>4 else 1
R=random.Random(4)
def nodes(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; return m,m.node_tree.nodes,m.node_tree.links.new,next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
def ramp(n,stops):
    r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for x,(p,c) in zip(e,stops): x.position=p; x.color=lin(c)
    return r
if K=='dal':
    reset(int(700*Q),int(700*Q),SM); g=[mat(c,.42,0,.35) for c in ('#2f9a3e','#46b348','#67c84e','#227f3a')]
    def frond(r,L,bend,z=0):
        P=[(L*t,-bend*t*t*L,z+6*math.sin(t*2)) for t in [i/40 for i in range(41)]]; tube(P[:40],1.5,g[1],r)
        for i in range(3,41):
            x,y,zz=P[i]; t=i/40; ln=L*.36*math.sin(math.pi*min(1,t*.86+.12))**.8; sl=math.degrees(math.atan2(-2*bend*t,1))
            for q in (-1,1):
                a=math.radians(sl+q*(62-34*t)+R.uniform(-4,4)); m=g[R.randrange(4)]; V=[];F=[]; n=9
                for k in range(n+1):
                    u=k/n; w=3.6*math.sin(math.pi*min(.98,u*.9+.08)); d=ln*u; dx,dy=math.cos(a),math.sin(a); drop=-ln*.16*u*u
                    px=x+dx*d; py=y+dy*d+drop; V+=[(px-dy*w,py+dx*w,zz+q*0-2.4*u*u*4),(px,py,zz+1.8-2.4*u*u*4),(px+dy*w,py-dx*w,zz-2.4*u*u*4)]
                for k in range(n): b=k*3; F+=[(b,b+1,b+4,b+3),(b+1,b+2,b+5,b+4)]
                me=bpy.data.meshes.new('l'); me.from_pydata(V,[],F); o=link(bpy.data.objects.new('l',me),r,m)
                for f in me.polygons: f.use_smooth=True
    for a,L,b,z,x,y in ((-14,430,.22,0,-350,330),(-52,380,.12,16,-352,352),(-84,300,.1,30,-340,350)): frond(root(x,y,0,0,a),L,b,z)
    world('#ffffff','#9fd0f4',.8); sun((-.2,.8,.7),2.7,8,(1,.95,.8)); ortho(700); render(OUT); sys.exit()
W,H=(1080,1920) if K=='dik' else (1920,1200); s=reset(int(W*Q),int(H*Q),SM,False); s.cycles.max_bounces=8
# gökyüzü
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; n=w.node_tree.nodes; L=w.node_tree.links.new; bg=next(x for x in n if x.type=='BACKGROUND'); tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'],sp.inputs[0])
sky=ramp(n,[(0,'#cdeffb'),(.07,'#a8e0fb'),(.24,'#4fbcf6'),(.5,'#149ae8'),(.9,'#0a78cf')]); L(sp.outputs[2],sky.inputs[0]); L(sky.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=1
sun((.35,-.55,.75),3.4,1.5,(1,.95,.85))
cam=bpy.data.cameras.new('c'); cam.clip_end=9000; cam.sensor_fit='VERTICAL'; cam.angle=math.radians(58 if K=='dik' else 44); co=bpy.data.objects.new('c',cam); s.collection.objects.link(co); co.location=(0,0,13); hor=.40 if K=='dik' else .42
pitch=math.degrees(math.atan((.5-hor)*2*math.tan(cam.angle/2))); co.rotation_euler=(math.radians(90+pitch),0,0); s.camera=co
# deniz
bpy.ops.mesh.primitive_plane_add(size=1); o=bpy.context.object; oc=o.modifiers.new('o','OCEAN'); oc.geometry_mode='GENERATE'; oc.repeat_x=9; oc.repeat_y=12; oc.resolution=14; oc.spatial_size=60; oc.wave_scale=.55; oc.choppiness=.9; oc.wind_velocity=7; oc.wave_scale_min=.01; oc.time=2.4
o.location=(-270,4,0)
m,nn,LL,b=nodes('sea'); g=nn.new('ShaderNodeNewGeometry'); se=nn.new('ShaderNodeSeparateXYZ'); LL(g.outputs['Position'],se.inputs[0]); mr=nn.new('ShaderNodeMapRange'); mr.inputs[1].default_value=10; mr.inputs[2].default_value=420; LL(se.outputs[1],mr.inputs[0])
c=ramp(nn,[(0,'#17c4cd'),(.12,'#0db4cb'),(.4,'#0a95c8'),(1,'#0d86c8')]); LL(mr.outputs[0],c.inputs[0]); LL(c.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.12; b.inputs['IOR'].default_value=1.33
LL(c.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.14
o.data.materials.append(m)
bpy.ops.mesh.primitive_plane_add(size=12000,location=(0,6000,-1.3)); bpy.context.object.data.materials.append(m)
# adalar
im,nn,LL,b=nodes('isl'); g=nn.new('ShaderNodeNewGeometry'); se=nn.new('ShaderNodeSeparateXYZ'); LL(g.outputs['Normal'],se.inputs[0]); nz=nn.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=.12; nz.inputs['Detail'].default_value=8; ge=nn.new('ShaderNodeTexCoord'); LL(ge.outputs['Object'],nz.inputs['Vector'])
ad=nn.new('ShaderNodeMath'); ad.operation='ADD'; LL(se.outputs[2],ad.inputs[0]); mu=nn.new('ShaderNodeMath'); mu.operation='MULTIPLY_ADD'; mu.inputs[1].default_value=.7; mu.inputs[2].default_value=-.35; LL(nz.outputs[0],mu.inputs[0]); LL(mu.outputs[0],ad.inputs[1])
c=ramp(nn,[(.3,'#c9ad84'),(.5,'#e8d5ad'),(.62,'#8fae57'),(.8,'#4f9443')]); LL(ad.outputs[0],c.inputs[0]); LL(c.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.9
bm=nn.new('ShaderNodeBump'); bm.inputs['Strength'].default_value=.6; bm.inputs['Distance'].default_value=2; LL(nz.outputs[0],bm.inputs['Height']); LL(bm.outputs[0],b.inputs['Normal'])
tm=[mat(c,.85,0,0) for c in ('#3f8d3a','#569f42','#2f7a36','#6fae4b')]
tree=[]
for k in range(4):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1); t=bpy.context.object
    for v in t.data.vertices: v.co*=1+.28*noise.noise(v.co*1.7+Vector((k*9,0,0)))
    for f in t.data.polygons: f.use_smooth=True
    t.data.materials.append(tm[k]); tree.append(t.data); t.location=(0,-500,-50)
sand=mat('#f3e2b8',.9,0,0)
def island(x,y,sx,sy,h,seed,trees=260,haze=0):
    N=110; V=[];F=[]
    def ht(u,v):
        d=math.hypot(u,v); q=noise.fractal(Vector((u*2.1+seed,v*2.1,seed*.7)),1,2,6); e=max(0,1-(d*(1+.35*noise.noise(Vector((u*3+seed,v*3,3)))))**2.2)
        return h*(e*(.62+.55*q)+ (.0 if e<=0 else .02))-h*.05
    for j in range(N+1):
        for i in range(N+1):
            u=i/N*2-1; v=j/N*2-1; V.append((u*sx,v*sy,ht(u,v)))
    for j in range(N):
        for i in range(N): a=j*(N+1)+i; F.append((a,a+1,a+N+2,a+N+1))
    me=bpy.data.meshes.new('i'); me.from_pydata(V,[],F); me.materials.append(im)
    for f in me.polygons: f.use_smooth=True
    o=bpy.data.objects.new('i',me); o.location=(x,y,0); s.collection.objects.link(o)
    n=0; trees=int(trees*2.6)
    for _ in range(trees*9):
        if n>=trees: break
        u,v=R.uniform(-.85,.85),R.uniform(-.95,.5); z=ht(u,v)
        if z<h*.09: continue
        dz=abs(ht(u+.02,v)-z)/(sx*.02)+abs(ht(u,v+.02)-z)/(sy*.02)
        if dz>1.25: continue
        t=bpy.data.objects.new('t',R.choice(tree)); k=R.uniform(.45,1.05)*min(1.7,h*.022+.3); t.scale=(k,k,k*R.uniform(1,1.4)); t.location=(x+u*sx,y+v*sy,z+k*.4); t.rotation_euler=(0,0,R.uniform(0,6)); s.collection.objects.link(t); n+=1
if K=='dik':
    island(-86,235,42,34,24,1.3,420); island(100,290,50,36,28,5.1,420); island(-170,560,90,50,38,9.4,300); island(200,640,110,60,44,2.2,300); island(20,1100,170,60,34,7.7,100)
else:
    island(-150,290,62,42,32,1.3,520); island(165,310,66,42,36,5.1,520); island(-300,600,130,60,46,9.4,300); island(300,640,140,70,50,2.2,300); island(-20,980,220,60,34,7.7,100)
# bulutlar: yumuşak kenarlı hacim
def cloud(x,y,z,sc,seed):
    bpy.ops.mesh.primitive_cube_add(size=2,location=(x,y,z)); o=bpy.context.object; o.scale=(sc*1.7,sc*.8,sc*.62)
    m=bpy.data.materials.new('cl'); m.use_nodes=True; n=m.node_tree.nodes; L=m.node_tree.links.new
    for q in list(n):
        if q.type=='BSDF_PRINCIPLED': n.remove(q)
    out=next(q for q in n if q.type=='OUTPUT_MATERIAL'); v=n.new('ShaderNodeVolumePrincipled'); v.inputs['Color'].default_value=(1,1,1,1); v.inputs['Emission Color'].default_value=(.8,.92,1,1); v.inputs['Anisotropy'].default_value=.2; t=n.new('ShaderNodeTexCoord'); ns=n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=1.7; ns.inputs['Detail'].default_value=7; ns.inputs['Roughness'].default_value=.62
    mp=n.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(seed*7.3,seed*3.1,seed); mp.inputs['Scale'].default_value=(1.7,.8,.75); L(t.outputs['Object'],mp.inputs[0]); L(mp.outputs[0],ns.inputs['Vector'])
    ln=n.new('ShaderNodeVectorMath'); ln.operation='LENGTH'; sc2=n.new('ShaderNodeVectorMath'); sc2.operation='MULTIPLY_ADD'; sc2.inputs[1].default_value=(1,1,1.0); sc2.inputs[2].default_value=(0,0,.18); L(t.outputs['Object'],sc2.inputs[0]); L(sc2.outputs[0],ln.inputs[0])
    a=n.new('ShaderNodeMath'); a.operation='SUBTRACT'; L(ns.outputs[0],a.inputs[0]); b=n.new('ShaderNodeMath'); b.operation='MULTIPLY'; b.inputs[1].default_value=.55; L(ln.outputs['Value'],b.inputs[0]); L(b.outputs[0],a.inputs[1])
    r=n.new('ShaderNodeMapRange'); r.inputs[1].default_value=.13; r.inputs[2].default_value=.3; r.inputs[4].default_value=4.5/sc*2.2; L(a.outputs[0],r.inputs[0]); L(r.outputs[0],v.inputs['Density']); em=n.new('ShaderNodeMath'); em.operation='MULTIPLY'; em.inputs[1].default_value=.34; L(r.outputs[0],em.inputs[0]); L(em.outputs[0],v.inputs['Emission Strength']); L(v.outputs[0],out.inputs['Volume']); o.data.materials.append(m)
s.cycles.volume_bounces=8
if K=='dik': C=[(-150,620,250,62,1),(170,640,205,66,2),(-190,700,120,60,3),(230,760,395,56,4),(60,900,92,58,5),(-240,800,430,70,6)]
else: C=[(-330,620,150,72,1),(330,640,190,80,2),(-120,820,230,60,3),(130,900,120,56,4),(-520,860,90,70,5),(560,800,70,60,6)]
for c in C: cloud(*c)
render(OUT)
