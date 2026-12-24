import numpy as np, json, sys
from PIL import Image
from multiprocessing import Pool
def f(a):
    c,i=a; im=Image.open(f'img/{c}-{i}.jpg').convert('LAB').resize((240,240),Image.LANCZOS); A=np.asarray(im).astype(float); out=[]
    for n in (3,4,5,6):
        s=240//n; T=[A[y*s:(y+1)*s,x*s:(x+1)*s] for y in range(n) for x in range(n)]
        sig=np.array([t.reshape(4,s//4,4,s//4,3).mean((1,3)).ravel() if s%4==0 else np.asarray(Image.fromarray(t.astype('uint8')).resize((4,4),Image.BOX)).astype(float).ravel() for t in T])
        D=np.sqrt(((sig[:,None]-sig[None])**2).mean(2)); np.fill_diagonal(D,999); near=D.min(1)          # en benzer başka parçaya uzaklık
        R=np.array([t[:,-1] for t in T]);L=np.array([t[:,0] for t in T]);B=np.array([t[-1] for t in T]);U=np.array([t[0] for t in T]); rk=[]
        for k in range(n*n):
            if k%n<n-1: d=np.abs(R[k]-L).mean((1,2)); d[k]=999; rk.append((d<d[k+1]).sum())
            if k//n<n-1: d=np.abs(B[k]-U).mean((1,2)); d[k]=999; rk.append((d<d[k+n]).sum())
        det=np.array([np.abs(np.diff(t[...,0],axis=0)).mean()+np.abs(np.diff(t[...,0],axis=1)).mean() for t in T])
        flat=(det<3).mean(); out.append(((near<16).mean()*.45+min(1,np.mean(np.array(rk)>0))*.35+flat*.2)*100)
    return f'{c}-{i}',[round(x,1) for x in out]
with Pool(4) as p: r=dict(p.map(f,[(c,i) for c in('tr','gr') for i in range(1,51)]))
json.dump(r,open(sys.argv[1],'w'))
for c in('tr','gr'):
    o=sorted(range(1,51),key=lambda i:np.dot(r[f'{c}-{i}'],[.3,.3,.2,.2])); print(c,[(i,round(np.dot(r[f'{c}-{i}'],[.3,.3,.2,.2]))) for i in o])
    W=Image.new('RGB',(1500,750))
    for k,i in enumerate(o): W.paste(Image.open(f'img/{c}-{i}.jpg').resize((148,148)),(k%10*150,k//10*150))
    W.save(f'/tmp/pa-shots/zor-{c}.png')
