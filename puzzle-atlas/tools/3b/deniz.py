# Dikişsiz okyanus dokusu: python deniz.py <çıktı.webp> [boy]. Dünya haritasının kenarından ekranın sonuna kadar sürer.
import sys,numpy as np
from PIL import Image
N=int(sys.argv[2]) if len(sys.argv)>2 else 768; R=np.random.RandomState(4)
def pn(fx,fy,o,s):      # dönemli gürültü
    X,Y=np.meshgrid(np.arange(N)/N,np.arange(N)/N); t=0;a=1;w=0
    for i in range(o):
        L=np.random.RandomState(s+i).rand(fy,fx); x,y=X*fx,Y*fy; xi,yi=x.astype(int),y.astype(int); u,v=x-xi,y-yi; u=u*u*(3-2*u); v=v*v*(3-2*v); g=lambda p,q:L[q%fy,p%fx]
        t=t+a*((g(xi,yi)*(1-u)+g(xi+1,yi)*u)*(1-v)+(g(xi,yi+1)*(1-u)+g(xi+1,yi+1)*u)*v); w+=a; a*=.5; fx*=2; fy*=2
    return t/w
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
n1,n2=pn(4,4,5,1),pn(11,14,4,20); rg=1-np.abs(pn(15,38,4,40)*2-1)
c=np.array([27,92,156.])*(.88+.24*n1+.14*(n2-.5))[...,None]; c=c+(ss(.91,1,rg)*ss(.42,.62,n1)*34)[...,None]*np.array([.9,1.05,1.1])
Image.fromarray(np.clip(c,0,255).astype('uint8')).save(sys.argv[1],quality=74,method=6)
