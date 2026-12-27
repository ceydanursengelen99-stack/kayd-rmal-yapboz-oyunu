# Blender yardımcıları: malzeme, ışık, biçimler. Kurulum: uv venv -p 3.13 && uv pip install bpy pillow fonttools brotli
import bpy, math, sys, colorsys
DOGAL=.82      # doygunluk çarpanı
from mathutils import Vector, Matrix
def reset(w,h,samples=48,alpha=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
    s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.max_bounces=6
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=alpha; s.view_settings.view_transform='Standard'
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if alpha else 'RGB'
    return s
def lin(h):
    h=h.lstrip('#'); f=lambda v:(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)
    return [f(int(h[i:i+2],16)/255) for i in (0,2,4)]+[1]
_m={}
def mat(c,rough=.32,metal=0,coat=.45,emit=0,alpha=1,sub=0):
    k=(c,rough,metal,coat,emit,alpha,sub)
    try:
        if k in _m and _m[k].name: return _m[k]
    except ReferenceError: pass
    m=bpy.data.materials.new('m'); m.use_nodes=True; b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); L=lin(c)
    def put(n,v):
        if n in b.inputs: b.inputs[n].default_value=v
    put('Base Color',L); put('Roughness',rough); put('Metallic',metal); put('Coat Weight',coat); put('Coat Roughness',.12); put('Alpha',alpha)
    if not metal and alpha==1:      # plastik parlaklık yok: mat yüzey, hafif renk oynaması ve pütür
        h=colorsys.rgb_to_hsv(*L[:3]); L=[*colorsys.hsv_to_rgb(h[0],h[1]*DOGAL,h[2]*.96),1]; put('Roughness',max(rough,.5)); put('Coat Weight',coat*.12)
        N=m.node_tree.nodes; K=m.node_tree.links.new; tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.22; n.inputs['Detail'].default_value=6; r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.72; r.color_ramp.elements[0].color=[x*.78 for x in L[:3]]+[1]; r.color_ramp.elements[1].color=[min(1,x*1.1) for x in L[:3]]+[1]
        n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=1.4; n2.inputs['Detail'].default_value=4; bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.22; bu.inputs['Distance'].default_value=.5
        K(tc.outputs['Object'],n.inputs['Vector']); K(tc.outputs['Object'],n2.inputs['Vector']); K(n.outputs[0],r.inputs[0]); K(r.outputs[0],b.inputs['Base Color']); K(n2.outputs[0],bu.inputs['Height']); K(bu.outputs[0],b.inputs['Normal'])
    if emit: put('Emission Color',L); put('Emission Strength',emit)
    if sub: put('Subsurface Weight',sub); put('Subsurface Scale',2)
    _m[k]=m; return m
def link(o,parent=None,m=None):
    if o.name not in bpy.context.scene.collection.objects: bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if parent: o.parent=parent
    return o
def root(x=0,y=0,rx=0,ry=0,rz=0,s=1):
    o=bpy.data.objects.new('r',None); bpy.context.scene.collection.objects.link(o); o.location=(x,y,0); o.rotation_euler=(math.radians(rx),math.radians(ry),math.radians(rz)); o.scale=(s,s,s); return o
