# python bulut.py — dünya haritasının üstünden geçen iki bulut: img/ui/bulut.webp (oyun klasöründen çalıştırılır, scipy ister)
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, map_coordinates
# yumuşak bulut: iki bulut yan yana
def cloud(seed,W=640,H=320):
    R=np.random.RandomState(seed); Y,X=np.mgrid[0:H,0:W].astype(float); d=np.zeros((H,W))
    for _ in range(26):
        a=R.uniform(.16,.84); r=R.uniform(26,74)*(1.15-abs(a-.5)*1.5); cx,cy=a*W,H*.62-R.uniform(-8,60)*(1-abs(a-.5)*1.7); d=np.maximum(d,1-np.hypot(X-cx,(Y-cy)*1.12)/r)
    t=0;am=1
    for o in range(5):
        n=6*2**o; L=R.rand(n+3,2*n+3); t=t+am*map_coordinates(L,[Y/H*n+.5,X/W*2*n+.5],order=3); am*=.52
    t=(t-t.min())/(t.max()-t.min()); m=np.clip(d*1.5+(t-.5)*1.1,0,1); m=G(m,2.2); al=np.clip((m-.12)/.5,0,1)**1.2*np.clip((H-Y)/60,0,1)*np.clip(Y/40,0,1)
    gy,gx=np.gradient(G(m+t*.35,3)); sh=np.clip(.80+(gx*.5+gy*1.0)*9,.62,1.02)
    c=np.stack([np.clip(255*sh*k,0,255) for k in(.985,.995,1.03)],-1); return np.dstack([c,al*235]).clip(0,255).astype('uint8')
o=np.concatenate([cloud(3),cloud(8)],1); im=Image.fromarray(o).resize((960,240),Image.LANCZOS); im.save('img/ui/bulut.webp',quality=80,method=6)
