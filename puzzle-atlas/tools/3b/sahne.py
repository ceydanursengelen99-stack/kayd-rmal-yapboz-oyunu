# Büyük sayfa resimleri: python sahne.py kupa|sonsuz|robot|zen <çıktı.png> [örnek]  (640×640, saydam; img/ui/s-*.webp)
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import ortak; ortak.DOGAL=1
from ortak import *
K,OUT=sys.argv[1:3]; s=reset(640,640,int(sys.argv[3]) if len(sys.argv)>3 else 72)
G=mat('#ffc21f',.2,.75,.6); G2=mat('#ffdf6b',.2,.6,.6); W=mat('#f7faff',.28,.02,.7); NV=mat('#1b2c7a',.35,.02,.6); BL=mat('#2f52f5',.35,.02,.6); TQ=mat('#19dde1',.35,.02,.6); ST=mat('#cdbf9f',.8); ST2=mat('#e3d8bd',.8); LF=mat('#3fa45a',.6); LF2=mat('#5fc274',.6)
def lathe(P,m,r,n=72):
    V=[(q*math.cos(i*2*math.pi/n),z,q*math.sin(i*2*math.pi/n)) for q,z in P for i in range(n)]; F=[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(len(P)-1) for i in range(n)]; me=bpy.data.meshes.new('l'); me.from_pydata(V,[],F); [setattr(f,'use_smooth',True) for f in me.polygons]; return link(bpy.data.objects.new('l',me),r,m)
def leaves(r,x0=33,n=7):
    for q in(-1,1):
        for i in range(n):
            a=math.radians(250-i*20) if q<0 else math.radians(-70+i*20)
            for d,m in((0,LF),(7,LF2)): ball(((x0+d)*math.cos(a),-4+(31+d)*math.sin(a),-6+d*.3),1,m,r,(3.6-d*.1,8.2,1.6),(0,0,math.degrees(a)+((-34 if q>0 else 34) if d else (-8 if q>0 else 8))))
def cup(r):
    lathe([(0,2),(5,2),(12,7),(17,15),(19.5,27),(21,38),(23,39),(23,42),(18.5,42),(17,26),(10,11),(0,7)],G,r); torus((0,40.6,0),21.6,1.7,G2,r,(90,0,0)); torus((0,14,0),16.2,.9,G2,r,(90,0,0))
    for q in(-1,1): tube([(q*(18+13*math.sin(t)**.8),26+10.5*math.cos(t),0) for t in [i/48*math.pi for i in range(49)]],2.3,G,r)
    lathe([(0,3),(4.2,3),(3.2,-3),(5,-6),(3.4,-9),(9,-14),(12,-16),(0,-16)],G,r)
def star(R,r_,x=0,y=0): return [(x+math.cos(math.radians(90+i*36))*(R if i%2==0 else r_),y+math.sin(math.radians(90+i*36))*(R if i%2==0 else r_)) for i in range(10)]
if K in('kupa','sonsuz'):
    r=root(0,0,10,-10); cup(r)
    if K=='kupa': plate([star(9.5,4.6,0,25)],W,r,19,4,1.2)
    else:
        P=[]
        for i in range(120): t=i/120*2*math.pi; d=1+math.sin(t)**2; P.append((12*math.cos(t)/d,25+13*math.sin(t)*math.cos(t)/d,21))
        tube(P,2.1,W,r,0,True)
    leaves(r)
    a,b=(ST2,ST) if K=='kupa' else (BL,NV)
    box((0,-21,0),(34,10,30),a,r,2); box((0,-31,0),(50,11,40),b,r,2.4); box((0,-31,20),(26,5.4,2),G,r,.8)
    r.location=(0,-3,0); ortho(108)
elif K=='robot':
    r=root(0,-1,8,-14)
    box((0,14,0),(50,40,38),W,r,15); box((0,14,15),(41,28,12),NV,r,10)
    for q in(-1,1):
        tube([(q*9.5+x,16.5+4*(1-(x/5)**2),22) for x in (-5,-4,-3,-2,-1,0,1,2,3,4,5)],1.5,mat('#19f0f5',.3,0,0,2.2),r); cyl((q*27,14,0),7.5,6,TQ,r,(0,90,0),1.6); cyl((q*30.6,14,0),4.4,3,G,r,(0,90,0),1)
    tube([(x,6.4-2.4*(1-(x/5.5)**2),22) for x in [k*.55*2-5.5 for k in range(11)]],1.3,mat('#19f0f5',.3,0,0,2.2),r)
    cyl((0,38,0),1.6,10,mat('#9fb0dd',.3,.5),r,(90,0,0)); ball((0,45,0),4.6,G,r)
    cyl((0,-9,0),6,8,mat('#9fb0dd',.3,.5),r,(90,0,0)); box((0,-30,0),(42,36,28),W,r,12); plate([star(7.4,3.8,0,-25)],TQ,r,14,3,.9)
    for q in(-1,1): ball((q*24,-22,0),7.6,BL,r); tube([(q*25+q*7*math.sin(t),-24-18*t/1.6,8*math.sin(t)) for t in [i*.1 for i in range(17)]],5,W,r)
    ortho(108)
else:
    r=root(0,0,14,-8); S3=[mat(c,.62) for c in('#5d6a92','#8794b8','#4d5a82','#a4b0d0')]
    for y,x,w,h,d,m in((-26,0,34,11,26,0),(-10,2,26,8.4,20,1),(2.6,-1.6,19,6.6,15,2),(12.4,1,12.4,5.2,10,3)): ball((x,y,0),1,S3[m],r,(w,h,d))
    P_=[mat('#ff8fb4',.5),mat('#ffb9d1',.5),mat('#fff0f6',.5)]
    q=root(29,-30,0,0,0,1.25); q.location.z=30
    for k,(L_,A_,wd) in enumerate(((17,(-78,-44,-14,14,44,78),5.4),(14,(-56,-20,20,56),5.2),(11,(-30,0,30),4.8))):
        for a in A_:
            t=[]; 
            for i in range(21): u=i/20; t.append((wd*math.sin(math.pi*u**.8)*(1-.2*u),L_*u))
            t+=[(-x,y) for x,y in t[-2:0:-1]]; o=plate([t],P_[k],q,k*4,3,1.2,-.1); o.rotation_euler=(math.radians(-10),0,math.radians(-a))
    ball((29,-34,26),1,LF,None,(19,3.2,9)); ball((-24,-33,24),1,LF2,None,(12,2.6,7))
    ortho(92,(3,-9,400),(3,-9,0))
world('#ffffff','#9db4ff',.75); sun((-.45,.75,.85),2.6,14); area((120,60,160),(0,0,0),90,60000 if K!='robot' else 40000,(1,.95,.85)); render(OUT)
