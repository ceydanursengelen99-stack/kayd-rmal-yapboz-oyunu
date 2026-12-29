# Ham 3B çıktıları oyun sayfalarına çevirir:
#   python topla.py mini <minyatur.png> img/ui/mini.webp
#   python topla.py sayfa <marka.png|canli.png> <çıktı.webp> · python topla.py logo <logo.png> img/ui/logo.webp · python topla.py zemin <dik.png> <çıktı.webp> <genişlik>
#   python topla.py ulke <tr|gr|it> <ham klasör> img/ulke [bölgeler]   → bölge başına iki resim (telefon ve geniş ekran); altlarına yumuşak geçiş verir, küçük önizlemeleri ekrana yazar (js/yol.js)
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
elif k=='ulke':      # her bölgeden iki resim: <ülke><bölge>.webp telefonda görünen orta 200 birim, <ülke><bölge>g.webp bütün manzara
    Z=3 if sys.argv[2]=='gr' else 5; only=sys.argv[5] if len(sys.argv)>5 else '01234'
    for r in range(Z):
        if str(r) not in only: continue
        a=np.array(Image.open(f'{sys.argv[3]}/{sys.argv[2]}{r}.png').convert('RGBA')).astype(float); q=a.shape[1]/480; a[...,3]=255
        if r==Z-1:                                                # yolun sonunun ötesi puslu gökyüzüne karışır
            n=int(84*q); t=np.linspace(1,0,n)[:,None,None]**1.25; a[:n,:,:3]=a[:n,:,:3]*(1-t)+np.array([176,214,242.])*t
        if r: n=int(16*q); a[-n:,:,3]*=np.linspace(1,0,n)[:,None]
        if r<Z-1: n=int(4*q); a[:n,:,3]*=np.linspace(0,1,n)[:,None]   # üst kenar, üstteki bölgenin altında yumuşar
        im=Image.fromarray(a.clip(0,255).astype('uint8')); f=f'{sys.argv[4]}/{sys.argv[2]}{r}'; im.save(f+'g.webp',quality=66,alpha_quality=60,method=6)
        m=im.crop((round(140*q),0,round(340*q),im.height)); m.save(f+'.webp',quality=74,alpha_quality=70,method=6)
        s=im.resize((34,round(34*im.height/im.width)),Image.LANCZOS); b=io.BytesIO(); s.save(b,'WEBP',quality=36,alpha_quality=30); print(sys.argv[2],r,im.size,base64.b64encode(b.getvalue()).decode())
