# python logo.py <kalın.ttf> <çıktı.png> — GLO buz beyazı, B mercan, I sarı, X turkuaz; kalın lacivert gövde, altında WORLD PUZZLE tabelası
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ortak import *
F=sys.argv[1]  # örtüşmeleri giderilmiş yazı tipi: Baloo 2 ExtraBold, fontTools.ttLib.removeOverlaps
s=reset(1500,660,72); r=root(0,0,12,0,3.2); NV='#0e1648'
L=[('G','#f7fbff',2.5,0),('L','#f7fbff',-1.5,-1),('O','#f7fbff',1.5,1),('B','#ff477e',-2,0),('I','#ffd325',2.5,1),('X','#00e5f5',-2.5,0)]
bpy.context.view_layer.update(); O=[]; x=0
for ch,c,rot,dy in L:
    o=text(ch,F,122,mat(c,.16,0,1),r,(0,0,8),15,4.4,0,0); bpy.context.view_layer.update(); w=o.dimensions.x; O.append((ch,rot,dy,x+w/2,o)); x+=w-(1 if ch not in 'OB' else .4)
for ch,rot,dy,cx,o in O:
    p=(cx-x/2,24+dy); o.location=(*p,8); o.rotation_euler[2]=math.radians(rot)
    b=text(ch,F,122,mat(NV,.5,0,.12),r,(p[0],p[1],-7),12,6,0,7.5); b.rotation_euler[2]=o.rotation_euler[2]
    b=text(ch,F,122,mat('#080d2e',.6,0,0),r,(p[0]+1,p[1]-8,-20),16,6,0,7.5); b.rotation_euler[2]=o.rotation_euler[2]
def slab(w,h,sh,q=9):
    P=[]
    for sx,sy,a in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(9): t=math.radians(a+i*11.25); y=sy*(h/2-q)+math.sin(t)*q; P.append((sx*(w/2-q)+math.cos(t)*q+y*sh,y))
    return P
plate([slab(278,37,.2,14)],mat(NV,.5,0,.12),r,-10,16,3).location.y=-50; plate([slab(278,37,.2,14)],mat('#080d2e',.6,0,0),r,-24,16,3).location.y=-56
text('WORLD PUZZLE',F,31,mat('#ffffff',.2,0,.8),r,(0,-50,11),4,1.1,.2,.5,1.06)
world('#ffffff','#8fa8ff',.92); sun((-.35,.8,.75),1.9,18); sun((.7,.1,.7),.7,40,(.85,.9,1)); ortho(424,(0,3,400),(0,3,0)); render(sys.argv[2])
