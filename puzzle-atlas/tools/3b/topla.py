# Ham 3B çıktıları oyun sayfalarına çevirir:
#   python topla.py mini <minyatur.png> img/ui/mini.webp
#   python topla.py sayfa <marka.png|canli.png> <çıktı.webp> · python topla.py logo <logo.png> img/ui/logo.webp · python topla.py zemin <dik.png> <çıktı.webp> <genişlik>
#   python topla.py ulke <tr|gr> <ham klasör> img/ulke   → bölge resimleri; altlarına yumuşak geçiş verir, küçük önizlemeleri ekrana yazar (js/yol.js)
import sys,io,base64
from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter
k=sys.argv[1]
if k=='mini':
    a=Image.open(sys.argv[2]).convert('RGBA'); o=Image.new('RGBA',(1440,960))
    for i in range(24):
        x,y=i%6*240,i//6*240; t=13 if i<6 else 18; c=a.crop((x-1,y+t,x+241,y+t+(243 if i<18 else 240))).resize((238,238),Image.LANCZOS); o.paste(c,(x+1,y+1))
    o.save(sys.argv[3],quality=86,method=6)
elif k=='sayfa': Image.open(sys.argv[2]).save(sys.argv[3],quality=88,method=6)
elif k=='logo': a=Image.open(sys.argv[2]); a=a.crop(a.getbbox()); a=a.resize((960,round(a.height*960/a.width)),Image.LANCZOS); a.save(sys.argv[3],quality=90,method=6); print(a.size)
elif k=='zemin': a=Image.open(sys.argv[2]).convert('RGB'); w=int(sys.argv[4]); a.resize((w,round(a.height*w/a.width)),Image.LANCZOS).save(sys.argv[3],quality=82,method=6)
elif k=='ulke':
    Z=5 if sys.argv[2]=='tr' else 3
    for r in range(Z):
        a=np.array(Image.open(f'{sys.argv[3]}/{sys.argv[2]}{r}.png').convert('RGBA')).astype(float); q=a.shape[1]/200
        if r: n=int(16*q); a[-n:,:,3]*=np.linspace(1,0,n)[:,None]
        n=int(3*q); u=np.ones(a.shape[1]); u[:n]=np.linspace(0,1,n); u[-n:]=u[:n][::-1]; a[...,3]*=u*u*(3-2*u)   # sola ve sağa dayanan şehir keskin bitmesin
        # kenarına yumuşak, doğal gölge
        al=a[...,3]/255; g=np.clip(gaussian_filter(al,1.4*q)*1.5,0,1)*.3*(1 if r==0 else np.minimum(1,np.arange(a.shape[0],0,-1)/(16*q))[:,None]); o=al+g*(1-al); c=np.array([12,34,84.])
        a[...,:3]=(a[...,:3]*al[...,None]+c*(g*(1-al))[...,None])/np.maximum(o,1e-6)[...,None]; a[...,3]=o*255
        if r<Z-1: n=int(4*q); a[:n,:,3]*=np.linspace(0,1,n)[:,None]   # üst kenar, üstteki bölgenin altında yumuşar
        im=Image.fromarray(a.clip(0,255).astype('uint8')); im.save(f'{sys.argv[4]}/{sys.argv[2]}{r}.webp',quality=74,alpha_quality=80,method=6); s=im.resize((20,round(20*im.height/im.width)),Image.LANCZOS); b=io.BytesIO(); s.save(b,'WEBP',quality=40,alpha_quality=40); print(sys.argv[2],r,im.size,base64.b64encode(b.getvalue()).decode())
