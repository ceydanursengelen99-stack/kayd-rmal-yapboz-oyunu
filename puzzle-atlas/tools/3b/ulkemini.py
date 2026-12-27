# Dünya haritasındaki sekiz ülke minyatürü: python ulkemini.py <çıktı.webp> [hücre=400] [örnek=48] → 4×2 hücre
# Sıra: tr gr it fr / es pt de jp (js/yol.js UM). ulke.py'nin malzemelerini ve sehir.py'nin yapılarını kullanır.
import sys,os; D=os.path.dirname(os.path.abspath(__file__)); ARG=sys.argv[:]
src=open(D+'/ulke.py').read(); sys.argv=['x','gr','0','x','2']; exec(compile(src[:src.index('for c in CH: pad(c[0],c[1],10)')],D+'/ulke.py','exec')); exec(compile(open(D+'/sehir.py').read(),'sehir.py','exec'))
ground=lambda x,y:0.
OUT=ARG[1]; CELL=int(ARG[2]) if len(ARG)>2 else 400; SMP=int(ARG[3]) if len(ARG)>3 else 48
from PIL import Image
L='istanbul santorini it fr es pt de jp'.split(); U=62.; VH=U; sheet_=Image.new('RGBA',(CELL*4,CELL*2))
for i,n in enumerate(L): g=Grp(0,0); g.o.location=(i*200,0,0); CITY[n](g,random.Random(len(n)*7+i))
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; b=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND'); b.inputs[0].default_value=lin('#c3d6ea'); b.inputs[1].default_value=.85; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=.45
sun((-.66,-.5,.72),5,1.4,(1,.89,.72)); c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=U; c.clip_end=9000; o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o; o.rotation_euler=(math.pi/2-A,0,0)
s.render.resolution_x=s.render.resolution_y=CELL; s.cycles.samples=SMP
for i,n in enumerate(L):
    vm=-22+U/2; o.location=(i*200,vm*SA-2000*CA,vm*CA+2000*SA); f=OUT+f'.{n}.png'; render(f); sheet_.paste(Image.open(f).convert('RGBA'),(i%4*CELL,i//4*CELL)); os.remove(f)
sheet_.save(OUT,quality=86,method=6)