def plate(subs,m,parent,z=0,depth=3,bevel=1.4,offset=None):      # kapalı şekli kabartır; z: arka yüz
    c=bpy.data.curves.new('p','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=max(depth/2-bevel,.01); c.bevel_depth=bevel; c.bevel_resolution=4; c.offset=-bevel if offset is None else offset
    for p in subs:
        s=c.splines.new('POLY'); s.points.add(len(p)-1); s.use_cyclic_u=True
        for i,(x,y) in enumerate(p): s.points[i].co=(x,y,0,1)
    o=bpy.data.objects.new('p',c); o.location.z=z+depth/2; return link(o,parent,m)
def tube(p,r,m,parent,z=0,closed=False):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True
    s=c.splines.new('POLY'); s.points.add(len(p)-1); s.use_cyclic_u=closed
    for i,q in enumerate(p): s.points[i].co=(q[0],q[1],(q[2] if len(q)>2 else 0)+z,1); s.points[i].radius=1
    o=link(bpy.data.objects.new('t',c),parent,m)
    if not closed:
        for q in (p[0],p[-1]): ball((q[0],q[1],(q[2] if len(q)>2 else 0)+z),r,m,parent)
    return o
def _prim(op,m,parent,loc,rot=(0,0,0),scale=(1,1,1),smooth=True,**k):
    op(location=(0,0,0),**k); o=bpy.context.object; o.location=loc; o.rotation_euler=[math.radians(a) for a in rot]; o.scale=scale
    if smooth: bpy.ops.object.shade_smooth()
    o.data.materials.clear(); o.data.materials.append(m); o.parent=parent; return o
def ball(loc,r,m,parent,scale=(1,1,1),rot=(0,0,0)): return _prim(bpy.ops.mesh.primitive_uv_sphere_add,m,parent,loc,rot,scale,radius=r,segments=48,ring_count=24)
def cyl(loc,r,h,m,parent,rot=(0,0,0),bevel=.8,r2=None):
    o=_prim(bpy.ops.mesh.primitive_cone_add,m,parent,loc,rot,smooth=False,radius1=r,radius2=r if r2 is None else r2,depth=h,vertices=64)
    if bevel: b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=4; b.limit_method='ANGLE'
    for f in o.data.polygons: f.use_smooth=True
    return o
def box(loc,size,m,parent,bevel=1.5,rot=(0,0,0)):
    o=_prim(bpy.ops.mesh.primitive_cube_add,m,parent,loc,rot,smooth=False,size=1); o.data.transform(Matrix.Diagonal((*size,1)))
    b=o.modifiers.new('b','BEVEL'); b.width=min(bevel,min(size)/2.05); b.segments=5
    for f in o.data.polygons: f.use_smooth=True
    return o
def torus(loc,R,r,m,parent,rot=(0,0,0),scale=(1,1,1)): return _prim(bpy.ops.mesh.primitive_torus_add,m,parent,loc,rot,scale,major_radius=R,minor_radius=r,major_segments=72,minor_segments=20)
def text(t,font,size,m,parent,loc=(0,0,0),depth=1,bevel=.3,shear=0,offset=0,space=1):
    c=bpy.data.curves.new('x','FONT'); c.body=t; c.font=bpy.data.fonts.load(font,check_existing=True); c.size=size; c.extrude=depth/2; c.bevel_depth=bevel; c.bevel_resolution=4; c.align_x='CENTER'; c.align_y='CENTER'; c.shear=shear; c.offset=offset; c.space_character=space
    o=bpy.data.objects.new('x',c); o.location=loc; return link(o,parent,m)
def area(loc,to,size,power,col=(1,1,1)):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=power; l.color=col; o=bpy.data.objects.new('l',l); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def sun(d,power,ang=12,col=(1,1,1)):
    l=bpy.data.lights.new('s','SUN'); l.energy=power; l.angle=math.radians(ang); l.color=col; o=bpy.data.objects.new('s',l); bpy.context.scene.collection.objects.link(o); o.rotation_euler=(-Vector(d)).to_track_quat('-Z','Y').to_euler(); return o
def world(top='#dff1ff',bot='#8fb6e6',k=.75):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; n=w.node_tree.nodes; bg=next(x for x in n if x.type=='BACKGROUND'); bg.inputs[1].default_value=k
    g=n.new('ShaderNodeTexGradient'); t=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,0,math.radians(90)); mp.inputs['Location'].default_value=(.5,0,0); mp.inputs['Scale'].default_value=(.5,.5,.5); r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=lin(bot); r.color_ramp.elements[1].color=lin(top)
    L=w.node_tree.links.new; L(t.outputs['Generated'],mp.inputs[0]); L(mp.outputs[0],g.inputs[0]); L(g.outputs[0],r.inputs[0]); L(r.outputs[0],bg.inputs[0])
def ortho(w,loc=(0,0,400),to=(0,0,0)):
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=w; c.clip_end=5000; o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; return o
def render(path): bpy.context.scene.render.filepath=path; bpy.ops.render.render(write_still=True)
