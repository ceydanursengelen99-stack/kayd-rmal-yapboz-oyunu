# Siteye yüklenecek küçük paket (200 MB sınırı olan yerler için). python3 tools/paket.py <boş klasör>
# Oyunun kendisi değişmez: büyük fotoğraflar aynı pikselde WebP olur, js içindeki yolları pakette güncellenir.
import glob,os,re,shutil,subprocess,sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
K=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def cevir(a):
    f,h=a;i=Image.open(f);n=i.size;i.convert('RGB').save(h,'webp',quality=82,method=6);assert Image.open(h).size==n,f
if __name__=='__main__':
    H=os.path.abspath(sys.argv[1]);D=H+'/globix';assert not os.path.exists(D),'klasör boş olmalı'
    os.makedirs(D);os.chdir(K)
    for x in ['gizlilik.html','simge.svg','LISANSLAR.txt','index.html']:shutil.copy(x,D)
    for x in ['css','js','fonts','vendor']:shutil.copytree(x,f'{D}/{x}')
    shutil.copytree('img',D+'/img',ignore=lambda d,L:[x for x in L if d=='img' and x.endswith('.jpg')])
    s=open(D+'/index.html').read();open(D+'/index.html','w').write(re.sub(r'<meta name="claude:search"[^>]*>\n?','',s))
    with ProcessPoolExecutor(4) as p:list(p.map(cevir,[(f,f'{D}/{f[:-4]}.webp') for f in glob.glob('img/*.jpg')],chunksize=4))
    for y,L in {'js/levels.js':['img/${id}.jpg`'],'js/content.js':['img/yn-${no}.jpg`','img/it-${no}.jpg`']}.items():
        s=open(f'{D}/{y}').read()
        for a in L:
            assert s.count(a)==1,a;s=s.replace(a,a.replace('.jpg','.webp'))
        open(f'{D}/{y}','w').write(s)
    subprocess.run(['zip','-qr','-9','-X','../globix-site.zip','.'],cwd=D,check=True);print(round(os.path.getsize(H+'/globix-site.zip')/1e6,1),'MB zip')
