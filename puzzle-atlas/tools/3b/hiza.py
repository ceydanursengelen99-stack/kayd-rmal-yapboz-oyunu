# python hiza.py img/sehir — şehir gündüz karesini bölge resmine oturtur: dikey/yatay kayma (birim)
# İlk ve son bölge üst ve alt çubukların arkasına UC birim uzar (ulke.py ve js/yol.js ile aynı).
import sys,re,json,numpy as np
from PIL import Image
S,R=sys.argv[1],__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../'
import math
STEP,BOT,TOP,PAD,UC=53,62,120,8,90; v=lambda i:BOT+(i-1)*STEP
DV={3:4,6:8,9:12,12:16}
out={}
for c,N in(('tr',50),('gr',26),('it',50)):
    Z=5 if N==50 else 3; H=BOT+(N-1)*STEP+TOP; cut=[0]+[v(10*k+.5)+STEP*.5 for k in range(1,Z)]+[H]
    L=[Image.open(f'{R}img/ulke/{c}{r}.webp').convert('RGBA') for r in range(Z)]; q=L[0].width/200
    W=Image.new('RGBA',(int(200*q),int((H+2*UC)*q)),(60,110,60,255))
    for r in reversed(range(Z)): b=cut[r+1]+PAD if r<Z-1 else H+UC; W.alpha_composite(L[r],(0,round((H-b+UC)*q)))
    out[c]=[]
    for k in range(15):
        import os
        f=f'{S}/{c}{k}g.webp'
        if not os.path.exists(f): out[c].append(None); continue
        i=(math.pi/2+k*math.pi)/.95; x=100+(52 if math.sin(i*.95)<0 else -52); y=H-v(i)-DV.get(k,0)
        a=Image.open(f); a=a.crop((0,0,a.width//3,a.height)).resize((round(99.2*q),round(108.5*q)),Image.LANCZOS); a=np.asarray(a).astype(float)
        best=None
        m=a[...,3]>200; m[:int(a.shape[0]*.12)]=False; g=a[...,:3].mean(-1)
        big=np.asarray(W).astype(float)[...,:3].mean(-1)
        for dy in np.arange(-26,14,.5):
            for dx in (0,) if best is None or 1 else ():
                X0=round((x-49.6)*q); Y0=round((y+dy-108.5*43/70+UC)*q); x0=max(0,X0); x1=min(big.shape[1],X0+a.shape[1]); mm=m[:,x0-X0:x1-X0]; b=big[Y0:Y0+a.shape[0],x0:x1]; aa=g[:,x0-X0:x1-X0]
                s=np.corrcoef(b[mm],aa[mm])[0,1]
                if best is None or s>best[0]: best=(s,dy)
        out[c].append((round(float(best[0]),2),float(best[1])))
print(json.dumps(out))
