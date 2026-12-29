"""test-ui.js cut çıktısını denetler: her parça kaynaktaki kendi yerine en çok benzemeli, kayması olmamalı. check-cut.py <çekimler>; kaynak: img/ klasörü"""
import json,sys,glob
import numpy as np
from PIL import Image
d,z=sys.argv[1],'img';M={x['id']:{'file':x['pic']+'.jpg','title':x['title']} for f in glob.glob(d+'/b*.json') for x in json.load(open(f))}
A=lambda p,b=None:np.asarray(Image.open(p).convert('L').resize((720,720),Image.LANCZOS,box=b),float)  # b: tahtanın kesin (küsuratlı) sınırı
src={k:A(f"{z}/{v['file']}") for k,v in M.items()};co=lambda a,b:((a-a.mean())*(b-b.mean())).mean()/(a.std()*b.std()+1e-6)
small={k:np.asarray(Image.fromarray(v.astype('uint8')).resize((48,48),Image.BOX),float) for k,v in src.items()}
bad=n=T=0;shift=0;low=1
for f in glob.glob(d+'/b*.json'):
    for x in json.load(open(f)):
        n+=1;im=A(f"{d}/{x['id']}.png",x['box']);s=src[x['id']];N=x['n'];c=720//N;m=c//7;out=np.zeros((720,720))
        for pos,v in enumerate(x['cells']):
            p,q=pos//N*c,pos%N*c;a,b=v//N*c,v%N*c;out[a:a+c,b:b+c]=im[p:p+c,q:q+c];t=im[p+m:p+c-m,q+m:q+c-m];T+=1
            R={(i,j):co(t,s[a+m+i:a+c-m+i,b+m+j:b+c-m+j]) for i in range(-6,7,1) for j in range(-6,7,1)};k=max(R,key=R.get);r=R[k]
            if R[k]-max(R[i,j] for i in (-1,0,1) for j in (-1,0,1))<.02: k=(0,0)     # yerinde (yarım ekran pikseli içinde) aynı derecede benziyorsa kayma yok
            if t.std()>6: shift=max(shift,abs(k[0]),abs(k[1]));low=min(low,r)     # düz gökyüzünde kayma ölçülemez
            if t.std()>6 and (max(map(abs,k))>2 or r<.75): bad+=1;print('KALDI',x['id'],x['title'],'parça',v,k,round(r,2))
        o=np.asarray(Image.fromarray(out.astype('uint8')).resize((48,48),Image.BOX),float);w=max(small,key=lambda k:co(o,small[k]))
        if w!=x['id'] or not M[w]['title'].endswith(x['title']): bad+=1;print('KALDI yanlış görsel',x['id'],w)
print('GEÇTİ' if n==106 and not bad else 'KALDI',f'{n} görsel doğru bölümde, {T} parça doğru kesilmiş; en büyük kayma {shift}/720, en düşük benzerlik {low:.2f}')
