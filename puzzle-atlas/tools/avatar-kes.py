"""16 avatarı tek panodan ayırır: python3 tools/avatar-kes.py <pano.png> <gen.onnx>
Çıkış: img/av/<no>.webp (192 px, küçük kullanım) ve img/av/<no>b.webp (480 px, büyük kullanım). Sıra soldan sağa, üst sonra alt sıra; no = oyundaki avatar kimliği (0–15).
Çember merkezleri panodaki krem halkadan ölçüldü. Halkanın içi alınır, köşeler saydamdır."""
import sys,os,numpy as np,onnxruntime as rt
from PIL import Image,ImageDraw
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from buyut import sr
X=[[164,405,647.3,886.4,1129.6,1370.7,1613.9,1855],[162,404.1,647.3,886.4,1128.6,1370.7,1614.9,1856]];Y=[240.5,528];R=113
P=Image.open(sys.argv[1]).convert('RGB');SE=rt.InferenceSession(sys.argv[2],providers=['CPUExecutionProvider']);O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../img/av')
m=Image.new('L',(1920,1920));ImageDraw.Draw(m).ellipse((2,2,1917,1917),fill=255)
for r in range(2):
    for c in range(8):
        x,y=X[r][c],Y[r];K=124;b=P.crop((round(x)-K,round(y)-K,round(x)+K,round(y)+K));u=sr(SE,b);u=Image.blend(b.resize(u.size,Image.LANCZOS),u,.8)
        q=(x-round(x)+K)*4;w=(y-round(y)+K)*4;f=u.crop((round(q-R*4),round(w-R*4),round(q+R*4),round(w+R*4)));n=r*8+c
        for s,e in((192,''),(480,'b')):
            g=f.resize((s,s),Image.LANCZOS).convert('RGBA');g.putalpha(m.resize((s,s),Image.LANCZOS));g.save(f'{O}/{n}{e}.webp',quality=86,method=6)
