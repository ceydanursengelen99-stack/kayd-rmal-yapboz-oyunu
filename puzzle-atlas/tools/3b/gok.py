# Oyunun arka planı: python gok.py <dik|yatay> <çıktı.webp> — akşam mavisi gökyüzü, altta yumuşak bulutlar ve soluk harita çizgileri
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as GF, zoom
K,OUT=sys.argv[1:3]; W,H=(864,1536) if K=='dik' else (1536,960); R=np.random.RandomState(11)
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float); S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def fbm(sx,sy,o=6,seed=0):
    r=np.random.RandomState(seed); s=np.zeros((H,W)); a=1;t=0
    for i in range(o):
        n=r.rand(int(sy*2**i)+4,int(sx*2**i)+4); z=zoom(n,(H/(n.shape[0]-3),W/(n.shape[1]-3)),order=3)[:H,:W]; s+=a*z; t+=a; a*=.52
    return s/t
Y,X=np.mgrid[0:H,0:W]; u,v=X/W,Y/H
c=np.zeros((H,W,3)); stops=[(0,'#152a86'),(.32,'#1f3fc4'),(.62,'#3a5fdc'),(.85,'#6f8ee8'),(1,'#9fb4f0')]
for k in range(3): c[...,k]=np.interp(v,[a for a,_ in stops],[hx(h)[k] for _,h in stops])
c+=(hx('#7b8dff')-c)*(.28*np.exp(-(((u-.5)/.45)**2+((v-.42)/.3)**2)))[...,None]
# soluk enlem–boylam yayları
g=np.zeros((H,W)); R0=max(W,H)*.62; d=np.hypot((u-.5)*W,(v-.45)*H)
for m in np.linspace(-1,1,9): g=np.maximum(g,np.exp(-((np.abs((u-.5)*W)-abs(m)*np.sqrt(np.maximum(R0**2-((v-.45)*H)**2,0)))/1.3)**2)*(d<R0)); g=np.maximum(g,np.exp(-(((v-.45)*H-m*R0*.86)/1.2)**2)*(d<R0))
c+=(255-c)*(g*.055)[...,None]
n=fbm(4 if K=='dik' else 7,7 if K=='dik' else 4.5,7,4); n2=fbm(9 if K=='dik' else 16,16 if K=='dik' else 10,5,9)
def cloud(den,c,lit):
    den=np.clip(den,0,1); up=np.clip(GF(den,3)-np.roll(GF(den,9),(16,10),(0,1)),-.5,.5); col=hx('#c9d3fb')+(hx('#ffffff')-hx('#c9d3fb'))*np.clip(.45+up*1.7,0,1)[...,None]; col=col+(hx('#ffc9d8')-col)*(np.clip(-up*1.2,0,.4))[...,None]
    return c+(col-c)*(den*lit)[...,None]
q=n+.35*(n2-.5)
c=cloud(S(.46,.78,q+S(.62,1.06,v)*.3-.13),c,.78*S(.55,.9,v))
c=cloud(S(.55,.78,fbm(3,5,6,21)+.05+S(.26,.0,v)*.16-.06),c,.32*S(.42,.05,v))
c+=R.normal(0,1.1,(H,W,1)); Image.fromarray(np.clip(c,0,255).astype('uint8')).save(OUT,quality=80,method=6)
