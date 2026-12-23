# Ülke haritası zemini: kesintisiz döşenen kabartma (orta gri = etkisiz). python zemin.py img/ui/zemin.webp
import sys,numpy as np
from PIL import Image
N=512; r=np.random.RandomState(4); y,x=np.mgrid[0:N,0:N]/N
def noise(f):
    g=r.rand(f,f); u,v=x*f,y*f; i,j=u.astype(int),v.astype(int); a,b=u-i,v-j; a=a*a*(3-2*a); b=b*b*(3-2*b); G=lambda p,q:g[q%f,p%f]; return (G(i,j)*(1-a)+G(i+1,j)*a)*(1-b)+(G(i,j+1)*(1-a)+G(i+1,j+1)*a)*b
h=noise(3)*1+noise(6)*.55+noise(12)*.22+noise(32)*.06+noise(90)*.018; gx=np.roll(h,-1,1)-np.roll(h,1,1); gy=np.roll(h,-1,0)-np.roll(h,1,0); s=128-(gx*.7+gy*.8)*N*7.5+(h-h.mean())*26+(noise(170)-.5)*9
o=np.clip(s,40,216)
for _ in range(420):                       # çimen ve çakıl benekleri
    a,b,k=r.randint(0,N),r.randint(0,N),r.choice([-34,30])
    for d in range(-2,3): o[(b-abs(d))%N,(a+d)%N]=np.clip(o[(b-abs(d))%N,(a+d)%N]+k,0,255)
Image.fromarray(o.astype('uint8')).convert('RGB').save(sys.argv[1],quality=78,method=6)
